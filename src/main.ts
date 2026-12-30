/** SOC Desk: the case board, the shift handover, indicator lookup, threat intel and phishing analysis in one Obsidian tab. */
import { Notice, Plugin, debounce, type App, type Editor, type WorkspaceLeaf } from 'obsidian';
import { apply, paint } from './custom.ts';
import { CaseStore } from './cases/store.ts';
import { TaskStore } from './cases/tasks.ts';
import { HandoverStore } from './handover/store.ts';
import { HuntStore } from './intel/store.ts';
import { defangIn, refangIn, typeOf } from './lookup/ioc.ts';
import { Lookups, split } from './lookup/run.ts';
import { followRename, merge, readResponder, type Settings } from './settings.ts';
import { Desk, VIEW, type Tab } from './ui/desk.ts';
import { toLookup } from './ui/lookup.ts';
import { insert, noteEditor, noteMenu, reading, redrawn, swap } from './ui/notes.ts';
import { Options } from './ui/options.ts';
import { PANEL, Panel, Side } from './ui/panel.ts';
import { reason } from './util.ts';

const COMMANDS: [id: string, name: string, tab: Tab, icon: string][] = [['open-board', 'Open the board', 'Board', 'layout-dashboard'], ['open-tasks', 'Open the tasks', 'Tasks', 'list-checks'], ['open-handover', 'Open the handover', 'Handover', 'clipboard-list'], ['open-lookup', 'Look up an indicator', 'Lookup', 'search'], ['open-intel', 'Open threat intel', 'Intel', 'newspaper'], ['open-phishing', 'Check a reported email', 'Phishing', 'mail-search']];

export default class SocDesk extends Plugin {
  s!: Settings; private options!: Options; cases!: CaseStore; tasks!: TaskStore; ho!: HandoverStore; hunts!: HuntStore; lk!: Lookups; side!: Side;
  /** The settings as the file last had them, to tell what was changed here since. */
  private known!: Settings; private turn = 0;
  /** The settings file is damaged and could not be kept under another name, so it is not written over. */
  private locked = false;
  private get file(): string { return `${this.manifest.dir}/data.json`; }
  /** Obsidian does not say when it cannot write the file, so it is read back. */
  private readonly write = debounce(async () => {
    if (this.locked) return; const n = ++this.turn, text = JSON.stringify(this.s, undefined, 2), was = this.known, now = this.known = JSON.parse(text) as Settings;
    try { await this.saveData(now); if (n === this.turn && await this.app.vault.adapter.read(this.file) !== text && n === this.turn) throw new Error('The settings could not be saved. Check the free space on the disk.'); } catch (e) { if (n === this.turn) this.known = was; this.fail(e); }
  }, 400, true);
  /** What is in the settings file. Obsidian gives nothing for a damaged one, the same as for none, so a damaged one is kept before it is written over. */
  private async stored(): Promise<unknown> {
    const d: unknown = await this.loadData(), { adapter } = this.app.vault; if (d || !await adapter.exists(this.file)) return d; const copy = this.file.replace(/\.json$/, `.damaged-${Date.now()}.json`);
    try { await adapter.copy(this.file, copy).catch(async () => { await adapter.remove(copy).catch(() => undefined); await adapter.rename(this.file, copy); }); // a full disk has no room for a copy, but a new name still works
      new Notice(`SOC Desk: its settings file is damaged, so it starts with the usual settings. Check "Our own addresses" before you look anything up. The damaged file was kept as ${copy}.`, 0); } catch (e) {
      this.locked = true; console.error('SOC Desk', e); new Notice(`SOC Desk: its settings file ${this.file} is damaged and could not be copied (${reason(e)}), so it is left as it is. SOC Desk starts with the usual settings, and changed settings, read marks and email verdicts are not saved. Repair or remove that file, then restart Obsidian. Check "Our own addresses" before you look anything up.`, 0);
    } return null;
  }
  /** Many changes in a row, such as a sync, cause one redraw. */
  readonly refresh = debounce(() => { for (const d of this.desks()) d.refresh(); }, 40);

