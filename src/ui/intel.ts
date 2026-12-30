/** The daily hunt notes, as Claude's workflow writes them: one at a time to read, or all of them as the tracker's table. */
import type { Hunt } from '../intel/parse.ts';
import { undone } from '../intel/parse.ts';
import { STATES, colKey, items, stateOf, type Line, type State } from '../intel/tracker.ts';
import { refang, typeOf } from '../lookup/ioc.ts';
import { DAY, day, iso, many } from '../util.ts';
import { empty, pick, sevTag } from './bits.ts';
import type { Action, Desk, Item } from './desk.ts';
import { addHunt, huntListed } from './handover.ts';
import { missing, warn } from './folders.ts';
import { Html, btn, esc, html, icon, md, raw, tf } from './html.ts';
import { toLookup } from './lookup.ts';

const FILTERS = ['All', 'Unread', 'High and above'] as const; type Filter = typeof FILTERS[number];
const VIEWS = [['Reader', 'newspaper'], ['Table', 'table']] as const;
export const fresh = () => ({
  q: '', fil: 'All' as Filter, state: '' as State | '', path: '', all: {} as Record<string, boolean>, more: 1,
  /** A hunt was opened from the table. The table is still the chosen view, and at is where it was scrolled to. */
  peek: false, at: null as [number, number] | null, sort: 'date', down: true, wide: {} as Record<string, boolean>,
});
const asTable = (d: Desk): boolean => d.s.intelView === 'Table' && !d.intel.peek;
const value = (i: string[]): string => (i[1] ?? '').replace(/`/g, '').trim(), usable = (x: Hunt): string[] => x.ioc.map(value).filter(v => typeOf(refang(v)));
const group = (date: string): string => { const t = Date.now(); return !date ? 'No date' : date === iso(t).slice(0, 10) ? 'Today' : date === iso(t - DAY).slice(0, 10) ? 'Yesterday' : day(date); };
const now = (d: Desk): Hunt | undefined => d.plugin.hunts.get(d.intel.path);

/** In the reader the open hunt stays in the list of unread ones, although opening it marked it as read. */
const fits = (d: Desk, h: Hunt | null, sev: string): boolean => d.intel.fil === 'All' || (d.intel.fil === 'Unread' ? !!h && (!d.plugin.hunts.isRead(h) || (h.path === d.intel.path && !asTable(d))) : /critical|high/i.test(sev));
const inState = (d: Desk, t: string): boolean => !d.intel.state || stateOf(t) === d.intel.state;
// Indicators are written defanged and joined with other words, so both sides are put back the same way before comparing.
const norm = (t: string): string => refang(t).replace(/hxxp/gi, 'http').toLowerCase();
const has = (d: Desk, t: string[]): boolean => { const q = norm(d.intel.q).trim(); return !q || norm(t.join(' ')).includes(q); };
/** The Reader has this hunt in its list. */
const listed = (d: Desk, i: Hunt): boolean => fits(d, i, i.sev) && inState(d, d.plugin.hunts.status(i)) && has(d, [i.title, i.src, ...i.sum, ...i.ioc.map(value), ...i.att.map(a => `${a[1]} ${a[2]}`)]);

export function draw(d: Desk): Html {
  const st = d.intel, { hunts } = d.plugin, all = hunts.all(); if (!hunts.ready) return empty('newspaper', 'Reading your hunt notes', 'This takes a moment the first time.');
  const table = asTable(d), lost = missing(d, 'hunts');
  if (!all.length && !(table && hunts.lines().length)) return empty('newspaper', lost ? 'The hunts folder is not there' : 'No hunt notes yet', lost ? `The settings say ${d.s.hunts}, and this vault has no folder with that name.` : `They are read from ${d.s.hunts}. When a new one is added there, it shows up here by itself. The folder can be changed in the plugin's settings.`, warn(d, 'hunts'));
  const bar = html`<div class="bar ibar"><div class="find">${icon('magnifying-glass')}<input type="search" data-find data-k="iq" placeholder="Find a hunt or indicator" aria-label="Find a hunt or indicator" value="${st.q}"><kbd>/</kbd></div><div class="fil" role="group" aria-label="Filter intel">${FILTERS.map(f => html`<button type="button" data-do="ifil" data-a="${f}" data-k="ifil-${f}" aria-pressed="${tf(f === st.fil)}">${f}</button>`)}</div>${pick('istate', [['', 'Any status'], ...STATES.map((s): [string, string] => [s, `${say(s)} (${all.filter(h => hunts.state(h) === s).length})`])], st.state, 'Status', { c: 'edged istate' })}${warn(d, 'hunts') || warn(d, 'tracker')}
${table ? html`${btn(html`Columns${icon('caret-down')}`, 'icols', { c: 'hasmenu', x: raw('aria-haspopup="menu" aria-expanded="false"') })}${btn(html`<span class="t">Copy table</span>`, 'icopy', { i: 'copy', x: raw('aria-label="Copy table"') })}` : ''}<div class="seg" role="group" aria-label="Show as">${VIEWS.map(([v, i]) => html`<button type="button" data-do="iview" data-a="${v}" data-k="iview-${v}" aria-pressed="${tf((v === 'Table') === table)}" aria-label="${v}">${icon(i)}<span class="t">${v}</span></button>`)}</div></div>`;
  const none = html`<p class="empty">No hunts match${st.q ? ` "${st.q}"` : ''}. <button type="button" class="lk" data-do="iclear" data-k="iclear">Clear</button></p>`;
  if (table) return html`${bar}${grid(d, rowsOf(d), none)}`;
  const show = all.filter(i => listed(d, i));
  if (show.length && !show.some(i => i.path === st.path)) st.path = show[0].path; const x = show.length ? now(d) : undefined; if (x) hunts.markRead(x);
  const cap = st.more * 60, list = show.slice(0, cap), days = [...new Set(list.map(i => group(i.date)))];
  return html`${bar}<div class="split intel"><div class="il"><div class="scroll" data-s="il">${days.map(g => { const L = list.filter(i => group(i.date) === g); return html`<h2>${g}<span class="num">${L.length}</span></h2>${L.map(i => { const old = hunts.isRead(i), is = hunts.state(i); return html`<button type="button" class="ti ${old ? '' : 'new'} ${is === 'Closed' ? 'shut' : ''}" data-do="hunt" data-a="${i.path}" data-k="ti-${i.path}" data-sev="${i.sev}"${i === x ? raw(' aria-current="true"') : ''}><span class="dot"></span><b>${i.title}${old ? '' : raw('<span class="vh"> (unread)</span>')}</b><div>${sevTag(i.sev)}${is === 'Open' ? '' : stateTag(is)}<span>${i.src}</span></div></button>`; })}`; })}${show.length ? '' : none}${show.length > cap ? btn(`Show more of ${show.length - cap}`, 'imore', { c: 'small' }) : ''}</div></div>
${x ? article(d, x) : empty('newspaper', 'Nothing to show', 'Clear the search or the filter to see your hunts again.')}</div>`;
}

