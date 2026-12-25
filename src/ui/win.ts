/** A window on top of the plugin. It is an Obsidian window, so Escape, Tab and focus work the way they do everywhere else in Obsidian. */
import { Modal } from 'obsidian';
import type { Desk, Handlers } from './desk.ts';
import { type Html, fill } from './html.ts';

export abstract class Win extends Modal implements Handlers {
  readonly d: Desk; readonly box: HTMLElement;
  /** What to focus when it closes: the button that opened it, unless something better is known by then. */
  back = '';
  /** Set when a click outside began with a menu open: the browser shuts the menu first, and that click must not shut this too. */
  private shield = false;
  /** Buttons inside this window. Anything not listed here is looked up in the plugin's own list. */
  readonly does: Record<string, (a: string, el: HTMLElement) => unknown> = { close: () => this.close() };
  /** docked: it is a part of a view instead of being opened, and that view passes on the clicks and keys. */
  constructor(d: Desk, wide = false, docked = false) {
    super(d.app); this.d = d; this.modalEl.addClass('socd-modal'); if (!wide) this.modalEl.addClass('mid');
    this.modalEl.setAttrs({ role: 'dialog', 'aria-modal': 'true' }); this.contentEl.addClass('socd'); this.box = this.contentEl.createDiv('in'); if (!docked) d.bind(this.contentEl, this);
    this.containerEl.addEventListener('pointerdown', e => { this.shield = (e.target as Element).matches('.modal-bg') && d.menuOpen; }, true);
  }
  abstract label(): string;
  abstract html(): Html;
  input?(d: Desk, e: InputEvent): void;
  change?(d: Desk, e: Event): void;
  key?(d: Desk, e: KeyboardEvent): boolean | void;
  /** A note changed outside this window. */
  outside?(path: string): void;
  /** What is typed but not saved yet, as the job of saving it. Obsidian waits for it before it quits. */
  unsaved?(): (() => Promise<unknown>) | null;
  /** Puts the cursor in something focusKey() cannot focus by itself. */
  grab?(k: string): boolean;
  /** Returns true when Escape was used for something else than closing the window. */
  escape?(): boolean;

  show(focus = ''): this {
    const a = this.d.root.doc.activeElement as HTMLElement | null; this.back ||= (a && this.d.root.contains(a) && a.dataset.k) || '';
    const doc = this.d.root.doc; if (activeDocument !== doc) { window.activeWindow = doc.win; window.activeDocument = doc; } // Obsidian opens a window in whichever of its windows was used last
    this.d.wins.push(this); this.draw(); this.open(); this.d.home(); if (focus) this.d.focusKey(focus); return this;
  }
  draw(): void {
    if (this.d.waiting(() => this.draw())) return;
    this.modalEl.setAttr('aria-label', this.label()); this.d.keep(this.box, () => fill(this.box, this.html()));
  }
  /** Obsidian calls this when Escape is pressed in one of its windows. An Escape that is not marked as used would also take the reader to the last note. */
  onEscapeKey(e: KeyboardEvent): void { if (e.defaultPrevented) return; e.preventDefault(); if (e.isComposing || this.d.closeMenu() || this.escape?.()) return; super.close(); }
  /** With a menu open, that is what closes. */
  override close(): void { if (this.shield) { this.shield = false; this.d.closeMenu(); return; } if (!this.d.closeMenu()) super.close(); }
  override onClose(): void {
    this.d.wins.remove(this); this.d.home(); this.closed?.();
    // Obsidian puts focus back on the element that had it, which may have been redrawn since. Its name is still the same.
    if (!this.d.win) this.d.root.win.setTimeout(() => { if (!this.d.win && !this.d.focusKey(this.back)) this.d.focusKey(`tab-${this.d.tab}`); });
  }
  closed?(): void;
}