  override async onload(): Promise<void> {
    this.s = merge(await this.stored()); this.known = structuredClone(this.s); apply(this.s); this.register(() => { for (const b of this.bodies()) paint(b, {}); }); const cfg = (): Settings => this.s, redraw = (): void => { this.refresh(); };
    this.cases = new CaseStore(this.app, cfg, (path, textOnly) => { if (path) for (const d of this.desks()) for (const w of d.wins) w.outside?.(path); if (!textOnly) redraw(); if (path && path === this.app.workspace.getActiveFile()?.path) this.side.follow(); });
    this.tasks = new TaskStore(this.app, cfg, (path, textOnly) => { if (path) for (const d of this.desks()) for (const w of d.wins) w.outside?.(path); if (!textOnly) redraw(); });
    this.hunts = new HuntStore(this.app, cfg, redraw, () => this.save()); this.ho = new HandoverStore(this.app, cfg, () => { this.refresh(); this.refresh.run(); }, e => this.fail(e)); /* drawn at once, so no key reaches the old number of a row */ this.lk = new Lookups(this.app, cfg, redraw);
    this.side = new Side(this); this.registerView(VIEW, leaf => new Desk(leaf, this)); this.registerView(PANEL, leaf => new Panel(leaf, this)); this.addSettingTab(this.options = new Options(this.app, this)); this.addRibbonIcon('shield-check', 'SOC Desk', () => void this.show());
    for (const [id, name, tab, icon] of COMMANDS) this.addCommand({ id, name, icon, callback: () => void this.show(tab) });
    this.addCommand({ id: 'new-case', name: 'Add a new case', icon: 'plus', callback: async () => { const d = await this.show('Board'); d.run('new', '', d.root); } });
    this.addCommand({ id: 'new-task', name: 'Add a new task, request or goal', icon: 'list-plus', callback: async () => { const d = await this.show('Tasks'); d.run('tnew', '', d.root); } });
    this.addCommand({ id: 'new-board', name: 'Add a new board', icon: 'kanban', callback: async () => { const d = await this.show('Tasks'); d.run('newboard', '', d.root); } });
    this.addCommand({ id: 'look-up-selection', name: 'Look up the selected text', icon: 'text-search', editorCheckCallback: (asking, editor) => { const L = found(editor.getSelection()); if (!L.length) return false; if (!asking) void this.lookUp(L); return true; } });
    this.addCommand({ id: 'show-ticket', name: 'Show the ticket of this note', icon: 'panel-right', checkCallback: asking => { const p = this.app.workspace.getActiveFile()?.path ?? ''; if (!this.cases.get(p)) return false; if (!asking) void this.side.open(p).catch((e: unknown) => this.fail(e)); return true; } });
    for (const on of ['active-leaf-change', 'file-open'] as const) this.registerEvent(this.app.workspace.on(on as 'file-open', () => this.side.follow())); this.registerEvent(this.app.workspace.on('resize', () => this.side.look()));
    this.registerEvent(this.app.workspace.on('quit', tasks => { const last = this.write.run(); if (last) tasks.addPromise(last);
      for (const w of this.desks().flatMap(d => d.wins)) if (w.box.contains(w.box.doc.activeElement)) (w.box.doc.activeElement as HTMLElement).blur(); // a title or time that is still being typed reports itself now
      for (const save of [this.ho.unsaved(), ...this.desks().flatMap(d => d.wins).map(w => w.unsaved?.())]) if (save) tasks.add(save); }));
    this.registerEvent(this.app.workspace.on('editor-menu', (menu, editor) => { const L = found(editor.getSelection()); if (L.length) menu.addItem(i => i.setTitle('Look up in SOC Desk').setIcon('shield-check').setSection('selection').onClick(() => void this.lookUp(L))); noteMenu(this, menu, editor); }));
    this.registerEditorExtension(noteEditor(this)); this.registerMarkdownPostProcessor((el, ctx) => reading(this, el, ctx)); redrawn(this);
    for (const [id, name, icon, run] of [['defang', 'Defang the selected text', 'shield', e => swap(e, defangIn)], ['refang', 'Refang the selected text', 'shield-off', e => swap(e, refangIn)], ['insert-timeline', 'Insert a timeline', 'git-commit-vertical', e => insert(e, 'events')], ['insert-steps', 'Insert steps to tick off', 'list-checks', e => insert(e, 'steps')], ['insert-process-tree', 'Insert a process tree', 'git-fork', e => insert(e, 'chain')]] as [string, string, string, (e: Editor) => (() => void) | null][]) this.addCommand({ id, name, icon, editorCheckCallback: (asking, editor) => { const go = run(editor); if (go && !asking) go(); return !!go; } });
    this.registerEvent(this.app.vault.on('rename', (f, old) => {
      let moved = followRename(this.s, old, f.path); if (moved && this.s.ready) this.again(); for (const v of Object.values(this.s.mails)) for (const k of ['path', 'case'] as const) if (v[k] === old) { v[k] = f.path; moved = true; }
      const i = this.s.huntsRead.indexOf(old); if (i >= 0) { this.s.huntsRead[i] = f.path; moved = true; } if (moved) this.save();
    }));
    this.register(() => { this.lk.list = []; /* look-ups that still wait for their turn stop */ void this.write.run(); this.refresh.cancel(); this.again.cancel(); }); this.app.workspace.onLayoutReady(() => void this.begin().catch((e: unknown) => this.fail(e)));
  }
  /** Runs once the vault is loaded, so the notes that are already there do not arrive as if they were new. */
  private async begin(): Promise<void> {
    if (!this.s.ready) { await readResponder(this.app, this.s); this.s.ready = true; this.save(); }
    this.custom(); this.cases.start(this); this.tasks.start(this); this.hunts.start(this); this.ho.start(this); this.refresh(); this.side.follow(); await Promise.all([this.hunts.load(), this.ho.load()]);
  }
  /** Another device or a sync changed the settings. What was changed here and is not in the file yet is kept. */
  override async onExternalSettingsChange(): Promise<void> {
    const d: unknown = await this.loadData(); if (!d) return; this.locked = false; // half written or damaged: the settings in memory stay
    const s = merge(d), was = this.known, mine = this.s, other = (a: unknown, b: unknown): boolean => JSON.stringify(a) !== JSON.stringify(b); this.turn++; this.known = structuredClone(s); let kept = false;
    for (const k of Object.keys(mine) as (keyof Settings)[]) if (other(mine[k], was[k])) {
      kept = true; if (k !== 'mails') { Object.assign(s, { [k]: mine[k] }); continue; }
      for (const id of new Set([...Object.keys(mine.mails), ...Object.keys(was.mails)])) if (other(mine.mails[id], was.mails[id])) { if (mine.mails[id]) s.mails[id] = mine.mails[id]; else delete s.mails[id]; }
    }
    this.s = s; if (kept) this.save(); this.custom(); if (this.options.containerEl.isShown()) this.options.display(); await this.reread();
  }
  /** Puts the person's own lists and colours in place. */
  custom(): void { apply(this.s); for (const b of this.bodies()) paint(b, this.s.sevColours); }
  /** The main window, and every window that has a part of the plugin in it. */
  private bodies(): Set<HTMLElement> { return new Set([this.app.workspace.containerEl.doc.body, ...this.desks().map(d => d.root.doc.body)]); }
  /** The notes are read again. The handover that is open stays open, unless its folder is another one now. */
  async reread(): Promise<void> { this.cases.scan(); this.tasks.scan(); await Promise.all([this.hunts.load(), this.ho.flush().then(() => this.ho.path.startsWith(`${this.s.handovers}/`) && this.app.vault.getAbstractFileByPath(this.ho.path) ? undefined : this.ho.load())]); this.refresh(); }

