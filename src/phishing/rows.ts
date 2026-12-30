/**
 * Turns the analysis of one email into the rows the Phishing screen shows. Pure: it reads a report and returns text.
 * Every value here was written by the sender, so hidden characters are made visible and addresses are made safe before anything is shown.
 */
import { day, dur, hm, many } from '../util.ts';
import { defang, defangAll, ownedBy, typeOf } from '../lookup/ioc.ts';
import type { HeaderField } from '../vendor/responder/soc/emailHeaders.ts';
import { refangIoc, visibleName } from '../vendor/responder/soc/ioc.ts';
import { previewText } from '../vendor/responder/soc/preview.ts';
import { apexDomain, decodeEntities, extractLinks, flaggedEntries, flaggedOleEntries, skeleton, unwrapUrl, type AttachmentReport, type PhishReport } from '../vendor/responder/soc/phish.ts';

const hostOf = (u: string): string => { try { return new URL(u).hostname; } catch { return ''; } };

export const TABS = ['Details', 'Authentication', 'URLs', 'Attachments', 'Transmission', 'X-headers'] as const;
export type MailTab = typeof TABS[number];
export type Mark = 'bad' | 'warn' | 'good';
export interface Check {
  id: string; tab: MailTab; n: string; v: string; mono?: boolean;
  /** How it looks, why, and the short version for the summary at the top. */
  k?: Mark; y?: string; s?: string;
  /** The real value to look up, never shown. */
  q?: string;
  /** Another domain the sentence names. The sender chose it, so it is made safe in a note. */
  also?: string;
  /** Position of the attachment this row is about. */
  file?: number;
}
const FREE = /^(gmail|googlemail|outlook|hotmail|live|msn|yahoo|ymail|aol|icloud|me|proton|protonmail|gmx|mail|zoho|yandex|tutanota|inbox|qq|163)\.(com|net|org|me|ch|de|ru|co\.uk|fr|es|it|ie)$/i;
const cut = (s: string, n = 600): string => s.length > n ? `${s.slice(0, n)}…` : s;
export const clean = (s: string, n?: number): string => cut(visibleName(s.replace(/[\r\n\t]+/g, ' ')).replace(/ — /g, ', ').trim(), n);
const domain = (a: string): string => a.includes('@') ? a.slice(a.lastIndexOf('@') + 1).toLowerCase().replace(/(?<![>.\s])[>.\s]+$/, '') : '';
const SHARED = /(^|\.)(sharepoint|onmicrosoft)\.com$/i;
const same = (a: string, b: string): boolean => !!a && !!b && (SHARED.test(a) ? a.toLowerCase() === b.toLowerCase() : apexDomain(a) === apexDomain(b));
const up = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);
export const bytes = (n: number): string => n >= 1048576 ? `${(n / 1048576).toFixed(1)} MB` : n >= 1024 ? `${Math.round(n / 1024)} KB` : many(n, 'byte');
const secs = (t: string): string => `${day(t)}, ${new Date(t).toISOString().slice(11, 19)} UTC`;
const IP = /(?:\d{1,3}\.){3}\d{1,3}|[0-9a-f]{0,4}(?::[0-9a-f]{0,4}){3,7}/i;

/** The address in a from-clause. The one between brackets was seen by the receiving server, the words before it are what the sender called itself. */
function ipIn(from: string): string {
  const t = from.replace(/\b(?:helo|ehlo)[=\s]+[^\s()]+/gi, ''), at = t.indexOf('('), all = (s: string): string[] => s.split(/[\s()[\],;]+/).map(w => w.replace(/^IPv6:/i, '').replace(/^([\d.]+):\d+$/, '$1')).filter(w => /^IP/.test(typeOf(w)));
  return (at < 0 ? [] : all(t.slice(at))).pop() ?? all(at < 0 ? t : t.slice(0, at))[0] ?? '';
}

