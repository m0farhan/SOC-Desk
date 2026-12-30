/** The files that belong to a case or task: which ones a note names, and how one is added to it or taken out. */
import { cutSection, fences, getSection, setSection } from './sections.ts';

const PICTURE = /^(?:png|jpe?g|gif|webp|svg|bmp|avif)$/i, INSIDE = /^(?:pdf|md|canvas|base|mp3|wav|m4a|3gp|flac|ogg|oga|opus|mp4|webm|ogv|mov|mkv)$/i, PAPER = /^(?:docx|xlsx|pptx|csv|txt|log|json|rtf|pages|numbers|key)$/i;
export const extOf = (name: string): string => name.match(/\.([a-z0-9]{1,10})$/i)?.[1].toLowerCase() ?? '';
/** picture: shown as one. inside: Obsidian opens it itself. paper: an ordinary document, which its own program may open when someone asks for it. other: evidence such as a script or a web page, which is never started from here. */
export const sortOf = (ext: string): 'picture' | 'inside' | 'paper' | 'other' => PICTURE.test(ext) ? 'picture' : INSIDE.test(ext) ? 'inside' : PAPER.test(ext) ? 'paper' : 'other';

/** The text without its code, where a link is only text. */
function prose(t: string): string { const L = t.replace(/\r/g, '').split('\n'); for (const [a, b] of fences(L)) L.fill('', a, b + 1); return L.join('\n').replace(/(?<![\\`])(`+)(?!`)[^\n]*?(?<!`)\1(?!`)/g, ''); }
/** Every file a note names, in order: ![[a.png]], [[b.pdf|B]] and ![](c.png). Links to notes and to websites are not files.
 * all: also a link that does not look like a file, because a file can have no extension, and Obsidian leaves out .md. plain: also [a](b.pdf). */
export function refs(note: string, all = false, plain = false): string[] {
  const out = new Set<string>(); for (const m of prose(note).matchAll(/!?\[\[([^[\]\n]+)\]\]|(?:!?\[[^[\]\n]*)?\]\(((?:[^()\n]|\([^()\n]*\))+)\)/g)) {
    if (m[1] === undefined && m[0][0] !== '!' && !plain) continue; let r = m[1] !== undefined ? m[1] : m[2].trim().replace(/^<(.*)>$/, '$1').replace(/(?<!\s)\s+"[^"]*"$/, ''); if (m[1] === undefined) { if (/^[a-z][a-z0-9+.-]*:/i.test(r)) continue; try { r = decodeURIComponent(r); } catch { /* as it is written */ } }
    r = r.replace(/\\?\|.*$/, '').replace(/#.*$/, '').trim(); const ext = extOf(r); if (r && (all || (/[a-z]/.test(ext) && ext !== 'md'))) out.add(r);
  }
  return [...out];
}
export const listed = (note: string): Set<string> => new Set(refs(getSection(note, 'Attachments'), true));
/** A name that is safe to use on every computer and in a link. */
export const tidyName = (name: string): string => { const e = extOf(name), base = (e ? name.slice(0, -e.length - 1) : name).replace(/[\\/:*?"<>|#^[\]%`\p{Cc}]+/gu, ' ').replace(/\s+/g, ' ').replace(/^[.\s]+|[.\s]+$/g, '').slice(0, 120).replace(/[\uD800-\uDBFF]$/, '').trim() || 'File'; return e ? `${base}.${e}` : base; };

/** The note with these files in its list. link: how Obsidian writes a link to it. */
export function withFiles(note: string, L: { link: string; picture: boolean }[]): string {
  const old = getSection(note, 'Attachments'), add = L.map(f => f.picture ? `![[${f.link}]]` : `- [[${f.link}]]`).join('\n'); return setSection(note, 'Attachments', old ? `${old}\n${add}` : add);
}
/** The note without the link to a file in its list. Words someone wrote next to it stay. */
export function withoutFile(note: string, ref: string): string {
  const old = getSection(note, 'Attachments'), all = old.split('\n'), code = fences(all), L = all.flatMap((l, i) => { const x = code.some(([a, b]) => i >= a && i <= b) ? l : l.replace(/!?\[\[([^[\]\n]+)\]\]|!\[[^[\]\n]*\]\((?:[^()\n]|\([^()\n]*\))+\)/g, m => refs(m, true)[0] === ref ? '' : m); return x === l ? [l] : /^\s*(?:[-*+]|\d+[.)])?\s*$/.test(x) ? [] : [x.replace(/\s+$/, '')]; }); const next = L.join('\n').trim();
  return next === old ? note : next ? setSection(note, 'Attachments', next) : cutSection(note, 'Attachments'); // without its heading too, once the list is empty
}
