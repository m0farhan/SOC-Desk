/**
 * Reads a part of a note into the rows that are shown. Every position is a position in the note's own text, so showing it never rewrites it:
 * the signs of markdown are only hidden, and what the reader edits is the text itself.
 */
import { fences } from '../cases/sections.ts';
import { timelines, type Part } from './timeline.ts';

export type Look = 'b' | 'i' | 's' | 'mark' | 'code';
/** Bold, marked or code words: a to from is the opening sign, from to to the words, to to b the closing sign. */
export interface Pair { look: Look; a: number; from: number; to: number; b: number }
/** One thing to the reader although part of it is hidden: an escaped character, or a link. A comment is one nobody sees. */
export interface Piece { from: number; to: number; seen: [from: number, to: number] | null; link?: boolean }
/** from: where its line starts. at: where the words start, after the hidden "- ". depth and mark belong to a bullet. A gap is an empty line between two rows; hint: it holds a comment. under: the bullet a text belongs to, because it is an indented line right below it. */
export interface Row { kind: 'text' | 'li' | 'hd' | 'qt' | 'code' | 'gap'; from: number; at: number; to: number; depth: number; mark: string; pairs: Pair[]; pieces: Piece[]; edge: string; hint?: boolean; under: Row | null; tl?: Part }

export const LIST = /^(\s*)([-*+]|\d+[.)])\s+(?:\[([ xX])\]\s+)?/;
const CODE = /(`+)(.+?)\1(?!`)/g, ESCAPED = /\\(?!==|\*\*)[!-/:-@[-`{-~]/g, WIKI = /!?\[\[([^[\]|]+)(?:\|([^\]]+))?\]\]/g, LINK = /!?\[([^[\]]+)\]\((?:[^()]|\([^()]*\))*\)/g;
/** A link never runs over another [, or a long row of them would be read again from every one. ESCAPED leaves out a backslash before a closing sign: ==C:\Temp\== is a marked folder. An opening sign has a word right after it. That tells ==marked== from the == at the end of an encoded value. */
const MARKED: [Look, RegExp][] = [['mark', /==(?!\s)(.+?)==/g], ['s', /~~(?!\s)(.+?)~~/g]];

function inline(t: string, at: number, notes: [number, number][]): Pick<Row, 'pairs' | 'pieces'> {
  const pairs: Pair[] = [], pieces: Piece[] = []; let left = t; // what is understood is blanked out, so every position stays the same
  const off = (a: number, b: number): void => { left = left.slice(0, a) + '\u0001'.repeat(b - a) + left.slice(b); };
  const each = (r: RegExp, f: (i: number, all: string, x: RegExpMatchArray) => void): void => { for (const x of [...left.matchAll(r)]) f(x.index, x[0], x); };
  const piece = (a: number, b: number, seen: [number, number] | null, link?: boolean): void => { pieces.push({ from: at + a, to: at + b, seen: seen && [at + seen[0], at + seen[1]], link }); off(a, b); };
  const pair = (look: Look, i: number, n: number, sign: number): void => { pairs.push({ look, a: at + i, from: at + i + sign, to: at + i + n - sign, b: at + i + n }); };
  for (const [a, b] of notes) if (b > at) piece(Math.max(0, a - at), Math.min(t.length, b - at), null);
  if (t.length > 20_000) return { pairs, pieces }; // a pasted log on one line: looking for bold words and links in it would take seconds, and every menu asks
  each(CODE, (i, all, x) => { pair('code', i, all.length, x[1].length); off(i, i + all.length); });
  each(ESCAPED, i => piece(i, i + 2, [i + 1, i + 2]));
  each(WIKI, (i, all, x) => { const end = i + all.length - 2; piece(i, end + 2, [end - (x[2] ?? x[1].replace(/^.*\//, '')).length, end], true); });
  each(LINK, (i, all, x) => { const s = i + all.indexOf('[') + 1; piece(i, i + all.length, [s, s + x[1].length], true); });
  // stars, the way markdown counts them: two are bold, one is italic, and *a***b** is both, next to each other
  const open: { i: number; n: number; both: boolean; all: number }[] = [];
  for (const x of left.matchAll(/\*+/g)) {
    let i = x.index, n = x[0].length; const next = left.slice(i + n).replace(/^(?:==|~~|\*)+/, '').slice(0, 1), prev = left.slice(0, i).replace(/(?:==|~~|\*)+$/, '').slice(-1), opens = !!next.trim(), closes = i > 0 && (!!prev.trim() || !opens), both = opens && closes, all = n; // a space in front of a closing sign is let through, or the bold would come and go while typing
    while (closes && n && open.length) {
      const o = open[open.length - 1], k = Math.min(2, n, o.n); if ((both || o.both) && (o.all + all) % 3 === 0 && all % 3) break; if (k === 1 && (/\w/.test(left[o.i - 1] ?? '') || (n === 1 && /\w/.test(left[i + 1] ?? '')))) break; // 2*3*4 is not italic
      pairs.push({ look: k === 2 ? 'b' : 'i', a: at + o.i + o.n - k, from: at + o.i + o.n, to: at + i, b: at + i + k }); i += k; n -= k; o.n -= k; if (!o.n) open.pop();
    }
    if (n && opens) open.push({ i, n, both, all });
  }
  for (const [look, r] of MARKED) each(r, (i, all) => { pair(look, i, all.length, 2); off(i, i + 2); off(i + all.length - 2, i + all.length); });
  return { pairs: pairs.sort((x, y) => x.a - y.a || y.b - x.b), pieces: pieces.sort((x, y) => x.from - y.from) };
}

/** open: where an empty line starts that is being typed in. It is a full row, not a gap. There is always at least one row. */
export function parse(text: string, open = -1): Row[] {
  const L = text.split('\n'), code = fences(L), rows: Row[] = [], indents: number[] = []; let s = 0;
  const block = (i: number) => code.find(([a, b]) => i >= a && i <= b), starts = L.map(l => { const at = s; s += l.length + 1; return at; });
  const row = (kind: Row['kind'], from: number, at: number, to: number, o: Partial<Row> = {}): void => { rows.push({ kind, from, at, to, depth: 0, mark: '', pairs: [], pieces: [], edge: '', under: null, ...o }); };
  const bullet = (t: string): Row | null => { const r = rows[rows.length - 1]; return !r || !/^\s/.test(t) ? null : r.kind === 'li' ? r : r.under; };
  const notes = [...text.matchAll(/(`+)[^\n]+?\1(?!`)|%%[\s\S]*?%%/g)].filter(x => x[0].startsWith('%%')).map(x => [x.index, x.index + x[0].length] as [number, number]).filter(([a]) => !block(starts.findLastIndex(s => s <= a)));
  L.forEach((t, i) => {
    const from = starts[i], to = from + t.length, c = block(i); if (c) { if (i > c[0] && i < c[1]) row('code', from, from, to, { edge: `${i === c[0] + 1 ? ' first' : ''}${i === c[1] - 1 ? ' last' : ''}` }); return; }
    const mine = notes.filter(([a, b]) => a < to && b > from), hint = mine.length > 0, seen = mine.reduceRight((v, [a, b]) => v.slice(0, Math.max(0, a - from)) + v.slice(b - from), t);
    if (!seen.trim()) {
      const last = rows[rows.length - 1]; if (from === open && !hint) row('text', from, to, to, { under: bullet(t) }); else if (last?.kind === 'gap' && (hint || last.hint)) Object.assign(last, { to, hint: true }); else row('gap', from, from, to, { hint });
      return;
    }
    const li = t.match(LIST), hd = t.match(/^#{3,6}\s+/), qt = t.match(/^>\s?/), at = from + (li ?? hd ?? qt ?? t.match(/^\s*/)!)[0].length; let depth = 0;
    if (li) { const n = li[1].replace(/\t/g, '    ').length; while (indents.length && indents[indents.length - 1] >= n) indents.pop(); depth = indents.length; indents.push(n); } else if (!/^\s/.test(t)) indents.length = 0;
    row(li ? 'li' : hd ? 'hd' : qt ? 'qt' : 'text', from, at, to, { depth, mark: !li ? '' : li[3] ? (li[3] === ' ' ? '☐' : '☑') : /\d/.test(li[2]) ? li[2] : '•', under: li || hd || qt ? null : bullet(t), ...inline(text.slice(at, to), at, mine) });
  });
  if (text.includes('%% timeline')) timelines(text, rows);
  while (rows[0]?.kind === 'gap' && !rows[0].tl) rows.shift(); while (rows[rows.length - 1]?.kind === 'gap') rows.pop();
  if (!rows.length) row('text', text.length, text.length, text.length); return rows;
}

/** Every part of the text that is not shown, in order. Between two rows only the line break stays. */
export function hidden(rows: Row[], length: number): [from: number, to: number][] {
  const out: [number, number][] = [], add = (a: number, b: number): void => { if (b > a) out.push([a, b]); }; add(0, rows[0].from);
  rows.forEach((r, i) => {
    if (r.kind === 'gap') add(r.from, r.to); else { add(r.from, r.at); for (const p of r.pairs) { add(p.a, p.from); add(p.to, p.b); } for (const p of r.pieces) if (p.seen) { add(p.from, p.seen[0]); add(p.seen[1], p.to); } else add(p.from, p.to); }
    add(r.to, rows[i + 1] ? rows[i + 1].from - 1 : length);
  });
  return out.sort((x, y) => x[0] - y[0]);
}
/** The words of a row, without anything that is hidden. */
export function words(text: string, r: Row, a = r.at, b = r.to): string {
  if (r.kind === 'gap') return ''; let t = '', at = a; for (const [x, y] of hidden([{ ...r, from: r.at }], r.to)) { if (y <= at) continue; if (x >= b) break; t += text.slice(at, Math.max(at, x)); at = Math.max(at, y); } return at < b ? t + text.slice(at, b) : t;
}
