/** Recognises indicators and makes them safe to show. */
import { assetRule } from '../vendor/responder/soc/ioc.ts';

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
export const hostOf = (v: string): string => v.replace(/^[a-z]+:\/\//i, '').split(/[/?#]/)[0].split('@').pop()!.replace(/:\d+$/, '').toLowerCase();
/** 'company' or 'internal' when an indicator is our own and must never be sent to anyone. own: domains, addresses or ranges. */
export function ownedBy(v: string, own: string[]): '' | 'company' | 'internal' {
  const hit = assetRule(v, own.map(d => d.trim().replace(/^https?:\/\/([^/]*).*$/i, '$1').replace(/^\*?\./, ''))); if (hit) return hit.builtIn ? 'internal' : 'company';
  return /^100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.\d+\.\d+$|^localhost$|\.(localhost|local|lan|internal|corp|home|intranet|localdomain|arpa)$/.test(hostOf(v)) || (/^https?:/i.test(v) && /^[a-z][a-z0-9-]*$/.test(hostOf(v))) ? 'internal' : ''; // a host with no dot only exists inside a network
}
/** A phishing link often carries the reader's own address. Such a link is never sent whole, only its host is checked. */
export function carriesOwn(url: string, own: string[]): boolean {
  let t = url.toLowerCase(); for (let i = 0; i < 3; i++) { const d = t.replace(/\+/g, ' ').replace(/(%[0-9a-f]{2})+/gi, m => { try { return decodeURIComponent(m).toLowerCase(); } catch { return m; } }); if (d === t) break; t = d; } // one stray % must not stop the rest being read
  const parts = [t, ...(url.match(/[A-Za-z0-9+/_-]{12,}={0,2}/g) ?? []).flatMap(b => [b, ...b.split('/')]).map(b => { try { return atob(b.replace(/-/g, '+').replace(/_/g, '/')).toLowerCase(); } catch { return ''; } })];
  return parts.some(p => (p.match(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g) ?? []).some(m => ownedBy(m, own) === 'company'));
}
export const phrase = (k: Kind): string => /^(IP|SHA|MD5)/.test(k) ? k : k.toLowerCase().replace('url', 'URL');
