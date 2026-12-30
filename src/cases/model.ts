/** What a case is, and how it is read from the properties of a case note. Nothing here touches the vault. */
import { iso, ms, str } from '../util.ts';
import { readIocs, type Ioc } from './iocs.ts';

export interface Status { id: string; label: string; done: boolean }
export interface Case {
  path: string;
  /** Title as it is in the note, and its parts: "RQ123 - RQ-SM-1-1 - Phishing" has a number, a rule and a title. */
  full: string; id: string; rule: string; title: string;
  kind: string; tags: string[]; sev: string; status: string; col: number; step: number;
  created: string; alerted: string; responded: string; resolved: string;
  /** The day it was completed, for notes that have no resolved time. */
  closed: string;
  verdict: string; who: string[]; incident: boolean; iocs: Ioc[];
  /** Its own id, the id of what it is a subtask of ('?' when the note does not say), and the project it belongs to. */
  uid: string; parent: string; project: string;
}

/** Alert types: icon, tile colour, icon colour, the tag that is written, and the tags and title words that mean it. */
export const KINDS: Record<string, { icon: string; bg: string; fg?: string; tag: string; tags: RegExp; words: RegExp }> = {
  Phishing: { icon: 'fish-simple', bg: '#2f6bff', tag: 'phishing', tags: /^phish/, words: /phish|\bemail\b|\bmail\b/ },
  Credentials: { icon: 'key', bg: '#b03bd8', tag: 'credentials', tags: /credential|password/, words: /password|credential|brute|kerbero/ },
  Identity: { icon: 'fingerprint-simple', bg: '#8b47f5', tag: 'identity', tags: /^(identity|okta|entra|vpn|mfa|account|root-user)$/, words: /sign-?in|log-?in|log-?on|authenticat|travel|\bmfa\b|\bvpn\b|okta|entra/ },
  'AI security': { icon: 'robot', bg: '#ffb81f', fg: '#2b2003', tag: 'ai', tags: /^(ai|mint|copilot|copilot-cli|claude|claude-code|aidr|seraphic)$/, words: /\bmint\b|\bai\b|prompt|copilot|claude|chatgpt|aidr/ },
  'Data loss': { icon: 'paperclip', bg: '#8a5a00', tag: 'dlp', tags: /^(dlp|data-loss|exfiltration)$/, words: /\bdlp\b|exfiltrat|data loss/ },
  'Third-party breach': { icon: 'buildings', bg: '#96561f', tag: 'third-party-breach', tags: /third-party|vendor|supplier/, words: /third.party|vendor|supplier|breach|compromise -/ },
  'Brand abuse': { icon: 'user-circle', bg: '#5145cd', tag: 'DRP', tags: /^(drp|brand)/, words: /impersonat|exposed (access|credential)|lookalike|bolster/ },
  'Web traffic': { icon: 'globe-hemisphere-west', bg: '#10803f', tag: 'web-attack', tags: /^(web|akam|waf|cart)/, words: /akam|traffic|\bbots?\b|\bwaf\b|\bcart\b|crawler|affiliate|\biis\b/ },
  Cloud: { icon: 'cloud', bg: '#0b79c4', tag: 'cloud', tags: /^(cloud|aws|azure|gcp|wiz|kubernetes|master-payer)$/, words: /\baws\b|azure|\bgcp\b|\bwiz\b|cloud|\bs3\b|\biam\b|kubernetes/ },
  Malware: { icon: 'bug', bg: '#d42346', tag: 'malware', tags: /malware|ransom|trojan/, words: /malware|trojan|ransom/ },
  'Suspicious file': { icon: 'file-x', bg: '#ff7a1a', fg: '#2b1200', tag: 'suspicious-file', tags: /suspicious-file/, words: /\bfile\b|macro|attachment/ },
  'Suspicious connection': { icon: 'link-simple', bg: '#0b7f9c', tag: 'suspicious-connection', tags: /suspicious-connection|malicious-website/, words: /connection|beacon|\bc2\b/ },
  Endpoint: { icon: 'monitor', bg: '#d92e84', tag: 'endpoint', tags: /^(endpoint|edr|crowdstrike|powershell|macos|winrm|psexec|persistence|remote-access-software)$/, words: /powershell|process|endpoint|\bhost\b|\bpath\b|extension|crowdstrike|psexec/ },
  Network: { icon: 'share-network', bg: '#0a7d70', tag: 'network', tags: /^network|scan|recon/, words: /network|port scan|firewall/ },
  Other: { icon: 'question', bg: '#66717c', tag: '', tags: /$^/, words: /$^/ },
};
export const kindOfTag = (t: string): string => Object.keys(KINDS).find(k => KINDS[k].tags.test(t.toLowerCase())) ?? '';
export const guessKind = (title: string): string => Object.keys(KINDS).find(k => KINDS[k].words.test(title.toLowerCase())) ?? '';
export const kindOf = (tags: string[], title: string): string => tags.map(kindOfTag).find(Boolean) || guessKind(title) || 'Other';
/** What was typed as a tag, the way Obsidian wants it: no spaces, no #, no dots, and not only a number. A dot inside, as in T1566.001, becomes a hyphen, so the parts can still be read. '' when nothing is left. */
export function cleanTag(t: string): string { const x = t.trim().replace(/^#+/, '').replace(/\s+/g, '-').replace(/(?<=[\p{L}\p{N}])\.(?=[\p{L}\p{N}])/gu, '-').replace(/[^\p{L}\p{N}_/-]/gu, '').replace(/^[-/]+|[-/]+$/g, ''); return /^\d+$/.test(x) ? '' : x; }
/** Where the own tag of this alert type is, or -1. The person sees that one as the alert type. A tag such as wiz means a type too, but it says more, so it is not that one. */
export const kindTagAt = (tags: string[], kind: string): number => { const tag = KINDS[kind]?.tag.toLowerCase(); return tag ? tags.findIndex(t => t.toLowerCase() === tag) : -1; };
/** The tag of the alert type in front, and every other tag as it is. */
export const withKind = (tags: string[], kind: string): string[] => { const tag = KINDS[kind]?.tag; return tag ? [tag, ...tags.filter(t => t.toLowerCase() !== tag.toLowerCase())] : tags; };
/** A tag such as aws also means an alert type. The type that is shown stays the type, so its own tag goes in front when these tags, or without one of those the title, would make it another one. */
export const holdKind = (tags: string[], kind: string, title = ''): string[] => { const now = tags.map(kindOfTag).find(Boolean) || (title && guessKind(title)); return now && now !== kind ? withKind(tags, kind) : tags; };

/** The four steps of a case. A quarter of the progress each. */
export const STEPS = ['Triage', 'Investigate', 'Write up', 'Close'];
export const SEVERITIES: [id: string, label: string][] = [['sev1', 'Critical'], ['sev2', 'High'], ['sev3', 'Medium'], ['sev4', 'Low'], ['sev5', 'Informational']];
export const VERDICTS: [id: string, label: string][] = [['true-positive', 'True positive'], ['false-positive', 'False positive'], ['security-testing', 'True positive - security testing'], ['anomalous-safe', 'Anomalous safe']];
/** A value this plugin does not know is shown as it is and written back as it is. */
export const labelOf = (list: [string, string][], id: string): string => list.find(x => x[0] === id)?.[1] ?? id;
export const idOf = (list: [string, string][], label: string): string => list.find(x => x[1] === label)?.[0] ?? label;

const NUMBER = [
  /^\s*(RQ-?\d{5,})\s*[-:–|]\s*/i, /^\s*(RQC-[A-Z0-9]{5,8})\s*[-:–|]\s*/, /^\s*((?:INC|SIR|CHG)\d{5,})\s*[-:–|]\s*/i, /^\s*(F-CS-\d{5,})\s*[-:–|]\s*/i,
  /^\s*(B[NPQ][A-Z0-9]{3})\s*[-:–|]\s*/,
];
const RULE = /^([A-Z]{2}-[A-Z]{2}-\d{4,}(?:-\d+)?)\s*[-:–|]\s*/;
export function splitTitle(full: string): { id: string; rule: string; title: string } {
  let title = full.replace(/\s+/g, ' ').trim(), id = '', rule = '';
  const akamai = title.match(/^(AKAM-CASE)\s*#?\s*(F-CS-\d+)\s*[-:–|]?\s*(.*)$/i);
  if (akamai) return { id: akamai[2], rule: '', title: akamai[3] || akamai[1] };
  for (const r of NUMBER) { const m = title.match(r); if (m && title.length > m[0].length) { id = m[1]; title = title.slice(m[0].length); break; } }
  const m = title.match(RULE); if (m && title.length > m[0].length) { rule = m[1]; title = title.slice(m[0].length); }
  return { id, rule, title };
}
/** The whole title after a part of it was edited. Parts that were not touched stay exactly as they were written. */
export function joinTitle(c: Pick<Case, 'full' | 'id' | 'rule' | 'title'>, next: { id?: string; title?: string }): string {
  const id = (next.id ?? c.id).trim(), title = (next.title ?? c.title).replace(/\s+/g, ' ').trim(), full = c.full.replace(/\s+/g, ' ').trim();
  // A note named with only its number keeps the number when it gets a title.
  if (!id && /^RQ-?\d{5,}$/i.test(c.title) && title && !title.includes(c.title)) return `${c.title} - ${title}`;
  if (id === c.id && c.title && title && full.endsWith(c.title)) return full.slice(0, full.length - c.title.length) + title;
  return [id, c.rule, title].filter(Boolean).join(' - ');
}

/** Same rule Responder uses for file names, so both plugins always agree on the name of a note. */
export function fileNameFor(title: string): string {
  const name = title.replace(/[\\/:*?"<>|]/g, '-').replace(/[#^[\]|]/g, '-').trim().replace(/^[. ]+/, '').slice(0, 60).replace(/[\uD800-\uDBFF]$/, '').replace(/[. ]+$/, '');
  return /^(?:archive|attachments)$/i.test(name) ? `${name} (task)` : name || 'New case';
}

const text = (v: unknown): string => str(v).trim();
const list = (v: unknown): string[] => (Array.isArray(v) ? v : v == null || v === '' ? [] : [v]).map(text).filter(Boolean);
export const isCase = (fm: Record<string, unknown> | undefined | null): fm is Record<string, unknown> => fm?.['pm-task'] === true;
export function readCase(path: string, fm: Record<string, unknown>, statuses: Status[]): Case {
  const full = text(fm.title) || path.replace(/^.*\//, '').replace(/\.md$/, ''), parts = splitTitle(full), tags = list(fm.tags), status = text(fm.status);
  const at = statuses.findIndex(s => s.id === status), col = at < 0 ? 0 : at, done = !!statuses[col]?.done, progress = Number(fm.progress) || 0;
  return {
    path, full, ...parts, kind: kindOf(tags, parts.title), tags, status, col,
    sev: labelOf(SEVERITIES, text(fm.severity)), step: done ? 4 : Math.min(3, Math.floor(progress / 25)),
    created: text(fm.createdAt), alerted: text(fm.detectedAt), responded: text(fm.respondedAt), resolved: text(fm.resolvedAt), closed: text(fm.completed),
    verdict: labelOf(VERDICTS, text(fm.verdict)), who: list(fm.assignees), incident: text(fm.issueType) === 'incident', iocs: readIocs(fm.iocs),
    uid: text(fm.id), parent: text(fm.type) === 'subtask' || text(fm.parentId) ? text(fm.parentId) || '?' : '', project: text(fm.projectId),
  };
}

/** The properties to write when a case moves to another column: the same stamps Responder makes. */
export function moveFields(c: Case, to: number, statuses: Status[], now = Date.now()): Record<string, unknown> {
  const s = statuses[to], was = !!statuses[c.col]?.done, t = iso(now), out: Record<string, unknown> = { status: s.id };
  if (c.incident && !c.responded) out.respondedAt = t;
  if (s.done && !was) { out.progress = 100; out.completed = t.slice(0, 10); if (c.incident && !c.resolved) out.resolvedAt = t; }
  if (!s.done && was) { out.progress = 75; out.completed = ''; if (c.resolved) out.resolvedAt = ''; }
  return out;
}
/** What is known about a case by its times, to start a timeline with. */
export const timesOf = (c: Case): [at: number, text: string][] => ([[c.alerted, 'Detection: the alert fired'], [c.created, 'Response: the case was created'], [c.responded, 'Response: the case was picked up'], [c.resolved, 'Response: the case was resolved']] as const).flatMap(([t, x]) => ms(t) ? [[ms(t), x]] : []);
export const startOf = (c: Case): number => ms(c.alerted) || ms(c.created);
export const nameOf = (c: Pick<Case, 'id' | 'title'>): string => c.id || c.title || 'New case';
