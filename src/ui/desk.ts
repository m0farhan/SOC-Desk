/** One open tab of the plugin. It draws the six screens and runs whatever a click, a key or a drag asks for. The side panel builds on it. */
import { closePick } from './picker.ts';
import { ItemView, Notice, Scope, type ViewStateResult, type WorkspaceLeaf } from 'obsidian';
import type { CaseStore, Undo } from '../cases/store.ts';
import { paint } from '../custom.ts';
import { cleanUrl } from '../handover/table.ts';
import type SocDesk from '../main.ts';
import type { TaskStore } from '../cases/tasks.ts';
import type { Settings } from '../settings.ts';
import { hm, ordered, reason } from '../util.ts';
import * as board from './board.ts';
import { does as boardDoes } from './boards.ts';
import * as columns from './columns.ts';
import * as handover from './handover.ts';
import { does as folderDoes } from './folders.ts';
import { type Html, fill, html, icon, raw, tf } from './html.ts';
import * as intel from './intel.ts';
import * as lookup from './lookup.ts';
import * as phishing from './phishing.ts';
import * as tasks from './tasks.ts';
import type { Win } from './win.ts';

export const VIEW = 'soc-desk';
export const TABS = { Board: 'kanban', Tasks: 'list-checks', Handover: 'clipboard-text', Lookup: 'magnifying-glass', Intel: 'newspaper', Phishing: 'fish-simple' } as const;
export type Tab = keyof typeof TABS;
/** a is the button's data-a: a path, a number or a name. */
export type Action = (d: Desk, a: string, el: HTMLElement) => unknown;
export interface Handlers {
  input?(d: Desk, e: InputEvent): void;
  change?(d: Desk, e: Event): void;
  /** Returns true when the key was used. */
  key?(d: Desk, e: KeyboardEvent): boolean | void;
}
export interface Screen extends Handlers {
  draw(d: Desk): Html;
  /** Changes only what is different, and returns false when the screen has to be drawn from the start. */
  update?(d: Desk): boolean;
  after?(d: Desk): void;
  badge?(d: Desk): Html | '';
  does: Record<string, Action>;
}
const SCREENS: Record<Tab, Screen> = { Board: board, Tasks: tasks, Handover: handover, Lookup: lookup, Intel: intel, Phishing: phishing };
const DOES: Record<string, Action> = {
  tab: (d, a) => d.go(a as Tab), back: d => d.step(-1), fwd: d => d.step(1), undo: d => d.undo(), extra: d => d.extra(), url: (d, a) => d.openUrl(a),
  ...columns.does, ...boardDoes, ...folderDoes,
};
for (const s of Object.values(SCREENS)) Object.assign(DOES, s.does);

/** stay: the menu stays open after it, so several can be picked in a row. */
export type Item = '-' | { p: string } | { t: string; go: () => unknown; i?: string; html?: Html; on?: boolean; stay?: boolean };
type Items = (Item | false | '' | undefined | null)[];

export class Desk extends ItemView {
  readonly plugin: SocDesk;
  tab: Tab = 'Board';
  readonly board = board.fresh(); readonly work = tasks.fresh(); readonly ho = handover.fresh(); readonly intel = intel.fresh(); readonly mail = phishing.fresh();
  /** Focus goes here when the thing that had it is gone after a redraw. */
  fallback = '';
  root!: HTMLElement; view!: HTMLElement; readonly wins: Win[] = [];
  private pop!: HTMLElement; private note!: HTMLElement; protected dirty = false;
  private items: Items | (() => Items) = []; private shown: Item[] = []; private from = ''; private was = '';
  private undoTo: Undo | null = null; private follow: (() => unknown) | null = null; private timer = 0;
  private up = false; private minute = 0; private drawnRows: unknown = null; private held = false; private jobs: (() => void)[] = [];

