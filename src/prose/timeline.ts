/**
 * A timeline is a bullet list with a hidden line above it that says how it is drawn. Responder and Claude write the same line, so a timeline made in one place works in all of them.
 * events: things that happened, with their times. steps: numbered and ticked off, and a last bullet "Details" holds facts. chain: every bullet is a process, started by the one it is under.
 */
import { appOf, decoded, factsOf, guess, hints, isApp, named, nodeOf, program, type App, type Fact, type Node } from './infer.ts';
import type { Row } from './parse.ts';

export type Style = 'events' | 'steps' | 'chain';
export type Sort = 'alert' | 'done' | 'run' | 'web' | 'email' | 'file' | 'user' | 'host';
export type Range = [from: number, to: number];
/** The hidden line itself. count: how many things are below it. over: from the first time to the last. marked: how many are key events or suspicious. mixed: the times are not in order. who: the people, computers and addresses in it. tags: there are labels, so they get a column. empty: nobody wrote anything in it yet. deep: how many levels it goes down. */
export interface Head { style: Style; count: number; done: number; marked: number; look: number; over: string; mixed: boolean; wide: number; zone: string; who: Fact[]; tags: boolean; empty: boolean; deep: number }
/** When something happened, in minutes. key: what day that is counted from, so only times that can be compared are. day: the day as it is written, here or above. */
export interface When { at: number; key: string; day: string; own: boolean }
/** What a row is in its timeline. top: a bullet of its own, not something below one. rail: where the line along the bullets runs: from here down (a), through (m), or down to here (z). fact: it belongs to the closing Details. */
export interface Part {
  style: Style; head?: Head; n?: number; top?: boolean; rail?: 'a' | 'm' | 'z'; fact?: boolean; done?: boolean; marked?: boolean; kind?: Sort; when?: When;
  /** The kind was worked out from the words, so it is only shown. */
  auto?: boolean;
  /** Which part of its card this row is. */
  card?: 'one' | 'top' | 'mid' | 'end';
  wait?: string; long?: boolean; late?: boolean; wide?: number;
  /** How many rows are under it, or in a process tree how many processes, and how many of those are marked. */
  under?: number; bad?: number;
  /** What kind of program it is, and what is worth a look in its command. */
  app?: App; role?: string; hint?: string[]; plain?: string;
  /** What somebody said it is, with a word in front such as "Browser:", and where that word is. */
  is?: Node; isAt?: Range;
  /** How far it is moved in: a bullet by itself, and what is below one, such as code, as far as that bullet. */
  level?: number;
  /** The lines that join a process to the others: levels where one runs past it, and whether it hangs on one itself. */
  tree?: { past: [level: number, bad: boolean][]; hangs: '' | 'plain' | 'side' | 'bad' };
  /** The day, the time, the name before a colon, and a command. */
  day?: Range; time?: Range; zone?: Range; label?: Range; tag?: boolean; code?: Range; name?: Range;
  /** Where the words begin, behind the time and the label. */
  text?: number;
}

export const MARK = /^\s*%% timeline(?: (events|steps|chain))? %%\s*$/i;
export const mark = (s: Style): string => s === 'events' ? '%% timeline %%' : `%% timeline ${s} %%`;
export const FACTS = /^(?:details|facts):?\s*$/i;

