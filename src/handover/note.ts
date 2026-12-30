/** A handover saved as a normal note: a table Obsidian shows as it is, and that this reads back without losing anything. */
import { LABEL, type Row } from './table.ts';

/** One row of the table is one line of the note, so whatever else breaks a line becomes a space. */
const out = (t: string): string => t.replace(/[\r\u2028\u2029]/g, ' ').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/\\/g, '&#92;').replace(/\|/g, '\\|');
const back = (t: string): string => t.replace(/&nbsp;/g, ' ').replace(/\\\|/g, '|').replace(/&#92;/g, '\\').replace(/&lt;/g, '<').replace(/&amp;/g, '&');
const cell = (b: string): string => b.split('\n').map(l => { const m = l.match(LABEL); return m ? `**${out(m[1])}**${out(l.slice(m[1].length))}` : out(l).replace(/^\s+/, s => '&nbsp;'.repeat(s.length)); }).join('<br>');
const line = (l: string): string => { const m = l.match(/^\*\*([^*]+:)\*\*/); return back(m && LABEL.test(back(m[1])) ? m[1] + l.slice(m[0].length) : l).trimEnd(); };
const table = (R: Row[]): string => { const rows = R.map(r => `| ${r.h.trim() ? `**${out(r.h.trim())}**` : ' '} | ${cell(r.b) || ' '} |`); return [rows[0] ?? '|  |  |', '| --- | --- |', ...rows.slice(1)].join('\n'); };

/** The first table in the note, and where it is. Anything written above or below it is not part of the handover. Only \n ends a line here: . and ^ and $ would also stop at U+2028, which copied text can hold. */
function find(text: string): { from: number; to: number } | null {
  const from = text.search(/(?<![^\n])[ \t]*\|[^\n]*\|[ \t]*(?![^\n])/); if (from < 0) return null;
  return { from, to: from + (text.slice(from).match(/^(?:[ \t]*\|[^\n]*\|[ \t]*(?:\n|$))+/)?.[0] ?? '').replace(/\n$/, '').length };
}
export const toNote = (R: Row[], created: string): string => `---\nsoc-handover: true\ncreated: ${created}\n---\n\n${table(R)}\n`;
/** The same note with its table replaced, and nothing else changed. */
export function intoNote(note: string, R: Row[]): string {
  const text = note.replace(/\r\n/g, '\n'), at = find(text); return at ? text.slice(0, at.from) + table(R) + text.slice(at.to) : `${text.trimEnd()}\n\n${table(R)}\n`;
}
export function fromNote(note: string): Row[] {
  const text = note.replace(/\r/g, ''), at = find(text), R: Row[] = []; if (!at) return R;
  for (const l of text.slice(at.from, at.to).split('\n')) {
    const c = l.trim().slice(1, -1).split(/(?<!\\)\|/).map(x => x.trim()); if (c.every(x => /^:?-+:?$/.test(x))) continue;
    R.push({ h: back(c[0].replace(/^\*\*(.*)\*\*$/, '$1')).trim(), b: c.slice(1).join(' | ').split(/<br\s*\/?>/i).map(line).join('\n') });
  }
  return R;
}
