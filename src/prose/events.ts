/** What can be done to a timeline with one click. Like the keys, each of these is one change of the text, and Undo takes it back. */
import { ChangeSet } from '@codemirror/state';
import { after, has, timeline, toggle, type, type Doc, type Edit } from './edit.ts';
import type { Row } from './parse.ts';
import { NAMES, type Part, type Sort, type Style } from './timeline.ts';

const make = (d: Doc, changes: { from: number; to?: number; insert?: string }[], head: number, side = 1): Edit => { const c = ChangeSet.of(changes, d.text.length); return { changes: c, head: c.mapPos(head, side) }; };
const rowAt = (d: Doc, pos: number): number => { let i = 0; while (d.rows[i + 1] && d.rows[i + 1].from <= pos) i++; return i; };
/** The rows of the timeline a place is in, or that is below its hidden line. */
export function block(d: Doc, pos: number): { rows: Row[]; head: Part } | null {
  let i = rowAt(d, pos); if (!d.rows[i].tl) return null; while (!d.rows[i].tl!.head) i--; const head = d.rows[i].tl!; let e = i + 1; while (d.rows[e]?.tl && !d.rows[e].tl!.head) e++; return { rows: d.rows.slice(i + 1, e), head };
}
/** The event, step or process a place is in. */
export function itemAt(d: Doc, pos: number): Row | null { const b = block(d, pos); if (!b) return null; const L = b.rows.filter(r => r.from <= pos && r.kind === 'li' && (b.head.style === 'chain' || r.tl!.top)); return L[L.length - 1] ?? null; }

