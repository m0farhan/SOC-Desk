/** Where the timelines are in a whole note. The rest of a note can be anything, so only the lines that can belong to one are read. */
import { PROPS, fences } from '../cases/sections.ts';
import { past, read, type Doc } from './edit.ts';
import { MARK } from './timeline.ts';

/** from: where its hidden line starts. to: the end of its last bullet. mark: the end of the hidden line. */
export interface Block { from: number; to: number; mark: number }
const MINE = /^\s*(?:$|[-*+]\s|[-*+]$|\d+[.)]\s)|^\s+\S/;
export function blocks(text: string): Block[] {
  if (!text.includes('%% timeline')) return []; const out: Block[] = [], L = text.split('\n'), code = fences(L), top = text.match(PROPS)?.[0].length ?? 0; let at = 0;
  const starts = L.map(l => { const a = at; at += l.length + 1; return a; });
  for (let i = 0; i < L.length; i++) {
    if (starts[i] < top || !MARK.test(L[i]) || code.some(([a, b]) => i >= a && i <= b)) continue;
    let j = i; while (j + 1 < L.length && ((MINE.test(L[j + 1]) && !MARK.test(L[j + 1])) || code.some(([a, b]) => a > i && a <= j + 1 && j < b))) j++; const part = L.slice(i, j + 1).join('\n'), rows = read(part).rows.filter(r => r.tl && !r.tl.head); if (!rows.length) continue;
    const to = starts[i] + past(part, rows[rows.length - 1]); out.push({ from: starts[i], to, mark: starts[i] + L[i].length }); while (i + 1 < L.length && starts[i + 1] <= to) i++;
  }
  return out;
}
/** What stays folded after the text of a timeline changed, by where the bullets start in it. A bullet is known by its words and what is under it, because at its old place there can be another one now. Marking it changes neither. to: where a place of the old text is in the new one. gone: the bullet itself was deleted, so another one with only the same words is not it. same: nothing changed where its line starts, so it is still the one there. */
export function refold(old: string, next: string, folds: number[], to: (at: number) => number, gone: (at: number) => boolean = () => false, same: (at: number) => boolean = () => false): number[] {
  const list = (t: string): { from: number; own: string; all: string }[] => { const { rows } = read(t), plain = (a: number, b: number): string => t.slice(a, b).replace(/==/g, ''); return rows.flatMap((r, i) => r.tl?.under ? [{ from: r.from, own: plain(r.at, r.to), all: plain(r.at, rows[i + r.tl.under].to) }] : []); };
  const was = list(old), now = list(next), known = new Set(was.map(x => x.own)), out = new Set<number>();
  for (const f of folds) {
    const w = was.find(x => x.from === f); if (!w) continue; const at = to(f), L = now.filter(x => !out.has(x.from)).sort((a, b) => Math.abs(a.from - at) - Math.abs(b.from - at)), here = L.find(x => x.from === at);
    const x = (same(f) ? here : undefined) ?? L.find(x => x.all === w.all) ?? (gone(f) ? undefined : here && (here.own === w.own || !known.has(here.own)) ? here : L.find(x => x.own === w.own)); if (x) out.add(x.from);
  }
  return [...out].sort((a, b) => a - b);
}
/** The part of a note that a place is in, read for changing it: the timeline around it, or everything below the properties. off: where that part starts in the note. */
export function around(text: string, pos: number): { doc: Doc; off: number; end: number; block: boolean } {
  const b = blocks(text).find(b => pos >= b.from && pos <= b.to); if (b) return { doc: read(text.slice(b.from, b.to)), off: b.from, end: b.to, block: true };
  const off = Math.min(pos, text.match(PROPS)?.[0].length ?? 0), body = text.slice(off), line = text.lastIndexOf('\n', pos - 1) + 1, nl = text.indexOf('\n', line), empty = !text.slice(line, nl < 0 ? undefined : nl).trim(); return { doc: read(body, empty ? Math.max(0, line - off) : -1), off, end: text.length, block: false };
}
