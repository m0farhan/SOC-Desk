import { copyPart } from './aids.ts';
/** The board: every case note as a card, in columns by status. */
import { real } from '../cases/iocs.ts';
import { KINDS, STEPS, VERDICTS, idOf, moveFields, nameOf, type Case } from '../cases/model.ts';
import { isDone, isLate, isOld, isSoon, live, madeAt, newCase, order } from '../cases/state.ts';
import type { Clock } from '../cases/sla.ts';
import type { CaseStore, Undo } from '../cases/store.ts';
import type { Settings } from '../settings.ts';
import { day, iso, many, stamp } from '../util.ts';
import { avatars, empty, head, pick, said, sevTag, tile } from './bits.ts';
import type { Action, Desk, Tab } from './desk.ts';
import { addCase, inHandover } from './handover.ts';
import { columns, foldButton, foldOf, pickCol, placeItems, placeOf, shelve, strip, tucked, widths, reshelve, wasShelved } from './columns.ts';
import { warn } from './folders.ts';
import { Html, btn, html, icon, raw, tf } from './html.ts';
import { deleteItem, partItems, short } from './parts.ts';
import { Ticket, takeKept, openTicket } from './ticket.ts';
import { Win } from './win.ts';

type Filter = 'all' | 'soon' | 'late' | 'high' | 'free';
export const fresh = () => ({ q: '', fil: 'all' as Filter, open: {} as Record<number, boolean>, more: {} as Record<number, number>, col: -1, moved: '' });
const FILTERS: Record<Filter, [label: string, test: (c: Case, s: Settings, now: number) => boolean, colour?: string]> = {
  all: ['All', () => true], soon: ['Due soon', isSoon, '--med'], late: ['Late', isLate, '--crit'],
  high: ['High and above', c => c.sev === 'Critical' || c.sev === 'High'], free: ['Unassigned', c => !c.who.length],
};

/* a column has one of five looks: the first one, the second one, waiting, done, and the archive */
const HEX = '<path d="M8 1.6 13.6 4.8v6.4L8 14.4 2.4 11.2V4.8z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>';
export const GLYPH = ['', '<path d="M8 4.2v7.6l3.3-1.9V6.1z" fill="currentColor"/>', '<path d="M6.4 5.8v4.4M9.6 5.8v4.4" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>', '<path d="m5.5 8.1 1.8 1.8 3.3-3.5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>', '<path d="M5.4 8h5.2" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>'].map(g => raw(`<svg viewBox="0 0 16 16" aria-hidden="true">${HEX}${g}</svg>`));
export const tone = (i: number, s: Settings): number => !s.statuses[i] ? 4 : s.statuses[i].done ? 3 : Math.min(i, 2);
const HINTS = ['Nothing waiting. Press New case to add one.', 'Nothing in progress. Drag a case here when you start on it.', 'You are not waiting on anyone.', 'Nothing closed today.', 'The archive is empty.'];

