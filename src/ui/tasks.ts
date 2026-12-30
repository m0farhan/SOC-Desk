/** The Tasks screen: tasks, requests and goals as cards, on a board like the one for cases. */
import { idOf, joinTitle, moveFields, nameOf } from '../cases/model.ts';
import { isDone } from '../cases/state.ts';
import { PRIORITIES, WORK, byDue, daysLeft, dueText, newTask, ownTags, tagsForWork, workOfTag, type Area, type Task } from '../cases/tasks.ts';
import type { CaseStore, Undo } from '../cases/store.ts';
import { date as dateOf, day, many, ms } from '../util.ts';
import { avatars, empty, pick, tile, withOwn } from './bits.ts';
import { moveItem, openBoard, switcher } from './boards.ts';
import { GLYPH, Unread, dragCards, tone, walkCards } from './board.ts';
import type { Action, Desk } from './desk.ts';
import { columns, foldButton, foldOf, pickCol, placeItems, placeOf, shelve, strip, tucked, widths, reshelve, wasShelved } from './columns.ts';
import { warn } from './folders.ts';
import { Html, btn, html, icon, raw, tf } from './html.ts';
import { deleteItem, partItems } from './parts.ts';
import { Ticket } from './ticket.ts';

type Filter = 'late' | 'soon' | 'high';
export const fresh = () => ({ q: '', kind: '', fil: '' as Filter | '', area: '', more: {} as Record<number, number>, col: -1, moved: '' });
const left = (t: Task): number => daysLeft(t) ?? 1e9;
const FILTERS: Record<Filter, [label: string, test: (t: Task) => boolean, colour: string]> = { late: ['Overdue', t => left(t) < 0, '--crit'], soon: ['Due this week', t => left(t) >= 0 && left(t) < 7, '--med'], high: ['High', t => t.prio === 'Critical' || t.prio === 'High', ''] };
const HINTS = ['Nothing planned. Press New to add something.', 'Nothing in progress. Drag something here when you start on it.', 'You are not waiting on anyone.', 'Nothing finished this week.', 'The archive is empty.'];
const done = (d: Desk, t: Task): boolean => isDone(t, d.s);
const dueLook = (t: Task): string => { const n = left(t); return n < 0 ? 'late' : n < 2 ? 'risk' : 'idle'; };
const bar = (n: number): Html => html`<span class="tbar" aria-hidden="true"><i style="width:${n}%"></i></span>`;
/** How far it is: the parts that are finished, or the percentage in the note. */
function far(d: Desk, t: Task): { n: number; text: string } | null { const P = d.tasks.parts(t), k = P.filter(p => done(d, p)).length; return P.length ? { n: k / P.length * 100, text: `${k} of ${P.length}` } : t.progress ? { n: t.progress, text: `${t.progress}%` } : null; }

/** areas: finds the board, for when the cards of more than one are shown together. */
function card(d: Desk, t: Task, areas: ((t: Task) => Area) | null): Html {
  const end = done(d, t), f = end ? null : far(d, t), about = [areas?.(t).title, t.from ? `from ${t.from}` : '', ownTags(t.tags).slice(0, 3).map(x => `#${x}`).join(' ')].filter(Boolean).join(', ') || (ms(t.created) ? `Created ${day(ms(t.created))}` : 'No created date');
  return html`<article class="case task ${end ? 'done' : ''} ${d.work.moved === t.path ? 'moved' : ''}" draggable="true" data-n="${t.path}" data-sev="${t.prio}">${tile(t.kind)}<span class="id">${t.id || t.kind}</span>${t.prio ? html`<span class="tag">${t.prio}</span>` : ''}${avatars(t.who)}
<h3><button type="button" class="open" data-do="topen" data-a="${t.path}" data-k="open-${t.path}">${t.title || 'Untitled'}</button></h3>
<p class="c2">${about}</p><button type="button" class="ib more hasmenu" data-do="tmore" data-a="${t.path}" data-k="more-${t.path}" aria-haspopup="menu" aria-expanded="false" aria-label="More for ${t.title}">${icon('dots-three-vertical')}</button>
<div class="c3"><span class="due ${end ? 'idle' : dueLook(t)}">${icon(end ? 'check-circle' : 'calendar-blank')}${end ? (t.closed ? `Finished ${day(ms(t.closed))}` : 'Finished') : dueText(t)}</span>${f ? html`<span class="prog"><span class="vh">Finished: </span>${bar(f.n)}${f.text}</span>` : ''}</div></article>`;
}

