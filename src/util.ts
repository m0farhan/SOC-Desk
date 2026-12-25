/** Dates and small helpers. All times are shown in UTC, like the case notes store them. */
export const DAY = 864e5;
/** Any value as text. An object is written out, never as "[object Object]". */
export const str = (v: unknown): string => v == null ? '' : typeof v === 'string' ? v : v instanceof Date ? v.toISOString() : typeof v === 'number' || typeof v === 'boolean' ? String(v) : JSON.stringify(v) ?? '';
export const ms = (v: unknown): number => Date.parse(str(v)) || 0;
export const iso = (t: number): string => new Date(t).toISOString();
export const day = (d: string | number): string => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC', ...(new Date(d).getUTCFullYear() === new Date().getUTCFullYear() ? {} : { year: 'numeric' }) });
export const hm = (d: string | number): string => new Date(d).toISOString().slice(11, 16);
export const when = (d: string | number): string => `${day(d)}, ${hm(d)} UTC`;
export const stamp = (v: unknown): string => ms(v) ? iso(ms(v)).slice(0, 16).replace('T', ' ') : '';
/** "2h 05m", "6m 12s", "3d 4h" */
export function dur(t: number, seconds = false): string {
  t = Math.floor(Math.abs(t) / 1000); const h = Math.floor(t / 3600), m = Math.floor(t / 60) % 60;
  return h >= 48 ? `${Math.floor(h / 24)}d ${h % 24}h` : h ? `${h}h ${String(m).padStart(2, '0')}m` : seconds ? `${m}m ${String(t % 60).padStart(2, '0')}s` : m ? `${m}m` : 'under 1m';
}
export const span = (mins: number): string => mins < 60 ? `${mins} min` : mins === 60 ? '1 hour' : mins % 60 ? `${Math.floor(mins / 60)}h ${mins % 60}m` : `${mins / 60} hours`;
/** What a person typed as a time: "2026-12-23 18:15" or just "18:15" for today. '' clears it, null means it is not a time. */
export function parseTime(text: string, now = Date.now()): string | null {
  const v = text.trim(); if (!v) return '';
  const full = v.match(/^(\d{4}-\d\d-\d\d)[ T](\d{1,2}):(\d\d)/), clock = v.match(/^(\d{1,2}):(\d\d)$/);
  const s = full ? `${full[1]}T${full[2].padStart(2, '0')}:${full[3]}:00Z` : clock ? `${iso(now).slice(0, 10)}T${clock[1].padStart(2, '0')}:${clock[2]}:00Z` : '';
  return Date.parse(s) ? iso(Date.parse(s)) : null;
}
/** all in the order that was saved. What the saved order does not know yet comes behind the one it usually follows. */
export function ordered<T extends string>(all: T[], saved: string[]): T[] { const out = [...new Set(saved)].filter((x): x is T => all.includes(x as T)); all.forEach((x, i) => { if (!out.includes(x)) out.splice(i ? out.indexOf(all[i - 1]) + 1 : 0, 0, x); }); return out; }
export const oneLine = (s: unknown): string => str(s).replace(/\s*\n\s*/g, ' ').trim();
export const reason = (e: unknown): string => e instanceof Error ? e.message : String(e);
export const many = (n: number, one: string, more = one + 's'): string => `${n} ${n === 1 ? one : more}`;