const ring = (c: Clock): Html => html`<span class="ring"><svg class="r" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.6"/><circle cx="12" cy="12" r="10.6" pathLength="100" stroke-dasharray="${c.end || c.late ? 100 : Math.round(c.share * 100)} 100"/></svg>${icon(c.end ? (c.late ? 'x' : 'check') : 'pulse')}</span>`;
function card(d: Desk, c: Case, now: number): Html {
  const { s } = d, k = live(c, s, now), done = isDone(c, s), known = c.kind in KINDS ? c.kind : 'Other', up = d.cases.parentOf(c), P = d.cases.parts(c);
  const left = k ? html`<span class="sla ${k.off ? 'idle off' : k.cls}" data-sla="${c.path}" title="${k.label} target: ${k.target}. Due ${stamp(iso(k.due))} UTC.">${k.off ? '' : ring(k)}<span>${k.short}</span></span>`
    : !c.sev && !done && c.incident ? html`<button type="button" class="nover" data-do="fix" data-a="${c.path}" data-field="sev" data-k="fs-${c.path}">Set severity</button>` : raw('<span class="sla idle off">No SLA</span>');
  const right = !done ? html`<span class="prog"><span class="vh">Step ${Math.min(c.step + 1, 4)} of 4: </span><i aria-hidden="true">${STEPS.map((_, i) => html`<s class="${i < c.step ? 'f' : i === c.step ? 'now' : ''}"></s>`)}</i>${STEPS[Math.min(c.step, 3)]}</span>`
    : c.verdict ? html`<span class="res">${said(c.verdict)}</span>` : !c.incident ? raw('<span class="res">Closed</span>') : html`<button type="button" class="nover" data-do="fix" data-a="${c.path}" data-field="verdict" data-k="fv-${c.path}">Set verdict</button>`;
  return html`<article class="case ${done ? 'done' : ''} ${d.board.moved === c.path ? 'moved' : ''}" draggable="true" data-n="${c.path}" data-sev="${c.sev}">${tile(known)}<span class="id">${c.id || 'No number'}</span>${sevTag(c.sev)}${avatars(c.who)}
<h3><button type="button" class="open" data-do="open" data-a="${c.path}" data-k="open-${c.path}">${c.title || 'Untitled case'}</button></h3>
<p class="c2">${known}, ${madeAt(c) ? html`<span class="cw">created </span>${day(madeAt(c))}` : 'no created date'}${up ? html`, part of ${short(up)}` : ''}${P.length ? html`, ${P.filter(p => isDone(p, s)).length} of ${P.length} subtasks done` : ''}</p><button type="button" class="ib more hasmenu" data-do="more" data-a="${c.path}" data-k="more-${c.path}" aria-haspopup="menu" aria-expanded="false" aria-label="More for ${nameOf(c)}">${icon('dots-three-vertical')}</button>
<div class="c3">${left}${right}</div></article>`;
}

