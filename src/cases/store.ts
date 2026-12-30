/** Reads and saves cases as the notes they already are. Only the properties and sections that were edited are changed. */
import { TFile, TFolder, normalizePath, parseYaml, stringifyYaml, type App, type Plugin } from 'obsidian';
import type { Settings } from '../settings.ts';
import { iso, ms, reason, str } from '../util.ts';
import { extOf, listed, refs, sortOf, tidyName, withFiles, withoutFile } from './files.ts';
import { listOf, readIocs, type Edit } from './iocs.ts';
import { SEVERITIES, VERDICTS, fileNameFor, idOf, isCase, readCase, withKind, type Case } from './model.ts';
import { merge, parts } from '../prose/merge.ts';
import { PROPS, getSection, hasSection, partLine, plain, renewPart, safe, setOwner, setPart, setSection } from './sections.ts';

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

/** Puts back what was done so far after a later step failed. That first failure is the one to report. */
async function quiet(u: Undo): Promise<void> { try { await u(); } catch (e) { console.error('SOC Desk', e); } }

/** t without the change that turned was into is, to the letter. null when something else was edited in the same place. */
function without(was: string, is: string, t: string): string | null {
  if (t === is) return was; const A = parts(is, t), B = parts(is, was); return A.every(x => B.every(y => x.to < y.from || y.to < x.from)) ? [...A, ...B].sort((x, y) => y.from - x.from).reduce((s, p) => s.slice(0, p.from) + p.insert + s.slice(p.to), is) : null;
}

/** Lines in the note's own history, and taking them out again when the change is undone. */
function log(fm: Props, mine: Entry[]): void { if (mine.length) put(fm, 'activity', [...(Array.isArray(fm.activity) ? fm.activity as unknown[] : []), ...mine]); }
function forget(fm: Props, mine: Entry[]): void {
  if (!mine.length || !Array.isArray(fm.activity)) return; const left = (fm.activity as Entry[]).filter(e => !mine.some(m => m.at === show(e?.at) && m.field === e?.field && m.from === show(e?.from) && m.to === show(e?.to)));
  if (left.length) fm.activity = left; else delete fm.activity;
}

/** What is wrong with the properties, without the parser's own words. Its line numbers start after the first ---. */
export function badLine(t: string): string { const n = Number(t.match(/at line (\d+)/)?.[1] ?? 0) + 1; return n < 2 ? 'Its properties are not written correctly.' : /nested mappings/i.test(t) ? `The text on line ${n} has a colon in it, so it needs quotes around it.` : `Line ${n} is not written correctly.`; }

