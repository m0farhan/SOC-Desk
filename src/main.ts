/** SOC Desk: the case board, the shift handover, indicator lookup, threat intel and phishing analysis in one Obsidian tab. */
import { Notice, Plugin, debounce, type WorkspaceLeaf } from 'obsidian';
import { apply, paint } from './custom.ts';
import { CaseStore } from './cases/store.ts';
import { TaskStore } from './cases/tasks.ts';
import { HandoverStore } from './handover/store.ts';
import { HuntStore } from './intel/store.ts';
import { typeOf } from './lookup/ioc.ts';
import { Lookups, split } from './lookup/run.ts';
import { merge, readResponder, type Settings } from './settings.ts';
import { Desk, VIEW, type Tab } from './ui/desk.ts';
import { toLookup } from './ui/lookup.ts';
import { Options } from './ui/options.ts';
import { PANEL, Panel, Side } from './ui/panel.ts';
import { reason } from './util.ts';

const COMMANDS: [id: string, name: string, tab: Tab, icon: string][] = [['open-board', 'Open the board', 'Board', 'layout-dashboard'], ['open-tasks', 'Open the tasks', 'Tasks', 'list-checks'], ['open-handover', 'Open the handover', 'Handover', 'clipboard-list'], ['open-lookup', 'Look up an indicator', 'Lookup', 'search'], ['open-intel', 'Open threat intel', 'Intel', 'newspaper'], ['open-phishing', 'Check a reported email', 'Phishing', 'mail-search']];

export default class SocDesk extends Plugin {
  s!: Settings; private options!: Options; cases!: CaseStore; tasks!: TaskStore; ho!: HandoverStore; hunts!: HuntStore; lk!: Lookups; side!: Side;
  private readonly write = debounce(() => this.saveData(this.s).catch((e: unknown) => this.fail(e)), 400, true);
  /** Many changes in a row, such as a sync, cause one redraw. */
  readonly refresh = debounce(() => { for (const d of this.desks()) d.refresh(); }, 40);

  override async onload(): Promise<void> {
    this.s = merge(await this.loadData()); apply(this.s); this.register(() => { for (const b of this.bodies()) paint(b, {}); }); const cfg = (): Settings => this.s, redraw = (): void => { this.refresh(); };
    this.cases = new CaseStore(this.app, cfg, (path, textOnly) => { if (path) for (const d of this.desks()) for (const w of d.wins) w.outside?.(path); if (!textOnly) redraw(); if (path && path === this.app.workspace.getActiveFile()?.path) this.side.follow(); });
    this.tasks = new TaskStore(this.app, cfg, (path, textOnly) => { if (path) for (const d of this.desks()) for (const w of d.wins) w.outside?.(path); if (!textOnly) redraw(); });
    this.hunts = new HuntStore(this.app, cfg, redraw, () => this.save()); this.ho = new HandoverStore(this.app, cfg, redraw, e => this.fail(e)); this.lk = new Lookups(this.app, cfg, redraw);
    this.side = new Side(this); this.registerView(VIEW, leaf => new Desk(leaf, this)); this.registerView(PANEL, leaf => new Panel(leaf, this)); this.addSettingTab(this.options = new Options(this.app, this)); this.addRibbonIcon('shield-check', 'SOC Desk', () => void this.show());
    for (const [id, name, tab, icon] of COMMANDS) this.addCommand({ id, name, icon, callback: () => void this.show(tab) });
    this.addCommand({ id: 'new-case', name: 'Add a new case', icon: 'plus', callback: async () => { const d = await this.show('Board'); d.run('new', '', d.root); } });
    this.addCommand({ id: 'new-task', name: 'Add a new task, request or goal', icon: 'list-plus', callback: async () => { const d = await this.show('Tasks'); d.run('tnew', '', d.root); } });
    this.addCommand({ id: 'look-up-selection', name: 'Look up the selected text', icon: 'text-search', editorCheckCallback: (asking, editor) => { const L = found(editor.getSelection()); if (!L.length) return false; if (!asking) void this.lookUp(L); return true; } });
    this.addCommand({ id: 'show-ticket', name: 'Show the ticket of this note', icon: 'panel-right', checkCallback: asking => { const p = this.app.workspace.getActiveFile()?.path ?? ''; if (!this.cases.get(p)) return false; if (!asking) void this.side.open(p).catch((e: unknown) => this.fail(e)); return true; } });
    for (const on of ['active-leaf-change', 'file-open'] as const) this.registerEvent(this.app.workspace.on(on as 'file-open', () => this.side.follow())); this.registerEvent(this.app.workspace.on('resize', () => this.side.look()));
    this.registerEvent(this.app.workspace.on('quit', tasks => { const last = this.write.run(); if (last) tasks.addPromise(last);
      for (const w of this.desks().flatMap(d => d.wins)) if (w.box.contains(w.box.doc.activeElement)) (w.box.doc.activeElement as HTMLElement).blur(); // a title or time that is still being typed reports itself now
      for (const save of [this.ho.unsaved(), ...this.desks().flatMap(d => d.wins).map(w => w.unsaved?.())]) if (save) tasks.add(save); }));
    this.registerEvent(this.app.workspace.on('editor-menu', (menu, editor) => { const L = found(editor.getSelection()); if (L.length) menu.addItem(i => i.setTitle('Look up in SOC Desk').setIcon('shield-check').setSection('selection').onClick(() => void this.lookUp(L))); }));
    this.registerEvent(this.app.vault.on('rename', (f, old) => {
      let moved = false; if (this.s.tracker === old) { this.s.tracker = f.path; moved = true; } for (const v of Object.values(this.s.mails)) for (const k of ['path', 'case'] as const) if (v[k] === old) { v[k] = f.path; moved = true; }
      const i = this.s.huntsRead.indexOf(old); if (i >= 0) { this.s.huntsRead[i] = f.path; moved = true; } if (moved) this.save();
    }));
    this.register(() => { void this.write.run(); this.refresh.cancel(); }); this.app.workspace.onLayoutReady(() => void this.begin().catch((e: unknown) => this.fail(e)));
  }
  /** Runs once the vault is loaded, so the notes that are already there do not arrive as if they were new. */
  private async begin(): Promise<void> {
    if (!this.s.ready) { await readResponder(this.app, this.s); this.s.ready = true; this.save(); }
    this.custom(); this.cases.start(this); this.tasks.start(this); this.hunts.start(this); this.ho.start(this); this.refresh(); this.side.follow(); await Promise.all([this.hunts.load(), this.ho.load()]);
  }
  /** Another device or a sync changed the settings. */
  override async onExternalSettingsChange(): Promise<void> { this.s = merge(await this.loadData()); this.custom(); if (this.options.containerEl.isShown()) this.options.display(); await this.reread(); }
  /** Puts the person's own lists and colours in place. */
  custom(): void { apply(this.s); for (const b of this.bodies()) paint(b, this.s.sevColours); }
  /** The main window, and every window that has a part of the plugin in it. */
  private bodies(): Set<HTMLElement> { return new Set([this.app.workspace.containerEl.doc.body, ...this.desks().map(d => d.root.doc.body)]); }
  async reread(): Promise<void> { this.cases.scan(); this.tasks.scan(); await Promise.all([this.hunts.load(), this.ho.flush().then(() => this.ho.load())]); this.refresh(); }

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

