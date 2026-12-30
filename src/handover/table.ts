/**
 * The handover: the same two-column table the team posts in Teams. A row is a name and a text.
 * In the text, [name](address) is a link, **words** are bold, and a label at the start of a line is bold by itself.
 */
import { merge } from '../prose/merge.ts';
import { Html, esc, html, raw } from '../ui/html.ts';

export interface Row { h: string; b: string }
export const copyRows = (r: Row[]): Row[] => r.map(x => ({ h: x.h, b: x.b }));
export const sameName = (a: Row, b: Row): boolean => a.h.trim().toLowerCase() === b.h.trim().toLowerCase();
export const TOKENS = ['number', 'title', 'summary', 'severity', 'next steps', 'intel'];

export const LABEL = /^([A-Z][\w ()/&'.-]{0,44}:)(?!\/\/)/;
const PART = /\[([^\]\n]+)\]\(([^)\s]*)\)|https?:\/\/[^\s<>"]*[^\s<>"'.,;:!?)\]…]|\*\*([^*\n]+)\*\*|\{(?:number|title|summary|severity|next steps|intel)\}/g;

/** forTeams gives the plain version that is copied: no classes, and a link without an address is just words. */
export function inline(t: string, forTeams = false): Html {
  let out = '', p = 0;
  for (const m of t.matchAll(PART)) {
    out += esc(t.slice(p, m.index)); p = m.index + m[0].length; const [all, name, url, bold] = m, to = name != null ? url : all;
    if (name != null && url && !cleanUrl(url)) { out += esc(all); continue; } // not a web or mail address: shown as it is written, never as a link
    out += all[0] === '{' ? (forTeams ? esc(all) : `<span class="tok">${esc(all)}</span>`) : bold ? `<b>${esc(bold)}</b>` : to ? `<a href="${esc(to)}">${esc(name ?? all)}</a>` : forTeams ? esc(name) : `<a class="nolink" title="This link has no web address yet">${esc(name)}</a>`;
  }
  return raw(out + esc(t.slice(p)));
}
export function lineHtml(l: string, forTeams = false): Html {
  const m = l.match(LABEL); if (!m) return inline(l, forTeams);
  const rest = inline(l.slice(m[1].length), forTeams); return html`<b>${m[1]}</b>${rest.text ? rest : forTeams ? '' : ' '}`;
}
export const cellHtml = (b: string, hot?: (line: number) => boolean): Html => raw(b.split('\n').map((l, k) => `<div${hot?.(k) ? ' class="hot"' : ''}>${lineHtml(l).text || '<br>'}</div>`).join(''));

/** Only web and mail addresses are kept. An Outlook safe link is unwrapped to the address it hides. */
export function cleanUrl(u: string): string {
  try {
    const p = new URL(u); if (/(^|\.)safelinks\.protection\.outlook\.com$/i.test(p.hostname)) return cleanUrl(p.searchParams.get('url') || '');
    return /^(https?|mailto):$/.test(p.protocol) ? u.trim().replace(/[()\s]/g, c => '%' + c.charCodeAt(0).toString(16)) : '';
  } catch { return ''; }
}
const BLOCK = /^(DIV|P|LI|TR|H[1-6]|UL|OL|TABLE|BLOCKQUOTE|PRE|SECTION|ARTICLE)$/;
/** Table cell to text. The same function reads what was typed here (own) and what was copied from Teams, Outlook or Word. */
export function textOf(root: Node, own = false): string {
  const out = ['']; let fresh = true;
  const nl = () => { out.push(''); fresh = true; }, put = (s: string) => { if (s) { out[out.length - 1] += s; fresh = false; } };
  (function walk(n: Node): void {
    let k = n.nodeName === 'OL' ? (n as HTMLOListElement).start || 1 : 0;
    for (const c of Array.from(n.childNodes)) {
      if (c.nodeType === 3) { const d = (c as Text).data; if (own || !fresh || /[^ \t\r\n]/.test(d)) put(own ? d.replace(/\n/g, ' ') : d.replace(/[ \t\r\n]+/g, ' ')); continue; }
      if (c.nodeType !== 1 || /^(STYLE|SCRIPT|HEAD|META|TITLE|TEMPLATE)$/.test(c.nodeName)) continue;
      const e = c as HTMLElement; if (e.nodeName === 'BR') { nl(); continue; }
      const words = (e.textContent ?? '').replace(/[\s\u00a0]+/g, ' ').trim();
      if (!own && (e.nodeName === 'PRE' || /^pre/.test(e.style.whiteSpace)) && !e.querySelector('br,div,p,a')) { if (!fresh) nl(); (e.textContent ?? '').replace(/\n+$/, '').split('\n').forEach((l, i) => { if (i) nl(); put(l); }); nl(); continue; }
      if (e.nodeName === 'A' && words && (own || e.hasAttribute('href'))) {
        const u = cleanUrl(e.getAttribute('href') || ''), web = /^https?:\/\/\S+$/i.test(words);
        put(web && own && !words.includes('…') ? words : web && u ? u : `[${words.replace(/[[\]]/g, '')}](${u})`); continue;
      }
      if (/^(B|STRONG)$/.test(e.nodeName) && words && e.style.fontWeight !== 'normal' && !e.querySelector('a,br,div,p')) {
        const t = (e.textContent ?? '').replace(/\u00a0/g, ' ');
        put(!out[out.length - 1].trim() && LABEL.test(words) && words.indexOf(':') === words.length - 1 ? t : t.replace(/^(\s*)(.*?)(\s*)$/s, '$1**$2**$3')); continue;
      }
      if (/^T[DH]$/.test(e.nodeName)) { const x = textOf(e).replace(/\s*\n\s*/g, ' '); if (x) put((fresh ? '' : ' | ') + x); continue; }
      const b = BLOCK.test(e.nodeName); if (b && !fresh) nl();
      if (e.nodeName === 'LI') { put(n.nodeName === 'OL' ? `${k++}. ` : '- '); fresh = true; }
      walk(e); if (b && !fresh) nl();
    }
  })(root);
  const L = out.map(s => {
    s = s.replace(/[\u00a0\u2007\u202f]/g, ' ').replace(/[\u200b\u200c\ufeff]/g, '').trimEnd().replace(/^\*\*([^*]+?):?\*\*:?(?=\s|$)/, (a, x) => LABEL.test(x + ':') && /:/.test(a) ? x + ':' : a);
    return own ? s : s.trimStart();
  });
  while (L.length > 1 && !L[L.length - 1]) L.pop(); if (!own) while (L.length > 1 && !L[0]) L.shift();
  return L.join('\n').replace(/[\u2028\u2029]/g, '\n');
}
/** The rows of the biggest table in copied HTML, or null when there is none. The HTML is only read, never shown. */
export function tableRows(source: string): Row[] | null {
  const t = [...new DOMParser().parseFromString(source, 'text/html').querySelectorAll('table')].sort((a, b) => b.rows.length - a.rows.length)[0];
  if (!t || t.rows.length < 2) return null;
  const R = [...t.rows].filter(r => r.cells.length).map(r => ({ h: textOf(r.cells[0]).replace(/\*\*/g, '').replace(/\s+/g, ' ').trim(), b: [...r.cells].slice(1).map(c => textOf(c)).filter(Boolean).join('\n') })).filter(r => r.h || r.b);
  return R.length > 1 && R.some(r => r.b) ? R : null;
}

const flat = (b: string): string => b.replace(/\[([^\]\n]+)\]\(([^)\s]*)\)/g, (_, n: string, u: string) => u ? `${n} (${u})` : n).replace(/\*\*([^*\n]+)\*\*/g, '$1');
export const asText = (R: Row[]): string => R.map(r => r.h + (r.b ? '\n' + flat(r.b) : '')).join('\n\n') + '\n';
/** Column widths are given three ways, because Teams, Outlook and Word each look in a different place. */
export const asTeamsTable = (R: Row[]): string => `<table border="1" cellspacing="0" cellpadding="8" style="border-collapse:collapse;width:100%"><colgroup><col style="width:15%"><col style="width:85%"></colgroup><tbody>${R.map(r => `<tr><td valign="top" width="15%"><b>${esc(r.h)}</b></td><td valign="top">${r.b ? r.b.split('\n').map(l => lineHtml(l, true).text).join('<br>') : '&nbsp;'}</td></tr>`).join('')}</tbody></table>`;

