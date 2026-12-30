/** Finds the events and the processes a note already tells about, to start a timeline or a process tree with. The words stay the words of the note: nothing is added and nothing is guessed. */
import { PROPS, fences } from '../cases/sections.ts';
import { MONTHS, parseTime } from '../util.ts';
import { program } from './infer.ts';
import { parse } from './parse.ts';

export interface Found { at: number; /** The time is known to the second. */ sec: boolean; text: string }
const M = `(?:${MONTHS.join('|')})[a-z]*\\.?`, DAY = `\\d{4}-\\d\\d-\\d\\d|\\d{1,2}(?:st|nd|rd|th)? ${M},? \\d{4}|${M} \\d{1,2}(?:st|nd|rd|th)?,? \\d{4}`, CLOCK = '\\d{1,2}:\\d\\d(?::\\d\\d(?:[.,]\\d+)?)?(?: ?[ap]\\.?m\\b\\.?)?', ZONE = '(?: ?(?:UTC|GMT|Z)\\b)?';
/** A day and a clock next to each other, in either order, or a clock on its own. Another time zone behind it, or the rest of a range, makes it something else. */
const TIME = new RegExp(`(?<![\\w:./-])(?:(?:(?:on|at) )?(${DAY})(?:T|,? (?:\\(?(?:mon|tues?|wed(?:nes)?|thu(?:rs?)?|fri|sat(?:ur)?|sun)(?:day)?\\)?,? )?(?:at )?(?:(?:around|about|approximately|approx\\.?) |~ ?)?)(${CLOCK})${ZONE}|(?:at )?(${CLOCK})${ZONE},? (?:on )?(${DAY})|(?:at )?(${CLOCK})${ZONE})(?!\\w|:\\w|-\\d)(?! ?[ap]\\.?m\\b)(?! ?(?:UTC|GMT|Z)\\b)(?! ?(?:[ECMP][SD]T|IST|CET|BST|[+-]\\d))`, 'gi'), ANYDAY = new RegExp(`(?<![\\w-])(?:${DAY})(?![\\w-])`, 'gi');
const PLACE = '(?:(?:(?!UTC|GMT)[A-Z][a-z]+(?: [A-Z][a-z]+)?|your|their|his|her|my|our) time\\b|(?:Europe|America|Asia|Africa|Australia|Pacific|Atlantic|Indian|US)/[A-Z])';
/** A clock of another time zone: nothing in that sentence can be written as UTC, unless its first clock says UTC itself. ALLIN: the note says it of all its times, so only those that say UTC count. */
const ZONES = '(?:[ECMP][SD]?T|[ecmp][sd]t|CES?T|EES?T|WES?T|A[CEKW][SD]?T|NZ[SD]?T|H[SD]?T|IST|BST|MSK|JST|KST|SGT|HKT|GST|(?:Eastern|Central|Mountain|Pacific)(?! (?:[A-Z]{2}|[Oo]ffice|[Tt]eam|[Rr]egion|[Bb]ranch|[Ss]ite))|[Ll]ocal(?! (?:admin|account|user|group|service|system|polic|file|folder|disk|drive|host|machine|computer|device|server|network|log|sign|IT|script|process|copy|scan)))\\b', ELSEWHERE = new RegExp(`\\d:\\d\\d(?::\\d\\d(?:[.,]\\d+)?)?(?: ?[apAP]\\.?[mM]\\b\\.?)? ?(?:\\(?(?:UTC|GMT|Z)? ?[+-]\\d|\\(?${ZONES}|\\(?${PLACE}|(?!(?:GET|PUT|POST|HOST|REST|CERT|NOT)\\b)[A-Z]{2,4}T\\b)|\\((?:${ZONES}|(?:UTC|GMT) ?[+-]\\d[\\d:]*)\\)`), ALLIN = new RegExp(`(?:(?:(?<!\\b(?:several|many|multiple|few|two|three|four|five|\\d) )\\b[Tt]ime(?:s|stamps?)|\\b(?:[Ll]og|[Ee]vent) time)(?: (?:below|above|here|shown|given|listed|noted|logged|reported|recorded|written|in (?:the|this) \\w+))*(?:,? (?:are|is)(?: all)?(?: (?:shown|given|listed|noted|logged|reported|recorded|written))?(?: in)?| in| ?[:=])|\\b[Aa]ll time(?:s|stamps)|\\b[Tt]ime(?:s|stamps?)?(?= ?\\()|^[^\\w\\n]*(?:[Aa]ll )?[Tt]ime ?zone\\W+(?:is |in )?) ?\\W{0,3}(?:the |US )?(?:${ZONES}|(?:UTC|GMT) ?[+-](?!0{1,2}(?::?00)?\\b)\\d|[+-](?!00:?00)\\d\\d:?\\d\\d|${PLACE})`, 'm');
/** Words that point to another day than the one named before. */
const OTHERDAY = /\b(?:yesterday|today|tomorrow|(?:next|following|previous|last) (?:day|morning|evening|night|week)|days? (?:before|after|later|earlier)|later that week|(?:mon|tues|wednes|thurs|fri|satur|sun)day|\d{1,2}\/\d{1,2}\/\d{2,4}|(?<![\w.\]/]\]?)(?!24\/7)(?:(?:0?[1-9]|1[0-2])\/(?:0?[1-9]|[12]\d|3[01])|(?:1[3-9]|2\d|3[01])\/(?:0?[1-9]|1[0-2]))(?![\w/%])(?! (?:of|engines?|vendors?|detections?|hits?|users?|hosts?|accounts?|attempts?|devices?|emails?|files?)\b)|\d{1,2}(?:st|nd|rd|th)? (?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may(?! (?:have|be|not|also)\b)|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\b(?!\.?,? \d{4})|(?:jan|feb|mar|apr|may|jun|jul|aug|sept?|oct|nov|dec)(?:uary|ruary|ch|il|e|y|ust|ember|tember|ober)?\.? \d{1,2}(?:st|nd|rd|th)?\b(?!,? \d{4}))/i;
/** What was searched or when it was checked is not something that happened in the case. */
const ASIDE = /\b(?:search(?:ed|es)?|window|quer(?:y|ied|ies)|time ?frame|time range|look ?back|between|covering|baseline|checked (?:from|the last)|last \d+ (?:days|hours)|as of|until|next steps?|timegenerated)\b|\| ?where\b|\|\s*\w+\s*=/i;
const plain = (t: string): string => t.split(/(`[^`]*`)/).map((x, i) => i % 2 ? x : x.replace(/!?\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1').replace(/!?\[([^[\]]+)\]\((?:[^()]|\([^()]*\))*\)/g, '$1').replace(/%%.*?%%/g, '')).join('');
/** Without the signs of bold and marked words, and without what is struck out. A == or ** that is a part of a command or an address stays. */
const bare = (t: string): string => { const cut = parse(t).flatMap(r => r.pairs).filter(p => p.look === 's' || ((p.look === 'b' || p.look === 'mark') && !/[^\s([{*_=~>|-]/.test(t[p.a - 1] ?? ' '))).flatMap(p => p.look === 's' ? [[p.a, p.b]] : [[p.a, p.from], [p.to, p.b]]).sort((a, b) => b[0] - a[0]); for (const [a, b] of cut) t = t.slice(0, a) + t.slice(b); return t; };
/** Comments are not shown in the note, so they are not read either. The lines stay where they are. */
const shown = (t: string): string => t.replace(/^[ \t]*%%(?! timeline)(?:(?!%%)[^])*%%(?! timeline)|<!--(?:(?!<!--)[^])*?-->/gm, x => x.replace(/[^\n]/g, ' '));
/** The lines somebody wrote: no properties, no code, no table and no timeline that is there already. */
function written(note: string): string[] {
  const L = shown(note.slice(note.match(PROPS)?.[0].length ?? 0)).split('\n'), code = fences(L), out: string[] = []; let inside = false;
  L.forEach((l, i) => { if (/^\s*%% timeline/.test(l)) inside = true; else if (inside && l.trim() && !/^\s*[-*+]\s|^\s+\S/.test(l)) inside = false; out.push(inside || code.some(([a, b]) => i >= a && i <= b) || /^\s*\|/.test(l) ? '' : l); }); return out;
}
/** A sentence ends at a full stop with a space behind it, but not after a short word such as "e.g." or a number. */
const sentences = (l: string): string[] => l.split(/(?<=[^\s.][^\s.][.!?]["')\]]?)\s+(?=["'(`]?[\p{Lu}\d`])/u);
const iso = (day: string, clock: string): string | null => parseTime(`${day.replace(/(\d)(?:st|nd|rd|th)/, '$1')} ${clock}`);
/** After a clock that goes back half a day or more it can be the next day, so what follows gets no day until one is named. A clock without a day only takes one that is certain: from the same line, from the heading or the line with a colon it stands under, or the only day the note names. The day of the line above can be another one. */
export function eventsIn(note: string, known: [at: number, text: string][] = []): Found[] {
  const out: Found[] = known.map(([at, text]) => ({ at, sec: false, text })), W = written(note), away = ALLIN.test(note), tops: [pad: number, day: string][] = [], days = new Set(W.filter(l => l.length <= 4000).flatMap(l => l.match(ANYDAY) ?? []).map(d => iso(d, '00:00'))), only = days.size === 1 ? W.join('\n').match(ANYDAY)![0] : ''; let over = '', title = '', gone = false, last = '', peak = 0, spent = false;
  const pad = (l: string): number => l.search(/\S/);
  for (const [i, raw] of W.entries()) {
    const head = /^#{1,6}\s/.test(raw), said = raw.length > 4000 ? '' : raw.match(ANYDAY)?.[0] ?? (OTHERDAY.test(raw) ? '?' : ''); if (head) { over = title = said; tops.length = 0; if (said) last = ''; } if (!raw.trim()) gone = true; if (!raw.trim() || raw.length > 4000 || head) continue; if (gone && !/^\s*[-*+]\s|^\s+\S/.test(raw)) over = title; gone = false; while (tops.length && tops.at(-1)![0] >= pad(raw)) tops.pop();
    // '?' is a day that cannot be read, such as "21 Dec" or "Yesterday:". What stands under it is not on the day named before.
    const opens = /:[*_\s]*$/.test(raw) || !/\w/.test(raw.replace(ANYDAY, '').replace(OTHERDAY, '')), next = said && W.slice(i + 1).find(l => l.trim()); if (next && pad(next) > pad(raw) && (opens || (said === '?' && !/\d:\d\d/.test(raw)))) tops.push([pad(raw), said]); else if (opens && said) over = said; if (opens && said) last = '';
    let day = tops.at(-1)?.[1] || over || only; if (day === '?') day = '';
    for (const s of sentences(plain(bare(raw)).replace(/^\s*(?:[-*+>]|\d+[.)])\s+(?:\[[ xX]\]\s+)?/, ''))) {
      const m = [...s.matchAll(TIME)][0], near = m && (m[1] ?? m[4]), any = s.match(ANYDAY)?.[0], own = near || (any && /^(?:on )?$/i.test(s.slice(0, s.indexOf(any))) ? any : ''); if (own) day = own; else if (OTHERDAY.test(s) || (any && m)) { day = ''; continue; } else if (any) day = any; if (!m || !day || ASIDE.test(s)) continue; const utc = /\d(?: ?[ap]\.?m\.?)? ?(?:UTC|GMT|Z)\b/i.test(m[0]) && !/\d:\d\d/.test(s.slice(0, m.index)); if (!utc && (away || ELSEWHERE.test(s))) continue;
      const clock = (m[2] ?? m[3] ?? m[5]).replace(/[.,]\d+/, ''), when = iso(day, clock); if (!when) continue; const at = Date.parse(when); if (own || any || last !== day) spent = false; if (!own && !any && last === day && (spent || peak - at >= 12 * 3_600_000)) { spent = true; continue; } peak = last === day ? Math.max(peak, at) : at; last = day; const secs = clock.match(/^\d+:\d\d:(\d\d)/)?.[1];
      // the time goes in front, so it is taken out where it stands at the start; in the middle it stays, or the sentence would no longer be one
      const lead = s.slice(0, m.index).trim(), rest = s.slice(m.index + m[0].length).replace(/^ ?\((?:UTC|GMT)\)/i, '').replace(/^\s*(?![-–] ?\d{1,2}:\d\d)[,:;)\]-]*\s*/, ''), text = !lead || /^(?:at|on|around|about|by|then)$/i.test(lead) ? rest : /^[^,]{0,40}:$/.test(lead) ? `${lead} ${rest}` : s; if (/^[^:]{0,40}:\s*`?$/.test(lead) && rest.replace(/\([^)]*\)|[`.\s]/g, '').length < 12) continue; // only a field, such as Created: 2026-12-23 18:15
      const t = text.replace(/\s+/g, ' ').trim().replace(/[.;,]$/, ''); if (t.replace(/[^\p{L}]/gu, '').length < 6) continue;
      out.push({ at: Date.parse(when) + (secs ? +secs * 1000 : 0), sec: !!secs, text: cut(t[0].toUpperCase() + t.slice(1)) });
    }
  }
  const words = (t: string): string[] => (t.replace(TIME, ' ').replace(ANYDAY, ' ').toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []).filter(w => !/^(?:the|an?|was|were|is|are|has|been|at|on)$/.test(w)), done: Found[] = []; out.sort((a, b) => a.at - b.at);
  const marks = (t: string): string => [...new Set(t.replace(TIME, ' ').replace(ANYDAY, ' ').toLowerCase().match(/[\w.[\]@-]*\d[\w.[\]@-]*|\b(?:fail|succe|block|allow|den(?:y|ie)|(?:not|never|no)\b)/g) ?? [])].sort().join(' ');
  for (const f of out) { const W = words(f.text), twin = done.find(g => Math.abs(g.at - f.at) < 60_000 && !(g.sec && f.sec && g.at !== f.at) && marks(g.text) === marks(f.text) && (() => { const V = words(g.text), [a, b] = W.length < V.length ? [W, V] : [V, W]; let i = 0; for (const w of b) if (w === a[i]) i++; return i === a.length; })()); if (!twin) done.push(f); else if (f.text.length > twin.text.length) Object.assign(twin, f); }
  return done.slice(0, 200);
}
/** A long sentence is cut where a part of it ends. */
function cut(t: string): string { if (t.length <= 240) return t; const at = Math.max(t.lastIndexOf(', ', 230), t.lastIndexOf('. ', 230), t.lastIndexOf('; ', 230)); return `${t.slice(0, at > 90 ? at : t.lastIndexOf(' ', 230))}...`; }
const two = (n: number): string => String(n).padStart(2, '0');
/** Each event as a bullet, with the day only where it is another one. */
export function bullets(L: Found[]): string[] { let was = ''; return L.map(({ at, sec, text }) => { const x = new Date(at), day = x.toISOString().slice(0, 10), s = `${day === was ? '' : `${day} `}${two(x.getUTCHours())}:${two(x.getUTCMinutes())}${sec ? `:${two(x.getUTCSeconds())}` : ''} UTC ${text}`; was = day; return s; }); }

/* ── processes ── */
const EXE = '[\\w.$~-]+\\.(?:exe|com|scr|ps1|bat|cmd|vbs|js|hta|msi|sh|py)', NAME = `(?<![\\w\\\\/.$~:(-])["'\`(]{0,2}((?:[A-Za-z]:\\\\(?:[^"'\`<>|:]*?\\\\)??|[^\\s"'\`<>|(][^\\s"'\`<>|]*[\\\\/]|[\\\\/])?${EXE})["'\`)]{0,2}`;
const STARTS = '(?:then )?(?:started|starts|launched|launches|spawned|spawns|ran|runs|executed|executes|called|calls|(?:created|creates|opened|opens)(?= (?:the |a |an |another |child )*process ))', BY = '(?:which |that )?(?:was |is |were )?(?:started|launched|spawned|run|opened|executed|created) (?:by|from) (?:the |a |an |parent process |parent )*', LINK = new RegExp(`${NAME}(?: \\([^)]{0,60}\\))?(?:,? ${BY}${NAME})?,? (?:which |that |and )?(?:in turn )?${STARTS} (?:the |a |an |another |child process |process |command )*${NAME}`, 'gi'), BACK = new RegExp(`${NAME}(?: \\([^)]{0,60}\\))?,? ${BY}${NAME}`, 'gi');
const AND = new RegExp(`^,? and ${NAME}(?=[.,;)]|\\s*$)`, 'i'), ROW = /^\|\s*`?([A-Za-z][A-Za-z ]{2,34})`?\s*\|\s*(\S.*?)\s*\|$/;
/** Said as a question, a guess or a rule, so it is not something that happened. */
const MAYBE = /\b(?:no|not|never|neither|without|if|whether|unlikely|likely|unclear|suspect(?:s|ed)?|assum(?:e|es|ed)|could|might|would|normally|usually|possibly|probably|maybe|perhaps|may(?! \d))\b|n't\b/i;
const HOST = '(?=[\\w-]*\\d)[A-Z][A-Z0-9-]{3,}\\b', ONHOST = new RegExp(`\\b[Oo]n (?:the )?(?:host |computer |server |laptop |device |machine )?(${HOST})`, 'g'), HOSTFIELD = /^(?:computer ?name|device ?name|computer|host ?name)$/i;
const RUNS = new RegExp(`${EXE.slice(EXE.indexOf('\\.'))}`, 'i');
const ARROW = /\s*(?:→|⟶|➜|-{1,2}>|=>)\s*/, keyOf = (t: string): string => { const n = program(t, false); return (n ? t.slice(...n) : t).toLowerCase(); };
/** Names of fields in Falcon, Sysmon and Defender, among others. */
const FIELD: [who: 'self' | 'up' | 'top', cmd: boolean, name: RegExp][] = [['self', true, /^(?:process ?)?command ?line$|^processcommandline$/i], ['self', false, /^(?:image ?file ?name|file ?name|image|process ?name|newprocessname|filepath|process)$/i], ['up', true, /^parent ?(?:process ?)?command ?line$|^initiatingprocesscommandline$/i], ['up', false, /^parent ?(?:base ?file ?name|image|process(?: ?name)?|image ?file ?name)$|^initiatingprocessfilename$/i], ['top', true, /^grand ?parent ?(?:process ?)?command ?line$/i], ['top', false, /^grand ?parent ?(?:base ?file ?name|image|image ?file ?name|process(?: ?name)?)$|^initiatingprocessparentfilename$/i]];
const FIELDLINE = /^["']?([A-Za-z][\w ./()-]{1,40})["']?\s*(?::|=|\t|\s{2,})\s*(\S.*?),?$/, unquoted = (t: string): string => t.trim().replace(/^(["'`])((?:(?!\1).)*)\1$/, '$2').trim();
/** The number of a process, and of the one that started it. */
const PID = /^(?:(?:new|target)? ?process ?id|pid)$/, PPID = /^(?:parent ?(?:process ?)?(?:id|pid)|ppid|initiatingprocessid)$/;
const field = (l: string): string => l.match(FIELDLINE)?.[1].trim().toLowerCase() ?? '';
/** What stands behind the program, and the folder in front of it. */
const parts = (t: string): [folder: string, args: string] => { const n = program(t, false); return n ? [t.slice(0, n[0]).replace(/["'`]/g, '').toLowerCase(), t.slice(n[1]).replace(/^["'`)\s]+/, '').trim()] : ['', '']; };
type Parts = ReturnType<typeof parts>;
const differ = ([f, x]: Parts, [g, y]: Parts): boolean => (!!x && !!y && x !== y) || (!!f && !!g && f !== g);
/**
 * The processes and which one started which, as the bullets of a tree. '' when no start of one by another is told.
 * all: the text was pasted, so nothing of it may get lost. Its other fields go under the process they belong to, and '' also means that something did not fit in.
 */
export function treeIn(note: string, all = false): string {
  const body = note.slice(note.match(PROPS)?.[0].length ?? 0), many = new Set([...body.matchAll(ONHOST), ...body.matchAll(/^[^\w\n]*(?:computer ?name|device ?name|computer|host ?name)[^\w\n]+([\w.-]+)/gim)].map(m => m[1].toLowerCase())).size > 1; // a program on another computer is another process
  const cmd = new Map<string, string>(), up = new Map<string, string>(), order: string[] = [], last = new Map<string, string[]>(), notes = new Map<string, Set<string>>(), nameOf = (k: string): string => k.slice(0, k.lastIndexOf(' ')); let lost = false, host = '', grew: [string, string] | null = null; const key = (v: string): string => `${host}|${keyOf(v)}`, read = new Map<string, Parts>(), of = (k: string): Parts => { const t = cmd.get(k)!; let p = read.get(t); if (!p) read.set(t, p = parts(t)); return p; };
  const add = (v: string): string => { const n = key(v), k = `${n} ${order.length}`; order.push(k); cmd.set(k, v); use(n, k); return k; }, use = (n: string, k: string): void => { last.set(n, [...(last.get(n) ?? []).filter(o => o !== k), k]); };
  // Two processes can have the same program: another command or another folder makes it another one. The one with the same command is meant, then the latest one, then one in the same folder.
  const see = (v: string): string => { const n = key(v), p = parts(v), [f, x] = p, all = last.get(n) ?? [], L = all.filter(o => !differ(of(o), p)), k = L.findLast(o => { const [g, y] = of(o); return x ? x === y : !!f && f === g && !y; }) ?? L.find(o => o === all.at(-1)) ?? L.findLast(o => !!f && of(o)[0] === f); grew = null; if (!k) return add(v); grow(k, v); use(n, k); return k; }, grow = (k: string, v: string): void => { const was = cmd.get(k)!; if (v.length > was.length && (parts(v)[1] || !of(k)[1])) { grew = [k, was]; cmd.set(k, v); } };
  const link = (a: string, b: string, on = ''): string => {
    const p = on || see(unquoted(a)), v = unquoted(b); let c = see(v); if (c === p && (grew || v !== cmd.get(p))) { if (grew) cmd.set(...grew as [string, string]); up.set(c = add(v), p); return c; } for (let x: string | undefined = p; x; x = up.get(x)) if (x === c) { if (grew) { cmd.set(...grew as [string, string]); up.set(c = add(v), p); } else lost = true; return c; } // never in a circle
    if (up.has(c) && up.get(c) !== p) { if (grew) cmd.set(...grew as [string, string]); const n = nameOf(c), old = order.find(o => up.get(o) === p && nameOf(o) === n && !differ(of(o), parts(v))); if (old) grow(old, v); c = old ?? add(v); use(n, c); } up.set(c, p); return c;
  };
  let box = new Map<string, string>(), more: string[] = []; const pid = new Map<string, string>(), is = (k: string | undefined, r: RegExp): void => { const id = more.find(l => r.test(field(l)))?.match(FIELDLINE)![2]; if (!k || !id) return; if ((pid.get(k) ?? id) !== id) lost = true; pid.set(k, id); }; // another number is another process, even when all the rest is the same
  const flush = (): void => { host = many ? box.get('=host')?.toLowerCase() ?? '' : ''; const act = box.get('=act') ?? ''; // a file that was written or loaded did not run
    const v = (w: string): string => box.get(`${w}1`) ?? box.get(`${w}0`) ?? '', [self, par, top] = [act && !/process[ _]?(?:creat|start|rollup)/i.test(act) ? '' : v('self'), v('up'), v('top')], under = (k: string, l: string): void => { notes.set(k, (notes.get(k) ?? new Set()).add(l)); };
    if (self && par) { const k = link(par, self, top && link(top, par)); is(k, PID); is(up.get(k), PPID); for (const l of more) { const f = field(l); if ([...notes.get(k) ?? []].some(o => o !== l && field(o) === f)) lost = true; under(k, l); } for (const [w, l, q] of [['self', 'Image', k], ['up', 'Image', up.get(k)]] as const) { const path = box.get(`${w}0`); if (path && /[\\/]/.test(path) && q && !cmd.get(q)!.toLowerCase().includes(path.toLowerCase())) under(q, `${l}: ${path}`); } }
    else if (top && par) { link(top, par); if (more.length) lost = true; } else if (box.size || more.length) lost = true; box = new Map(); more = []; host = '';
  };
  for (const raw of [...(all ? body : shown(body)).split('\n'), '']) {
    if (raw.length > 5000) { lost = true; continue; } const item = (t: string): string => t.replace(/^\s*(?:[-*+>]|\d+[.)])\s+/, '').trim(), pair = (t: string): RegExpMatchArray | null => t.match(FIELDLINE) ?? t.match(ROW);
    // the value of a field is taken as it is written, only signs around the name or around all of it go
    const own = all ? item(raw) : item(raw).replace(/^(\*\*|==)([^*=:]{1,42})(:?)\1/, '$2$3'), known = pair(own)?.[1].trim() ?? '', l = all ? own : FIELD.some(([, , r]) => r.test(known)) ? own.replace(/^([^:=]{1,42}[:=]\s*)(\*\*|==)(.+)\2$/, '$1$3') : item(plain(bare(raw))), f = pair(l), F = f && FIELD.find(([, , r]) => r.test(f[1].trim()));
    const what = f && (/^(?:action ?type|event_simplename)$/i.test(f[1].trim()) ? '=act' : HOSTFIELD.test(f[1].trim()) ? '=host' : ''); if (what) { if (box.has(what)) flush(); box.set(what, unquoted(f![2])); if (!all) continue; }
    if (F) { const k = `${F[0]}${F[1] ? 1 : 0}`; if (box.has(k)) flush(); box.set(k, unquoted(!all && l.startsWith('|') ? f![2].replaceAll('\\|', '|') : f![2])); continue; } if (!l) { flush(); continue; }
    if (all) { const k = f && `=${f[1].trim().toLowerCase()}`; if (!k) return ''; if (box.has(k)) flush(); box.set(k, ''); more.push(l); continue; }
    const P = l.split(ARROW).map(p => unquoted(p.replace(/(?<=[^\s.\\/])\.$/, ''))); if (P.length > 1 && P.every(p => p.length < 400 && new RegExp(`^${NAME}`, 'i').test(p))) { P.slice(1).forEach((p, i) => link(P[i], p)); continue; }
    if (!RUNS.test(l)) continue; const no = (m: RegExpMatchArray): boolean => MAYBE.test(sentences(l.slice(0, m.index)).at(-1)!) || /\?["')\]]?$/.test(sentences(l.slice(m.index!))[0].trim());
    const where = (m: RegExpMatchArray): void => { host = many ? ([...l.slice(0, m.index).matchAll(ONHOST)].at(-1) ?? [...sentences(l.slice(m.index!))[0].matchAll(ONHOST)][0])?.[1].toLowerCase() ?? '' : ''; };
    // the last program of one match can be the first of the next: "a started b, which started c". In "a started b and started c" it was a that started both
    BACK.lastIndex = 0; for (let m; (m = BACK.exec(l)); BACK.lastIndex = m.index + m[0].lastIndexOf(m[2])) if (!no(m)) { where(m); link(m[2], m[1]); }
    LINK.lastIndex = 0; for (let m: RegExpExecArray | null, from = '', child = '', end = -1; (m = LINK.exec(l)); LINK.lastIndex = end) {
      const by = m[1] === child && m.index <= end && /^["'`)]{0,2},? and (?!in turn)/i.test(m[0].slice(m[0].indexOf(m[1]) + m[1].length)) ? from : m[1]; if (!no(m)) { where(m); link(by, m[3]); const more = l.slice(m.index + m[0].length).match(AND); if (more) link(by, more[1]); } from = by; child = m[3]; end = m.index + m[0].lastIndexOf(m[3]);
    } host = '';
  }
  flush(); if (!up.size || (all && (lost || order.length > 1000))) return ''; const L: string[] = [], kids = new Map<string, string[]>(); for (const c of order) if (up.has(c)) kids.set(up.get(c)!, [...kids.get(up.get(c)!) ?? [], c]);
  const go = (k: string, d: number): void => { if (!all && L.length >= 40) return; const t = cmd.get(k)!, pad = '    '.repeat(d); L.push(`${pad}- ${t.includes('`') ? t : `\`${t}\``}`); if (all) for (const n of notes.get(k) ?? []) L.push(`${pad}  ${n}`); for (const c of kids.get(k) ?? []) go(c, d + 1); };
  for (const k of order) if (!up.has(k) && kids.has(k)) go(k, 0); const out = L.join('\n'); if (!all) return out;
  const low = out.toLowerCase(); return note.split('\n').every(r => { const l = r.replace(/^\s*(?:[-*+>]|\d+[.)])\s+/, ''), v = l.trim().match(FIELDLINE)?.[2] ?? l.trim().match(/^\|[^|]*\|\s*(\S.*?)\s*\|$/)?.[1]; return !v || low.includes(unquoted(v).toLowerCase()); }) ? out : ''; // the last look: every value is in it
}
