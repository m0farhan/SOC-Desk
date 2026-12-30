/** Reads and replaces one section of a note, and leaves every other character alone. */
interface Span { start: number; body: number; end: number }
interface Line { at: number; next: number; line: string }

/** The properties at the top of a note. */
export const PROPS = /^---[ \t]*\r?\n[\s\S]*?\r?\n---[ \t]*(?:\r?\n|$)/;
const HEAD = /^(#{1,2})\s+(.*?)\s*#*\s*$/;
/** Responder's own line under a note. It belongs to no section. */
const LINK = /^(?:Project|Parent): \[\[.*\]\]\s*$/;

/** Which lines are in a code block, by number: the line that opens it, and the one that closes it. A block that is never closed is not one, so it cannot take in what comes after it. */
export function fences(list: string[]): [open: number, close: number][] {
  const out: [number, number][] = []; let at = -1, kind = '';
  list.forEach((l, i) => {
    const f = l.match(/^\s*(?:(?:[-*+]|\d+[.)])\s+)?(`{3,}|~{3,})(.*)$/); if (!f) return;
    if (at < 0) { if (f[1][0] === '`' && f[2].includes('`')) return; at = i; kind = f[1]; } // ```one line``` opens nothing
    else if (f[1][0] === kind[0] && f[1].length >= kind.length && !f[2].trim()) { out.push([at, i]); at = -1; }
  });
  return out;
}
/** A list that is indented as a whole, moved to the left. Trimming alone would move only its first line. */
const level = (t: string): string => { const pad = t.match(/^[ \t]*(?=(?:[-*+]|\d+[.)]) )/)?.[0].length ?? 0; return pad ? t.split('\n').map(l => l.replace(new RegExp(`^[ \\t]{0,${pad}}`), '')).join('\n') : t; };
/** Text that is safe to put in a section. A line that would end the section, or open a code block that is never closed, is written so that it stays plain text. */
export function safe(text: string): string {
  const L = text.replace(/\r/g, '').split('\n'), code = fences(L), within = (i: number): boolean => code.some(([a, b]) => i >= a && i <= b);
  const out = L.map((l, i) => within(i) ? l : l.replace(/^(\s*(?:(?:[-*+]|\d+[.)])\s+)?)(?=```(?![^`]*```)|~~~)/, '$1\\').replace(/^(?=#{1,2}\s)/, '\\').replace(/^(Project|Parent)(?=: \[\[.*\]\]\s*$)/, '$1\\'));
  // Bullets nobody wrote anything after, and a timeline without any. A number on its own is only an empty step when it follows a step: it may be the end of a sentence.
  const dead = (l: string, prev = ''): boolean => /^\s*(?:[-*+](?:\s+\[[ xX]\])?\s*|%% timeline(?: \w+)? %%\s*)?$/.test(l) || (/^\s*\d+[.)](?:\s+\[[ xX]\])?\s*$/.test(l) && /^\s*\d+[.)]\s/.test(prev));
  while (out.length && !within(out.length - 1) && dead(out[out.length - 1], out[out.length - 2])) out.pop();
  return level(out.join('\n').replace(/^\s*\n/, '')).trim().replace(/(^|\n[ \t]*\n)(?=(?:-{3,}|\*{3,}|_{3,})$)/, '$1\\'); // a divider at the very end would be taken for the note's own, and vanish from the text
}

/** Every line after the properties that is not inside a code block. */
function* lines(text: string): Generator<Line> {
  let at = text.match(PROPS)?.[0].length ?? 0; const L = text.slice(at).split('\n').map(l => l.replace(/\r$/, '')), code = fences(L); let c = 0;
  for (let i = 0; i < L.length; i++) {
    const nl = text.indexOf('\n', at), next = nl < 0 ? text.length : nl + 1; while (code[c] && i > code[c][1]) c++;
    if (!(code[c] && i >= code[c][0])) yield { at, next, line: L[i] }; at = next;
  }
}

function whole(text: string, name: string): Span | null {
  const want = name.toLowerCase(); let found: Span | null = null;
  for (const { at, next, line } of lines(text)) {
    const h = line.match(HEAD);
    if (found && (h || LINK.test(line))) return { ...found, end: at };
    if (h?.[1] === '##' && h[2].replace(/:$/, '').trim().toLowerCase() === want) found = { start: at, body: next, end: text.length };
  }
  return found;
}

/** A divider that closes a section belongs to the note, not to the text. */
const RULE = /(?:^|\n)[ \t]*\r?\n(?:-{3,}|\*{3,}|_{3,})\s*$/;
function find(text: string, name: string): Span | null {
  const s = whole(text, name), m = s && text.slice(s.body, s.end).match(RULE); return m ? { ...s, end: s.body + m.index! + m[0].search(/[-*_]/) } : s;
}

/** The note without this section and its heading. */
export function cutSection(text: string, name: string): string { const s = find(text, name); if (!s) return text; const head = text.slice(0, s.start).trimEnd(), tail = text.slice(s.end); return `${head && `${head}\n`}${tail.trim() ? `${head && '\n'}${tail}` : ''}`; }
export const hasSection = (text: string, name: string): boolean => !!find(text, name);
export function getSection(text: string, name: string): string {
  const s = find(text, name); return s ? level(text.slice(s.body, s.end).replace(/\r/g, '').replace(/^\s*\n/, '')).trim() : '';
}

/** The line a subtask has in the note of its parent, as Responder writes it. name: its file name. */
export const partLine = (name: string, title: string, done: boolean): string => `- [${done ? 'x' : ' '}] [[${name}|${plain(title)}]]`;
export const plain = (title: string): string => title.replace(/[[\]]/g, ' ').replace(/\|/g, '-').replace(/\s+/g, ' ').trim();
/** Puts a subtask in the list at the end of the note, or takes it out. line '' takes it out. A list with nothing in it goes. */
export function setPart(text: string, name: string, line: string): string {
  const s = find(text, 'Subtasks'), has = (l: string): boolean => l.includes(`[[${name}|`) || l.includes(`[[${name}]]`), old = getSection(text, 'Subtasks'), L = old.split('\n').filter(l => !has(l)); while (L.length && !L[L.length - 1].trim()) L.pop(); if (line) L.push(line);
  if (!s) return line ? `${text.trimEnd()}\n\n## Subtasks\n${line}\n` : text; if (L.join('\n') === old) return text;
  return L.length ? setSection(text, 'Subtasks', L.join('\n')) : `${text.slice(0, s.start).trimEnd()}\n${text.slice(s.end).trim() ? `\n${text.slice(s.end)}` : ''}`;
}
/** Brings the line of a subtask up to date, where it is. What someone wrote around it stays, and a parent that does not list it stays as it is. */
export function renewPart(text: string, name: string, title: string, done: boolean): string {
  const old = getSection(text, 'Subtasks'), line = partLine(name, title, done), next = old.split('\n').map(l => { const at = Math.max(l.indexOf(`[[${name}|`), l.indexOf(`[[${name}]]`)); return at < 0 ? l : l.slice(0, at).replace(/^(\s*(?:[-*+]|\d+[.)])\s+)\[[ xX]\](?!.*\[\[)/, `$1${line.slice(2, 5)}`) + line.slice(6) + l.slice(l.indexOf(']]', at) + 2); }).join('\n');
  return next === old ? text : setSection(text, 'Subtasks', next);
}
/** Responder's line that says where a note belongs: "Parent: [[...]]" or "Project: [[...]]". It is only changed when it is there. drop: without a new line, the old one goes. */
export function setOwner(text: string, line: string, drop = false): string { let l = null as Line | null; for (const x of lines(text)) if (LINK.test(x.line)) l = x; if (l && !line && drop) { const rest = text.slice(l.next); return `${text.slice(0, l.at).trimEnd()}\n${rest.trim() ? `\n${rest.replace(/^\n+/, '')}` : ''}`; } return l && line ? text.slice(0, l.at) + line + text.slice(l.at + l.line.length) : text; }

/** Where a missing section goes: Summary first, Next steps before whatever closes the note. */
function place(text: string, name: string): number {
  const top = text.match(PROPS)?.[0].length ?? 0;
  if (/^summary$/i.test(name)) {
    // Some older notes open with plain text. A heading above it would take that text into the section, so it goes below.
    const from = top + (text.slice(top).match(/^\s*(?:#\s[^\n]*(?:\n|$)\s*)?/)?.[0].length ?? 0);
    for (const l of lines(text)) if (l.at >= from && (HEAD.test(l.line) || LINK.test(l.line))) return l.at;
    return text.slice(from).trim() ? text.length : from;
  }
  const ends = [...(/^close notes$/i.test(name) ? [] : ['Conclusion', 'Close Notes']), 'Activity', 'Handover Summary', 'Comments', 'Subtasks'].map(n => find(text, n)?.start ?? Infinity), first = Math.min(...ends);
  if (first !== Infinity) return first;
  for (const l of lines(text)) if (LINK.test(l.line)) return l.at;
  return text.length;
}
export function setSection(text: string, name: string, value: string): string {
  const v = safe(value), s = find(text, name);
  if (s) {
    const now = getSection(text, name), old = text.slice(s.body, s.end), tail = text.slice(s.end); if (now === v) return text;
    if (now && v) return text.slice(0, s.body + old.match(/^(?:[ \t]*\r?\n)*/)![0].length) + v + text.slice(s.body + old.trimEnd().length).replace(/^[ \t]+/, ''); // the empty lines around it stay as they are
    return `${text.slice(0, s.body)}${s.body === text.length && !text.endsWith('\n') ? '\n' : ''}${v ? `\n${v}\n` : ''}${tail ? '\n' : ''}${tail}`;
  }
  if (!v) return text;
  const at = place(text, name), before = text.slice(0, at), after = text.slice(at);
  const gap = !before || before.endsWith('\n\n') || /^---\n[\s\S]*\n---\n$/.test(before) ? (before.endsWith('---\n') ? '\n' : '') : before.endsWith('\n') ? '\n' : '\n\n';
  return `${before}${gap}## ${name}\n\n${v}\n${after ? '\n' : ''}${after.replace(/^\n+/, '')}`;
}