/** The address the mail first came from, and which header says so. */
function origin(r: PhishReport, h: HeaderField[]): { ip: string; from: string; name: string } | null {
  const val = (n: string): string => h.find(x => x.name.toLowerCase() === n)?.value ?? '', spf = r.headers.auth.find(a => a.mechanism === 'spf' && !/ARC/.test(a.assertedBy))?.detail ?? '';
  const tries: [string, string][] = [
    ['the SPF check', spf.match(/sender IP is ([^\s)]+)/i)?.[1] ?? ''], ['Received-SPF', val('received-spf').match(/client-ip=([^\s;]+)/i)?.[1] ?? ''], ['X-Originating-IP', val('x-originating-ip')], ['X-Sender-IP', val('x-sender-ip')],
    ...r.headers.hops.map((p): [string, string] => [`step ${p.n} of the delivery`, ipIn(p.from)]),
  ];
  for (const [from, text] of tries) {
    const ip = /^IP/.test(typeOf(text)) ? text : text.match(IP)?.[0] ?? ''; if (!/^IP/.test(typeOf(ip)) || ownedBy(ip, [])) continue;
    const hop = r.headers.hops.find(p => p.from.includes(ip)), names = (hop?.from ?? '').split(/[\s()[\]]+/).filter(w => typeOf(w.replace(/\.$/, '')) === 'Domain');
    return { ip, from, name: names[names.length - 1]?.replace(/\.$/, '') ?? '' };
  }
  return null;
}

