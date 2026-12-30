/** A ticket: one case, every field editable, saved to its note as soon as a field is done. It is a window, or it is docked in the side panel. */
import { pickWhen } from './picker.ts';
import type { TFile } from 'obsidian';
import { activity, closeNotes, messages } from '../cases/aids.ts';
import { readIocs, type Change } from '../cases/iocs.ts';
import { KINDS, SEVERITIES, STEPS, VERDICTS, cleanTag, guessKind, holdKind, kindOfTag, kindTagAt, idOf, joinTitle, moveFields, nameOf, splitTitle, startOf, withKind, type Case, timesOf } from '../cases/model.ts';
import { isDone } from '../cases/state.ts';
import { safe } from '../cases/sections.ts';
import { clock, noClock } from '../cases/sla.ts';
import type { Heads, CaseStore, Texts, Undo } from '../cases/store.ts';
import { merge } from '../prose/merge.ts';
import { iso, ms, parseTime, stamp, str } from '../util.ts';
import { avatar, avatars, type Option, pick, said, tile, withOwn } from './bits.ts';
import type { Desk } from './desk.ts';
import { copyPart, seenBefore, seenBox, type Seen } from './aids.ts';
import { addCase, inHandover } from './handover.ts';
import { Html, btn, fill, html, icon, raw, tf } from './html.ts';
import { Files } from './files.ts';
import { Iocs } from './iocs.ts';
import { Pick, short, takeOut } from './parts.ts';
import { Prose } from './prose.ts';
import { Win } from './win.ts';

type Time = 'created' | 'alerted' | 'responded' | 'resolved';
const PROP: Record<Time, string> = { created: 'createdAt', alerted: 'detectedAt', responded: 'respondedAt', resolved: 'resolvedAt' };
const SECTION = { desc: 'Summary', next: 'Next steps' } as const;
export type Field = keyof typeof SECTION;
const TEXTS = ['desc', 'next'] as const, HINT: Record<Field, [string, string]> = { desc: ['Description', 'What happened, in a sentence or two. This is the Summary section of the note.'], next: ['Next steps', 'What is left to do. This is the Next steps section of the note.'] };

const noteHints = (h: Heads): Record<Field, [string, string]> => ({ desc: ['Description', `What happened. This is the ${h.desc} section of the note.`], next: ['Close note', 'How it was closed. This is the Close Notes section of the note.'] });

export async function openTicket(d: Desk, path: string, focus = ''): Promise<void> {
  const c = d.cases.get(path); if (!c) throw new Error('That case is no longer on the board.'); new Ticket(d, c, await d.cases.ticket(path)).show(focus || 'opennote');
}

