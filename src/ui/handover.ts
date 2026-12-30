/** The handover: the team's own two-column table, typed in place, copied as a table. Nothing about its rows is fixed in here. */
import { nameOf, type Case } from '../cases/model.ts';
import { isDone, isLate, isOld, order } from '../cases/state.ts';
import type { Undo } from '../cases/store.ts';
import { LABEL, TOKENS, addCaseLines, addIntelLine, asTeamsTable, asText, blankFrom, cellHtml, cleanUrl, copyRows, fillCase, formatFrom, inline, lineHtml, linesOf, linksIn, looksLikeHandover, removeCase, tableRows, textOf, withLink, type CaseText, type Lines, type Row } from '../handover/table.ts';
import type { Hunt } from '../intel/parse.ts';
import { iso, many, oneLine } from '../util.ts';
import { empty, head, tile } from './bits.ts';
import type { Action, Desk } from './desk.ts';
import { Html, btn, fill, html, icon, raw, tf } from './html.ts';
import { Win } from './win.ts';

type Part = 'words' | 'eg' | 'check' | 'cases' | 'intel';
export const fresh = () => ({ mode: 'write' as 'write' | 'format', side: '' as Part | '', hot: new Set<string>(), lit: null as Set<string> | null });
const rowsOf = (d: Desk): Row[] => d.ho.mode === 'format' ? d.s.format : d.plugin.ho.rows;
const store = (d: Desk): void => { if (d.ho.mode === 'format') d.plugin.save(); else d.plugin.ho.touch(); };
/** Changes the table (or the format) and gives back the way to undo it. */
function edit(d: Desk, fn: () => void, msg: string, more?: [string, () => unknown]): Promise<boolean> {
  return d.act((): Undo => {
    const h = d.plugin.ho, was = copyRows(h.rows), fmt = copyRows(d.s.format), path = h.path; fn(); store(d);
    const made = JSON.stringify([h.rows, d.s.format]);
    return () => { if (JSON.stringify([h.rows, d.s.format]) !== made) return d.toast('Not undone, because the table was changed after that'); d.ho.hot.clear(); if (h.path === path || !path) { h.rows = was; h.touch(); } d.s.format = fmt; d.plugin.save(); };
  }, msg, more);
}
const light = (d: Desk, k: Lines): void => { d.ho.hot = new Set(); for (let i = k.from; i <= k.to; i++) d.ho.hot.add(`${k.row}:${i}`); };

