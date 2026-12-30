/** One score out of 100 from what each source said. A source that failed is never read as a clean result. */
import { isHash, type Kind } from './ioc.ts';

export type SourceName = 'VirusTotal' | 'AbuseIPDB' | 'abuse.ch' | 'IPQualityScore' | 'urlscan.io';
/**
 * share: how bad it looks, 0 to 1. null: the source answered but has no record, which says nothing either way.
 * worry: this source alone is a reason to look closer, so the score never drops to "No threat found".
 */
export interface Answer { share: number | null; worry?: boolean; head: string; more: string[]; facts?: [string, string][]; link?: string;
  /** Only the site of a link was checked, not the link. */
  part?: boolean }
export type Result = Answer | { fail: string };
export interface Entry { v: string; t: Kind; own: '' | 'company' | 'internal'; state: 'odd' | 'own' | 'ready' | 'checking' | 'done'; at: number; r: Partial<Record<SourceName, Result>>;
  /** What a source is waiting for, while it has not answered yet. */
  wait: Partial<Record<SourceName, string>>;
  /** Notes that mention it. null while they are being searched. */
  seen: string[] | null }

export const SOURCES: Record<SourceName, { can: (k: Kind) => boolean; what: string; points: number; secret: string; site: string }> = {
  VirusTotal: { can: k => k !== 'Email address', what: 'IPs, domains, URLs and hashes', points: 40, secret: 'soc-desk-virustotal', site: 'virustotal.com' },
  AbuseIPDB: { can: k => k.startsWith('IP'), what: 'IPs only', points: 25, secret: 'soc-desk-abuseipdb', site: 'abuseipdb.com' },
  'abuse.ch': { can: k => k !== 'Email address', what: 'IPs, domains, URLs and hashes', points: 20, secret: 'soc-desk-abusech', site: 'abuse.ch' },
  IPQualityScore: { can: k => !isHash(k), what: 'IPs, domains, URLs and email addresses', points: 15, secret: 'soc-desk-ipqualityscore', site: 'ipqualityscore.com' },
  'urlscan.io': { can: k => k === 'Domain' || k === 'URL', what: 'Earlier public scans of domains and URLs', points: 0, secret: 'soc-desk-urlscan', site: 'urlscan.io' },
};
export const NAMES = Object.keys(SOURCES) as SourceName[];
export interface Scored { cls: string; icon: string; label: string; n?: number; rows: { n: SourceName; max: number; share: number; pts: number; a: Answer }[]; fail: [SourceName, string][]; skip: [string, string][]; got: number; of: number }

export function score(e: Entry, points: Record<string, number>, hasKey: (n: SourceName) => boolean): Scored {
  const none = { rows: [], fail: [], skip: [], got: 0, of: 0 };
  if (e.state === 'own') return { ...none, cls: 'idle', icon: 'shield-check', label: 'Not sent' };
  if (e.state === 'odd') return { ...none, cls: 'idle', icon: 'question', label: 'Not recognised' };
  if (e.state === 'ready') return { ...none, cls: 'idle', icon: 'circle-dashed', label: 'Not checked yet' };
  if (e.state === 'checking') return { ...none, cls: 'idle', icon: '', label: 'Checking' };
  const rows: Scored['rows'] = [], fail: Scored['fail'] = [], skip: Scored['skip'] = [];
  for (const n of NAMES) {
    const x = e.r[n], max = points[n] ?? SOURCES[n].points;
    if (!SOURCES[n].can(e.t)) skip.push([n, `does not check ${isHash(e.t) ? 'hashes' : e.t === 'Domain' ? 'domains' : e.t === 'URL' ? 'URLs' : 'this type'}`]);
    else if (!x) skip.push([n, hasKey(n) ? 'not asked' : 'no key added']);
    else if ('fail' in x) fail.push([n, x.fail]);
    else if (x.share == null) skip.push([n, x.head.charAt(0).toLowerCase() + x.head.slice(1)]);
    else if (!max && !x.worry) skip.push([n, 'set to 0 points']);
    else rows.push({ n, max, share: x.share, pts: Math.round(x.share * max), a: x });
  }
  rows.sort((a, b) => b.pts - a.pts);
  const got = rows.reduce((a, x) => a + x.pts, 0), of = rows.reduce((a, x) => a + x.max, 0), n = Math.max(of ? Math.round(got / of * 100) : 0, rows.some(x => x.a.worry) ? 20 : 0), o = { rows, fail, skip, got, of };
  return n >= 60 ? { ...o, cls: 'late', icon: 'warning-circle', label: 'Likely malicious', n }
    : n >= 20 ? { ...o, cls: 'risk', icon: 'warning', label: 'Suspicious', n } // a source that failed cannot take a concern away
    : fail.length || !of || rows.every(x => x.a.part) ? { ...o, cls: 'idle', icon: 'question', label: 'Not enough to say' } : { ...o, cls: 'ok', icon: 'check-circle', label: 'No threat found', n };
}
export const rank = (e: Entry, s: Scored): number => s.n ?? (e.state === 'done' ? 19.5 : e.state === 'checking' ? -1 : -3);