/** The texts of a ticket, and for one that is not added yet the files that wait for its note. */
export interface Draft extends Texts { held?: File[]; heads?: Heads }
export class Ticket extends Win {
  /** The case being shown. For a new case this is only a draft: nothing is written until it is added. */
  protected c: Case; protected readonly t: Draft & { held: File[] }; protected file: TFile | null; protected dropped = false; protected readonly docked: boolean;
  /** Everything written below the properties of the note, to find indicators in. */
  protected all: string; private readonly iocs: Iocs; private readonly files: Files;
  /** The texts as they were last read or saved, to tell what was changed here from what was changed in the note. */
  protected readonly base: Texts; private readonly prose: Partial<Record<Field, Prose>> = {};
  /** The markup on screen, to tell whether there is anything new to draw. */
  protected drawn = '';
  /** There is something new to draw, but a field was being typed in. It is drawn when the cursor leaves that field. */
  private stale = false;
  protected said: Html | '' = ''; private timers: Partial<Record<Field, number>> = {}; private typed = new Set<Field>(); private work: Promise<unknown> = Promise.resolve();
  /** Saves that are not done yet. Until they are, the note still has an older text than the one here. */
  protected busy = 0;
  /** Past cases that share something with this one. Null until they have been read. */
  private seen: Seen[] | null = null;
  constructor(d: Desk, c: Case, t: Draft & { all?: string }, docked = false) {
    super(d, true, docked); this.c = { ...c }; this.t = { desc: t.desc, next: t.next, held: t.held ?? [] }; this.heads = { ...(t.heads ?? SECTION) }; if (t.heads) this.hints = noteHints(this.heads); this.base = { desc: t.desc, next: t.next }; this.all = t.all ?? ''; this.docked = docked; this.file = c.path ? this.store.file(c.path) : null;
    this.iocs = new Iocs({ d, list: () => this.c.iocs, text: () => this.file ? this.all : `${this.t.desc}\n${this.t.next}`, save: (x, next) => this.mark(x, next), draw: next => { d.fallback = next ?? ''; this.draw(); }, ...(this.file ? { lookUp: async (v: string) => { await this.flush(); this.close(); await d.plugin.lookUp([v], true); } } : {}) });
    this.files = new Files({ d, store: () => this.store, path: () => this.path, held: () => this.t.held, text: () => this.all, draw: () => this.redraw(), leave: async () => { await this.flush(); this.close(); }, run: (job, m) => this.withUndo(job, m) }); this.files.watch(this.contentEl);
    if (c.path) this.back = `open-${c.path}`; else this.back = 'new'; if (docked) this.contentEl.setAttr('role', 'region');
    this.box.addEventListener('focusout', e => { if (/^(newpart|tag)$/.test((e.target as HTMLElement | null)?.dataset?.f ?? '') && !this.drawing && this.box.doc.hasFocus()) this.addTyped(); if (this.stale) d.later(() => { if (this.stale && this.box.isConnected) this.renew(); }); });
    this.box.addEventListener('paste', e => { const t = e.target as HTMLInputElement, v = e.clipboardData?.getData('text/plain') ?? '', at = t.matches?.('[data-time]') && /(?:^|[\s,])\d{4}\b/.test(v) && parseTime(v); if (!at) return; e.preventDefault(); t.value = stamp(at); t.removeAttribute('aria-invalid'); this.change(d, e); }); // a day with a time takes the place of the one that is there, wherever the cursor is; only a clock goes in where the cursor is
    this.box.addEventListener('contextmenu', e => { const r = (e.target as Element).closest<HTMLElement>('.ioc'); if (!r) return; e.preventDefault(); e.stopPropagation(); this.does.iocmore(r.dataset.ioc!, r.querySelector<HTMLElement>('[data-do=iocmore]')!); });
    Object.assign(this.does, this.iocs.does, this.files.does, {
      untag: async (a: string) => { await this.tagged(T => this.keepKind(T.filter(t => t !== a))); if (!this.typing()) d.focusKey('w-tag'); },
      copyact: () => copyPart(d, this.path, 'activity'), copyclose: () => copyPart(d, this.path, 'close'), copyteams: (a: string) => copyPart(d, this.path, 'teams', +a), seen: (a: string) => this.other(a),
      add: () => this.close(), drop: () => { this.dropped = true; this.close(); }, copyid: () => d.copy(this.c.id, 'Ticket number copied'),
      opennote: async () => { await this.flush(); const p = this.path; this.close(); await d.plugin.openNote(p, true); }, addho: async () => { await this.flush(); await addCase(d, this.c); },
      attach: async () => { await this.flush(); new Pick(d, this.store, this.c, 'child').show('pq'); }, partof: async (_: string, el: HTMLElement) => { await this.flush(); this.parentMenu(el.isConnected ? el : this.box.querySelector<HTMLElement>('[data-do=partof]') ?? el); }, partopen: (a: string) => this.other(a), partmore: (a: string, el: HTMLElement) => this.partMenu(a, el),
      part: async (a: string) => { const p = this.store.get(a); if (!p) return; const S = d.s.statuses, to = isDone(p, d.s) ? 0 : S.findIndex(x => x.done); await d.act(() => this.store.save(a, moveFields(p, to, S)), `${short(p)} ${S[to].done ? 'finished' : 'opened again'}`); },
      line: (a: string, el: HTMLElement) => this.prose[a as Field]?.start(el), step: (a: string) => this.step(+a), stampnow: async (a: string) => { await this.set({ [PROP[a as Time]]: iso(Date.now()) }); if (!this.typing()) d.focusKey(`w-${a}`); },
      pickwhen: (a: string, el: HTMLElement) => { const f = a as Time, to = async (at: string): Promise<void> => { if (stamp(at) === stamp(this.c[f])) return; await this.set({ [PROP[f]]: at }); if (!this.typing()) d.focusKey(`pick-${f}`); }; el.focus(); pickWhen(el.ownerDocument, el.getBoundingClientRect(), { at: ms(this.c[f]) || null, done: t => void to(iso(t)), ...(f !== 'created' && this.c[f] && { clear: () => void to('') }) }); },
      who: (_: string, el: HTMLElement) => d.menu(el, () => [...withTeam(d.s.team, this.c.who)].map(n => ({ t: n, html: avatar(n), on: this.c.who.includes(n), stay: true, go: () => this.late(c => ({ assignees: c.who.includes(n) ? c.who.filter(w => w !== n) : [...c.who, n] })) })), 'Assignees'),
    });
  }
  /** The buttons for what the note already has. */
  private copies(): Html | '' {
    const t = this.all, L = [activity(t) ? btn('Copy Activity', 'copyact', { i: 'copy' }) : '', closeNotes(t) ? btn('Copy close notes', 'copyclose', { i: 'copy' }) : '', ...messages(t).map((m, i, all) => btn(all.length > 1 ? m.name : 'Copy Teams message', 'copyteams', { a: i, i: 'copy' }))].filter(Boolean);
    return L.length ? html`${L}` : '';
  }
  private looked = false;
  private look(): void {
    if (this.looked || !this.file || this.store !== this.d.cases) return; this.looked = true;
    void seenBefore(this.d, this.c).then(L => { this.seen = L; if (L.length && this.box.isConnected) this.renew(); }, e => console.error('SOC Desk', e));
  }
  /* ── subtasks ── */
  /** The subtask that is being typed in. */
  private part = '';
  /** Opens another one of the same kind in the place of this one. */
  protected async other(path: string, focus = ''): Promise<void> { if (this.docked) return this.d.plugin.openNote(path, true); await this.flush(); this.close(); await openTicket(this.d, path, focus); }
  protected partsBox(): Html {
    const { store: s, d } = this, P = s.parts(this.c), end = (p: Case): boolean => isDone(p, d.s), n = P.filter(end).length;
    return html`<section class="tbox pbox"><h3 class="th">Subtasks<span class="num">${P.length ? `${n} of ${P.length} finished` : ''}</span><button type="button" class="btn quiet" data-do="attach" data-k="attach" aria-label="Attach an existing ${s === d.cases ? 'case' : 'task'} as a subtask">${icon('link-simple')}Attach<span class="wd">existing</span></button></h3>
${P.length ? html`<div class="rows parts">${P.map(p => html`<div class="${end(p) ? 'end' : ''}">${p.incident ? tile(p.kind) : html`<button type="button" class="ptick" role="checkbox" aria-checked="${tf(end(p))}" data-do="part" data-a="${p.path}" data-k="part-${p.path}" aria-label="Finished: ${p.title}">${icon(end(p) ? 'check-circle' : 'circle')}</button>`}<button type="button" class="g" data-do="partopen" data-a="${p.path}" data-k="partopen-${p.path}" title="Open ${p.full}">${p.id ? html`<b class="num">${p.id}</b> ` : ''}${p.title}</button>${p.incident ? html`<span class="dim sm">${d.s.statuses[p.col].label}</span>` : ''}<button type="button" class="ib hasmenu" data-do="partmore" data-a="${p.path}" data-k="partmore-${p.path}" aria-haspopup="menu" aria-expanded="false" aria-label="More for ${p.title}">${icon('dots-three-vertical')}</button></div>`)}</div>` : ''}
<div class="padd">${icon('plus')}<input data-f="newpart" data-k="w-newpart" value="${this.part}" placeholder="Add a subtask" aria-label="New subtask" autocomplete="off"></div></section>`;
  }
  /** Changes the note, reads it again and offers Undo. */
  private async withUndo(job: () => Promise<Undo>, message: string): Promise<void> {
    await this.flush(); let u = null as Undo | null; await this.queue(async () => { u = await job(); await this.reread(); }); this.redraw(); if (u) this.d.toast(message, () => this.queue(async () => { await u!(); await this.reread(); }).then(() => this.redraw()));
  }
  /** Someone went on in a field of this ticket while something was saved. The focus stays there. */
  private typing(): boolean { const a = this.box.doc.activeElement; return !!a && this.box.contains(a) && a.matches('input,textarea,[contenteditable=true]'); }
  /** Draws again, but waits while a title or time is being typed: what is in it would be lost. A time that was only pasted is saved already. The two fields that add something keep their text. */
  private redraw(): void { const a = this.box.doc.activeElement as HTMLElement | null; if (a && this.box.contains(a) && (this.file ? /^(title|id|created|alerted|responded|resolved|due|start|from)$/ : /^(created|alerted|responded|resolved|due|start|from)$/).test(a.dataset.f ?? '') && !(a.matches('[data-time]') && (a as HTMLInputElement).value === stamp(this.c[a.dataset.f as Time]))) this.renew(); else this.draw(); }
  private async reread(): Promise<void> { this.all = (await this.store.texts(this.path)).all; this.fresh(); }
  /* ── tags ── */
  /** The tags that are not shown somewhere else already, such as the one for the alert type. A new case has only what was typed: it gets the tag of its type when it is added. */
  protected ownTags(): string[] { if (!this.file) return this.c.tags; const at = kindTagAt(this.c.tags, this.c.kind); return this.c.tags.filter((_, i) => i !== at); }
  /** The same list, but the alert type stays what it is. */
  protected keepKind(tags: string[], _added: string[] = []): string[] { return this.file ? holdKind(tags, this.c.kind, this.c.title) : tags; }
  private tag = '';
  /** Changes the tags. The new list is only made when it is saved, because a save that is still running may change them too. */
  protected async tagged(edit: (tags: string[]) => string[]): Promise<void> {
    return this.late(c => ({ tags: edit(c.tags) }));
  }
  private async late(edit: (c: Case) => Record<string, unknown>): Promise<void> {
    if (!this.file) return this.set(edit(this.c)); await this.queue(async () => { this.fresh(); await this.store.save(this.path, edit(this.c)); this.fresh(); }); this.redraw();
  }
  /** Other is a case without any tag that means an alert type, so all of those go. What was a chip is named, because it goes too. */
  private noKind(): void {
    const gone = this.ownTags().filter(kindOfTag); void this.tagged(T => T.filter(t => !kindOfTag(t))); if (gone.length) this.d.toast(`${gone.join(', ')} ${gone.length > 1 ? 'were' : 'was'} taken out of the tags, because ${gone.length > 1 ? 'they stand' : 'it stands'} for an alert type`);
  }
  /** Takes what is typed in one of the two fields that add something. The field is empty at once, so the next one can be typed while this one is saved. */
  private take(f: 'tag' | 'part'): string { const v = this[f], e = this.box.querySelector<HTMLInputElement>(`[data-f=${f === 'tag' ? f : 'newpart'}]`); this[f] = ''; if (e) e.value = ''; return v; }
  /** Adds what is still typed in those two, when the cursor leaves them or the ticket closes. A drawing in between leaves it in the field, as it is. */
  protected addTyped(): void { if (this.tag) void this.addTag(); if (this.part) void this.addPart(); }
  protected tagBox(): Html {
    const mine = this.ownTags(), have = new Set(this.c.tags.map(t => t.toLowerCase())), all = [...new Set(this.store.all().flatMap(c => c.tags))].filter(t => !have.has(t.toLowerCase())).sort((a, b) => a.localeCompare(b, 'en', { sensitivity: 'base' }));
    return html`<dt class="tagdt">Tags</dt><dd><div class="tags">${mine.map(t => html`<span class="tagc"><span class="cut" title="${t}">${t}</span><button type="button" data-do="untag" data-a="${t}" data-k="untag-${t}" aria-label="Remove the tag ${t}">${icon('x')}</button></span>`)}<input data-f="tag" data-k="w-tag" value="${this.tag}" list="${this.tagList}" placeholder="${mine.length ? 'Add' : 'Add a tag'}" aria-label="Add a tag" autocomplete="off" spellcheck="false"><datalist id="${this.tagList}">${all.slice(0, 200).map(t => html`<option value="${t}"></option>`)}</datalist></div></dd>`;
  }
  private readonly tagList = `socd-tags-${Math.random().toString(36).slice(2, 8)}`;
  /** Adds what is typed: one tag, or more with commas between them. stay: the cursor stays for the next one. */
  private async addTag(stay = false): Promise<void> {
    const typed = this.take('tag').split(',').map(t => t.trim().replace(/^[#\s]+/, '')).filter(Boolean); if (!typed.length) return; const lacks = (T: string[]) => (t: string): boolean => !T.some(x => x.toLowerCase() === t.toLowerCase()), L = [...new Set(typed.map(cleanTag).filter(Boolean))].filter(lacks(this.c.tags));
    if (L.length) await this.tagged(T => this.keepKind([...T, ...L.filter(lacks(T))], L)); else this.draw();
    const other = [...new Set(typed)].filter(t => cleanTag(t) !== t).map(t => cleanTag(t) ? `${t} was written as ${cleanTag(t)}, the way Obsidian allows it in a tag` : `${t} was left out, because a tag needs at least one letter`).join('. '), say = L.length ? other : typed.some(cleanTag) ? 'It already has that tag' : 'A tag needs at least one letter';
    if (say) this.d.toast(say); if (stay && !this.typing()) this.d.focusKey('w-tag');
  }
  /** What waited for the note of a new one is saved next to it. */
  protected async withFiles(r: { path: string; undo: Undo }): Promise<Undo> {
    const { held } = this.t; if (!held.length) return r.undo; const file = this.store.file(r.path), read = (): Promise<string> => this.d.app.vault.read(file), made = await read(); await this.files.ready; if (!held.length) return r.undo;
    try {
      let is = '', same = false; const u = await this.store.attach(r.path, await Promise.all(held.map(async f => ({ name: f.name, data: await f.arrayBuffer() }))), (was, now) => { same = was === made; is = now; });
      return async () => { if (!same || await read() !== is) throw new Error(`${file.basename} was changed after it was added, so it is kept.`); await u(); await r.undo(); }; // asked first, or its files would go while the note stays
    } catch (e) { this.d.fail(new Error(`It was added, but without its attachments. ${e instanceof Error ? e.message : ''}`)); return r.undo; }
  }
  /** The field that says what this is a part of. */
  protected partOf(): Html { const p = this.store.parentOf(this.c); return html`<dt>Part of</dt><dd><span class="pick"><button type="button" class="fld hasmenu ${p ? '' : 'nr'}" data-do="partof" data-k="w-partof" aria-haspopup="menu" aria-expanded="false" title="${p?.full}"><span class="vh">Part of: </span><span class="cut">${p ? short(p) : 'Nothing'}</span></button>${icon('caret-down')}</span></dd>`; }
  protected async addPart(stay = false): Promise<void> {
    const title = this.take('part').replace(/\s+/g, ' ').trim(); if (!title) return; let u = null as Undo | null; await this.queue(async () => { u = await this.store.addPart(this.path, title); }); if (u) await this.d.act(() => u!, 'Subtask added'); this.fresh(); if (stay && !this.typing()) this.d.focusKey('w-newpart');
  }
  private partMenu(path: string, el: HTMLElement): void {
    const { d, store: s } = this, p = s.get(path); if (p) d.menu(el, [{ t: 'Open', i: 'sidebar-simple', go: () => this.other(path) }, { t: 'Open note', i: 'note-pencil', go: async () => { await this.flush(); this.close(); await d.plugin.openNote(path, s === d.cases); } }, '-', { t: 'Take out of this', i: 'x', go: () => takeOut(d, s, p) }], `Actions for ${nameOf(p)}`);
  }
  private parentMenu(el: HTMLElement): void {
    const { d, store: s, c } = this, p = s.parentOf(c), pick = (): void => { new Pick(d, s, c, 'parent').show('pq'); }; if (!p) return pick();
    d.menu(el, [{ t: `Open ${short(p)}`, i: 'sidebar-simple', go: () => this.other(p.path) }, { t: 'Change parent', i: 'link-simple', go: pick }, { t: 'Take out', i: 'x', go: () => takeOut(d, s, c) }], 'Part of');
  }
  /** Where its note is kept. */
  protected get store(): CaseStore { return this.d.cases; }
  get path(): string { return this.file?.path ?? ''; }
  protected get done(): boolean { return isDone(this.c, this.d.s); }
  label(): string { return `Ticket ${nameOf(this.c)}`; }

  protected filesBox(): Html { return this.files.html(); }
  /** The two texts, a box each. */
  protected texts(L: Field[]): Html { return html`${L.map(k => html`<section class="tbox"><h3 class="th" data-sec="${this.heads[k]}">${this.hints[k][0]}<button type="button" class="btn quiet" data-do="line" data-a="${k}" data-k="line-${k}" aria-haspopup="menu" aria-label="Timeline in ${this.hints[k][0]}">${icon('plus')}Timeline</button></h3><div class="prose" data-text="${k}"></div></section>`)}`; }
  protected hints: Record<Field, [string, string]> = HINT; private heads: Heads = SECTION;
  html(): Html {
    const { c, d } = this, { s } = d, isNew = !this.file, noted = inHandover(d, c), before = ms(c.responded) && startOf(c) && Math.floor(ms(c.responded) / 6e4) < Math.floor(startOf(c) / 6e4);
    const time = (f: Time, label: string, now = false): Html => html`<div class="when"><input class="fld num" data-f="${f}" data-time data-k="w-${f}" value="${stamp(c[f])}" placeholder="Not set" aria-label="${label}, UTC" autocomplete="off" spellcheck="false"><button type="button" class="ib" tabindex="-1" data-do="pickwhen" data-a="${f}" data-k="pick-${f}" aria-label="Pick ${label.toLowerCase()} date and time">${icon('calendar-blank')}</button>${now && !c[f] ? html`<button type="button" class="btn small" data-do="stampnow" data-a="${f}" data-k="now-${f}" aria-label="Set ${label.toLowerCase()} to now">Now</button>` : ''}</div>`;
    const top = html`<div class="wh" data-sev="${c.sev}">${tile(c.kind || 'Other', 'big')}<input class="ed idn" data-f="id" data-k="w-id" aria-label="Ticket number" placeholder="Add ticket number" value="${c.id}" autocomplete="off" spellcheck="false">${c.id ? html`<button type="button" class="ib" data-do="copyid" data-k="copyid" aria-label="Copy ticket number" title="Copy ticket number">${icon('copy')}</button>` : ''}<span class="sp"></span><span class="saved" role="status"><span class="hint">${isNew ? 'Not added yet' : 'Click any field to edit'}</span></span>${this.docked ? html`<button type="button" class="ib" data-do="opennote" data-k="opennote" aria-label="Go to the note">${icon('note-pencil')}</button>` : html`<button type="button" class="ib" data-do="close" data-k="close" aria-label="Close window">${icon('x')}</button>`}</div>`;
    const main = html`<textarea class="ed title" rows="1" data-f="title" data-k="w-title" aria-label="Title" placeholder="${isNew ? 'Paste the alert title' : 'Alert title'}">${c.title}</textarea>
<section class="clocksw" aria-label="SLA">${this.clocks()}</section>
<section><h3>Progress</h3><div class="steps" role="group" aria-label="Progress">${STEPS.map((n, k) => html`<button type="button" role="checkbox" aria-checked="${tf(k < c.step)}" class="${k === c.step ? 'now' : ''}" data-do="step" data-a="${k}" data-k="step-${k}">${icon(k < c.step ? 'check-circle' : 'circle')}${n}</button>`)}</div></section>${isNew ? '' : this.partsBox()}${seenBox(this.seen)}`;
    const side = html`<aside class="wside">${isNew ? html`${btn('Add case', 'add', { c: 'main', i: 'plus', k: 'addnew', off: !(c.title || c.id) })}${btn('Cancel', 'drop')}` : html`${this.docked ? '' : btn('Open note', 'opennote', { c: 'main', i: 'note-pencil' })}${btn(noted ? 'In the handover' : 'Add to handover', 'addho', { i: noted ? 'check' : 'clipboard-text', off: noted })}${this.copies()}`}
<dl class="fields"><dt>Status</dt><dd>${pick('col', s.statuses.map((x, i): [string, string] => [String(i), x.label]), String(c.col), 'Status')}</dd>
<dt>Severity</dt><dd data-sev="${c.sev}">${pick('sev', [...(c.sev ? [] : [['', 'Not rated'] as [string, string]]), ...withOwn(SEVERITIES.map(x => x[1]), c.sev)], c.sev, 'Severity', { c: `sv ${c.sev ? '' : 'nr'}` })}</dd>
<dt>Alert type</dt><dd>${pick('kind', withOwn(Object.keys(KINDS).filter(k => k !== 'Other' || c.kind === 'Other' || !guessKind(c.title)), c.kind), c.kind || 'Other', 'Alert type', { pre: tile(c.kind || 'Other') })}</dd>
<dt>Assignee</dt><dd><span class="pick"><button type="button" class="fld hasmenu" data-do="who" data-k="w-who" aria-haspopup="menu" aria-expanded="false" title="${c.who.join(', ')}"><span class="vh">Assignee: </span>${avatars(c.who, true)}<span class="cut">${c.who.join(', ') || 'No one'}</span></button>${icon('caret-down')}</span></dd>
<dt>Verdict</dt><dd>${pick('verdict', [['', 'Not set'], ...withOwn(VERDICTS.map(x => x[1]), c.verdict).map((v): Option => [v, said(v)])], c.verdict, 'Verdict', { c: this.done && !c.verdict && c.incident ? 'ask' : '' })}</dd>
${this.tagBox()}${isNew ? '' : this.partOf()}<dt>Created</dt><dd>${time('created', 'Created')}</dd><dt>Alert time</dt><dd>${time('alerted', 'Alert time')}</dd><dt>Responded</dt><dd>${time('responded', 'Responded', true)}</dd>${before ? raw('<dd class="warn">Earlier than the alert.</dd>') : ''}
<dt>Resolved</dt><dd>${time('resolved', 'Resolved', this.done)}</dd>${c.rule ? html`<dt>Rule</dt><dd class="num ruled">${c.rule}</dd>` : ''}</dl><p class="dim sm">Times are in UTC.${this.docked ? '' : ' The SLA starts at the alert time, or at the created time if that is empty.'}</p>${this.iocs.html()}</aside>`;
    return this.docked ? html`${top}<div class="wb" data-s="wb"><div class="wm">${main}</div>${side}<div class="wm">${this.texts(['desc', 'next'])}${this.files.html()}</div></div>` : html`${top}<div class="wb" data-s="wb"><div class="wm">${main}${this.texts(isNew ? ['desc'] : ['desc', 'next'])}${this.files.html()}</div>${side}</div>`;
  }
  /** What is known about this case, to start a timeline with. */
  protected times(): [number, string][] { return timesOf(this.c); }
  /** Everything the note says, to find events and processes in. */
  private told(): string { return this.all || TEXTS.map(k => this.t[k]).join('\n\n'); }
  protected clocks(): Html {
    const { c } = this, p = this.d.s.sla, no = noClock(c, p); if (no) return html`<p class="dim">${no}</p>`;
    return html`<div class="clocks">${([0, 1] as const).map(k => { const x = clock(c, k, p, this.done, Date.now()); return html`<div class="clock ${x.cls}"><p>${x.label}<span>Target ${x.target}</span></p><strong>${x.text}</strong><div class="meter"><i style="width:${x.off ? 0 : (1 - x.share) * 100}%"></i></div><p class="sm num">${x.end ? `${k ? 'Resolved' : 'Responded'} ${stamp(iso(x.end))} UTC` : `Due ${stamp(iso(x.due))} UTC`}</p></div>`; })}</div>`;
  }
  override draw(): void {
    if (this.drawing) { this.again = true; return; } if (this.d.waiting(() => this.draw())) return; this.drawing = true; try { this.paint(); } finally { this.drawing = false; } if (this.again) { this.again = false; this.draw(); }
  }
  /** Taking a field away that is being typed in makes it report its change, which asks for another drawing in the middle of this one. That one comes after it. */
  private drawing = false; private again = false;
  private paint(): void {
    this.stale = false; this.look(); const now = (this.box.doc.activeElement as HTMLElement | null)?.dataset.k?.match(/^now-(.+)$/); if (now) this.d.fallback = `w-${now[1]}`; // the Now button goes when there is a time
    (this.docked ? this.contentEl : this.modalEl).setAttr('aria-label', this.label()); const { box, d } = this, first = !box.firstElementChild, h = this.html(); this.drawn = h.text;
    d.keep(box, () => { if (first) fill(box, h); else { const now = box.doc.createElement('div'); fill(now, h); swap(box, now); } }); if (this.said) this.say(this.said);
    if (first) for (const k of TEXTS) if (box.querySelector(`[data-text=${k}]`)) this.prose[k] = new Prose(box.querySelector<HTMLElement>(`[data-text=${k}]`)!, this.t[k], { key: `w-${k}`, label: this.hints[k][0], hint: this.hints[k][1], root: d.root.doc, foot: this.docked ? 27 : 0, wrote: t => this.wrote(k, t), left: () => void this.keep(k), say: m => d.toast(m), times: () => this.times(), note: () => this.told() });
  }
  /** Something it shows may be different by now. A field that is being typed in is left alone. */
  renew(): void {
    this.fresh(); const on = (this.box.doc.activeElement as HTMLElement | null)?.dataset.f; if (this.html().text !== this.drawn && !(this.box.contains(this.box.doc.activeElement) && /^(title|id|created|alerted|responded|resolved|due|start|from|newpart|tag)$/.test(on ?? ''))) this.draw(); else this.stale = this.html().text !== this.drawn;
  }
  override grab(k: string): boolean { const p = this.prose[k.slice(2) as Field]; if (!p || !k.startsWith('w-')) return false; p.focus(); return true; }
  override escape(): boolean { if (this.iocs.escape()) return true; if (this.part || this.tag) { this.part = this.tag = ''; this.draw(); return true; } const p = TEXTS.map(k => this.prose[k]).find(p => p?.on); p?.blur(); return !!p; }
  tick(): void {
    const { c } = this, p = this.d.s.sla; if (noClock(c, p)) return;
    this.box.querySelectorAll('.clock').forEach((e, k) => { const x = clock(c, k as 0 | 1, p, this.done, Date.now()), t = e.querySelector('strong')!; if (x.end || x.off) return; if (t.textContent !== x.text) t.textContent = x.text; e.className = `clock ${x.cls}`; e.querySelector<HTMLElement>('.meter i')!.style.width = `${(1 - x.share) * 100}%`; });
  }

  /* ── saving ── */
  protected say(h: Html | string): void { this.said = typeof h === 'string' ? html`${h}` : h; const e = this.box.querySelector('.saved'); if (e) fill(e, this.said); }
  /** A text could not be saved. It is tried again by itself, and until then nothing says that all is well. */
  private lost = false; private tries = 0;
  protected saved(): void { if (this.lost && this.typed.size) return this.say(html`${icon('warning')}<span>Text not saved</span>`); this.lost = false; this.tries = 0; this.say(html`${icon('check-circle')}<span>Saved to note</span>`); }
  /** Runs one save after the other, so two quick edits never cross. quiet: a failure was already reported. */
  protected queue(job: () => Promise<unknown>, quiet = false): Promise<void> { this.busy++; const p = this.work.then(job); this.work = p.catch(() => undefined).then(() => { if (!--this.busy) this.outside(this.path); }); return p.then(() => { this.saved(); this.d.draw(); }, e => { this.say(html`${icon('warning')}<span>Not saved</span>`); if (!quiet) this.d.fail(e); }); }
  /** Changes properties: straight into the note, or into the draft while the case is new. */
  protected async set(props: Record<string, unknown>): Promise<void> {
    if (!this.file) { this.draft(props); await new Promise<void>(r => this.d.later(r)); if (!this.box.isConnected) return; this.redraw(); for (const k of TEXTS) this.prose[k]?.again(); return; } // after Tab has moved on: the field it goes to must still be there
    await this.queue(async () => { await this.store.save(this.path, props); this.fresh(); }); this.redraw();
  }
  protected fresh(): void { this.c = { ...this.store.get(this.path) ?? this.c }; }
  /** Saves a change of the indicators and gives the way back, or null when it could not be saved. */
  protected async mark([edit, back]: Change, next = ''): Promise<Undo | null> {
    if (!this.file) { const put = (f: typeof edit): void => { this.c.iocs = readIocs(f(this.c.iocs)); this.d.fallback = next; this.draw(); }; put(edit); return () => put(back); }
    let u = null as Undo | null; await this.queue(async () => { u = await this.store.iocs(this.path, edit, back); this.fresh(); }); this.d.fallback = next; this.draw();
    const undo = u; return undo && (() => this.queue(async () => { await undo(); this.fresh(); }).then(() => this.draw()));
  }
  protected draft(p: Record<string, unknown>): void {
    const { c, d } = this, t = (k: string): string => str(p[k]);
    if ('status' in p) { c.status = t('status'); c.col = d.s.statuses.findIndex(x => x.id === c.status); c.step = this.done ? 4 : Math.min(c.step, 3); } if ('progress' in p) c.step = Number(p.progress) / 25;
    if ('severity' in p) c.sev = SEVERITIES.find(x => x[0] === p.severity)?.[1] ?? t('severity'); if ('verdict' in p) c.verdict = VERDICTS.find(x => x[0] === p.verdict)?.[1] ?? t('verdict');
    if ('assignees' in p) c.who = p.assignees as string[]; if ('tags' in p) c.tags = p.tags as string[]; for (const k of Object.keys(PROP) as Time[]) if (PROP[k] in p) c[k] = t(PROP[k]);
  }
  protected async step(k: number): Promise<void> {
    const { c, d } = this, S = d.s.statuses, step = k < c.step ? k : k + 1, active = Math.max(1, S.findIndex((x, i) => i > 0 && !x.done));
    const to = step === 4 ? S.findIndex(x => x.done) : this.done || (c.col === 0 && step) ? active : c.col;
    await this.set({ ...(to === c.col ? {} : moveFields(c, to, S)), progress: step * 25 }); if (this.done && !this.c.verdict && this.c.incident) d.focusKey('w-verdict');
  }

  override input(_: Desk, e: InputEvent): void {
    if (this.iocs.input(e.target as HTMLTextAreaElement)) return; const t = e.target as HTMLInputElement, f = t.dataset.f; if (!f || t.matches('select,[data-time]')) return; if (f === 'newpart') { this.part = t.value; return; } if (f === 'tag') { this.tag = t.value; if (/,\s*$/.test(t.value) || (e.inputType === 'insertReplacementText' || !e.inputType)) void this.addTag(true); return; } // a tag chosen from the list is added at once
    if (f === 'title' || f === 'id') { if (!this.file) { this.c[f] = t.value.replace(/\n/g, ' '); const a = this.box.querySelector<HTMLButtonElement>('[data-k=addnew]'); if (a) a.disabled = !(this.c.title.trim() || this.c.id.trim()); } return; }
  }
  protected wrote(k: Field, text: string): void { this.t[k] = text; if (!this.file) { for (const x of TEXTS) if (x !== k) this.prose[x]?.again(); return; } this.typed.add(k); this.say('Typing'); window.clearTimeout(this.timers[k]); this.timers[k] = window.setTimeout(() => void this.keep(k), 1200); }
  protected async keep(k: Field, again = false): Promise<void> { window.clearTimeout(this.timers[k]); if (!this.file || !this.typed.has(k)) return; const v = this.t[k], was = this.base[k]; this.typed.delete(k); this.base[k] = v; await this.queue(() => this.store.saveText(this.path, this.heads[k], v, was).catch((e: unknown) => { this.base[k] = was; this.typed.add(k); this.retry(k); throw e; }), again); }
  /** Tries a text again in five seconds, for as long as the ticket is open and a dozen times after that. */
  private retry(k: Field): void { this.lost = true; if (!this.box.isConnected && ++this.tries > 12) return; window.clearTimeout(this.timers[k]); this.timers[k] = window.setTimeout(() => void this.keep(k, true), 5000); }
  protected async flush(): Promise<void> { for (const k of [...this.typed]) await this.keep(k); await this.work; }
  override unsaved(): (() => Promise<unknown>) | null { this.addTyped(); if (!this.file) return this.quitting(); return this.file && (this.typed.size || this.busy || this.iocs.unsaved) ? async () => { await this.iocs.flush(); await this.flush(); } : null; }

  override change(d: Desk, e: Event): void {
    const t = e.target as HTMLInputElement, f = t.dataset.f, v = t.value, { c } = this; if (!f || f === 'newpart' || f === 'tag') return; // those two are added when the cursor leaves them: a field also reports its change when a drawing takes it away
    if (t.matches('[data-time]')) {
      const at = parseTime(v); if (at === null || (f === 'created' && !at)) { t.setAttribute('aria-invalid', 'true'); d.toast('Write the time like Dec 29 2026 4:09 PM'); return; }
      if (at !== c[f as Time] && stamp(at) !== stamp(c[f as Time])) void this.set({ [PROP[f as Time]]: at }); else d.later(() => this.draw()); return;
    }
    if (f === 'title' || f === 'id') return this.name(f, v.replace(/\s+/g, ' ').trim());
    if (f === 'col') { if (+v !== c.col) void this.set(moveFields(c, +v, d.s.statuses)).then(() => { if (this.done && !this.c.verdict && this.c.incident) d.focusKey('w-verdict'); }); return; }
    if (f === 'kind') { if (!this.file) c.kind = v; if (v === 'Other') this.noKind(); else if (this.file) void this.tagged(() => withKind(this.ownTags(), v)); else this.draw(); return; }
    void this.set(f === 'sev' ? { severity: idOf(SEVERITIES, v) } : { verdict: idOf(VERDICTS, v) });
  }
  protected name(f: 'title' | 'id', v: string): void {
    const { c, d } = this;
    if (!this.file) {
      const p = f === 'title' ? splitTitle(v) : null; if (p) { c.title = p.title; if (p.id) { c.id = p.id; c.rule = p.rule; c.kind = guessKind(p.title); } else if (p.rule) c.rule = p.rule; if (!c.kind) c.kind = guessKind(p.title); } else c.id = v;
      return void d.later(() => this.draw());
    }
    if (f === 'title' && !v) { d.toast('A case needs a title'); return void d.later(() => this.draw()); }
    const full = joinTitle(this.store.get(this.path) ?? c, { [f]: v }); if (full === c.full) return void d.later(() => this.draw()); if (!full) { d.toast('A case needs a title or a number'); return void d.later(() => this.draw()); }
    void this.queue(async () => { await this.store.retitle(this.path, full); this.fresh(); this.back = `open-${this.path}`; }).then(() => this.draw());
  }
  override key(d: Desk, e: KeyboardEvent): boolean {
    if (this.iocs.key(e)) return true; const t = e.target as HTMLElement; if (e.key === 'Enter' && t.dataset.f === 'newpart') { void this.addPart(true); return true; } if (e.key === 'Enter' && t.dataset.f === 'tag') { void this.addTag(true); return true; } if (e.key === 'Enter' && t.dataset.f === 'title') { t.blur(); d.focusKey('w-desc'); return true; } if (e.key === 'Enter' && t.matches('input.fld,input.idn')) { t.blur(); return true; } return false;
  }
  /** The note was edited somewhere else. Whatever is being typed here right now is kept. While something is being saved it waits: the note is read again after that. */
  override outside(path: string): void {
    if (!this.file || this.busy) return; if (path !== this.path) return this.renew(); // a subtask or the parent may be different now
    void this.store.ticket(path).then(x => {
      if (this.busy || !this.box.isConnected) return; this.all = x.all;
      for (const k of TEXTS) if (x.heads && x.heads[k] !== this.heads[k]) { if (this.typed.has(k)) continue; this.heads[k] = x.heads[k]; this.hints = noteHints(this.heads); this.t[k] = this.base[k] = x[k]; this.prose[k]?.set(x[k]); } // the Activity block was written while the ticket was open
      else if (safe(x[k]) !== safe(this.base[k])) { this.t[k] = joined(this.base[k], this.t[k], x[k]); this.base[k] = x[k]; this.prose[k]?.set(this.t[k]); } // what was saved from here comes back without the empty line that is being typed in, and that is not a change
      for (const k of TEXTS) this.prose[k]?.again();
      this.renew();
    }).catch(() => undefined);
  }

  protected ends(): void { for (const k of TEXTS) this.prose[k]?.destroy(); void this.iocs.flush(); this.files.end(); }
  private async add(title: string): Promise<Undo> {
    const { c, d, t } = this, kind = c.kind || guessKind(c.title), r = await d.cases.create({ ...c, full: title, kind }, t); d.board.moved = r.path; d.board.col = c.col; this.back = `open-${r.path}`; return this.withFiles(r);
  }
  /** A new one that is still open when Obsidian quits is added, as closing it would. */
  protected quitting(): (() => Promise<unknown>) | null { const title = [this.c.id.trim(), this.c.rule, this.c.title.trim()].filter(Boolean).join(' - '); return title ? async () => { await this.iocs.flush(); return this.add(title); } : null; }
  override closed(): void {
    this.addTyped(); this.ends(); const { c, d, t } = this; if (this.file) { void this.flush().then(() => { d.draw(); const L = [...this.typed]; if (L.length) d.toast('What you typed could not be saved yet', null, ['Copy it', () => d.copy(L.map(k => t[k]).join('\n\n'), 'Text copied')]); }); return; } // for a new case the indicators are in the list as soon as this line is done
    const title = [c.id.trim(), c.rule, c.title.trim()].filter(Boolean).join(' - '), typed = title || t.desc.trim() || t.next.trim() || c.iocs.length || c.tags.length || t.held.length; if (!typed) return;
    const again = (): void => { new Ticket(d, c, t).show('w-title'); };
    // Closed by a slip before it had a title: it is what "New case" opens next, so it is not lost when the message goes.
    if (this.dropped || !title) { if (!this.dropped) kept = { c, t }; d.toast('New case was not added', null, ['Bring it back', () => { kept = null; again(); }]); return; }
    void d.act(() => this.add(title), `${nameOf(c)} added to ${d.s.statuses[c.col].label}`).then(ok => { if (ok) d.focusKey(this.back); else d.toast('It was not added', null, ['Bring it back', again]); });
  }
}
/** The text here together with the one that is in the note now. A space, an empty line or an empty bullet at the end is never saved, so it is no change of its own: it only stays where the cursor is. */
function joined(base: string, ours: string, theirs: string): string {
  const s = safe(base), end = safe(ours) === s && ours.startsWith(s) ? ours.slice(s.length) : ''; return /^\s/.test(end) ? theirs + end : merge(base.startsWith(s) ? s : base, ours, theirs);
}
/** The last new case that was closed without a title. */
let kept: { c: Case; t: Draft } | null = null;
export const takeKept = (): typeof kept => { const k = kept; kept = null; return k; };
export const withTeam = (team: string[], who: string[]): string[] => [...team, ...who.filter(w => !team.includes(w))];
/** Puts new markup in place of the old, but never touches a text and what is around it, so nothing happens to a cursor in it. */
function swap(old: Element, now: Element): void {
  if (now.matches('[data-text]')) return; if (old.parentElement && !now.querySelector('[data-text]')) { old.replaceWith(now); return; }
  [...now.children].forEach((n, i) => { swap(old.children[i], n); });
}
