/** What can be read out of the words of an event or a command. It is shown next to them and never written into the note by itself, and it is not a verdict. */
import { decodeBase64 } from '../vendor/responder/soc/toolbox.ts';
import { visibleName } from '../vendor/responder/soc/ioc.ts';
import type { Range, Sort } from './timeline.ts';

/** Each kind with the words that name it. What stands first in the sentence counts, because that is what it is about; what is between brackets is only said on the side. */
const EVENT: [Sort, RegExp][] = [
  ['done', /\b(?:isolat(?:e|es|ed|ion)|contain(?:s|ed|ment)|quarantin(?:e|es|ed)|revok(?:e|es|ed)|terminate sessions|(?:password|credentials?|mfa|sessions?|tokens?|secret|key|account|user|role|grant|policy|rule) (?:(?:was|were|is|are|has been) )?(?:reset|changed|revoked|cleared|disabled|deleted|removed|locked|rotated)|resets? (?:the |their |his |her )?(?:password|mfa)|disabl(?:es|ed) the (?:account|user|key)|block(?:s|ed)? (?:the )?(?:sender|domain|address|ip|url|hash) (?:at|on|in)|re-?imag(?:es|ed)|escalat(?:es|ed|ion)|remediat\w*|taken down|takedown|acknowledged|(?:soc|analyst)\b[^.,]{0,25}\b(?:opens|opened|closes|closed|asks|asked|messages|messaged)|asked \w+ on teams|(?:ticket|case|rq\d+)\b[^.,]{0,25}\b(?:created|opened|closed|escalated|acknowledged)|sends? (?:the |a )?teams message|(?:den(?:y|ies|ied)|refus(?:es|ed)|reject(?:s|ed)|block(?:s|ed)) the (?:requests?|connection|traffic|file|download|sign-in|process))\b/i],
  ['alert', /\b(?:(?:the |an? |first |second |last |same )?alerts?|alerted|detections?|detects?|detected|rule (?:fires|fired|matches|matched)|fires|fired|flags|flagged|triggers|raises|raised|(?:the |same )?rule|verdict|reported)\b/i],
  ['email', /\b(?:e-?mails?|e-?mailed|inbox|mailbox|gmail|phish(?:ing)?|sender|recipients?|bounce|message (?:from|to|is|was|arrives|delivered)|subject line|spam)\b/i],
  ['file', /\b(?:downloads?|downloaded|downloading|(?:writes?|wrote|written|drops|dropped|saves|saved|copies|copied|renames|renamed|uploads|uploaded|modif(?:y|ies|ied)|extracts?|extracted|unzip(?:s|ped)?|creates|deletes|edits)\b[^.]{0,40}?(?:\bfiles?\b|\barchive\b|\bfolder\b|\bshortcut\b|\.[a-z0-9]{2,4}\b)|(?:files?|archive|shortcut|\S+\.[a-z0-9]{2,4})\b[^.]{0,20}? (?:is |was |are |were )?(?:written|created|saved|dropped|copied|deleted|uploaded|renamed|replaced|accessed|found))\b/i],
  ['user', /\b(?:sign(?:s|ed|ing)?[- ]?ins?|log(?:s|ged|ging)? (?:in|on|off|out)|logins?|logons?|rdp|authenticat\w*|mfa|push|okta|password|assum(?:es|ed)|types|typed|pastes|pasted|prompts?|asks(?! for)|asked(?! for)|says|approves|approved|answers|the user|session (?:starts|opens|begins))\b/i],
  ['web', /\b(?:connect(?:s|ed|ion|ions)?|dns|looks? up|resolv(?:e|es|ed)|https?|tcp|udp|urls?|websites?|site|visits?|visited|browse[sd]?|pages?|requests?|requested|asks? for|traffic|beacon\w*|domains?|port \d+|api calls?|redirect\w*|burst|bulk|clicks?|clicked|get|post|curl|zscaler|akamai|crawl\w*|calls)\b|\bh(?:tt|xx)ps?:/i],
  ['run', /\b(?:runs?|ran|running|execut(?:e|es|ed|ion)|launch(?:es|ed)?|spawn(?:s|ed)?|scripts?|commands?|install(?:s|ed|er)?|process(?:es)?|powershell|macro|scheduled task|cron|payload|invokes?|invoked|build|deploy\w*)\b|\b(?:starts?|started|opens?|opened) \S*\.\w{2,4}\b/i],
  ['host', /\b(?:boots?|booted|reboot\w*|restarts?|restarted|shut ?down)\b/i],
];
/** Words that only name a thing. They count when nothing says what was done with it. */
const THING: [Sort, RegExp][] = [['run', /\.(?:exe|ps1|bat|cmd|vbs|sh|py|js|msi|dll)\b|\bagent\b/i], ['host', /\b(?:host|server|laptop|workstation|device|machine|vm|instance|services?|sensor)\b/i]];
/** A tool that says something about it, or an alert or ticket that comes in. This counts wherever it stands. */
const RAISED = /^\W*(?:(?:the|an?|first|second|last|same|another) )?(?:akamai|falcon|crowdstrike|defender|zscaler|wiz|seraphic|mint|okta|sentinel|microsoft|fortigate|splunk|umbrella|edr|dlp)\b[^.]{0,40}\b(?:raises?|raised|flags?|flagged|detects?|detected|blocks?|blocked|fires|fired|alerts?|marks|marked|creates?|created|ticket|matches|matched|stops|stopped|updates the verdict)\b|\balerts? (?:text |event )?(?:is |was )?(?:raised|created|fires|fired|time|comes in|arrives|closes|ends)\b|\b(?:raises|raised|fires|fired|triggers|triggered) (?:the |an? |this |another )?(?:\S+ ){0,4}?(?:alerts?|rule|detection|ticket|incident)\b|\brule (?:fires|fired|matches|matched)\b/i;
export function guess(t: string): Sort | undefined {
  const s = t.slice(0, 400).replace(/\([^()]*\)/g, x => ' '.repeat(x.length)).replace(/`(?:\\.|[^`])*`/g, x => /\s/.test(x) ? ' run '.padEnd(x.length) : x); if (RAISED.test(s)) return 'alert'; let best: Sort | undefined, at = Infinity;
  for (const [k, r] of EVENT) { const i = s.search(r); if (i >= 0 && i < at) { at = i; best = k; } } return best ?? THING.find(([, r]) => r.test(s))?.[0];
}

/* ── programs ── */
export type App = 'shell' | 'script' | 'browser' | 'office' | 'mail' | 'system' | 'tool' | 'remote' | 'dev';
/** What a program is, in words an analyst would use for it. */
const APPS: [App, string, RegExp][] = [
  ['shell', 'Command line', /^(?:cmd|powershell|powershell_ise|pwsh|bash|sh|zsh|dash|fish|wsl|terminal|windowsterminal|wt|command prompt|windows powershell)$/], ['script', 'Script runner', /^(?:wscript|cscript|mshta|osascript|python[\d.]*w?|node|perl|ruby|java|javaw|php|deno|bun)$/],
  ['browser', 'Browser', /^(?:chrome|msedge|firefox|safari|brave|opera|iexplore|edge|internet explorer|google chrome|microsoft edge|google chrome helper(?: \(.*)?)$/], ['office', 'Office app', /^(?:winword|excel|powerpnt|onenote|acrord32|acrobat|visio|mspub|msaccess|word|powerpoint|microsoft (?:word|excel|powerpoint))$/], ['mail', 'Mail app', /^(?:outlook|olk|thunderbird|microsoft outlook|mail)$/],
  ['remote', 'Remote access', /^(?:psexec(?:64|svc)?|paexec|winrs|wsmprovhost|mstsc|rdpclip|ssh|sshd|scp|sftp|putty|plink|anydesk|teamviewer|screenconnect(?:\S*| client(?: service)?)|vncviewer|winvnc|screensharingagent|splashtop(?:\S*| (?:streamer|business|remote|sos))|rustdesk|ngrok)$/],
  ['tool', 'Windows tool, often misused', /^(?:rundll32|regsvr32|certutil|bitsadmin|msiexec|installutil|regasm|regsvcs|cmstp|forfiles|wmic|schtasks|at|reg|sc|net|net1|nltest|vssadmin|wevtutil|bcdedit|fodhelper|msbuild)$/], ['tool', 'Looks around the computer', /^(?:whoami|systeminfo|ipconfig|ifconfig|tasklist|quser|qwinsta|netstat|arp|nslookup|hostname|route|ps|id|uname|dsquery|adfind)$/], ['tool', 'Transfers files', /^(?:curl|wget|rclone|ftp|winscp|robocopy)$/], ['tool', 'Archive tool', /^(?:7z|7za|7zg|winrar|rar|unrar|tar|zip|unzip|gzip)$/],
  ['dev', 'Developer tool', /^(?:git|code|code helper(?: \(.*)?|code - insiders|cursor|claude|devenv|idea64|pycharm64|npm|npx|yarn|pnpm|pip3?|docker|kubectl|terraform|gcc|clang|cl|make|cargo|go)$/],
  ['system', 'Windows desktop', /^(?:(?:windows |file )?explorer)$/], ['system', 'Part of Windows', /^(?:svchost|services|wininit|winlogon|userinit|lsass|taskhostw|taskeng|csrss|smss|spoolsv|dllhost|wmiprvse|conhost|sihost|splwow64|runtimebroker|system|searchindexer|werfault)$/], ['system', 'Part of the system', /^(?:launchd|systemd|init|supervisord|cron|crond|kernel_task|sudo|login)$/],
];
const bare = (name: string): string => name.toLowerCase().replace(/^.*[\\/]/, '').replace(/\.(?:exe|com|app)$/, '');
export function appOf(name: string): { app: App; role: string } | undefined { const n = bare(name), x = APPS.find(([, , r]) => r.test(n)); return x && { app: x[0], role: x[1] }; }
/** What somebody can say a line of a process tree is, with the word that is written in front of it. Next to programs there is what a program works with. Other words that are used for the same count too. */
export type Node = App | 'thing' | 'net' | 'reg' | 'service' | 'task' | 'person' | 'machine';
export const NODES: [Node, string, RegExp?][] = [
  ['shell', 'Command line', /^(?:shell|terminal|console)$/i], ['script', 'Script', /^script runner$/i], ['browser', 'Browser', /^web browser$/i], ['office', 'Office app', /^office$/i], ['mail', 'Mail app', /^(?:e-?mail app|mail client)$/i], ['system', 'System', /^(?:part of windows|windows)$/i], ['tool', 'Tool', /^windows tool$/i], ['remote', 'Remote access', /^remote (?:tool|session)$/i], ['dev', 'Developer tool', /^dev tool$/i],
  ['thing', 'File', /^(?:folder|dll|module)$/i], ['net', 'Network', /^(?:connection|network connection|ip|ip address|domain|url|dns)$/i], ['reg', 'Registry key', /^registry$/i], ['service', 'Service'], ['task', 'Scheduled task', /^(?:task|cron job)$/i], ['person', 'User', /^(?:account|user account)$/i], ['machine', 'Computer', /^(?:host|server|laptop|device|workstation|endpoint)$/i],
];
export const nodeOf = (word: string): Node | undefined => { const w = word.trim(); return NODES.find(([, n, r]) => n.toLowerCase() === w.toLowerCase() || r?.test(w))?.[0]; };
export const isApp = (n: Node): n is App => APPS.some(([a]) => a === n);
/** Names of programs that are words too. "Mail" is one, "Mail arrived at the gateway" is not. */
const WORD = /^(?:mail|system|at|code|services|make|go|cursor|terminal|login|init|id|route|node|word|edge|opera|brave|dash|fish|java|ruby|perl|arp|cargo|net|zip|rar|sc|cl|ps|sh|reg|hostname)$/i;
/** What follows a program when the line is a command: an option, or a word that program knows. */
const OPTION = /^\s+(?:--?|\/)[a-z?]/i, OWN: [RegExp, RegExp][] = [[/^net1?$/i, /^ (?:user|use|localgroup|group|view|start|stop|accounts|share|session)\b/i], [/^sc$/i, /^ (?:create|config|query|start|stop|delete|qc)\b/i], [/^reg$/i, /^ (?:add|query|delete|save|export|import)\b/i], [/^(?:powershell|pwsh)$/i, /^ (?:["'&$]|iex\b|(?:invoke|get|new|add|remove)-[a-z]|start-(?:process|job|bits))/i]];
/** A program that is written without .exe, at the start of a line: how long its name is, and whether what stands behind it are options and not a sentence. */
export function named(t: string): { n: number; command: boolean } | null {
  const m = t.match(/^[a-z][\w.+-]*(?: [a-z][\w+-]*){0,2}/i)?.[0].split(' '); for (let k = m?.length ?? 0; k > 0; k--) {
    const w = m!.slice(0, k).join(' '), rest = t.slice(w.length); if (!appOf(w) || !/^(?:$|[\s,;)])/.test(rest)) continue; const command = !rest.trim() || OPTION.test(rest) || OWN.some(([p, r]) => p.test(w) && r.test(rest)); return command || !WORD.test(w) ? { n: w.length, command } : null;
  } return null;
}
/** The program in a command: where its name is, without the folder in front of it. bare: a name of several words such as Google Chrome is one too. */
export function program(t: string, bare = true): Range | null {
  let m = t.match(/^("?)((?:(?:[a-z]:)?[\\/.~%$](?:(?!\s[-/]\w)[^"])*?|[^\s"]*)[\\/])??([^\\/\s"]+\.(?:exe|com|dll|ps1|sh|bat|cmd|vbs|js|hta|scr|app|py|msi))(?=["\s,;)]|$)/i), k = m || !bare ? null : named(t); if (k) return [0, k.n]; m ??= t.match(/^("?)((?:[^\s"]*[\\/])?)([^\\/\s"]+)/); if (!m) return null; const at = m[1].length + (m[2]?.length ?? 0); return [at, at + m[3].length];
}
/** What an analyst would look at twice in a command. */
export function hints(cmd: string, name: string, parent: App | undefined, app: App | undefined = appOf(name)?.app): string[] {
  const out: string[] = [], say = (yes: boolean, t: string): void => { if (yes) out.push(t); };
  say(/\b(?:powershell|pwsh)(?:\.exe)?["']?(?=\s)(?:(?!\s[-/](?:f|file|c|command)\s|\.ps1\b)[^])*?\s[-/\u2013\u2014]e(?:c|n(?:c(?:o(?:d[a-z]*)?)?)?)?(?:\s+|:)\S/i.test(cmd.slice(0, 2000)), 'Encoded command'); say((parent === 'office' || parent === 'mail') && (app === 'shell' || app === 'script' || app === 'tool'), parent === 'mail' ? 'Started by a mail app' : 'Started by an Office app');
  say(/downloadstring|downloadfile|invoke-webrequest|\biwr\b|start-bitstransfer|-urlcache|bitsadmin.*\/transfer/i.test(cmd) || /\b(?:curl|wget|mshta|certutil|powershell|pwsh|msiexec|regsvr32)\b.*\bh(?:tt|xx)ps?(?::|\[:)/i.test(cmd), 'Downloads something'); say(/\s[-/]w(?:in(?:dowstyle)?)?\s+hidden/i.test(cmd), 'Hidden window');
  say(/minidump|sekurlsa|procdump.*lsass|lsass.*\.dmp/i.test(cmd), 'Reads passwords from memory'); say(/vssadmin.*delete|wmic.*shadowcopy.*delete|bcdedit.*recoveryenabled/i.test(cmd), 'Deletes backups'); say(/\bschtasks\b.*\/create|\breg\b.*\badd\b.*\\run\b/i.test(cmd), 'Starts again by itself'); say(/^(?:"[^"]*|[^"\s]*)(?:\\temp\\|\\appdata\\|\\downloads\\|\\users\\public\\|^\/tmp\/|\/downloads\/)[^"]*$/i.test(cmd.slice(0, cmd.toLowerCase().indexOf(name.toLowerCase()) + name.length)), 'Runs from a user folder'); return out;
}
/** What an encoded PowerShell command says. It is hostile, so what cannot be seen in it is written out. */
export function decoded(cmd: string): string {
  if (cmd.length > 100_000) return ''; const m = cmd.match(/\s[-/\u2013\u2014]e(?:c|n(?:c(?:o(?:d[a-z]*)?)?)?)?(?:\s+|:)["']?([A-Za-z0-9+/=]{16,})/i) ?? cmd.match(/frombase64string\(\s*["']([A-Za-z0-9+/=]{16,})["']/i); if (!m) return '';
  const t = decodeBase64(m[1]).map(d => d.text).find(t => /[a-z]{3}/i.test(t) && (t.match(/[\p{Script=Latin}\p{N}\s\p{P}\p{S}]/gu) ?? []).length > t.length * .9); return t ? visibleName(t.replace(/\uFFFD+$/, '').trim().replace(/\s*[\r\n]\s*/g, ' ⏎ ').replace(/\s+/g, ' ')) : '';
}

/* ── who and what a timeline is about ── */
export interface Fact { kind: 'user' | 'host' | 'ip' | 'domain' | 'hash' | 'file'; value: string; n: number }
const DOT = '(?:\\.|\\[\\.\\])', FACTS: [Fact['kind'], RegExp][] = [
  ['hash', /(?<![\w])(?:[a-f0-9]{64}|[a-f0-9]{40}|[a-f0-9]{32})(?![\w])/gi],
  ['user', new RegExp(`(?<![\\w.+-])[\\w.+-]+(?:@|\\[@\\]|\\[at\\])[\\w-]+(?:${DOT}[\\w-]+)*${DOT}[a-z]{2,}(?![\\w-])`, 'gi')],
  ['ip', new RegExp(`(?<![\\w.\\]/])(?:\\d{1,3}${DOT}){3}\\d{1,3}(?!\\w|${DOT}\\w)`, 'g')],
  ['domain', /(?:hxxps?(?::|\[:\])\/\/)?(?<![\w.\]-])(?:[\w-]+(?:\.|\[\.\]))*[\w-]+\[\.\](?:[\w-]+(?:\.|\[\.\]))*[a-z]{2,}(?![\w-]|\[)/gi],
  ['file', /(?<![\w\\/.-])[\w][\w.-]*\.(?:docm?|docx|xlsm?|xlsx|pptx?|pdf|zip|rar|7z|iso|img|lnk|hta|js|vbs|ps1|bat|msi|dmg|pkg|exe|dll|scr|html?|one)(?![\w\\/.-])/gi],
  ['host', /(?<![\w\\/.@:-])(?!(?:RQ|CVE|SHA|UTF|ISO|TIR|AKAM|DRP|RFC|KB|AS|F|T|T\d{4}|MS\d\d|AES|COVID|INC|PR|CHG|REQ|TASK|ID|UTC|GMT|HTTP|TLS|SMB|MD|CWE|CIS|NIST)-)[A-Z][A-Z0-9]*(?:-[A-Z0-9]+)+(?![\w\\/@-]|\.\w)/g],
];
/** Finds a value however it is written, and not as a part of a longer one. */
export const needle = (v: string): RegExp => new RegExp(`(?<![\\w+-]|\\w\\.|\\])${v.replace(/\[(?:@|at)\]/gi, '@').replaceAll('[.]', '.').replace(/[*+?^${}()|[\]\\]/g, '\\$&').replaceAll('.', '(?:\\.|\\[\\.\\])').replaceAll('@', '(?:@|\\[@\\]|\\[at\\])')}(?![\\w-]|(?:\\.|\\[\\.\\])\\w)`, 'gi');
/** The people, computers, addresses and files that are named, each once, with how often. A label before a colon or a rule number is none of them. */
export function factsOf(t: string): Fact[] {
  const out = new Map<string, Fact>(); let left = t.slice(0, 60_000);
  for (const [kind, r] of FACTS) left = left.replace(r, (w: string) => { if (kind === 'host' && !(/\d/.test(w) && w.length > 5 && !/^[A-Z]{2,4}-[A-Z]{2,4}-\d{5,}/.test(w))) return w; if (kind === 'ip' && w.replaceAll('[.]', '.').split('.').some(n => +n > 255)) return w; const k = `${kind} ${w.toLowerCase().replaceAll('[.]', '.').replace(/\[(?:@|at)\]/, '@')}`, had = out.get(k); if (had) had.n++; else out.set(k, { kind, value: w, n: 1 }); return ' '.repeat(w.length); });
  const L = [...out.values()], order: Fact['kind'][] = ['user', 'host', 'ip', 'domain', 'file', 'hash']; return order.flatMap(k => L.filter(f => f.kind === k).sort((a, b) => b.n - a.n));
}