/** What hostFacts says about a name that looks like one on the list. The softer one is also true of a company's own space at a service, such as example.sharepoint.com. */
const LOOKALIKE = /^(the name "|reads as "|one character away|has "|starts with )/, soft = (f: string): boolean => /^has ".*" in front, but belongs to/.test(f);

const signer = (detail: string): string => { const d = detail.match(/header\.(?:d|i)=@?([^\s;]+)/i)?.[1] ?? ''; return domain(d) || d; };

const RESULT: Record<string, [string, Mark]> = { pass: ['Pass', 'good'], fail: ['Fail', 'bad'], hardfail: ['Fail', 'bad'], permerror: ['Broken record', 'bad'], softfail: ['Soft fail', 'warn'], neutral: ['Neutral', 'warn'], none: ['None', 'warn'], temperror: ['Could not be checked', 'warn'], bestguesspass: ['Best guess pass', 'warn'] };

export function rowsOf(r: PhishReport, h: HeaderField[], own: string[], brands: string[] = []): Check[] {
  const out: Check[] = [], count: Partial<Record<MailTab, number>> = {}, add = (tab: MailTab, n: string, v: string, o: Partial<Check> = {}): void => { out.push({ id: `${tab}-${(count[tab] = (count[tab] ?? -1) + 1)}`, tab, n, ...o, v: defangAll(v || 'None'), ...(o.y ? { y: defangAll(o.y) } : {}) }); };
  const id = (l: string): string => { const v = r.headers.identities.find(x => x.label === l)?.value ?? ''; return v === 'not recorded' ? '' : v; };
  const from = r.headers.fromAddress, dom = domain(from);
  const auth = (m: string) => { const L = r.headers.auth.filter(a => a.mechanism === m && !/ARC/.test(a.assertedBy)); return (m === 'dkim' ? L.find(a => a.result === 'pass' && same(signer(a.detail), dom)) : undefined) ?? L[0]; }, first = h.find(x => x.name.toLowerCase() === 'from')?.value ?? '';
  const dmarc = auth('dmarc')?.result, src = origin(r, h), look = (d: string): string | undefined => typeOf(d) && !ownedBy(d, own) ? d : undefined;

  /* who it says it is from */
  const D = (n: string, v: string, o?: Partial<Check>): void => add('Details', n, clean(v), o);
  D('From', from || id('From'), {
    q: look(dom), ...(!from ? { k: 'warn', y: 'No readable address.', s: 'No sender address' } : dmarc === 'pass' ? { k: 'good', y: 'DMARC passed, so it really came from this domain.' }
      : dmarc ? { k: 'warn', y: 'DMARC did not pass, so this address could be faked.', s: 'Sender could be faked' } : { k: 'warn', y: 'The headers hold no DMARC result, so the address is not proven.', s: 'Sender not proven' }),
  });
  const shown = id('From').replace(/<[^<>]*>\s*$/, '').replace(/^\s*"|"\s*$/g, '').trim(), hides = r.headers.observations.find(o => /display name contains an address/i.test(o.text));
  if (shown && shown !== from) D('Display name', shown, hides ? { k: 'bad', y: 'The name shows a different address from the real one.', s: 'Name hides the real address' } : {});
  const known = brands.map(b => b.trim().toLowerCase()).filter(b => b && !b.startsWith('#')), mine = known.some(b => b.includes('.') ? dom === b || dom.endsWith(`.${b}`) : apexDomain(dom).split('.')[0] === b);
  const says = skeleton(shown.replace(/\S+@\S+/g, ' ').normalize('NFKC')); // an address in the name is dealt with above
  const uses = dom && !mine && ownedBy(dom, own) !== 'company' ? known.map(b => apexDomain(b).split('.')[0]).find(b => b.length > 4 && new RegExp(`(?<![\\p{L}\\p{N}])${skeleton(b).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}\\p{N}])`, 'iu').test(says)) : undefined;
  if (uses) D('Name in use', `The shown name says ${uses}, the address is from ${dom}`, { k: 'warn', y: 'Anyone can type any name in front of an address.', s: 'Name of a known company' });
  if (r.senderFacts.length && ownedBy(dom, own) !== 'company') D('Sender domain', dom, { k: r.senderFacts.every(soft) ? 'warn' : 'bad', y: `${up(r.senderFacts.map(f => clean(f)).join('. '))}.`, s: 'Look-alike sender', q: look(dom) });
  if (first && r.headers.observations.some(o => /encoded words in From changes/i.test(o.text))) D('Hidden characters', 'The From line reads differently once decoded', { k: 'bad', s: 'From line is disguised' });
  const reply = id('Reply-To'), rd = (reply.match(/@[a-z0-9-]+(?:\.[a-z0-9-]+)+/gi) ?? []).map(x => x.slice(1).toLowerCase()).find(x => !same(x, dom)) ?? domain(reply);
  if (!reply) D('Reply-To', ''); else if (!rd || same(rd, dom)) D('Reply-To', reply, rd ? { k: 'good', y: 'Same domain as the sender.' } : {});
  else D('Reply-To', reply, { q: look(rd), ...(FREE.test(rd) || dmarc !== 'pass' ? { k: 'bad', y: 'Replies go to a different domain from the sender.', s: 'Replies go elsewhere' } : { k: 'warn', y: 'Replies go to a different domain. Mailing services often do this.', s: 'Replies go elsewhere' }) });
  const back = id('Return-Path'), bd = domain(back);
  D('Return-Path', back.replace(/^<|>$/g, ''), !back ? {} : !bd ? { y: 'Empty, which is normal for delivery notices.' } : same(bd, dom) ? { k: 'good', y: 'Matches the From address.', q: look(bd) } : { q: look(bd), y: 'Bounces go to a different domain. Mailing services often do this.', ...(dmarc === 'pass' ? {} : { k: 'warn', s: 'Bounces go elsewhere' }) });
  if (id('Sender')) D('Sender', id('Sender'), same(domain(id('Sender')), dom) ? {} : { y: 'A different account handed this in for the From address.' });
  D('To', id('To')); if (id('Cc')) D('Cc', id('Cc'));
  const sent = Date.parse(id('Date')), got = r.headers.hops.map(p => p.at).filter((x): x is string => !!x), gap = sent && got.length ? Math.abs(Date.parse(got[got.length - 1]) - sent) : 0;
  D('Sent', sent ? secs(new Date(sent).toISOString()) : id('Date'), gap > 864e5 ? { k: 'warn', y: `The date in the email is ${many(Math.round(gap / 864e5), 'day')} away from when it arrived.`, s: 'Date does not fit' } : {});
  const re = /^\s*(re|fw|fwd|aw|sv|wg)\s*:/i.exec(id('Subject')), thread = id('In-Reply-To') || id('References');
  D('In-Reply-To', id('In-Reply-To'), re && !thread ? { k: 'warn', y: `The subject starts with "${re[0].trim()}", but this is not a reply to anything.`, s: 'Fake reply' } : {});
  D('Message-ID', id('Message-ID'));
  if (src) { D('Originating IP', defang(src.ip), { y: `Taken from ${src.from}.`, q: src.ip }); if (src.name) D('Reverse DNS', src.name, { q: look(src.name) }); } else D('Originating IP', '', { y: 'The headers do not show a public address.' });
  const twice = r.headers.observations.filter(o => /^There are \d+ /.test(o.text)); if (twice.length) D('Repeated headers', clean(twice.map(o => o.text.split('.')[0]).join('. ')), { k: 'warn', y: 'Mail apps do not agree on which copy they show.', s: 'Repeated headers' });

  if (r.notes.length) D('Not everything was read', clean(r.notes.join(' ')), { k: 'warn', s: 'Not everything was read' });

  /* can that be trusted */
  const A = (n: string, m: string, why: (x: { result: string; detail: string }) => [y: string, k?: Mark, also?: string]): void => {
    const a = auth(m); if (!a) return add('Authentication', n, 'Not recorded', { y: 'The headers hold no result for this check.' });
    const [w, k] = (Object.hasOwn(RESULT, a.result) ? RESULT[a.result] : undefined) ?? [clean(up(a.result), 40), 'warn'], [y, worse, also] = why(a), who = a.assertedBy.startsWith('no asserting') || /no asserting/.test(a.assertedBy) ? '' : ` Checked by ${clean(a.assertedBy, 90)}.`, kk = worse ?? k;
    add('Authentication', n, w, { k: kk, y: clean(y) + who, s: kk === 'good' ? undefined : k === 'good' ? `${n} is for another domain` : a.result === 'none' ? (m === 'dkim' ? 'Not signed' : `No ${n}`) : `${n} ${w === 'Fail' ? 'failed' : w.toLowerCase()}`, q: m === 'spf' && src ? src.ip : undefined, also });
  };
  A('SPF', 'spf', a => { const d = a.detail.match(/(?:smtp\.mailfrom|envelope-from|smtp\.helo)=<?"?([^\s;>"]+)/i)?.[1] ?? '', at = domain(d) || d; return a.result === 'pass' ? at && dom && !same(at, dom) ? [`It passed for ${at}, not for the From domain.`, dmarc === 'pass' ? 'good' : 'warn', at] : ['The sending server is allowed to send for this domain.'] : [`${src ? defang(src.ip) : 'The sending server'} is not ${a.result === 'fail' || a.result === 'hardfail' ? 'allowed' : 'clearly allowed'} to send for ${at || dom || 'this domain'}.`, undefined, at]; });
  A('DKIM', 'dkim', a => { const d = a.detail.match(/header\.(?:d|i)=@?([^\s;]+)/i)?.[1] ?? '', at = domain(d) || d; return a.result === 'pass' ? at && dom && !same(at, dom) ? [`Signed by ${at}, not by the From domain.`, dmarc === 'pass' ? 'good' : 'warn', at] : [`Signed by ${at || 'the sending domain'}.`, undefined, at] : a.result === 'none' ? ['The message is not signed.'] : ['The signature does not match, so the message may have been changed.']; });
  A('DMARC', 'dmarc', a => { const p = a.detail.match(/\b(?:p|action)=(\w+)/i)?.[1]?.toLowerCase(); return a.result === 'pass' ? ['SPF or DKIM proves the From domain.'] : a.result === 'none' ? ['The From domain has not said what to do with forged mail.'] : [`Neither SPF nor DKIM matches the From domain.${p ? ` What was done: ${p === 'none' ? 'nothing, it was delivered' : p}.` : ''}`]; });
  const comp = auth('compauth'); if (comp) add('Authentication', 'Microsoft check', (Object.hasOwn(RESULT, comp.result) ? RESULT[comp.result][0] : undefined) ?? up(clean(comp.result, 40)), { k: comp.result === 'pass' ? 'good' : comp.result === 'fail' ? 'bad' : 'warn', y: `Microsoft's own combined result.${/reason=(\d+)/.test(comp.detail) ? ` Reason code ${RegExp.$1}.` : ''}`, s: comp.result === 'fail' ? 'Microsoft check failed' : undefined });
  const arc = r.headers.auth.filter(a => /ARC/.test(a.assertedBy)); if (arc.length) add('Authentication', 'Passed on', [...new Set(arc.map(a => `${a.mechanism.toUpperCase()} ${a.result}`))].map(x => clean(x, 40)).join(', '), { y: 'What an earlier server says it saw. It is a claim, not a check by the receiving server.' });

  /* where it leads */
  const source = [r.htmlSource, ...r.forwarded.map(f => f.htmlSource)].join('\n');
  const srcs = [...source.matchAll(/<img\b[^<>]*?\ssrc\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s<>]+))/gi)].map(m => decodeEntities(m[1] ?? m[2] ?? m[3] ?? '').trim()), pics = new Map<string, number>(), every = decodeEntities([source, r.text, ...r.forwarded.map(f => f.text)].join('\n'));
  for (const s of srcs) pics.set(s, (pics.get(s) ?? 0) + 1);
  const isPic = (l: { raw: string }): boolean => pics.has(l.raw) && every.split(l.raw).length - 1 <= pics.get(l.raw)!;
  const links = r.links.filter(l => !isPic(l)), images = r.links.filter(l => isPic(l) && /^https?:/i.test(l.target));
  links.forEach((l, i) => {
    let to = l.target; if (/^https?:/i.test(to) && !/^https?:\/\/[^/\\]/i.test(to)) try { to = new URL(to).href; } catch { /* shown as written */ } // a browser opens https:host and https:/\host too
    const flags = l.flags.filter(f => !(LOOKALIKE.test(f) && ownedBy(to, own) === 'company')), why = flags.map(f => /^shown as a link to/.test(f) ? `The text says ${clean(f.match(/^shown as a link to (.+?), points at/)?.[1] ?? 'something else', 120)}, but the link goes elsewhere` : up(clean(f))), mail = /^(mailto|tel|sms|cid):/i.test(l.target);
    const notes = [l.wrappedBy ? `Unwrapped from ${clean(l.wrappedBy, 60)}` : '', l.origin ? `In the attached email ${clean(l.origin, 80)}` : ''].filter(Boolean), near = same(l.host, dom);
    if (mail) return add('URLs', `Link ${i + 1}`, clean(l.target), { y: /^mailto/i.test(l.target) ? 'Opens a new email.' : undefined });
    add('URLs', `Link ${i + 1}`, clean(defang(to)), { q: /^https?:/i.test(to) && !ownedBy(to, own) ? to : undefined, ...(why.length ? { k: flags.every(soft) ? 'warn' : 'bad', y: [...why, ...notes].join('. ') + '.', s: l.flags.some(f => /^shown as/.test(f)) ? 'Link goes elsewhere' : /bare IP/.test(l.flags.join()) ? 'Link to a bare IP' : 'Odd link' } : near && dmarc === 'pass' ? { k: 'good', y: ['Same domain as the sender', ...notes].join('. ') + '.' } : notes.length ? { y: notes.join('. ') + '.' } : {}) });
  });
  if (images.length) add('URLs', 'Pictures', many(images.length, 'remote picture'), { y: `Not loaded here. From ${[...new Set(images.map(l => clean(defang(l.host), 80)))].slice(0, 4).join(', ')}.` });
  if (r.droppedLinks) add('URLs', 'More', many(r.droppedLinks, 'further link'), { y: 'Too many to list.' });

  /* what it carries */
  r.attachments.forEach((a, i) => { const f = fileRow(a); add('Attachments', clean(a.filename, 120), f.v, { ...f, file: i }); if (a.sha256) add('Attachments', 'SHA-256', a.sha256, { q: a.sha256, mono: true, y: a.exact ? undefined : 'Worked out from the text as read, so it may differ from the file as sent.' });
    const linked = new Set([...(a.pdf?.uris ?? []), ...(a.pdf?.parsed?.links ?? []).map(l => l.uri), ...(a.office?.externalTargets ?? []).map(t => t.target)]);
    for (const u of new Set([...linked, ...within(a)])) if (/^https?:/i.test(u)) {
      const known = r.links.some(l => l.target === u), calm = !linked.has(u) && (known || ownedBy(u, own) === 'company'), y = known ? 'Also in the email itself.' : `Only in ${clean(a.filename, 80)}, not in the email itself.`; // an invitation repeats the link of the email, which is no reason to look closer
      add('URLs', a.pdf ? 'In the PDF' : 'In the file', clean(defang(u)), { file: i, q: ownedBy(u, own) ? undefined : u, ...(same(hostOf(u), dom) ? { k: 'good', y: 'Same domain as the sender.' } : calm ? { y } : { k: 'warn', y, s: 'Link inside a file' }) });
    }
  });
  if (r.inlineImages.length) add('Attachments', 'Pictures', many(r.inlineImages.length, 'picture'), { y: 'Shown inside the email itself.' });

  /* how it travelled */
  r.headers.hops.forEach((p, i) => {
    const d = p.delaySec, who = (s: string): string => s === 'not recorded' ? 'an unnamed server' : clean(defang(s.replace(/\s*\(.*$/s, '')), 120);
    add('Transmission', p.at ? new Date(p.at).toISOString().slice(11, 19) : `Step ${p.n}`, `${who(p.from)} to ${who(p.by)}`, { y: !i ? `First server to handle it${p.at ? `, ${day(p.at)}` : ''}.` : d == null ? 'No time given.' : d < 0 ? 'The clocks of these two servers do not agree.' : d < 60 ? `${many(d, 'second')} later.` : `${dur(d * 1000)} later.`, ...(d != null && d > 3600 ? { k: 'warn', s: 'Held up on the way' } : {}) });
  });

  /* extra headers */
  const NOTE: [RegExp, (v: string) => Partial<Check>][] = [
    [/^x-mailer$|^x-php/i, v => /phpmailer|php|python|perl|swiftmailer|sendblaster|leaf/i.test(v) ? { k: 'warn', y: 'Often used by scripts rather than mail apps.', s: 'Sent by a script' } : {}],
    [/^x-(originating|sender)-ip$/i, v => { const ip = v.match(IP)?.[0] ?? ''; return typeOf(ip) && !ownedBy(ip, []) ? { q: ip } : {}; }],
    [/^x-ms-exchange-organization-scl$/i, v => +v >= 5 ? { k: 'warn', y: 'Microsoft scored it as likely spam.', s: 'Scored as spam' } : {}],
  ];
  for (const x of h.filter(x => /^x-/i.test(x.name)).slice(0, 80)) { const o = NOTE.find(([k]) => k.test(x.name))?.[1](x.value) ?? {}; add('X-headers', clean(x.name, 60), clean(x.value, 400), o); }
  return out;
}