export function draw(d: Desk): Html {
  if (!d.cases.ready) return empty('kanban', 'Reading your case notes', 'This takes a moment when Obsidian starts.');
  if (reshelve(d.s, d.cases.all())) d.plugin.save();
  const { s, board: b } = d, now = Date.now(), all = d.cases.top(), open = all.filter(c => !isDone(c, s) && !isOld(c, s, now)), q = b.q.trim().toLowerCase(), qv = real(q), narrow = !!q || b.fil !== 'all', by = order(s, now);
  const hit = (c: Case): boolean => (b.fil === 'all' || !isDone(c, s)) && FILTERS[b.fil][1](c, s, now) && (!q || [c.id, c.title, c.full, c.kind, c.sev, c.verdict, c.rule, ...c.tags, ...c.who].join(' ').toLowerCase().includes(q) || c.iocs.some(i => real(i.value).toLowerCase().includes(qv)) || d.cases.parts(c).some(p => p.full.toLowerCase().includes(q))), shown = all.filter(hit);
  const C = columns(s), lists = C.map(x => shown.filter(c => placeOf(s, 'Board', c, now) === x.at).sort(by)), folds = C.map(c => foldOf(s, 'Board', c, !!q && lists[c.at].length > 0)); b.col = pickCol(C, b.col, i => open.some(c => c.col === i)); // a narrow pane shows one column, and starts where the work is
  return html`<div class="bar"><div class="find">${icon('magnifying-glass')}<input type="search" data-find data-k="q" placeholder="Find a case" aria-label="Find a case" value="${b.q}"><kbd>/</kbd></div>
<div class="fil" role="group" aria-label="Filter cases" data-s="fil">${(Object.keys(FILTERS) as Filter[]).map(k => { const [t, f, c] = FILTERS[k], n = k === 'all' ? -1 : all.filter(x => !isDone(x, s) && f(x, s, now)).length; return html`<button type="button" data-do="fil" data-a="${k}" data-k="fil-${k}" aria-pressed="${tf(k === b.fil)}">${t}${n < 0 ? '' : html`<b ${n && c ? html`style="--hx:var(${c})"` : ''}>${n}</b>`}</button>`; })}${narrow ? raw('<button type="button" data-do="clear" data-k="clear">Clear</button>') : ''}</div>
${warn(d, 'cases')}${d.cases.broken.size ? html`<button type="button" class="nover" data-do="unread" data-k="unread">${icon('warning')}${many(d.cases.broken.size, 'note')} cannot be read</button>` : ''}${btn('New case', 'new', { c: 'main', i: 'plus' })}</div>
<div class="colsw" role="group" aria-label="Column">${C.map(({ at: i, ...x }) => html`<button type="button" data-do="col" data-a="${i}" data-k="col-${i}" data-tone="${tone(i, s)}" aria-pressed="${tf(i === b.col)}">${GLYPH[tone(i, s)]}${x.label.replace(' Response', '')} ${lists[i].length}</button>`)}</div>
<div class="cols" data-s="cols" style="--cols:${widths(folds)}">${C.map(col => {
    const { at: i, ...x } = col, L = lists[i], aside = q || x.done ? [] : L.filter(c => isOld(c, s, now)), main = L.filter(c => !aside.includes(c)), op = !!b.open[i], cap = (b.more[i] || 1) * 50;
    const list = (L: Case[], k: string): Html => html`${L.slice(0, cap).map(c => card(d, c, now))}${L.length > cap ? html`<button type="button" class="btn" data-do="more50" data-a="${i}" data-k="m50-${i}${k}">Show ${Math.min(50, L.length - cap)} more of ${L.length - cap}</button>` : ''}`;
    return html`<section class="col ${folds[i] === 'min' ? 'min' : ''} ${i === b.col ? 'sel' : ''}" data-col="${i}" data-tone="${tone(i, s)}" aria-label="${x.label}">${folds[i] === 'min' ? strip(col, L.length, GLYPH[tone(i, s)]) : ''}<header>${GLYPH[tone(i, s)]}<h2>${x.label}</h2><span class="n">${L.length}</span>${folds[i] === 'open' ? foldButton(col) : ''}</header><div class="list" data-s="list-${i}">${list(main, 'a')}${main.length || (narrow && aside.length) ? '' : html`<p class="empty">${narrow ? 'No matches here.' : HINTS[tone(i, s)]}</p>`}
${aside.length ? html`<div class="grp"><button type="button" data-do="grp" data-a="${i}" data-k="grp-${i}" aria-expanded="${tf(op)}">${icon('caret-down')}<span>${aside.length} older<span class="cw"> than 30 days</span></span></button><button type="button" class="lk sm" data-do="tidy" data-k="tidy-${i}">Tidy up</button></div>${op ? list(aside, 'b') : ''}` : ''}</div></section>`;
  })}</div>`;
}
export function after(d: Desk): void { d.board.moved = ''; }
export function badge(d: Desk): Html | '' {
  const now = Date.now(), hot = d.cases.top().filter(c => !isDone(c, d.s) && !isOld(c, d.s, now) && (isSoon(c, d.s, now) || isLate(c, d.s, now)));
  return hot.length ? html`<span class="badge ${hot.some(c => isLate(c, d.s, now)) ? 'hot' : ''}" title="${many(hot.length, 'case')} late or due soon"><span class="vh">, </span>${hot.length}<span class="vh"> late or due soon</span></span>` : '';
}

