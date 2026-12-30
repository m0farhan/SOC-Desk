/** The columns of a board: which ones are minimized, and the archive behind them. The archive is only a place on the board: the notes in it stay where they are, and stay Done. */
import { nameOf, type Case } from '../cases/model.ts';
import { isDone, isEarlier } from '../cases/state.ts';
import { isPast, type Task } from '../cases/tasks.ts';
import type { CaseStore } from '../cases/store.ts';
import type { Settings } from '../settings.ts';
import type { Action, Desk, Item } from './desk.ts';
import { many } from '../util.ts';
import { type Html, html, icon } from './html.ts';

export type Board = 'Board' | 'Tasks';
/** at: its number. The archive comes after the statuses. */
export interface Column { at: number; key: string; label: string; done: boolean; archive: boolean }
export const ARCHIVE = 'archive:';
export const columns = (s: Settings): Column[] => [...s.statuses.map((x, at) => ({ at, key: x.id, label: x.label, done: x.done, archive: false })), { at: s.statuses.length, key: ARCHIVE, label: 'Archive', done: true, archive: true }];
const minOn = (s: Settings, b: Board): string[] => { const v = s.columnsHidden[b]; return Array.isArray(v) ? v : []; };
const isMin = (s: Settings, b: Board, key: string): boolean => minOn(s, b).includes(key);
/** How each column is drawn. A minimized one opens for as long as a search finds something in it. */
export type Fold = 'open' | 'min' | 'found';
export const foldOf = (s: Settings, b: Board, c: Column, found: boolean): Fold => !isMin(s, b, c.key) ? 'open' : found ? 'found' : 'min';
/** Every open column is as wide as the next, with or without cards, so adding or moving a card never resizes the board. */
export const widths = (F: Fold[]): string => F.map(f => f === 'min' ? '44px' : 'minmax(var(--cm),1fr)').join(' ');
/** The column a narrow pane shows: the one that was picked, or the first one with open work. */
export const pickCol = (L: Column[], now: number, open: (at: number) => boolean): number => L.some(c => c.at === now) ? now : (L.find(c => open(c.at)) ?? L[0]).at;

/* ── what is in the archive ── */
const keyOf = (c: Case): string => c.uid || c.path;
/** Something opened again, in its ticket or in its note, is no longer filed away, so closing it later does not send it straight to the archive. */
export function reshelve(s: Settings, items: Case[]): boolean {
  const open = new Set(items.filter(c => !isDone(c, s)).map(keyOf)), kept = s.shelf.filter(k => !open.has(k)); if (kept.length === s.shelf.length) return false; s.shelf = kept; return true;
}
/** Puts back what an Undo has to restore. */
export function wasShelved(s: Settings, c: Case): () => boolean {
  const k = keyOf(c), was = s.shelf.includes(k); return () => { if (!was || s.shelf.includes(k)) return false; s.shelf = [...s.shelf, k]; return true; };
}
/** A case: a day after it was closed. A task: a week after it was finished, or when its note is in an Archive folder. Either one: when it was put there by hand. */
export function inArchive(s: Settings, b: Board, c: Case, now = Date.now()): boolean { const end = isDone(c, s); return (b === 'Board' ? isEarlier(c, s, now) : isPast(c as Task, end, now)) || (end && s.shelf.includes(keyOf(c))); }
export const placeOf = (s: Settings, b: Board, c: Case, now = Date.now()): number => inArchive(s, b, c, now) ? s.statuses.length : c.col;

/** Moving to the archive, or from it. Returns true when that was all there was to do. */
export function shelve(d: Desk, b: Board, store: CaseStore, c: Case, to: number): boolean {
  const { s } = d, end = s.statuses.length, name = nameOf(c), short = name.length > 60 ? 'It' : name, k = keyOf(c), put = (on: boolean): void => { const known = new Map(store.all().map(x => [keyOf(x), x])); s.shelf = [...s.shelf.filter(x => x !== k && (d.cases.all().some(c => keyOf(c) === x && isDone(c, s)) || d.tasks.all().some(c => keyOf(c) === x && isDone(c, s)))), ...(on && known.has(k) ? [k] : [])]; d.plugin.save(); };
  if (to === end) {
    if (inArchive(s, b, c)) return true; if (!isDone(c, s)) { d.toast(`${short} is still open. Only what is finished goes in the archive`); return true; }
    void d.act(() => { put(true); return () => put(false); }, `${short} moved to the archive${tucked(s, b, to)}`); return true;
  }
  if (!s.statuses[to]?.done) { if (s.shelf.includes(k)) put(false); return false; } if (!inArchive(s, b, c) || c.col !== to) return false;
  if (s.shelf.includes(k)) { put(false); if (!inArchive(s, b, c)) { void d.act(() => () => put(true), `${short} is out of the archive`); return true; } }
  d.toast(b === 'Board' ? `${short} was closed more than a day ago, so it stays in the archive` : `${short} was finished a while ago, so it stays in the archive`); return true;
}
/** Said after a move into a minimized column, because the card itself is out of sight then. */
export const tucked = (s: Settings, b: Board, to: number): string => isMin(s, b, columns(s)[to].key) ? '. That column is minimized' : '';

/* ── the buttons. Both have the same data-k, so the keyboard stays in place when one takes over from the other ── */
export const strip = (c: Column, n: number, glyph: Html): Html => html`<button type="button" class="strip" data-do="colfold" data-a="${c.key}" data-k="fold-${c.key}" aria-expanded="false" aria-label="Open ${c.label}, ${many(n, 'card')}" title="Open ${c.label}">${glyph}<span class="n">${n}</span><span class="t">${c.label}</span></button>`;
export const foldButton = (c: Column): Html => html`<button type="button" class="ib" data-do="colfold" data-a="${c.key}" data-k="fold-${c.key}" aria-expanded="true" aria-label="Minimize ${c.label}" title="Minimize this column">${icon('arrows-in-line-horizontal')}</button>`;
export const does: Record<string, Action> = { colfold: (d, key) => { const b = d.tab as Board, was = minOn(d.s, b); d.s.columnsHidden = { ...d.s.columnsHidden, [b]: was.includes(key) ? was.filter(k => k !== key) : [...was, key] }; d.plugin.save(); d.plugin.refresh(); d.draw(); } };
/** The columns in the menu of a card. A card is dragged to its column, so they are only there when the pane is so narrow that it shows one column at a time. */
export function placeItems(from: HTMLElement, s: Settings, now: number, go: (to: number) => unknown): Item[] { const one = from.closest('.socd')?.querySelector<HTMLElement>('.colsw')?.checkVisibility(); return one ? [...columns(s).map(({ at, label }): Item => ({ t: label, on: now === at, go: () => go(at) })), '-'] : []; }