export function draw(d: Desk): Html {
  if (!d.tasks.ready) return empty('list-checks', 'Reading your tasks', 'This takes a moment when Obsidian starts.');
  if (reshelve(d.s, d.tasks.all())) d.plugin.save();
  const { s, work: b } = d, B = d.tasks.boards(), at = openBoard(d, B), of = d.tasks.boardOf(B), names = at || B.length < 2 ? null : of, q = b.q.trim().toLowerCase(), top = d.tasks.top(), here = top.filter(t => !at || of(t) === at), open = here.filter(t => !done(d, t) && !t.archived), narrow = !!q || !!b.fil || !!b.kind;
  const ofKind = (t: Task): boolean => !b.kind || t.kind === b.kind, words = (t: Task): string => [t.id, t.title, t.full, t.kind, t.prio, t.from, of(t).title, ...t.tags, ...t.who].join(' ').toLowerCase();
  const shown = here.filter(t => ofKind(t) && (!b.fil || (!done(d, t) && FILTERS[b.fil][1](t))) && (!q || words(t).includes(q) || d.tasks.parts(t).some(p => words(p).includes(q)))), lists = columns(s).map(x => shown.filter(t => placeOf(s, 'Tasks', t) === x.at).sort(byDue(x.done))), cols = columns(s), folds = cols.map(c => foldOf(s, 'Tasks', c, !!q && lists[c.at].length > 0)); b.col = pickCol(cols, b.col, i => open.some(t => t.col === i));
  return html`<div class="bar tbars">${switcher(at)}<div class="find">${icon('magnifying-glass')}<input type="search" data-find data-k="tq" placeholder="Find a task" aria-label="Find a task" value="${b.q}"><kbd>/</kbd></div>
<div class="seg" role="group" aria-label="What to show">${['', ...Object.keys(WORK)].map(k => html`<button type="button" data-do="tkind" data-a="${k}" data-k="tkind-${k}" aria-pressed="${tf(k === b.kind)}">${k ? icon(WORK[k].icon) : ''}${k ? WORK[k].many : 'All'} <b class="num">${open.filter(t => !k || t.kind === k).length}</b></button>`)}</div>
<div class="fil" role="group" aria-label="Filter tasks" data-s="tfil">${(Object.keys(FILTERS) as Filter[]).map(k => { const [t, f, c] = FILTERS[k], n = open.filter(x => ofKind(x) && f(x)).length; return html`<button type="button" data-do="tfil" data-a="${k}" data-k="tfil-${k}" aria-pressed="${tf(k === b.fil)}">${t}<b ${n && c ? html`style="--hx:var(${c})"` : ''}>${n}</b></button>`; })}${narrow ? raw('<button type="button" data-do="tclear" data-k="tclear">Clear</button>') : ''}</div>
${warn(d, 'tasks')}${d.tasks.broken.size ? html`<button type="button" class="nover" data-do="tunread" data-k="tunread">${icon('warning')}${many(d.tasks.broken.size, 'note')} cannot be read</button>` : ''}${btn(b.kind ? `New ${b.kind.toLowerCase()}` : 'New', 'tnew', { c: 'main', i: 'plus' })}</div>
<div class="colsw" role="group" aria-label="Column">${cols.map(({ at: i, ...x }) => html`<button type="button" data-do="tcol" data-a="${i}" data-k="tcol-${i}" data-tone="${tone(i, s)}" aria-pressed="${tf(i === b.col)}">${GLYPH[tone(i, s)]}${x.label.replace(' Response', '')} ${lists[i].length}</button>`)}</div>
<div class="cols" data-s="tcols" style="--cols:${widths(folds)}">${cols.map(col => {
    const { at: i, ...x } = col, L = lists[i], cap = (b.more[i] || 1) * 50;
    const list = (L: Task[], k: string): Html => html`${L.slice(0, cap).map(t => card(d, t, names))}${L.length > cap ? html`<button type="button" class="btn" data-do="tmore50" data-a="${i}" data-k="tm50-${i}${k}">Show ${Math.min(50, L.length - cap)} more of ${L.length - cap}</button>` : ''}`;
    return html`<section class="col ${folds[i] === 'min' ? 'min' : ''} ${i === b.col ? 'sel' : ''}" data-col="${i}" data-tone="${tone(i, s)}" aria-label="${x.label}">${folds[i] === 'min' ? strip(col, L.length, GLYPH[tone(i, s)]) : ''}<header>${GLYPH[tone(i, s)]}<h2>${x.label}</h2><span class="n">${L.length}</span>${folds[i] === 'open' ? foldButton(col) : ''}</header><div class="list" data-s="tlist-${i}">${list(L, 'a')}${L.length ? '' : html`<p class="empty">${narrow ? 'No matches here.' : HINTS[tone(i, s)]}</p>`}</div></section>`;
  })}</div>`;
}
export function after(d: Desk): void { d.work.moved = ''; }
export function badge(d: Desk): Html | '' {
  const hot = d.tasks.top().filter(t => !done(d, t) && !t.archived && left(t) < 1), late = hot.some(t => left(t) < 0);
  return hot.length ? html`<span class="badge ${late ? 'hot' : ''}" title="${hot.length} due today or overdue"><span class="vh">, </span>${hot.length}<span class="vh"> due today or overdue</span></span>` : '';
}

