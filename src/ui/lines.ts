/** The menus for timelines and for making text safe. The same in a ticket and in a note, so everything is found in both. */
import { Menu, type MenuItem } from 'obsidian';
import { copy, plainList, rowOf, timeline, type Doc, type Edit } from '../prose/edit.ts';
import { add, block, child, filled, itemAt, move, setKind, setTime, sort, started, suspect, tick, timeAt, writeKinds } from '../prose/events.ts';
import { around, blocks } from '../prose/find.ts';
import { pickWhen } from './picker.ts';
import { bullets, eventsIn, treeIn } from '../prose/gather.ts';
import { fences } from '../cases/sections.ts';
import type { Row } from '../prose/parse.ts';
import { NODES, isApp, type Node } from '../prose/infer.ts';
import { NAMES, type Style } from '../prose/timeline.ts';
import { defangAll, defangIn, defangNames, leftIn, refangIn } from '../lookup/ioc.ts';
import { visibleName } from '../vendor/responder/soc/ioc.ts';
import { many } from '../util.ts';
import { decodeBase64, decodeHex, decodePercentEscapes, derivedCallout, readTimestamp } from '../vendor/responder/soc/toolbox.ts';

export const STYLES: [Style, string, string][] = [['events', 'Timeline of events', 'git-commit-vertical'], ['steps', 'Steps to tick off', 'list-checks'], ['chain', 'Process tree', 'git-fork']];
/** What a menu needs from the text it is about. */
export interface Host {
  readonly doc: Doc; readonly folds: number[]; readonly win: Window;
  /** Not there while the bullets are shown as they are written. */
  shut?(folds: number[]): void; put(e: Edit | null): void; focus(): void; say(message: string): void;
  /** Times that are already known, to start a timeline with. */
  times?(): [at: number, text: string][];
  /** The whole note, to find in it what a timeline can start with. */
  note?(): string;
}
/** The setSubmenu of Obsidian is not in its typings. */
export const under = (m: Menu, title: string, icon: string, fill: (sub: Menu) => void): void => { m.addItem(x => { x.setTitle(title).setIcon(icon); fill((x as MenuItem & { setSubmenu(): Menu }).setSubmenu()); }); };
const UNSORTED = 'These times cannot be put in order, because their days or time zones are different';
const sorted = (h: Host, at: number): Edit | null => { const e = sort(h.doc, at); if (!e) h.say(UNSORTED); return e; };