/** Web addresses in the text of an attached page, invitation or other text file, and in the words of a PDF. */
const NAMESPACE = /^https?:\/\/(www\.w3\.org|schemas\.(microsoft|openxmlformats)\.(com|org)|ns\.adobe\.com)\//i;
function within(a: AttachmentReport): string[] {
  if (a.contentType === 'message/rfc822' || / image$/.test(a.sniffed)) return []; const pdf = (a.pdfTextIocs ?? []).filter(x => x.ioc.type === 'url').map(x => x.ioc.value); if (a.pdf || a.office || a.ole) return pdf;
  const is = (type: RegExp, name: RegExp): boolean => type.test(a.contentType) || name.test(a.filename), read = (): string => previewText(a.bytes, 2_000_000, a.charset).text, L = (text: string, web: string): string[] => extractLinks(text, web, []).links.map(l => l.target);
  // an invitation breaks its lines in the middle of a link and writes a new line as \n
  const all = is(/calendar|vcard/i, /\.(ics|vcf)$/i) ? L(read().replace(/\r?\n[ \t]/g, '').replace(/\\n/gi, '\n').replace(/\\([\\,;])/g, '$1'), '') : [...is(/html|svg|xml/i, /\.(x?html?|shtml?|svg|hta)$/i) ? L('', read()) : [], ...a.inside.filter(x => x.startsWith('url: ')).map(x => unwrapUrl(decodeEntities(refangIoc(x.slice(5).replace(/ \(own asset\)$/, '')))).target)];
  return [...new Set(all)].filter(u => /^https?:/i.test(u) && !NAMESPACE.test(u)).slice(0, 100);
}

