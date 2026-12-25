/** Reads a daily hunt note the way Claude's threat hunt workflow writes it. Missing parts are fine. */
import { readTracker } from './tracker.ts';

export interface Hunt {
  path: string; file: string; date: string; title: string; sev: string; status: string; src: string; url: string;
  sum: string[]; imp: string; rel: string[][]; key: string[][]; ioc: string[][]; none: string[][]; att: string[][]; q: [string, string][]; done: string[];
  /** The note's own copy of its tracker row, by column. */
  row: Record<string, string> | null;
}
const clean = (t: string): string => t.replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, '$2').replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g, '$1').trim();
/** The lines of a table as cells, with the heading first. */
export function grid(body: string): string[][] {
  const rows: string[][] = [];
  for (const l of body.split('\n')) {
    if (!l.trim().startsWith('|')) continue; const cells = l.trim().split(/(?<!\\)\|/).slice(1, -1).map(c => c.replace(/\\\|/g, '|').trim());
    if (cells.length && cells.every(c => !c || /^:?-+:?$/.test(c))) continue; rows.push(cells);
  }
  return rows;
}
const table = (body: string): string[][] => grid(body).slice(1).map(r => r.map(clean));
const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
export function dateOf(name: string, field: string): string {
  const d = name.match(/^(\d{2})-(\d{2})-(\d{4})/) ?? field.match(/^(\d{2})[-/](\d{2})[-/](\d{4})/); if (d) return `${d[3]}-${d[2]}-${d[1]}`;
  const i = field.match(/^(\d{4}-\d{2}-\d{2})/); if (i) return i[1];
  const w = field.match(/^(\d{1,2}) ([A-Za-z]+) (\d{4})/), m = w ? MONTHS.indexOf(w[2].toLowerCase()) : -1;
  return w && m >= 0 ? `${w[3]}-${String(m + 1).padStart(2, '0')}-${w[1].padStart(2, '0')}` : '';
}
/** Only tables with a Value column list indicators. Columns are found by their heading. */
function iocRows(body: string): string[][] {
  const out: string[][] = []; let head: string[] | null = null;
  for (const l of body.split('\n')) {
    if (!l.trim().startsWith('|')) { head = null; continue; }
    const r = grid(l)[0]; if (!r) continue;
    if (!head) { head = r.map(c => c.replace(/\*\*/g, '').trim().toLowerCase()); continue; }
    const v = head.indexOf('value'), ty = head.indexOf('type'), cx = head.indexOf('context');
    if (v >= 0) out.push([r[ty] ?? '', r[v] ?? '', r[cx < 0 ? v + 1 : cx] ?? ''].map(clean));
  }
  return out;
}
export function parseHunt(path: string, source: string): Hunt {
  const t = source.replace(/\r/g, ''), file = path.replace(/^.*\//, '').replace(/\.md$/, ''), fm = t.match(/^---\n([\s\S]*?)\n---\n/), body = fm ? t.slice(fm[0].length) : t;
  const field = (k: string): string => body.match(new RegExp(`^\\*\\*${k}:\\*\\*[ \\t]*(.+)$`, 'm'))?.[1].trim() ?? fm?.[1].match(new RegExp(`^${k.toLowerCase()}:[ \\t]*(.+)$`, 'm'))?.[1].trim().replace(/^"|"$/g, '') ?? '';
  const secs: [string, string[]][] = []; let fence = false;
  for (const l of body.split('\n')) {
    if (l.startsWith('```')) fence = !fence; const m = fence ? null : l.match(/^## (.+)$/);
    if (m) secs.push([m[1].trim(), []]); else if (secs.length && (fence || l.trim() !== '---')) secs[secs.length - 1][1].push(l);
  }
  const sec = (w: string): string => secs.find(([k]) => k.toLowerCase().includes(w))?.[1].join('\n').trim() ?? '';
  const src = field('Source'), sev = field('Severity').toLowerCase(), rel = sec('relevance'), q: [string, string][] = []; let label = '', code: string[] | null = null;
  for (const l of sec('hunting queries').split('\n')) {
    if (l.startsWith('```')) { if (!code) code = []; else { q.push([clean(label) || 'Query', code.join('\n')]); code = null; } }
    else if (code) code.push(l); else if (/^#{3,5} /.test(l)) label = l.replace(/^#+\s*/, '');
  }
  const ioc = iocRows(sec('iocs')), named = file.match(/^\d{2}-\d{2}-\d{4}-(.+)$/), h1 = body.match(/^# (.+)$/m);
  return {
    path, file, date: dateOf(file, field('Date')), title: h1 ? clean(h1[1]) : (named?.[1] ?? file).replace(/-/g, ' '),
    sev: ['Critical', 'High', 'Medium', 'Low'].find(s => sev.startsWith(s.toLowerCase())) ?? '', status: field('Status').split(' (')[0] || 'Open',
    src: clean(src.split(/https?:\/\/|;/)[0]).replace(/^[ ,(]+|[ ,(]+$/g, '') || 'Source not given', url: src.match(/https?:\/\/[^\s,;)]+/)?.[0] ?? '',
    sum: sec('executive summary').split(/\n\s*\n/).map(clean).filter(Boolean),
    key: [...sec('key details').matchAll(/^- \*\*(.+?):\*\*[ \t]*(.+)$/gm)].map(m => [clean(m[1]), clean(m[2])]),
    ioc: ioc.filter(i => !/^none/i.test(i[1])), none: ioc.filter(i => /^none/i.test(i[1])), att: table(sec('mitre')).filter(r => r.length >= 3).map(r => r.slice(0, 3)),
    rel: table(rel), imp: clean(rel.match(/\*\*Impact Assessment:\*\*[ \t]*(.+)/)?.[1] ?? ''), q, done: [...sec('actions taken').matchAll(/^- (.+)$/gm)].map(m => clean(m[1])), row: readTracker(sec('tracker row'))?.rows[0] ?? null,
  };
}
export const undone = (t: string): boolean => /\bnot (yet )?(been )?(run|checked|done|verified|searched)\b|^no .*\bdone\b|to do\b|pending/i.test(t);
