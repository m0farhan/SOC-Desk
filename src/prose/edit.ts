/**
 * What a key does to the text. The reader never sees the signs of markdown, so every rule here looks after them: a sign is never left without its partner,
 * the cursor never stops inside one, and removing a line break never leaves half a bullet behind. Nothing here touches the screen, so all of it can be tested by itself.
 */
import { ChangeSet, Text, findClusterBreak, type ChangeSpec } from '@codemirror/state';
import { fences } from '../cases/sections.ts';
import { LIST, parse, type Look, type Pair, type Row } from './parse.ts';
import { MARK, mark, type Style } from './timeline.ts';

export interface Doc { text: string; rows: Row[]; open: number }
export const read = (text: string, open = -1): Doc => ({ text, open, rows: parse(text, open) });
/** head: where the cursor is afterwards, in the new text. */
export interface Edit { changes: ChangeSet; head: number; anchor?: number }
const SIGN: Record<Look, string> = { b: '**', i: '*', s: '~~', mark: '==', code: '`' };
const make = (d: Doc, changes: ChangeSpec[], at: number, more = 0, side = 1): Edit => { const c = ChangeSet.of(changes, d.text.length); return { changes: c, head: c.mapPos(at, side) + more }; };
/** What there is after an edit. The line the cursor is on counts as being typed in. */
export function after(d: Doc, e: Edit): Doc { const t = e.changes.apply(Text.of(d.text.split('\n'))).toString(); return read(t, e.head && t.lastIndexOf('\n', e.head - 1) + 1); }
const move = (d: Doc, head: number): Edit => ({ changes: ChangeSet.empty(d.text.length), head });

/* ── where the cursor can be ── */
/** One place on the screen. lo to hi are the positions that look the same there; at is the one that is used, so new words look like the ones before them. sign: only a marked or code edge lies between this and the place before. */
export interface Place { lo: number; hi: number; at: number; sign?: boolean }
export function places(t: string, r: Row): Place[] {
  const out: Place[] = [{ lo: r.kind === 'gap' ? r.from : r.at, hi: r.at, at: r.at }], wide = (p: Pair): boolean => p.look === 'code' || p.look === 'mark'; let i = r.at, s = 0, k = 0;
  const signs = r.pairs.flatMap(p => [[p.a, p.from, wide(p)], [p.to, p.b, wide(p)]] as [number, number, boolean][]).sort((x, y) => x[0] - y[0] || x[1] - y[1]), last = (): Place => out[out.length - 1];
  while (i < r.to) {
    const sign = signs[s], piece = r.pieces[k];
    if (sign && sign[0] <= i) { s++; i = Math.max(i, sign[1]); if (sign[2]) out.push({ lo: i, hi: i, at: i, sign: true }); else { const l = last(); l.hi = i; if (l.sign || out.length === 1) l.at = i; } continue; }
    if (piece && piece.from <= i) { k++; i = Math.max(i, piece.to); if (piece.seen) out.push({ lo: i, hi: i, at: i }); else last().hi = i; continue; }
    i = Math.min(findClusterBreak(t, i), sign?.[0] ?? r.to, piece?.from ?? r.to, r.to); out.push({ lo: i, hi: i, at: i });
  }
  return out;
}
export const rowOf = (d: Doc, pos: number): number => { let i = 0; while (d.rows[i + 1] && d.rows[i + 1].from <= pos) i++; return i; };
const placeOf = (P: Place[], pos: number): number => { let i = 0; while (P[i + 1] && P[i + 1].lo <= pos) i++; return i; };
const beside = (d: Doc, i: number, dir: 1 | -1): number => { let k = i + dir; while (d.rows[k]?.kind === 'gap') k += dir; return d.rows[k] ? k : -1; };
const startOf = (d: Doc, i: number): number => places(d.text, d.rows[i])[0].at;
/** The bullet a row belongs to: the one it is written under, or itself. */
const bullet = (d: Doc, i: number): number => { const { under } = d.rows[i]; return under ? d.rows.indexOf(under) : i; };

/** The nearest place where the cursor may be. dir: which way it was going. mouse: a click behind the last word goes behind its bold or code sign too, so what is added there is plain. */
export function settle(d: Doc, pos: number, dir = 0, mouse = false): number {
  const i = rowOf(d, pos), r = d.rows[i];
  if (r.kind === 'gap' || pos > r.to) { const up = r.kind === 'gap' ? beside(d, i, -1) : i, down = beside(d, i, 1), k = (dir > 0 && down >= 0) || up < 0 ? down : up; return k > i ? startOf(d, k) : d.rows[k].to; }
  if (pos === r.to) return pos; const P = places(d.text, r), k = placeOf(P, pos); return mouse && k && k === P.length - 1 ? r.to : P[k].at;
}
/** kind says what a character is: 0 a space, anything else a kind of its own. Without it the cursor goes one character. */
type Kind = (c: string) => number;
export function step(d: Doc, pos: number, dir: 1 | -1, kind?: Kind, grow = false): number {
  const i = rowOf(d, pos), r = d.rows[i], P = places(d.text, r), k = placeOf(P, pos), end = P.length - 1; let j = k;
  if (dir > 0 ? k === end : k === 0) { if (dir > 0 && pos < r.to && !grow) return r.to; const n = beside(d, i, dir); return n < 0 ? (dir > 0 ? r.to : P[0].at) : dir > 0 ? startOf(d, n) : d.rows[n].to; }
  if (!kind) return P[k + dir].at;
  const of = (n: number): number => P[n].sign ? -1 : kind(d.text.slice(P[n - 1].hi, P[n].lo)); // what lies between place n - 1 and place n
  if (dir > 0) { while (j < end && of(j + 1) <= 0) j++; if (j < end) { const c = of(j + 1); while (j < end && (of(j + 1) === c || of(j + 1) < 0)) j++; } while (j > k + 1 && P[j].sign) j--; }
  else { while (j > 0 && of(j) <= 0) j--; if (j > 0) { const c = of(j); while (j > 0 && (of(j) === c || of(j) < 0)) j--; } while (j < k - 1 && P[j + 1].sign) j++; }
  return P[j].at;
}

