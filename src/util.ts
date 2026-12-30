/** Dates and small helpers. All times are shown in UTC, like the case notes store them. */
export const DAY = 864e5;
/** Any value as text. An object is written out, never as "[object Object]". */
export const str = (v: unknown): string => v == null ? '' : typeof v === 'string' ? v : v instanceof Date ? v.toISOString() : typeof v === 'number' || typeof v === 'boolean' ? String(v) : JSON.stringify(v) ?? '';
/** "Dec 29 2026" or "2026-12-29 4:09 PM": a day, and maybe a clock, with nothing behind it. */
const BARE = /(?:\b(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\b.*\b\d{4}|\d{4}.*\d:\d\d(?::\d\d)?(?: ?[ap]m)?)$/i;
/** It names its own zone: anywhere, as in "Tue Dec 29 16:09:00 EST 2026", or as an offset such as -5:00 behind the clock. The "-2026" of a day is none. */
const ZONED = /\d:\d\d(?:\.\d+)?(?: ?[ap]m)? ?[+-]\d|\b(?:UTC|GMT|Z|[ECMPA][SD]T|AKST|AKDT|HST|CES?T|EES?T|WES?T|MSK|BST|IST|JST|KST|SGT|HKT|AE[SD]T|NZ[SD]T)\b/i;
/** A time without a zone is UTC, like every other time in a note. What is in brackets behind it counts, because Date.parse skips it and takes the zone of this computer. */
export const ms = (v: unknown): number => { const t = str(v).trim().replace(/^([^()]*\d:\d\d[^()]*?) ?\(([^()]*)\)$/, (all, a: string, zone: string) => ZONED.test(a) ? all : `${a} ${zone}`.trim()), m = t.match(/^(\d{4}-\d\d-\d\d)[ T](\d\d?)(:\d\d(?::\d\d(?:\.\d+)?)?)$/); return Date.parse(m ? `${m[1]}T${m[2].padStart(2, '0')}${m[3]}Z` : BARE.test(t) && !ZONED.test(t) ? `${t} UTC` : t) || 0; };
export const iso = (t: number): string => new Date(t).toISOString();
export const day = (d: string | number): string => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC', ...(new Date(d).getUTCFullYear() === new Date().getUTCFullYear() ? {} : { year: 'numeric' }) });
export const hm = (d: string | number): string => new Date(d).toISOString().slice(11, 16);
export const when = (d: string | number): string => `${day(d)}, ${hm(d)} UTC`;
export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/** "Dec 29 2026", and with the time: "Dec 29 2026 4:09 PM". */
export const date = (v: unknown): string => { const t = ms(v), d = new Date(t); return t ? `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()} ${d.getUTCFullYear()}` : ''; };
export const stamp = (v: unknown): string => { const t = ms(v), d = new Date(t), h = d.getUTCHours(); return t ? `${date(v)} ${h % 12 || 12}:${String(d.getUTCMinutes()).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}` : ''; };
/** "2h 05m", "6m 12s", "3d 4h" */
export function dur(t: number, seconds = false): string {
  t = Math.floor(Math.abs(t) / 1000); const h = Math.floor(t / 3600), m = Math.floor(t / 60) % 60;
  return h >= 48 ? `${Math.floor(h / 24)}d ${h % 24}h` : h ? `${h}h ${String(m).padStart(2, '0')}m` : seconds ? `${m}m ${String(t % 60).padStart(2, '0')}s` : m ? `${m}m` : 'under 1m';
}
export const span = (mins: number): string => mins < 60 ? `${mins} min` : mins === 60 ? '1 hour' : mins % 60 ? `${Math.floor(mins / 60)}h ${mins % 60}m` : `${mins / 60} hours`;
/** What a person typed or pasted as a time: "Dec 29 2026 4:09 PM", "29 Dec 2026 16:09", "2026-12-29 16:09" or just "4:09 PM" for today. An offset such as -05:00 is turned into UTC. '' clears it, null means it is not a time. */
export function parseTime(text: string, now = Date.now()): string | null {
  const v = text.replace(/[\s\u200e\u200f]+/g, ' ').trim(); if (!v) return ''; const two = (n: string | number): string => String(n).padStart(2, '0');
  const m = v.match(/^(?:(?:(\d{4}-\d\d-\d\d)|(?:(?:mon|tues?|wed(?:nes)?|thu(?:rs?)?|fri|sat(?:ur)?|sun)(?:day)?\.?,? )?(?:([a-z]{3,9})\.? (\d{1,2})(?:st|nd|rd|th)?|(\d{1,2})(?:st|nd|rd|th)? ([a-z]{3,9})\.?),? (\d{4}))(?:T|,? at |,? ))?(\d{1,2}):(\d\d)(?::\d\d(?:[.,]\d+)?)?(?: ?([ap])\.?m\.?)? ?(?:Z|\(?(?:UTC|GMT)\)?|([+-]\d\d):?(\d\d))?$/i); if (!m) return null; // with anything else behind it, such as EST, it would be another time
  const name = (m[2] ?? m[5] ?? '').toLowerCase(), month = MONTHS.findIndex(x => name.startsWith(x.toLowerCase()) && (name.length === 3 || name === 'sept' || name === FULL[MONTHS.indexOf(x)])) + 1; if (name && !month) return null;
  let h = +m[7]; if (m[9]) { if (h < 1 || h > 12) return null; h = h % 12 + (/p/i.test(m[9]) ? 12 : 0); }
  const day = m[1] ?? (name ? `${m[6]}-${two(month)}-${two(m[3] ?? m[4])}` : iso(now - (m[10] ? Date.parse(`1970-01-01T00:00:00${m[10]}:${m[11]}`) : 0)).slice(0, 10)), d = Date.parse(day), t = Date.parse(`${day}T${two(h)}:${m[8]}:00${m[10] ? `${m[10]}:${m[11]}` : 'Z'}`); return t && d && iso(d).startsWith(day) ? iso(t) : null; // 31 February is not a day
}
const FULL = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
/** all in the order that was saved. What the saved order does not know yet comes behind the one it usually follows. */
export function ordered<T extends string>(all: T[], saved: string[]): T[] { const out = [...new Set(saved)].filter((x): x is T => all.includes(x as T)); all.forEach((x, i) => { if (!out.includes(x)) out.splice(i ? out.indexOf(all[i - 1]) + 1 : 0, 0, x); }); return out; }
export const oneLine = (s: unknown): string => str(s).replace(/\s*\n\s*/g, ' ').trim();
export const reason = (e: unknown): string => e instanceof Error ? e.message : String(e);
export const many = (n: number, one: string, more = one + 's'): string => `${n} ${n === 1 ? one : more}`;
