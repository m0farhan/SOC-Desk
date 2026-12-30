/** Tasks, requests and goals: the notes below the tasks folder. They are the same kind of note as a case, so a task made here is also one in Responder. */
import { DAY, iso, ms, str } from '../util.ts';
import type { Settings } from '../settings.ts';
import { TFile, TFolder, normalizePath, stringifyYaml, type TAbstractFile } from 'obsidian';
import { fileNameFor, readCase, type Case, type Status } from './model.ts';
import { getSection, hasSection, setOwner } from './sections.ts';
import { CaseStore, type Texts, type Undo } from './store.ts';

/** What kind of work it is: icon, tile colour, and the tag in the note that says so. Without one it is a task. */
export const WORK: Record<string, { icon: string; bg: string; many: string; tag: string; hint: string }> = {
  Task: { icon: 'check-circle', bg: '#2f6bff', many: 'Tasks', tag: '', hint: 'Work you have to do' },
  Request: { icon: 'tray', bg: '#8b47f5', many: 'Requests', tag: 'request', hint: 'Someone asked for it' },
  Goal: { icon: 'target', bg: '#10803f', many: 'Goals', tag: 'goal', hint: 'What you want to reach' },
};
export const PRIORITIES: [id: string, label: string][] = [['critical', 'Critical'], ['high', 'High'], ['medium', 'Medium'], ['low', 'Low']];

export interface Task extends Case {
  prio: string; due: string; start: string; progress: number;
  /** Who asked for it. */
  from: string;
  archived: boolean;
}
/** A board: a project note in the tasks folder, as Responder makes them too. Its tasks are in the folder "Tasks" next to it. path is '' for the usual board when it has no note of its own. */
export interface Area { id: string; title: string; dir: string; path: string; colour: string }
/** The id of the usual board when it has no note. What names no board, or one that is gone, is on the usual board. */
export const MAIN = '-';

