/** The daily hunts tracker: the table that Claude's workflow adds a row to for every hunt. Its columns are taken as they are. Only the Status of a row is ever changed. */
import { dateOf, grid, type Hunt } from './parse.ts';

export interface Tracker { cols: string[]; rows: Record<string, string>[] }
/** One row of the table on the screen. off means the row is struck through in the tracker. */
export interface Line { id: string; hunt: Hunt | null; date: string; off: boolean; v: Record<string, string> }
/** Used while there is no tracker note. */
export const COLS = ['Date', 'Severity', 'Status', 'Source', 'Threat Type', 'Hunt Type', 'Incident Link', 'Description', 'Action Taken', 'IOCs', 'CVE', 'Reference (Article/Link)', 'Hunt Note'];
/** "IOCs/Tags" and "IOCs" are the same column, and so are "Description/Finding" and "Description". */
export const colKey = (label: string): string => label.toLowerCase().replace(/[(/].*$/, '').trim();

const isHead = (r: string[]): boolean => { const k = r.map(c => colKey(c.replace(/\*\*/g, ''))); return k.includes('date') && k.includes('severity'); };
/** The heading of another table, such as a legend: the first line of a table, with a line of dashes under it. A tracker goes on after an empty line, but not past this. */
const other = (L: string[], n: number): boolean => !L[n - 1]?.trim().startsWith('|') && /^\s*\|[\s|:-]*-[\s|:-]*$/.test(L[n + 1] ?? '');
export function readTracker(text: string): Tracker | null {
  let cols: string[] | null = null, head: string[] | null = null; const out: Record<string, string>[] = [], L = text.replace(/\r/g, '').split('\n');
  L.forEach((l, n) => {
    const r = grid(l)[0]; if (!r) return; if (isHead(r)) { head = r.map(c => c.replace(/\*\*/g, '').trim()); cols ??= head; return; }
    if (other(L, n)) head = null; if (head) out.push(Object.fromEntries(head.map((c, i) => [colKey(c), r[i] ?? ''])));
  });
  return cols && { cols, rows: out };
}

const STRUCK = /^~~([\s\S]*)~~$/, noteIn = (t: string): string => (t.replace(/~~/g, '').match(/\[\[([^\]|#]+)/)?.[1] ?? '').replace(/^.*\//, '').replace(/\.md$/, '').trim();
/** A hunt note without a tracker row still gets a line, from what the note itself says. */
const own = (h: Hunt): Record<string, string> => ({ date: h.date, severity: h.sev, status: h.status, source: h.src, description: h.sum[0] ?? '', iocs: h.ioc.map(i => `[${(i[1] ?? '').replace(/`/g, '').trim()}]`).join(' '), reference: h.url });
/** Every row of the tracker, then the hunts that are not in it. The tracker comes first because that is where a status is changed later. */
export function lines(t: Tracker | null, hunts: Hunt[]): Line[] {
  const by = new Map(hunts.map(h => [h.file, h])), seen = new Map<Hunt | null, number>(), out: Line[] = [];
  const add = (v: Record<string, string>, hunt: Hunt | null): void => {
    const n = seen.get(hunt) ?? 0, full = Object.values(v).filter(Boolean), off = full.length > 0 && full.every(c => STRUCK.test(c)); seen.set(hunt, n + 1); if (off) v = Object.fromEntries(Object.entries(v).map(([k, c]) => [k, c.replace(STRUCK, '$1')]));
    out.push({ id: `${hunt?.path ?? ''}#${n}`, hunt, date: dateOf('', v.date ?? '') || hunt?.date || '', off, v });
  };
  for (const v of t?.rows ?? []) add(v, by.get(noteIn(v['hunt note'] ?? '')) ?? null); for (const h of hunts) if (!seen.has(h)) add(h.row ?? own(h), h); return out;
}
/* ── the status of a hunt: Open, In Progress or Closed, the words Claude's workflow uses ── */
export const STATES = ['Open', 'In Progress', 'Closed'] as const; export type State = typeof STATES[number];
export const stateOf = (t: string): State => { const v = t.replace(/[~*]/g, '').trim(); return /^(closed|done)/i.test(v) ? 'Closed' : /progress/i.test(v) ? 'In Progress' : 'Open'; };
/** Writes the status in the rows that are meant and leaves every other character alone. A struck row stays struck, and columns that are lined up with spaces stay lined up. */
function rows(text: string, status: string, mine: (r: Record<string, string>) => boolean): string {
  let head: string[] | null = null, wide: number[] = [];
  return text.split('\n').map((l, n, L) => {
    if (!l.trim().startsWith('|')) return l; const raw = l.split(/(?<!\\)\|/), c = raw.slice(1, -1).map(x => x.replace(/\\\|/g, '|').trim());
    if (isHead(c)) { wide = raw.slice(1, -1).map(x => x.length); head = c.map(x => colKey(x.replace(/\*\*/g, ''))); return l; } if (other(L, n)) head = null; const at = head?.indexOf('status') ?? -1; if (!head || at < 0 || at >= c.length || c.every(x => !x || /^:?-+:?$/.test(x)) || !mine(Object.fromEntries(head.map((k, i) => [k, c[i] ?? ''])))) return l;
    const was = raw[at + 1], rest = c.map((_, i) => i).filter(i => i !== at), lined = rest.filter(i => raw[i + 1].length === wide[i]).length > rest.length / 2, v = STRUCK.test(was.trim()) ? `~~${status}~~` : status, end = was.endsWith('\r') ? '\r' : ''; raw[at + 1] = ` ${v} `.padEnd(lined ? wide[at] : 0) + end; return raw.join('|');
  }).join('\n');
}
/** In the tracker: every row that links to this hunt note. */
export const setInTracker = (text: string, file: string, status: string): string => rows(text, status, r => noteIn(r['hunt note'] ?? '') === file);
/** In the hunt note: its Status line, and its own copy of the tracker row. */
export function setInNote(text: string, status: string): string {
  const L = text.split('\n'), top = L[0].trim() === '---' ? L.findIndex((l, i) => i > 0 && l.trim() === '---') + 1 : 0; let fence = false, at = -1, after = -1; for (let i = top; i < L.length && !/^## /.test(L[i]); i++) { if (L[i].startsWith('```')) fence = !fence; if (fence) continue; if (/^\*\*Status:\*\*/.test(L[i])) { at = i; break; } if (/^\*\*(Severity|Date|Analyst|Shift):\*\*/.test(L[i]) || (after < 0 && /^# /.test(L[i]))) after = i; }
  if (at >= 0) L[at] = L[at].replace(/^(\*\*Status:\*\*[ \t]*)[^\r]*/, (_, a: string) => `${/\s$/.test(a) ? a : `${a} `}${status}`); else if (after >= 0) L.splice(after + 1, 0, ...(/^# /.test(L[after]) ? ['', `**Status:** ${status}`] : [`**Status:** ${status}`]));
  else L.splice(top, 0, `**Status:** ${status}`, ''); // no heading and no fields: at the very top
  const t = L.join('\n'), from = t.search(/^## .*tracker row.*$/im); if (from < 0) return t; const to = t.indexOf('\n## ', from) + 1 || t.length; let first = true; return t.slice(0, from) + rows(t.slice(from, to), status, () => { const f = first; first = false; return f; }) + t.slice(to);
}
/** "[a[.]b], [c]" is a and c. Text outside the brackets counts too. */
export const items = (t: string): string[] => { const L: string[] = [], rest = t.replace(/\[((?:[^[\]]|\[[^[\]]*\])+)\]/g, (_, v: string) => { L.push(v.trim()); return ','; }); return [...L, ...rest.split(/[,;]/).map(x => x.trim())].filter(Boolean); };