async function moveTo(d: Desk, t: Task, to: number): Promise<void> {
  const { s } = d, again_ = wasShelved(s, t); if (shelve(d, 'Tasks', d.tasks, t, to) || !s.statuses[to]) return; if (t.col === to) { if (t.archived) d.toast('Its note is in an Archive folder, so it stays in the archive'); return; } const again = done(d, t) && !s.statuses[to].done;
  await d.act(async () => { const u = await d.tasks.save(t.path, moveFields(t, to, s.statuses)); d.work.moved = t.path; d.work.col = to; return async () => { await u(); if (again_()) d.plugin.save(); }; }, `${s.statuses[to].done ? `${nameOf(t)} finished` : again ? `${nameOf(t)} opened again` : `${nameOf(t)} moved to ${s.statuses[to].label}${t.archived ? '. Its note is in an Archive folder, so it stays in the archive' : ''}`}${t.archived ? '' : tucked(s, 'Tasks', to)}`);
}
function more(d: Desk, path: string, from: HTMLElement): void {
  const t = d.tasks.get(path); if (!t) return;
  d.menu(from, [{ t: 'Open', i: 'sidebar-simple', go: () => openTask(d, path) }, { t: 'Open note', i: 'note-pencil', go: () => d.plugin.openNote(path) }, '-', ...partItems(d, d.tasks, t, f => openTask(d, path, f)), '-', ...Object.keys(WORK).map(k => ({ t: k, html: tile(k), on: t.kind === k, go: () => d.act(() => d.tasks.save(path, { tags: tagsForWork(t.tags, k) }), `${nameOf(t)} is a ${k.toLowerCase()} now`) })), '-',
    ...placeItems(from, d.s, placeOf(d.s, 'Tasks', t), i => moveTo(d, d.tasks.get(path) ?? t, i)), moveItem(d, t, from), deleteItem(d, d.tasks, t, 'task', from)], `Actions for ${nameOf(t)}`);
}