/* ── cases and intel in the table ── */
export const inHandover = (d: Desk, c: Pick<Case, 'id' | 'title'>): boolean => { const R = d.plugin.ho.rows; return c.id ? /\d/.test(c.id) && !!linesOf(R, d.s.format, c.id) : !!c.title && R.some(r => r.b.includes(c.title)); };
/** The name of a link cannot hold square brackets, so a title is looked for without them too. */
export const huntListed = (d: Desk, x: Hunt): boolean => [x.title, x.title.replace(/[[\]]/g, '')].some(t => !!t && d.plugin.ho.rows.some(r => r.b.includes(t)));
/** One line about a case: its summary when that is short, else the first sentence of it, else the title. */
function brief(text: string, title: string): string {
  const p = text.split(/\n\s*\n/)[0] ?? '', t = oneLine(p.replace(/^[-*>#\s]+/gm, '').replace(/\*\*|`|\[\[|\]\]/g, '')); if (!t) return title; if (t.length <= 220) return t;
  const s = t.match(/^.{20,300}?[.!?](?=\s|$)/)?.[0]; return s ?? `${t.slice(0, 200).replace(/\s+\S*$/, '')}…`;
}
async function textFor(d: Desk, c: Case): Promise<CaseText> {
  const t = c.path ? await d.cases.texts(c.path).catch(() => ({ desc: '', next: '' })) : { desc: '', next: '' };
  return { number: c.id || 'N/A', title: c.title, summary: brief(t.desc, c.title), severity: c.sev || 'Not rated', 'next steps': brief(t.next, '') };
}
export async function addCase(d: Desk, c: Case): Promise<void> {
  const block = fillCase(d.s.format, await textFor(d, c)), here = d.tab === 'Handover' && !d.win; d.ho.mode = 'write';
  await edit(d, () => light(d, addCaseLines(d.plugin.ho.rows, d.s.format, block)), `${nameOf(c)} added to the handover`, here ? undefined : ['View', () => { d.win?.close(); d.go('Handover'); }]);
}
export async function addHunt(d: Desk, x: Hunt): Promise<void> {
  const u = cleanUrl(x.url), line = u ? `[${x.title.replace(/[[\]]/g, '')}](${u})` : `${x.title} (${x.src})`; d.ho.mode = 'write';
  await edit(d, () => light(d, addIntelLine(d.plugin.ho.rows, line)), 'Added to the handover', d.tab === 'Handover' ? undefined : ['View', () => d.go('Handover')]);
}

/* ── copying and pasting ── */
async function copy(d: Desk, rich: boolean): Promise<void> {
  const R = d.plugin.ho.rows; if (!rich) return d.copy(asText(R), 'Copied as plain text');
  await d.copyTable(asTeamsTable(R), asText(R), 'Table copied. Paste it into Teams');
}
async function take(d: Desk, R: Row[]): Promise<void> {
  (d.root.doc.activeElement as HTMLElement | null)?.blur?.(); const msg = `Table pasted, with ${many(R.length, 'row')}`;
  if (d.ho.mode === 'format') await edit(d, () => { d.s.format = formatFrom(R, d.s.format); }, msg); else await d.act(() => d.plugin.ho.fresh(R), `${msg}. It is a new handover`);
}
async function pasteTable(d: Desk): Promise<void> {
  let source = ''; try { for (const i of await d.root.win.navigator.clipboard.read()) if (i.types.includes('text/html')) source = await (await i.getType('text/html')).text(); } catch { return d.toast('Reading the clipboard was blocked. Click in the table and press Cmd V instead'); }
  const R = source ? tableRows(source) : null; if (R) return take(d, R); d.toast('No table found. Copy the handover in Teams first, then try again');
}
export function paste(d: Desk, e: ClipboardEvent): void {
  const { clipboardData: data } = e, doc = d.root.doc; if (!data || d.win) return; const h = data.getData('text/html'), R = h ? tableRows(h) : null, c = cellOf(e.target as Node);
  if (R && looksLikeHandover(R, [...d.plugin.ho.rows, ...d.s.format], d.s.format)) { e.preventDefault(); void take(d, R); return; } if (!c) { if (R) d.toast('Click in the table first, where this should go'); return; } e.preventDefault();
  const t = (h ? textOf(new DOMParser().parseFromString(h, 'text/html').body) : data.getData('text/plain').replace(/\r/g, '')).replace(/\n+$/, ''), s = doc.getSelection()!; if (!t) return; // a picture has no text, and must not delete what is selected
  if (c.matches('.nm')) doc.execCommand('insertText', false, t.replace(/\s+/g, ' ')); else if (!s.isCollapsed && /^https?:\/\/\S+$/i.test(t.trim())) doc.execCommand('createLink', false, t.trim());
  else doc.execCommand('insertHTML', false, (t.includes('\n') ? html`${t.split('\n').map(l => html`<div>${lineHtml(l).text ? lineHtml(l) : raw('<br>')}</div>`)}` : inline(t)).text);
}

/* ── links ── */
/** The row that was meant, as long as its text is still b. Rows that were read from the note again are new ones, so there the name and the text have to be the same. */
const still = (R: Row[], row: Row, b: string): Row | undefined => R.includes(row) ? (row.b === b ? row : undefined) : R.find(r => r.h === row.h && r.b === b);
/** Takes a new link out of its row, when the text there is still this. */
type Unlink = (b: string) => void;
/** For a menu that works with row numbers: they are only right while the table is the one the menu was opened on. */
const steady = (d: Desk, go: () => unknown): (() => unknown) => { const R = rowsOf(d); return () => rowsOf(d) === R ? go() : d.toast('The table was changed in the meantime. Open the menu again'); };
class LinkWin extends Win {
  private readonly row: Row; private readonly made: string; private readonly k: number; private readonly undo: Unlink | null; private name: string; private url: string; private ok = false;
  constructor(d: Desk, i: number, k: number, undo: Unlink | null) { super(d); this.row = rowsOf(d)[i]; this.made = this.row.b; this.k = k; this.undo = undo; const l = linksIn(this.made)[k]; this.name = l.name; this.url = l.url; this.back = `b-${i}`; this.does.save = () => this.save(); }
  label(): string { return this.undo ? 'Add a link' : 'Change link'; }
  html(): Html { return html`${head(this.label(), 'link-simple')}<div class="dlg"><label class="f">Text to show<input class="box" data-ln="name" data-k="ln-name" value="${this.name}" autocomplete="off"></label><label class="f">Web address<input class="box" data-ln="url" data-k="ln-url" value="${this.url}" placeholder="https://" autocomplete="off" spellcheck="false"></label><footer>${btn('Cancel', 'close', { k: 'cancel' })}${btn('Save link', 'save', { c: 'main' })}</footer></div>`; }
  override input(_: Desk, e: Event): void { const t = e.target as HTMLInputElement; if (t.dataset.ln === 'url') this.url = t.value; else if (t.dataset.ln) this.name = t.value; }
  override key(_: Desk, e: KeyboardEvent): boolean { if (e.key !== 'Enter' || !(e.target as HTMLElement).dataset.ln) return false; void this.save(); return true; }
  private async save(): Promise<void> {
    const { d, k } = this, v = this.url.trim(), u = cleanUrl(/^[\w-]+(\.[\w-]+)+([/?#]|$)/.test(v) ? `https://${v}` : v), n = this.name.replace(/\s+/g, ' ').trim();
    if (!u) { const e = this.box.querySelector<HTMLElement>('[data-ln=url]')!; e.setAttribute('aria-invalid', 'true'); e.focus(); return d.toast('Write the full address, starting with https://'); }
    const r = still(rowsOf(d), this.row, this.made); if (!r) return d.toast('The table was changed in the meantime. Close this and try again');
    this.ok = true; this.close(); const set = (): void => { r.b = withLink(r.b, k, { name: !n || /^https?:\/\/\S+$/i.test(n) ? u : n, url: u }); };
    if (this.undo) { const back = this.undo; await d.act(() => { set(); store(d); const { b } = r; return () => back(b); }, 'Link added'); } else await edit(d, set, 'Link saved'); d.focusKey(this.back);
  }
  override closed(): void { if (!this.ok && this.undo) { this.undo(this.made); this.d.draw(); } }
}
const openLink = (d: Desk, i: number, k: number, undo: Unlink | null = null): void => { const l = linksIn(rowsOf(d)[i]?.b ?? '')[k]; if (l) new LinkWin(d, i, k, undo).show((l.name && !undo) || (undo && l.name !== 'Link') ? 'ln-url' : 'ln-name'); };
export const cellOf = (n: Node | null | undefined): HTMLElement | null => ((n?.nodeType === 1 ? n as Element : n?.parentElement)?.closest<HTMLElement>('.tt:not(.eg) .cell')) ?? null;
export function addLink(d: Desk): void {
  const doc = d.root.doc, s = doc.getSelection(), c = cellOf(s?.anchorNode); if (!s || !c?.matches('.tx') || !d.root.contains(c)) return d.toast('Click in the table first, where the link should go');
  const at = s.anchorNode!, on = (at.nodeType === 1 ? at as Element : at.parentElement)?.closest('a'), i = +c.dataset.r!; if (on) return openLink(d, i, [...c.querySelectorAll('a')].indexOf(on));
  const h = d.plugin.ho, format = d.ho.mode === 'format', row = rowsOf(d)[i], was = row.b, undo: Unlink = b => { const r = still(format ? d.s.format : h.rows, row, b); if (!r) return d.toast('Not undone, because the text was changed after that'); r.b = was; if (format) d.plugin.save(); else h.touch(); };
  doc.execCommand('insertHTML', false, html`<a href="#new">${s.toString().replace(/\s+/g, ' ').trim() || 'Link'}</a>`.text); const k = [...c.querySelectorAll('a')].findIndex(a => a.getAttribute('href') === '#new'); rowsOf(d)[i].b = textOf(c, true); if (k >= 0) openLink(d, i, k, undo);
}
export function linkMenu(d: Desk, a: HTMLElement): void {
  const c = a.closest<HTMLElement>('.tx'); if (!c) return; const i = +c.dataset.r!, k = [...c.querySelectorAll('a')].indexOf(a as HTMLAnchorElement), l = linksIn(rowsOf(d)[i].b)[k]; if (!l) return;
  d.menu(a, [{ p: l.url || 'This link has no web address yet.' }, l.url && { t: 'Open link', i: 'arrow-square-out', go: () => d.openUrl(l.url) }, { t: l.url ? 'Change link' : 'Add the web address', i: 'link-simple', go: steady(d, () => openLink(d, i, k)) }, !l.bare && { t: 'Remove link, keep the text', i: 'x', go: steady(d, () => edit(d, () => { const r = rowsOf(d)[i]; r.b = withLink(r.b, k, null); }, 'Link removed')) }], 'Link');
}

/* ── typing ── */
/** "Owner:" at the start of a line turns bold as soon as the colon is typed. */
function boldLabel(c: HTMLElement): void {
  const doc = c.doc, s = doc.getSelection()!, n = s.anchorNode, o = s.anchorOffset; if (!s.isCollapsed || n?.nodeType !== 3) return;
  const r = doc.createRange(); r.setStart(c, 0); r.setEnd(n, o); const line = textOf(r.cloneContents(), true).split('\n').pop()!; if (!LABEL.test(line) || !/^[^:]+:$/.test(line) || o < line.length) return;
  r.setStart(n, o - line.length); s.removeAllRanges(); s.addRange(r); if (!doc.queryCommandState('bold')) doc.execCommand('bold'); s.collapseToEnd(); if (doc.queryCommandState('bold')) doc.execCommand('bold');
}
export function input(d: Desk, e: InputEvent): void {
  const c = cellOf(e.target as Node), r = c && rowsOf(d)[+c.dataset.r!]; if (!c || !r) return; if (c.matches('.nm')) { r.h = c.textContent.replace(/\s+/g, ' ').trim(); return store(d); }
  c.querySelectorAll('.hot').forEach(x => x.removeAttribute('class')); if (e.inputType === 'insertText' && e.data === ':') boldLabel(c); if (e.inputType === 'insertParagraph' && c.doc.queryCommandState('bold')) c.doc.execCommand('bold');
  r.b = textOf(c, true); store(d); saying(d); if (d.ho.mode === 'format') { const g = d.root.querySelector('.eg .cell'); if (g) fill(g, example(d)); }
}
export function key(d: Desk, e: KeyboardEvent): boolean {
  const t = e.target as HTMLElement; if (e.key === 'Enter' && e.shiftKey && t.matches('.tt .tx')) { d.root.doc.execCommand('insertParagraph'); return true; }
  if (e.key === 'Enter' && t.matches('.tt .nm')) return d.focusKey(`b-${t.dataset.r}`);
  if (e.key === 'Escape' && t.closest('.hside') && d.ho.side && d.root.querySelector<HTMLElement>('.sidesw')?.offsetHeight) { const k = `sd-${d.ho.side}`; d.ho.side = ''; d.draw(); return d.focusKey(k); } return false;
}
export function watch(d: Desk, el: HTMLElement): void {
  el.addEventListener('paste', e => { if (d.tab === 'Handover') paste(d, e); });
  el.addEventListener('drop', e => { if (cellOf(e.target as Node)) e.preventDefault(); }); // dropped web content would load its pictures
  el.addEventListener('focusout', e => { const c = cellOf(e.target as Node); if (c) d.later(() => {
    if (!c.isConnected || c.doc.activeElement === c) return; const r = rowsOf(d)[+c.dataset.r!]; if (r && c.matches('.tx')) { const h = cellHtml(r.b); if (c.innerHTML !== h.text) fill(c, h); } side(d);
  }); });
}

/* ── the panel beside the table ── */
interface PartOf { k: Part; t: string; b: Html; c?: string; i?: string; s?: string; n?: number }
const ul = (L: Html[]): Html => html`<ul>${L.map(x => html`<li>${x}</li>`)}</ul>`;
function example(d: Desk): Html {
  const c = d.cases.top().filter(c => !isDone(c, d.s) && !isOld(c, d.s)).sort(order(d.s))[0];
  return cellHtml(fillCase(d.s.format, { number: c?.id || 'RQ00000000', title: c?.title || 'Alert title', summary: c?.title || 'What happened, in a sentence.', severity: c?.sev || 'Medium', 'next steps': 'What is left to do.' }).join('\n'));
}
function parts(d: Desk): PartOf[] {
  const { s } = d, R = d.plugin.ho.rows, now = Date.now();
  if (d.ho.mode === 'format') return [{ k: 'words', t: 'Filled in for you', b: html`<p class="dim">Click in the table, then pick a word to add it there.</p><div class="toks">${TOKENS.map(t => btn(`{${t}}`, 'token', { a: `{${t}}`, c: 'small mono', x: raw('data-keep') }))}</div>` }, { k: 'eg', t: 'How a case will look', b: html`<div class="tt eg"><div class="cell">${example(d)}</div></div>` }];
  const all = d.cases.top(), open = all.filter(c => !isDone(c, s) && !isOld(c, s, now)).sort((a, b) => b.col - a.col || order(s, now)(a, b)), today = d.plugin.hunts.all().filter(h => h.date === iso(now).slice(0, 10));
  const text = R.map(r => r.b).join('\n'), gaps = new Map<string, number>(); for (const l of linksIn(text)) if (!l.url) gaps.set(l.name, (gaps.get(l.name) ?? 0) + 1);
  const checks: { n: string; t: string; b: [string, string, string][] }[] = [
    ...all.filter(c => isDone(c, s) && /\d/.test(c.id) && text.includes(c.id) && inHandover(d, c)).map(c => ({ n: c.id, t: 'is closed on your board but still listed.', b: [['Show', 'show', c.id], ['Remove', 'unlist', c.id]] as [string, string, string][] })),
    ...open.filter(c => !inHandover(d, c) && (c.sev === 'Critical' || isLate(c, s, now))).map(c => ({ n: nameOf(c), t: `is ${c.sev === 'Critical' ? 'critical' : 'late'} and not listed.`, b: [['Add', 'addcase', c.path]] as [string, string, string][] })),
    ...[...gaps].map(([n, k]) => ({ n, t: `is a link with no web address${k > 1 ? `, in ${k} places` : ''}. Click it in the table to add one.`, b: [['Show', 'showgap', n]] as [string, string, string][] })),
  ];
  const add = (act: string, off: boolean, a: string, k: string): Html => btn(off ? 'Added' : 'Add', act, { a, k, off, c: 'small', i: off ? 'check' : 'plus' });
  return [
    ...(checks.length ? [{ k: 'check' as Part, c: 'chk', i: 'warning-circle', s: 'Check', n: checks.length, t: 'Check before you send', b: ul(checks.map(({ n, t, b }) => html`<div><p><b>${n}</b> ${t}</p></div><span class="two">${b.map(([l, x, a]) => btn(l, x, { a, k: `ck-${x}-${a}`, c: 'small' }))}</span>`)) }] : []),
    { k: 'cases', n: open.length, t: 'Open cases', b: open.length ? ul(open.map(c => html`${tile(c.kind)}<div><b>${nameOf(c)}</b><p class="dim sm">${c.id ? c.title : c.kind}</p></div>${add('addcase', inHandover(d, c), c.path, `ac-${c.path}`)}`)) : html`<p class="dim">Nothing open on your board.</p>` },
    { k: 'intel', n: today.length, t: "Today's intel", b: today.length ? ul(today.map(x => html`<div><p>${x.title}</p></div>${add('addhunt', huntListed(d, x), x.path, `at-${x.path}`)}`)) : html`<p class="dim">No hunt notes for today yet.</p>` },
  ];
}
const sideHtml = (d: Desk, P: PartOf[]): Html => html`${P.map(p => html`<section class="${p.c} ${d.ho.side === p.k ? 'sel' : ''}"><h2>${p.i ? icon(p.i) : ''}${p.t}</h2>${p.b}</section>`)}`;
const switchHtml = (d: Desk, P: PartOf[]): Html => html`${P.map(p => html`<button type="button" data-do="side" data-a="${p.k}" data-k="sd-${p.k}" class="${p.c ? 'warn' : ''}" aria-expanded="${tf(d.ho.side === p.k)}">${p.i ? icon(p.i) : ''}${p.s ?? p.t}${p.n ? ` ${p.n}` : ''}${icon('caret-down')}</button>`)}`;
/** Redraws only the panel, so the table can still be typed in. */
export function side(d: Desk): void {
  const a = d.root.querySelector<HTMLElement>('.hside'), w = d.root.querySelector<HTMLElement>('.sidesw'); if (!a || !w || d.waiting(() => side(d))) return; const P = parts(d), h = sideHtml(d, P); saying(d);
  if (a.innerHTML !== h.text) d.keep(a, () => fill(a, h)); a.classList.toggle('on', P.some(p => p.k === d.ho.side)); d.keep(w, () => fill(w, switchHtml(d, P)));
}
const word = (d: Desk): string => { const h = d.plugin.ho; return !h.saved ? 'Saving' : h.path ? `Saved in ${h.path.replace(/^.*\//, '').replace(/\.md$/, '')}` : 'Not saved yet'; };
function saying(d: Desk): void { const e = d.root.querySelector('.hosaved'); if (e) e.textContent = word(d); }

export function draw(d: Desk): Html {
  if (!d.plugin.ho.ready) return empty('clipboard-text', 'Opening your last handover', 'This takes a moment when Obsidian starts.');
  const f = d.ho.mode === 'format', P = parts(d);
  return html`<div class="bar">${f ? html`<h2 class="fmth">Handover format</h2>${btn("Use today's rows", 'fmtrows')}${btn('Done', 'mode', { a: 'write', c: 'main' })}` : html`<button type="button" class="btn hasmenu" data-do="newho" data-k="newho" aria-haspopup="menu" aria-expanded="false">New handover${icon('caret-down')}</button>${btn('Edit format', 'mode', { a: 'format' })}${btn('Link', 'link', { i: 'link-simple', x: raw('data-keep title="Add a link where the cursor is, or press Cmd K"') })}<span class="push"></span>${btn('Copy as text', 'copytext')}${btn('Copy handover', 'copyrich', { c: 'main', i: 'copy' })}`}</div>
<div class="sidesw" role="group" aria-label="Beside the table">${switchHtml(d, P)}</div>
<div class="split ho"><div class="hopage scroll" data-s="ho"><div class="hint dim sm"><p>${f ? 'A blank handover starts like this. Words in {brackets} are filled in for you.' : 'Click anywhere in the table to change it. To carry on from a teammate, copy their table in Teams and paste it here.'}</p>${f ? '' : html`<button type="button" class="lk dim hosaved" data-do="honote" data-k="honote" title="Open this handover as a note">${word(d)}</button>`}</div>
<table class="tt ${f ? 'fm' : ''}" aria-label="${f ? 'Handover format' : 'Handover'}"><tbody>${rowsOf(d).map((r, i) => html`<tr><th scope="row"><div class="cell nm" contenteditable="plaintext-only" role="textbox" spellcheck="false" aria-label="Name of row ${i + 1}" data-r="${i}" data-k="h-${i}" data-ph="Row name">${r.h}</div></th><td><div class="cell tx" contenteditable="true" role="textbox" aria-multiline="true" spellcheck="false" aria-label="${r.h || `Row ${i + 1}`}" data-r="${i}" data-k="b-${i}">${cellHtml(r.b, k => d.ho.hot.has(`${i}:${k}`))}</div></td><td class="ctl"><button type="button" class="ib hasmenu" data-do="rowmenu" data-a="${i}" data-k="rw-${i}" aria-haspopup="menu" aria-expanded="false" aria-label="Move or delete ${r.h || 'this row'}">${icon('dots-three-vertical')}</button></td></tr>`)}</tbody></table>
<div class="addrow">${btn('Add a row', 'addrow', { i: 'plus', c: 'small' })}</div></div>
<aside class="hside scroll ${P.some(p => p.k === d.ho.side) ? 'on' : ''}" tabindex="-1" aria-label="Beside the table" data-s="${f ? 'fmtside' : 'hside'}">${sideHtml(d, P)}</aside></div>`;
}
/** Lines that were just added stay lit while they fade, also when the handover is saved and drawn again in that time. */
export function after(d: Desk): void {
  const { hot } = d.ho; if (!hot.size || d.ho.lit === hot) return; d.ho.lit = hot; d.root.querySelector('.tt .hot')?.scrollIntoView({ block: 'center' }); d.root.win.setTimeout(() => { if (d.ho.hot === hot) d.ho.hot = new Set(); }, 3000);
}

const rowMenu: Action = (d, a, el) => {
  const i = +a, n = rowsOf(d).length, name = rowsOf(d)[i]?.h || 'Row', go = (fn: (R: Row[]) => void, m: string, k: string) => steady(d, async () => { await edit(d, () => fn(rowsOf(d)), m); d.focusKey(k); }), shift = (by: number) => (R: Row[]): void => { R.splice(i + by, 0, ...R.splice(i, 1)); };
  d.menu(el, [i > 0 && { t: 'Move up', i: 'arrow-up', go: go(shift(-1), 'Row moved up', `rw-${i - 1}`) }, i < n - 1 && { t: 'Move down', i: 'arrow-down', go: go(shift(1), 'Row moved down', `rw-${i + 1}`) }, { t: 'Add a row below', i: 'plus', go: go(R => { R.splice(i + 1, 0, { h: '', b: '' }); }, 'Row added', `h-${i + 1}`) }, '-', { t: 'Delete row', i: 'trash', go: go(R => { R.splice(i, 1); }, `${name} deleted`, `rw-${Math.max(0, i - 1)}`) }], `Row ${name}`);
};
export const does: Record<string, Action> = {
  side: (d, a) => { d.ho.side = d.ho.side === a ? '' : a as Part; d.draw(); if (d.ho.side) d.root.querySelector<HTMLElement>('.hside')?.focus({ preventScroll: true }); },
  mode: (d, a) => { d.ho.mode = a as 'write' | 'format'; d.ho.side = a === 'format' ? 'words' : ''; d.fallback = a === 'format' ? 'fmtrows' : 'newho'; d.draw(); },
  copyrich: d => copy(d, true), copytext: d => copy(d, false), link: addLink, rowmenu: rowMenu, honote: async d => { await d.plugin.ho.flush(); if (d.plugin.ho.path) await d.plugin.openNote(d.plugin.ho.path); },
  newho: (d, _a, el) => {
    const h = d.plugin.ho, old = h.list().filter(x => x.path !== h.path).slice(0, 5);
    d.menu(el, [{ t: 'Carry over this handover', i: 'arrow-counter-clockwise', go: () => d.act(() => h.fresh(copyRows(h.rows)), 'New handover started from the last one') }, { t: 'Paste a table from Teams', i: 'table', go: () => pasteTable(d) }, { t: 'Start blank from the format', i: 'file', go: () => d.act(() => h.fresh(blankFrom(d.s.format)), 'Started a blank handover') },
      ...(old.length ? ['-' as const, { p: 'Open an earlier one' }, ...old.map(x => ({ t: x.name, i: 'clipboard-text', go: () => h.open(x.path) }))] : [])], 'New handover');
  },
  addrow: async d => { await edit(d, () => { rowsOf(d).push({ h: '', b: '' }); }, 'Row added'); d.focusKey(`h-${rowsOf(d).length - 1}`); },
  fmtrows: d => edit(d, () => { d.s.format = formatFrom(d.plugin.ho.rows, d.s.format); }, 'The format now has the same rows as today'),
  token: (d, a) => { if (cellOf(d.root.doc.getSelection()?.anchorNode)?.matches('.tx')) d.root.doc.execCommand('insertText', false, a); else d.toast('Click in the table first, where the word should go'); },
  addcase: (d, a) => { const c = d.cases.get(a); return c && addCase(d, c); }, addhunt: (d, a) => { const x = d.plugin.hunts.get(a); return x && addHunt(d, x); },
  unlist: (d, a) => edit(d, () => removeCase(d.plugin.ho.rows, d.s.format, a), `${a} taken out of the handover`),
  show: (d, a) => { const k = linesOf(d.plugin.ho.rows, d.s.format, a); if (k) light(d, k); d.draw(); },
  showgap: (d, a) => { d.ho.hot = new Set(); d.plugin.ho.rows.forEach((r, i) => r.b.split('\n').forEach((l, j) => { if (l.includes(`[${a}]()`)) d.ho.hot.add(`${i}:${j}`); })); d.draw(); },
};
