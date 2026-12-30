/**
 * Asks each source about one indicator. Only searches: nothing is ever submitted for scanning or uploaded.
 * The request formats follow each service's own documentation. Reading a reply is kept apart from sending, so it can be tested without a network.
 */
import { day, dur, iso, many, ms, str } from '../util.ts';
import { VT_PACE_MS } from '../vendor/responder/soc/ioc.ts';
import { carriesOwn, defang, hostOf, isHash, typeOf, type Kind } from './ioc.ts';
import type { Answer, Result, SourceName } from './score.ts';

export interface Ask { url: string; method?: 'POST'; headers?: Record<string, string>; body?: string; contentType?: string }
export type Send = (r: Ask) => Promise<{ status: number; body: unknown }>;
/** An answer from a service: nothing in it is trusted, every value goes through num, txt or list. */
type J = Record<string, unknown>;
const obj = (v: unknown): J => v && typeof v === 'object' ? v as J : {};
const num = (v: unknown): number => Number(v) || 0, txt = (v: unknown): string => typeof v === 'string' ? v.trim() : typeof v === 'number' ? String(v) : '';
const list = (v: unknown): J[] => Array.isArray(v) ? v.filter(x => x && typeof x === 'object') as J[] : [];
const date = (v: unknown): string => { const t = typeof v === 'number' ? v * 1000 : ms(str(v).replace(/ UTC$/, 'Z').replace(' ', 'T')) || ms(v); return t ? day(iso(t)) : ''; };
const country = (c: unknown): string => { const k = txt(c).toUpperCase(); try { return /^[A-Z]{2}$/.test(k) ? new Intl.DisplayNames(['en'], { type: 'region' }).of(k) ?? k : txt(c); } catch { return k; } };
const size = (n: number): string => n >= 1048576 ? `${(n / 1048576).toFixed(1)} MB` : n >= 1024 ? `${Math.round(n / 1024)} KB` : `${n} bytes`;
const facts = (...f: [string, string][]): [string, string][] => f.filter(x => x[1]);
const top = (words: string[]): string => { const n = new Map<string, number>(); for (const w of words) if (w) n.set(w, (n.get(w) ?? 0) + 1); return [...n].sort((a, b) => b[1] - a[1])[0]?.[0] ?? ''; };
const NO_RECORD: Answer = { share: null, head: 'No record of it', more: [] };

/** What to say when a source did not give a usable answer. */
export const refusal = (status: number): string => status === 401 || status === 403 ? 'It did not accept the key.' : status === 429 ? 'Its request limit is used up for now.' : status >= 500 ? `It had a problem of its own (error ${status}).` : `It could not handle the request (error ${status}).`;