/* ── removing and typing ── */
/** The end of a row with the closing line of its code block, which is no row itself. */
export const past = (t: string, r: Row): number => r.to + (r.kind === 'code' ? t.slice(r.to).match(/^\n[ \t]*(?:`{3,}|~{3,})[ \t]*(?=\n|$)/)?.[0].length ?? 0 : 0);
/** What really goes when a to b is removed. A sign stays while there is something between it and its partner. typed: something comes in its place, so whole lines leave one line behind. key: one press of a key, which leaves the bullet even when nothing else is left. */
function cut(d: Doc, a: number, b: number, typed: boolean, key: boolean): { gone: [number, number][]; at: number; one?: boolean } {
  const { text, rows } = d, A = rowOf(d, a), B = rowOf(d, b), ra = rows[A], rb = rows[B], PA = places(text, ra), PB = places(text, rb), ka = placeOf(PA, a), kb = placeOf(PB, b); a = Math.min(Math.max(a, PA[ka].hi), ra.kind === 'gap' ? ra.from : ra.to); b = PB[kb].lo;
  if (!typed && !(key && ra.kind === 'li') && ka === 0 && A === (rows[0].kind === 'gap' ? 1 : 0) && B === rows.length - 1 && kb === PB.length - 1) return { gone: [[0, text.length]], at: 0 };
  const base = Math.min(ra.from, a), dead = new Uint8Array(rb.to - base + 1), mark = (x: number, y: number, v = 1): void => { for (let i = Math.max(x, base); i < y && i - base < dead.length; i++) dead[i - base] = v; };
  const all = (x: number, y: number): boolean => { for (let i = x; i < y; i++) if (!dead[i - base]) return false; return true; };
  const split = (ra.kind === 'code' || rb.kind === 'code') && rows.slice(A, B).some((r, i) => rows[A + i + 1].from - r.to > 1); // only one end of a code block is in it, so the block has to stay
  const lines = A !== B && ka === 0 && kb === 0 && (typed || !rb.under || bullet(d, B) < A); if (split) for (const r of rows.slice(A, B + 1)) mark(Math.max(a, r.at), Math.min(b, r.to)); else if (lines) { if (typed) mark(a, past(text, rows[B - 1])); else mark(ra.from, rb.from); } else mark(a, b);
  for (const r of A === B ? [ra] : [ra, rb]) {
    for (const p of r.pieces) if (p.seen && p.from >= a && p.to <= b) mark(p.from, p.to);
    for (const p of [...r.pairs].sort((x, y) => (x.to - x.from) - (y.to - y.from))) { const v = +all(p.from, p.to); mark(p.a, p.from, v); mark(p.to, p.b, v); }
  }
  const gone: [number, number][] = []; for (let i = 0; i < dead.length; i++) if (dead[i]) { const from = i; while (dead[i]) i++; gone.push([base + from, Math.min(base + i, text.length)]); } return { gone, at: a, one: !split && !lines && ra.kind !== 'code' };
}
const spec = (gone: [number, number][]): ChangeSpec[] => gone.map(([from, to]) => ({ from, to }));
export function remove(d: Doc, a: number, b: number, typed = false, key = false): Edit {
  const c = cut(d, a, b, typed, key), e = make(d, spec(c.gone), c.at, 0, -1), now = after(d, e); if (!c.one) return { ...e, head: settle(now, e.head) };
  // what is left of the one or two rows must look as it did. Two code words that now touch, for example, have to become one
  const A = d.rows[rowOf(d, a)], B = d.rows[rowOf(d, b)], L = [...letters(d, A), ...(A === B ? [] : letters(d, B))].filter(l => !c.gone.some(([x, y]) => l.from >= x && l.to <= y)), at: number[] = []; if (alike(letters(now, now.rows[rowOf(now, e.head)]), L)) return { ...e, head: settle(now, e.head) };
  const k = L.filter(l => l.to <= c.at).length, s = compose(L, at); return { changes: ChangeSet.of([{ from: A.at, to: B.to, insert: s }], d.text.length), head: A.at + (k ? at[k - 1] + L[k - 1].t.length : at[0]) };
}
/** New words at a, or in place of a to b: then they look like the first word they replace. arm: they start being bold, marked or code here. */
export function type(d: Doc, a: number, b: number, s: string, arm?: Look): Edit {
  if (s === '`' && (a !== b || has(d, a, a, 'code'))) { const e = toggle(d, a, b, 'code', () => 1); if (e) return e; } // on words it makes them code or plain again, and at the end of a code word it steps out of it
  if (a !== b) {
    const was = d.rows.slice(rowOf(d, a), rowOf(d, b) + 1).flatMap(r => letters(d, r)).find(l => l.from >= a && l.from < b && !blank(l)), steps = [remove(d, a, b, true)]; let m = after(d, steps[0]); const go = (e: Edit): number => { steps.push(e); m = after(m, e); return e.head; }; let head = go(type(m, steps[0].head, steps[0].head, s, arm));
    const part = (): boolean => m.rows[rowOf(m, head)].pairs.some(p => p.look === 'code' && p.from <= head - s.length && head <= p.to && p.to - p.from > s.length); // inside a code word it is one with that word
    if (was && !s.includes('\n')) for (const k of ['code', ...ALL] as Look[]) if (was.looks.has(k) && !part() && !has(m, head - s.length, head, k)) { const e = toggle(m, head - s.length, head, k, () => 1); if (e) head = go(e); }
    return { changes: steps.map(e => e.changes).reduce((x, y) => x.compose(y)), head };
  }
  const r = d.rows[rowOf(d, a)], { pairs } = r, first = d.text.slice(r.at, a); if (s === ' ' && r.kind === 'li' && (first === r.mark || /^[-*+]$/.test(first))) return make(d, [{ from: r.at, to: a }], r.at); // Enter has started the bullet already, so a dash typed out of habit is not a second one
  let at = a; if (/^\s/.test(s)) for (let p; (p = pairs.find(p => p.from === at));) at = p.a; // a space in front of a bold word is not bold: the sign would stop being one
  for (const p of pairs) if (p.look === 'i') { if (p.b === at && /^\w/.test(s)) at = p.to; else if (p.a === at && /\w$/.test(s)) at = p.from; } // a letter right next to italic words is one of them, or the star would be read as a star
  const sign = arm ? SIGN[arm] : '', e = make(d, [{ from: at, insert: sign + s + sign }], at, sign.length + s.length, -1); if (r.kind === 'code' || at < r.at || /[*=~`%[\]\\\n]/.test(s)) return e; // whoever types signs means them
  const L = letters(d, r), k = L.filter(l => l.to <= at).length, looks = [...pairs.filter(p => p.from <= at && at <= p.to).map(p => p.look), ...(arm ? [arm] : [])], fresh: Letter[] = []; for (let i = 0; i < s.length;) { const from = i; i = findClusterBreak(s, i); const t = s.slice(from, i); fresh.push({ from: at, to: at, t, seen: t, looks: new Set(looks) }); }
  const now = after(d, e), n = now.rows[rowOf(now, e.head)]; L.splice(k, 0, ...fresh); if (n.kind !== r.kind || alike(letters(now, n), L)) return e;
  const from: number[] = [], t = compose(L, from), last = k + fresh.length - 1; return { changes: ChangeSet.of([{ from: r.at, to: r.to, insert: t }], d.text.length), head: r.at + from[last] + L[last].t.length };
}

const indent = (d: Doc, r: Row): number => d.text.slice(r.from, r.at).match(/^\s*/)![0].length;
const before = (d: Doc, i: number): string => d.text.slice(d.rows[i].from, d.rows[i].at);
/** Moves bullets in or out, with everything below them. Returns null when they cannot go further. */
export function shift(d: Doc, a: number, b: number, dir: 1 | -1, head = b): Edit | null {
  const { rows } = d, all = rows.map((_, i) => i), L = [...new Set(all.slice(rowOf(d, a), rowOf(d, b) + 1).map(i => bullet(d, i)))].filter(i => rows[i].kind === 'li'), top = L[0]; if (top == null) return null; const deep = rows[top].depth, least = Math.min(...L.map(i => rows[i].depth));
  let up = top - 1; while (up >= 0 && !(rows[up].kind === 'li' && rows[up].depth <= (dir > 0 ? deep : deep - 1))) { if (rows[up].tl?.head) return null; if (dir > 0 && rows[up].kind !== 'li' && rows[up].kind !== 'gap' && !/^\s/.test(d.text.slice(rows[up].from))) return null; up--; } // the bullet above it that it goes under, or the one it leaves
  if (up < 0 || (dir > 0 && rows[up].depth < deep)) return null; const child = rows.findIndex((r, k) => k > up && k < top && r.kind === 'li' && r.depth > deep), by = (dir < 0 ? indent(d, rows[up]) : child > 0 ? indent(d, rows[child]) : indent(d, rows[up]) + 4) - indent(d, rows[top]);
  for (let k = L[L.length - 1] + 1; rows[k] && (rows[k].kind !== 'li' ? rows[k].kind === 'gap' || rows[k].under : rows[k].depth > least); k++) if (rows[k].kind === 'li') L.push(k);
  const to = (i: number): number => Math.max(rows[i].under ? to(bullet(d, i)) + 2 : 0, indent(d, rows[i]) + by); // a line below a bullet stays below it
  return make(d, all.filter(i => L.includes(bullet(d, i))).map(i => { const { from } = rows[i], n = to(i) - indent(d, rows[i]); return n > 0 ? { from, insert: ' '.repeat(n) } : { from, to: from - n }; }), head);
}

/** Below a code block that is the last thing there is, a new line is needed to get out of it. */
export const leave = (d: Doc): Edit => { const n = d.text.length; return make(d, [{ from: n, insert: '\n' }], n, 1, -1); };
/** Backspace, and Delete with dir 1. */
export function erase(d: Doc, pos: number, dir: 1 | -1, kind?: Kind): Edit | null {
  const { text, rows } = d, i = rowOf(d, pos), r = rows[i], P = places(text, r); let k = placeOf(P, pos); while (P[dir < 0 ? k : k + 1]?.sign) k += dir;
  if (dir < 0 ? k > 0 : P[k + 1]) { if (kind) { const to = step(d, pos, dir, kind); return remove(d, Math.min(pos, to), Math.max(pos, to), false, true); } return dir < 0 ? remove(d, P[k - 1].hi, P[k].lo, false, true) : remove(d, P[k].hi, P[k + 1].lo, false, true); }
  const n = rows[i + dir], empty = r.at === r.to, between = n && (dir < 0 ? r.from - n.to : n.from - r.to) > 1; // a code block's hidden line lies between them
  if (dir < 0) {
    if (r.kind === 'li' && r.depth) return shift(d, pos, pos, -1);
    if (r.tl?.top && n?.tl?.head) return empty && n.tl.head.count < 2 && !rows[i + 1]?.tl ? make(d, [{ from: marker(d, i - 1)[0], to: r.to }], r.to) : plainList(d, pos); // the first Backspace takes the timeline off, the next one the bullet
    if (r.tl?.top && !empty) return remove(d, rows[beside(d, i, -1)].to, r.at); // a text between two events would end the timeline there
    if (empty && r.kind !== 'code' && n) { const m = rows[i + 1], twice = n.kind === 'gap' && !n.hint && m?.kind === 'gap'; return make(d, [twice ? { from: n.from, to: m.from } : { from: r.from - 1, to: r.to }], settle(d, n.to, -1), 0, -1); } // two empty lines in a row are never left behind
    if (r.at > r.from && r.kind !== 'text') return make(d, [{ from: r.from, to: r.at }], pos);
    if (r.kind === 'code' && empty && r.edge.includes('first') && r.edge.includes('last')) { const L = text.split('\n'), row = text.slice(0, r.from).split('\n').length - 1, [a, b] = fences(L).find(([x, y]) => row > x && row < y)!, at = L.slice(0, a).join('\n').length + (a ? 1 : 0); return make(d, [{ from: at, to: at + L.slice(a, b + 1).join('\n').length }], at, 0, -1); }
    if (!n) return null; if (n.kind === 'gap') return n.hint ? move(d, d.rows[beside(d, i, -1)].to) : make(d, [{ from: n.from, to: r.from }], pos); return between ? move(d, n.to) : remove(d, n.to, r.at);
  }
  if (!n || between || n.hint) return null; if (n.kind === 'gap') return make(d, [{ from: r.to, to: n.to }], pos, 0, -1);
  return remove(d, r.to, n.at);
}

/* ── timelines ── */
/** The hidden line above a timeline. i: the row that holds it. */
function marker(d: Doc, i: number): [from: number, to: number] { let from = d.rows[i].from; for (const l of d.text.slice(from, d.rows[i + 1].from - 1).split('\n')) { if (MARK.test(l)) return [from, from + l.length]; from += l.length + 1; } return [from, from]; }
/** The row with the hidden line of the timeline a place is in, or -1. */
const headOf = (d: Doc, pos: number): number => { let i = rowOf(d, pos); if (!d.rows[i].tl) return -1; while (d.rows[i].tl?.head === undefined) i--; return i; };
/** The list stays, but as a plain one. */
export function plainList(d: Doc, pos: number): Edit | null { const h = headOf(d, pos); if (h < 0) return null; const [from, to] = marker(d, h); return make(d, [{ from, to: to + 1 }], pos); }
/** On a timeline this changes how it is drawn, on a list it makes the list one, and anywhere else it starts a new one. null: it cannot be here. */
export function timeline(d: Doc, pos: number, style: Style): Edit | null {
  const { text, rows } = d, h = headOf(d, pos), i = rowOf(d, pos), r = rows[i]; if (h >= 0) { const [from, to] = marker(d, h); return make(d, [{ from: from + text.slice(from, to).search(/\S/), to, insert: mark(style) }], pos); }
  if (r.kind === 'code' || r.kind === 'qt' || r.kind === 'gap' || text.slice(r.at, r.to).startsWith('|')) return null; const item = (r?: Row): boolean => !!r && (r.kind === 'li' || !!r.under) && !r.tl;
  if (item(r)) {
    const go = (k: number, by: 1 | -1): number => { for (;;) if (item(rows[k + by])) k += by; else if (rows[k + by]?.kind === 'gap' && !rows[k + by].hint && item(rows[k + 2 * by])) k += 2 * by; else return k; }, a = go(i, -1), b = go(i, 1), base = indent(d, rows[a]);
    const signs = rows.slice(a, b + 1).filter(r => r.kind === 'li' && indent(d, r) === base).map(r => { const from = r.from + base; return { from, to: from + text.slice(from).match(/^(?:[-*+]|\d+[.)])/)![0].length, insert: '-' }; }); // one kind of bullet, or it would be more than one list
    return make(d, [{ from: rows[a].from, insert: `${' '.repeat(base)}${mark(style)}\n` }, ...signs.filter(s => text.slice(s.from, s.to) !== '-')], pos);
  }
  const empty = r.at === r.to, up = empty ? rows[i - 1] : r, start = `${empty ? '' : '\n'}${up && up.kind !== 'gap' && up.kind !== 'hd' ? '\n' : ''}${mark(style)}\n- `; let e: Edit | null = null;
  for (const more of rows[i + 1] && rows[i + 1].kind !== 'gap' ? ['\n', '\n\n'] : ['', '\n', '\n\n']) { e = make(d, [{ from: empty ? r.from : r.to, to: r.to, insert: start + more }], r.to, 0, -1); e = { ...e, head: (empty ? r.from : r.to) + start.length }; const now = after(d, e), k = rowOf(now, e.head); if (now.rows[k].tl?.top && now.rows[k - 1].tl?.head?.count === 1 && !now.rows[k + 1]?.tl) break; } // a list further down must not become part of it
  return e;
}
/** When the last bullet of a timeline is gone, its hidden line goes too. Nobody could see it, and it would turn the next list into a timeline. */
export function clean(d: Doc, e: Edit): Edit {
  if (e.changes.empty) return e; const heads = d.rows.flatMap((r, i) => r.tl?.head ? [marker(d, i)] : []); if (!heads.length) return e; const now = after(d, e), gone: ChangeSpec[] = [];
  for (const [a] of heads) { const from = e.changes.mapPos(a, 1), nl = now.text.indexOf('\n', from), to = nl < 0 ? now.text.length : nl + 1; if (MARK.test(now.text.slice(from, nl < 0 ? to : nl)) && !now.rows.some((r, i) => r.tl?.head && marker(now, i)[0] === from)) gone.push({ from, to }); }
  if (!gone.length) return e; const c = ChangeSet.of(gone, now.text.length); return { changes: e.changes.compose(c), head: c.mapPos(e.head), ...(e.anchor == null ? {} : { anchor: c.mapPos(e.anchor) }) };
}

/** Where a line break can go without tearing a pair apart: at the end of bold words it goes behind the sign, in the middle of them they are closed before it and opened again after it. */
function apart(d: Doc, r: Row, at: number): { at: number; close: string; open: string } {
  for (let p; (p = r.pairs.find(p => at === p.to || at === p.from));) at = at === p.to ? p.b : p.a;
  const L = r.pairs.filter(p => p.from < at && at < p.to).sort((x, y) => (x.to - x.from) - (y.to - y.from)).map(p => d.text.slice(p.a, p.from)); return { at, close: L.join(''), open: L.reverse().join('') };
}
/** Enter. */
export function enter(d: Doc, pos: number): Edit {
  const { text, rows } = d, i = rowOf(d, pos), r = rows[i], n = rows[i - 1], empty = r.at === r.to, line = (t: string): Edit => make(d, [{ from: pos, insert: t }], pos);
  if (r.kind === 'code') return empty && r.edge === ' last' && !rows[i + 1] ? make(d, [{ from: r.from - 1, to: r.to }, { from: text.length, insert: '\n' }], text.length, 1, -1) : line('\n' + text.slice(r.from, pos).match(/^\s*/)![0]); // an empty last line leaves the block
  if (r.kind === 'text' && pos === r.to && /^(```|~~~)[\w-]*$/.test(text.slice(r.at, r.to))) return make(d, [{ from: pos, insert: `\n\n${text.slice(r.at, r.at + 3)}` }], pos, 1, -1);
  if (empty && r.kind === 'li') return shift(d, pos, pos, -1) ?? make(d, [{ from: r.from, to: r.to, insert: n && n.kind !== 'gap' ? '\n' : '' }], r.to);
  const { at, close, open } = apart(d, r, pos), first = at <= places(text, r)[0].hi, sign = before(d, bullet(d, i)).replace(/\[[xX]\]/, '[ ]').replace(/\d+/, x => String(+x + 1)); if (r.under && first) return make(d, [{ from: r.from, to: r.at, insert: sign }], r.at); // a line below a bullet becomes the next one
  if (empty && r.at > r.from) return make(d, [{ from: r.from, to: r.to }], r.to); if (first && !empty && (r.kind === 'text' || r.kind === 'hd')) return make(d, [{ from: r.from, insert: '\n' }], r.from, 0, -1); // the cursor stays on the new line above: an empty line that is not being typed in is hardly seen
  let a = at, b = at; if (!first) while (b < r.to && text[b] === ' ') b++; if (close) while (a > r.at && text[a - 1] === ' ') a--;
  const next = r.kind === 'li' || r.under ? sign : r.kind === 'qt' ? before(d, i) : ''; return make(d, [{ from: a, to: b, insert: close + '\n' + next + open }], b);
}

/* ── bold, marked and code. A row is taken apart into letters that know how they look, and its signs are written anew, so they always fit into each other ── */
interface Letter { from: number; to: number; t: string; seen: string; looks: Set<Look> }
const ALL: Look[] = ['mark', 'b', 'i', 's', 'code'], blank = (l: Letter): boolean => !l.seen.trim();
function letters(d: Doc, r: Row, a = r.at, b = r.to): Letter[] {
  if (r.kind === 'gap') return []; const { text } = d, P = places(text, r), out: Letter[] = [], add = (from: number, to: number, seen: string): void => { if (from >= a && to <= b) out.push({ from, to, t: text.slice(from, to), seen, looks: new Set(r.pairs.filter(p => p.from <= from && to <= p.to).map(p => p.look)) }); };
  for (let k = 1; k < P.length; k++) if (!P[k].sign) { const from = P[k - 1].hi, to = P[k].lo, piece = r.pieces.find(p => p.from === from && p.seen); add(from, to, piece ? text.slice(...piece.seen!) : text.slice(from, to)); }
  for (const p of r.pieces) if (!p.seen) add(p.from, p.to, ''); return out.sort((x, y) => x.from - y.from);
}
/** Writes letters with something around every look: its signs, or tags. at: where each letter begins in the result. */
function write(L: Letter[], sign: (k: Look, i: number, end: boolean) => string, text: (l: Letter) => string, at: number[] = []): string {
  const long = (i: number, k: Look): number => { let j = i; while (L[j]?.looks.has(k)) j++; return j; }, open: Look[] = [], first: Partial<Record<Look, number>> = {}; let out = '';
  for (const k of ALL) for (let i = 0; i < L.length; i++) if (L[i].looks.has(k)) { let a = i, b = long(i, k); i = b; if (k !== 'code') { while (a < b && blank(L[a])) L[a++].looks.delete(k); while (b > a && blank(L[b - 1])) L[--b].looks.delete(k); } } // a sign needs a word next to it
  L.forEach((l, i) => {
    const more = [...l.looks].some(k => !open.includes(k)), bad = open.findIndex(k => !l.looks.has(k) || (k === 'code' && more)); if (bad >= 0) for (const k of open.splice(bad).reverse()) out += sign(k, first[k]!, true); // a sign inside code would be read as code
    if (!blank(l) || l.looks.has('code')) for (const k of [...l.looks].filter(k => !open.includes(k)).sort((x, y) => +(x === 'code') - +(y === 'code') || long(i, y) - long(i, x))) { open.push(k); first[k] = i; out += sign(k, i, false); }
    at.push(out.length); out += text(l);
  });
  for (const k of open.reverse()) out += sign(k, first[k]!, true); at.push(out.length); return out;
}
const alike = (A: Letter[], B: Letter[]): boolean => A.length === B.length && A.every((l, i) => blank(l) || (l.seen === B[i].seen && [...l.looks].sort().join() === [...B[i].looks].sort().join()));
/** Writes a row. Bold and italic that cross inside a word cannot be written with stars, so there the italic gives way. */
function compose(L: Letter[], at: number[]): string {
  const go = (): string => { at.length = 0; return write(L, signs(L), l => l.t, at); }, right = (t: string): boolean => { const d = read(`- ${t}`); return alike(letters(d, d.rows[0]), L); }, was = L.map(l => [...l.looks]), t = go(); if (right(t)) return t;
  for (const l of L) l.looks.delete('i'); const u = go(); if (right(u)) return u; L.forEach((l, i) => { l.looks = new Set(was[i]); }); return go();
}
const signs = (L: Letter[]) => (k: Look, i: number): string => { if (k !== 'code') return SIGN[k]; let t = ''; for (let j = i; L[j]?.looks.has('code'); j++) t += L[j].t; return '`'.repeat(Math.max(0, ...(t.match(/`+/g) ?? []).map(x => x.length)) + 1); };
const hit = (l: Letter, a: number, b: number): boolean => l.from < b && l.to > a, joined = (d: Doc, a: number, b: number): Row[] => d.rows.slice(rowOf(d, a), rowOf(d, b) + 1).filter(r => r.kind !== 'gap' && r.kind !== 'code');
/** Every word from a to b already looks like this. */
export function has(d: Doc, a: number, b: number, look: Look): boolean {
  if (a === b) return d.rows[rowOf(d, a)].pairs.some(p => p.look === look && p.from <= a && a <= p.to);
  const L = joined(d, a, b).flatMap(r => letters(d, r)).filter(l => hit(l, a, b) && !blank(l)); return L.length > 0 && L.every(l => l.looks.has(look));
}
/** Switches a look on or off. Without a selection it is about the word at the cursor. null: there is no word, so it is about what is typed next. */
export function toggle(d: Doc, a: number, b: number, look: Look, kind: Kind, stay = -1): Edit | null {
  const on = has(d, a, b, look), r = d.rows[rowOf(d, a)];
  if (a === b) {
    const p = r.pairs.find(p => p.look === look && p.from <= a && a <= p.to), L = letters(d, r), k = L.findIndex(l => l.to === a || (p && l.from === a)); if (p && a === p.to) return move(d, p.b); const near = (i: number): boolean => !!L[i] && (p ? L[i].looks.has(look) : kind(L[i].seen) === 1); if (k < 0 || !near(k) || (!p && !near(k + 1)) || r.kind === 'code') return null;
    let x = k, y = k; while (near(x - 1)) x--; while (near(y + 1)) y++; return toggle(d, L[x].from, L[y].to, look, kind, a);
  }
  const changes: ChangeSpec[] = []; let from = -1, to = -1, grown = 0;
  for (const r of joined(d, a, b)) {
    const L = letters(d, r), was = d.text.slice(r.at, r.to), run = (i: number): [number, number] => { let x = i, y = i; while (L[x - 1]?.looks.has('code')) x--; while (L[y + 1]?.looks.has('code')) y++; return [x, y]; }, pick = new Set<number>(); L.forEach((l, i) => { if (!hit(l, a, b)) return; const [x, y] = look !== 'code' && l.looks.has('code') ? run(i) : [i, i]; for (let j = x; j <= y; j++) pick.add(j); });
    let first = Math.min(...pick), last = Math.max(...pick); while (first <= last && blank(L[first])) pick.delete(first++); while (last > first && blank(L[last])) pick.delete(last--); if (!pick.size) continue;
    for (const i of pick) { const l = L[i]; if (on) { l.looks.delete(look); if (look === 'code') l.t = plain(l.t, L[i + 1]?.t); } else { l.looks.add(look); if (look === 'code') l.t = l.seen; } }
    if (look === 'code' && !on) { const [x, y] = run(first); for (const k of ALL) if (k !== 'code' && !L.slice(x, y + 1).every(l => l.looks.has(k))) for (let j = x; j <= y; j++) L[j].looks.delete(k); } // code is all bold or not at all
    const at: number[] = [], now = compose(L, at); if (look === 'i' && !on && !L.some(l => l.looks.has('i'))) continue; let x = 0, y = 0; while (x < was.length && was[x] === now[x]) x++; while (y < was.length - x && was[was.length - 1 - y] === now[now.length - 1 - y]) y++; changes.push({ from: r.at + x, to: r.to - y, insert: now.slice(x, now.length - y) });
    if (stay >= 0) { const i = L.findIndex(l => l.from >= stay); return { changes: ChangeSet.of(changes, d.text.length), head: r.at + at[i < 0 ? L.length : i] }; }
    if (from < 0) from = r.at + at[first]; to = r.at + grown + at[last] + L[last].t.length; grown += now.length - was.length;
  }
  return from < 0 ? null : { changes: ChangeSet.of(changes, d.text.length), anchor: from, head: to };
}
/** Backspace or Delete on a backtick, which can be seen in the line that is being edited: the code word becomes plain, so no single one stays behind. null: there is none next to the cursor on that side. */
export function untick(d: Doc, pos: number, dir: 1 | -1): Edit | null {
  const only = (a: number, b: number): boolean => a <= b && /^[*=~]*$/.test(d.text.slice(a, b)), p = d.rows[rowOf(d, pos)].pairs.find(p => p.look === 'code' && (dir < 0 ? pos === p.from || only(p.b, pos) : pos === p.to || only(pos, p.a))); return p ? toggle(d, p.from, p.to, 'code', () => 1, pos) : null;
}
/** A letter that comes out of code, written so that it stays what it is. */
const plain = (t: string, next = ''): string => /^[*`~=%[]$/.test(t) || (t === '\\' && /^[!-/:-@[-`{-~]/.test(next)) ? '\\' + t : t;
/** Spaces typed at the end of bold words and then nothing more go behind the sign, because after a space it would not be one. pos: where the cursor was. */
export function trim(d: Doc, pos: number): ChangeSpec[] {
  let from = pos, end = pos; while (d.text[from - 1] === ' ') from--; if (from === pos) return []; for (const p of [...d.rows[rowOf(d, pos)].pairs].sort((x, y) => x.to - y.to)) if (p.to === end && p.look !== 'code') end = p.b;
  return end > pos ? [{ from, to: pos }, { from: end, insert: d.text.slice(from, pos) }] : [];
}

/* ── copying and pasting ── */
const esc = (s: string): string => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
const TAG: Record<Look, [string, string]> = { b: ['<b>', '</b>'], i: ['<i>', '</i>'], s: ['<s>', '</s>'], mark: ['<span style="background-color:#ffe08a;color:#1c1c1c">', '</span>'], code: ['<code>', '</code>'] };
/** text: to paste anywhere. md: the same with its signs, to paste it back here. html: for Teams, Outlook and Word. */
export function copy(d: Doc, a: number, b: number): { text: string; md: string; html: string } {
  const A = rowOf(d, a), B = rowOf(d, b), text: string[] = [], md: string[] = [], pre: string[] = []; let html = ''; const open: string[] = [], list = (n: number, tag = 'ul'): void => { while (open.length > n || (n && open.length === n && open[n - 1] !== tag)) html += `</${open.pop()}>`; while (open.length < n) { open.push(open.length === n - 1 ? tag : 'ul'); html += `<${open[open.length - 1]}>`; } };
  for (let i = A; i <= B; i++) {
    const r = d.rows[i], P = places(d.text, r), whole = A !== B && (i > A || a <= P[0].hi), li = r.kind === 'li' && whole, below = i > A ? r.under : null, L = letters(d, r).filter(l => (i > A || l.from >= a) && (i < B || l.to <= b)), seen = L.map(l => l.seen).join(''); if (r.kind === 'gap') { text.push(''); md.push(r.tl?.head ? mark(r.tl.style) : ''); continue; } if (i === A && whole && d.rows[i - 1]?.tl?.head) md.push(mark(r.tl!.style));
    text.push(li ? r.tl?.n ? `${r.tl.n}.${r.tl.done ? ' (done)' : ''} ${seen}` : `${'    '.repeat(r.depth)}${/\d/.test(r.mark) ? r.mark : '-'}${r.mark === '☐' ? ' [ ]' : r.mark === '☑' ? ' [x]' : ''} ${seen}` : below ? `${'    '.repeat(below.depth)}  ${seen}` : seen); const fence = r.kind === 'code' && whole;
    md.push((fence && r.edge.includes('first') ? `${d.text.slice(d.text.lastIndexOf('\n', r.from - 2) + 1, r.from)}` : whole ? before(d, i) : '') + write(L, signs(L), l => l.t) + (fence && r.edge.includes('last') ? d.text.slice(r.to, past(d.text, r)) : ''));
    if (r.kind === 'code') { pre.push(esc(seen)); if (i < B && d.rows[i + 1].kind === 'code') continue; list(0); html += `<pre>${pre.splice(0).join('\n')}</pre>`; continue; }
    const t = write(L, (k, _, end) => TAG[k][+end], l => esc(l.seen)); if (below && html.endsWith('</li>')) { html = `${html.slice(0, -5)}<br>${t}</li>`; continue; } list(li ? r.depth + 1 : 0, r.tl?.n ? 'ol' : 'ul'); html += li ? `<li>${r.tl?.done ? '(done) ' : ''}${t}</li>` : A === B ? t : `<p>${r.kind === 'hd' ? `<b>${t}</b>` : t}</p>`;
  }
  list(0); return { text: text.join('\n'), md: md.join('\n'), html };
}
export function paste(d: Doc, a: number, b: number, s: string): Edit {
  if (d.rows[bullet(d, rowOf(d, a))].kind === 'li') s = s.replace(/^[ \t]*%% timeline(?: \w+)? %%[ \t]*\n/gm, ''); // pasted into a list, the bullets become a part of that list
  const L = s.replace(/\r\n?/g, '\n').replace(/[\u00a0\u202f]/g, ' ').replace(/[\u200b\ufeff]/g, '').replace(/^(\s*)[•◦▪‣·○●■]\s*/gm, '$1- ').replace(/^\t+/gm, t => '    '.repeat(t.length)).replace(/(?:[ \t]*\n)+[ \t]*$/, '').split('\n'), i = rowOf(d, a), r = d.rows[i]; if (!L.join('')) return a === b ? move(d, a) : remove(d, a, b);
  const begins = a <= places(d.text, r)[0].hi, up = bullet(d, i), li = d.rows[up].kind === 'li', dash = LIST.test(L[0]) || MARK.test(L[0]); if (r.kind === 'code') return type(d, a, b, L.join('\n')); if (L.length === 1 && !(li && dash)) return type(d, a, b, begins ? L[0].trimStart() : dash ? L[0].trim() : L[0]);
  const own = before(d, up).replace(/\[[xX]\]/, '[ ]').replace(/([-*+.)\]]) +$/, '$1 '), pad = own.match(/^\s*/)![0], space = (l: string): number => l.match(/^\s*/)![0].length, code = fences(L), base = Math.min(...L.filter((l, k) => LIST.test(l) && !code.some(([x, y]) => k > x && k <= y)).map(space), 99); // pasted bullets keep their steps, counted from the bullet they are pasted into
  let h = up; while (d.rows[h].tl && !d.rows[h].tl!.top && !d.rows[h].tl!.head) h--; const top = d.rows[h].tl?.top ? before(d, h).match(/^\s*[-*+]/)![0] : '', fit = (l: string): string => top && LIST.test(l) && space(l) === top.length - 1 ? l.replace(/^\s*(?:[-*+]|\d+[.)])/, top) : l; // a bullet with another sign would end the timeline
  let near = false, hang = false; const t = !li ? L.join('\n') : L.flatMap((l, k) => { const c = code.find(([x, y]) => k >= x && k <= y); if (c && k === c[0]) hang = !LIST.test(l) && !(near && /^\s/.test(l)); if (c && k && (hang || k > c[0])) return !l.trim() ? '' : hang ? `${pad}  ${l.slice(Math.min(space(L[c[0]]), space(l)))}` : pad + l.slice(Math.min(base, space(l))); near = LIST.test(l) || (near && /^\s+\S/.test(l)); return !k ? (dash ? l.replace(LIST, '') : l.trim()) : !l.trim() ? [] : near ? fit(pad + l.slice(Math.min(base, space(l)))) : own + l.trim(); }).join('\n'); // near: a bullet, or a line below one
  if (a !== b && t.includes('\n')) { const x = remove(d, a, b, true), f = paste(after(d, x), x.head, x.head, s); return { changes: x.changes.compose(f.changes), head: f.head }; }
  if (a !== b || !t.includes('\n')) return type(d, a, b, !li && !begins && dash ? `\n${t}` : t); const c = apart(d, r, a); return make(d, [{ from: c.at, insert: c.close + (!li && !begins && dash ? '\n' : '') + t + c.open }], c.at, c.close.length + (!li && !begins && dash ? 1 : 0) + t.length, -1);
}