function kindMenu(h: Host, m: Menu, r: Row): void {
  const L = ['siren', 'terminal', 'globe', 'mail', 'file', 'user', 'monitor', 'shield-check']; NAMES.forEach(([k, name], i) => { m.addItem(x => x.setTitle(name).setIcon(L[i]).setChecked(r.tl!.kind === k && !r.tl!.auto).onClick(() => h.put(setKind(h.doc, r.at, k)))); }); if (r.tl!.kind && !r.tl!.auto) m.addItem(x => x.setTitle('No label').setIcon('minus').onClick(() => h.put(setKind(h.doc, r.at, null)))); m.addSeparator(); m.addItem(x => x.setTitle('Key event').setIcon('flag').setChecked(!!r.tl!.marked).onClick(() => h.put(suspect(h.doc, r.at))));
}
const PIC: Record<Node, string> = { shell: 'terminal', script: 'scroll-text', browser: 'globe', office: 'file-pen-line', mail: 'mail', system: 'settings', tool: 'crosshair', remote: 'square-arrow-out-up-right', dev: 'code', thing: 'file', net: 'network', reg: 'key-round', service: 'activity', task: 'calendar-clock', person: 'user', machine: 'monitor' };
/** What a line of a process tree is. Without a choice it is read from the name of the program. */
function nodeMenu(h: Host, m: Menu, r: Row): void {
  const { is } = r.tl!, put = (k: Node | null) => (): void => h.put(setKind(h.doc, r.at, k)), all = (to: Menu, app: boolean): void => { for (const [k, name] of NODES) if (isApp(k) === app) to.addItem(x => x.setTitle(name).setIcon(PIC[k]).setChecked(is === k).onClick(put(is === k ? null : k))); }, other = is && !isApp(is) && NODES.find(n => n[0] === is)![1];
  m.addItem(x => x.setTitle('Automatic').setIcon('wand-2').setChecked(!is).onClick(put(null))); all(m, true); under(m, other ? `Something else: ${other}` : 'Something else', 'shapes', s => all(s, false));
}
const markItem = (h: Host, m: Menu, r: Row): void => { m.addItem(x => x.setTitle(r.tl!.marked ? 'Not suspicious' : 'Mark as suspicious').setIcon('alert-triangle').setDisabled(!suspect(h.doc, r.at)).onClick(() => h.put(suspect(h.doc, r.at)))); };
/** What the note already tells about, as the lines of a timeline or a process tree. */
export const found = (k: Style, note: string, times: [number, string][] = []): string[] => k === 'events' ? bullets(eventsIn(note, times)) : k === 'chain' ? treeIn(note).split('\n').filter(Boolean) : [];
/** A click on something that belongs to a timeline. at: a place in it. */
export function act(h: Host, what: 'add' | 'fill' | 'sort' | 'more' | 'sign' | 'kind' | 'grip' | 'when', at: number, e: MouseEvent): void {
  const { doc } = h, i = rowOf(doc, at), first = (doc.rows[i].tl?.head ? doc.rows[i + 1] : doc.rows[i]).at; if (what === 'add') { h.focus(); h.put(add(doc, first)); } else if (what === 'sort') h.put(sorted(h, first)); else if (what === 'fill') { h.focus(); h.put(filled(doc, first, found(block(doc, first)!.head.style, h.note?.() ?? '', h.times?.()))); }
  else if (what === 'more' || what === 'grip') { const m = new Menu(); lineMenu(h, m, what === 'grip' ? at : first, what === 'more'); m.showAtMouseEvent(e); } else if (what === 'when') pickTime(h, at, (e.target as Element).closest('button')!.getBoundingClientRect()); else { const r = itemAt(doc, at); if (r) press(h, r, e); }
}
/** The calendar for an event. from: what it opens next to. */
function pickTime(h: Host, at: number, from: { left: number; top: number; bottom: number }): void {
  const { doc } = h, was = timeAt(doc, at); if (was) pickWhen(h.win.document, from, { ...was, done: t => { h.focus(); h.put(setTime(h.doc, at, t)); } });
}
/** A click on the dot, number or sign in front of a bullet. */
function press(h: Host, r: Row, e: MouseEvent): void {
  if (r.tl!.style === 'steps') return h.put(tick(h.doc, r.at)); const m = new Menu(); if (r.tl!.style === 'chain') { markItem(h, m, r); m.addSeparator(); nodeMenu(h, m, r); } else kindMenu(h, m, r);
  const b = (e.target as Element).closest('button'), q = b?.getBoundingClientRect(); if (b && q?.width) m.showAtPosition({ x: q.left, y: q.bottom + 6 }, b.ownerDocument); else m.showAtMouseEvent(e); // below it, so what it is about can still be read
}
/** What the menu offers for the timeline at a place, or to start one there. whole: it is about all of it, not about one bullet. */
export function lineMenu(h: Host, m: Menu, at: number, whole = false): boolean {
  const { doc } = h, b = block(doc, at), r = itemAt(doc, at), row = doc.rows[rowOf(doc, at)], can = STYLES.filter(([s]) => timeline(doc, at, s)); if (!can.length) return false; const item = (t: string, i: string, go: () => Edit | null): void => { m.addItem(x => x.setTitle(t).setIcon(i).onClick(() => { h.focus(); h.put(go()); })); };
  if (b && r && !whole) { if (r.tl!.n) item(r.tl!.done ? 'Open this step again' : 'Tick this step off', 'check', () => tick(h.doc, at)); if (b.head.style === 'chain') item(r.tl!.marked ? 'Not suspicious' : 'Mark as suspicious', 'alert-triangle', () => suspect(h.doc, at)); if (b.head.style === 'chain') under(m, 'What it is', 'shapes', s => nodeMenu(h, s, r)); if (b.head.style === 'chain') item('Add a process under it', 'corner-down-right', () => child(h.doc, at)); if (b.head.style === 'events') { m.addItem(x => x.setTitle('Set date and time').setIcon('calendar').onClick(e => { const p = e as MouseEvent; h.focus(); pickTime(h, at, { left: p.clientX || 200, top: p.clientY || 200, bottom: p.clientY || 200 }); })); under(m, 'Label', 'tag', s => kindMenu(h, s, r)); item('Add a detail', 'corner-down-right', () => child(h.doc, at)); } if (move(doc, at, -1)) item('Move up', 'arrow-up', () => move(h.doc, at, -1)); if (move(doc, at, 1)) item('Move down', 'arrow-down', () => move(h.doc, at, 1)); }
  const tall = b?.rows.filter(x => x.tl!.under).map(x => x.from) ?? []; if (whole && tall.length && h.shut) { const all = tall.every(p => h.folds.includes(p)); m.addItem(x => x.setTitle(all ? 'Unfold all' : 'Fold all').setIcon(all ? 'chevrons-up-down' : 'chevrons-down-up').onClick(() => h.shut!(all ? h.folds.filter(p => !tall.includes(p)) : [...new Set([...h.folds, ...tall])]))); }
  if (b?.head.style === 'events') { item('Add an event with the time now', 'clock', () => add(h.doc, at, Date.now())); if (b.rows.some(x => x.tl!.auto)) item('Write the labels into the text', 'tag', () => writeKinds(h.doc, at)); if (b.head.head!.mixed) item('Sort by time', 'arrow-down-narrow-wide', () => sorted(h, at)); }
  if (b) copyItem(h, m, at);
  const can1 = !b && row.kind !== 'li' && !row.under, told = (['events', 'chain'] as const).flatMap(k => { const L = can1 ? found(k, h.note?.() ?? '', h.times?.()) : []; return L.length ? [[k, L] as const] : []; });
  under(m, b ? 'Show as' : row.kind === 'li' || row.under ? 'Make a timeline or process tree' : 'Insert timeline or process tree', 'git-commit-vertical', s => { for (const [k, title, i] of can) s.addItem(x => x.setTitle(title).setIcon(i).setChecked(b?.head.style === k).onClick(() => { h.focus(); h.put(timeline(h.doc, at, k)); })); if (told.length) s.addSeparator(); for (const [k, L] of told) s.addItem(x => x.setTitle(k === 'events' ? `Timeline from this note, ${many(L.length, 'event')}` : `Process tree from this note, ${many(L.length, 'process', 'processes')}`).setIcon('wand-2').onClick(() => { h.focus(); h.put(started(h.doc, at, k, L)); })); });
  if (b) item('Back to a plain list', 'list', () => plainList(h.doc, at)); return true;
}
export const copyItem = (h: Host, m: Menu, at: number): void => { m.addItem(x => x.setTitle('Copy with safe links').setIcon('clipboard-copy').onClick(() => void copyAll(h, at))); };
const inert = (t: string): string => defangNames(defangAll(t));
/** All of it, for Teams or a ticket. Links and addresses in it cannot be clicked any more. */
export async function copyAll(h: Host, at: number): Promise<void> {
  const b = block(h.doc, at), win = h.win as Window & typeof globalThis; if (!b) return; const { text, html } = copy(h.doc, b.rows[0].at, b.rows[b.rows.length - 1].to);
  try { await win.navigator.clipboard.write([new win.ClipboardItem({ 'text/plain': new win.Blob([inert(text)], { type: 'text/plain' }), 'text/html': new win.Blob([inert(html)], { type: 'text/html' }) })]); h.say('Timeline copied'); } catch { h.say('Copying was blocked. Click in the text and try again'); }
}