/* ── the status ── */
const LOOK: Record<State, [cls: string, icon: string]> = { Open: ['idle', 'circle'], 'In Progress': ['risk', 'hourglass-medium'], Closed: ['ok', 'check-circle'] }, say = (s: State): string => s === 'In Progress' ? 'In progress' : s;
const stateTag = (s: State): Html => html`<span class="st ${LOOK[s][0]}">${icon(LOOK[s][1])}${say(s)}</span>`;
async function setState(d: Desk, h: Hunt | undefined, to: State): Promise<void> {
  const was = h && d.plugin.hunts.state(h); if (!h || was === to) return; await d.act(() => d.plugin.hunts.setStatus(h, to), to === 'Closed' ? 'Hunt closed' : to === 'In Progress' ? 'Hunt is in progress' : 'Hunt is open again');
}
function stateMenu(d: Desk, path: string, from: HTMLElement, more: Item[] = []): void {
  const h = d.plugin.hunts.get(path); if (h) d.menu(from, [...more, ...STATES.map(s => ({ t: say(s), on: d.plugin.hunts.state(h) === s, go: () => setState(d, h, s) })), '-', { t: 'Open hunt note', i: 'note-pencil', go: () => d.plugin.openNote(path) }], `Status of ${h.title}`);
}
/** A right click on a hunt, in the list or in the table. */
export function watch(d: Desk, el: HTMLElement): void {
  el.addEventListener('contextmenu', e => {
    const on = e.target as Element, t = d.tab === 'Intel' ? on.closest<HTMLElement>('.ti,.trk tbody tr') : null; if (!t) return; e.preventDefault(); e.stopPropagation();
    // in the table the menu also copies: what is selected, the cell that was clicked, or the row
    const td = on.closest<HTMLElement>('td'), picked = String(d.root.win.getSelection()).trim(), flat = (c: HTMLElement): string => c.innerText.replace(/\s+/g, ' ').trim();
    const copy: Item[] = td ? [{ t: picked ? 'Copy selection' : 'Copy cell', i: 'copy', go: () => d.copy(picked || td.innerText.trim(), 'Copied') }, { t: 'Copy row', i: 'table', go: () => d.copy([...t.children].map(c => flat(c as HTMLElement)).join('\t'), 'Row copied') }] : [];
    if (t.dataset.a) stateMenu(d, t.dataset.a, t.matches('.ti') ? t : t.querySelector<HTMLElement>('.stb') ?? t, copy.length ? [...copy, '-' as const] : []); else d.menu(t, copy, 'Copy');
  });
}
export function change(d: Desk, e: Event): void { const t = e.target as HTMLSelectElement; if (t.dataset.f === 'istate') { d.intel.state = t.value as State | ''; d.intel.more = 1; d.draw(); } }

