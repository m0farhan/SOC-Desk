/** The daily hunt notes and the tracker that Claude's workflow writes. The only thing that is changed in them is the status of a hunt. */
import { TFile, type App, type Plugin } from 'obsidian';
import type { Settings } from '../settings.ts';
import { parseHunt, type Hunt } from './parse.ts';
import { COLS, lines, readTracker, setInNote, setInTracker, stateOf, type Line, type State, type Tracker } from './tracker.ts';

export class HuntStore {
  private readonly hunts = new Map<string, Hunt>(); private sorted: Hunt[] | null = null; private track: Tracker | null = null; private table: Line[] | null = null; ready = false;
  private readonly app: App; private readonly cfg: () => Settings; private readonly changed: () => void; private readonly save: () => void;
  constructor(app: App, cfg: () => Settings, changed: () => void, save: () => void) { this.app = app; this.cfg = cfg; this.changed = changed; this.save = save; }

  start(plugin: Plugin): void {
    const { vault } = this.app, one = (f: unknown): void => { if (f instanceof TFile && this.holds(f.path)) void this.read(f).then(this.changed); };
    plugin.registerEvent(vault.on('modify', one)); plugin.registerEvent(vault.on('create', one));
    plugin.registerEvent(vault.on('delete', f => { if (this.forget(f.path)) this.changed(); }));
    plugin.registerEvent(vault.on('rename', (f, old) => { if (this.forget(old)) this.changed(); one(f); }));
  }
  private holds(path: string): boolean { return path.endsWith('.md') && (path === this.cfg().tracker || path.startsWith(this.cfg().hunts + '/')); }
  private forget(path: string): boolean { const was = path === this.cfg().tracker ? !!this.track : this.hunts.delete(path); if (path === this.cfg().tracker) this.track = null; this.sorted = this.table = null; return was; }
  private async read(f: TFile): Promise<void> { try { const t = await this.app.vault.cachedRead(f); if (f.path === this.cfg().tracker) this.track = readTracker(t); else this.hunts.set(f.path, parseHunt(f.path, t)); this.sorted = this.table = null; } catch { /* removed or locked just now; the next change reads it again */ } }
  /** What was read before stays until it is read again, so a screen that is drawn meanwhile does not see half of the hunts. */
  async load(): Promise<void> {
    const { vault } = this.app, { tracker } = this.cfg(), there = (p: string): boolean => this.holds(p) && !!vault.getAbstractFileByPath(p); await Promise.all(vault.getMarkdownFiles().filter(f => this.holds(f.path)).map(f => this.read(f)));
    for (const p of [...this.hunts.keys()]) if (p === tracker || !there(p)) this.hunts.delete(p); if (!there(tracker)) this.track = null; this.sorted = this.table = null; this.ready = true; this.changed();
  }

  /** Newest first. */
  all(): Hunt[] { return this.sorted ??= [...this.hunts.values()].sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title)); }
  /** The tracker as a table, plus the hunts that are not in it. */
  lines(): Line[] { return this.table ??= lines(this.track, this.all()); }
  cols(): string[] { return this.track?.cols ?? COLS; }
  /** A status is changed in the tracker first, so that one counts. A row that is struck through only counts when there is no other. */
  status(h: Hunt): string { const L = this.lines(); return (L.find(l => l.hunt === h && !l.off) ?? L.find(l => l.hunt === h))?.v.status || h.status; }
  state(h: Hunt): State { return stateOf(this.status(h)); }
  /** Writes the status where the workflow keeps it: the row in the tracker, and the hunt note. Gives the way back. */
  async setStatus(h: Hunt, to: State): Promise<() => Promise<void>> {
    const { vault } = this.app, old = this.state(h), back: (() => Promise<void>)[] = [], all = async (): Promise<void> => { for (const f of back.splice(0)) await f(); this.changed(); };
    const put = async (path: string, edit: (t: string, status: string) => string): Promise<void> => {
      const f = vault.getAbstractFileByPath(path); if (!(f instanceof TFile)) return; let was = '', now = ''; await vault.process(f, t => { was = t; return now = edit(t, to); }); await this.read(f);
      if (was !== now) back.push(async () => { await vault.process(f, t => t === now ? was : edit(t, old)); await this.read(f); });
    };
    try { await put(this.cfg().tracker, (t, s) => setInTracker(t, h.file, s)); await put(h.path, setInNote); if (this.state(this.hunts.get(h.path) ?? h) !== to) throw new Error('The row of this hunt in the tracker could not be changed.'); } catch (e) { await all(); throw e; } this.changed(); return all;
  }
  get(path: string): Hunt | undefined { return this.hunts.get(path); }
  byName(file: string): string | null { const n = file.replace(/^.*\//, '').replace(/\.md$/, ''); return this.all().find(h => h.file === n)?.path ?? null; }
  isRead(h: Hunt): boolean { const s = this.cfg(); return h.date < s.huntsSince || s.huntsRead.includes(h.path); }
  unread(): number { return this.all().filter(h => !this.isRead(h)).length; }
  markRead(h: Hunt): void { if (this.isRead(h)) return; const s = this.cfg(); s.huntsRead = [...s.huntsRead.filter(p => this.app.vault.getAbstractFileByPath(p)), h.path]; this.save(); }
}