export async function openTask(d: Desk, path: string, focus = ''): Promise<void> {
  const t = d.tasks.get(path); if (!t) throw new Error('That task is no longer on the board.'); new TaskWin(d, t, await d.tasks.texts(path)).show(focus || 'opennote');
}
/** One task, request or goal. It saves the way a ticket does. */
class TaskWin extends Ticket {
  protected override readonly hints = { desc: ['Description', 'What it is about, and what it should lead to.'], next: ['Next steps', 'What is left to do. The Timeline button makes steps you can tick off.'] } as Record<'desc' | 'next', [string, string]>;
  constructor(d: Desk, t: Task, x: { desc: string; next: string; all?: string }) {
    super(d, t, x); if (!t.path) this.back = 'tnew'; Object.assign(this.does, {
      opennote: async () => { const p = this.path; await this.flush(); this.close(); await d.plugin.openNote(p); }, kindis: (a: string) => this.kind(a), far: (a: string) => this.set({ progress: +a }), duein: (a: string) => this.set({ due: a }),
    });
  }
  protected override async other(path: string, focus = ''): Promise<void> { await this.flush(); this.close(); await openTask(this.d, path, focus); }
  private get k(): Task { return this.c as Task; }
  protected override get store(): CaseStore { return this.d.tasks; }
  override label(): string { return `${this.k.kind} ${nameOf(this.c)}`; }
  /** What happened to a case, such as its response, did not happen to a task. */
  protected override times(): [number, string][] { return []; }
  override tick(): void { /* no clock runs here */ }

  override html(): Html {
    const { k, d } = this, { s } = d, isNew = !this.file, P = d.tasks.parts(k), f = far(d, k), areas = d.tasks.boards(), mine = d.tasks.boardOf(areas)(k), n = f?.n ?? 0, word = k.kind.toLowerCase();
    const date = (f: 'due' | 'start', label: string): Html => html`<input type="date" class="fld num ${k[f] ? '' : 'unset'}" data-f="${f}" data-k="w-${f}" value="${k[f]}" aria-label="${label}" min="2000-01-01" max="2099-12-31">`;
    return html`<div class="wh">${tile(k.kind, 'big')}<h2 class="sp">${k.id || k.kind}</h2><span class="saved" role="status"><span class="hint">${isNew ? 'Not added yet' : 'Click any field to edit'}</span></span><button type="button" class="ib" data-do="close" data-k="close" aria-label="Close window">${icon('x')}</button></div>
<div class="wb" data-s="wb"><div class="wm"><textarea class="ed title" rows="1" data-f="title" data-k="w-title" aria-label="Title" placeholder="${k.kind === 'Goal' ? 'What do you want to reach?' : k.kind === 'Request' ? 'What was asked for?' : 'What needs to be done?'}">${k.title}</textarea>
<section class="kinds" role="radiogroup" aria-label="What it is">${Object.keys(WORK).map(w => html`<button type="button" role="radio" aria-checked="${tf(w === k.kind)}" data-do="kindis" data-a="${w}" data-k="kind-${w}">${tile(w)}<span><b>${w}</b><span class="dim sm">${WORK[w].hint}</span></span></button>`)}</section>
<section><h3 class="th">Progress<span class="dim num">${f ? `${Math.round(f.n)}%` : 'Not started'}</span></h3><div class="meter ok"><i style="width:${this.done ? 100 : n}%"></i></div>${P.length ? '' : html`<div class="seg wideseg" role="group" aria-label="Progress">${[0, 25, 50, 75, 100].map(x => html`<button type="button" data-do="far" data-a="${x}" data-k="far-${x}" aria-pressed="${tf(k.progress === x)}">${x}%</button>`)}</div>`}</section>
${isNew ? '' : this.partsBox()}${this.texts(['desc', 'next'])}${this.filesBox()}</div>
<aside class="wside">${isNew ? html`${btn(`Add ${word}`, 'add', { c: 'main', i: 'plus', k: 'addnew', off: !k.title })}${btn('Cancel', 'drop')}` : btn('Open note', 'opennote', { c: 'main', i: 'note-pencil' })}
<dl class="fields"><dt>Status</dt><dd>${pick('col', s.statuses.map((x, i): [string, string] => [String(i), x.label]), String(k.col), 'Status')}</dd>
<dt>Priority</dt><dd data-sev="${k.prio}">${pick('prio', withOwn(PRIORITIES.map(p => p[1]), k.prio), k.prio, 'Priority', { c: 'sv' })}</dd>
<dt>Due</dt><dd>${date('due', 'Due date')}</dd>${k.due && !this.done && left(k) < 2 ? html`<dd class="warn">${dueText(k)}.</dd>` : ''}
<dt>Start</dt><dd>${date('start', 'Start date')}</dd>
<dt>Asked by</dt><dd><input class="fld" data-f="from" data-k="w-from" value="${k.from}" placeholder="No one" aria-label="Asked by" autocomplete="off" spellcheck="false"></dd>
<dt>Assignee</dt><dd><span class="pick"><button type="button" class="fld hasmenu" data-do="who" data-k="w-who" aria-haspopup="menu" aria-expanded="false" title="${k.who.join(', ')}"><span class="vh">Assignee: </span>${avatars(k.who, true)}<span class="cut">${k.who.join(', ') || 'No one'}</span></button>${icon('caret-down')}</span></dd>
${this.tagBox()}
${areas.length > 1 ? html`<dt>Board</dt><dd>${d.tasks.parentOf(k) ? html`<span class="still">${mine.title}</span>` : pick('project', areas.map((a): [string, string] => [a.id, a.title]), mine.id, 'Board')}</dd>` : ''}
${isNew ? '' : html`${this.partOf()}<dt>Created</dt><dd><span class="still num">${dateOf(k.created) || 'Not known'}</span></dd>`}${this.done && k.closed ? html`<dt>Finished</dt><dd><span class="still num">${dateOf(k.closed) || k.closed}</span></dd>` : ''}</dl></aside></div>`;
  }