const text = (v: unknown): string => str(v).trim(), date = (v: unknown): string => text(v).match(/^\d{4}-\d\d-\d\d/)?.[0] ?? '';
/** The kind of work this tag stands for, or ''. */
export const workOfTag = (t: string): string => Object.keys(WORK).find(k => WORK[k].tag && WORK[k].tag === t.toLowerCase()) ?? '';
const workOf = (tags: string[]): string => Object.keys(WORK).find(k => WORK[k].tag && tags.some(t => t.toLowerCase() === WORK[k].tag)) ?? 'Task';
export const tagsForWork = (tags: string[], kind: string): string[] => { const all = Object.values(WORK).map(w => w.tag).filter(Boolean), rest = tags.filter(t => !all.includes(t.toLowerCase())), tag = WORK[kind]?.tag; return tag ? [tag, ...rest] : rest; };
/** The tags that say more than whether it is a task, a request or a goal. */
export const ownTags = (tags: string[]): string[] => tagsForWork(tags, 'Task');
export function readTask(path: string, fm: Record<string, unknown>, statuses: Status[]): Task {
  const c = readCase(path, fm, statuses), key = c.id ? null : c.title.match(/^([A-Z]{2,6}-\d+)\s*[-:–|]\s*(?=\S)/), p = Number(fm.progress);
  return { ...c, ...(key ? { id: key[1], title: c.title.slice(key[0].length) } : {}), kind: workOf(c.tags), prio: PRIORITIES.find(x => x[0] === text(fm.priority))?.[1] ?? text(fm.priority), due: date(fm.due), start: date(fm.start), progress: Math.min(100, Math.max(0, Math.round(p) || 0)), from: text(fm.requestedBy), archived: /\/Archive\//i.test(path) };
}

/* ── when it is due. A due date is a day where the reader is, not a moment in UTC ── */
export const today = (now = Date.now()): string => { const d = new Date(now), two = (n: number): string => String(n).padStart(2, '0'); return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`; };
/** How many days from today. Negative: it is overdue. null: it has no due date. */
export const daysLeft = (t: Pick<Task, 'due'>, now = Date.now()): number | null => ms(t.due) ? Math.round((ms(t.due) - ms(today(now))) / DAY) : null;
export function dueText(t: Pick<Task, 'due'>, now = Date.now()): string {
  const n = daysLeft(t, now); if (n === null) return 'No due date'; if (n < -1) return `${-n} days overdue`; if (n < 2) return ['1 day overdue', 'Due today', 'Due tomorrow'][n + 1];
  const d = new Date(ms(t.due)), far = d.getUTCFullYear() !== new Date(now).getFullYear(); return `Due ${d.toLocaleDateString('en-GB', { timeZone: 'UTC', day: 'numeric', month: 'short', ...(n < 7 ? { weekday: 'short' } : {}), ...(far ? { year: 'numeric' } : {}) })}`;
}
const rank = (t: Task): number => { const i = PRIORITIES.findIndex(p => p[1] === t.prio); return i < 0 ? 9 : i; }, ended = (t: Task): number => ms(t.closed) || ms(t.created);
/** Open: what is due first, then what matters most. Finished: the newest on top. */
export const byDue = (done: boolean) => (a: Task, b: Task): number => done ? ended(b) - ended(a) : (ms(a.due) || Infinity) - (ms(b.due) || Infinity) || rank(a) - rank(b) || ms(b.created) - ms(a.created);
/** Finished more than a week ago, or put in the archive. It is folded away on the board. */
export const isPast = (t: Task, done: boolean, now = Date.now()): boolean => t.archived || (done && now - ended(t) > 7 * DAY);

/** The headings a note may already have for the two texts. The first one that is there is used. A new one gets the first name. */
const HEADS = { Summary: ['Summary', 'Description', 'Background', 'Jira summary'], 'Next steps': ['Next steps', 'To do'] };
export const headIn = (note: string, want: keyof typeof HEADS): string => HEADS[want].find(h => hasSection(note, h)) ?? want;

export const newTask = (s: Settings, kind: string, project: string): Task => ({
  path: '', full: '', id: '', rule: '', title: '', kind, tags: [], sev: '', status: s.statuses[0].id, col: 0, step: 0, created: iso(Date.now()), alerted: '', responded: '', resolved: '', closed: '', verdict: '', who: s.me ? [s.me] : [], incident: false, iocs: [],
  prio: 'Medium', due: '', start: today(), progress: 0, from: '', uid: '', parent: '', project, archived: false,
});

export class TaskStore extends CaseStore {
  protected override root(): string { return this.cfg().tasks; }
  protected override read(path: string, fm: Record<string, unknown>): Task { return readTask(path, fm, this.cfg().statuses); }
  override all(): Task[] { return super.all() as Task[]; }
  override get(path: string): Task | undefined { return super.get(path) as Task | undefined; }
  /** What gets a card: everything that is not a part of something else. */
  override top(): Task[] { const ids = new Set(this.all().map(t => t.uid)); return this.all().filter(t => !t.parent || (t.parent !== '?' && !ids.has(t.parent))); }
  override parts(t: Case): Task[] { return super.parts(t) as Task[]; }
  areas(): Area[] {
    const out: Area[] = []; for (const f of this.app.vault.getMarkdownFiles()) { if (!f.path.startsWith(`${this.root()}/`)) continue; const fm = this.app.metadataCache.getFileCache(f)?.frontmatter; if (fm?.['pm-project'] === true && text(fm.id)) out.push({ id: text(fm.id), title: text(fm.title) || f.basename, dir: `${f.parent!.path}/Tasks`, path: f.path, colour: text(fm.color).match(/^#[0-9a-f]{6}$/i)?.[0] ?? '' }); }
    return out.sort((a, b) => +(b.title === 'Tasks') - +(a.title === 'Tasks') || a.title.localeCompare(b.title));
  }
  /** Every board, the usual one first. */
  boards(): Area[] {
    const L = this.areas(), root = this.root(), main = L.find(a => a.dir === `${root}/Tasks/Tasks` || a.dir === `${root}/Tasks`); return [main ?? { id: MAIN, title: 'Tasks', dir: `${root}/Tasks`, path: '', colour: '' }, ...L.filter((a, i) => a.id !== main?.id && L.findIndex(b => b.id === a.id) === i)]; // a copied board note is still one board
  }
  /** Finds the board of a task. */
  boardOf(B = this.boards()): (t: Case) => Area { const by = new Map(B.map(b => [b.id, b])); return t => by.get(t.project) ?? B[0]; }
  override joins(a: Case, b: Case): boolean { const of = this.boardOf(); return of(a) === of(b); }
  /** Obsidian reads a note a moment after it was written. Until then the board would not be there. */
  private seen(f: TFile, ok: (fm: Record<string, unknown> | undefined) => boolean): Promise<void> {
    const { metadataCache: mc } = this.app, is = (): boolean => ok(mc.getFileCache(f)?.frontmatter); if (is()) return Promise.resolve();
    return new Promise(go => { const end = (): void => { window.clearTimeout(timer); mc.offref(ref); go(); }, ref = mc.on('changed', x => { if (x.path === f.path && is()) end(); }), timer = window.setTimeout(end, 3000); });
  }
  private at(path: string): TAbstractFile | undefined { const p = path.toLowerCase(); return this.app.vault.getAllLoadedFiles().find(f => f.path.toLowerCase() === p); }
  private async folder(path: string): Promise<string> { const f = this.at(path); if (f) return f.path; await this.app.vault.createFolder(path); return path; }
  private async clear(f: TFolder): Promise<void> { const full = (x: TFolder): boolean => x.children.some(c => !(c instanceof TFolder) || full(c)); if (!full(f)) await this.app.fileManager.trashFile(f); }
  private one(id: string): Area { const b = this.boards().find(x => x.id === id); if (!b) throw new Error('That board is no longer there.'); return b; }
  /** Why a board cannot have this name. '' when it can. */
  badName(title: string, id = ''): string { const t = title.trim().toLowerCase(); return !t ? 'Give the board a name' : this.boards().some(b => b.id !== id && b.title.trim().toLowerCase() === t) ? `There already is a board called ${title.trim()}` : ''; }

  async newBoard(title: string, colour: string): Promise<{ id: string; undo: Undo }> {
    const { vault, fileManager: fm } = this.app, name = fileNameFor(title), want = normalizePath(`${this.root()}/${name}`), had = !!this.at(want), dir = await this.folder(want), path = `${dir}/${name}.md`, at = iso(Date.now()), id = Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
    if (this.at(path)) throw new Error(`There already is a note called ${name} in ${dir}. Choose another name.`);
    const file = await vault.create(path, `---\n${stringifyYaml({ 'pm-project': true, id, title, color: colour, createdAt: at, updatedAt: at })}---\n`); await this.seen(file, x => x?.id === id);
    return { id, undo: async () => { if (this.all().some(t => t.project === id)) throw new Error(`${title} has tasks on it now, so it is kept.`); const up = file.parent; await fm.trashFile(file); if (!had && up) await this.clear(up); } };
  }
  /** Changes the name and the colour. The note and its folder get the new name too, except for the usual board: other tools look for its folder. */
  async editBoard(id: string, title: string, colour: string): Promise<Undo> {
    const b = this.one(id), file = this.file(b.path), { fileManager: fm } = this.app, main = this.boards()[0].id === id;
    const write = async (t: string, c: string): Promise<void> => { await fm.processFrontMatter(file, (x: Record<string, unknown>) => { x.title = t; if (c) x.color = c; else delete x.color; x.updatedAt = iso(Date.now()); }); await this.seen(file, x => text(x?.title) === t && text(x?.color) === c); };
    const call = async (name: string): Promise<void> => {
      const up = file.parent!, dir = `${up.parent!.path}/${name}`; if (main || up.name !== file.basename || name === file.basename) return; const there = this.at(dir); if (there && there !== up) return; // taken: the board has its new name, the folder keeps the old one
      await fm.renameFile(up, dir); await fm.renameFile(file, `${dir}/${name}.md`);
    };
    const was = file.basename; await write(title, colour); await call(fileNameFor(title)); return async () => { await write(b.title, b.colour); await call(was); };
  }
  /** Takes a board away. What is on it goes to the usual board first, so nothing is deleted with it. */
  async dropBoard(id: string): Promise<Undo> {
    const b = this.one(id), main = this.boards()[0]; if (main.id === id) throw new Error('The usual board stays.'); const { vault, fileManager: fm } = this.app, back: Undo[] = [], undo = async (): Promise<void> => { for (const u of back.splice(0).reverse()) await u(); };
    try {
      for (const t of this.all().filter(t => t.project === id && !this.parentOf(t))) back.push(await this.move(t.path, main.id));
      const file = this.file(b.path), up = file.parent!, dir = up.path, was = await vault.read(file); await fm.trashFile(file); back.push(async () => { await this.folder(dir); await this.seen(await vault.create(b.path, was), x => text(x?.id) === id); }); if (dir !== this.root()) await this.clear(up);
    } catch (e) { await undo(); throw e; }
    return undo;
  }
  /** Puts a task on another board, with everything below it. The notes go to the folder of that board. */
  async move(path: string, to: string): Promise<Undo> {
    const t = this.get(path), b = this.one(to); if (!t) throw new Error('That task is no longer there.'); if (this.parentOf(t)) throw new Error('A subtask is on the board of what it is part of.');
    const { vault, fileManager: fm } = this.app, files = [t, ...this.all().filter(x => x.path !== path && this.within(t, x))].map(x => this.file(x.path)), id = to === MAIN ? '' : to, back: Undo[] = [], undo = async (): Promise<void> => { for (const u of back.splice(0).reverse()) await u(); };
    const go = async (f: TAbstractFile, path: string): Promise<void> => { const old = f.path; await fm.renameFile(f, path); back.push(async () => { await this.folder(old.replace(/\/[^/]+$/, '')); if (!this.at(old)) await fm.renameFile(f, old); }); };
    try {
      for (const f of files) back.push(await this.save(f.path, { projectId: id }));
      let was = '', now = ''; const line = this.owner(null, id); await vault.process(files[0], x => { was = x; return now = setOwner(x, line, true); }); if (now !== was) back.push(async () => { await vault.process(files[0], x => x === now ? was : x); });
      const dir = await this.folder(t.archived ? `${b.dir}/Archive` : b.dir);
      for (const f of files) {
        if (f.path.startsWith(`${b.dir}/`)) continue; const kids = vault.getAbstractFileByPath(f.path.replace(/\.md$/, '')); let name = f.basename; for (let i = 2; this.at(`${dir}/${name}.md`) || (kids && this.at(`${dir}/${name}`)); i++) name = `${f.basename} ${i}`;
        await go(f, `${dir}/${name}.md`); if (kids instanceof TFolder) await go(kids, `${dir}/${name}`);
      }
    } catch (e) { await undo(); throw e; }
    return undo;
  }
  override async texts(path: string): Promise<Texts & { all: string }> { const x = await super.texts(path), t = await this.app.vault.cachedRead(this.file(path)); return { ...x, desc: getSection(t, headIn(t, 'Summary')), next: getSection(t, headIn(t, 'Next steps')) }; }
  override async ticket(path: string): Promise<Texts & { all: string }> { return this.texts(path); }
  override async saveText(path: string, section: string, value: string, base = value): Promise<Undo> { return super.saveText(path, headIn(await this.app.vault.read(this.file(path)), section as 'Summary'), value, base); }
  override async create(c: Case, t: Texts): Promise<{ path: string; undo: Undo }> {
    const k = c as Task, at = iso(Date.now()), done = !!this.cfg().statuses[k.col]?.done, area = this.areas().find(a => a.id === k.project);
    return this.write(area?.dir ?? `${this.root()}/Tasks`, k.full || k.title, {
      ...this.basics(k.full || k.title, area?.id ?? ''), status: k.status, priority: PRIORITIES.find(p => p[1] === k.prio)?.[0] ?? (k.prio || 'medium'), start: k.start || today(), due: k.due, progress: done ? 100 : k.progress, assignees: k.who, tags: tagsForWork(k.tags, k.kind), subtaskIds: [], dependencies: [], createdAt: k.created || at, updatedAt: at,
      ...(done ? { completed: at.slice(0, 10) } : {}), ...(k.from ? { requestedBy: k.from } : {}),
    }, t);
  }
}
