/**
 * The email as the user saw it, made harmless. The result goes into a frame that has no permission for scripts, forms, windows or the network.
 * On top of that only tags and attributes from a short list are kept, no link keeps its address, and no picture from the internet is asked for.
 */
import { defang } from '../lookup/ioc.ts';
import { esc } from '../ui/html.ts';
import { unwrapUrl } from '../vendor/responder/soc/phish.ts';
import { clean } from './rows.ts';

const TAGS = new Set('ABBR ADDRESS ARTICLE ASIDE B BIG BLOCKQUOTE BR CAPTION CENTER CITE CODE COL COLGROUP DD DEL DFN DIV DL DT EM FIGCAPTION FIGURE FONT FOOTER H1 H2 H3 H4 H5 H6 HEADER HR I INS KBD LI MAIN MARK OL P PRE Q S SAMP SECTION SMALL SPAN STRIKE STRONG SUB SUP TABLE TBODY TD TFOOT TH THEAD TR TT U UL VAR WBR'.split(' '));
/** Dropped with everything inside them. Any other unknown tag is dropped but its text stays. */
const GONE = new Set('SCRIPT NOSCRIPT TEMPLATE IFRAME FRAME FRAMESET OBJECT EMBED APPLET VIDEO AUDIO CANVAS SVG MATH LINK META BASE TITLE HEAD PORTAL DIALOG PARAM SOURCE TRACK'.split(' '));
const ATTRS = new Set('align valign bgcolor color face size width height border cellpadding cellspacing colspan rowspan span dir lang title start type value class style nowrap hspace vspace noshade summary'.split(' '));
/** Styles may not reach anything outside, and may not cover the page. Escape codes are written out first, because they can hide a word such as url. */
const css = (t: string): string => t.replace(/\\(?:([0-9a-f]{1,6})\s?|(.))/gi, (_, h?: string, c?: string) => { const n = h ? parseInt(h, 16) : 0; return h ? n > 31 && n <= 0x10ffff ? String.fromCodePoint(n) : '' : c ?? ''; }).replace(/\\/g, '').replace(/</g, '').replace(/@import[^;]*;?/gi, '').replace(/(?:url|image-set|image|src|expression|-moz-binding|behavior)\s*\((?:[^()"']|"[^"]*"|'[^']*'|\([^()]*\))*\)/gi, 'none').replace(/position\s*:\s*(?:fixed|sticky)/gi, 'position:static');
const cut = (t: string, n = 140): string => t.length > n ? `${t.slice(0, n)}…` : t;
/** Written on the element itself, and as !important, so no style in the email can hide or move it. Stand-ins for fields and pictures have tags of their own (socd-in), so a style meant for other elements does not reach them. */
const LABEL = 'all:initial!important;display:inline-block!important;position:relative!important;z-index:2147483647!important;max-width:100%!important;background:#fde7e9!important;color:#a50e22!important;border-radius:4px!important;padding:0 6px!important;font:13px/1.5 Arial,Helvetica,sans-serif!important;overflow-wrap:anywhere!important;white-space:normal!important';

function body(source: string, pictures: Map<string, string>, links: boolean): string {
  const doc = new DOMParser().parseFromString(source, 'text/html'); let n = 0;
  const goes = (url: string, says = 'goes to'): string => { const to = clean(cut(defang(unwrapUrl(url.trim()).target)), 160); return links && to ? ` <span style="${LABEL}">${says} ${esc(to)}</span>` : ''; };
  const attrs = (e: Element): string => [...e.attributes].filter(a => ATTRS.has(a.name.toLowerCase())).map(a => ` ${a.name.toLowerCase()}="${esc(a.name.toLowerCase() === 'style' ? css(a.value) : a.value)}"`).join('');
  const inside = (e: Node): string => [...e.childNodes].map(walk).join('');
  const walk = (x: Node): string => {
    if (++n > 60_000) return n === 60_001 ? '<p><b>The rest of this email is too long to draw.</b></p>' : ''; if (x.nodeType === 3) return esc(x.nodeValue ?? ''); if (x.nodeType !== 1) return ''; const e = x as Element, tag = e.nodeName.toUpperCase(); if (GONE.has(tag)) return '';
    if (tag === 'STYLE') return `<style>${css(e.textContent ?? '')}</style>`;
    if (tag === 'A' || tag === 'AREA') { const h = e.getAttribute('href') ?? '', t = inside(e); return `<a${attrs(e)}>${t}</a>${h.trim() ? goes(h) : ''}`; } // an <a> without an address looks like a link and does nothing
    if (tag === 'IMG' || (tag === 'INPUT' && /^image$/i.test(e.getAttribute('type') ?? ''))) {
      const src = e.getAttribute('src') ?? '', cid = src.match(/^\s*cid:(.+)$/i)?.[1]?.trim(), alt = e.getAttribute('alt') ?? ''; let to = ''; if (cid) { let k = cid; try { k = decodeURIComponent(cid); } catch { /* as written */ } to = pictures.get(k.toLowerCase()) ?? pictures.get(cid.toLowerCase()) ?? ''; } else if (/^data:image\/(png|jpe?g|gif);base64,[A-Za-z0-9+/=\s]+$/i.test(src)) to = src;
      if (to) return `<img src="${esc(to)}" alt="${esc(alt)}"${attrs(e)}>`; const w = +(e.getAttribute('width') ?? 0), h = +(e.getAttribute('height') ?? 0); return (w && w < 4) || (h && h < 4) ? '' : `<socd-pic title="This picture is on the internet and was not loaded">${esc(alt || 'picture not loaded')}</socd-pic>`;
    }
    if (tag === 'FORM') return `<div>${inside(e)}</div>${e.getAttribute('action') ? goes(e.getAttribute('action')!, 'this form sends to') : ''}`;
    if (tag === 'INPUT') { const k = (e.getAttribute('type') ?? 'text').toLowerCase(); return k === 'hidden' ? '' : /^(submit|button|reset)$/.test(k) ? `<socd-bt>${esc(e.getAttribute('value') || 'Submit')}</socd-bt>` : `<socd-in>${esc(e.getAttribute('placeholder') || e.getAttribute('value') || (k === 'password' ? 'password' : ' '))}</socd-in>`; }
    if (tag === 'BUTTON') return `<socd-bt>${inside(e)}</socd-bt>`; if (tag === 'TEXTAREA' || tag === 'SELECT') return '<socd-in> </socd-in>';
    if (tag === 'BODY') return `<div${attrs(e)}>${inside(e)}</div>`; if (!TAGS.has(tag)) return inside(e); const t = tag.toLowerCase(); return /^(br|hr|col|wbr)$/.test(t) ? `<${t}${attrs(e)}>` : `<${t}${attrs(e)}>${inside(e)}</${t}>`;
  };
  return [...doc.querySelectorAll('head style')].map(s => walk(s)).join('') + walk(doc.body);
}
/** Tags a browser closes by itself, so an ordinary email may leave them open. */
const SHUT = /^(?:br|hr|img|input|meta|link|col|wbr|area|base|embed|source|track|param|p|li|tr|td|th|tbody|thead|tfoot|option|dt|dd)$/;
/** The time a browser needs grows with the square of how deep tags are nested. Thousands of tags that are never closed would freeze Obsidian. */
export function tooDeep(source: string): boolean {
  const open = new Map<string, number>(); let n = 0; for (const m of source.matchAll(/<(\/?)([a-z][a-z0-9]*)/gi)) { const t = m[2].toLowerCase(), had = open.get(t) ?? 0; if (SHUT.test(t) || (m[1] && !had)) continue; const by = m[1] ? -1 : 1; open.set(t, had + by); if ((n += by) > 5000) return true; } return false;
}
/** A whole page for the frame. text is used when the email has no HTML part. */
export function page(source: string, text: string, pictures: Map<string, string>, links: boolean): string {
  const deep = tooDeep(source), plain = deep || !source.trim(), inner = deep ? `<p><b>This email is built in a way that cannot be drawn safely, so only its words are shown.</b></p><pre class="plain">${esc(text)}</pre>` : plain ? `<pre class="plain">${esc(text || 'This email has no text.')}</pre>` : body(source, pictures, links);
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'"><style>${LOOK}</style></head><body>${inner}</body></html>`;
}
/** Comes before the email's own styles, so a coloured button in the email keeps its colours. */
const LOOK = 'html{background:#fff;color:#222;color-scheme:light}body{margin:0;padding:24px 28px;font:15px/1.5 Arial,Helvetica,sans-serif;overflow-wrap:break-word}img{max-width:100%;height:auto}a{color:#0b57d0;text-decoration:underline;cursor:default}.plain{margin:0;white-space:pre-wrap;font:inherit}socd-pic{display:inline-block;border:1px dashed #9a9a9a;color:#5c5c5c;background:#f6f6f6;border-radius:4px;padding:3px 8px;font:12px/1.5 Arial,Helvetica,sans-serif}socd-in{display:inline-block;min-width:160px;border:1px solid #999;border-radius:3px;padding:5px 9px;color:#666;background:#fff}socd-bt{display:inline-block;border:1px solid #777;border-radius:3px;padding:5px 14px;background:#eee;color:#222}';