  protected override ownTags(): string[] { return ownTags(this.c.tags); }
  /** Typing goal or request makes it one, the same as the buttons do. */
  protected override keepKind(tags: string[], added: string[] = []): string[] { const w = added.map(workOfTag).findLast(Boolean); return w ? tagsForWork(tags, w) : tags; }
  private async kind(w: string): Promise<void> { if (this.file) await this.tagged(T => tagsForWork(T, w)); else { this.c.kind = w; this.draw(); } }
  protected override draft(p: Record<string, unknown>): void {
    super.draft(p); const { k } = this; if ('tags' in p) { k.kind = k.tags.map(workOfTag).find(Boolean) ?? k.kind; k.tags = ownTags(k.tags); } if ('progress' in p) k.progress = Number(p.progress); if ('due' in p) k.due = String(p.due); if ('start' in p) k.start = String(p.start); if ('requestedBy' in p) k.from = String(p.requestedBy); if ('priority' in p) k.prio = PRIORITIES.find(x => x[0] === p.priority)?.[1] ?? '';
  }
  override change(d: Desk, e: Event): void {
    const t = e.target as HTMLInputElement, f = t.dataset.f, v = t.value, { k } = this; if (!f) return; if (f === 'newpart' || f === 'tag') return super.change(d, e);
    if (f === 'title') return this.name('title', v.replace(/\s+/g, ' ').trim());
    if (f === 'due' || f === 'start') { if (v === k[f] || (!v && t.validity.badInput)) return; if (v && v < '2000') return; void this.quiet({ [f]: v }); return; }
    if (f === 'col') { if (+v !== k.col) void this.set(moveFields(k, +v, d.s.statuses)); return; } if (f === 'project') { if (this.file) void this.board(v); else k.project = v; return; }
    void this.set(f === 'prio' ? { priority: idOf(PRIORITIES, v) } : { requestedBy: v.trim() });
  }
  private async board(id: string): Promise<void> {
    const { d } = this, to = d.tasks.boards().find(b => b.id === id); await this.flush(); let u = null as Undo | null; await this.queue(async () => { u = await d.tasks.move(this.path, id); this.fresh(); this.back = `open-${this.path}`; }); if (u) await d.act(() => u!, `Moved to ${to?.title}`); this.fresh(); this.draw();
  }
  /** Saves without drawing: a date is typed part by part, and a new field would start at the first part again. */
  private async quiet(p: Record<string, unknown>): Promise<void> { if (!this.file) { this.draft(p); return; } await this.queue(async () => { await this.store.save(this.path, p); this.fresh(); }); }
  protected override name(f: 'title' | 'id', v: string): void {
    const { c, d } = this; if (f === 'id') return; if (!this.file) { c.title = v; return void d.later(() => this.draw()); }
    const full = joinTitle(d.tasks.get(this.path) ?? c, { title: v }); if (!v) { d.toast('It needs a title'); return void d.later(() => this.draw()); } if (full === c.full) return void d.later(() => this.draw());
    void this.queue(async () => { await this.store.retitle(this.path, full); this.fresh(); this.back = `open-${this.path}`; }).then(() => this.draw());
  }
  protected override quitting(): (() => Promise<unknown>) | null { const title = this.k.title.trim(); return title ? async () => this.withFiles(await this.d.tasks.create({ ...this.k, full: title }, this.t)) : null; }
  override closed(): void {
    if (this.file) return super.closed(); this.addTyped(); this.ends(); const { k, d, t } = this, title = k.title.trim(); if (!title && !t.desc.trim() && !t.next.trim() && !k.tags.length && !t.held.length) return;
    if (this.dropped || !title) { d.toast(title ? `New ${k.kind.toLowerCase()} was not added` : 'It was not added, because it has no title', null, ['Bring it back', () => new TaskWin(d, k, t).show('w-title')]); return; }
    const B = d.tasks.boards(), at = openBoard(d, B), my = d.tasks.boardOf(B)(k), on = at !== my && B.length > 1 ? my.title : ''; // it may be out of sight on the board that is open
    void d.act(async () => { const r = await d.tasks.create({ ...k, full: title }, t); d.work.moved = r.path; d.work.col = k.col; this.back = `open-${r.path}`; return this.withFiles(r); }, `${title.length > 60 ? k.kind : title} added to ${d.s.statuses[k.col].label}${on ? ` on ${on}` : ''}`).then(ok => { if (ok) d.focusKey(this.back); else d.toast('It was not added', null, ['Bring it back', () => new TaskWin(d, k, t).show('w-title')]); });
  }
}

