/** Opens one email file. Everything happens on this computer: nothing in the email is fetched, run or sent anywhere. */
import { FileSystemAdapter, type App } from 'obsidian';
import { decodeEncodedWords } from '../vendor/responder/soc/emailHeaders.ts';
import { parseEml, hashBytes } from '../vendor/responder/soc/eml.ts';
import { analysePhishing, type AttachmentReport, type PhishReport } from '../vendor/responder/soc/phish.ts';
import { imageDataUrl, previewKind } from '../vendor/responder/soc/preview.ts';
import { clean, headOf, rowsOf, type Check, type MailHead } from './rows.ts';

export interface Mail {
  name: string; path: string; hash: string; raw: string; report: PhishReport; head: MailHead; rows: Check[];
  /** The email this one was attached to. */
  parent: Mail | null;
  pictures: Map<string, string>;
}
const LIMIT = 60_000_000;
/** Most emails are UTF-8 or plain letters. A line that is not is read in the character set named last before it, because its special letters would be lost otherwise. */
function decode(bytes: Uint8Array): string {
  const utf = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }), latin = new TextDecoder('windows-1252'), plain = new TextDecoder(); try { return utf.decode(bytes); } catch { /* a line in it is not UTF-8 */ }
  const named = (t: string): TextDecoder | null => { const c = t.match(/charset\s*=\s*"?([\w.:-]+)/i)?.[1]; if (!c) return null; if (/^(utf-?8|us-ascii)$/i.test(c)) return plain; try { return new TextDecoder(c); } catch { return latin; } };
  const out: string[] = []; let now = named(latin.decode(bytes.subarray(0, 200_000)).match(/charset\s*=\s*"?(?!utf-?8|us-ascii)[\w.:-]+/i)?.[0] ?? '') ?? latin;
  for (let at = 0; at < bytes.length;) { let end = bytes.indexOf(10, at); end = end < 0 ? bytes.length : end + 1; const line = bytes.subarray(at, end); let t: string; try { t = utf.decode(line); } catch { t = now.decode(line); } if (t.includes('=')) now = named(t) ?? now; out.push(t); at = end; }
  return out.join('');
}
export async function openMail(name: string, path: string, bytes: Uint8Array, own: string[], brands: string[], parent: Mail | null = null): Promise<Mail> {
  if (/\.msg$/i.test(name) || (bytes[0] === 0xd0 && bytes[1] === 0xcf)) throw new Error('Outlook .msg files cannot be read. Save the email from Outlook as .eml and open that.');
  if (bytes.length > LIMIT) throw new Error('This file is larger than 60 MB, which is too much to read safely.');
  const raw = decode(bytes).replace(/^\ufeff/, ''), headers = parseEml(raw).headers; if (!headers.some(h => /^(from|to|subject|date|received|message-id)$/i.test(h.name))) throw new Error('This does not look like an email. Choose an .eml file.');
  const report = await analysePhishing(raw, own, brands); return { name, path, hash: await hashBytes(bytes), raw, report, head: headOf(report), rows: rowsOf(report, headers, own, brands), parent, pictures: pictures(raw, report) };
}
export const attachedMail = (a: AttachmentReport): boolean => a.contentType === 'message/rfc822' || /\.eml$/i.test(a.filename);
export type Look = 'pdf' | 'image' | 'text' | '';
/** How an attachment can be shown without opening it: PDF pages and pictures are drawn, text is shown as text. */
export function lookOf(a: AttachmentReport): Look { if (a.sniffed === 'PDF') return a.bytes.length ? 'pdf' : ''; if (attachedMail(a) || !a.bytes.length) return ''; const k = previewKind(a.contentType, a.filename, a.sniffed, a.bytes); return k === 'binary' ? '' : k; }

/** Pictures inside the email itself, by the name the email uses for them. Matched by their contents, because names can repeat. */
function pictures(raw: string, r: PhishReport): Map<string, string> {
  const out = new Map<string, string>(), all = [...r.inlineImages, ...r.attachments.filter(a => /^(JPEG|PNG|GIF) image$/.test(a.sniffed))]; if (!all.length) return out;
  const text = raw.replace(/\r\n?/g, '\n');
  let tries = 0, read = 0;
  for (const m of text.matchAll(/^content-id:[ \t]*(?:\n[ \t]+)?<?([^>\s]+)>?/gim)) {
    const at = text.indexOf('\n\n', m.index); if (at < 0 || out.size > 60 || ++tries > 200) break; const end = text.indexOf('\n--', at); if ((read += (end < 0 ? text.length : end) - at) > 2 * text.length) break; const b = text.slice(at + 2, end < 0 ? undefined : end).replace(/[^A-Za-z0-9+/]/g, ''), size = Math.floor(b.length * 3 / 4); let start = ''; try { start = atob(b.slice(0, 4000 - 4000 % 4)); } catch { continue; }
    const p = all.find(a => a.size === size && start.length > 0 && [...start].every((c, i) => i >= a.bytes.length || a.bytes[i] === c.charCodeAt(0))), u = p && imageDataUrl(p.bytes, p.sniffed); if (u) out.set(m[1].toLowerCase(), u);
  }
  return out;
}

/** Who sent it and what about, from the first part of the file only, because some of these files are very large. */
export async function peek(app: App, path: string): Promise<{ subject: string; from: string }> {
  const a = app.vault.adapter, size = 65_536; let b: Uint8Array;
  if (a instanceof FileSystemAdapter) { const fs = (window as unknown as { require(n: string): typeof import('node:fs') }).require('fs'), h = await fs.promises.open(a.getFullPath(path), 'r'); try { b = new Uint8Array(size); b = b.subarray(0, (await h.read(b, 0, size, 0)).bytesRead); } finally { await h.close(); } } else b = new Uint8Array(await a.readBinary(path)).subarray(0, size);
  const H = parseEml(decode(b).replace(/^\ufeff/, '').replace(/\r?\n\r?\n[\s\S]*$/, '\n\n')).headers, of = (n: string): string => decodeEncodedWords(H.find(h => h.name.toLowerCase() === n)?.value ?? '').trim(), from = of('from'), name = from.replace(/<[^<>]*>\s*$/, '').replace(/^\s*"|"\s*$/g, '').trim();
  return { subject: clean(of('subject'), 200), from: clean(name || from.replace(/^<|>$/g, ''), 48) };
}
