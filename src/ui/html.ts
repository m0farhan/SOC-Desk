/**
 * Safe markup. Everything put into html`...` is escaped unless it is already Html, so text from an email,
 * a lookup service or a note can never become markup. raw() is only for fixed markup written in this plugin.
 */
import { str as asText } from '../util.ts';
import ICONS from './icons.json' with { type: 'json' };

export class Html {
  readonly text: string;
  constructor(text: string) { this.text = text; }
}

const MAP: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (v: unknown): string => asText(v).replace(/[&<>"']/g, c => MAP[c]);
const str = (v: unknown): string => v instanceof Html ? v.text : Array.isArray(v) ? v.map(str).join('') : v == null || typeof v === 'boolean' ? '' : esc(v);
export const html = (s: TemplateStringsArray, ...v: unknown[]): Html => new Html(s.reduce((out, part, i) => out + part + (i < v.length ? str(v[i]) : ''), ''));
export const raw = (text: string): Html => new Html(text);
export const tf = (v: unknown): string => v ? 'true' : 'false';
export const fill = (el: Element, h: Html): void => { el.innerHTML = h.text; };

export const icon = (n: string, c = ''): Html => html`<svg class="i ${c}" viewBox="0 0 256 256" aria-hidden="true">${raw((ICONS as Record<string, string>)[n] ?? '')}</svg>`;

export interface BtnOptions { c?: string; k?: string; a?: string | number; off?: boolean; i?: string; x?: Html }
export const btn = (label: string | Html, act: string, o: BtnOptions = {}): Html =>
  html`<button type="button" class="btn ${o.c}" data-do="${act}" data-k="${o.k ?? act + (o.a ?? '')}"${o.a != null ? html` data-a="${o.a}"` : ''}${o.off ? raw(' disabled') : ''} ${o.x}>${o.i ? icon(o.i) : ''}${label}</button>`;

/** `code`, **bold** and links inside a hunt note, after escaping. A [[link]] becomes a button when open() knows the note. */
export const md = (t: string, open?: (file: string) => string | null): Html => raw(esc(t)
  .replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
  .replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, f: string, l?: string) => {
    const name = l || f.replace(/^\d\d-\d\d-\d{4}-/, '').replace(/-/g, ' '), path = open?.(f);
    return path ? `<button type="button" class="lk" data-do="hunt" data-a="${esc(path)}">${name}</button>` : `<i>${name}</i>`;
  }));