/* ── moving a card ── */
export async function moveTo(d: Desk, c: Case, to: number): Promise<void> {
  const { s } = d, again_ = wasShelved(s, c); if (shelve(d, 'Board', d.cases, c, to) || c.col === to || !s.statuses[to]) return; const done = !!s.statuses[to].done, again = isDone(c, s) && !done && c.resolved, name = nameOf(c);
  await d.act(async () => { const u = await d.cases.save(c.path, moveFields(c, to, s.statuses)); d.board.moved = c.path; d.board.col = to; if (!done && isOld({ ...c, col: to }, s)) d.board.open[to] = true; return async () => { await u(); if (again_()) d.plugin.save(); }; },
    `${done ? `${name} closed${c.verdict || !c.incident ? '' : '. It still needs a verdict'}` : again ? `${name} reopened. Its resolved time was cleared` : `${name} moved to ${s.statuses[to].label}`}${tucked(s, 'Board', to)}`);
}
function more(d: Desk, path: string, from: HTMLElement): void {
  const c = d.cases.get(path); if (!c) return;
  d.menu(from, [{ t: 'Open ticket', i: 'sidebar-simple', go: () => openTicket(d, path) }, { t: 'Open note', i: 'note-pencil', go: () => d.plugin.openNote(path, true) }, inHandover(d, c) ? { p: 'Already in the handover' } : { t: 'Add to handover', i: 'clipboard-text', go: () => addCase(d, c) }, { t: 'Copy Activity', i: 'copy', go: () => copyPart(d, path, 'activity') }, c.id && { t: 'Copy ticket number', i: 'copy', go: () => d.copy(c.id, 'Ticket number copied') }, '-', ...partItems(d, d.cases, c, f => openTicket(d, path, f)), '-',
    ...placeItems(from, d.s, placeOf(d.s, 'Board', c), i => moveTo(d, d.cases.get(path) ?? c, i)), deleteItem(d, d.cases, c, 'case', from)], `Actions for ${nameOf(c)}`);
}
/** Closes several old cases at once. The resolved time stays empty, because nobody knows when they were really finished. */
class TidyUp extends Win {
  private picked = new Set<string>(); private verdict = '';
  constructor(d: Desk) { super(d); this.does.go = () => { const L = this.list().filter(c => this.picked.has(c.path)); this.close(); return this.finish(L); }; }
  label(): string { return 'Close old cases'; }
  private list(): Case[] { return this.d.cases.top().filter(c => isOld(c, this.d.s)).sort((a, b) => madeAt(a) - madeAt(b)); }
  html(): Html {
    const L = this.list(), n = L.filter(c => this.picked.has(c.path)).length;
    return html`${head('Close old cases', 'list-checks')}<div class="dlg" data-s="dlg"><p>${many(L.length, 'case has', 'cases have')} been open for more than 30 days. Pick the ones that are finished.</p><div><label class="all"><input type="checkbox" class="ck" data-all data-k="t-all"${L.length && n === L.length ? raw(' checked') : ''}> Select all</label><div class="rows">${L.map(c => html`<label><input type="checkbox" class="ck" data-old="${c.path}" data-k="t-${c.path}"${this.picked.has(c.path) ? raw(' checked') : ''}>${tile(c.kind)}<span class="g"><b>${c.title}</b><span class="dim sm">${c.id || 'No number'}, created ${day(madeAt(c))}, ${this.d.s.statuses[c.col].label}</span></span></label>`)}</div></div>
<label class="f">Verdict for these${pick('verdict', [['', 'Leave empty'], ...VERDICTS.map(v => v[1])], this.verdict, 'Verdict for these', { c: 'edged' })}</label>
<p class="dim sm">Each note is set to Done. The resolved time stays empty, because the real time is not known. Nothing is moved or deleted.</p><footer>${btn('Cancel', 'close', { k: 'cancel' })}${btn(n ? `Close ${many(n, 'case')}` : 'Close cases', 'go', { c: 'main', off: !n })}</footer></div>`;
  }
  override change(_: Desk, e: Event): void {
    const t = e.target as HTMLInputElement; if (t.matches('select')) { this.verdict = t.value; return; }
    if (t.matches('[data-all]')) this.picked = new Set(t.checked ? this.list().map(c => c.path) : []); else if (t.dataset.old) { if (t.checked) this.picked.add(t.dataset.old); else this.picked.delete(t.dataset.old); } this.draw();
  }
  private async finish(L: Case[]): Promise<void> {
    const { d, verdict } = this, to = d.s.statuses.find(x => x.done)!;
    await d.act(async () => {
      const back: Undo[] = [], all = async (): Promise<void> => { for (const u of back) await u(); };
      try { for (const c of L) back.push(await d.cases.save(c.path, { status: to.id, progress: 100, completed: iso(Date.now()).slice(0, 10), ...(verdict ? { verdict: idOf(VERDICTS, verdict) } : {}) })); } catch (e) { await all(); throw e; }
      return all;
    }, `${many(L.length, 'case')} closed`);
  }
}

