/** What can be done to a timeline with one click. Like the keys, each of these is one change of the text, and Undo takes it back. */
import { ChangeSet } from '@codemirror/state';
import { after, has, past, timeline, toggle, type Doc, type Edit } from './edit.ts';
import type { Row } from './parse.ts';
import { treeIn } from './gather.ts';
import { NODES, named, type Node } from './infer.ts';
import { date, iso, stamp } from '../util.ts';
import { NAMES, clockOf, dayOf, type Part, type Sort, type Style } from './timeline.ts';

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
  const r = itemAt(d, pos); if (!r || r.tl!.style === 'steps' || r.at === r.to) return null; const { label, isAt, time } = r.tl!; let from = label || isAt ? r.tl!.text! : time ? afterTime(d, r) : r.at; from += d.text.slice(from, r.to).match(/^\s*/)![0].length; if (from >= r.to) return null;
  if (r.tl!.marked) { const L = r.pairs.filter(p => p.look === 'mark'); return make(d, L.flatMap(p => [{ from: p.a, to: p.from }, { from: p.to, to: p.b }]).sort((a, b) => a.from - b.from), pos); }
  const c = r.tl!.code, w = d.text.slice(from, r.to); if (c && !r.pairs.length && !w.includes('`') && /==(?!\s*$)/.test(w)) return make(d, [{ from: c[0], insert: '==`' }, { from: c[1], insert: '`==' }], pos, -1); // the == of an encoded value would end the highlight. In code it does not
  const e = has(d, from, r.to, 'mark') ? null : toggle(d, from, r.to, 'mark', () => 1, Math.max(from, pos)); return e && { changes: e.changes, head: pos < from ? pos : e.head };
}
/** Where the text begins behind the time: behind the sign that ends a bold one, and behind the comma. */
function afterTime(d: Doc, r: Row): number { let at = r.tl!.time![1]; for (let x; (x = r.pairs.find(p => p.to === at)); ) at = x.b; return at + d.text.slice(at, r.to).match(/^[,:]?\s*(?:[-–] )?/)![0].length; }
/** Says what kind of event it is, or what a line of a process tree is. null takes that away. The word is written into the text, in front of what happened. */
export function setKind(d: Doc, pos: number, kind: Sort | Node | null): Edit | null {
  const r = itemAt(d, pos); if (!r || r.tl!.style === 'steps') return null; const t = r.tl!, tree = t.style === 'chain', { time } = t, label = tree ? t.isAt : t.kind && !t.auto ? t.label : undefined, name = (tree ? NODES : NAMES).find(n => n[0] === kind)?.[1] ?? '', word = name && `${name}: `; if (kind && !name) return null;
  if (label) {
    if (kind) return make(d, [{ from: label[0], to: label[0] + d.text.slice(...label).match(/^[^*=:]*/)![0].length, insert: name }], Math.max(pos, label[1]));
    let [a, end] = label; for (let x; (x = r.pairs.find(p => p.a < a && p.b > a && !d.text.slice(p.from, a).trim() && (p.b <= end || !d.text.slice(end, p.to).trim()))); ) { a = x.a; end = Math.max(end, x.b); } // **Email:** goes with its signs
    if (r.pairs.some(p => p.to === end)) a -= d.text.slice(r.at, a).match(/\s*$/)![0].length; else end += d.text.slice(end, r.to).match(/^\s*/)![0].length; return make(d, [{ from: a, to: end }], Math.max(pos, end));
  }
  if (!word) return null; const at = time ? afterTime(d, r) : r.at;
  const gap = at > r.at && !/\s/.test(d.text[at - 1]) ? ' ' : ''; return make(d, [{ from: at, insert: gap + word }], Math.max(pos, at));
}
/** The events after midnight, when only the one before it has a day: from late in the evening to early in the morning. Their day is not certain, so it is never written. */
function nights(tops: Row[]): Set<Row> {
  const out = new Set<Row>(); let was = -1, on = false; for (const r of tops) { const w = r.tl!.when; if (r.tl!.day || w?.own) on = false; else if (!w && r.tl!.time) { on = false; was = -1; } if (w) { const c = ((w.at % 1440) + 1440) % 1440; if (!w.own && was >= 1080 && c < 360) on = true; was = c; } if (on) out.add(r); } return out;
}
/** Writes events in another order. A time that took its day from above gets it written out when it moves. */
function arrange(d: Doc, pos: number, order: (tops: Row[]) => Row[] | null): Edit | null {
  const b = block(d, pos)!, tops = b.rows.filter(r => r.tl!.top), end = past(d.text, b.rows[b.rows.length - 1]), now = order(tops); if (!now) return null; const own = itemAt(d, pos), out: string[] = [], late = nights(tops); let day = '', head = 0, len = 0;
  for (const r of now) {
    const x = d.text.slice(r.from, tops[tops.indexOf(r) + 1]?.from ?? end).replace(/(?:\n[ \t]*)+$/, ''), was = r.at === r.to && !x.includes('\n') ? d.text.slice(r.from, r.to) : x, w = r.tl!.when, at = r.tl!.day ?? r.tl!.time, date = at && d.text.slice(...at); let t = was; if (w?.own && /^\d\d-\d\d/.test(date || '') && /^\d{4}-/.test(w.day) && day.slice(0, 4) !== w.day.slice(0, 4)) { const p = at![0] - r.from; t = `${t.slice(0, p)}${w.day.slice(0, 5)}${t.slice(p)}`; } // a day without a time counts for the ones below it too
    if (w) { if (!w.own && w.day && w.day !== day && !late.has(r)) { const p = r.tl!.time![0] - r.from; t = `${t.slice(0, p)}${w.day} ${t.slice(p)}`; } if (late.has(r)) day = ''; else if (w.day) ({ day } = w); } else if (date && !/^\d{1,2}:/.test(date)) day = date.replace(/[\sT,:]+$/, ''); if (r === own) head = len + t.length - (was.length - Math.min(was.length, Math.max(0, pos - r.from))); out.push(t); len += t.length + 1;
  }
  return { changes: ChangeSet.of([{ from: tops[0].from, to: end, insert: out.join('\n') }], d.text.length), head: tops[0].from + head };
}
/** Puts the events in the order of their times. One without a time stays behind the one it was written after. null: they are in order, or their days cannot be compared. */
export function sort(d: Doc, pos: number): Edit | null {
  if (!block(d, pos)?.head.head!.mixed) return null;
  return arrange(d, pos, tops => { if (nights(tops).size || new Set(tops.flatMap(r => r.tl!.when?.key ?? [])).size > 1) return null; let at = -Infinity; return tops.map((r, i) => { at = r.tl!.when?.at ?? at; return { r, at, i }; }).sort((x, y) => x.at === y.at ? x.i - y.i : x.at - y.at).map(x => x.r); });
}
/** The rows from an item to the end of what is under it. */
function family(d: Doc, r: Row): Row[] { const b = block(d, r.at)!.rows, k = b.indexOf(r); let e = k + 1; while (b[e] && (b[e].kind !== 'li' || b[e].depth > r.depth)) e++; while (b[e - 1].kind === 'gap') e--; return b.slice(k, e); }
/** Moves an event, a step or a process past the one next to it, with everything under it. */
export function move(d: Doc, pos: number, dir: 1 | -1): Edit | null {
  const r = itemAt(d, pos); if (!r || r.tl!.fact) return null; const b = block(d, pos)!.rows, L = b.filter(x => x.kind === 'li' && x.depth === r.depth), next = L[L.indexOf(r) + dir]; if (!next || next.tl!.fact) return null; if (r.tl!.style === 'events') return arrange(d, pos, tops => { const now = [...tops], i = now.indexOf(r); [now[i], now[i + dir]] = [now[i + dir], now[i]]; return now; });
  const [x, y] = dir > 0 ? [r, next] : [next, r]; if (b.slice(b.indexOf(x), b.indexOf(y)).some(q => q.kind === 'li' && q.depth < r.depth)) return null; const X = family(d, x), Y = family(d, y), end = past(d.text, Y[Y.length - 1]), xe = past(d.text, X[X.length - 1]), xs = d.text.slice(x.from, xe), mid = d.text.slice(xe, y.from), ys = d.text.slice(y.from, end);
  return { changes: ChangeSet.of([{ from: x.from, to: end, insert: ys + mid + xs }], d.text.length), head: r === x ? pos + ys.length + mid.length : pos - xs.length - mid.length };
}
/** What the one at a place can change places with: those on its level under the same one. */
export function siblings(d: Doc, pos: number): Row[] {
  const r = itemAt(d, pos); if (!r || r.tl!.fact) return []; const b = block(d, pos)!.rows, k = b.indexOf(r); let a = k, z = k; const higher = (x: Row): boolean => x.kind === 'li' && x.depth < r.depth; while (a > 0 && !higher(b[a - 1])) a--; while (b[z + 1] && !higher(b[z + 1])) z++;
  return b.slice(a, z + 1).filter(x => x.kind === 'li' && x.depth === r.depth && !x.tl!.fact);
}
/** All that have somewhere to go, found in one pass: a long timeline is drawn again with every key. */
export function movable(d: Doc): Set<Row> {
  const out = new Set<Row>(); let open: Row[][] = []; const shut = (g: Row[]): void => { if (g.length > 1) for (const x of g) out.add(x); }, end = (): void => { open.forEach(shut); open = []; };
  for (const r of d.rows) { if (!r.tl || r.tl.head) { end(); continue; } if (r.kind !== 'li') continue; while (open.length && open[open.length - 1][0].depth > r.depth) shut(open.pop()!); if (r.tl.fact) continue; const g = open[open.length - 1]; if (g && g[0].depth === r.depth) g.push(r); else open.push([r]); }
  end(); return out;
}
/** Where it ends, with everything under it. */
export const endOf = (d: Doc, r: Row): number => { const F = family(d, r); return past(d.text, F[F.length - 1]); };
/** Takes it to another place among those, as one change. null: it is there already. */
export function moveTo(d: Doc, pos: number, to: number): Edit | null {
  const r = itemAt(d, pos), L = siblings(d, pos), i = r ? L.indexOf(r) : -1; if (i < 0 || to === i || !L[to]) return null;
  if (r!.tl!.style === 'events') return arrange(d, pos, tops => { const now = tops.filter(x => x !== r); now.splice(now.indexOf(L[to]) + (to > i ? 1 : 0), 0, r!); return now; });
  let now = d, at = pos, all: ChangeSet | null = null; for (let k = i; k !== to; k += Math.sign(to - i)) { const e = move(now, at, to > i ? 1 : -1); if (!e) return null; all = all ? all.compose(e.changes) : e.changes; now = after(now, e); at = e.head; } return { changes: all!, head: at };
}
/* ── the date and time of an event, for the picker ── */
const CLOCKS = /\d{1,2}:\d\d(?::\d\d(?:\.\d+)?)?(?: ?[ap]\.?m\b\.?)?/i, DAY = 1440;
/** What the event at a place has: its day and its clock in minutes, each only when it can be read, and where they are written. */
function written(d: Doc, pos: number): { r: Row; day: number | null; clock: number | null; zone: string; at: [number, number] | null; date: [number, number] | null } | null {
  const r = itemAt(d, pos); if (!r || r.tl!.style !== 'events' || r.tl!.fact) return null; const t = r.tl!, s = t.time ? d.text.slice(...t.time) : '', m = s.match(CLOCKS), c = m ? clockOf(s.slice(m.index)) : null;
  const own: [number, number] | null = t.day ? [t.day[0], t.day[0] + d.text.slice(...t.day).replace(/(?:T|,?\s*)$/, '').length] : t.time && !m ? [t.time[0], t.time[0] + s.replace(/[,:;\s]+$/, '').length] : null;
  const day = t.when?.day || (own ? d.text.slice(...own) : ''); return { r, day: day ? dayOf(day) : null, clock: c ? Math.floor(c.at) : null, zone: c?.zone || 'UTC', at: m ? [t.time![0] + m.index!, t.time![0] + m.index! + m[0].length] : null, date: own };
}
/** Where the picker starts, as if the clock that is written were UTC. null: there is no time to start from. */
export function timeAt(d: Doc, pos: number, now = Date.now()): { at: number | null; zone: string } | null {
  const w = written(d, pos); if (!w) return null; if (w.clock === null && w.day === null) return { at: null, zone: w.zone }; return { at: ((w.day ?? Math.floor(now / 6e4 / DAY) * DAY) + (w.clock ?? 0)) * 6e4, zone: w.zone };
}
/** Writes a picked date and time into an event, as "Dec 30 2026 4:09 PM". Its time zone and its words stay. null: nothing changes. */
export function setTime(d: Doc, pos: number, at: number): Edit | null {
  const w = written(d, pos); if (!w) return null; const day = date(iso(at)), clock = stamp(iso(at)).slice(day.length + 1), minute = Math.floor(at / 6e4), picked = minute - minute % DAY, L: { from: number; to?: number; insert: string }[] = [];
  const moved = w.day !== picked && !(w.day === null && w.date); // a day such as 10/9/2026 can be two days, so it is left as it is
  if (!moved && w.clock === minute % DAY && w.r.tl!.time) return null; // picked what is written: it stays written as it is
  if (!w.r.tl!.time) L.push({ from: w.r.at, insert: `${day} ${clock} UTC, ` });
  else if (!w.at) { if (w.date) L.push({ from: w.date[0], to: w.date[1], insert: `${w.day === null ? d.text.slice(...w.date) : day} ${clock}` }); }
  else {
    const [a, b] = w.at, z = d.text[b] === 'Z', front = !w.date && moved ? `${day} ` : '';
    if (w.date && w.day !== null) { L.push({ from: w.date[0], to: w.date[1], insert: day }); if (d.text[w.date[1]] === 'T') L.push({ from: w.date[1], to: w.date[1] + 1, insert: ' ' }); }
    L.push({ from: a, to: b + (z ? 1 : 0), insert: `${front}${clock}${z ? ' UTC' : ''}` });
  }
  // the next one that took its day from here keeps the day it had
  const old = w.r.tl!.when?.day; if (old && moved) { const tops = block(d, pos)!.rows.filter(x => x.tl!.top && !x.tl!.fact), next = tops.slice(tops.indexOf(w.r) + 1).find(x => x.tl!.time); if (next?.tl!.when && !next.tl!.when.own && !next.tl!.day && next.tl!.when.day === old) L.push({ from: next.tl!.time![0], insert: `${old} ` }); }
  if (!L.length) return null; const changes = ChangeSet.of(L, d.text.length); return { changes, head: changes.mapPos(w.r.to, 1) }; // behind the event, so typing goes on there
}
/** A new process under this one, behind those that are there. For an event it is a detail. */
export function child(d: Doc, pos: number, first = false): Edit | null {
  const r = itemAt(d, pos); if (!r || r.tl!.fact) return null; const F = family(d, r), kid = F.find(x => x.kind === 'li' && x !== r), own = d.text.slice(r.from, r.at).match(/^(\s*)([-*+]|\d+[.)])/)!, sign = kid ? d.text.slice(kid.from, kid.at).match(/^\s*(?:[-*+]|\d+[.)])/)?.[0] ?? `${own[1]}    -` : `${own[1]}    ${own[2]}`, at = first ? r.to : past(d.text, F[F.length - 1]), x = `\n${sign} `;
  return { changes: ChangeSet.of([{ from: at, insert: x }], d.text.length), head: at + x.length };
}
/** Enter at the end of something that has more under it. The new line would take all of that with it, so it goes under it as well, or behind all of it when that is folded away. null: Enter does what it always does. */
export function enterItem(d: Doc, pos: number, folded: boolean): Edit | null {
  const r = itemAt(d, pos); if (!r || pos !== r.to || r.at === r.to || !r.tl!.under || r.tl!.fact) return null; if (!folded) { const F = family(d, r); return F[1].kind === 'li' ? child(d, pos, true) : null; }
  const F = family(d, r), x = `\n${d.text.slice(r.from, r.at).match(/^\s*(?:[-*+]|\d+[.)])/)![0]} `, at = past(d.text, F[F.length - 1]); return { changes: ChangeSet.of([{ from: at, insert: x }], d.text.length), head: at + x.length };
}
/** The fields of a process, as Falcon, Defender and Sysmon give them. */
const FIELDS = /^\W*(?:grand ?)?parent ?(?:process|image|base ?file|command)|^\W*initiatingprocess/im;
/** A part of a chain that starts with a program, and where the arrows are that stand outside quotes. */
const starts = (p: string): boolean => { const t = p.replace(/^\s*[-*+]\s+/, '').trim(); return /^"[^"]+"(?=\s|$)|^[a-z]:\\|^[^\s"()]+\.(?:exe|com|app|dll|ps1|sh|bat|cmd|vbs|js|hta|scr|py|msi)(?=[\s,;]|$)/i.test(t) || !!named(t); };
const links = (l: string): string[] => { const P = l.split(/\s*(?:→|⟶|➜|-{1,2}>|=>)\s*/); return P.some(p => (p.match(/"/g)?.length ?? 0) % 2) || ((P.some(p => /\s[-/]\w/.test(p)) || /[^\s-](?:-{1,2}>|=>)|(?:->|=>)\S/.test(l)) && !P.every(starts)) ? [l] : P; };
/** Makes pasted text fit: "a.exe -> b.exe" becomes a tree, and the times of log lines are written like the others here. */
export function pasted(style: Style, t: string): string {
  if (style === 'chain') { const tree = FIELDS.test(t) && treeIn(t, true); if (tree) return tree; const L = t.trim().split('\n'); return L.map(l => { const strong = links(l), weak = l.split(/\s+>\s+/), P = strong.length > 1 ? strong : weak.length > 1 && weak.every(p => /^"?\S+\.(?:exe|com|app)\b/i.test(p)) ? weak : null; return !P || P.some(p => !p.trim()) ? l : P.map((p, i) => `${'    '.repeat(i)}- ${p.replace(/^\s*[-*+]\s+/, '').trim()}`).join('\n'); }).join('\n'); }
  if (style !== 'events') return t; let day = '';
  return t.split('\n').map(l => { const m = l.match(/^(\s*(?:[-*+]\s+)?)["[]?(\d{4}-\d\d-\d\d)[T ](\d\d:\d\d(?::\d\d)?)(?:[.,]\d+)?(?!\s?(?:[apAP]\.?[mM]\b|\(?(?:UTC|GMT|Z)?\s?[+-](?!00:?00)\d|\(?(?:[ECMP][SD]T|CES?T|EES?T|WES?T|IST|BST|AE[SD]T|JST|SGT)\b))(\s?(?:Z|UTC|GMT|\+00:?00))?(?![\w:+]|\s?-\d\d:?\d\d(?![\d:]))["\]]?[\s,;|]*(?:[-–] )?(?=[^\s.,;"'\])])/); if (!m) { if (/\d:\d\d|\d{4}-\d\d-\d\d/.test(l)) day = ''; return l; } const same = m[2] === day; day = m[2]; return `${m[1]}${same ? '' : `${m[2]} `}${m[3]}${m[4] ? ' UTC' : ''}, ${l.slice(m[0].length)}`; }).join('\n');
}
const two = (n: number): string => String(n).padStart(2, '0');
export const day = (t: number): string => new Date(t).toISOString().slice(0, 10), clock = (t: number): string => { const x = new Date(t); return `${two(x.getUTCHours())}:${two(x.getUTCMinutes())} UTC`; };
/** A new one at the end, before the closing Details. now: it starts with the time it is. */
export function add(d: Doc, pos: number, now?: number): Edit | null {
  const b = block(d, pos); if (!b) return null; const tops = b.rows.filter(r => r.tl!.top && !r.tl!.fact), last = tops[tops.length - 1], k = b.rows.indexOf(last); let e = k; while (b.rows[e + 1] && !b.rows[e + 1].tl!.top) e++; while (b.rows[e].kind === 'gap') e--;
  const known = tops.map(r => r.tl!.when?.day).filter(Boolean).pop(), sure = !nights(tops).has(last), when = now == null ? '' : `${known === day(now) && sure ? '' : `${day(now)} `}${clock(now)}, `, pad = d.text.slice(last.from, last.at).match(/^\s*[-*+]/)![0]; if (last.at === last.to && last === b.rows[e]) return make(d, [{ from: last.to, insert: when }], last.to); // the last one is still empty
  const x = `\n${pad} ${when}`; return { changes: ChangeSet.of([{ from: past(d.text, b.rows[e]), insert: x }], d.text.length), head: past(d.text, b.rows[e]) + x.length };
}
/** Puts these bullets in the place of the empty one of a new timeline. null: somebody wrote in it already. */
export function filled(d: Doc, pos: number, list: string[]): Edit | null {
  const b = block(d, pos); if (!b?.head.head!.empty || !list.length) return null; const last = b.rows[b.rows.length - 1], [, pad, sign] = d.text.slice(b.rows[0].from, b.rows[0].at).match(/^(\s*)([-*+])/)!, x = list.map(l => pad + (/^\s*- /.test(l) ? l.replace('-', sign) : `${sign} ${l}`)).join('\n'); return { changes: ChangeSet.of([{ from: b.rows[0].from, to: past(d.text, last), insert: x }], d.text.length), head: b.rows[0].from + x.length };
}
/** Starts a timeline with them. */
export function started(d: Doc, pos: number, style: Style, list: string[]): Edit | null {
  const at = d.rows[rowAt(d, pos)], e = at.tl || at.kind === 'li' ? null : timeline(d, pos, style); if (!e) return null; const f = filled(after(d, e), e.head, list); return f && { changes: e.changes.compose(f.changes), head: f.head };
}
/** Writes the labels that were read from the words into the text, so other programs and people see them too. */
export function writeKinds(d: Doc, pos: number): Edit | null {
  const L = block(d, pos)?.rows.filter(r => r.tl!.auto) ?? []; return L.length ? make(d, L.map(r => { const at = r.tl!.time ? afterTime(d, r) : r.at; return { from: at, insert: `${at > r.at && !/\s/.test(d.text[at - 1]) ? ' ' : ''}${NAMES.find(n => n[0] === r.tl!.kind)![1]}: ` }; }), pos) : null;
}
