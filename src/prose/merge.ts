/** The same text can be changed in two places: in the ticket, and in the note itself. Nothing that was written in either of them is lost. */
import { ChangeSet, Text } from '@codemirror/state';

interface Part { from: number; to: number; insert: string }
/** What turns x into y, as one part. */
export function diff(x: string, y: string): Part {
  let a = 0, b = 0; const most = Math.min(x.length, y.length); while (a < most && x[a] === y[a]) a++; while (b < most - a && x[x.length - 1 - b] === y[y.length - 1 - b]) b++;
  return { from: a, to: x.length - b, insert: y.slice(a, y.length - b) };
}
/** base: the text both started from. When both changed the same words, the other version stays and the lines written here come after it. */
export function merge(base: string, ours: string, theirs: string): string {
  if (ours === base || ours === theirs) return theirs; if (theirs === base) return ours; const a = diff(base, ours), b = diff(base, theirs);
  if (a.to < b.from || b.to < a.from) return ChangeSet.of([a, b].sort((x, y) => x.from - y.from), base.length).apply(Text.of(base.split('\n'))).toString();
  const [B, O, T] = [base, ours, theirs].map(t => t.split('\n')), least = Math.min(B.length, O.length, T.length); let i = 0, j = 0; while (i < least && B[i] === O[i] && B[i] === T[i]) i++; while (j < least - i && B.at(-1 - j) === O.at(-1 - j) && B.at(-1 - j) === T.at(-1 - j)) j++;
  const have = new Map<string, number>(); for (const L of [B, T]) { const n = new Map<string, number>(); for (const l of L.slice(i, L.length - j)) n.set(l, (n.get(l) ?? 0) + 1); for (const [l, c] of n) have.set(l, Math.max(c, have.get(l) ?? 0)); }
  const added = (l: string): boolean => { const n = have.get(l) ?? 0; if (n) have.set(l, n - 1); return !n && !!l.trim(); }; return [...T.slice(0, T.length - j), ...O.slice(i, O.length - j).filter(added), ...T.slice(T.length - j)].join('\n');
}