/** Case notes that are missing from the board because Obsidian cannot read their properties. */
export class Unread extends Win {
  private readonly store: CaseStore;
  constructor(d: Desk, store = d.cases) { super(d); this.store = store; this.does.goto = (a: string) => { this.close(); return d.plugin.openNote(a); }; }
  label(): string { return 'Notes that cannot be read'; }
  html(): Html {
    const L = [...this.store.broken];
    return html`${head('Notes that cannot be read', 'warning')}<div class="dlg" data-s="dlg"><p>${many(L.length, 'note is', 'notes are')} missing from the board, because Obsidian cannot read the properties at the top. Open the note in Source mode to correct them. It then appears by itself.</p><div class="rows">${L.map(([p, why]) => html`<div><span class="g wrapg"><b>${p.replace(/^.*\//, '').replace(/\.md$/, '')}</b><span class="dim sm">${why}</span></span>${btn('Open note', 'goto', { a: p, c: 'small' })}</div>`)}</div><footer>${btn('Close', 'close', { c: 'main', k: 'done' })}</footer></div>`;
  }
}

export const does: Record<string, Action> = {
  unread: d => { new Unread(d).show('done'); },
  open: (d, a) => openTicket(d, a), fix: (d, a, el) => openTicket(d, a, `w-${el.dataset.field}`), more,
  new: d => { const k = takeKept(); new Ticket(d, k?.c ?? newCase(d.s), k?.t ?? { desc: '', next: '' }).show('w-title'); },
  fil: (d, a) => { d.board.fil = d.board.fil === a ? 'all' : a as Filter; d.board.more = {}; d.draw(); },
  clear: d => { Object.assign(d.board, { q: '', fil: 'all', more: {} }); d.fallback = 'q'; d.draw(); },
  col: (d, a) => { d.board.col = +a; d.draw(); }, grp: (d, a) => { d.board.open[+a] = !d.board.open[+a]; d.board.more[+a] = 1; d.draw(); }, more50: (d, a) => { const list = (): HTMLElement[] => [...d.root.querySelectorAll<HTMLElement>(`.col[data-col="${+a}"] .case .open`)], n = list().length; d.board.more[+a] = (d.board.more[+a] || 1) + 1; d.draw(); if (d.root.doc.activeElement === d.root.doc.body) list()[n]?.focus(); },
  tidy: d => { new TidyUp(d).show('t-all'); },
};
export function input(d: Desk, e: Event): void { const t = e.target as HTMLInputElement; if (t.dataset.k === 'q') { d.board.q = t.value; d.board.more = {}; d.draw(); } }

/** Arrow keys walk over the cards, and with Shift they carry the card along. */
export function key(d: Desk, e: KeyboardEvent): boolean {
  const t = e.target as HTMLElement; if (e.key === 'Escape' && t.dataset.k === 'q' && d.board.q) { d.board.q = ''; d.draw(); return true; }
  return walkCards(d, e, p => d.cases.get(p), (c, to) => moveTo(d, c, to));
}
/** The arrow keys, on any board of cards. */
export function walkCards<C extends Case>(d: Desk, e: KeyboardEvent, get: (path: string) => C | undefined, move: (c: C, to: number) => unknown): boolean {
  const t = e.target as HTMLElement, step = ({ ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 } as Record<string, number>)[e.key]; if (!step || !t.matches('.case .open')) return false;
  const c = get(t.dataset.a!), side = /Left|Right/.test(e.key), C = [...t.closest('.cols')!.querySelectorAll<HTMLElement>('.col')], at = C.indexOf(t.closest<HTMLElement>('.col')!); if (!c) return false; if (e.shiftKey) { if (e.repeat) return true; const to = C[at + step]; if (side && to) void move(c, +to.dataset.col!); return true; }
  if (!side) { const L = [...t.closest('.list')!.querySelectorAll<HTMLElement>('.open')]; L[L.indexOf(t) + step]?.focus(); return true; }
  const y = t.getBoundingClientRect().top, off = (x: HTMLElement): number => Math.abs(x.getBoundingClientRect().top - y);
  for (let i = at + step; C[i]; i += step) { const L = [...C[i].querySelectorAll<HTMLElement>('.case .open')].filter(x => x.checkVisibility()); if (L.length) { L.reduce((a, b) => off(b) < off(a) ? b : a).focus(); break; } }
  return true;
}
export const drag = (d: Desk, el: HTMLElement): void => dragCards(d, el, 'Board', p => d.cases.get(p), (c, to) => moveTo(d, c, to), more);
/** Dragging, and the menu of a right click, on the board that is shown as this tab. */
export function dragCards<C extends Case>(d: Desk, el: HTMLElement, tab: Tab, get: (path: string) => C | undefined, move: (c: C, to: number) => unknown, menu: (d: Desk, path: string, from: HTMLElement) => void): void {
  let path = ''; const end = (): void => { path = ''; for (const k of el.querySelectorAll('.over,.drag')) k.classList.remove('over', 'drag'); }, near = (e: Event, q: string): HTMLElement | null => (e.target as Element | null)?.closest?.<HTMLElement>(q) ?? null;
  el.addEventListener('contextmenu', e => { const c = d.tab === tab ? near(e, '.case') : null; if (!c) return; e.preventDefault(); e.stopPropagation(); menu(d, c.dataset.n!, c.querySelector('.more')!); });
  el.addEventListener('dragstart', e => { const c = d.tab === tab ? near(e, '.case') : null; if (!c || !e.dataTransfer) return; path = c.dataset.n!; const x = get(path); e.dataTransfer.setData('text/plain', x ? x.id || x.title : ''); e.dataTransfer.effectAllowed = 'move'; d.root.win.setTimeout(() => c.addClass('drag')); c.addEventListener('dragend', end, { once: true }); }); // a card that was redrawn while in the air still hears that it was let go
  el.addEventListener('dragover', e => { if (!path) return; const c = near(e, '.col'); for (const k of el.querySelectorAll('.col.over')) if (k !== c) k.classList.remove('over'); if (c) { e.preventDefault(); e.stopPropagation(); c.classList.add('over'); } });
  el.addEventListener('drop', e => { const c = near(e, '.col'), p = path; if (!p || !c) return; e.preventDefault(); e.stopPropagation(); path = ''; const x = get(p); if (x) void move(x, +c.dataset.col!); });
  el.addEventListener('dragend', end);
}
export function tick(d: Desk): void {
  const now = Date.now();
  for (const e of d.root.querySelectorAll<HTMLElement>('[data-sla]')) {
    const c = d.cases.get(e.dataset.sla!), k = c && live(c, d.s, now); if (!k || k.end || k.off) continue; const t = e.lastElementChild!; if (t.textContent !== k.short) t.textContent = k.short; if (!e.classList.contains(k.cls)) e.className = `sla ${k.cls}`;
    const v = `${k.late ? 100 : Math.round(k.share * 100)} 100`, r = e.querySelectorAll('circle')[1]; if (r && r.getAttribute('stroke-dasharray') !== v) r.setAttribute('stroke-dasharray', v);
  }
}
