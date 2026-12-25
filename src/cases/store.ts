/** Reads and saves cases as the notes they already are. Only the properties and sections that were edited are changed. */
import { TFile, TFolder, normalizePath, parseYaml, stringifyYaml, type App, type Plugin } from 'obsidian';
import type { Settings } from '../settings.ts';
import { iso, ms, reason, str } from '../util.ts';
import { listOf, readIocs, type Edit } from './iocs.ts';
import { SEVERITIES, VERDICTS, fileNameFor, idOf, isCase, readCase, tagsFor, type Case } from './model.ts';
import { merge } from '../prose/merge.ts';
import { PROPS, getSection, partLine, plain, safe, setOwner, setPart, setSection } from './sections.ts';

export type Undo = () => Promise<void> | void;
type Props = Record<string, unknown>;
interface Entry { at: string; field: string; from: string; to: string }
export interface Texts { desc: string; next: string }

/** The order Responder writes properties in. A property that is new to a note goes in its usual place. */
const ORDER = ['pm-task', 'projectId', 'parentId', 'id', 'title', 'type', 'status', 'priority', 'start', 'due', 'progress', 'assignees', 'tags', 'subtaskIds', 'dependencies', 'createdAt', 'updatedAt', 'completed', 'recurrence', 'timeEstimate', 'timeLogs', 'customFields', 'key', 'issueType', 'bucket', 'severity', 'verdict', 'flagged', 'occurredAt', 'detectedAt', 'respondedAt', 'containedAt', 'resolvedAt', 'iocs', 'caseDetails', 'attack', 'links', 'activity'];
/** These are left out of a note when they are empty, never written as ''. */
const OPTIONAL = new Set(['completed', 'severity', 'verdict', 'detectedAt', 'respondedAt', 'resolvedAt', 'requestedBy']);
/** Changes to these go into the note's own history, in the form Responder uses. */
const LOGGED = new Set(['status', 'due', 'severity', 'verdict', 'assignees', 'detectedAt', 'respondedAt', 'resolvedAt']);
const show = (v: unknown): string => Array.isArray(v) ? v.join(', ') : str(v);

function put(fm: Props, k: string, v: unknown): void {
  if (k in fm || !ORDER.includes(k)) { fm[k] = v; return; }
  const later = new Set(ORDER.slice(ORDER.indexOf(k) + 1)), all = Object.entries(fm), i = all.findIndex(([n]) => later.has(n));
  if (i < 0) { fm[k] = v; return; }
  for (const [n] of all.slice(i)) delete fm[n]; fm[k] = v; for (const [n, x] of all.slice(i)) fm[n] = x;
}
const set = (fm: Props, k: string, v: unknown): void => { if (v === undefined || (OPTIONAL.has(k) && show(v) === '')) delete fm[k]; else put(fm, k, v); };

/** Lines in the note's own history, and taking them out again when the change is undone. */
function log(fm: Props, mine: Entry[]): void { if (mine.length) put(fm, 'activity', [...(Array.isArray(fm.activity) ? fm.activity as unknown[] : []), ...mine]); }
function forget(fm: Props, mine: Entry[]): void {
  if (!mine.length || !Array.isArray(fm.activity)) return; const left = (fm.activity as Entry[]).filter(e => !mine.some(m => m.at === show(e?.at) && m.field === e?.field && m.from === show(e?.from) && m.to === show(e?.to)));
  if (left.length) fm.activity = left; else delete fm.activity;
}

/** What is wrong with the properties, without the parser's own words. Its line numbers start after the first ---. */
export function badLine(t: string): string { const n = Number(t.match(/at line (\d+)/)?.[1] ?? 0) + 1; return n < 2 ? 'Its properties are not written correctly.' : /nested mappings/i.test(t) ? `The text on line ${n} has a colon in it, so it needs quotes around it.` : `Line ${n} is not written correctly.`; }

export class CaseStore {
  readonly cases = new Map<string, Case>(); ready = false;
  /** Case notes whose properties Obsidian cannot read, and why. Without this they would be missing from the board without a word. */
  readonly broken = new Map<string, string>();
  readonly app: App; protected readonly cfg: () => Settings; private readonly changed: (path: string, textOnly?: boolean) => void;
  /** changed: a case is different now. textOnly: its properties are the same, so only the text of the note was edited. */
  constructor(app: App, cfg: () => Settings, changed: (path: string, textOnly?: boolean) => void) { this.app = app; this.cfg = cfg; this.changed = changed; }

