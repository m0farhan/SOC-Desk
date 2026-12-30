/** The ticket's side of cases/aids: copying a part of the note, and the box of past cases. */
import { activity, besides, check, closeNotes, marks, messages, related, type Note } from '../cases/aids.ts';
import { nameOf, startOf, type Case } from '../cases/model.ts';
import { shown } from '../cases/iocs.ts';
import { day, many } from '../util.ts';
import { said, tile } from './bits.ts';
import type { Desk } from './desk.ts';
import { Html, html } from './html.ts';

const PARTS = { activity: 'Activity', close: 'Close notes', teams: 'Teams message' };
/** Reads the note as it is now, so what was written a moment ago is what gets copied. */
export async function copyPart(d: Desk, path: string, part: keyof typeof PARTS, n = 0): Promise<void> {
  const note = await d.app.vault.read(d.cases.file(path)), text = part === 'activity' ? activity(note) : part === 'close' ? closeNotes(note) : messages(note)[n]?.text ?? '';
  if (!text) return d.toast(`This note has no ${PARTS[part]} yet`);
  const bad = part === 'close' ? [] : check(text, part === 'activity');
  const all = part === 'activity' && besides(note) ? `${PARTS[part]} copied, without the text outside its code block` : `${PARTS[part]} copied`;
  await d.copy(text, bad.length ? `${all}. Check before you paste, it has ${bad.join(', ')}` : all);
}

export interface Seen { c: Case; why: string }
/** What each note names, kept until the note changes. */
const known = new Map<string, { at: number; marks: Set<string> }>();
export async function seenBefore(d: Desk, me: Case): Promise<Seen[]> {
  const all = d.cases.all(), notes: Note[] = [];
  for (const c of all) {
    const f = d.cases.file(c.path); let k = known.get(c.path);
    if (k?.at !== f.stat.mtime) known.set(c.path, k = { at: f.stat.mtime, marks: marks(await d.app.vault.cachedRead(f)) });
    notes.push({ path: c.path, alert: c.title, at: startOf(c), marks: k.marks });
  }
  const mine = notes.find(x => x.path === me.path); if (!mine) return [];
  const by = new Map(all.map(c => [c.path, c])), name = (v: string): string => v.includes('@') ? v : /^[0-9a-f]{32,}$/.test(v) ? `hash ${v.slice(0, 10)}…` : shown({ value: v });
  return related(mine, notes).map(r => ({ c: by.get(r.path)!, why: [r.shared.slice(0, 2).map(name).join(', '), r.shared.length > 2 ? `and ${many(r.shared.length - 2, 'more thing')}` : '', r.same ? 'same alert' : ''].filter(Boolean).join(', ') }));
}
/** The slot is always there: the ticket is redrawn box by box, by position. */
export const seenBox = (L: Seen[] | null): Html => html`<div class="seenslot">${L?.length ? html`<section class="tbox seenbox"><h3 class="th">Seen before<span class="num">${L.length}</span></h3><div class="rows">${L.map(({ c, why }) => html`<button type="button" class="seenrow" data-do="seen" data-a="${c.path}" data-k="seen-${c.path}" title="${nameOf(c)}">${tile(c.kind)}<span class="g"><span class="cut">${c.id ? html`<b class="num">${c.id}</b> ` : ''}${c.title}</span><span class="dim sm cut">${why}</span></span><span class="sm">${c.verdict ? said(c.verdict) : 'No verdict'}<br><span class="dim">${startOf(c) ? day(startOf(c)) : ''}</span></span></button>`)}</div></section>` : ''}</div>`;