/* ── VirusTotal ── */
export const vtId = (url: string): string => btoa(String.fromCharCode(...new TextEncoder().encode(url))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export function readVirusTotal(b: J, k: Kind, v: string): Answer {
  const a = obj(obj(b.data).attributes), s = a.last_analysis_stats as J | undefined, bad = num(s?.malicious), odd = num(s?.suspicious), of = bad + odd + num(s?.harmless) + num(s?.undetected), hits = bad + odd;
  const link = `https://www.virustotal.com/gui/${isHash(k) ? 'file' : k === 'URL' ? 'url' : k === 'Domain' ? 'domain' : 'ip-address'}/${encodeURIComponent(k === 'URL' ? txt(obj(b.data).id) || vtId(v) : v)}`;
  const label = txt(obj(a.popular_threat_classification).suggested_threat_label) || top(Object.values(a.last_analysis_results ?? {}).filter((x: unknown) => /malicious|suspicious/.test(txt(obj(x).category))).map((x: unknown) => txt(obj(x).result).toLowerCase()).filter(x => x && x !== 'malicious'));
  const dns = (t: string): string => list(a.last_dns_records).filter(r => r.type === t).map(r => defang(txt(r.value))).slice(0, 3).join(', ');
  const f = isHash(k) ? facts(['File name', txt(a.meaningful_name)], ['File type', txt(a.type_description)], ['Size', num(a.size) ? size(num(a.size)) : ''], ['First seen', date(a.first_submission_date)])
    : k === 'Domain' ? facts(['Registered', date(a.creation_date)], ['Registrar', txt(a.registrar)], ['Points to', dns('A')], ['Mail server', dns('MX')], ['Category', [...new Set(Object.values(a.categories ?? {}).map(txt))].slice(0, 3).join(', ')])
      : k === 'URL' ? facts(['Page title', txt(a.title)], ['Ends at', txt(a.last_final_url) && txt(a.last_final_url) !== v ? defang(txt(a.last_final_url)) : ''], ['First seen', date(a.first_submission_date)])
        : facts(['Network', txt(a.as_owner)], ['Range', txt(a.network)], ['Country', country(a.country)]);
  if (!of) return { share: null, head: 'No scan result yet', more: [], facts: f, link };
  const checked = date(a.last_analysis_date);
  return {
    share: Math.min(1, hits / 10), worry: hits >= 2, head: `${hits} of ${of} vendors flag it`, link, facts: f,
    more: [hits ? `${many(bad, 'says', 'say')} malicious, ${many(odd, 'says', 'say')} suspicious` : 'No vendor calls it malicious or suspicious', hits && label ? `Most common label: ${label}` : '', checked ? `Last checked there ${checked}` : ''].filter(Boolean),
  };
}

/* ── AbuseIPDB ── */
const ABUSE: Record<number, string> = { 1: 'DNS tampering', 2: 'DNS tampering', 3: 'fraud orders', 4: 'DDoS attacks', 5: 'FTP password guessing', 6: 'DDoS attacks', 7: 'phishing', 8: 'phone fraud', 9: 'open proxy use', 10: 'web spam', 11: 'email spam', 12: 'web spam', 13: 'VPN use', 14: 'port scans', 15: 'hacking attempts', 16: 'SQL injection', 17: 'spoofing', 18: 'password guessing', 19: 'bad web bots', 20: 'being a hacked host', 21: 'web app attacks', 22: 'SSH attacks', 23: 'attacks on smart devices' };
export function readAbuseIpdb(b: J, _k: Kind, v: string): Answer {
  const d = obj(b.data), n = num(d.abuseConfidenceScore), reports = num(d.totalReports), count = new Map<string, number>();
  for (const r of list(d.reports)) for (const w of new Set((Array.isArray(r.categories) ? r.categories : []).map((c: unknown) => ABUSE[Number(c)]).filter(Boolean))) count.set(w, (count.get(w) ?? 0) + 1);
  const mostly = [...count].sort((x, y) => y[1] - x[1]).slice(0, 2).map(x => x[0]);
  return {
    share: n / 100, worry: n >= 25, head: reports ? `${n}% confidence of abuse` : 'No reports in the last 90 days', link: `https://www.abuseipdb.com/check/${encodeURIComponent(v)}`,
    more: [reports ? `${many(reports, 'report')} from ${many(num(d.numDistinctUsers), 'person', 'people')} in the last 90 days` : '', mostly.length ? `Mostly ${mostly.join(' and ')}` : '', d.isWhitelisted === true ? 'On its list of known good addresses' : '', d.isTor === true ? 'A Tor exit node' : ''].filter(Boolean),
    facts: facts(['Network', txt(d.isp)], ['Country', txt(d.countryName) || country(d.countryCode)], ['Use', txt(d.usageType)], ['Reverse DNS', txt(Array.isArray(d.hostnames) ? d.hostnames[0] : '')], ['Domain', txt(d.domain)], ['Last reported', date(d.lastReportedAt)]),
  };
}

/* ── abuse.ch: ThreatFox, URLhaus and MalwareBazaar share one key ── */
interface Listed { on: string; share: number; more: string[]; facts?: [string, string][]; link?: string }
const NOT_LISTED = /^(no_results?|hash_not_found)$/;
/** null: not listed. A string: why there is no answer. */
export function readAbuseCh(on: 'ThreatFox' | 'URLhaus' | 'MalwareBazaar', b: J, v: string): Listed | null | string {
  const q = txt(b?.query_status ?? b?.query_staus); if (NOT_LISTED.test(q)) return null; if (/auth/i.test(q)) return 'It did not accept the key.'; if (q !== 'ok') return /^\w{1,40}$/.test(q) ? `${on} answered "${q}".` : `${on} sent something unreadable.`;
  if (on === 'URLhaus') {
    if (txt(b.url_status) || txt(b.threat)) return { on, share: 1, more: [`Known bad link${txt(b.threat) ? `: ${txt(b.threat).replace(/_/g, ' ')}` : ''}`, txt(b.url_status) ? `Status there: ${txt(b.url_status)}` : '', date(b.date_added) ? `Listed since ${date(b.date_added)}` : ''].filter(Boolean), link: txt(b.urlhaus_reference) };
    const n = num(b.url_count), up = list(b.urls).filter(u => u.url_status === 'online').length;
    return n ? { on, share: .6, more: [`${many(n, 'bad link')} known on this host${up ? `, ${up} still online` : ''}`, 'A shared hosting site can be listed because of one bad page'], link: txt(b.urlhaus_reference) } : null;
  }
  const L = list(b.data).filter(x => on !== 'ThreatFox' || !txt(x.ioc) || isHash(typeOf(v)) || new RegExp(`(^|[^\\w.-])${v.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[^\\w.-])`, 'i').test(txt(x.ioc))), x = L[0]; if (!x) return null;
  if (on === 'MalwareBazaar') return { on, share: 1, more: [`Malware sample${txt(x.signature) ? `: ${txt(x.signature)}` : ''}`, date(x.first_seen) ? `First seen ${date(x.first_seen)}` : ''].filter(Boolean), facts: facts(['File name', txt(x.file_name)], ['File type', txt(x.file_type)], ['Size', num(x.file_size) ? size(num(x.file_size)) : '']), link: txt(x.sha256_hash) ? `https://bazaar.abuse.ch/sample/${txt(x.sha256_hash)}/` : '' };
  return { on, share: 1, more: [`${txt(x.threat_type_desc) || 'Known threat'}${txt(x.malware_printable) && !/unknown/i.test(txt(x.malware_printable)) ? `: ${txt(x.malware_printable)}` : ''}`, date(x.first_seen) ? `First seen ${date(x.first_seen)}` : ''].filter(Boolean), link: /^\d+$/.test(txt(x.id)) ? `https://threatfox.abuse.ch/ioc/${txt(x.id)}/` : '' };
}
export function joinAbuseCh(r: (Listed | null | string)[], asked: string[]): Result {
  const hits = r.filter((x): x is Listed => !!x && typeof x === 'object').sort((a, b) => b.share - a.share), bad = r.find((x): x is string => typeof x === 'string');
  if (hits.length) return { share: hits[0].share, worry: true, head: `Listed on ${hits.map(h => h.on).join(' and ')}`, more: hits.flatMap(h => h.more), facts: hits.flatMap(h => h.facts ?? []), link: hits.map(h => h.link).find(Boolean) };
  return bad ? { fail: bad } : { share: null, head: `Not listed on ${asked.join(' or ')}`, more: [] };
}

/* ── IPQualityScore ── */
export function readIpqs(b: J, k: Kind): Result {
  if (b?.success === false) { const m = txt(b.message); return { fail: /key|unauthor/i.test(m) ? 'It did not accept the key.' : /credit|quota|limit|exceed/i.test(m) ? 'Its request limit is used up for now.' : m || 'It gave no reason.' }; }
  const url = k === 'Domain' || k === 'URL', n = num(url ? b.risk_score : b.fraud_score), yes = (key: string, words: string): string => b[key] === true ? words : '';
  if (b[url ? 'risk_score' : 'fraud_score'] == null) return { fail: 'It sent something unreadable.' };
  const more = k === 'Email address' ? [yes('disposable', 'A throwaway address'), b.valid === false ? 'The address does not look real' : '', yes('recent_abuse', 'Recent abuse seen'), yes('leaked', 'Seen in a data leak')]
    : url ? [yes('phishing', 'Phishing suspected'), yes('malware', 'Malware suspected'), yes('spamming', 'Used for spam'), yes('parking', 'A parked domain'), txt(obj(b.domain_age).human) ? `Registered ${txt(obj(b.domain_age).human)}` : '']
      : [b.tor === true ? 'Tor detected' : b.vpn === true && b.proxy === true ? 'Proxy and VPN detected' : b.vpn === true ? 'VPN detected' : b.proxy === true ? 'Proxy detected' : 'No proxy or VPN detected', yes('recent_abuse', 'Recent abuse seen'), yes('bot_status', 'Acts like a bot')];
  return {
    share: Math.min(1, n / 100), worry: n >= 75, head: `${url ? 'Risk' : 'Fraud'} score ${n} of 100`, more: more.filter(Boolean),
    facts: k === 'Email address' ? facts(['First seen', txt(obj(b.first_seen).human)], ['Domain registered', txt(obj(b.domain_age).human)]) : url ? facts(['Registered', date(obj(b.domain_age).iso)], ['Category', txt(b.category)]) : facts(['Network', txt(b.ISP)], ['Country', country(b.country_code)], ['Use', txt(b.connection_type)], ['Reverse DNS', txt(b.host)]),
  };
}

/* ── urlscan.io: earlier public scans only, and only facts ── */
export function readUrlscan(b: J): Answer {
  const L = list(b?.results), x = L[0], n = num(b?.total) || L.length; if (!x) return { share: null, head: 'No earlier public scans', more: [] };
  return { share: null, head: `${many(n, 'earlier public scan')}, used for facts only`, more: [], link: txt(x._id) ? `https://urlscan.io/result/${encodeURIComponent(txt(x._id))}/` : '', facts: facts(['Page title', txt(obj(x.page).title)], ['Server', txt(obj(x.page).server)], ['Hosted in', country(obj(x.page).country)], ['Last public scan', date(obj(x.task).time)]) };
}

/** VirusTotal's free keys allow four requests a minute. Everything waits in one line, says for how long, and leaves the line when nobody wants the answer any more. */
let line: Promise<unknown> = Promise.resolve(), last = 0; const queue = new Set<object>();
async function turn(tell: (s: string) => void, gone: () => boolean): Promise<boolean> {
  const me = {}, wait = Math.max(0, last + VT_PACE_MS - Date.now()) + queue.size * VT_PACE_MS; queue.add(me); if (wait > 400) tell(`Waiting about ${dur(wait, true)}, because VirusTotal allows 4 checks a minute`);
  const mine = line.then(async () => { const left = last + VT_PACE_MS - Date.now(); if (left > 0 && !gone()) await new Promise(r => window.setTimeout(r, left)); queue.delete(me); if (gone()) return false; last = Date.now(); return true; });
  line = mine; const ok = await mine; tell(''); return ok;
}
const form = (o: Record<string, string>): string => new URLSearchParams(o).toString();

/** A sign-in or block page answers 200 too, and must not read as a clean result. */
const UNREADABLE: Result = { fail: 'It sent something that could not be read.' };

/** One source, one indicator. Never throws: whatever goes wrong becomes a reason that can be shown. */
export async function ask(n: SourceName, kind: Kind, value: string, key: string, own: string[], send: Send, tell?: (s: string) => void, gone?: () => boolean): Promise<Result> {
  const r = await answer(n, kind, value, key, own, send, tell, gone); if (kind !== 'URL' || n === 'urlscan.io' || 'fail' in r || r.share == null || !(n === 'IPQualityScore' || carriesOwn(value, own))) return r;
  return { ...r, part: true, more: [...r.more, `Only the site ${defang(hostOf(value))} was checked, not the whole link`] };
}
async function answer(n: SourceName, kind: Kind, value: string, key: string, own: string[], send: Send, tell: (s: string) => void = () => undefined, gone: () => boolean = () => false): Promise<Result> {
  let k = kind, v = value; const host = hostOf(value);
  if (k === 'URL' && (n === 'IPQualityScore' || carriesOwn(value, own))) { v = host; k = typeOf(host); if (!k) return { fail: 'The host in this link could not be read.' }; }
  const get = async (r: Ask, read: (b: J) => Result, none = n === 'VirusTotal' ? 404 : 0): Promise<Result> => { const x = await send(r); return x.status === 200 ? (x.body && typeof x.body === 'object' ? read(x.body as J) : UNREADABLE) : x.status === none ? NO_RECORD : { fail: refusal(x.status) }; };
  try {
    if (n === 'VirusTotal') {
      if (!await turn(tell, gone)) return { fail: 'It was not asked.' }; const part = isHash(k) ? 'files' : k === 'URL' ? 'urls' : k === 'Domain' ? 'domains' : 'ip_addresses';
      return await get({ url: `https://www.virustotal.com/api/v3/${part}/${encodeURIComponent(k === 'URL' ? vtId(v) : v)}`, headers: { 'x-apikey': key } }, b => b.data ? readVirusTotal(b, k, v) : UNREADABLE);
    }
    if (n === 'AbuseIPDB') return await get({ url: `https://api.abuseipdb.com/api/v2/check?${form({ ipAddress: v, maxAgeInDays: '90', verbose: '' })}`, headers: { Key: key, Accept: 'application/json' } }, b => (b.data as J | undefined)?.abuseConfidenceScore != null ? readAbuseIpdb(b, k, v) : UNREADABLE);
    if (n === 'IPQualityScore') {
      if (k.startsWith('IP')) return await get({ url: `https://ipqualityscore.com/api/json/ip/${encodeURIComponent(key)}/${encodeURIComponent(v)}?strictness=0&allow_public_access_points=true` }, b => readIpqs(b, k));
      if (k === 'Email address') return await get({ url: `https://ipqualityscore.com/api/json/email/${encodeURIComponent(key)}/${encodeURIComponent(v)}?fast=true` }, b => readIpqs(b, k)); // fast: does not contact the mailbox
      return await get({ url: `https://ipqualityscore.com/api/json/url/${encodeURIComponent(key)}/${encodeURIComponent(v)}` }, b => readIpqs(b, k));
    }
    if (n === 'urlscan.io') return await get({ url: `https://urlscan.io/api/v1/search/?${form({ q: `page.domain:"${host}"`, size: '10' })}`, headers: { 'API-Key': key } }, b => Array.isArray(b.results) ? readUrlscan(b) : UNREADABLE);
    const fox = (o: object): Ask => ({ url: 'https://threatfox-api.abuse.ch/api/v1/', method: 'POST', contentType: 'application/json', headers: { 'Auth-Key': key }, body: JSON.stringify(o) });
    const haus = (part: string, o: Record<string, string>): Ask => ({ url: `https://urlhaus-api.abuse.ch/v1/${part}/`, method: 'POST', contentType: 'application/x-www-form-urlencoded', headers: { 'Auth-Key': key }, body: form(o) });
    const jobs: ['ThreatFox' | 'URLhaus' | 'MalwareBazaar', Ask][] = isHash(k)
      ? [['MalwareBazaar', { url: 'https://mb-api.abuse.ch/api/v1/', method: 'POST', contentType: 'application/x-www-form-urlencoded', headers: { 'Auth-Key': key }, body: form({ query: 'get_info', hash: v }) }], ...(k === 'SHA-1 hash' ? [] : [['ThreatFox', fox({ query: 'search_hash', hash: v })] as ['ThreatFox', Ask]])]
      : [['ThreatFox', fox({ query: 'search_ioc', search_term: v, exact_match: true })], ...(k === 'IPv6 address' ? [] : [['URLhaus', k === 'URL' ? haus('url', { url: v }) : haus('host', { host: v })] as ['URLhaus', Ask]])];
    return joinAbuseCh(await Promise.all(jobs.map(async ([on, r]) => { try { const x = await send(r); return x.status === 200 || (x.status === 404 && NOT_LISTED.test(txt(obj(x.body).query_status))) ? readAbuseCh(on, (x.body ?? {}) as J, v) : `${on}: ${refusal(x.status).replace(/^It /, 'it ')}`; } catch { return `${on} could not be reached.`; } })), [...new Set(jobs.map(j => j[0]))]);
  } catch (e) { return { fail: e instanceof Error && e.message === 'timeout' ? 'It took longer than 20 seconds.' : 'It could not be reached.' }; }
}
