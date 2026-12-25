/**
 * A timeline is a bullet list with a hidden line above it that says how it is drawn. Responder and Claude write the same line, so a timeline made in one place works in all of them.
 * events: things that happened, with their times. steps: numbered and ticked off, and a last bullet "Details" holds facts. chain: every bullet is a process, started by the one it is under.
 */
import type { Row } from './parse.ts';

export type Style = 'events' | 'steps' | 'chain';
export type Sort = 'alert' | 'done' | 'run' | 'web' | 'email' | 'file' | 'user' | 'host';
export type Range = [from: number, to: number];
/** The hidden line itself. count: how many things are below it. over: from the first time to the last. bad: how many are ticked off (steps) or marked (chain). mixed: the times are not in order. strip: where every event is between the first and the last, from 0 to 1, and which one it is. */
export interface Head { style: Style; count: number; done: number; marked: number; over: string; mixed: boolean; wide: number; strip: { at: number; n: number; kind?: Sort; key: boolean }[]; ends: [string, string] }
/** When something happened, in minutes. key: what day that is counted from, so only times that can be compared are. day: the day as it is written, here or above. */
export interface When { at: number; key: string; day: string; own: boolean }
/** What a row is in its timeline. top: a bullet of its own, not something below one. rail: where the line along the bullets runs: from here down (a), through (m), or down to here (z). fact: it belongs to the closing Details. */
export interface Part {
  style: Style; head?: Head; n?: number; top?: boolean; rail?: 'a' | 'm' | 'z'; fact?: boolean; done?: boolean; marked?: boolean; kind?: Sort; when?: When; wait?: string; long?: boolean; late?: boolean; wide?: number;
  /** How many rows are under it, and how many of those are marked. */
  under?: number; bad?: number;
  /** What kind of program it is, and what is worth a look in its command. */
  app?: App; hint?: string[];
  /** The lines that join a process to the others: levels where one runs past it, and whether it hangs on one itself. */
  tree?: { past: [level: number, bad: boolean][]; hangs: '' | 'plain' | 'side' | 'bad' };
  /** The day, the time, the name before a colon, and a command. */
  day?: Range; time?: Range; label?: Range; code?: Range; name?: Range;
}

export const MARK = /^\s*%% timeline(?: (events|steps|chain))? %%\s*$/i;
export const mark = (s: Style): string => s === 'events' ? '%% timeline %%' : `%% timeline ${s} %%`;
export const FACTS = /^(?:details|facts):?\s*$/i;