  /** The notes are read again once every note in a renamed folder has its new path. */
  private readonly again = debounce(() => { void this.reread().catch((e: unknown) => this.fail(e)); if (this.options.containerEl.isShown()) this.options.display(); }, 300, true);
  /** This plugin's own page in Obsidian's settings. */
  openSettings(): void { const x = (this.app as App & { setting?: { open(): void; openTabById(id: string): unknown } }).setting; x?.open(); x?.openTabById(this.manifest.id); }
  save(): void { this.write(); }
  fail(e: unknown): void { console.error('SOC Desk', e); new Notice(`SOC Desk: ${reason(e)}`, 9000); }
  /** The tabs of the plugin, and the panel. */
  private desks(): Desk[] { return [VIEW, PANEL].flatMap(t => this.app.workspace.getLeavesOfType(t)).map(l => l.view).filter((v): v is Desk => v instanceof Desk); }

  /** Brings the plugin's tab to the front, or opens it. */
  async show(tab?: Tab): Promise<Desk> {
    const { workspace: w } = this.app, recent = w.getMostRecentLeaf(), leaf = w.getLeavesOfType(VIEW)[0] ?? (recent?.view.getViewType() === 'empty' ? recent : w.getLeaf('tab'));
    if (leaf.getViewState().type !== VIEW) await leaf.setViewState({ type: VIEW, active: true, state: tab ? { tab } : {} }); await w.revealLeaf(leaf); w.setActiveLeaf(leaf, { focus: true });
    const d = leaf.view as Desk; if (tab && d.tab !== tab) d.go(tab); return d;
  }
  /** go: also starts it. */
  async lookUp(values: string[], go = false): Promise<void> { toLookup(await this.show('Lookup'), values, go); }
  /** Goes to the tab that already shows this note, or opens it in a new one. ticket: with its ticket next to it. */
  async openNote(path: string, ticket = false): Promise<void> {
    const { workspace: w } = this.app, file = this.cases.file(path), open: WorkspaceLeaf[] = []; w.iterateAllLeaves(l => { const v = l.getViewState(); if (v.type === 'markdown' && v.state?.file === path) open.push(l); });
    const leaf = open[0] ?? w.getLeaf('tab'); if (!open.length) await leaf.openFile(file); await w.revealLeaf(leaf); w.setActiveLeaf(leaf, { focus: true });
    if (ticket) { await this.side.open(path); w.setActiveLeaf(leaf, { focus: true }); }
  }
}
const found = (text: string): string[] => text.length > 20_000 ? [] : split(text).filter(v => typeOf(v)).slice(0, 50);