export interface LinkAt { at: number; len: number; name: string; url: string; bare: boolean }
export const linksIn = (b: string): LinkAt[] => [...b.matchAll(PART)].filter(m => m[1] != null ? !m[2] || !!cleanUrl(m[2]) : /^http/i.test(m[0])).map(m => ({ at: m.index, len: m[0].length, name: m[1] ?? m[0], url: m[1] != null ? m[2] : m[0], bare: m[1] == null }));
export function withLink(b: string, k: number, v: { name: string; url: string } | null): string {
  const l = linksIn(b)[k]; if (!l) return b;
  return b.slice(0, l.at) + (v ? v.url === v.name ? v.url : `[${v.name.replace(/[[\]]/g, '')}](${v.url})` : l.name) + b.slice(l.at + l.len);
}

/** Puts together what was changed here and what was changed in the note since both were the same. Rows are matched by name. */
export function mergeRows(base: Row[], mine: Row[], theirs: Row[]): Row[] {
  const keys = (R: Row[]): string[] => { const n = new Map<string, number>(); return R.map(r => { const c = n.get(r.h) ?? 0; n.set(r.h, c + 1); return `${r.h}\n${c}`; }); };
  const of = (R: Row[]): Map<string, string> => { const k = keys(R); return new Map(R.map((r, i) => [k[i], r.b])); }, B = of(base), T = of(theirs), M = keys(mine), K = keys(theirs);
  const out: { k: string; r: Row }[] = [];
  mine.forEach((r, i) => { const k = M[i], b = B.get(k), t = T.get(k); if (t !== undefined) out.push({ k, r: { h: r.h, b: merge(b ?? '', r.b, t) } }); else if (b === undefined || r.b !== b) out.push({ k, r }); });
  theirs.forEach((r, i) => { const k = K[i]; if (M.includes(k) || B.get(k) === r.b) return; let at = 0; for (let j = i - 1; j >= 0; j--) { const x = out.findIndex(o => o.k === K[j]); if (x >= 0) { at = x + 1; break; } } out.splice(at, 0, { k, r: { ...r } }); });
  return out.map(o => o.r);
}