const MONTHS = 'jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec', MONTH = `(?:${MONTHS})[a-z]*\\.?`, DATE = `(?:\\d{4}-\\d\\d-\\d\\d|\\d{1,4}/\\d{1,2}/\\d{1,4}|\\d{1,2} ${MONTH},? \\d{4}|${MONTH} \\d{1,2},? \\d{4})`;
const ZONE = '(?: ?(?:UTC|GMT)(?:[+-]\\d{1,2}(?::?\\d\\d)?)?| ?[ECMP][SD]T|Z| ?\\+\\d\\d:?\\d\\d)?', CLOCK = `\\d{1,2}:\\d\\d(?::\\d\\d(?:\\.\\d+)?)?(?: ?[ap]\\.?m\\b\\.?)?${ZONE}`, SPAN = `${CLOCK}(?:(?: ?[-–] ?| to )${CLOCK})?`;
/** The time a bullet starts with. One in the middle of a sentence is only mentioned. Signs and words such as "at" in front, the day, the clock, a comma or colon, and what is between that and the text. */
const TIME = new RegExp(`^((?:\\*\\*|==|\`)*(?:(?:on|at|around|about|approx\\.?|approximately|by) |~ ?)*)(?:(${DATE})(?:((?:T|,? ))(${SPAN}))?|(${SPAN}))(?=$|[\\s,:*=\`])([,:]?)[*=\`]*[,:]?\\s*(?:[-–] )?`, 'i');
const LABEL = /^(\p{L}[\p{L}\p{N} ._()#/&'’,+-]{0,39}):(?=\s|$)/u, COMMAND = /[\\/]|\.(?:exe|dll|ps1|sh|bat|cmd|vbs|js|hta|scr|app|py)\b/i;
const WORDS: Record<Sort, string> = { alert: 'detection alert', done: 'response containment action', run: 'execution', web: 'web', email: 'email', file: 'file download', user: 'user account', host: 'host workstation endpoint server device' };
export const NAMES: [Sort, string][] = [['alert', 'Detection'], ['run', 'Execution'], ['web', 'Web'], ['email', 'Email'], ['file', 'File'], ['user', 'User'], ['host', 'Host'], ['done', 'Response']];
const KIND = new Map(Object.entries(WORDS).flatMap(([k, w]) => w.split(' ').map(x => [x, k as Sort])));
export const kindOf = (word: string): Sort | undefined => KIND.get(word.toLowerCase());

function dayOf(t: string): number | null {
  let m = t.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/); if (m) return Date.UTC(+m[1], +m[2] - 1, +m[3]) / 6e4; const n = (x: string): number => MONTHS.split('|').indexOf(x.slice(0, 3).toLowerCase());
  m = t.match(/^(\d{1,2}) ([a-z]+)\.?,? (\d{4})$/i); if (m) return Date.UTC(+m[3], n(m[2]), +m[1]) / 6e4; m = t.match(/^([a-z]+)\.? (\d{1,2}),? (\d{4})$/i); return m ? Date.UTC(+m[3], n(m[1]), +m[2]) / 6e4 : null; // 10/9/2026 can be two days, so it is only compared with itself
}
function clockOf(t: string): { at: number; zone: string } | null {
  const m = t.match(/^(\d{1,2}):(\d\d)(?::(\d\d(?:\.\d+)?))?(?: ?([ap])\.?m\b\.?)?/i); if (!m) return null; const h = m[4] ? +m[1] % 12 + (/p/i.test(m[4]) ? 12 : 0) : +m[1];
  if (h > 23 || +m[2] > 59) return null; const zone = t.slice(m[0].length).match(new RegExp(`^${ZONE}`, 'i'))![0].trim().toUpperCase().replace(/^(?:Z|GMT)$/, 'UTC'); return { at: h * 60 + +m[2] + +(m[3] ?? 0) / 60, zone };
}
export type App = 'shell' | 'browser' | 'office' | 'mail' | 'system';
const APPS: Record<App, RegExp> = { shell: /^(?:cmd|powershell|powershell_ise|pwsh|bash|sh|zsh|wscript|cscript|mshta|python\d?(?:\.\d+)?|node|osascript|perl|wsl|terminal|conhost)$/i, browser: /^(?:chrome|msedge|firefox|safari|brave|opera|iexplore|google chrome)$/i, office: /^(?:winword|excel|powerpnt|onenote|acrord32|acrobat|visio|mspub)$/i, mail: /^(?:outlook|olk|thunderbird)$/i, system: /^(?:svchost|services|wininit|winlogon|explorer|lsass|taskhostw|taskeng|csrss|smss|launchd|systemd|spoolsv|dllhost|wmiprvse)$/i };
/** The program in a command: where its name is, without the folder in front of it. */
export function program(t: string): Range | null {
  const m = t.match(/^("?)(.*?[\\/])??([^\\/\s"]+\.(?:exe|com|dll|ps1|sh|bat|cmd|vbs|js|hta|scr|app|py|msi))(?=["\s,;)]|$)/i) ?? t.match(/^("?)((?:[^\s"]*[\\/])?)([^\\/\s"]+)/); if (!m) return null; const at = m[1].length + (m[2]?.length ?? 0); return [at, at + m[3].length];
}
const bare = (name: string): string => name.replace(/\.[a-z0-9]{2,3}$/i, ''), appOf = (name: string): App | undefined => (Object.keys(APPS) as App[]).find(k => APPS[k].test(bare(name)));
/** What an analyst would look at twice in a command. It is only shown, never written into the note, and it is not a verdict. */
export function hints(cmd: string, name: string, parent: App | undefined): string[] {
  const out: string[] = [], n = bare(name).toLowerCase(), say = (yes: boolean, t: string): void => { if (yes) out.push(t); };
  say(/^(?:powershell|pwsh)$/.test(n) && /\s[-/]e(?:nc?|ncodedcommand|c)?\s+\S/i.test(cmd), 'Encoded command'); say((parent === 'office' || parent === 'mail') && appOf(name) === 'shell', parent === 'mail' ? 'Started by a mail app' : 'Started by an Office app');
  say(/downloadstring|downloadfile|invoke-webrequest|\biwr\b|start-bitstransfer|-urlcache|bitsadmin.*\/transfer/i.test(cmd) || /\b(?:curl|wget|mshta|certutil|powershell|pwsh|msiexec|regsvr32)\b.*\bh(?:tt|xx)ps?(?::|\[:)/i.test(cmd), 'Downloads something'); say(/\s[-/]w(?:in(?:dowstyle)?)?\s+hidden/i.test(cmd), 'Hidden window');
  say(/minidump|sekurlsa|procdump.*lsass|lsass.*\.dmp/i.test(cmd), 'Reads passwords from memory'); say(/vssadmin.*delete|wmic.*shadowcopy.*delete|bcdedit.*recoveryenabled/i.test(cmd), 'Deletes backups'); say(/^"?[^"\s]*(?:\\temp\\|\\appdata\\|\\downloads\\|\\users\\public\\|^\/tmp\/|\/downloads\/)[^"]*$/i.test(cmd.slice(0, cmd.toLowerCase().indexOf(name.toLowerCase()) + name.length)), 'Runs from a user folder'); return out;
}
const WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export const weekday = (t: string): string => { const d = dayOf(t.trim().replace(/[T,]$/, '')); return d === null || Number.isNaN(d) ? '' : WEEK[new Date(d * 6e4).getUTCDay()]; };
/** "27 min", "3h 5m", "2 days". Nothing below a minute. */
export function lasted(m: number): string { m = Math.floor(m + 1e-6); if (m < 1) return ''; if (m < 60) return `${m} min`; if (m < 1440) return `${Math.floor(m / 60)}h${m % 60 ? ` ${m % 60}m` : ''}`; const d = Math.floor(m / 1440), h = Math.floor(m % 1440 / 60); return `${d} ${d === 1 ? 'day' : 'days'}${h ? ` ${h}h` : ''}`; }

const space = (t: string): number => t.match(/^\s*/)![0].length;
/** Finds the timelines and tells every row what it is in them. */
export function timelines(text: string, rows: Row[]): void {
  const line = (r: Row): string => text.slice(r.from, r.to), list = (r: Row | undefined): boolean => r?.kind === 'li' && /^\s*[-*+]/.test(line(r));
  rows.forEach((h, i) => {
    if (h.kind !== 'gap' || !h.hint || !list(rows[i + 1])) return; const L = text.slice(h.from, rows[i + 1].from - 1).split('\n'), gap = L.at(-1)!.trim() ? 0 : 1, m = L[L.length - 1 - gap]?.match(MARK); if (!m) return;
    const style = (m[1]?.toLowerCase() ?? 'events') as Style, first = line(rows[i + 1]), base = space(first), sign = first[base], top = (r: Row | undefined): boolean => list(r) && space(line(r!)) === base && line(r!)[base] === sign, below = (r: Row | undefined): boolean => !!r && r.kind !== 'gap' && space(line(r)) > base;
    let end = i + 1; while (rows[end + 1] && (top(rows[end + 1]) || below(rows[end + 1]) || (rows[end + 1].kind === 'gap' && !rows[end + 1].hint && (top(rows[end + 2]) || below(rows[end + 2]))))) end++;
    const all = rows.slice(i + 1, end + 1), tops = all.filter(top), last = tops[tops.length - 1], facts = style === 'steps' && tops.length > 1 && FACTS.test(text.slice(last.at, last.to)) && all[all.length - 1] !== last ? all.indexOf(last) : all.length, stop = all.indexOf(facts < all.length ? tops[tops.length - 2] : last);
    const zones = new Set(all.flatMap(r => { const m = r.kind === 'li' && top(r) ? text.slice(r.at, r.to).match(TIME) : null, z = m && (m[4] ?? m[5]); return z && clockOf(z)?.zone ? [clockOf(z)!.zone] : []; }));
    let n = 0, day = '', from: number | null = 0, zone = zones.size === 1 ? [...zones][0] : '', // one zone named anywhere counts for the whole timeline
    was: When | null = null, start: When | null = null, stopAt = 0, mixed = false, wide = 0;
    all.forEach((r, k) => {
      const p: Part = r.tl = { style }, own = top(r); if (own) { p.top = true; if (style === 'steps' && k < facts) { p.n = ++n; p.done = r.mark === '☑'; } } if (k >= facts) p.fact = true;
      if (style !== 'chain' && stop > 0 && k <= stop) p.rail = k === 0 ? 'a' : k === stop ? 'z' : 'm'; if (r.kind !== 'li') return; let { at } = r;
      if (own && k < facts && style !== 'chain') {
        const t = text.slice(at, r.to).match(TIME);
        if (t) {
          const [whole, lead, date, sep = '', c1, c2, comma] = t, clock = c1 ?? c2, a = at + lead.length, b = a + (date?.length ?? 0) + sep.length; if (date && clock) p.day = [a, b]; p.time = clock ? [b, b + clock.length + comma.length] : [a, a + date.length + comma.length]; at += whole.length;
          if (date) { day = date; from = dayOf(date); } const c = clock ? clockOf(clock) : null; if (c?.zone) zone = c.zone; wide = Math.max(wide, Math.min(p.time[1] - p.time[0], 16));
          if (c) {
            const w: When = p.when = { at: (from ?? 0) + c.at, key: `${day && from === null ? day : day ? 'known' : ''}|${zone}`, day, own: !!date };
            if (was && was.key === w.key) { if (w.at < was.at) p.late = mixed = true; else { p.wait = lasted(w.at - was.at); p.long = w.at - was.at >= 60; } } if (!start) start = w; if ((start).key === w.key) stopAt = Math.max(stopAt, w.at - (start).at); was = w;
          }
        }
      }
      const inner = at + text.slice(at, r.to).match(/^(?:\*\*|==)*/)![0].length, l = own || style !== 'events' ? text.slice(inner, r.to).match(LABEL) : null; if (l) { at = inner; p.label = [at, at + l[1].length + 1]; if (own && style === 'events') p.kind = kindOf(l[1]); at += l[0].length; at += space(text.slice(at, r.to)); }
      const whole = r.pairs.filter(x => !text.slice(at, x.a).replace(/[*=`~]/g, '').trim() && !text.slice(x.b, r.to).replace(/[*=`~]/g, '').trim()); // signs around everything it says
      p.marked = style === 'chain' ? r.pairs.some(x => x.look === 'mark') : style === 'events' && own && at < r.to && whole.some(x => x.look === 'mark');
      if (style === 'chain' && at < r.to && COMMAND.test(text.slice(at, r.to)) && whole.length === r.pairs.length && !r.pieces.length) {
        const a = Math.max(at, ...whole.map(x => x.from)), b = Math.min(r.to, ...whole.map(x => x.to)), cmd = text.slice(a, b), n = program(cmd); p.code = [a, b]; if (n) { p.name = [a + n[0], a + n[1]]; const name = cmd.slice(...n), up = all.slice(0, k).reverse().find(x => x.kind === 'li' && x.depth < r.depth); p.app = appOf(name); p.hint = hints(cmd, name, up?.tl!.app); }
      }
    });
    const kin = (k: number): Row[] => { const out: Row[] = []; for (let i = k + 1; i < all.length && (all[i].kind !== 'li' || all[i].depth > all[k].depth); i++) if (all[i].kind !== 'gap') out.push(all[i]); return out; }; all.forEach((r, k) => { if (r.kind === 'li' && (r.tl!.top || style === 'chain')) { const K = kin(k); r.tl!.under = K.length; r.tl!.bad = K.filter(x => x.tl!.marked).length; } });
    if (style === 'chain') { const bad = (k: number): boolean => !!all[k].tl!.marked || kin(k).some(r => r.tl!.marked), later = (k: number, level: number): boolean => { for (let i = k + 1; i < all.length; i++) { if (all[i].kind !== 'li' || all[i].depth > level) continue; if (all[i].depth < level) return false; if (bad(i)) return true; } return false; }, more = (k: number, level: number): boolean => { const n = all.slice(k + 1).find(r => r.kind === 'li' && r.depth <= level); return n?.depth === level; }; all.forEach((r, k) => { const { depth } = r.under ?? r, past: [number, boolean][] = []; for (let l = 1; l <= depth; l++) if (more(k, l)) past.push([l - 1, later(k, l)]); r.tl!.tree = { past, hangs: r.kind !== 'li' || !depth ? '' : bad(k) ? 'bad' : later(k, depth) ? 'side' : 'plain' }; }); }
    const timed = tops.filter(r => r.tl!.when), one = new Set(timed.map(r => r.tl!.when!.key)).size === 1, T = timed.map(r => r.tl!.when!.at), lo = Math.min(...T), hi = Math.max(...T), show = style === 'events' && one && timed.length > 2 && hi > lo, days = Math.floor(lo / 1440) !== Math.floor(hi / 1440);
    const name = (t: number): string => { const x = new Date(t * 6e4).toISOString(); return `${days ? `${+x.slice(8, 10)} ${MONTHS.split('|')[+x.slice(5, 7) - 1].replace(/^./, c => c.toUpperCase())} ` : ''}${x.slice(11, 16)}`; };
    const tick = all.filter(r => r.tl!.done).length; for (const r of all) r.tl!.wide = wide;
    h.tl = { style, head: { style, count: style === 'chain' ? all.filter(r => r.kind === 'li').length : style === 'steps' ? n : tops.length, done: tick, marked: all.filter(r => r.tl!.marked).length, over: mixed ? '' : lasted(stopAt), mixed, wide, strip: show ? timed.map(r => ({ at: Math.round((r.tl!.when!.at - lo) / (hi - lo) * 1000) / 1000, n: tops.indexOf(r), kind: r.tl!.kind, key: !!r.tl!.marked })) : [], ends: show ? [name(lo), name(hi)] : ['', ''] } };
  });
}
