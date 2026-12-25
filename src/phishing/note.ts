/** What goes from an email into a case note. The sender wrote these values, so nothing in them may turn into a link, a picture, a tag or a query. */
import { defang, defangAll, typeOf } from '../lookup/ioc.ts';
import { quoteUntrusted } from '../vendor/responder/soc/emailHeaders.ts';
import type { Check } from './rows.ts';

export const VERDICT = ['Malicious', 'Suspicious', 'Safe'] as const; export type MailWord = typeof VERDICT[number];
export const TYPES = ['Invoice fraud', 'Credential theft', 'Malware', 'Impersonation', 'Spam', 'Other'];
export const numberIn = (name: string): string => name.match(/RQ-?\d{5,}/i)?.[0].toUpperCase() ?? '';

/** Keeps the words of a sentence and takes away everything Obsidian would act on. */
export const inert = (t: string): string => defangAll(t).replace(/\b([a-z][a-z0-9+.-]*):\/\//gi, '$1[:]//').replace(/\[(?=\[)|\](?=[\](])|!(?=\[)|<(?=[a-z/!?])|%(?=%)/gi, '$& ').replace(/`/g, "'").replace(/[$#]/g, '\\$&').replace(/\s+/g, ' ').trim();
const safe = (t: string, names: string[]): string => names.reduce((s, n) => s.split(n).join(defang(n)), t);

/** One finding as a line of the note. domain is the sender's own domain, which is made safe wherever it is named. */
export function line(r: Check, domain: string): string {
  const names = [...new Set([r.q ?? '', domain, r.also ?? ''])].filter(x => typeOf(x) === 'Domain').sort((a, b) => b.length - a.length), v = safe(r.v, names);
  return `- ${inert(r.n)}: ${quoteUntrusted(defangAll(v))}${r.y ? `. ${inert(safe(r.y, names))}` : ''}`;
}
export function summary(verdict: MailWord, type: string, rows: Check[], domain: string, note: string): string {
  const open = verdict === 'Safe' ? 'A user reported this email. It looks safe.' : `A user reported an email that looks ${type === 'Other' || !type ? verdict.toLowerCase() : `like ${type.toLowerCase()}`}.`;
  return [open, rows.map(r => line(r, domain)).join('\n'), note.trim()].filter(Boolean).join('\n\n');
}
export const nextSteps = (verdict: MailWord, rows: Check[]): string => verdict === 'Safe' ? 'Tell the user it is safe.' : `Block the sender${rows.some(r => r.tab === 'URLs') ? ' and the link' : ''}, and search for other people who received it.`;
/** A first guess for the type. The person sees it and can choose another one. */
export function guessType(rows: Check[], subject: string): string {
  const bad = (t: string): boolean => rows.some(r => r.tab === t && r.k === 'bad');
  return bad('Attachments') && !/pdf/i.test(rows.find(r => r.tab === 'Attachments' && r.k === 'bad')?.v ?? '') ? 'Malware' : /invoice|payment|remittance|overdue|purchase order|bank/i.test(subject) ? 'Invoice fraud' : /password|passcode|account|verify|sign.?in|mailbox|expire|2fa|mfa/i.test(subject) ? 'Credential theft'
    : rows.some(r => /look-?alike|hides the real/i.test(r.s ?? '')) ? 'Impersonation' : bad('URLs') ? 'Credential theft' : 'Other';
}