  constructor(leaf: WorkspaceLeaf, plugin: SocDesk) {
    super(leaf); this.plugin = plugin; this.navigation = false; this.work.area = plugin.s.board;
    // These work while this tab is the active one, wherever the focus is.
    this.scope = new Scope(this.app.scope); const typing = (e: KeyboardEvent): boolean => { const t = e.target as HTMLElement; return !!t?.matches?.('input,textarea,select') || !!t?.isContentEditable; };
    this.scope.register([], '/', e => { const f = typing(e) ? null : this.root.querySelector<HTMLInputElement>('[data-find]'); if (!f) return; f.focus(); f.select(); return false; });
    this.scope.register(['Mod'], 'z', e => { if (typing(e) || !this.undoTo) return; void this.undo(); return false; });
    this.scope.register(['Mod'], 'k', () => { if (this.tab !== 'Handover') return; handover.addLink(this); return false; });
    // Obsidian takes these two for the note in front and swallows them when there is none, so a text in here would never get them. The handover has bold words only.
    for (const k of ['b', 'i']) this.scope.register(['Mod'], k, e => (e.target as Element | null)?.closest?.(k === 'b' ? '.cm-content,.tt .tx' : '.cm-content') ? undefined : false);
    // Obsidian uses Escape to jump to the last note, which would leave this tab. Here it only closes a menu or clears a search.
    this.scope.register([], 'Escape', e => { if (!e.isComposing && !this.closeMenu()) this.escape(e); return false; });
  }
  protected escape(e: KeyboardEvent): void { this.screen.key?.(this, e); }
  override getViewType(): string { return VIEW; }
  override getDisplayText(): string { return 'SOC Desk'; }
  override getIcon(): string { return 'shield-check'; }
  get s(): Settings { return this.plugin.s; }
  get cases(): CaseStore { return this.plugin.cases; }
  get tasks(): TaskStore { return this.plugin.tasks; }
  get win(): Win | undefined { return this.wins[this.wins.length - 1]; }
  private get screen(): Screen { return SCREENS[this.tab]; }
  /** What gets the keys and changes that do not happen in a window. */
  protected get under(): Handlers { return this.screen; }

  override getState(): Record<string, unknown> { return { ...super.getState(), tab: this.tab }; }
  override async setState(state: unknown, r: ViewStateResult): Promise<void> {
    const t = (state as { tab?: string } | null)?.tab; if (t && t in TABS && t !== this.tab) { this.tab = t as Tab; this.draw(); }
    await super.setState(state, r);
  }

  override async onOpen(): Promise<void> {
    this.frame('socd-app', '<header class="top"><h1 class="vh"></h1><div class="hist" role="group" aria-label="History"><button type="button" class="ib" data-do="back" data-k="back" aria-label="Back" title="Back" disabled></button><button type="button" class="ib" data-do="fwd" data-k="fwd" aria-label="Forward" title="Forward" disabled></button></div><nav aria-label="Screens"></nav><time class="dim sm num" title="Current time. Every time in SOC Desk is in UTC."></time></header>'); this.movable(this.root.querySelector<HTMLElement>('.top nav')!); for (const [k, i] of [['back', 'arrow-left'], ['fwd', 'arrow-right']]) fill(this.root.querySelector<HTMLElement>(`[data-do=${k}]`)!, icon(i)); board.drag(this, this.root); tasks.drag(this, this.root); intel.watch(this, this.root); handover.watch(this, this.root); phishing.drop(this, this.root);
    // Pasting a handover works anywhere on the Handover screen, also before anything in the table was clicked.
    this.registerDomEvent(this.root.doc, 'paste', e => { if (this.tab === 'Handover' && !this.win && !this.root.contains(e.target as Node) && this.app.workspace.getActiveViewOfType(Desk) === this) handover.paste(this, e); });
    if (this.s.hiddenTabs.includes(this.tab)) this.tab = this.shownTabs().find(t => !this.s.hiddenTabs.includes(t)) ?? this.tab;
    this.draw(); this.tick();
  }
  /** What every view of the plugin has: a place to draw in, with the menu and the message that lie over it, and a clock. */
  protected frame(name: string, top = ''): void {
    const r = this.root = this.contentEl; r.empty(); r.addClass('socd', name); this.bind(r); fill(r, raw(`${top}<div class="view"></div><div class="pop" popover="auto" role="menu"></div><div class="toast" popover="manual" role="status"></div>`));
    this.view = r.querySelector('.view')!; this.pop = r.querySelector('.pop')!; this.note = r.querySelector('.toast')!; this.registerInterval(window.setInterval(() => this.tick(), 1000));
    this.pop.addEventListener('toggle', e => {
      if ((e).newState !== 'closed') return; const a = this.root.doc.activeElement;
      this.host().querySelector(`[data-k="${CSS.escape(this.from)}"]`)?.setAttribute('aria-expanded', 'false'); if (!a || a === this.root.doc.body || this.pop.contains(a)) this.focusKey(this.from);
    });
  }
  override async onClose(): Promise<void> { phishing.leave(this); this.closeMenu(); for (const w of [...this.wins]) w.close(); await this.plugin.ho.flush(); }
  override onResize(): void { if (this.dirty) this.refresh(); }

