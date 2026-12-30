/** Recognises indicators and makes them safe to show. */
import { BARE_DOMAIN_TLDS, assetRule, hostOf as vendorHost, ipv6, stripProseTail, unmatchableAssetRules } from '../vendor/responder/soc/ioc.ts';
import { refangSelection } from '../vendor/responder/soc/toolbox.ts';

export const refang = (s: string): string => s.trim().replace(/\[\.\]|\(\.\)|\{\.\}|\[dot\]|\(dot\)/gi, '.').replace(/hxxp(?=s?[:[])/gi, 'http').replace(/\[:\/?\/?\]/g, m => m.slice(1, -1)).replace(/\[@\]|\[at\]|\(at\)/gi, '@').replace(/[,;]$/, '');
export const defang = (s: string): string => /^[a-f0-9]{32,64}$/i.test(s) ? s : s.replace(/\[\.\]/g, '.').replace(/http(?=s?:\/\/)/gi, 'hxxp').replace(/^((?:\w+:\/\/)?[^/]+)/, m => m.replace(/\./g, '[.]'));
/** Every address inside a longer text, made safe. Used for text that is shown or saved next to an email. */
export const defangAll = (t: string): string => t.replace(/\bhttps?:\/\/[^\s<>"')\]]+/gi, u => defang(u)).replace(/\b(?:\d{1,3}\.){3}\d{1,3}\b/g, ip => ip.replace(/\./g, '[.]'));

/** The end of a file name. No website ends in one of these, so powershell.exe is a file and not a domain. */
const FILE = /\.(?:exe|dll|sys|docx?|docm|xlsx?|xlsm|pptx?|pdf|rtf|txt|log|csv|json|xml|ya?ml|html?|php|aspx?|jsp|jsx?|ts|vbs|ps1|bat|cmd|msi|iso|img|lnk|jar|jpe?g|png|gif|svg|dmg|pkg|eml|msg|tmp|dat|bin|cfg|conf|ini|reg|rar|gz|tar|bak|plist)$/i;
export type Kind = '' | 'IP address' | 'IPv6 address' | 'Domain' | 'URL' | 'Email address' | 'MD5 hash' | 'SHA-1 hash' | 'SHA-256 hash';
export function typeOf(v: string): Kind {
  if (/^https?:\/\/\S+$/i.test(v)) return 'URL';
  if (/^(\d{1,3}\.){3}\d{1,3}$/.test(v) && v.split('.').every(n => +n < 256)) return 'IP address';
  if (v.includes(':') && /^[0-9a-f:]+(?:\.\d+){0,3}$/i.test(v) && !/:::/.test(v) && v.split(':').length <= 8 && (v.includes('::') || v.split(':').length === 8)) return 'IPv6 address';
  if (/^[a-f0-9]+$/i.test(v)) { if (v.length === 32) return 'MD5 hash'; if (v.length === 40) return 'SHA-1 hash'; if (v.length === 64) return 'SHA-256 hash'; }
  if (/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(v)) return 'Email address';
  if (/^([a-z0-9_-]+\.)+(?:[a-z]{2,}|xn--[a-z0-9-]{2,})$/i.test(v) && !FILE.test(v)) return 'Domain';
  return '';
}
export const isHash = (k: Kind): boolean => k.endsWith('hash');
export const hostOf = (v: string): string => { if (/^https?:/i.test(v)) try { return new URL(v).hostname.replace(/^\[|\]$|\.$/g, '').toLowerCase(); } catch { /* read by hand below */ } return byHand(v); };
const byHand = (v: string): string => v.replace(/^[a-z]+:\/\//i, '').split(/[/?#]/)[0].split('@').pop()!.replace(/:\d+$/, '').toLowerCase();
/** One line of Our own addresses as a rule the check understands: 203.0.113.* and 203.0.* become ranges, a web address becomes its host. */
export function rule(line: string): string {
  const t = line.trim().toLowerCase().replace(/^https?:\/\/([^/]*).*$/, '$1').replace(/^\*?\./, '').replace(/^\[(.*)\]$/, '$1'), star = t.match(/^((?:\d{1,3}\.){1,3})(?:\*\.?|x\.?)+$/);
  if (star) { const p = star[1].split('.').filter(Boolean); return `${[...p, 0, 0, 0].slice(0, 4).join('.')}/${p.length * 8}`; }
  return /^[^\d:/]*[a-z][^:/]*\/+$/.test(t) ? t.replace(/\/+$/, '') : t;
}
/** An IPv6 range (2001:db8::/32) or a span of IPv4 addresses (203.0.113.1-203.0.113.50). */
function inRange(v: string, r: string): boolean {
  const h = vendorHost(v), v6 = r.match(/^([0-9a-f:.]+)\/(\d{1,3})$/), span = r.match(/^([\d.]+)\s*-\s*([\d.]+)$/), n = (ip: string): number => ip.split('.').reduce((a, x) => a * 256 + +x, 0);
  if (span) return typeOf(h) === 'IP address' && [span[1], span[2]].every(x => typeOf(x) === 'IP address') && n(h) >= n(span[1]) && n(h) <= n(span[2]);
  const a = v6 && ipv6(v6[1]), b = a && ipv6(h), bits = v6 ? +v6[2] : 0; if (!a || !b || bits > 128) return false;
  return a.every((g, i) => { const k = Math.min(16, Math.max(0, bits - i * 16)); return g >> (16 - k) === b[i] >> (16 - k); });
}
/** Lines that match nothing, so the settings can say so. */
export const badRules = (own: string[]): string[] => own.filter(l => { const r = rule(l), span = r.match(/^([\d.]+)\s*-\s*([\d.]+)$/); return !!r && !r.startsWith('#') && unmatchableAssetRules([r]).length > 0 && !(span ? inRange(span[1], r) : inRange(r.split('/')[0], r)); });
/** 'company' or 'internal' when an indicator is our own and must never be sent to anyone. own: domains, addresses or ranges. */
export function ownedBy(v: string, own: string[]): '' | 'company' | 'internal' {
  const rules = own.map(rule).filter(Boolean), hit = assetRule(v, rules); if (!hit && rules.some(r => inRange(v, r))) return 'company'; if (hit) return hit.builtIn ? 'internal' : 'company';
  return /^100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.\d+\.\d+$|^localhost$|\.(localhost|local|lan|internal|corp|home|intranet|localdomain|arpa)$/.test(hostOf(v)) || (/^https?:/i.test(v) && /^[a-z][a-z0-9-]*$/.test(hostOf(v))) ? 'internal' : ''; // a host with no dot only exists inside a network
}
/** A phishing link often carries the reader's own address, or leads on to one of our own sites. Such a link is never sent whole, only its host is checked. */
export function carriesOwn(url: string, own: string[]): boolean {
  let t = url.toLowerCase(); for (let i = 0; i < 10; i++) { const d = t.replace(/\+/g, ' ').replace(/(%[0-9a-f]{2})+/gi, m => { try { return decodeURIComponent(m).toLowerCase(); } catch { return m; } }); if (d === t) break; t = d; } // one stray % must not stop the rest being read
  const hex = (url.match(/(?:[0-9a-f]{2}){8,}/gi) ?? []).map(h => h.replace(/../g, x => String.fromCharCode(parseInt(x, 16))).toLowerCase());
  const parts = [t, ...hex, ...(url.match(/[A-Za-z0-9+/_-]{12,}={0,2}/g) ?? []).flatMap(b => [b, ...b.split('/')]).map(b => { try { return atob(b.replace(/-/g, '+').replace(/_/g, '/')).toLowerCase(); } catch { return ''; } })];
  return parts.some(p => (p.match(/(?<![\w.+-])[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g) ?? []).some(m => ownedBy(m, own) === 'company') || p.split(/(?=https?:\/\/)/).some(u => /^https?:\/\//.test(u) && ownedBy(u.split(/[\s"'<>&]/)[0], own) === 'company'));
}
export const phrase = (k: Kind): string => /^(IP|SHA|MD5)/.test(k) ? k : k.toLowerCase().replace('url', 'URL');

/* ── making the text of a note safe, where someone asks for it ── */
/** What a name is written with, in any script. The invisible signs in it count too, because a browser skips them. */
const L = '\\p{L}\\p{M}\\p{N}\\p{Cf}_\\-', LAST = '(?![\\p{L}\\p{N}]|_[\\p{L}\\p{N}])', re = (r: string, flags = 'giu'): RegExp => new RegExp(r, flags);
/** The first is any name with a dot in it. The second is not one that is a part of a path: /home/ann/list.com is a file. */
const NAMED = `(?:[${L}]+\\.)+(?:xn--[a-z0-9-]+|[\\p{L}\\p{M}]{2,})${LAST}`, ANY = re(`(?<![${L}]|[${L}]\\.)${NAMED}`), NAME = re(`(?<![${L}]|[${L}]\\.|[\\w.~%*}$]\\/)${NAMED}`);
/** An address after a slash is a version (Firefox/115.0.2.1), unless a website or another address is in front of it, the way Java writes them. */
const IPV4 = re(`(?:(?<![\\p{L}\\p{N}]|[\\p{L}\\p{N}][._]|[\\p{L}\\p{N}.~%-]\\/)|(?<=\\.\\]?(?:[a-z]{2,24}|\\d{1,3})\\/))(?:\\d{1,3}\\.){3}\\d{1,3}(?!\\.?\\d|\\p{L}|_[\\p{L}\\p{N}])`);
const MAIL = re(`(?<![${L}.+%])[${L}.+%]+(?:@(?:(?:\\d{1,3}\\.){3}\\d{1,3}(?!\\.?[\\p{L}\\p{N}])|(?:[${L}]+\\.)+(?=[\\p{N}-]*\\p{L})[${L}]+))+`), VERSION = /@v?\d+\.\d+\.\d+-[^@]*$/;
const SCHEME = '(?:(?<![a-z0-9+-])(?!hxxps?:)[a-z][a-z0-9+.-]{1,30}|https?)', LINK = re(`${SCHEME}:\\/\\/[^\\s"'<>(){}\`\\\\|]+`), STARTS = re(`(${SCHEME}):(?=\\/\\/)`);
/** Addresses without // that start a program or a script. Any other word before a colon is only a label, as in Result:Blocked. */
const RISKY = /(?<![\w.+-])((?:java|vb|live)script|search-ms|mhtml|view-source|ms-(?!(?:ds|mcs|exch|pki|request|client)\b)[a-z-]+|data(?=:[\w-]+\/[\w.+-]+[;,])|file(?=:[\\/])|search(?=:(?:query|displayname))|shell(?=::|:(?:startup|appsfolder|common|sendto))|ldaps?(?=:\/)):(?=\S)/gi;
/** A shared folder at the start of a word: \\server\share. Opening one hands over the password hash of who clicks. */
const SHARE = re(`^\\\\\\\\(?=[${L}.]{2,}(?:[\\\\/\\s@$,;:.)]|$))`, 'u');
/** Endings that make a name in a sentence a website. Left out are the ones that files, code, log fields and names of people have more often, such as run.sh, a.zip, user.name and wei.li. */
const ENDS = new Set([...BARE_DOMAIN_TLDS, ...`ac ad ae af ag ai al am ao app ar art asia at au autos az ba bb bd be beauty bet bf bg bh bi bid blog boats bond br bt buzz bw by bz ca casa casino cd center cf cfd cg ch chat ci ck cl click cloud cm codes cool cr cricket cu cv cx cy cyou cz day deals delivery dev digital dj dk dm download dz ec edu ee eg es et eu eus events expert express faith fi finance fit fj fm fo fun fyi ga games gd gdn ge gf gg gh gi gl global gm gn gov gp gq gr gs gt guru gy hair hk hm hn homes hr ht hu icu ie il im in ink int ir is it je jo jobs jp ke kg kh ki kim km kr kw ky kz la land lat lb lc lifestyle life link lk loan lol lr ls lt ltd lu lv ly mc me media men mg mil ml mm mn mobi mom monster mr ms mt mu museum mv mw mx my mz na nc ne news nf ng ni nl no np nr nu nz om one ooo page pages party pe pf pg ph pics pink pk pl plus pm pn press pro promo pt qa quest racing re red ren rent rest rip ro rocks rw sa sb sbs sc science sd se services sg shop si sk skin sl sm sn social solutions space sr st store stream studio support surf sv sx tc td team tech tel tg th tips tj tl tm tn to today tokyo tools tr trade travel tt tv tw tz ua ug uno us uy uz va vc vg vi vip vn wales webcam website wf wiki win wine work world wtf yachts yt za zm zw рф рус бел укр срб мкд қаз бг ελ ею онлайн сайт дети москва орг ком 中国 中國 香港 台湾 台灣 公司 网络 网址 网站 在线 中文网 商城 商店 新加坡 한국 닷컴 みんな コム भारत ไทย مصر السعودية امارات ایران عمان قطر שראל ישראל`.split(' ')]);
/** With a capital first an ending is mostly the first word of the next sentence (blocked.In the), so only these count. */
const CAPITAL = new Set('com net org ru cn uk co de xyz biz io'.split(' ')), CODE = /^(?:(?:System|Microsoft|ASP|ADO|VB)\.(?:Net|NET|IO)|(?:console|log|logger|logging)\.info|(?:e?mail|message)\.(?:to|cc))$/;
const site = (w: string, next: string): boolean => {
  const end = w.slice(w.lastIndexOf('.') + 1), low = end.toLowerCase(); if (CODE.test(w) || (low === 'app' && (/^[A-Z][^.]*\.app$/.test(w) || next.startsWith('/Contents')))) return false; // Slack.app is a program on a Mac
  return /^xn--/.test(low) || (ENDS.has(low) && (!/^[A-Z][a-z]+$/.test(end) || CAPITAL.has(low))) || /\.(?:com?|gov?|ac|or|edu|my|web|sch)\.[a-z]{2}$|\.(?:org|net)\.(?!id$)[a-z]{2}$/i.test(w) || (/^(?:sh|rs|so|ps|py)$/.test(low) && /^\/[^/]/.test(next)); // co.id, com.ng, evil.sh/x
};
/** Everything a chat or mail program would make a link of: also names without http in front. Names of files and of code stay as they are. */
export const defangNames = (t: string, sure: (w: string, at: number, all: string) => boolean = w => !/[a-z][A-Z]|[A-Z][a-z]/.test(w.slice(w.lastIndexOf('.'))), dot = '[.]'): string => t.replace(NAME, (w: string, at: number, all: string) => /^_*www\d?\./i.test(w) || (!FILE.test(w) && sure(w, at, all)) ? w.replaceAll('.', dot) : w);
/** A link to another note would break if its name were changed. [["a","b"]] is no link but a list in a log. */
const NOTES = /(!?\[\[(?!["'])[^[\]\n]*\]\])/, besideLinks = (t: string, f: (s: string) => string): string => t.split(NOTES).map((s, i) => i % 2 ? s : f(s)).join('');
/** A pattern of a query, by the signs only a pattern has. There [.] means a dot and must stay, so what is made safe in one is written [dot]. before: the text in front of it. */
const PATTERN = /\.[*+](?=[^*\s])|\\(?:[dwsb](?![\p{L}])|\.)|https\?|\(\?[:=!<]|(?<![[\w])\^\S|\$(?=["'/)|]|$)|\[\^?(?:a-z|0-9|a-f)|(?<!\w)@["']|\bregex\(|^(?:[^\s/]*[=(!~,:"'])?\/(?:[^/\\]|\\.)+\/[dgimsuF]{0,4}["'),;|]*$/iu;
const pattern = (w: string, before: string): boolean => !/\w:\/\/|\[:|\[at\]|hxxp|^\[\\\\\]/i.test(w) && !SHARE.test(w) && (PATTERN.test(w) || /\b(?:regex|rlike)\s+$/i.test(before));
/** Each word with a sign of an address in it, with what is in front of it. */
const eachWord = (t: string, f: (w: string, before: string) => string): string => t.replace(/\S+/g, (w: string, at: number) => /[.:\\\][()]/.test(w) ? f(w, t.slice(Math.max(0, at - 80), at)) : w);
/** http becomes hxxp in the case it is written in, so it can be given back. */
const cross = (s: string): string => s.replace(/t/g, 'x').replace(/T/g, 'X');
function safeWord(w: string, before: string, all: boolean): string {
  const dot = pattern(w, before) ? '[dot]' : '[.]', dots = (s: string): string => s.replace(/(?<![[(])\.(?![\])])/g, dot), byte = (ip: string): boolean => ip.split('.').every(n => +n < 256);
  const t = w.replace(SHARE, '[\\\\]').replace(LINK, u => { const core = stripProseTail(u); return dots(core.replace(STARTS, (_, s: string) => /^https?$/i.test(s) ? `${cross(s)}:` : `${s}[:]`)).replace(/@/g, '[at]') + u.slice(core.length); })
    .replace(MAIL, m => FILE.test(m) || VERSION.test(m) ? m : dots(m).replace(/@/g, '[at]')).replace(IPV4, (ip: string, at: number, s: string) => byte(ip) && !FILE.test(s.slice(at, at + 80).match(/^[\w.-]+/)![0]) ? dots(ip) : ip);
  return defangNames(t, (n, at, s) => (all && !/[\w:]\\$/.test(s.slice(Math.max(0, at - 2), at))) || site(n, s.slice(at + n.length, at + n.length + 12)), dot).replace(RISKY, '$1[:]');
}
/** Addresses, links, emails and domains, made safe. In a sentence a name with a dot in it only counts when it ends like a website: john.smith and run.sh stay. A name that is all there is always counts, unless it is a file or a part of a path. */
export const defangIn = (t: string): string => { const all = !/\s/.test(t.trim()); return besideLinks(t, s => eachWord(s, (w, before) => safeWord(w, before, all))); };
/** What is in a text that was made safe and still looks like a website, or is an address in the name of a note, so nobody is told that all of it is safe. */
export const leftIn = (t: string): string[] => [...new Set([...(t.match(ANY) ?? []).filter(w => !FILE.test(w)), ...t.split(NOTES).flatMap((s, i) => i % 2 ? s.match(IPV4) ?? [] : [])])];
const DOT = '(?:[[(]\\.[\\])]|[[(]dot[\\])])', MARKED = /[[(](?:\.|:|at|@|:\/\/|dot|\\\\)[\])]|hxxps?:/i, WORDED = re(`(?<=[${L}])\\[dot\\]`), DEFANGED = re(`hxxps?(?::|\\[:)|[${L}]${DOT}|[\\w+.-]\\[:(?:\\/\\/)?\\]\\S|(?:[[(]at[\\])]|\\[@\\])(?=[${L}]+(?:\\.|${DOT}))|^\\[\\\\\\\\\\]`, 'iu');
/** The real values again. Text that has nothing made safe in it stays exactly as it is, and so do the patterns in a query. */
export const refangIn = (t: string): string => !MARKED.test(t) ? t : besideLinks(t, s => eachWord(s, (w, before) => {
  const p = pattern(w, before), x = w.replace(WORDED, '.'); return p ? x : DEFANGED.test(w) ? refangSelection(x.replace(/hxxp(?=s?(?::|\[:))/gi, h => h === 'hXXp' ? 'http' : h.replace(/x/g, 't').replace(/X/g, 'T'))) : w;
}));
/** What a right click is about: what is selected, made longer to whole words when it is only a part of one. null: a place in a link to a note, or nothing. */
export function wordAt(line: string, from: number, to: number): [from: number, to: number] | null {
  let a = from, b = to; if (!/\s/.test(line.slice(from, to))) { while (a > 0 && !/[\s|]/.test(line[a - 1])) a--; while (b < line.length && !/[\s|]/.test(line[b])) b++; }
  for (const m of line.matchAll(/!?\[[^[\]\n]*\]\((?:[^()\s]|\([^()\s]*\))*(?:\s+"[^"\n]*")?\)/g)) { const x = m.index, y = x + m[0].length; if (from < y && (to > x || from === to && from >= x)) { a = Math.min(a, x); b = Math.max(b, y); } } // of [click here](http://...) only the words can be seen
  for (const m of line.matchAll(re(NOTES.source, 'g'))) { const x = m.index, y = x + m[0].length; if ((from > x && from < y) || (to > x && to < y)) return null; if (a > x && a < y) a = x; if (b > x && b < y) b = y; } return a < b ? [a, b] : null;
}
