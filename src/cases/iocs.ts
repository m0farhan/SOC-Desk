/** The indicators of a case: the `iocs` list in the properties of its note, in the form Responder keeps it. A value is stored as it really is and always shown made safe. */
import { str } from '../util.ts';
import { defang, isHash, ownedBy, refang, typeOf } from '../lookup/ioc.ts';
import { extractIocsFromText, hasIocShape, refangIoc } from '../vendor/responder/soc/ioc.ts';

export interface Ioc { type: string; value: string; note: string }
/** A change to the list as it is in the note at that moment. Entries it does not understand stay as they are. */
export type Edit = (list: unknown[]) => unknown[];

/** The types Responder knows, in words and with an icon. */
export const TYPES: Record<string, [name: string, icon: string]> = { ip: ['IP address', 'share-network'], domain: ['Domain', 'globe-hemisphere-west'], url: ['URL', 'link-simple'], hash: ['File hash', 'hash'], email: ['Email address', 'envelope-simple'] };
const TYPE: Record<string, string> = { 'IP address': 'ip', 'IPv6 address': 'ip', Domain: 'domain', URL: 'url', 'Email address': 'email' };

/** Signs that take no room and come along when text is copied from a web page or a chat. Some of them even turn the text around. */
const UNSEEN = /[\u00AD\u061C\u200B-\u200F\u202A-\u202E\u2060-\u2069\uFEFF]/g;
export const real = (v: string): string => refangIoc(refang(v.replace(UNSEEN, '')));
export const shown = (i: Pick<Ioc, 'value'>): string => defang(real(i.value));
/** Two entries with the same key are the same indicator. Capitals only count in the path of a link. */
export const keyOf = (i: Pick<Ioc, 'value'>): string => real(i.value).replace(/^(?:[^/]*:\/\/)?[^/?#]*/, m => m.toLowerCase()).replace(/^([^/]*:\/\/[^/]+)\/$/, '$1');

/** What a value is, in Responder's words, or '' when it is not an indicator. */
export function typeFor(v: string): string {
  const k = typeOf(v); if (k) return isHash(k) ? 'hash' : TYPE[k]; if (!hasIocShape(v)) return '';
  if (/^[0-9a-f]+$/i.test(v)) return 'hash'; if (/^(\d{1,3}\.){3}\d{1,3}(?::\d+|\/\d{1,2})$|^\[?[0-9a-f:]+:[0-9a-f:.]*\]?(?::\d+)?$/i.test(v)) return 'ip';
  return /[/\\]/.test(v) ? 'url' : v.includes('@') ? 'email' : typeOf(v.replace(/:\d+$/, '')) || /\P{ASCII}/u.test(v) ? 'domain' : '';
}

const text = (v: unknown): string => str(v).trim();
export const listOf = (v: unknown): unknown[] => Array.isArray(v) ? v : v == null || v === '' ? [] : [v];
/** What the list in a note says. Only entries that have a value are shown. */
export const readIocs = (v: unknown): Ioc[] => listOf(v).flatMap(x => {
  const o = (x && typeof x === 'object' && !(x instanceof Date) ? x : { value: x }) as Record<string, unknown>, value = text(o.value); return value ? [{ type: text(o.type) || typeFor(real(value)) || 'domain', value, note: text(o.note) }] : [];
});

/* ── changing the list ── */
const at = (list: unknown[], i: Ioc): number => {
  const all = list.map(x => readIocs([x])[0]), same = all.findIndex(x => x && x.type === i.type && x.value === i.value && x.note === i.note); return same >= 0 ? same : all.findIndex(x => x && keyOf(x) === keyOf(i));
};
const entry = (i: Ioc, was?: unknown): unknown => { const { note: _, ...o } = (was && typeof was === 'object' ? was : {}) as Record<string, unknown>; return { ...o, type: i.type, value: i.value, ...(i.note ? { note: i.note } : {}) }; };
const less = (list: unknown[], i: Ioc): unknown[] => { const n = at(list, i); return n < 0 ? list : list.filter((_, k) => k !== n); };
/** Each change comes with the way back, which takes back only this change and leaves alone what was added or changed since. */
export type Change = [edit: Edit, back: Edit];
export function addition(add: Ioc[]): Change { let mine: Ioc[] = []; return [l => { mine = add.filter(i => at(l, i) < 0); return [...l, ...mine.map(i => entry(i))]; }, l => mine.reduce(less, l)]; }
/** What is put back is the entry as it was, in its old place. */
export function removal(i: Ioc): Change { let n = -1, was: unknown; return [l => { n = at(l, i); was = l[n]; return less(l, i); }, l => n < 0 || at(l, i) >= 0 ? l : [...l.slice(0, n), was, ...l.slice(n)]]; }
export function change(was: Ioc, now: Ioc): Change { const f = (a: Ioc, b: Ioc): Edit => l => { const n = at(l, a); return n < 0 ? l : l.map((x, k) => k === n ? entry(b, x) : x); }; return [f(was, now), f(now, was)]; }

/* ── finding indicators in text ── */
const OPEN: Record<string, string> = { ')': '(', ']': '[', '}': '{', '>': '<' }, count = (w: string, c: string): number => w.split(c).length;
/** A word without the signs that a sentence, a quote or a table puts around it. A bracket that was opened inside the word stays. */
function bare(w: string): string {
  if (w.length > 4000) return '';
  for (let was = ''; was !== w;) {
    was = w; const a = w[0] ?? '', z = w[w.length - 1] ?? '', o = OPEN[z];
    if (o && a === o) w = w.slice(1, -1); else if (/["'`*~•>-]/.test(a) || (/[([{<]/.test(a) && count(w, a) > count(w, Object.keys(OPEN).find(k => OPEN[k] === a)!))) w = w.slice(1);
    else if (/["'`*~.,;:!?]/.test(z) || (o && count(w, z) > count(w, o))) w = w.slice(0, -1);
  }
  return w;
}
const words = (t: string): string[] => t.replace(UNSEEN, '').split(/\s+/).flatMap(w => /:\/\/|\[:|hxxp/i.test(w) ? w.split(/[,;|]+(?=h(?:tt|xx)ps?\b)/i) : w.split(/[,;|]+/)).map(bare).filter(Boolean);
/** Something that was meant as an indicator but is not one, such as 999.1.1.1 or a hash with a letter missing. */
const MEANT = /\[\.\]|\(\.\)|\[dot\]|hxxp|:\/\/|@|^\d+(?:\.\d+){3}$|^[0-9a-f]{24,}$/i;

/** Reads what was typed or pasted: one value or many, made safe or not, with other words around them. twice: already in the list. odd: looks like one but is not. */
export function fromText(t: string, have: Pick<Ioc, 'value'>[] = []): { add: Ioc[]; twice: Ioc[]; odd: string[] } {
  const old = new Set(have.map(keyOf)), seen = new Set<string>(), add: Ioc[] = [], twice: Ioc[] = [], odd = new Set<string>();
  for (const w of words(t)) {
    const value = real(w), type = typeFor(value); if (!type) { if (MEANT.test(w)) odd.add(w); continue; }
    const i = { type, value, note: '' }, k = keyOf(i); if (seen.has(k)) continue; seen.add(k); (old.has(k) ? twice : add).push(i);
  }
  return { add, twice, odd: [...odd] };
}

const SAFE = /\[\.\]|\(\.\)|\{\.\}|\[dot\]|\(dot\)|hxxp|\[:\/\/\]|\[at\]|\[@\]/i, SHA256 = /(?<!\w)[0-9a-f]{64}(?!\w)/i, SHORT = /(?<!\w)(?:[0-9a-f]{32}|[0-9a-f]{40})(?!\w)/i;
/**
 * The indicators in the text of a note that are not in the list yet. Only what is written made safe counts, because a plain address in a note is mostly a link to a tool or a colleague.
 * A SHA-256 hash always counts. A shorter one only next to the word for it: the id of a host in CrowdStrike looks just like an MD5 hash.
 */
export function inText(t: string, have: Pick<Ioc, 'value'>[], own: string[]): Ioc[] {
  const seen = new Set(have.map(keyOf)), out: Ioc[] = [];
  const take = (value: string, type = typeFor(value)): void => { const i = { type, value, note: '' }, k = keyOf(i); if (!type || seen.has(k) || ownedBy(value, own)) return; seen.add(k); out.push(i); };
  for (const l of t.split('\n')) {
    const said = /md5|sha-?1|hash/i.test(l), hot = (w: string): boolean => SAFE.test(w) || SHA256.test(w) || (said && SHORT.test(w)); if (!hot(l)) continue;
    for (const w of words(l)) if (hot(w)) {
      const v = real(w); if (typeFor(v)) { take(v); continue; }
      const L = extractIocsFromText(w, []).map(x => x.value); for (const x of L) if (!L.some(y => y !== x && y.includes(x))) take(x); // IP=1[.]2[.]3[.]4 is one word, with an address in it
    }
  }
  return out;
}
