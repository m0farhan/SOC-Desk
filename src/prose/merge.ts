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
  const A = parts(base, ours), C = parts(base, theirs); if (A.every(x => C.every(y => x.to < y.from || y.to < x.from))) return ChangeSet.of([...A, ...C].sort((x, y) => x.from - y.from), base.length).apply(Text.of(base.split('\n'))).toString(); // changes in different places never touch each other
  if (a.to < b.from || b.to < a.from) return ChangeSet.of([a, b].sort((x, y) => x.from - y.from), base.length).apply(Text.of(base.split('\n'))).toString();
  const [B, O, T] = [base, ours, theirs].map(t => t.split('\n')), least = Math.min(B.length, O.length, T.length); let i = 0, j = 0; while (i < least && B[i] === O[i] && B[i] === T[i]) i++; while (j < least - i && B.at(-1 - j) === O.at(-1 - j) && B.at(-1 - j) === T.at(-1 - j)) j++;
  const have = new Map<string, number>(); for (const L of [B, T]) { const n = new Map<string, number>(); for (const l of L.slice(i, L.length - j)) n.set(l, (n.get(l) ?? 0) + 1); for (const [l, c] of n) have.set(l, Math.max(c, have.get(l) ?? 0)); }
  const added = (l: string): boolean => { const n = have.get(l) ?? 0; if (n) have.set(l, n - 1); return !n && !!l.trim(); }; return [...T.slice(0, T.length - j), ...O.slice(i, O.length - j).filter(added), ...T.slice(T.length - j)].join('\n');
}

/** What turns x into y, line by line, so a place between two changes stays where it is. */
export function parts(x: string, y: string): Part[] {
  const X = x.split('\n'), Y = y.split('\n'), n = X.length, m = Y.length; if (n * m > 1e6) return [diff(x, y)];
  const T = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1)); for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) T[i][j] = X[i] === Y[j] ? T[i + 1][j + 1] + 1 : Math.max(T[i + 1][j], T[i][j + 1]);
  const at = (L: string[], i: number): number => L.slice(0, i).reduce((s, l) => s + l.length + 1, 0), out: Part[] = [], add = (a: number, b: number, c: number, e: number): void => {
    if (a === b && c === e) return; const end = b === n; let from = at(X, a), to = end ? x.length : at(X, b), t = Y.slice(c, e).join('\n'); if (!end) t += e > c ? '\n' : ''; else if (a === n) { from = x.length; t = `\n${t}`; } else if (c === e && a) from--; // the last line has no line break behind it
    const d = diff(x.slice(from, to), t); out.push({ from: from + d.from, to: from + d.to, insert: d.insert });
  };
  let i = 0, j = 0, a = 0, c = 0; while (i < n && j < m) if (X[i] === Y[j]) { add(a, i, c, j); a = ++i; c = ++j; } else if (T[i + 1][j] >= T[i][j + 1]) i++; else j++; add(a, n, c, m); return out;
}