/** Ticks a step off, or opens it again. */
export function tick(d: Doc, pos: number): Edit | null {
  const r = itemAt(d, pos); if (!r?.tl!.n) return null; const t = d.text.slice(r.from, r.at), at = r.from + t.match(/^\s*[-*+]\s+/)![0].length; return make(d, [{ from: at, to: r.at, insert: r.tl.done ? '' : '[x] ' }], Math.max(pos, r.at));
}
/** Marks a process as suspicious or an event as a key event, or takes that back. Its words are highlighted, so every other reader of the note sees it too. */
export function suspect(d: Doc, pos: number): Edit | null {
  const r = itemAt(d, pos); if (!r || r.tl!.style === 'steps' || r.at === r.to) return null; const { label, time } = r.tl!; let from = label ? label[1] : time ? afterTime(d, r) : r.at; from += d.text.slice(from, r.to).match(/^\s*/)![0].length; if (from >= r.to) return null;
  if (r.tl!.marked) { const L = r.pairs.filter(p => p.look === 'mark'); return make(d, L.flatMap(p => [{ from: p.a, to: p.from }, { from: p.to, to: p.b }]).sort((a, b) => a.from - b.from), pos); }
  const e = has(d, from, r.to, 'mark') ? null : toggle(d, from, r.to, 'mark', () => 1, Math.max(from, pos)); return e && { changes: e.changes, head: pos < from ? pos : e.head };
}
/** Where the text begins behind the time: behind the sign that ends a bold one, and behind the comma. */
function afterTime(d: Doc, r: Row): number { let at = r.tl!.time![1]; for (const x of r.pairs) if (x.to === at) at = Math.max(at, x.b); return at + d.text.slice(at, r.to).match(/^[,:]?\s*(?:[-–] )?/)![0].length; }
/** Says what kind of event it is. null takes that away. The word is written into the text, in front of what happened. */
export function setKind(d: Doc, pos: number, kind: Sort | null): Edit | null {
  const r = itemAt(d, pos); if (!r || r.tl!.style !== 'events') return null; const { label, time, kind: now } = r.tl!, word = kind ? `${NAMES.find(n => n[0] === kind)![1]}: ` : '';
  if (label && now) { const end = label[1] + d.text.slice(label[1], r.to).match(/^\s*/)![0].length; return make(d, [{ from: label[0], to: end, insert: word }], Math.max(pos, end)); }
  if (!word) return null; const at = time ? afterTime(d, r) : r.at;
  const gap = at > r.at && !/\s/.test(d.text[at - 1]) ? ' ' : ''; return make(d, [{ from: at, insert: gap + word }], Math.max(pos, at));
}
/** Writes events in another order. A time that took its day from above gets it written out when it moves. */
function arrange(d: Doc, pos: number, order: (tops: Row[]) => Row[] | null): Edit | null {
  const b = block(d, pos)!, tops = b.rows.filter(r => r.tl!.top), end = b.rows[b.rows.length - 1].to, now = order(tops); if (!now) return null; const own = itemAt(d, pos), out: string[] = []; let day = '', head = 0, len = 0;
  for (const r of now) {
    const x = d.text.slice(r.from, tops[tops.indexOf(r) + 1]?.from ?? end).trimEnd(), was = r.at === r.to && !x.includes('\n') ? d.text.slice(r.from, r.to) : x, w = r.tl!.when; let t = was;
    if (w) { if (!w.own && w.day && w.day !== day) { const p = r.tl!.time![0] - r.from; t = `${t.slice(0, p)}${w.day} ${t.slice(p)}`; } if (w.day) ({ day } = w); } if (r === own) head = len + t.length - (was.length - Math.min(was.length, Math.max(0, pos - r.from))); out.push(t); len += t.length + 1;
  }
  return { changes: ChangeSet.of([{ from: tops[0].from, to: end, insert: out.join('\n') }], d.text.length), head: tops[0].from + head };
}
/** Puts the events in the order of their times. One without a time stays behind the one it was written after. null: they are in order, or their days cannot be compared. */
export function sort(d: Doc, pos: number): Edit | null {
  if (!block(d, pos)?.head.head!.mixed) return null;
  return arrange(d, pos, tops => { if (new Set(tops.flatMap(r => r.tl!.when?.key ?? [])).size > 1) return null; let at = -Infinity; return tops.map((r, i) => { at = r.tl!.when?.at ?? at; return { r, at, i }; }).sort((x, y) => x.at === y.at ? x.i - y.i : x.at - y.at).map(x => x.r); });
}
/** The rows from an item to the end of what is under it. */
function family(d: Doc, r: Row): Row[] { const b = block(d, r.at)!.rows, k = b.indexOf(r); let e = k + 1; while (b[e] && (b[e].kind !== 'li' || b[e].depth > r.depth)) e++; while (b[e - 1].kind === 'gap') e--; return b.slice(k, e); }
/** Moves an event, a step or a process past the one next to it, with everything under it. */
export function move(d: Doc, pos: number, dir: 1 | -1): Edit | null {
  const r = itemAt(d, pos); if (!r || r.tl!.fact) return null; const b = block(d, pos)!.rows, L = b.filter(x => x.kind === 'li' && x.depth === r.depth), next = L[L.indexOf(r) + dir]; if (!next || next.tl!.fact) return null; if (r.tl!.style === 'events') return arrange(d, pos, tops => { const now = [...tops], i = now.indexOf(r); [now[i], now[i + dir]] = [now[i + dir], now[i]]; return now; });
  const [x, y] = dir > 0 ? [r, next] : [next, r]; if (b.slice(b.indexOf(x), b.indexOf(y)).some(q => q.kind === 'li' && q.depth < r.depth)) return null; const X = family(d, x), Y = family(d, y), end = Y[Y.length - 1].to, xs = d.text.slice(x.from, X[X.length - 1].to), mid = d.text.slice(X[X.length - 1].to, y.from), ys = d.text.slice(y.from, end);
  return { changes: ChangeSet.of([{ from: x.from, to: end, insert: ys + mid + xs }], d.text.length), head: r === x ? pos + ys.length + mid.length : pos - xs.length - mid.length };
}
/** A new process under this one, behind those that are there. For an event it is a detail. */
export function child(d: Doc, pos: number, first = false): Edit | null {
  const r = itemAt(d, pos); if (!r || r.tl!.fact) return null; const F = family(d, r), kid = F.find(x => x.kind === 'li' && x !== r), own = d.text.slice(r.from, r.at).match(/^(\s*)([-*+])/)!, sign = kid ? d.text.slice(kid.from, kid.at).match(/^\s*[-*+]/)?.[0] ?? `${own[1]}    -` : `${own[1]}    ${own[2]}`, at = first ? r.to : F[F.length - 1].to, x = `\n${sign} `;
  return { changes: ChangeSet.of([{ from: at, insert: x }], d.text.length), head: at + x.length };
}
/** Enter at the end of something that has more under it. The new line would take all of that with it, so it goes under it as well, or behind all of it when that is folded away. null: Enter does what it always does. */
export function enterItem(d: Doc, pos: number, folded: boolean): Edit | null {
  const r = itemAt(d, pos); if (!r || pos !== r.to || r.at === r.to || !r.tl!.under || r.tl!.fact) return null; if (!folded) { const F = family(d, r); return F[1].kind === 'li' ? child(d, pos, true) : null; }
  const F = family(d, r), x = `\n${d.text.slice(r.from, r.at).match(/^\s*[-*+]/)![0]} `, at = F[F.length - 1].to; return { changes: ChangeSet.of([{ from: at, insert: x }], d.text.length), head: at + x.length };
}
/** Makes pasted text fit: "a.exe -> b.exe" becomes a tree, and the times of log lines are written like the others here. */
export function pasted(style: Style, t: string): string {
  if (style === 'chain') { const L = t.trim().split('\n'); return L.map(l => { const strong = l.split(/\s*(?:→|⟶|➜|-{1,2}>|=>)\s*/), weak = l.split(/\s+>\s+/), P = strong.length > 1 ? strong : weak.length > 1 && weak.every(p => /^"?\S+\.(?:exe|com|app)\b/i.test(p)) ? weak : null; return !P || P.some(p => !p.trim()) ? l : P.map((p, i) => `${'    '.repeat(i)}- ${p.replace(/^\s*[-*+]\s+/, '').trim()}`).join('\n'); }).join('\n'); }
  if (style !== 'events') return t; let day = '';
  return t.split('\n').map(l => { const m = l.match(/^(\s*(?:[-*+]\s+)?)["[]?(\d{4}-\d\d-\d\d)[T ](\d\d:\d\d(?::\d\d)?)(?:[.,]\d+)?(\s?(?:Z|UTC|GMT|\+00:?00))?(?![\w:+])["\]]?[\s,;|]*(?:[-–] )?(?=[^\s.,;"'\])])/); if (!m) return l; const same = m[2] === day; day = m[2]; return `${m[1]}${same ? '' : `${m[2]} `}${m[3]}${m[4] ? ' UTC' : ''}, ${l.slice(m[0].length)}`; }).join('\n');
}
const two = (n: number): string => String(n).padStart(2, '0');
export const day = (t: number): string => new Date(t).toISOString().slice(0, 10), clock = (t: number): string => { const x = new Date(t); return `${two(x.getUTCHours())}:${two(x.getUTCMinutes())} UTC`; };
/** A new one at the end, before the closing Details. now: it starts with the time it is. */
export function add(d: Doc, pos: number, now?: number): Edit | null {
  const b = block(d, pos); if (!b) return null; const tops = b.rows.filter(r => r.tl!.top && !r.tl!.fact), last = tops[tops.length - 1], k = b.rows.indexOf(last); let e = k; while (b.rows[e + 1] && !b.rows[e + 1].tl!.top) e++; while (b.rows[e].kind === 'gap') e--;
  const known = tops.map(r => r.tl!.when?.day).filter(Boolean).pop(), when = now == null ? '' : `${known === day(now) ? '' : `${day(now)} `}${clock(now)}, `, pad = d.text.slice(last.from, last.at).match(/^\s*[-*+]/)![0]; if (last.at === last.to && last === b.rows[e]) return make(d, [{ from: last.to, insert: when }], last.to); // the last one is still empty
  const x = `\n${pad} ${when}`; return { changes: ChangeSet.of([{ from: b.rows[e].to, insert: x }], d.text.length), head: b.rows[e].to + x.length };
}
/** Starts a timeline with times that are already known. */
export function filled(d: Doc, pos: number, list: [at: number, text: string][]): Edit | null {
  const e = timeline(d, pos, 'events'); if (!e || !list.length || d.rows[rowAt(d, pos)].tl || d.rows[rowAt(d, pos)].kind === 'li') return null; let was = ''; const t = [...list].sort((a, b) => a[0] - b[0]).map(([at, x]) => { const now = day(at), s = `${now === was ? '' : `${now} `}${clock(at)}, ${x}`; was = now; return s; }).join('\n- ');
  const f = type(after(d, e), e.head, e.head, t); return { changes: e.changes.compose(f.changes), head: f.head };
}