/* ── cases inside the table. The lines every case gets are the ones in the format that hold {number}, {title} or {summary} ── */
export interface CaseText { number: string; title: string; summary: string; severity: string; 'next steps': string }
function template(fmt: Row[]): { r: Row; L: string[]; a: number; b: number } | null {
  for (const r of fmt) {
    const L = r.b.split('\n'), i = L.findIndex(l => /\{(number|title|summary)\}/.test(l)); if (i < 0) continue;
    let a = i, b = i; while (L[a - 1]?.trim()) a--; while (L[b + 1]?.trim()) b++; return { r, L, a, b };
  }
  return null;
}
export const caseLines = (fmt: Row[]): string[] => { const k = template(fmt); return k ? k.L.slice(k.a, k.b + 1) : ['Case Number: {number}', 'Summary: {summary}']; };
export const fillCase = (fmt: Row[], v: CaseText): string[] => caseLines(fmt).map(l => l.replace(/\{([a-z ]+)\}/g, (a, k) => (v as unknown as Record<string, string>)[k as string] ?? a).trimEnd());
export function startsCase(fmt: Row[], l: string | undefined): boolean {
  const k = (caseLines(fmt)[0].match(LABEL) || [''])[0].toLowerCase(); return !!k && (l || '').toLowerCase().startsWith(k);
}
export interface Lines { row: number; from: number; to: number }
/** New cases go under the last case of the first run of cases, whatever the rows are called. Changes R and says which lines are new. */
export function addCaseLines(R: Row[], fmt: Row[], block: string[]): Lines {
  const starts = (l?: string) => startsCase(fmt, l);
  let r = R.find(x => x.b.split('\n').some(starts)) || R.find(x => /case/i.test(x.h) && !/count|other/i.test(x.h)); if (!r) R.push(r = { h: 'Case Details', b: '' });
  const L = r.b ? r.b.split('\n') : [], i = L.findIndex(starts); let at = -1;
  if (i >= 0) for (let k = at = i; k < L.length; k++) { if (L[k].trim()) at = k; else if (!starts(L[k + 1]) && L[k + 1]?.trim()) break; }
  const from = at < 0 ? 0 : at + 2; L.splice(at + 1, 0, ...(at < 0 ? [] : ['']), ...block, ...(L[at + 1]?.trim() ? [''] : [])); r.b = L.join('\n');
  return { row: R.indexOf(r), from, to: from + block.length - 1 };
}
export function addIntelLine(R: Row[], line: string): Lines {
  let r = R.find(x => /^(ti|intel|threat)\b/i.test(x.h)); if (!r) R.push(r = { h: 'TI Checks', b: '' });
  const L = r.b.trim() ? r.b.trimEnd().split('\n') : []; L.push(line); r.b = L.join('\n'); return { row: R.indexOf(r), from: L.length - 1, to: L.length - 1 };
}
export function linesOf(R: Row[], fmt: Row[], id: string): (Lines & { L: string[] }) | null {
  // A case is its own first line. Another case that only mentions the number is not it.
  const byHead = caseLines(fmt)[0].includes('{number}') && /\d/.test(id);
  for (const r of R) {
    const L = r.b.split('\n'), i = L.findIndex(l => l.includes(id) && (!byHead || startsCase(fmt, l) || l.trim().startsWith(id))); if (i < 0) continue;
    let a = i, b = i; while (a > 0 && L[a - 1].trim() && !startsCase(fmt, L[a])) a--; while (L[b + 1]?.trim() && !startsCase(fmt, L[b + 1])) b++;
    return { row: R.indexOf(r), from: a, to: b, L };
  }
  return null;
}
export function removeCase(R: Row[], fmt: Row[], id: string): void {
  const k = linesOf(R, fmt, id); if (!k) return; const { L, from: a, to: b } = k, after = L[b + 1] === '';
  L.splice(a - (!after && L[a - 1] === '' ? 1 : 0), b - a + 1 + (after || L[a - 1] === '' ? 1 : 0)); R[k.row].b = L.join('\n');
}
/** An empty handover: the format without its case lines and with no {words} left over. */
export function blankFrom(fmt: Row[]): Row[] {
  const k = template(fmt);
  return fmt.map(r => { const L = r.b.split('\n'); if (k && r === k.r) L.splice(k.a, k.b - k.a + 1); return { h: r.h, b: L.join('\n').replace(/\{intel\}/g, '').replace(/\n{3,}/g, '\n\n').trim() }; });
}
/** The same rows as another handover, keeping the standard text of rows the format already knows. */
export function formatFrom(R: Row[], fmt: Row[]): Row[] {
  const k = template(fmt), F = R.map(r => ({ h: r.h, b: fmt.find(o => sameName(o, r))?.b || '' }));
  if (k && !F.some(r => sameName(r, k.r))) { const i = R.findIndex(r => r.b.split('\n').some(l => startsCase(fmt, l))); if (F[i < 0 ? 0 : i]) F[i < 0 ? 0 : i].b = k.r.b; }
  return F;
}
/** A list of hosts is a table too. Only one with our row names or our case lines counts as a handover. */
export const looksLikeHandover = (R: Row[], known: Row[], fmt: Row[]): boolean => R.filter(r => known.some(o => sameName(o, r))).length > 1 || R.some(r => r.b.split('\n').some(l => startsCase(fmt, l)));

export const defaultFormat = (): Row[] => [
  { h: 'Incident Status', b: '' }, { h: 'Case Severity Wise Count from GM', b: 'Critical - 0\nHigh - 0\nMedium - 0\nLow - 0' },
  { h: 'Case Details', b: 'Case Number: {number}\nSummary: {summary}\nSeverity: {severity}\nEmail Ref:\nContainment: No\nNotable Incident: No\nSupport Needed: No\nNext Steps: {next steps}\n\nDatabricks:\nWIZ issues check:\nDRP Cases:' },
  { h: 'Other Cases', b: '' }, { h: 'Other Requests', b: '' }, { h: 'TI Checks', b: '{intel}' },
];