  start(plugin: Plugin): void {
    const { metadataCache: mc, vault } = this.app;
    this.scan(); this.ready = true; let settled = false;
    plugin.registerEvent(mc.on('resolved', () => { if (!settled) { settled = true; this.scan(); this.changed(''); } }));
    plugin.registerEvent(mc.on('changed', (f, _data, cache) => {
      if (!this.holds(f.path)) return; void this.doubt(f);
      const was = JSON.stringify(this.cases.get(f.path)); this.keep(f.path, cache.frontmatter); const is = JSON.stringify(this.cases.get(f.path));
      if (was || is) this.changed(f.path, was === is);
    }));
    plugin.registerEvent(vault.on('delete', f => { const bad = this.broken.delete(f.path); if (this.cases.delete(f.path) || bad) this.changed(f.path); }));
    plugin.registerEvent(vault.on('rename', (f, old) => {
      const had = this.cases.delete(old); if (this.broken.delete(old)) { if (f instanceof TFile && this.holds(f.path)) void this.doubt(f); this.changed(old); } if (f instanceof TFile && this.holds(f.path)) this.keep(f.path, mc.getFileCache(f)?.frontmatter); if (had || this.cases.has(f.path)) this.changed(f.path);
    }));
  }
  /** The folder it looks after, and how a note in there is read. */
  protected root(): string { return this.cfg().cases; }
  protected read(path: string, fm: Props): Case { return readCase(path, fm, this.cfg().statuses); }
  private holds(path: string): boolean { return path.endsWith('.md') && path.startsWith(this.root() + '/'); }
  private keep(path: string, fm: Props | undefined): void { if (isCase(fm)) this.cases.set(path, this.read(path, fm)); else this.cases.delete(path); }
  scan(): void {
    this.cases.clear(); this.broken.clear();
    for (const f of this.app.vault.getMarkdownFiles()) if (this.holds(f.path)) { this.keep(f.path, this.app.metadataCache.getFileCache(f)?.frontmatter); void this.doubt(f); }
  }
  private async doubt(f: TFile): Promise<void> {
    let why = ''; const was = this.broken.get(f.path) ?? '', c = this.app.metadataCache.getFileCache(f);
    if (c && !c.frontmatter) { // read, but nothing was found at the top
      const y = (await this.app.vault.cachedRead(f)).match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/)?.[1] ?? '';
      if (/^pm-task:[ \t]*true[ \t]*\r?$/m.test(y)) { const names = y.split('\n').map(l => l.match(/^([\w-]+):/)?.[1] ?? ''), twice = names.find((n, i) => n && names.indexOf(n) < i); try { parseYaml(y); } catch (e) { why = twice ? `The property "${twice}" is in it twice.` : badLine(reason(e)); } }
    }
    if (why === was) return; if (why) this.broken.set(f.path, why); else this.broken.delete(f.path); this.changed(f.path);
  }
  all(): Case[] { return [...this.cases.values()]; }
  get(path: string): Case | undefined { return this.cases.get(path); }
  byNumber(id: string): Case | undefined { return this.all().find(c => c.id && c.id.toUpperCase() === id.toUpperCase()); }
  file(path: string): TFile { const f = this.app.vault.getAbstractFileByPath(path); if (f instanceof TFile) return f; throw new Error(`The note is no longer at ${path}.`); }

  /** Changes some properties of one note. Everything else in the note stays as it is. */
  async save(path: string, next: Props): Promise<Undo> {
    const file = this.file(path), at = iso(Date.now()), before: Props = {}, mine: Entry[] = [];
    await this.app.fileManager.processFrontMatter(file, (fm: Props) => {
      if (!isCase(fm)) throw new Error(`${file.basename} is no longer a case note.`);
      for (const [k, v] of Object.entries(next)) {
        const from = show(fm[k]), to = show(v); if (from === to && k in fm) continue;
        before[k] = fm[k] === undefined ? undefined : structuredClone(fm[k]);
        const stamped = 'status' in next && /^res(ponded|olved)At$/.test(k) && to !== ''; // set by the move itself, not by hand
        if (LOGGED.has(k) && from !== to && !stamped) mine.push({ at, field: k, from, to });
        set(fm, k, v);
      }
      if (!Object.keys(before).length) return;
      log(fm, mine);
      fm.updatedAt = at; this.keep(file.path, fm);
    });
    if (!Object.keys(before).length) return () => undefined;
    return async () => {
      await this.app.fileManager.processFrontMatter(file, (fm: Props) => {
        for (const [k, v] of Object.entries(before)) if (show(fm[k]) === show(next[k])) set(fm, k, v); // something changed since then is left alone
        forget(fm, mine); fm.updatedAt = iso(Date.now()); this.keep(file.path, fm);
      });
    };
  }

  /* ── subtasks. A note names its parent, and the parent has a list of what is below it. Responder reads both, so both are kept ── */
  parts(c: Case): Case[] { return c.uid ? this.all().filter(x => x.parent === c.uid).sort((a, b) => ms(a.created) - ms(b.created) || a.full.localeCompare(b.full, 'en', { numeric: true })) : []; }
  parentOf(c: Case): Case | undefined { return c.parent && c.parent !== '?' ? this.all().find(x => x.uid === c.parent) : undefined; }
  /** What gets a card of its own: everything but the plain steps of a case. An alert that is attached to another one keeps its card, because it has its own clock. */
  top(): Case[] { const ids = new Set(this.all().map(c => c.uid)); return this.all().filter(c => c.incident || !c.parent || !ids.has(c.parent)); }
  /** Whether b is somewhere below a. */
  within(a: Case, b: Case): boolean { const seen = new Set<string>(); for (let p = this.parentOf(b); p && !seen.has(p.path); p = this.parentOf(p)) { if (p.path === a.path) return true; seen.add(p.path); } return false; }
  private owner(p: Case | null | undefined, project: string): string {
    if (p) return `Parent: [[${this.file(p.path).basename}|${plain(p.full)}]]`;
    for (const f of this.app.vault.getMarkdownFiles()) { const fm = this.app.metadataCache.getFileCache(f)?.frontmatter; if (fm?.['pm-project'] === true && show(fm.id) === project) return `Project: [[${f.basename}|${plain(show(fm.title) || f.basename)}]]`; } return '';
  }
  /** Puts a subtask in the list of this parent, or takes it out. */
  private async list(p: Case, kid: { uid: string; name: string; full: string; done: boolean }, on: boolean): Promise<void> {
    const f = this.file(p.path); await this.app.fileManager.processFrontMatter(f, (fm: Props) => { const L = (Array.isArray(fm.subtaskIds) ? fm.subtaskIds as unknown[] : []).filter(x => x !== kid.uid); put(fm, 'subtaskIds', on ? [...L, kid.uid] : L); fm.updatedAt = iso(Date.now()); this.keep(f.path, fm); });
    await this.app.vault.process(f, t => setPart(t, kid.name, on ? partLine(kid.name, kid.full, kid.done) : ''));
  }
  /** Makes one note a subtask of another. to '' takes it out of the one it is in. */
  async link(path: string, to: string): Promise<Undo> {
    const c = this.get(path), p = to ? this.get(to) : null, old = c && this.parentOf(c); if (!c || p === undefined) throw new Error('That note is no longer there.');
    if (!c.uid || (p && !p.uid)) throw new Error('One of the notes has no id, so they cannot be joined.'); if (p && (p.path === path || this.within(c, p))) throw new Error('Something cannot be part of itself.'); if (p && p.project !== c.project) throw new Error('They are in different projects.'); if (p?.path === old?.path && c.parent !== '?') return () => undefined;
    const me = (): string => this.all().find(y => y.uid === c.uid)?.path ?? c.path;
    const kid = () => { const x = this.get(me()) ?? c; return { uid: c.uid, name: this.file(me()).basename, full: x.full, done: !!this.cfg().statuses[x.col]?.done }; }, own = (x: Case | null | undefined) => { const line = this.owner(x, c.project); return this.app.vault.process(this.file(me()), t => setOwner(t, line)); };
    const now = (x: Case): Case => this.all().find(y => y.uid === x.uid) ?? x; // by id, because a note can be renamed before this is undone
    if (old) await this.list(old, kid(), false); const back = await this.save(path, { parentId: p?.uid ?? null, type: p ? 'subtask' : 'task' }); await own(p); if (p) await this.list(p, kid(), true);
    return async () => { if (p) await this.list(now(p), kid(), false); await back(); await own(old && now(old)); if (old) await this.list(now(old), kid(), true); };
  }
  /** Makes a new subtask, in the folder with the name of its parent, where Responder keeps them too. */
  async addPart(path: string, title: string): Promise<Undo> {
    const p = this.get(path); if (!p?.uid) throw new Error('This note has no id, so it cannot have subtasks.'); const { statuses, me } = this.cfg(), at = iso(Date.now()), now = new Date(), two = (n: number): string => String(n).padStart(2, '0'), dir = p.path.replace(/\.md$/, ''), had = !!this.app.vault.getAbstractFileByPath(dir);
    const fm: Props = { ...this.basics(title, p.project), parentId: p.uid, type: 'subtask', status: statuses[0].id, priority: 'medium', start: `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`, due: '', progress: 0, assignees: me ? [me] : [], tags: [], subtaskIds: [], dependencies: [], createdAt: at, updatedAt: at };
    const r = await this.write(dir, title, fm, { desc: '', next: '' }, this.owner(p, p.project)), kid = { uid: show(fm.id), name: r.path.replace(/^.*\/|\.md$/g, ''), full: title, done: false }; await this.list(p, kid, true);
    return async () => { await r.undo(); await this.list(p, kid, false); const f = this.app.vault.getAbstractFileByPath(dir); if (!had && f instanceof TFolder && !f.children.length) await this.app.fileManager.trashFile(f); };
  }

  /** Edits the list of indicators as it is in the note at that moment. The history gets a line for every value that came or went, as Responder writes it. back takes only this change out again. */
  async iocs(path: string, edit: Edit, back: Edit): Promise<Undo> {
    const file = this.file(path), run = async (f: Edit, old: Entry[] = []): Promise<Entry[]> => {
      const at = iso(Date.now()), mine: Entry[] = [];
      await this.app.fileManager.processFrontMatter(file, (fm: Props) => {
        if (!isCase(fm)) throw new Error(`${file.basename} is no longer a case note.`);
        const was = listOf(fm.iocs), now = f(was); if (JSON.stringify(now) === JSON.stringify(was)) return; const a = readIocs(was).map(i => i.value), b = readIocs(now).map(i => i.value);
        if (now.length) put(fm, 'iocs', now); else delete fm.iocs;
        if (old.length) forget(fm, old); else { mine.push(...b.filter(v => !a.includes(v)).map(to => ({ at, field: 'iocs', from: '', to })), ...a.filter(v => !b.includes(v)).map(from => ({ at, field: 'iocs', from, to: '' }))); log(fm, mine); }
        fm.updatedAt = at; this.keep(file.path, fm);
      });
      return mine;
    };
    const mine = await run(edit); return async () => { await run(back, mine); };
  }

  /** all: the whole text below the properties. */
  async texts(path: string): Promise<Texts & { all: string }> { const t = await this.app.vault.cachedRead(this.file(path)); return { desc: getSection(t, 'Summary'), next: getSection(t, 'Next steps'), all: t.replace(PROPS, '') }; }
  /** base: the text that was being edited. When the note has another one by now, both changes are kept. */
  async saveText(path: string, section: string, value: string, base = value): Promise<Undo> {
    const file = this.file(path), next = (t: string): string => { const now = getSection(t, section), v = safe(value); return now === v || now === safe(base) || value === base ? v : safe(merge(safe(base), v, now)); }; let before = '', after = '';
    const t = await this.app.vault.read(file); if (getSection(t, section) === next(t)) return () => undefined;
    await this.app.vault.process(file, t => { before = t; return after = setSection(t, section, next(t)); });
    // What was typed in that section since stays.
    return async () => { await this.app.vault.process(file, t => t === after ? before : setSection(t, section, merge(getSection(after, section), getSection(t, section), getSection(before, section)))); };
  }

  /** Changes the title, and the file name with it. Links to the note follow, because Obsidian does the renaming. */
  async retitle(path: string, title: string): Promise<{ path: string; undo: Undo }> {
    const file = this.file(path), old = file.path, undo = await this.save(path, { title }), to = normalizePath(`${file.parent?.path ?? ''}/${fileNameFor(title)}.md`);
    // Responder can keep a folder of attachments under the note's own name. Then the file name stays, so nothing loses its place.
    const free = to !== old && !this.app.vault.getAbstractFileByPath(to) && !(this.app.vault.getAbstractFileByPath(old.slice(0, -3)) instanceof TFolder);
    if (free) try { await this.app.fileManager.renameFile(file, to); } catch { /* the title is saved; the file keeps its old name */ }
    return { path: file.path, undo: async () => { await undo(); if (file.path !== old && !this.app.vault.getAbstractFileByPath(old)) await this.app.fileManager.renameFile(file, old); } };
  }

  /** The board new cases belong to: the one most of the cases here are on. */
  private board(): string {
    const n = new Map<string, number>(); for (const p of this.cases.keys()) { const id = this.app.metadataCache.getCache(p)?.frontmatter?.projectId as unknown; if (typeof id === 'string') n.set(id, (n.get(id) ?? 0) + 1); }
    return [...n].sort((a, b) => b[1] - a[1])[0]?.[0] ?? '';
  }
  async create(c: Case, t: Texts): Promise<{ path: string; undo: Undo }> {
    const now = new Date(), at = now.toISOString(), title = c.full || c.title || c.id, pad = (n: number): string => String(n).padStart(2, '0');
    const fm: Props = {
      ...this.basics(title, this.board()), status: c.status, priority: 'medium',
      start: `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`, due: '', progress: c.step * 25, assignees: c.who, tags: tagsFor(c.tags, c.kind), subtaskIds: [], dependencies: [], createdAt: c.created || at, updatedAt: at,
    };
    if (c.step === 4) fm.completed = at.slice(0, 10); fm.issueType = 'incident';
    for (const [k, v] of [['severity', idOf(SEVERITIES, c.sev)], ['verdict', idOf(VERDICTS, c.verdict)], ['detectedAt', c.alerted], ['respondedAt', c.responded], ['resolvedAt', c.resolved]]) if (v) fm[k] = v;
    if (c.iocs.length) fm.iocs = c.iocs.map(({ note, ...i }) => note ? { ...i, note } : i);
    const to = this.cfg().newCases; return this.write(this.holds(`${to}/x.md`) ? to : this.cfg().cases, title, fm, t); // outside the case folder it would never show on the board
  }
  protected basics(title: string, projectId: string): Props { return { 'pm-task': true, projectId, parentId: null, id: Math.random().toString(36).slice(2, 10) + Date.now().toString(36), title, type: 'task' }; }
  /** Makes the note. */
  protected async write(folder: string, title: string, fm: Props, t: Texts, foot = ''): Promise<{ path: string; undo: Undo }> {
    // The disk does not tell capitals apart, and Obsidian tidies odd spaces out of a path, so both are settled before the note is made.
    const want = normalizePath(folder), have = this.app.vault.getAllLoadedFiles().find(f => f instanceof TFolder && f.path.toLowerCase() === want.toLowerCase()), dir = have?.path ?? want;
    if (!have) await this.app.vault.createFolder(dir);
    const name = fileNameFor(title); let path = normalizePath(`${dir}/${name}.md`); for (let i = 2; await this.app.vault.adapter.exists(path); i++) path = normalizePath(`${dir}/${name} ${i}.md`);
    const part = (head: string, v: string): string => `## ${head}\n\n${v ? `${v}\n\n` : ''}`; // nothing is tidied inside what was typed
    const file = await this.app.vault.create(path, `---\n${stringifyYaml(fm)}---\n\n${part('Summary', safe(t.desc))}${part('Next steps', safe(t.next))}${foot ? `${foot}\n` : ''}`.replace(/\n\n$/, '\n'));
    this.keep(file.path, fm);
    const made = await this.app.vault.read(file);
    return { path: file.path, undo: async () => { if (await this.app.vault.read(file) !== made) throw new Error(`${file.basename} was changed after it was added, so it is kept.`); await this.app.fileManager.trashFile(file); this.cases.delete(file.path); } };
  }
}
