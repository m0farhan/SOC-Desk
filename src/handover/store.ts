/** The handover that is being worked on, kept in its own note. A new handover is always a new note, so an earlier one is never overwritten. */
import { TFile, TFolder, normalizePath, type App, type Plugin } from 'obsidian';
import type { Undo } from '../cases/store.ts';
import type { Settings } from '../settings.ts';
import { iso, ms, reason } from '../util.ts';
import { fromNote, intoNote, toNote } from './note.ts';
import { blankFrom, copyRows, mergeRows, type Row } from './table.ts';

const same = (a: Row[], b: Row[]): boolean => JSON.stringify(a) === JSON.stringify(b);
export class HandoverStore {
  rows: Row[] = []; path = '';
  /** The rows as the note last had them, to tell what was changed there by someone else. */
  private base: Row[] = []; saved = true; ready = false;
  private timer = 0; private writing: Promise<void> = Promise.resolve();
  private readonly app: App; private readonly cfg: () => Settings; private readonly changed: () => void; private readonly failed: (e: unknown) => void;
  constructor(app: App, cfg: () => Settings, changed: () => void, failed: (e: unknown) => void) { this.app = app; this.cfg = cfg; this.changed = changed; this.failed = failed; }

  start(plugin: Plugin): void {
    const { vault, metadataCache: mc } = this.app;
    plugin.registerEvent(vault.on('modify', f => { if (f.path === this.path && this.saved) { const at = f.path; void this.read(at).then(r => { if (r && at === this.path && this.saved && !same(r, this.base)) { this.base = r; this.rows = copyRows(r); this.changed(); } }).catch(this.failed); } }));
    plugin.registerEvent(vault.on('rename', (f, old) => { if (old === this.path) { this.path = f.path; this.changed(); } }));
    plugin.registerEvent(vault.on('delete', f => { if (f.path === this.path) { this.path = ''; void this.load().catch(this.failed); } }));
    let once = false; plugin.registerEvent(mc.on('resolved', () => { if (!once) { once = true; if (!this.path) void this.load().catch(this.failed); } }));
    plugin.register(() => void this.flush());
  }
  /** Handover notes, newest first. */
  list(): { path: string; name: string; at: number }[] {
    const dir = this.cfg().handovers + '/';
    return this.app.vault.getMarkdownFiles().filter(f => f.path.startsWith(dir)).map(f => ({ f, fm: this.app.metadataCache.getFileCache(f)?.frontmatter }))
      .filter(x => x.fm?.['soc-handover'] === true).map(({ f, fm }) => ({ path: f.path, name: f.basename, at: ms(fm?.created) || f.stat.ctime })).sort((a, b) => b.at - a.at);
  }
  private async read(path = this.path): Promise<Row[] | null> { const f = this.app.vault.getAbstractFileByPath(path); if (!(f instanceof TFile)) return null; const R = fromNote(await this.app.vault.read(f)); return R.length ? R : null; }
  /** Reads the open handover again, or opens the newest one. Without one, the table starts from the format and gets a note at the first change. */
  async load(): Promise<void> {
    const at = this.path, kept = (): boolean => this.ready && (!this.saved || this.path !== at); let bad = ''; if (kept()) return; // text that is not in a note yet, or a handover opened while this was reading, stays on the screen
    for (const n of this.list().sort((a, b) => Number(b.path === at) - Number(a.path === at))) {
      const R = await this.read(n.path).catch((e: unknown) => { bad ||= `${n.name} could not be read, so it is not open. ${reason(e)}`; return null; }); if (kept()) return;
      if (R) { this.path = n.path; this.rows = R; this.base = copyRows(R); this.saved = this.ready = true; this.changed(); if (bad) this.failed(new Error(bad)); return; }
    }
    this.path = ''; this.rows = blankFrom(this.cfg().format); this.base = []; this.saved = this.ready = true; this.changed(); if (bad) this.failed(new Error(bad));
  }
  /** Saves the open handover before another one takes its place. The second try is for a key that was pressed during the first. */
  private async done(): Promise<void> { await this.flush(); if (!this.saved) await this.flush(); if (!this.saved) throw new Error('The handover that is open could not be saved, so it stays open.'); }
  async open(path: string): Promise<void> { const R = await this.read(path); if (!R) throw new Error('There is no handover table in that note.'); await this.done(); this.path = path; this.rows = R; this.base = copyRows(R); this.changed(); }

  /** Call after every change to rows. The note is written shortly after the last one. */
  touch(): void { this.saved = false; window.clearTimeout(this.timer); this.timer = window.setTimeout(() => void this.flush(), 600); }
  /** The job of saving what was changed a moment ago, for when Obsidian quits. */
  unsaved(): (() => Promise<void>) | null { return this.saved ? null : () => this.flush(); }
  flush(): Promise<void> {
    window.clearTimeout(this.timer); this.timer = 0; if (this.saved) return this.writing;
    return this.writing = this.writing.then(async () => {
      const R = copyRows(this.rows), f = this.path ? this.app.vault.getAbstractFileByPath(this.path) : null;
      let wrote = R;
      if (f instanceof TFile) await this.app.vault.process(f, t => {
        const there = fromNote(t); wrote = there.length ? mergeRows(this.base, R, there) : R; // what someone else changed in the note is kept
        const next = same(there, wrote) ? t : intoNote(t, wrote); this.base = fromNote(next); return next;
      }); else this.path = (await this.make(R)).path;
      const theirs = !same(wrote, R); if (theirs) this.rows = mergeRows(R, this.rows, wrote);
      if (same(wrote, this.rows)) this.saved = true; if (this.saved || theirs) this.changed();
    }).catch(this.failed);
  }
  private async make(R: Row[]): Promise<TFile> {
    const now = iso(Date.now()), dir = normalizePath(this.cfg().handovers), name = `Handover ${now.slice(0, 10)}`, { vault } = this.app;
    if (!(vault.getAbstractFileByPath(dir) instanceof TFolder)) await vault.createFolder(dir);
    let path = `${dir}/${name}.md`; for (let i = 2; vault.getAbstractFileByPath(path); i++) path = `${dir}/${name} (${i}).md`;
    const text = toNote(R, now); this.base = fromNote(text); return vault.create(path, text);
  }
  /** Starts a new handover in a new note. Undo opens the earlier one again and puts only the new note in the trash, unless it was typed in since. */
  async fresh(R: Row[]): Promise<Undo> {
    await this.done(); const was = this.path, before = copyRows(this.rows), f = await this.make(R); this.path = f.path; this.rows = copyRows(R); this.saved = true; this.changed();
    const made = JSON.stringify(this.rows);
    return async () => { if (this.path !== f.path || JSON.stringify(this.rows) !== made) throw new Error('Not undone, because the new handover was changed after it was started. Open the earlier one from New handover.');
      window.clearTimeout(this.timer); this.timer = 0; this.saved = true; this.path = was; this.rows = before; this.base = (was ? await this.read(was) : null) ?? copyRows(before); await this.app.fileManager.trashFile(f); this.changed(); };
  }
}
