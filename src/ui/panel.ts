/** The ticket of the case note you are in, docked next to it in Obsidian's sidebar. It is the same ticket as in the window on the board. */
import { str } from '../util.ts';
import { ItemView, type ViewStateResult, type Workspace, type WorkspaceLeaf } from 'obsidian';
import type SocDesk from '../main.ts';
import { empty } from './bits.ts';
import { Desk, VIEW, type Handlers, type Tab } from './desk.ts';
import { btn, fill } from './html.ts';
import { Ticket } from './ticket.ts';

export const PANEL = 'soc-desk-ticket';
const KEY = 'soc-desk-side';

export class Panel extends Desk {
  /** The note whose ticket belongs here. While nobody can see the panel, it is ahead of the ticket that is in it. */
  private path = ''; private coming = ''; private ticket: Ticket | null = null;
  override getViewType(): string { return PANEL; }
  override getDisplayText(): string { return 'Ticket'; }
  protected override get under(): Handlers { return this.ticket ?? {}; }

  override getState(): Record<string, unknown> { return { path: this.path }; }
  override async setState(state: unknown, r: ViewStateResult): Promise<void> {
    const p = (state as { path?: unknown } | null)?.path; await this.want(typeof p === 'string' ? p : this.path); await ItemView.prototype.setState.call(this, state, r); this.plugin.side.follow(); // the note in front may be another one than when this was saved
  }
  override async onOpen(): Promise<void> {
    this.frame('socd-side'); this.register(this.contentEl.onWindowMigrated(() => { this.put(null); void this.bring(); })); // the text of a ticket is tied to the window it was made in
    this.put(null);
    this.registerEvent(this.app.vault.on('rename', (f, old) => { if (old === this.path) { this.path = f.path; this.app.workspace.requestSaveLayout(); } }));
  }
  override async onClose(): Promise<void> { this.closeMenu(); this.put(null); }

  /** Shows the ticket of this note, or remembers it until the panel can be seen. */
  async want(path: string): Promise<void> { if (path !== this.path) { this.path = path; this.app.workspace.requestSaveLayout(); } await this.bring(); }
  private async bring(): Promise<void> {
    if (!this.root?.isConnected) return; if (!this.root.isShown()) { this.dirty = true; return; } this.dirty = false; const { path, cases } = this;
    if (!cases.get(path)) { this.coming = ''; this.put(null); return; } if (this.ticket?.path === path || this.coming === path) return;
    this.coming = path; const t = await cases.ticket(path).catch(() => null); if (this.coming !== path) return; this.coming = ''; const c = cases.get(path); if (t && c && path === this.path) this.put(new Ticket(this, c, t, true));
  }
  /** Puts this ticket in place of the one that is here. What was still being typed in that one is saved. */
  private put(t: Ticket | null): void {
    const old = this.ticket; this.ticket = t; if (old) this.wins.remove(old); if (t) { this.wins.push(t); this.root.append(t.contentEl); } this.home();
    if (old) { old.closed(); old.contentEl.remove(); } this.view.toggle(!t); if (t) t.draw(); else this.blank();
  }
  private blank(): void {
    if (this.waiting(() => this.blank())) return; const { cases } = this, why = cases.broken.get(this.path);
    this.keep(this.view, () => fill(this.view, !cases.ready ? empty('kanban', 'Reading your case notes', 'This takes a moment when Obsidian starts.') : why ? empty('warning', 'This note cannot be read', why) : empty('note-pencil', 'No ticket to show', 'Open a case note, and its ticket is here next to it.', btn('Open the board', 'tab', { a: 'Board', k: 'board' }))));
  }

  /* ── what a ticket asks of the view it is in ── */
  override draw(): void { this.plugin.refresh(); }
  override refresh(): void { void this.bring(); if (this.root?.isShown()) this.ticket?.renew(); }
  override go(t: Tab): void { void this.plugin.show(t).then(d => { if (t === 'Handover') { d.take(this); Object.assign(d.ho, { mode: 'write', hot: this.ho.hot }); d.draw(); } }, e => this.fail(e)); }
  protected override escape(): void { const w = this.app.workspace; if (!this.ticket?.escape()) w.setActiveLeaf(w.getMostRecentLeaf()!, { focus: true }); }
  protected override tick(): void { if (this.root.doc.hidden || !this.root.isShown()) return; if (this.dirty) this.refresh(); this.ticket?.tick(); }
}

const seen = (l: WorkspaceLeaf): boolean => l.view.containerEl.isShown();
const noteIn = (l: WorkspaceLeaf | null): string => { const v = l?.getViewState(); return v?.type === 'markdown' ? str(v.state?.file) : ''; };
/** Opens the panel and keeps it on the case note you are in. */
export class Side {
  private readonly plugin: SocDesk; private readonly w: Workspace;
  constructor(plugin: SocDesk) { this.plugin = plugin; this.w = plugin.app.workspace; }
  private get leaf(): WorkspaceLeaf | undefined { return this.w.getLeavesOfType(PANEL)[0]; }
  /** Set while the sidebar is only open for this panel: it was folded before. Then it makes room for the board, and comes back with the note. It ends as soon as the sidebar is opened or folded by hand. */
  private get ours(): 'open' | 'folded' | null { const is = this.w.rightSplit.collapsed ? 'folded' : 'open'; return this.plugin.app.loadLocalStorage(KEY) === is ? is : null; }
  private set ours(v: 'open' | 'folded' | null) { this.plugin.app.saveLocalStorage(KEY, v); }

  async open(path: string): Promise<void> {
    const { w } = this, folded = w.rightSplit.collapsed, leaf = await w.ensureSideLeaf(PANEL, 'right', { active: false, reveal: true, state: { path } });
    if (folded && !w.rightSplit.collapsed) this.ours = 'open'; if (leaf.view instanceof Panel) leaf.view.refresh(); // it can be seen from here on
  }
  /** Another tab or another note is in front now. */
  follow(): void {
    const { w, leaf } = this, { rightSplit } = w; if (!w.layoutReady) return; if (!leaf) { this.ours = null; return; } const { ours } = this, at = w.getMostRecentLeaf(), path = noteIn(at);
    if (this.plugin.cases.get(path) || this.plugin.cases.broken.has(path)) { if (ours === 'folded') { rightSplit.expand(); this.ours = 'open'; } if (leaf.view instanceof Panel) void leaf.view.want(path); return; }
    if (at?.getViewState().type !== VIEW || ours !== 'open' || leaf.getRoot() !== rightSplit || !seen(leaf)) return;
    let beside = false; w.iterateAllLeaves(l => { if (seen(l) && this.plugin.cases.get(noteIn(l))) beside = true; }); if (!beside) { rightSplit.collapse(); this.ours = 'folded'; } // with the note still on screen, the panel stays with it
  }
  /** The sidebar may just have been opened or folded by hand. */
  look(): void { if (!this.ours) this.ours = null; }
}
