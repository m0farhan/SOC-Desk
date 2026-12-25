/** Tasks, requests and goals: the notes below the tasks folder. They are the same kind of note as a case, so a task made here is also one in Responder. */
import { DAY, iso, ms, str } from '../util.ts';
import type { Settings } from '../settings.ts';
import { readCase, type Case, type Status } from './model.ts';
import { getSection, hasSection } from './sections.ts';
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
/** A project note in the tasks folder. Its tasks are in the folder "Tasks" next to it. */
export interface Area { id: string; title: string; dir: string }

const text = (v: unknown): string => str(v).trim(), date = (v: unknown): string => text(v).match(/^\d{4}-\d\d-\d\d/)?.[0] ?? '';
const workOf = (tags: string[]): string => Object.keys(WORK).find(k => WORK[k].tag && tags.some(t => t.toLowerCase() === WORK[k].tag)) ?? 'Task';
export const tagsForWork = (tags: string[], kind: string): string[] => { const all = Object.values(WORK).map(w => w.tag).filter(Boolean), rest = tags.filter(t => !all.includes(t.toLowerCase())), tag = WORK[kind]?.tag; return tag ? [tag, ...rest] : rest; };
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
    const out: Area[] = []; for (const f of this.app.vault.getMarkdownFiles()) { if (!f.path.startsWith(`${this.root()}/`)) continue; const fm = this.app.metadataCache.getFileCache(f)?.frontmatter; if (fm?.['pm-project'] === true && text(fm.id)) out.push({ id: text(fm.id), title: text(fm.title) || f.basename, dir: `${f.parent!.path}/Tasks` }); }
    return out.sort((a, b) => +(b.title === 'Tasks') - +(a.title === 'Tasks') || a.title.localeCompare(b.title));
  }
  override async texts(path: string): Promise<Texts & { all: string }> { const x = await super.texts(path), t = await this.app.vault.cachedRead(this.file(path)); return { ...x, desc: getSection(t, headIn(t, 'Summary')), next: getSection(t, headIn(t, 'Next steps')) }; }
  override async saveText(path: string, section: string, value: string, base = value): Promise<Undo> { return super.saveText(path, headIn(await this.app.vault.read(this.file(path)), section as 'Summary'), value, base); }
  override async create(c: Case, t: Texts): Promise<{ path: string; undo: Undo }> {
    const k = c as Task, at = iso(Date.now()), done = !!this.cfg().statuses[k.col]?.done, area = this.areas().find(a => a.id === k.project);
    return this.write(area?.dir ?? `${this.root()}/Tasks`, k.full || k.title, {
      ...this.basics(k.full || k.title, area?.id ?? ''), status: k.status, priority: PRIORITIES.find(p => p[1] === k.prio)?.[0] ?? (k.prio || 'medium'), start: k.start || today(), due: k.due, progress: done ? 100 : k.progress, assignees: k.who, tags: tagsForWork(k.tags, k.kind), subtaskIds: [], dependencies: [], createdAt: k.created || at, updatedAt: at,
      ...(done ? { completed: at.slice(0, 10) } : {}), ...(k.from ? { requestedBy: k.from } : {}),
    }, t);
  }
}