/** The sections of the note that the two boxes of a ticket stand for. */
export type Heads = { desc: string; next: string };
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
      const board = cache.frontmatter?.['pm-project'] === true; if (was || is || board) this.changed(f.path, was === is && !board);
    }));
    plugin.registerEvent(vault.on('delete', f => { const bad = this.broken.delete(f.path); if (this.cases.delete(f.path) || bad || this.holds(f.path)) this.changed(f.path); }));
    plugin.registerEvent(vault.on('rename', (f, old) => {
      const had = this.cases.delete(old); if (this.broken.delete(old)) { if (f instanceof TFile && this.holds(f.path)) void this.doubt(f); this.changed(old); } if (f instanceof TFile && this.holds(f.path)) this.keep(f.path, mc.getFileCache(f)?.frontmatter); if (had || this.cases.has(f.path) || this.holds(f.path) || this.holds(old)) this.changed(f.path);
    }));
  }
  /** The folder it looks after, and how a note in there is read. */
  protected root(): string { return this.cfg().cases; }
  protected read(path: string, fm: Props): Case { return readCase(path, fm, this.cfg().statuses); }
  private holds(path: string): boolean { return path.endsWith('.md') && path.startsWith(this.root() + '/') && !/\/attachments\//i.test(path); }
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
    /** The note it is a subtask of has its name and its tick in a list. */
    const listed = async (): Promise<void> => { const c = this.get(file.path), p = c && this.parentOf(c); if (p && ('status' in before || 'title' in before)) await this.app.vault.process(this.file(p.path), t => renewPart(t, file.basename, c.full, this.ended(c))); };
    const back = (): Promise<void> => this.app.fileManager.processFrontMatter(file, (fm: Props) => {
      for (const [k, v] of Object.entries(before)) if (show(fm[k]) === show(next[k])) set(fm, k, v); // something changed since then is left alone
      forget(fm, mine); fm.updatedAt = iso(Date.now()); this.keep(file.path, fm);
    });
    try { await listed(); } catch (e) { await quiet(back); throw e; }
    return async () => { await back(); await listed(); };
  }

  /* ── subtasks. A note names its parent, and the parent has a list of what is below it. Responder reads both, so both are kept ── */
  parts(c: Case): Case[] { return c.uid ? this.all().filter(x => x.parent === c.uid).sort((a, b) => ms(a.created) - ms(b.created) || a.full.localeCompare(b.full, 'en', { numeric: true })) : []; }
  private ended(c: Case): boolean { return !!this.cfg().statuses[c.col]?.done; }
  parentOf(c: Case): Case | undefined { return c.parent && c.parent !== '?' ? this.all().find(x => x.uid === c.parent) : undefined; }
  /** What gets a card of its own: everything but the plain steps of a case. An alert that is attached to another one keeps its card, because it has its own clock. */
  top(): Case[] { const ids = new Set(this.all().map(c => c.uid)); return this.all().filter(c => c.incident || !c.parent || !ids.has(c.parent)); }
  /** Whether b is somewhere below a. */
  within(a: Case, b: Case): boolean { const seen = new Set<string>(); for (let p = this.parentOf(b); p && !seen.has(p.path); p = this.parentOf(p)) { if (p.path === a.path) return true; seen.add(p.path); } return false; }
  protected owner(p: Case | null | undefined, project: string): string {
    if (p) return `Parent: [[${this.file(p.path).basename}|${plain(p.full)}]]`;
    for (const f of this.app.vault.getMarkdownFiles()) { const fm = this.app.metadataCache.getFileCache(f)?.frontmatter; if (fm?.['pm-project'] === true && show(fm.id) === project) return `Project: [[${f.basename}|${plain(show(fm.title) || f.basename)}]]`; } return '';
  }
  /** Puts a subtask in the list of this parent, or takes it out. */
  private async list(p: Case, kid: { uid: string; name: string; full: string; done: boolean }, on: boolean): Promise<void> {
    const f = this.file(p.path); let was: unknown; await this.app.fileManager.processFrontMatter(f, (fm: Props) => { was = structuredClone(fm.subtaskIds); const L = (Array.isArray(fm.subtaskIds) ? fm.subtaskIds as unknown[] : []).filter(x => x !== kid.uid); put(fm, 'subtaskIds', on ? [...L, kid.uid] : L); fm.updatedAt = iso(Date.now()); this.keep(f.path, fm); });
    try { await this.app.vault.process(f, t => setPart(t, kid.name, on ? partLine(kid.name, kid.full, kid.done) : '')); } catch (e) { await quiet(() => this.app.fileManager.processFrontMatter(f, (fm: Props) => { set(fm, 'subtaskIds', was); this.keep(f.path, fm); })); throw e; }
  }
  /** Whether two notes are on the same board, so that one can be part of the other. There is one board for cases. */
  joins(_a: Case, _b: Case): boolean { return true; }
  /** Makes one note a subtask of another. to '' takes it out of the one it is in. */
  async link(path: string, to: string): Promise<Undo> {
    const c = this.get(path), p = to ? this.get(to) : null, old = c && this.parentOf(c); if (!c || p === undefined) throw new Error('That note is no longer there.');
    if (!c.uid || (p && !p.uid)) throw new Error('One of the notes has no id, so they cannot be joined.'); if (p && (p.path === path || this.within(c, p))) throw new Error('Something cannot be part of itself.'); if (p && !this.joins(p, c)) throw new Error('They are on different boards.'); if (p?.path === old?.path && c.parent !== '?') return () => undefined;
    const now = (x: Case): Case => { const y = this.get(x.path); return y?.uid === x.uid ? y : this.all().find(z => z.uid === x.uid) ?? x; }, me = (): string => now(c).path; // by id, because a note can be renamed before this is undone. A copy of a note has the same id, so the path comes first
    const kid = () => { const x = this.get(me()) ?? c; return { uid: c.uid, name: this.file(me()).basename, full: x.full, done: this.ended(x) }; }, body = (t: string): string => t.replace(PROPS, ''); let was = '', is = '';
    const other = p && p.project !== c.project ? { projectId: p.project } : null, below = other ? this.all().filter(x => this.within(c, x)) : [], back: Undo[] = []; // one that named no board, or a board that is gone, now names the board of its parent
    try {
      if (old) { await this.list(old, kid(), false); back.push(() => this.list(now(old), kid(), true)); }
      back.push(await this.save(path, { parentId: p?.uid ?? null, type: p ? 'subtask' : 'task', ...other })); for (const x of below) back.push(await this.save(x.path, other!));
      const line = this.owner(p, c.project); await this.app.vault.process(this.file(me()), t => { was = body(t); const n = setOwner(t, line, !p); is = body(n); return n; });
      back.push(async () => { await this.app.vault.process(this.file(me()), t => body(t) === is ? t.slice(0, t.length - is.length) + was : setOwner(t, this.owner(old && now(old), c.project), !old)); });
      if (p) { await this.list(p, kid(), true); back.push(() => this.list(now(p), kid(), false)); }
    } catch (e) { for (const u of back.reverse()) await quiet(u); throw e; } // all of it, or nothing
    return async () => { for (const u of [...back].reverse()) await u(); };
  }
  /** Makes a new subtask, in the folder with the name of its parent, where Responder keeps them too. */
  async addPart(path: string, title: string): Promise<Undo> {
    const p = this.get(path); if (!p?.uid) throw new Error('This note has no id, so it cannot have subtasks.'); const { statuses, me } = this.cfg(), at = iso(Date.now()), now = new Date(), two = (n: number): string => String(n).padStart(2, '0'), dir = p.path.replace(/\.md$/, ''), had = !!this.app.vault.getAbstractFileByPath(dir);
    const fm: Props = { ...this.basics(title, p.project), parentId: p.uid, type: 'subtask', status: statuses[0].id, priority: 'medium', start: `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`, due: '', progress: 0, assignees: me ? [me] : [], tags: [], subtaskIds: [], dependencies: [], createdAt: at, updatedAt: at };
    const r = await this.write(dir, title, fm, { desc: '', next: '' }, this.owner(p, p.project), true), kid = { uid: show(fm.id), name: r.path.replace(/^.*\/|\.md$/g, ''), full: title, done: false };
    const tidy = async (): Promise<void> => { const f = this.app.vault.getAbstractFileByPath(dir); if (!had && f instanceof TFolder && !f.children.length) await this.app.fileManager.trashFile(f); };
    try { await this.list(p, kid, true); } catch (e) { await quiet(r.undo); await quiet(tidy); throw e; }
    return async () => { await r.undo(); await this.list(p, kid, false); await tidy(); };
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
  /** What the two boxes of a ticket show: the Activity block once it is written and else the Summary, and under it the close note. */
  async ticket(path: string): Promise<Texts & { all: string; heads?: Heads }> {
    const t = await this.app.vault.cachedRead(this.file(path)), heads: Heads = { desc: hasSection(t, 'Activity') ? 'Activity' : 'Summary', next: 'Close Notes' };
    return { desc: getSection(t, heads.desc), next: getSection(t, heads.next), heads, all: t.replace(PROPS, '') };
  }
  /** base: the text that was being edited. When the note has another one by now, both changes are kept. */
  async saveText(path: string, section: string, value: string, base = value): Promise<Undo> {
    const file = this.file(path), next = (t: string): string => { const now = getSection(t, section), v = safe(value); return now === v || now === safe(base) || value === base ? v : safe(merge(safe(base), v, now)); }; let before = '', after = '';
    const t = await this.app.vault.read(file); if (getSection(t, section) === next(t)) return () => undefined;
    await this.app.vault.process(file, t => { before = t; return after = setSection(t, section, next(t)); });
    // What was typed in that section since stays.
    return async () => { await this.app.vault.process(file, t => t === after ? before : setSection(t, section, merge(getSection(after, section), getSection(t, section), getSection(before, section)))); };
  }

  /* ── files that belong to it ── */
  /** Where a new file for this note goes: the folder that is set in Obsidian, or else a folder called attachments next to the note, never the top of the vault. */
  private async shelf(path: string): Promise<string> {
    const p = await this.app.fileManager.getAvailablePathForAttachment('x.png', path), dir = p.includes('/') ? p.replace(/\/[^/]*$/, '') : '', want = dir || normalizePath(`${this.file(path).parent?.path ?? ''}/attachments`), low = want.toLowerCase();
    return this.app.vault.getAllLoadedFiles().find(f => f instanceof TFolder && f.path.toLowerCase() === low)?.path ?? want; // the disk does not tell capitals apart, and Obsidian would list the file twice
  }
  /** The file a link leads to. Obsidian does not follow a link to a file without an extension, but it does write one, with the whole path. */
  private dest(ref: string, path: string): TFile | null { const f = this.app.metadataCache.getFirstLinkpathDest(ref, path) ?? this.app.vault.getAbstractFileByPath(ref); return f instanceof TFile ? f : null; }
  /** The files a note names, in order, its list first. file: null when it is not in the vault any more, which is only said of what is in the list. */
  files(path: string, note: string): { ref: string; file: TFile | null }[] { const seen = new Set<TFile>(), own = listed(note); return [...new Set([...own, ...refs(note)])].map(ref => ({ ref, file: this.dest(ref, path) })).filter(x => x.file ? (own.has(x.ref) || x.file.extension !== 'md') && !seen.has(x.file) && !!seen.add(x.file) : own.has(x.ref)); }
  /** Whether a file is kept where files of these notes are kept: in the folder for new ones, or in one like it that a task left behind when it moved. A note only is in a folder that is called attachments. */
  private async ours(f: TFile, note: TFile): Promise<boolean> {
    const at = f.parent?.path ?? '', dir = await this.shelf(note.path), home = `${note.parent?.path}/`, sub = dir.startsWith(home) ? dir.slice(home.length) : '', named = /(?:^|\/)attachments$/i.test(at);
    if (f.extension === 'md' && !named) return false; // somewhere else it can be a note that someone wrote
    return at === dir || (f.path.startsWith(`${this.root()}/`) && (named || (!!sub && at.endsWith(`/${sub}`))));
  }
  /** Whether anything still leads to a file: this note as it is now, or another note or canvas. Obsidian needs a moment to see a new link, so what was written just now is read. */
  private async used(f: TFile, note: TFile, text: string): Promise<boolean> {
    const { vault, metadataCache: mc } = this.app, names = (t: string, path: string): boolean => refs(t, true, true).some(r => this.dest(r, path) === f);
    if (names(text, note.path) || [mc.resolvedLinks, mc.unresolvedLinks].some(all => Object.entries(all).some(([p, to]) => p !== note.path && p !== f.path && !!to[f.path]))) return true; // a link to a file without an extension is unresolved
    for (const x of vault.getFiles()) if (x !== note && x !== f && /^(?:md|canvas)$/.test(x.extension) && x.stat.mtime > Date.now() - 6e4) { const t = await vault.cachedRead(x); if (names(t, x.path) || (x.extension === 'canvas' && t.includes(JSON.stringify(f.path)))) return true; }
    return false;
  }
  private async bin(f: TFile): Promise<void> { if (await this.app.fileManager.trashFile(f) === false) throw new Error(`${f.name} could not be moved to the trash.`); }
  /** Saves files next to a note and lists them in it, all of them or none. */
  async attach(path: string, L: { name: string; data: ArrayBuffer }[], wrote?: (was: string, is: string) => void): Promise<Undo> {
    const { vault, metadataCache: mc } = this.app, note = this.file(path), made: TFile[] = []; let was = '', is = '';
    const gone = async (text = ''): Promise<void> => { let bad: unknown; for (const f of made.splice(0)) try { if (vault.getAbstractFileByPath(f.path) === f && !await this.used(f, note, text)) await this.bin(f); } catch (e) { bad ??= e; } if (bad) throw bad; };
    const taken = async (p: string): Promise<boolean> => await vault.adapter.exists(p) || vault.adapter.exists(/\.md$/i.test(p) ? p.slice(0, -3) : `${p}.md`); // the links to "hosts" and "hosts.md" would be the same
    try {
      for (const { name, data } of L) {
        const dir = await this.shelf(path), n = tidyName(name), e = extOf(n), base = e ? n.slice(0, -e.length - 1) : n; if (!await vault.adapter.exists(dir)) await vault.createFolder(dir);
        let to = `${dir}/${n}`; for (let i = 2; await taken(to); i++) to = `${dir}/${base} ${i}${e ? `.${e}` : ''}`;
        let why: unknown = new Error(`${name} could not be saved.`); const f = await vault.createBinary(to, data).catch((x: unknown) => { why = x; }) as TFile | null | undefined;
        if (!f) { if (!/already exists/i.test(reason(why))) await quiet(async () => { if (await vault.adapter.exists(to)) await vault.adapter.remove(to); }); throw why; } made.push(f); // half a file, on a full disk
      }
      const links = made.map(f => ({ link: mc.fileToLinktext(f, note.path), picture: sortOf(f.extension) === 'picture' })), born = made.map(f => f.stat.mtime); await vault.process(note, t => { was = t; return is = withFiles(t, links); }); wrote?.(was, is);
      return async () => {
        const other = made.find((f, i) => vault.getAbstractFileByPath(f.path) === f && f.stat.mtime !== born[i]); if (other) throw new Error(`${other.name} was changed after it was attached, so it is kept.`);
        await gone(await vault.process(note, t => without(was, is, t) ?? links.reduce((x, l) => withoutFile(x, l.link), t)));
      };
    } catch (e) { await quiet(gone); throw e; }
  }
  /** Takes a file out of the list. The file itself goes to the trash when it was kept for notes like this one and nothing uses it any more. */
  async detach(path: string, ref: string): Promise<Undo> {
    const { vault } = this.app, note = this.file(path), f = this.dest(ref, path), at = f?.path ?? '', data = f && await this.ours(f, note) ? await vault.readBinary(f) : null; let was = '', is = '', binned = false; // read first: when that fails, nothing has changed yet
    const list = (t: string): string => getSection(t, 'Attachments'), back = async (): Promise<void> => { await vault.process(note, t => (hasSection(t, 'Attachments') === hasSection(is, 'Attachments') ? without(was, is, t) : null) ?? setSection(t, 'Attachments', merge(list(is), list(t), list(was)))); }; // a list that was made new since is the one it goes in
    await vault.process(note, t => { was = t; return is = withoutFile(t, ref); });
    if (f && data) try { if (!await this.used(f, note, is)) { await this.bin(f); binned = true; } } catch (e) { await quiet(back); throw e; }
    return async () => { if (binned && data && !await vault.adapter.exists(at)) { const dir = at.replace(/\/[^/]*$/, ''); if (!await vault.adapter.exists(dir)) await vault.createFolder(dir); await vault.createBinary(at, data); } await back(); };
  }

  /** Changes the title, and the file name with it. Links to the note follow, because Obsidian does the renaming. */
  async retitle(path: string, title: string): Promise<{ path: string; undo: Undo }> {
    const file = this.file(path), old = file.path, undo = await this.save(path, { title }), to = normalizePath(`${file.parent?.path ?? ''}/${fileNameFor(title)}.md`);
    // Responder can keep a folder of attachments under the note's own name. Then the file name stays, so nothing loses its place.
    const name = to.replace(/^.*\/|\.md$/g, '').toLowerCase(), clash = !!this.get(old)?.parent && this.app.vault.getMarkdownFiles().some(f => f !== file && f.basename.toLowerCase() === name); // a subtask is linked by its name alone
    const free = to !== old && !clash && !this.app.vault.getAbstractFileByPath(to) && !(this.app.vault.getAbstractFileByPath(old.slice(0, -3)) instanceof TFolder);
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
      start: `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`, due: '', progress: c.step * 25, assignees: c.who, tags: withKind(c.tags, c.kind), subtaskIds: [], dependencies: [], createdAt: c.created || at, updatedAt: at,
    };
    if (c.step === 4) fm.completed = at.slice(0, 10); fm.issueType = 'incident';
    for (const [k, v] of [['severity', idOf(SEVERITIES, c.sev)], ['verdict', idOf(VERDICTS, c.verdict)], ['detectedAt', c.alerted], ['respondedAt', c.responded], ['resolvedAt', c.resolved]]) if (v) fm[k] = v;
    if (c.iocs.length) fm.iocs = c.iocs.map(({ note, ...i }) => note ? { ...i, note } : i);
    const to = this.cfg().newCases; return this.write(this.holds(`${to}/x.md`) ? to : this.cfg().cases, title, fm, t); // outside the case folder it would never show on the board
  }
  protected basics(title: string, projectId: string): Props { return { 'pm-task': true, projectId, parentId: null, id: Math.random().toString(36).slice(2, 10) + Date.now().toString(36), title, type: 'task' }; }
  /** Puts the note in the trash. Undo writes it back as it was, so it works also when the trash is set to delete for good. */
  async remove(path: string): Promise<Undo> {
    const file = this.file(path), was = await this.app.vault.read(file), dir = file.parent?.path ?? '', c = this.get(path), p = c && this.parentOf(c), kid = c && { uid: c.uid, name: file.basename, full: c.full, done: this.ended(c) };
    if (p && kid) await this.list(p, kid, false); try { await this.app.fileManager.trashFile(file); } catch (e) { if (p && kid) await quiet(() => this.list(p, kid, true)); throw e; } this.cases.delete(path);
    return async () => {
      if (dir && !await this.app.vault.adapter.exists(dir)) await this.app.vault.createFolder(dir); await this.app.vault.create(path, was); // its folder can be gone by now
      const up = p && this.all().find(x => x.uid === p.uid); if (up && kid) await this.list(up, kid, true);
    };
  }
  /** Makes the note. alone: no other note in the vault may have its name, because the link to it is only the name. */
  protected async write(folder: string, title: string, fm: Props, t: Texts, foot = '', alone = false): Promise<{ path: string; undo: Undo }> {
    // The disk does not tell capitals apart, and Obsidian tidies odd spaces out of a path, so both are settled before the note is made.
    const want = normalizePath(folder), have = this.app.vault.getAllLoadedFiles().find(f => f instanceof TFolder && f.path.toLowerCase() === want.toLowerCase()), dir = have?.path ?? want;
    if (!have) await this.app.vault.createFolder(dir);
    const name = fileNameFor(title), taken = new Set(alone ? this.app.vault.getMarkdownFiles().map(f => f.basename.toLowerCase()) : []); let n = name, path = normalizePath(`${dir}/${n}.md`); for (let i = 2; taken.has(n.toLowerCase()) || await this.app.vault.adapter.exists(path); i++) { n = `${name} ${i}`; path = normalizePath(`${dir}/${n}.md`); }
    const part = (head: string, v: string): string => `## ${head}\n\n${v ? `${v}\n\n` : ''}`; // nothing is tidied inside what was typed
    const file = await this.app.vault.create(path, `---\n${stringifyYaml(fm)}---\n\n${part('Summary', safe(t.desc))}${part('Next steps', safe(t.next))}${foot ? `${foot}\n` : ''}`.replace(/\n\n$/, '\n'));
    this.keep(file.path, fm);
    const made = await this.app.vault.read(file);
    return { path: file.path, undo: async () => { if (await this.app.vault.read(file) !== made) throw new Error(`${file.basename} was changed after it was added, so it is kept.`); await this.app.fileManager.trashFile(file); this.cases.delete(file.path); } };
  }
}