/* ── the tracker as a table. The columns, their names and their order are the tracker's own ── */
/** Widths in pixels, chosen so that every column fits in a full window. The columns that are not here share what is left. */
const WIDE: Record<string, number> = { date: 100, severity: 84, status: 118, source: 126, 'threat type': 130, 'hunt type': 86, 'incident link': 102, iocs: 186, cve: 148, reference: 146, 'hunt note': 146 }, REST = 252;
const RANK = ['', 'Low', 'Medium', 'High', 'Critical'], sevOf = (t: string): string => RANK.find(r => r && t.toLowerCase().startsWith(r.toLowerCase())) ?? '';
const STATE: [RegExp, string, string][] = [[/^closed|^done/i, 'ok', 'check-circle'], [/progress/i, 'risk', 'hourglass-medium'], [/./, 'idle', 'circle']];
const cols = (d: Desk): [key: string, label: string][] => d.plugin.hunts.cols().map((c): [string, string] => [colKey(c), c.replace(/\s*\(.*\)$/, '')]).filter(([k]) => !d.s.intelHide.includes(k));
/** A cell of the table. A status or severity that the tracker leaves empty is the one of the hunt note, as in the Reader. */
const val = (l: Line, k: string): string => l.v[k] || (k === 'status' ? l.hunt?.status : k === 'severity' ? l.hunt?.sev : '') || '';
function rowsOf(d: Desk): Line[] {
  const { sort: k, down } = d.intel, rank = (l: Line): string => k === 'date' ? l.date : k === 'severity' ? String(RANK.indexOf(sevOf(val(l, k))) || '') : ((k === 'hunt note' ? l.hunt?.title : undefined) ?? val(l, k)).toLowerCase();
  return d.plugin.hunts.lines().filter(l => fits(d, l.hunt, val(l, 'severity')) && inState(d, val(l, 'status')) && has(d, [l.hunt?.title ?? '', ...Object.values(l.v)])).sort((a, b) => { const x = rank(a), y = rank(b); return (!x !== !y ? (x ? -1 : 1) : (down ? -1 : 1) * x.localeCompare(y, 'en', { numeric: true })) || b.date.localeCompare(a.date); }); // empty cells stay at the end
}
function few(d: Desk, L: string[], id: string): Html {
  const all = d.intel.wide[id], n = L.length > 4 && !all ? 3 : L.length;
  return html`${L.slice(0, n).map(v => html`<button type="button" class="chip" data-do="icp" data-a="${v}" title="Copy ${v}">${v}</button>`)}${L.length > 4 ? html`<button type="button" class="lk sm" data-do="iwide" data-a="${id}" data-k="w-${id}">${all ? 'Show less' : `${L.length - n} more`}</button>` : ''}`;
}
function cell(d: Desk, l: Line, k: string): Html {
  const t = val(l, k), h = l.hunt;
  if (k === 'date') return html`<span class="num">${group(l.date)}</span>`; if (k === 'severity') { const v = sevOf(t); return v ? sevTag(v) : html`${t}`; }
  if (k === 'status') { const s = STATE.find(x => x[0].test(t)); const body = s ? html`<span class="st ${s[1]}">${icon(s[2])}${t}</span>` : html``; return h ? html`<button type="button" class="stb hasmenu" data-do="istatus" data-a="${h.path}" data-k="is-st-${l.id}" aria-haspopup="menu" aria-expanded="false" title="Change the status"><span class="vh">Status: </span>${s ? body : 'Set'}${icon('caret-down')}</button>` : body; }
  if (k === 'iocs') return few(d, items(t), `${l.id}:i`); if (k === 'cve') return few(d, t.split(/[\s,;]+/).filter(Boolean), `${l.id}:c`);
  if (k === 'reference') { const L = t.match(/https?:\/\/[^\s,;)\]>]+/g); return L ? html`${L.map(u => html`<button type="button" class="lk" data-do="url" data-a="${u}" title="${u}">${raw(esc(u.replace(/^https?:\/\/(www\.)?/, '').replace(/\/.*$/, '')).replace(/\./g, '<wbr>.'))}</button>`)}` : html`${t}`; }
  if (k === 'incident link') { const id = t.match(/\b(?:RQ|AKAM)[\w-]*\d/)?.[0], c = id ? d.cases.all().find(x => x.id === id) : null; return c ? html`<button type="button" class="lk" data-do="open" data-a="${c.path}" data-k="io-${l.id}">${id}</button>` : md(t); }
  if (k === 'hunt note') return h ? html`<button type="button" class="lk" data-do="hunt" data-a="${h.path}" data-k="ih-${l.id}">${h.title}${d.plugin.hunts.isRead(h) ? '' : raw('<span class="vh"> (unread)</span>')}</button>` : md(t);
  return md(t);
}
function grid(d: Desk, L: Line[], none: Html): Html {
  const st = d.intel, C = cols(d), cap = st.more * 60;
  const wide = (k: string): number | undefined => L.length && L.every(l => !val(l, k).trim()) ? Math.min(WIDE[k] ?? 88, 88) : WIDE[k], min = C.reduce((n, [k]) => n + (wide(k) ?? REST), 0); // an empty column only needs its heading
  return html`<div class="trk scroll" data-s="it" tabindex="-1"><table style="min-width:${min}px"><colgroup>${C.map(([k]) => html`<col${wide(k) ? html` style="width:${wide(k)}px"` : ''}>`)}</colgroup><thead><tr>${C.map(([k, t]) => html`<th scope="col"${k === st.sort ? html` aria-sort="${st.down ? 'descending' : 'ascending'}"` : ''}><button type="button" data-do="isort" data-a="${k}" data-k="is-${k}">${t}${k === st.sort ? icon(st.down ? 'arrow-down' : 'arrow-up') : ''}</button></th>`)}</tr></thead>
<tbody>${L.slice(0, cap).map(l => { const h = l.hunt, fresh = !!h && !d.plugin.hunts.isRead(h); return html`<tr class="${l.off ? 'off' : ''} ${fresh ? 'new' : ''}" data-sev="${sevOf(val(l, 'severity'))}"${h ? html` data-do="hunt" data-a="${h.path}"` : ''}>${C.map(([k]) => html`<td data-c="${k}">${cell(d, l, k)}</td>`)}</tr>`; })}</tbody></table>${L.length ? '' : none}${L.length > cap ? btn(`Show more of ${L.length - cap}`, 'imore', { c: 'small' }) : ''}</div>`;
}
/** The rows on the screen as a table for Teams or Excel. Excel is told that every cell is text, so a date or a value that starts with = stays as it is. */
function copyTable(d: Desk): Promise<void> {
  const C = cols(d), L = rowsOf(d), one = (t: string): string => t.replace(/\s+/g, ' ').trim();
  const plain = (l: Line, k: string): string => k === 'hunt note' ? l.hunt?.title ?? '' : k === 'date' && l.date ? l.date.split('-').reverse().join('/') : val(l, k).replace(/\*\*|`/g, '');
  const page = `<table border="1" cellspacing="0" cellpadding="6" style="border-collapse:collapse"><thead><tr>${C.map(c => `<th align="left" valign="top">${esc(c[1])}</th>`).join('')}</tr></thead><tbody>${L.map(l => `<tr>${C.map(([k]) => { const t = esc(plain(l, k)); return `<td valign="top" style="mso-number-format:'\\@'">${l.off ? `<s>${t}</s>` : t || '&nbsp;'}</td>`; }).join('')}</tr>`).join('')}</tbody></table>`;
  return d.copyTable(page, [C.map(c => c[1]), ...L.map(l => C.map(([k]) => one(plain(l, k))))].map(r => r.join('\t')).join('\n'), `${many(L.length, 'row')} copied. Paste ${L.length === 1 ? 'it' : 'them'} into Teams or Excel`);
}

/* ── one hunt ── */
function article(d: Desk, x: Hunt): Html {
  const all = d.intel.all[x.path], open = (f: string): string | null => d.plugin.hunts.byName(f), M = (t: string): Html => md(t, open), listed = huntListed(d, x), ok = usable(x).length;
  const sec = (id: string, ic: string, t: string, body: Html | '', acts: Html | '' = ''): Html | '' => body ? html`<section data-part="${id}"><h3>${icon(ic)}${t}${acts ? html`<span class="acts">${acts}</span>` : ''}</h3>${body}</section>` : '', kv = (L: string[][]): Html | '' => L.length ? html`<dl class="kv">${L.map(k => html`<dt>${M(k[0])}</dt><dd>${M(k[1] ?? '')}</dd>`)}</dl>` : '';
  const parts = ([['sum', 'What happened', x.sum.length], ['imp', 'Affects us?', x.imp || x.rel.length], ['did', 'Checks', x.done.length], ['key', 'Key details', x.key.length], ['ioc', 'Indicators', x.ioc.length || x.none.length], ['att', 'Techniques', x.att.length], ['q', 'Queries', x.q.length]] as [string, string, unknown][]).filter(p => p[2]);
  return html`<article class="art scroll" data-s="art-${x.path}" data-sev="${x.sev}"><header class="band"><div class="meta">${sevTag(x.sev)}<span class="dim">${x.date ? `${day(x.date)}, ` : ''}${x.src}</span></div><h2>${x.title}</h2><div class="acts"><div class="seg states" role="radiogroup" aria-label="Status of this hunt">${STATES.map(s => html`<button type="button" role="radio" aria-checked="${tf(s === d.plugin.hunts.state(x))}" data-do="iset" data-a="${s}" data-k="iset-${s}">${icon(LOOK[s][1])}${say(s)}</button>`)}</div>${btn('Open hunt note', 'note', { a: x.path, c: 'main', i: 'note-pencil' })}${btn(listed ? 'In the handover' : 'Add to handover', 'addti', { i: listed ? 'check' : 'clipboard-text', off: listed })}${x.url ? btn('Open article', 'url', { a: x.url, i: 'arrow-square-out' }) : ''}</div></header>
<div class="toc" role="group" aria-label="Jump to">${parts.map(p => html`<button type="button" data-do="jump" data-a="${p[0]}" data-k="j-${p[0]}">${p[1]}${p[0] === 'ioc' && x.ioc.length ? ` ${x.ioc.length}` : p[0] === 'q' ? ` ${x.q.length}` : ''}</button>`)}</div>
<div class="body">${sec('sum', 'newspaper', 'What happened', x.sum.length ? html`${x.sum.map(p => html`<p class="lead">${M(p)}</p>`)}` : '')}
${sec('imp', 'shield-check', 'Does it affect us?', x.imp || x.rel.length ? html`${x.imp ? html`<p class="say">${M(x.imp)}</p>` : ''}${kv(x.rel)}` : '')}
${sec('did', 'list-checks', 'What has been checked', x.done.length ? html`<ul class="did">${x.done.map(t => { const no = undone(t); return html`<li class="${no ? 'no' : 'yes'}">${icon(no ? 'hourglass-medium' : 'check-circle')}<span>${no ? raw('<span class="vh">Still open: </span>') : ''}${M(t)}</span></li>`; })}</ul>` : '')}
${sec('key', 'clipboard-text', 'Key details', kv(x.key))}
${sec('ioc', 'crosshair', x.ioc.length ? `Indicators (${x.ioc.length})` : 'Indicators', x.ioc.length ? html`<table class="tbl"><thead><tr><th scope="col">Type</th><th scope="col">Value</th><th scope="col">Context</th><th><span class="vh">Actions</span></th></tr></thead><tbody>${(all ? x.ioc : x.ioc.slice(0, 8)).map((i, k) => { const v = value(i); return html`<tr><td>${i[0].replace(/^Hash \((.*)\)$/, '$1')}</td><td class="mono">${v}</td><td>${M(i[2] ?? '')}</td><td><button type="button" class="ib" data-do="cpone" data-a="${k}" data-k="c1-${k}" aria-label="Copy ${v}" title="Copy">${icon('copy')}</button>${typeOf(refang(v)) ? html`<button type="button" class="ib" data-do="lkone" data-a="${k}" data-k="l1-${k}" aria-label="Look up ${v}" title="Look up">${icon('magnifying-glass')}</button>` : ''}</td></tr>`; })}</tbody></table>${x.ioc.length > 8 ? html`<button type="button" class="lk up" data-do="iocall" data-k="iocall">${all ? 'Show the first 8' : `Show all ${x.ioc.length}`}</button>` : ''}${x.none.map(i => i[2] ? html`<p class="dim up">${i[0]}: ${M(i[2])}</p>` : '')}` : x.none.length ? html`<p>No indicators have been published. ${x.none.map(i => html`${M(i[2] ?? '')} `)}</p>` : '', x.ioc.length ? html`${btn('Copy all', 'cpioc', { c: 'small', i: 'copy' })}${ok ? btn(`Look up ${ok}`, 'lkioc', { c: 'small', i: 'magnifying-glass' }) : ''}` : '')}
${sec('att', 'target', 'Attack techniques', x.att.length ? html`<ul class="atts">${x.att.map(a => html`<li><b>${a[1]}</b>${a[2]}<span>${a[0]}</span></li>`)}</ul>` : '')}
${sec('q', 'code', `Hunting queries (${x.q.length})`, x.q.length ? html`${x.q.map((q, i) => html`<div class="qy"><details><summary data-k="qs-${x.path}-${i}">${icon('caret-down')}${q[0]}</summary><pre tabindex="0">${q[1]}</pre></details>${btn('Copy', 'cpq', { a: i, c: 'small', i: 'copy', x: html`aria-label="Copy ${q[0]}"` })}</div>`)}` : '')}</div></article>`;
}
export function badge(d: Desk): Html | '' { const n = d.plugin.hunts.unread(); return n ? html`<span class="badge" title="${n} unread"><span class="vh">, </span>${n}<span class="vh"> unread</span></span>` : ''; }
export function input(d: Desk, e: Event): void { const t = e.target as HTMLInputElement; if (t.dataset.k === 'iq') { d.intel.q = t.value; d.intel.more = 1; d.draw(); } }
export function key(d: Desk, e: KeyboardEvent): boolean { if (e.key !== 'Escape' || (e.target as HTMLElement).dataset.k !== 'iq' || !d.intel.q) return false; d.intel.q = ''; d.draw(); return true; }
/** After going back to the table it is where it was left. */
export function after(d: Desk): void { const st = d.intel, e = st.at && asTable(d) ? d.root.querySelector('.trk') : null; if (e) { [e.scrollTop, e.scrollLeft] = st.at!; st.at = null; } }
const leave = (d: Desk): void => { const e = asTable(d) ? d.root.querySelector('.trk') : null; if (e) d.intel.at = [e.scrollTop, e.scrollLeft]; };
/** Shows more. When the button is gone after that, the keyboard goes on from the first one that is new. */
function more(d: Desk): void {
  const all = (): HTMLElement[] => [...d.root.querySelectorAll<HTMLElement>('.il .ti,.trk tbody tr')], n = all().length; d.intel.more++; d.draw();
  const e = d.root.doc.activeElement === d.root.doc.body ? all()[n] : null; (e?.matches('tr') ? e.querySelector<HTMLElement>('button') : e)?.focus();
}
export const does: Record<string, Action> = {
  hunt: (d, a, el) => {
    const sel = d.root.win.getSelection(); if (!d.plugin.hunts.get(a) || (String(sel) && el.contains(sel!.anchorNode))) return; // text in it was selected, so it was not a click
    // in the table, a hunt opens as its note right away, and the table stays as it is
    if (el.closest('.trk')) { d.plugin.hunts.markRead(d.plugin.hunts.get(a)!); d.draw(); return d.plugin.openNote(a); }
    leave(d); d.intel.path = a; d.intel.peek = d.s.intelView === 'Table'; if (d.tab !== 'Intel' || !listed(d, d.plugin.hunts.get(a)!)) Object.assign(d.intel, { q: '', fil: 'All', state: '' }); // a link leads to its hunt, also when the search or a filter hides it
    if (d.tab !== 'Intel') d.go('Intel'); else d.draw();
  },
  istatus: (d, a, el) => stateMenu(d, a, el), iset: (d, a) => setState(d, now(d), a as State),
  iview: (d, a) => { leave(d); d.intel.peek = false; if (d.s.intelView !== a) { d.s.intelView = a; d.plugin.save(); } d.draw(); },
  isort: (d, a) => { const st = d.intel; if (st.sort === a) st.down = !st.down; else Object.assign(st, { sort: a, down: a === 'date' || a === 'severity' }); d.draw(); },
  icols: (d, _, el) => d.menu(el, () => [...d.plugin.hunts.cols().map(c => { const k = colKey(c), off = d.s.intelHide.includes(k); return { t: c.replace(/\s*\(.*\)$/, ''), on: !off, stay: true, go: () => { const { s } = d; if (!off && cols(d).length < 2) return; s.intelHide = off ? s.intelHide.filter(x => x !== k) : [...s.intelHide, k]; d.plugin.save(); d.draw(); } }; }), '-' as const, { t: 'Open the tracker note', i: 'note-pencil', go: () => d.plugin.openNote(d.s.tracker) }], 'Columns'),
  icopy: d => copyTable(d), icp: (d, a) => d.copy(a, 'Copied'), iwide: (d, a) => { d.intel.wide[a] = !d.intel.wide[a]; d.draw(); },
  ifil: (d, a) => { d.intel.fil = a as Filter; d.intel.more = 1; d.draw(); }, iclear: d => { Object.assign(d.intel, { q: '', fil: 'All', state: '' }); d.fallback = 'iq'; d.draw(); }, imore: more,
  jump: (d, a) => {
    const to = d.root.querySelector<HTMLElement>(`[data-part="${a}"]`), art = to?.closest<HTMLElement>('.art'); if (!to || !art) return;
    art.scrollTo({ top: art.scrollTop + to.getBoundingClientRect().top - art.getBoundingClientRect().top - (art.querySelector<HTMLElement>('.toc')?.offsetHeight ?? 0), behavior: d.root.win.matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
  },
  addti: d => { const x = now(d); return x && addHunt(d, x); }, iocall: d => { d.intel.all[d.intel.path] = !d.intel.all[d.intel.path]; d.draw(); },
  cpioc: d => { const x = now(d); return x && d.copy(x.ioc.map(value).join('\n'), `${x.ioc.length} copied`); }, cpone: (d, a) => { const x = now(d); return x && d.copy(value(x.ioc[+a]), 'Copied'); }, cpq: (d, a) => { const x = now(d); return x && d.copy(x.q[+a][1], 'Query copied'); },
  lkone: (d, a) => { const x = now(d); if (x) toLookup(d, [value(x.ioc[+a])]); }, lkioc: d => { const x = now(d); if (x) toLookup(d, usable(x)); },
};