const MONTHS = 'jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec', MONTH = `(?:${MONTHS})[a-z]*\\.?`, DATE = `(?:\\d{4}-\\d\\d-\\d\\d|(?:0\\d|1[0-2])-[0-3]\\d(?=,? \\d{1,2}:)|\\d{1,4}/\\d{1,2}/\\d{1,4}|\\d{1,2} ${MONTH},? \\d{4}|${MONTH} \\d{1,2},? \\d{4})`;
const ZONE = '(?: ?(?:UTC|GMT)(?:[+-]\\d{1,2}(?::?\\d\\d)?)?| ?(?:[ECMP][SD]T|CES?T|EES?T|WES?T|IST|BST|AE[SD]T|JST|SGT)\\b|Z| ?\\+\\d\\d:?\\d\\d| ?\\((?:(?:UTC|GMT)(?: ?[+-]\\d{1,2}(?::?\\d\\d)?)?|[+-]\\d\\d:?\\d\\d|[ECMP][SD]T|CES?T|EES?T|WES?T|IST|BST|AE[SD]T|JST|SGT)\\))?', CLOCK = `\\d{1,2}:\\d\\d(?::\\d\\d(?:\\.\\d+)?)?(?: ?[ap]\\.?m\\b\\.?)?${ZONE}`, SPAN = `${CLOCK}(?:(?: ?[-–] ?| to )${CLOCK})?`;
/** The time a bullet starts with. One in the middle of a sentence is only mentioned. Signs and words such as "at" in front, the day, the clock, a comma or colon, and what is between that and the text. */
const TIME = new RegExp(`^((?:\\*\\*|==|\`)*(?:(?:on|at|around|about|approx\\.?|approximately|by) |~ ?)*)(?:(${DATE})(?:((?:T|,? ))(${SPAN}))?|(${SPAN}))(?! ?[ap]\\.?m\\b)(?=$|[\\s,:;*=\`])([,:;]?)[*=\`]*[,:;]?\\s*(?:[-–] )?`, 'i');
/** "10:00 West office" is a word and "10:00 WEST" is a time zone. */
const timeOf = (t: string): RegExpMatchArray | null => t.replace(/\b[Ww]est\b/g, '####').match(TIME);
const LABEL = /^(\p{L}[\p{L}\p{N} ._()#/&'’,+-]{0,39})((?:\*\*|==)*:)(?=\s|$|\*\*|==)/u, COMMAND = /[\\/]|\.(?:exe|dll|ps1|sh|bat|cmd|vbs|js|hta|scr|app|py)\b/i;
const WORDS: Record<Sort, string> = { alert: 'detection alert', done: 'response containment action', run: 'execution', web: 'web', email: 'email', file: 'file download', user: 'user account', host: 'host workstation endpoint server device' };
export const NAMES: [Sort, string][] = [['alert', 'Detection'], ['run', 'Execution'], ['web', 'Web'], ['email', 'Email'], ['file', 'File'], ['user', 'User'], ['host', 'Host'], ['done', 'Response']];
const KIND = new Map(Object.entries(WORDS).flatMap(([k, w]) => w.split(' ').map(x => [x, k as Sort])));
export const kindOf = (word: string): Sort | undefined => KIND.get(word.toLowerCase());

/** year: for a day that is written without one, such as 11-27. */
export function dayOf(t: string, year = ''): number | null {
  if (/^\d\d-\d\d$/.test(t)) return year ? dayOf(`${year}-${t}`) : null; let m = t.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/); if (m) return Date.UTC(+m[1], +m[2] - 1, +m[3]) / 6e4; const n = (x: string): number => MONTHS.split('|').indexOf(x.slice(0, 3).toLowerCase());
  m = t.match(/^(\d{1,2}) ([a-z]+)\.?,? (\d{4})$/i); if (m) return Date.UTC(+m[3], n(m[2]), +m[1]) / 6e4; m = t.match(/^([a-z]+)\.? (\d{1,2}),? (\d{4})$/i); return m ? Date.UTC(+m[3], n(m[1]), +m[2]) / 6e4 : null; // 10/9/2026 can be two days, so it is only compared with itself
}
export function clockOf(t: string): { at: number; zone: string } | null {
  const m = t.match(/^(\d{1,2}):(\d\d)(?::(\d\d(?:\.\d+)?))?(?: ?([ap])\.?m\b\.?)?/i); if (!m) return null; const h = m[4] ? +m[1] % 12 + (/p/i.test(m[4]) ? 12 : 0) : +m[1];
  if (h > 23 || +m[2] > 59) return null; const zone = t.slice(m[0].length).match(new RegExp(`^${ZONE}`, 'i'))![0].replace(/[ ()]/g, '').toUpperCase().replace(/^(?:Z|GMT)$/, 'UTC'); return { at: h * 60 + +m[2] + +(m[3] ?? 0) / 60, zone };
}
/** The clock of a bullet. "-05:00" behind it is a time zone and not the end of a range when the time is written the way log files do, or has seconds and the "-05:00" has none. */
function clockIn([, , , sep, c1, c2]: RegExpMatchArray): ReturnType<typeof clockOf> {
  const t = c1 ?? c2, c = t ? clockOf(t) : null, west = c && t.match(sep?.toUpperCase() === 'T' ? /-(?:0\d|1[0-2]):\d\d$/ : /(?<=\d:\d\d:\d\d(?:\.\d+)?) ?-(?:0\d|1[0-2]):\d\d$/); if (west) c.zone = west[0].trim(); return c;
}
const WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export const weekday = (t: string): string => { const d = dayOf(t.trim().replace(/[T,]$/, '')); return d === null || Number.isNaN(d) ? '' : WEEK[new Date(d * 6e4).getUTCDay()]; };
/** "27 min", "3h 5m", "2 days". Nothing below a minute. */
export function lasted(m: number): string { m = Math.floor(m + 1e-6); if (m < 1) return ''; if (m < 60) return `${m} min`; if (m < 1440) return `${Math.floor(m / 60)}h${m % 60 ? ` ${m % 60}m` : ''}`; const d = Math.floor(m / 1440), h = Math.floor(m % 1440 / 60); return `${d} ${d === 1 ? 'day' : 'days'}${h ? ` ${h}h` : ''}`; }

/** Words and not a command: what stands behind the program is a sentence. */
const prose = (t: string): boolean => { const L = t.split(/\s+/).slice(1); return L.length > 2 && !/(?:^|\s)[-/]\w|[\\"=|&]/.test(t.slice(t.indexOf(' '))) && L.filter(w => /^[a-z]+[,.]?$/.test(w)).length > L.length / 2; };
/** About how wide a time is, in letters of its own size. */
const wideOf = (t: string): number => [...t].reduce((n, c) => n + (/\d/.test(c) ? .6 : /[:. ,]/.test(c) ? .28 : .55), 0);
const space = (t: string): number => t.match(/^\s*/)![0].length;
/** Finds the timelines and tells every row what it is in them. */
export function timelines(text: string, rows: Row[]): void {
  const line = (r: Row): string => text.slice(r.from, r.to), list = (r: Row | undefined): boolean => r?.kind === 'li' && /^\s*[-*+]/.test(line(r));
  rows.forEach((h, i) => {
    if (h.kind !== 'gap' || !h.hint || !list(rows[i + 1])) return; const L = text.slice(h.from, rows[i + 1].from - 1).split('\n'), gap = L.at(-1)!.trim() ? 0 : 1, m = L[L.length - 1 - gap]?.match(MARK); if (!m) return;
    const style = (m[1]?.toLowerCase() ?? 'events') as Style, first = line(rows[i + 1]), base = space(first), sign = first[base], top = (r: Row | undefined): boolean => list(r) && space(line(r!)) === base && line(r!)[base] === sign, below = (r: Row | undefined): boolean => !!r && r.kind !== 'gap' && (r.kind !== 'code' || r.edge.includes('first') && !opens(r) ? space(line(r)) > base && (r.kind !== 'code' || !apart(r)) : true),
      opens = (r: Row): boolean => { const f = text.slice(text.lastIndexOf('\n', r.from - 2) + 1, r.from - 1); return space(f) > base || (space(f) === base && f[base] === sign); }, // a code block is in it or not as a whole: by the line it opens with, which can be a bullet itself, or by its first line when it is directly under a bullet
      apart = (r: Row): boolean => { const f = text.lastIndexOf('\n', r.from - 2); return f < 1 || !text.slice(text.lastIndexOf('\n', f - 1) + 1, f).trim(); };
    let end = i + 1; while (rows[end + 1] && (top(rows[end + 1]) || below(rows[end + 1]) || (rows[end + 1].kind === 'gap' && !rows[end + 1].hint && (top(rows[end + 2]) || below(rows[end + 2]))))) end++;
    const all = rows.slice(i + 1, end + 1), tops = all.filter(top), last = tops[tops.length - 1], facts = style === 'steps' && tops.length > 1 && FACTS.test(text.slice(last.at, last.to)) && all[all.length - 1] !== last ? all.indexOf(last) : all.length, stop = all.indexOf(facts < all.length ? tops[tops.length - 2] : last);
    const zones = new Set(all.flatMap(r => { const m = r.kind === 'li' && top(r) ? timeOf(text.slice(r.at, r.to)) : null, z = m && clockIn(m)?.zone; return z ? [z] : []; }));
    let n = 0, day = '', year = '', from: number | null = 0, zone = zones.size === 1 ? [...zones][0] : '', // one zone named anywhere counts for the whole timeline
    was: When | null = null, start: When | null = null, stopAt = 0, mixed = false, split = false, wide = 0;
    all.forEach((r, k) => {
      const p: Part = r.tl = { style }, own = top(r); if (own) { p.top = true; if (style === 'steps' && k < facts) { p.n = ++n; p.done = r.mark === '☑'; } } if (k >= facts) p.fact = true;
      if (style !== 'chain' && stop > 0 && k <= stop) p.rail = k === 0 ? 'a' : k === stop ? 'z' : 'm'; if (r.kind !== 'li') return; let { at } = r;
      if (own && k < facts && style !== 'chain') {
        const t = timeOf(text.slice(at, r.to));
        if (t) {
          const [whole, lead, date, sep = '', c1, c2, comma] = t, clock = c1 ?? c2, a = at + lead.length, b = a + (date?.length ?? 0) + sep.length; if (date && clock) p.day = [a, b]; p.time = clock ? [b, b + clock.length + comma.length] : [a, a + date.length + comma.length]; at += whole.length;
          if (date) { // a day without a year that lies far before the one above is in the next year. It is in the year before only right at New Year, because events are mostly written in their order
            const was = from, short = !!year && /^\d\d-\d\d$/.test(date); from = dayOf(date, year); if (short && was && from !== null) { const off = from < was - 183 * 1440 ? 1 : from > was + 183 * 1440 && dayOf(date, String(+year - 1))! >= was - 7 * 1440 ? -1 : 0; if (off) { year = String(+year + off); from = dayOf(date, year); } }
            day = short ? `${year}-${date}` : date; year = date.match(/\d{4}/)?.[0] ?? year;
          }
          const c = clockIn(t); if (c?.zone) zone = c.zone; { const w = text.slice(...p.time), z = w.match(/\s?(?:UTC|GMT|Z),?$/i); if (z) p.zone = [p.time[0] + z.index!, p.time[1]]; wide = Math.max(wide, Math.min(wideOf(w), 9)); }
          if (c) {
            const w: When = p.when = { at: (from ?? 0) + c.at, key: `${day && from === null ? day : day ? 'known' : ''}|${zone}`, day, own: !!date };
            if (was && was.key === w.key) { if (w.at < was.at) p.late = mixed = true; else { p.wait = lasted(w.at - was.at); p.long = w.at - was.at >= 60; } } if (!start) start = w; if (start.key !== w.key) split = true; else stopAt = Math.max(stopAt, w.at - (start).at); was = w;
          }
        }
      }
      const behind = (n: number): void => { at += n; at += text.slice(at, r.to).match(/^(?:\*\*|==)*\s*/)![0].length; }, inside = (): number => at + text.slice(at, r.to).match(/^(?:\*\*|==)*/)![0].length;
      if (style === 'chain') { const s = inside(), l = text.slice(s, r.to).match(LABEL), is = l && nodeOf(l[1]); if (is) { at = s; p.is = is; if (isApp(is)) p.app = is; p.isAt = [s, s + l[0].length]; behind(l[0].length); } }
      const inner = inside(), l0 = own || style !== 'events' ? text.slice(inner, r.to).match(LABEL) : null, l = style === 'chain' && l0 && named(l0[1])?.command && named(l0[1])!.n < l0[1].trim().length ? null : l0; /* "cmd /c echo a: b" has no label */ if (l) { at = inner; p.label = [at, at + l[0].length]; if (own && style === 'events') { p.kind = kindOf(l[1]); p.tag = !!p.kind || /^\p{Lu}\p{L}{1,11}$/u.test(l[1]); } behind(l[0].length); }
      if (own && style === 'events' && k < facts && !p.kind) { const g = guess(text.slice(at, r.to).replace(/\*\*|==/g, '')); if (g) { p.kind = g; p.auto = true; } } p.text = at;
      const whole = r.pairs.filter(x => !text.slice(at, x.a).replace(/[*=`~]/g, '').trim() && !text.slice(x.b, r.to).replace(/[*=`~]/g, '').trim()); // signs around everything it says
      p.marked = style === 'chain' ? r.pairs.some(x => x.look === 'mark') : style === 'events' && own && at < r.to && whole.some(x => x.look === 'mark');
      if (style === 'chain' && at < r.to) {
        const up = all.slice(0, k).reverse().find(x => x.kind === 'li' && x.depth < r.depth)?.tl!.app, a = Math.max(at, ...whole.map(x => x.from)), b = Math.min(r.to, ...whole.map(x => x.to)), all1 = (COMMAND.test(text.slice(at, r.to)) || !!named(text.slice(a, b))?.command) && whole.length === r.pairs.length && !r.pieces.length && (whole.some(x => x.look === 'code') || !prose(text.slice(a, b))), box = all1 ? undefined : r.pairs.find(x => x.look === 'code' && x.from - at < 40 && !/[.,;:(]/.test(text.slice(at, x.a)));
        const s = inside(), [c, e] = all1 ? [a, b] : box ? [box.from, box.to] : [s, s + (text.slice(s, r.to).match(/^[^\s*=`]+\.(?:exe|com|app|py|sh|ps1|bat|cmd)(?=[\s*=]|$)/i)?.[0].length ?? named(text.slice(s, r.to).replace(/[*=`]/g, ' '))?.n ?? 0)], cmd = text.slice(c, e), n = cmd ? program(cmd) : null; if (all1) p.code = [a, b];
        if (n) { p.name = [c + n[0], c + n[1]]; const name = cmd.slice(...n), x = appOf(name) ?? appOf(cmd); p.app = x?.app; p.role = x?.role; p.hint = hints(cmd, name, up); p.plain = decoded(cmd); }
        // "Command line:" is also the name of a field in Falcon, so a program that is known stays what it is
        if (p.is) { const app = !isApp(p.is) ? undefined : p.is === 'shell' && p.app ? p.app : p.is, said = text.slice(...p.isAt!).replace(/[*=:]/g, '').toLowerCase(); if (app !== p.app || p.role?.toLowerCase() === said) p.role = undefined; if (app !== p.app) p.hint = hints(cmd, n ? cmd.slice(...n) : '', up, app); p.app = app; if (!app && p.is !== 'service' && p.is !== 'task') { p.name = undefined; p.hint = []; p.plain = ''; } } // a file or a registry key is not run
      }
    });
    const kin = (k: number): Row[] => { const out: Row[] = []; for (let i = k + 1; i < all.length && (all[i].kind !== 'li' || all[i].depth > all[k].depth); i++) if (all[i].kind !== 'gap') out.push(all[i]); return out; }; all.forEach((r, k) => { if (r.kind === 'li' && (r.tl!.top || style === 'chain')) { const K = kin(k); r.tl!.under = (style === 'chain' && K.filter(x => x.kind === 'li').length) || K.length; r.tl!.bad = K.filter(x => x.tl!.marked).length; } });
    let level = 0; for (const r of all) { if (r.kind === 'li') level = r.depth; r.tl!.level = level; }
    if (style === 'chain') { const bad = (k: number): boolean => !!all[k].tl!.marked || kin(k).some(r => r.tl!.marked), later = (k: number, level: number): boolean => { for (let i = k + 1; i < all.length; i++) { if (all[i].kind !== 'li' || all[i].depth > level) continue; if (all[i].depth < level) return false; if (bad(i)) return true; } return false; }, more = (k: number, level: number): boolean => { const n = all.slice(k + 1).find(r => r.kind === 'li' && r.depth <= level); return n?.depth === level; }; all.forEach((r, k) => { const depth = r.tl!.level!, past: [number, boolean][] = []; for (let l = 1; l <= depth; l++) if (more(k, l)) past.push([l - 1, later(k, l)]); r.tl!.tree = { past, hangs: r.kind !== 'li' || !depth ? '' : bad(k) ? 'bad' : later(k, depth) ? 'side' : 'plain' }; }); }
    const starts = all.flatMap((r, k) => r.kind === 'li' && k < facts && (r.tl!.top || style === 'chain') ? [k] : []); if (facts < all.length) starts.push(facts); starts.forEach((k, i) => { let e = (starts[i + 1] ?? all.length) - 1; while (e > k && all[e].kind === 'gap') e--; for (let j = k; j <= e; j++) all[j].tl!.card = k === e ? 'one' : j === k ? 'top' : j === e ? 'end' : 'mid'; });
    const tick = all.filter(r => r.tl!.done).length, tags = all.some(r => r.tl!.tag || r.tl!.auto), words = all.length ? text.slice(all[0].from, all[all.length - 1].to) : ''; const names = Math.max(0, ...all.filter(r => r.tl!.fact && r.tl!.label).map(r => Math.min(12, wideOf(text.slice(...r.tl!.label!))))); for (const r of all) r.tl!.wide = r.tl!.fact ? names : wide;
    h.tl = { style, head: { style, count: style === 'chain' ? all.filter(r => r.kind === 'li').length : style === 'steps' ? n : tops.length, done: tick, marked: all.filter(r => r.tl!.marked).length, look: all.filter(r => r.tl!.hint?.length).length, over: mixed || split ? '' : lasted(stopAt), mixed, wide, zone: zones.size > 1 ? '' : zone, who: style === 'steps' ? [] : style === 'events' ? factsOf(words) : factsOf(words).filter(f => f.kind !== 'file' || !/\.(?:exe|dll|scr|js)$/i.test(f.value)), tags, empty: all.every(r => r.kind === 'gap' || r.at === r.to), deep: Math.max(...all.map(r => r.depth)) } };
  });
}