/** title, desc: what is known already, such as text that was selected in a note. */
export function start(d: Desk, kind = '', title = '', desc = ''): void { const B = d.tasks.boards(); new TaskWin(d, { ...newTask(d.s, kind || d.work.kind || 'Task', (openBoard(d, B) ?? B[0]).id), title }, { desc, next: '' }).show('w-title'); }
export const does: Record<string, Action> = {
  topen: (d, a) => openTask(d, a), tmore: more, tnew: d => start(d), tunread: d => { new Unread(d, d.tasks).show('done'); },
  tkind: (d, a) => { d.work.kind = d.work.kind === a ? '' : a; d.work.more = {}; d.draw(); }, tfil: (d, a) => { d.work.fil = d.work.fil === a ? '' : a as Filter; d.work.more = {}; d.draw(); },
  tclear: d => { Object.assign(d.work, { q: '', kind: '', fil: '', more: {} }); d.fallback = 'tq'; d.draw(); },
  tcol: (d, a) => { d.work.col = +a; d.draw(); }, tmore50: (d, a) => { const list = (): HTMLElement[] => [...d.root.querySelectorAll<HTMLElement>(`.col[data-col="${+a}"] .case .open`)], n = list().length; d.work.more[+a] = (d.work.more[+a] || 1) + 1; d.draw(); if (d.root.doc.activeElement === d.root.doc.body) list()[n]?.focus(); }, // after the last one the button is gone
};
export function input(d: Desk, e: Event): void { const t = e.target as HTMLInputElement; if (t.dataset.k === 'tq') { d.work.q = t.value; d.work.more = {}; d.draw(); } }
export function key(d: Desk, e: KeyboardEvent): boolean {
  if (e.key === 'Escape' && (e.target as HTMLElement).dataset.k === 'tq' && d.work.q) { d.work.q = ''; d.draw(); return true; }
  return walkCards(d, e, p => d.tasks.get(p), (t, to) => moveTo(d, t, to));
}
export const drag = (d: Desk, el: HTMLElement): void => dragCards(d, el, 'Tasks', p => d.tasks.get(p), (t, to) => moveTo(d, t, to), more);