/** One attachment: what it is, and whether anything about it is a problem. */
function fileRow(a: AttachmentReport): { v: string; k?: Mark; y?: string; s?: string } {
  const p = a.pdf?.parsed, acts = p?.actions ?? [], runs = acts.filter(x => /JavaScript|Launch|SubmitForm|ImportData|RichMedia/i.test(x.type)), opens = runs.some(x => /open|document/i.test(x.trigger)), marks = [...(a.pdf?.markers ?? []), ...(p?.hiddenMarkers ?? []), ...(p?.escapedMarkers ?? [])].map(m => m.name).join(' ');
  const bad: [string, string][] = [], odd: [string, string][] = [], say = (f: string): string => up(clean(f));
  if (p?.scripts.length || /JavaScript|\/JS\b/i.test(marks)) bad.push([`Has a script${opens ? ' set to run when opened' : ''}. It was not run here`, 'PDF runs a script']);
  if (runs.some(x => /Launch/i.test(x.type)) || /Launch/i.test(marks)) bad.push(['Tries to start another program', 'PDF starts a program']);
  if (runs.some(x => /SubmitForm/i.test(x.type))) bad.push(['Has a form that sends what is typed to a website', 'PDF sends form data']);
  if (p?.embeddedFiles.length) odd.push([`Has ${many(p.embeddedFiles.length, 'file')} hidden inside it`, 'File inside the PDF']);
  if (a.pdf?.encrypted) odd.push(['Locked with a password, so not everything could be read', 'Locked PDF']);
  const KNOWN: [RegExp, Mark | '', string][] = [
    [/content-id by its own|were rebuilt here|^the text scan|^only the first/i, '', ''], [/^password-protected Office/i, 'warn', 'Locked file'], [/disk image/i, 'bad', 'Disk image'], [/^archive/i, 'warn', 'Archive attached'],
    [/double extension|bidirectional/i, 'bad', 'Disguised file name'], [/but (the|its first) bytes/i, 'bad', 'Disguised file type'], [/executable|carry script|shortcut/i, 'bad', 'File that can run'], [/macro/i, 'warn', 'Can carry macros'], [/could not be decoded/i, 'warn', 'Could not be read'],
    [/^script and markup names found/i, 'warn', 'Page with a script or form'], [/^RTF object/i, 'warn', 'Embedded object'],
  ];
  for (const f of a.facts) { const [, k, s] = KNOWN.find(([r]) => r.test(f)) ?? [null, '', '']; if (k) (k === 'bad' ? bad : odd).push([say(f), s]); }
  if (a.ole) { const f = flaggedOleEntries(a.ole).flatMap(e => e.why); if (f.some(w => /macro/.test(w))) bad.push(['Has macros', 'Has macros']); else if (f.some(w => /embedded/.test(w))) odd.push(['Has a file or object inside it', 'Embedded object']); }
  const said = new Set(a.office ? flaggedEntries(a.office).map(e => e.name) : []), wrong = (a.office?.files ?? []).filter(f => (f.mismatch || !said.has(f.name)) && (/executable|LNK/.test(f.sniffed) || (f.mismatch && !/match no file signature/.test(f.mismatch)))), shut = (a.office?.files ?? []).filter(f => /^(ZIP|RAR|7-Zip|gzip|Microsoft cabinet)/.test(f.sniffed) && !/\.(do[ct][xm]|xl[st][xm]|xlsb|xlam|p[po][ts][xm]|ppam|vsd[xm]|od[a-z]|epub)$/i.test(f.name));
  if (wrong.length) bad.push([`Inside the archive: ${wrong.slice(0, 3).map(f => `${clean(f.name, 60)} (${clean(f.mismatch || f.sniffed, 120)})`).join('; ')}`, wrong.some(f => f.mismatch) ? 'Disguised file inside' : 'Risky file inside']);
  if (shut.length) odd.push([`Has an archive inside that was not opened: ${clean(shut[0].name, 60)}`, 'Archive in an archive']);
  const inZip = a.office ? flaggedEntries(a.office) : [];
  if (inZip.length) (inZip.some(e => /executable|script|shortcut|double extension|bidirectional/i.test(e.why.join())) ? bad : odd).push([`Inside the archive: ${inZip.slice(0, 3).map(e => `${clean(e.name, 60)} (${e.why.join(', ')})`).join('; ')}`, 'Risky file inside']);
  const loads = a.office?.externalTargets.find(t => /attachedTemplate|oleObject|frame$/i.test(t.type)), links = a.office?.externalTargets.find(t => !/hyperlink$/i.test(t.type));
  if (loads) bad.push([`Loads a template or object from outside when opened: ${defangAll(clean(loads.target, 100))}`, 'Loads from outside']);
  else if (links) odd.push([`Loads or links to something outside: ${defangAll(clean(links.target, 100))}`, 'Office file reaches outside']);
  if (runs.some(x => /ImportData/i.test(x.type)) || acts.some(x => /GoTo[RE]/.test(x.type) && /^(\\\\|\/\/|[a-z]+:\/\/)/i.test(x.target))) bad.push(['Opens or fetches a file from another computer or website', 'PDF reaches outside']);
  if ([...(a.pdf?.notes ?? []), ...(a.office?.notes ?? [])].some(n => /could not be (read|listed)|nothing inside it could be listed|^Stopped after/i.test(n))) odd.push(['Part of this file could not be read, so it may hold more than is shown here', 'Not fully read']);
  if (/executable/i.test(a.sniffed)) bad.push([`Its contents are a program (${a.sniffed})`, 'File that can run']);
  if (a.office && /vbaProject/i.test(JSON.stringify(a.office.entries ?? []).slice(0, 2e5))) bad.push(['Has macros', 'Has macros']);
  const v = [clean(a.sniffed || a.contentType, 80), a.size || !/could not be decoded/i.test(a.facts.join()) ? bytes(a.size) : 'size not known'].join(', '), all = [...bad, ...odd];
  return { v, k: bad.length ? 'bad' : odd.length ? 'warn' : undefined, y: all.length ? `${[...new Set(all.map(x => x[0]))].join('. ')}.` : undefined, s: all[0]?.[1] };
}

export interface MailHead { subject: string; from: string; when: string }
export function headOf(r: PhishReport): MailHead {
  const id = (l: string): string => { const v = r.headers.identities.find(x => x.label === l)?.value ?? ''; return v === 'not recorded' ? '' : v; }, t = Date.parse(id('Date'));
  return { subject: clean(id('Subject'), 300) || 'No subject', from: clean(id('From').replace(/<[^<>]*>\s*$/, '').replace(/^\s*"|"\s*$/g, ''), 160) || clean(r.headers.fromAddress, 160) || 'an unknown sender', when: t ? `${day(t)}, ${hm(t)} UTC` : '' };
}