/** Sync or another program can change the text while a menu is open. Then its places are no longer right, and nothing is written. */
export const CHANGED = 'The text was changed in the meantime, so nothing was done. Try again';
/** Where something that belongs to a place can be written under it: after the code block and the timeline it is in, or else after its paragraph. */
export function belowAt(text: string, pos: number): number {
  const L = text.split('\n'), n = (p: number): number => text.slice(0, p).split('\n').length - 1, i = n(pos), box = fences(L).find(([a, z]) => i >= a && i <= z), b = around(text, pos); let to = Math.max(box ? box[1] : i, b.block ? n(b.end) : i);
  const whole = [...fences(L), ...blocks(text).map(x => [n(x.from), n(x.to)] as const)]; while (to + 1 < L.length && L[to + 1].trim()) { to++; for (const [a, z] of whole) if (to >= a && to < z) to = z; } return L.slice(0, to + 1).join('\n').length;
}

/* ── making indicators safe ── */
/** t: what the click is about. replace: puts something else in its place. below: puts something under it. */
export interface Words { t: string; replace(next: string): void; below?(more: string): void; win: Window; say(message: string): void }
/** What can be read out of a selection: each with its name, the first words of it, and the whole of it. */
export function decoded(t: string): { name: string; text: string }[] {
  const s = t.trim(), out: { name: string; text: string }[] = []; if (s.length < 6 || s.length > 200_000) return out; const p = /%[0-9a-f]{2}/i.test(s) ? decodePercentEscapes(s) : s; if (p !== s) out.push({ name: 'Web address code (%20)', text: p });
  const hex = /^(?:0x)?[0-9a-f]{2}(?:[\s,:-]?(?:0x)?[0-9a-f]{2}){3,}$/i.test(s) ? decodeHex(s) : null; if (hex) out.push({ name: 'Hex', text: hex });
  if (/^[A-Za-z0-9+/_\-\s]{12,}={0,2}$/.test(s) && !/\s\S{1,11}\s/.test(s)) for (const d of decodeBase64(s)) if (/\p{L}/u.test(d.text) && ((d.text.match(/[\p{Script=Latin}\p{N}\s\p{P}\p{S}]/gu) ?? []).length > d.text.length * .9)) { out.push({ name: `Base64${d.as === 'UTF-8' ? '' : ', as PowerShell writes it'}`, text: d.text }); break; }
  if (/^\d{10,19}(?:\.\d+)?$/.test(s)) { const T = readTimestamp(s); if (T.length) out.push({ name: 'Time', text: T.map(r => `${r.iso}  (${r.assumption})`).join('\n') }); } return out;
}
/** What to say about text that was copied after Defang. A name that may be a website but was left, such as run.sh or john.smith, is named, because only a person can tell. */
export function copied(safe: string): string { const L = leftIn(safe).map(w => visibleName(w)).map(w => w.length > 60 ? `${w.slice(0, 57)}...` : w), more = L.length - 3; return L.length ? `Copied. Check what was left as it is: ${L.slice(0, 3).join(', ')}${more > 0 ? ` and ${more} more` : ''}` : 'Copied, made safe'; }
/** Decoded text is hostile. A sign that cannot be seen, or that turns the text around, is written out. */
const shown = (t: string): string => t.replace(/\r\n?/g, '\n').split(/([\n\t])/).map((s, i) => i % 2 ? s : visibleName(s)).join('');
/** Defang and what goes with it. Only what would change something is there. */
export function safeMenu(m: Menu, w: Words): boolean {
  const safe = defangIn(w.t), real = refangIn(w.t), D = decoded(w.t); let n = 0; const item = (t: string, i: string, go: () => unknown): void => { n++; m.addItem(x => x.setTitle(t).setIcon(i).setSection('title').onClick(() => void go())); };
  if (safe !== w.t) { item('Defang', 'shield', () => w.replace(safe)); item('Copy defanged', 'copy', async () => { try { await w.win.navigator.clipboard.writeText(safe); w.say(copied(safe)); } catch { w.say('Copying was blocked. Click in the text and try again'); } }); }
  if (real !== w.t) item('Refang', 'shield-off', () => w.replace(real));
  if (w.below) for (const d of D) item(`Decode ${d.name}`, 'binary', () => w.below!(derivedCallout(`decoded from ${d.name.replace(/[,(].*$/, '').trim().toLowerCase()}`, shown(d.text)))); return n > 0;
}
