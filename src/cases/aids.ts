/** What an analyst does on every case: copy what goes to the ticket system or Teams, check it first, and see whether it has come up before. */
import { refang } from '../lookup/ioc.ts';
import { PROPS, fences, getSection } from './sections.ts';

/** The Activity block as it is pasted: what is inside its code block, or the whole section when there is none. */
export function activity(note: string): string {
  const s = getSection(note, 'Activity'), L = s.split('\n'), f = fences(L)[0]; return (f ? L.slice(f[0] + 1, f[1]).join('\n') : s).trim();
}
/** Whether the section holds words that activity() leaves out: a remark, a checklist or a second block. They are for the note, not for the ticket system, but it is said so. */
export function besides(note: string): boolean {
  const L = getSection(note, 'Activity').split('\n'), f = fences(L)[0]; return !!f && /[\p{L}\p{N}]/u.test([...L.slice(0, f[0]), ...L.slice(f[1] + 1)].join('\n'));
}
export const closeNotes = (note: string): string => getSection(note, 'Close Notes');
/** Every section whose heading says Teams message, without the quote marks. */
export function messages(note: string): { name: string; text: string }[] {
  const L = note.replace(PROPS, '').replace(/\r/g, '').split('\n'), code = fences(L), out: { name: string; text: string }[] = []; let at: { name: string; body: string[] } | null = null;
  const done = (): void => { const text = at?.body.join('\n').replace(/^>[ \t]?/gm, '').replace(/^```.*$/gm, '').trim(); if (at && text) out.push({ name: at.name, text }); at = null; };
  L.forEach((l, i) => {
    const inside = code.some(([a, b]) => i >= a && i <= b), h = inside ? null : l.match(/^#{1,2}\s+(.*)$/);
    if (h) { done(); if (/teams message/i.test(h[1])) at = { name: h[1].trim(), body: [] }; } else if (!inside && /^(Project|Parent): \[\[/.test(l)) done(); else at?.body.push(l);
  });
  done(); return out;
}
/** What to look at again before pasting. These are the rules that get missed. strict: the Activity block, which has more of them. An IP address counts also in a link or at the start of a range, but not as a version such as Chrome/126.0.6478.127. */
export function check(text: string, strict: boolean): string[] {
  const out: string[] = [], links = text.replace(/https:\/\/control\.akamai\.com\/\S+/g, ''), say = (re: RegExp, what: string, t = text): void => { if (re.test(t)) out.push(what); };
  say(/(?<![\w.]|\w-|(?<!\/)\/)(?!(?:\d+\.){1}0\.0\.0)(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|1?\d?\d)(?!\w|-(?!(?:\d+\.){3}\d)|\.\d)/, 'an IP address that is not defanged', links); say(/\u2014/, 'an em dash');
  if (strict) { say(/;/, 'a semicolon', links); say(/\b(?:raw|full|pulled|export(?:ed|s)?|download(?:ed|s)?)\b/i, 'a word your note rules leave out', links); say(/(?<![\w-])I(?![\w-])/, '"I"'); say(/BUSINESS UNIT/i, 'the business unit line'); }
  return out;
}

/** Addresses, IPs and file hashes named anywhere in a note. */
export function marks(note: string): Set<string> {
  const t = refang(note.replace(PROPS, '')).toLowerCase(), out = new Set<string>();
  for (const re of [/[a-z0-9._%+-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+/g, /(?<![\w.]|\w-|(?<!\/)\/)(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|1?\d?\d)(?!\w|-(?!(?:\d+\.){3}\d)|\.\d)/g, /\b(?:[0-9a-f]{64}|[0-9a-f]{40}|[0-9a-f]{32})\b/g])
    for (const m of t.match(re) ?? []) if (!m.endsWith('.0.0.0') && m !== '127.0.0.1') out.add(m);
  return out;
}
/** Something named in more notes than this says nothing: the SOC mailbox, a proxy, your own address. */
const COMMON = 12;
export interface Note { path: string; alert: string; at: number; marks: Set<string> }
export interface Match { path: string; shared: string[]; same: boolean }
export function related(me: Note, all: Note[], most = 6): Match[] {
  const n = new Map<string, number>(); for (const x of all) for (const m of x.marks) if (me.marks.has(m)) n.set(m, (n.get(m) ?? 0) + 1);
  const alert = me.alert.trim().toLowerCase();
  return all.filter(x => x.path !== me.path).map(x => ({ x, shared: [...x.marks].filter(m => me.marks.has(m) && n.get(m)! <= COMMON), same: !!alert && x.alert.trim().toLowerCase() === alert }))
    .filter(r => r.shared.length || r.same).sort((a, b) => b.shared.length - a.shared.length || +b.same - +a.same || b.x.at - a.x.at).slice(0, most).map(r => ({ path: r.x.path, shared: r.shared, same: r.same }));
}