  /* ── drawing. Focus, the caret and every scroll position survive a redraw ── */
  /** The screens that were left, for the two arrows: before is behind Back, after is behind Forward. */
  private before: Tab[] = []; private after: Tab[] = [];
  go(t: Tab): void { if (t !== this.tab) { this.before = [...this.before, this.tab].slice(-30); this.after = []; } this.show(t); }
  step(way: -1 | 1): void { const [from, to] = way < 0 ? [this.before, this.after] : [this.after, this.before], t = from.pop(); if (!t) return; to.push(this.tab); this.show(t); }
  private show(t: Tab): void { this.tab = t; this.draw(); this.app.workspace.requestSaveLayout(); }
  draw(): void {
    if (!this.root?.isConnected || this.waiting(() => this.draw())) return;
    if (!this.root.isShown()) { this.dirty = true; return; } this.dirty = false; paint(this.root.doc.body, this.s.sevColours); // a window that was opened just now has none yet
    if (this.root.dataset.tab === this.tab && this.screen.update?.(this)) return this.drawNav();
    this.keep(this.root, () => { this.drawNav(); fill(this.view, this.screen.draw(this)); }); this.drawnRows = this.plugin.ho.rows; this.root.dataset.tab = this.tab; this.screen.after?.(this);
  }
  private order(): Tab[] { return ordered(Object.keys(TABS) as Tab[], this.s.tabs); }
  /** The tabs that are drawn: the ones not switched off in the settings, and the one that is open. */
  private shownTabs(): Tab[] { return this.order().filter(t => t === this.tab || !this.s.hiddenTabs.includes(t)); }
  /** Puts a tab in another place, in every window, and remembers it. */
  private moveTab(t: Tab, to: number): void {
    const L = this.order().filter(x => x !== t); L.splice(Math.max(0, Math.min(L.length, to)), 0, t); if (L.join() === this.order().join()) return;
    this.s.tabs = L.join() === Object.keys(TABS).join() ? [] : L; this.plugin.save(); this.drawNav(); this.plugin.refresh();
  }
  /** Tabs can be dragged, moved with Shift and an arrow, or from the menu of a right click. */
  private movable(nav: HTMLElement): void {
    let on: Tab | '' = ''; const at = (e: Event): HTMLElement | null => (e.target as Element).closest<HTMLElement>('[data-do=tab]'), clear = (): void => { for (const b of nav.querySelectorAll('.drag,.pre,.post')) b.classList.remove('drag', 'pre', 'post'); };
    const spot = (e: DragEvent): { b: HTMLElement; past: boolean } | null => { const L = [...nav.querySelectorAll<HTMLElement>('[data-do=tab]')], b = L.find(b => e.clientX < b.getBoundingClientRect().right) ?? L[L.length - 1]; if (!b) return null; const r = b.getBoundingClientRect(); return { b, past: e.clientX > r.left + r.width / 2 }; };
    nav.addEventListener('dragstart', e => { const b = at(e); if (!b || !e.dataTransfer) return; on = b.dataset.a as Tab; e.stopPropagation(); e.dataTransfer.setData('application/x-socd-tab', on); /* not text, or a text box would take it */ e.dataTransfer.effectAllowed = 'move'; this.root.win.setTimeout(() => b.addClass('drag')); });
    const bar = nav.parentElement!; // the whole bar takes it, so letting go behind the last tab works too
    bar.addEventListener('dragover', e => { if (!on) return; e.preventDefault(); e.stopPropagation(); const s = spot(e); for (const b of nav.querySelectorAll('.pre,.post')) b.classList.remove('pre', 'post'); if (s && s.b.dataset.a !== on) s.b.classList.add(s.past ? 'post' : 'pre'); });
    bar.addEventListener('drop', e => { const t = on, s = spot(e); if (!t) return; e.preventDefault(); e.stopPropagation(); on = ''; clear(); if (s && s.b.dataset.a !== t) this.moveTab(t, this.order().filter(x => x !== t).indexOf(s.b.dataset.a as Tab) + (s.past ? 1 : 0)); });
    nav.addEventListener('dragend', () => { on = ''; clear(); });
    nav.addEventListener('keydown', e => { const b = at(e), step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!b || !step || !e.shiftKey) return; e.preventDefault(); e.stopPropagation(); const L = this.shownTabs(), next = L[L.indexOf(b.dataset.a as Tab) + step]; if (next) this.moveTab(b.dataset.a as Tab, this.order().indexOf(next)); });
    nav.addEventListener('contextmenu', e => {
      const b = at(e); if (!b) return; e.preventDefault(); e.stopPropagation(); const t = b.dataset.a as Tab, L = this.shownTabs(), i = L.indexOf(t), pos = (x: Tab): number => this.order().indexOf(x);
      this.menu(b, [i > 0 && { t: 'Move left', i: 'caret-left', go: () => this.moveTab(t, pos(L[i - 1])) }, i < L.length - 1 && { t: 'Move right', i: 'caret-right', go: () => this.moveTab(t, pos(L[i + 1])) }, this.s.tabs.length > 0 && { t: 'Usual order', i: 'arrow-counter-clockwise', go: () => { this.s.tabs = []; this.plugin.save(); this.plugin.refresh(); this.drawNav(); } }, { p: 'You can also drag a tab.' }], `Move ${t}`);
    });
  }
  drawNav(): void {
    const nav = this.root.querySelector<HTMLElement>('.top nav')!;
    this.keep(nav, () => fill(nav, html`${this.shownTabs().map(t => html`<button type="button" draggable="true" data-do="tab" data-a="${t}" data-k="tab-${t}"${t === this.tab ? raw(' aria-current="page"') : ''} title="${t}">${icon(TABS[t])}<span class="t">${t}</span>${SCREENS[t].badge?.(this)}</button>`)}`));
    this.root.querySelector('h1')!.textContent = this.tab;
    for (const [k, l] of [['back', this.before], ['fwd', this.after]] as const) this.root.querySelector<HTMLButtonElement>(`[data-do=${k}]`)!.disabled = !l.length;
  }
  /** Something changed outside this tab: a note was edited, a lookup finished. A cell that is being typed in is left alone. */
  refresh(): void {
    if (!this.root?.isShown()) { this.dirty = true; return; }
    const cell = this.tab === 'Handover' ? handover.cellOf(this.root.doc.activeElement) : null;
    // New rows from outside: the cell being typed in may now be another row, so it lets go before the table is drawn again.
    if (cell && this.drawnRows !== this.plugin.ho.rows) cell.blur();
    if (cell && this.drawnRows === this.plugin.ho.rows) { this.drawNav(); handover.side(this); this.dirty = true; } else this.draw();
  }
  keep(root: HTMLElement, fn: () => void): void {
    const all = (q: string): HTMLElement[] => [...root.querySelectorAll<HTMLElement>(q)], a = root.doc.activeElement as HTMLElement | null, k = (a && root.contains(a) && a.dataset.k) || '';
    const caret = k && a!.matches('input:not([type=checkbox],[type=number]),textarea') ? [(a as HTMLInputElement).selectionStart, (a as HTMLInputElement).selectionEnd] as [number, number] : null;
    const pos = all('[data-s]').map(e => [e.dataset.s!, e.scrollTop, e.scrollLeft] as const), open = all('details[open]>[data-k]').map(e => e.dataset.k!), spare = this.fallback; this.fallback = ''; fn();
    for (const o of open) root.querySelector(`summary[data-k="${CSS.escape(o)}"]`)?.parentElement?.setAttribute('open', '');
    for (const [s, top, left] of pos) { const e = root.querySelector(`[data-s="${CSS.escape(s)}"]`); if (e) { e.scrollTop = top; e.scrollLeft = left; } }
    if (k && !root.contains(root.doc.activeElement) && !this.focusKey(k, caret) && spare) this.focusKey(spare);
  }
  focusKey(k: string, caret?: [number, number] | null): boolean {
    if (this.win?.grab?.(k)) return true;
    const e = k ? (this.win?.box ?? this.root).querySelector<HTMLInputElement>(`[data-k="${CSS.escape(k)}"]`) : null; if (!e) return false;
    if (!e.checkVisibility()) { const s = e.closest('.col')?.querySelector<HTMLElement>('.strip'); s?.focus({ preventScroll: true }); return !!s; } // its column is minimized: the strip stands in for it
    e.focus({ preventScroll: !caret }); if (caret) try { e.setSelectionRange(...caret); } catch { /* not a text field */ } return true;
  }
  /** A text box reports its change just as the next click lands. A redraw in that moment would swallow the click, so it waits until the button is up. */
  waiting(job: () => void): boolean { if (this.held) this.jobs.push(job); return this.held; }
  later(job: () => void): void { if (!this.waiting(job)) this.root.win.setTimeout(job); }
  private release(): void { this.held = false; for (const f of this.jobs.splice(0)) f(); }

  /* ── doing things ── */
  run(name: string, a: string, el: HTMLElement): void {
    try { const r = this.win?.does[name] ? this.win.does[name](a, el) : DOES[name]?.(this, a, el); if (r instanceof Promise) r.catch((e: unknown) => this.fail(e)); } catch (e) { this.fail(e); }
  }
  /** Does something, shows it, and offers Undo when fn returned a way back. */
  async act(fn: () => Undo | void | Promise<Undo | void>, msg: string, more?: [string, () => unknown]): Promise<boolean> {
    let undo: Undo | void; try { undo = await fn(); } catch (e) { this.fail(e); this.draw(); return false; }
    this.draw(); this.win?.draw(); this.plugin.refresh(); this.toast(msg, undo ?? null, more); return true; // a second tab must see it too
  }
  async undo(): Promise<void> {
    const u = this.undoTo; this.undoTo = null; this.hideToast(); if (!u) return;
    try { await u(); } catch (e) { this.fail(e); } this.draw(); this.win?.draw(); this.plugin.refresh();
  }
  /** Goes on with what was done in another view of the plugin, so Undo works here too. */
  take(from: Desk): void { this.undoTo = from.undoTo; from.undoTo = null; }
  extra(): unknown { const f = this.follow; this.follow = null; this.hideToast(); return f?.(); }
  fail(e: unknown): void { console.error('SOC Desk', e); new Notice(`SOC Desk: ${reason(e)}`, 9000); }
  openUrl(u: string): void { const to = cleanUrl(u); if (to) this.root.win.open(to); else this.toast('That is not a web address'); }
  async copy(text: string, msg: string): Promise<void> { try { await this.root.win.navigator.clipboard.writeText(text); this.toast(msg); } catch { this.toast('Copying was blocked. Click in the window and try again'); } }

  /** Copies a table for Teams, Outlook or Excel, and plain text for everything else. */
  async copyTable(page: string, text: string, msg: string): Promise<void> {
    const w = this.root.win as Window & typeof globalThis, part = (type: string, t: string): Record<string, Blob> => ({ [type]: new Blob([t], { type }) });
    try { await w.navigator.clipboard.write([new w.ClipboardItem({ ...part('text/html', page), ...part('text/plain', text) })]); this.toast(msg); } catch { this.toast('Copying was blocked. Click in the window and try again'); }
  }

  /* ── messages and menus. Both live in whatever is on top, because Obsidian keeps the focus inside an open window ── */
  host(): HTMLElement { return this.win?.contentEl ?? this.root; }
  home(): void { if (this.pop.parentElement !== this.host()) { this.host().append(this.pop, this.note); if (this.up) this.place(); } }
  toast(msg: string, undo: Undo | null = null, more?: [string, () => unknown]): void {
    this.home(); if (!this.note.isConnected) return; this.undoTo = undo; this.follow = more?.[1] ?? null; this.up = true; this.place();
    fill(this.note, html`<span>${msg}</span>${more ? html`<button type="button" data-do="extra">${more[0]}</button>` : ''}${undo ? raw('<button type="button" data-do="undo">Undo</button>') : ''}`);
    const w = this.root.win, hide = (): void => { w.clearTimeout(this.timer); this.timer = w.setTimeout(() => this.note.matches(':hover,:focus-within') ? hide() : this.hideToast(), undo || more ? 6500 : 2800); }; hide();
  }
  private place(): void {
    const t = this.note, r = (this.win?.modalEl.isConnected ? this.win.modalEl : this.root).getBoundingClientRect(); t.style.maxWidth = `${Math.min(760, r.width - 16)}px`; if (t.matches(':popover-open')) t.hidePopover(); t.showPopover();
    t.style.left = `${r.left + r.width / 2}px`; t.style.bottom = `${this.root.win.innerHeight - r.bottom + 22}px`;
  }
  private hideToast(): void { this.up = false; if (this.note.matches(':popover-open')) this.note.hidePopover(); }
  menu(from: HTMLElement, items: Items | (() => Items), label: string): void {
    if (this.waiting(() => this.menu(from, items, label))) return; // a right click: the browser would close the menu again when the button comes up
    this.home(); const m = this.pop, w = this.root.win; this.from = from.dataset.k ?? ''; this.items = items; m.setAttribute('aria-label', label); this.fillMenu(); if (!m.matches(':popover-open')) m.showPopover();
    const r = from.getBoundingClientRect(), W = m.offsetWidth, H = m.offsetHeight, left = r.right - W < this.root.getBoundingClientRect().left ? r.left : r.right - W; // under its button, and never over what is left of the plugin
    m.style.left = `${Math.max(8, Math.min(w.innerWidth - W - 8, left))}px`; m.style.top = `${r.bottom + H + 8 < w.innerHeight || r.top < H ? Math.min(r.bottom + 4, w.innerHeight - H - 8) : r.top - H - 4}px`;
    (m.querySelector<HTMLElement>('[aria-checked=true]') ?? m.querySelector<HTMLElement>('[role^=menuitem]'))?.focus(); from.setAttribute('aria-expanded', 'true');
  }
  private fillMenu(): void {
    this.shown = (typeof this.items === 'function' ? this.items() : this.items).filter((x): x is Item => !!x);
    fill(this.pop, html`${this.shown.map((t, i) => t === '-' ? raw('<hr>') : 'p' in t ? html`<p>${t.p}</p>` : html`<button type="button" role="${t.on == null ? 'menuitem' : t.stay ? 'menuitemcheckbox' : 'menuitemradio'}"${t.on == null ? '' : html` aria-checked="${tf(t.on)}"`} tabindex="-1" data-mi="${i}">${t.html ?? (t.i ? icon(t.i) : '')}<span>${t.t}</span>${t.on ? icon('check', 't') : ''}</button>`)}`);
  }
  get menuOpen(): boolean { return !!this.pop?.matches(':popover-open'); }
  closeMenu(): boolean { if (closePick()) return true; const open = this.pop.matches(':popover-open'); if (open) this.pop.hidePopover(); return open; }
  private async choose(i: number): Promise<void> {
    const t = this.shown[i]; if (!t || t === '-' || 'p' in t) return; if (!t.stay) this.closeMenu();
    try { await t.go(); } catch (e) { this.fail(e); } if (t.stay && this.pop.matches(':popover-open')) { this.fillMenu(); (this.pop.querySelector<HTMLElement>(`[data-mi="${i}"]`) ?? [...this.pop.querySelectorAll<HTMLElement>('[data-mi]')].pop())?.focus(); }
  }

  /* ── every click, key and change of the plugin comes through here ── */
  bind(el: HTMLElement, w?: Win): void {
    const own = (): Handlers => w ?? this.under, near = (e: Event, q: string): HTMLElement | null => (e.target as Element | null)?.closest?.<HTMLElement>(q) ?? null;
    const safe = (f: () => void): void => { try { f(); } catch (e) { this.fail(e); } };
    el.addEventListener('pointerdown', () => { this.held = true; this.was = this.pop.matches(':popover-open') ? this.from : ''; }, true);
    for (const t of ['pointerup', 'pointercancel'] as const) el.addEventListener(t, () => this.root.win.setTimeout(() => this.release()), true);
    el.addEventListener('pointerleave', () => { if (this.held) this.root.win.setTimeout(() => this.release(), 400); });
    el.addEventListener('mousedown', e => { if (near(e, '[data-keep]')) e.preventDefault(); }); // these buttons act where the cursor is, so it must stay there
    el.addEventListener('click', e => {
      this.held = false; const mi = near(e, '[data-mi]'); if (mi) return void this.choose(+mi.dataset.mi!);
      const a = near(e, 'a'); if (a) { e.preventDefault(); if (a.closest('.tt:not(.eg)')) handover.linkMenu(this, a); return; }
      const b = near(e, '[data-do]') as HTMLButtonElement | null; if (!b || b.disabled) return;
      if (e.detail && b.classList.contains('hasmenu') && this.was && this.was === b.dataset.k) { this.was = ''; return; } this.run(b.dataset.do!, b.dataset.a ?? '', b);
    });
    el.addEventListener('auxclick', e => { if (near(e, 'a')) e.preventDefault(); });
    el.addEventListener('input', e => safe(() => own().input?.(this, e as InputEvent))); el.addEventListener('change', e => safe(() => own().change?.(this, e)));
    el.addEventListener('keydown', e => safe(() => {
      if (e.isComposing) return; const t = e.target as HTMLElement; if (own().key?.(this, e)) return e.preventDefault();
      const list = t.closest?.('.pop,[role=tablist]'), step = ({ ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 } as Record<string, number>)[e.key]; if (!list || !(step || e.key === 'Home' || e.key === 'End')) return;
      e.preventDefault(); const L = [...list.querySelectorAll<HTMLElement>('[role^=menuitem],[role=tab]')], n = L[e.key === 'Home' ? 0 : e.key === 'End' ? L.length - 1 : (L.indexOf(t) + step + L.length) % L.length]; n?.focus(); if (n?.matches('[role=tab]')) n.click();
    }));
  }

  /* ── clocks: only text that changed is touched, and nothing runs while the tab is hidden ── */
  protected tick(): void {
    if (this.root.doc.hidden || !this.root.isShown()) return; const t = this.root.querySelector('time')!, now = `${hm(Date.now())} UTC`; if (t.textContent !== now) t.textContent = now;
    if (this.dirty && !(this.tab === 'Handover' && handover.cellOf(this.root.doc.activeElement))) this.draw(); const m = Math.floor(Date.now() / 6e4); // late cases, due dates and the numbers on the tabs move with the clock
    if (m !== this.minute && !this.win && !this.root.querySelector('.case.drag') && !this.pop.matches(':popover-open')) { this.minute = m; if (this.tab === 'Board' || this.tab === 'Tasks') this.draw(); else this.drawNav(); }
    if (this.tab === 'Board') board.tick(this); for (const w of this.wins) (w as { tick?(): void }).tick?.();
  }
}
