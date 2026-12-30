/** Subtasks and parents: the window to pick one from, and what the menu of a card offers. The same for cases and for tasks. */
import { nameOf, type Case } from '../cases/model.ts';
import { isDone } from '../cases/state.ts';
import type { CaseStore } from '../cases/store.ts';
import { day, ms } from '../util.ts';
import { head, tile } from './bits.ts';
import type { Desk, Item } from './desk.ts';
import { Html, html, icon } from './html.ts';
import { Win } from './win.ts';

const CAP = 40;
export const short = (c: Case): string => { const n = nameOf(c); return n.length > 60 ? `${n.slice(0, 58).trim()}…` : n; };
const archived = (c: Case): boolean => /\/Archive\//i.test(c.path);
export const takeOut = (d: Desk, s: CaseStore, c: Case): Promise<boolean> => { const p = s.parentOf(c); return d.act(() => s.link(c.path, ''), `${short(c)} is no longer part of ${p ? short(p) : 'anything'}`); };

/** Picks the parent for something, or something that exists to put below it. */
export class Pick extends Win {
  private q = ''; private readonly store: CaseStore; private readonly c: Case; private readonly up: boolean;
  constructor(d: Desk, store: CaseStore, c: Case, as: 'parent' | 'child') {
    super(d); this.store = store; this.c = c; this.up = as === 'parent';
    this.does.take = (a: string) => { const x = store.get(a); this.close(); if (!x) return; const [kid, top] = this.up ? [c, x] : [x, c]; return d.act(() => store.link(kid.path, top.path), `${short(kid)} is part of ${short(top)} now`); };
  }
  private get word(): string { return this.store === this.d.cases ? 'case' : 'task'; }
  label(): string { return this.up ? `Choose a parent ${this.word}` : `Attach a ${this.word}`; }
  private list(): Case[] {
    const { store: s, c, up, d } = this, w = this.q.trim().toLowerCase().split(/\s+/).filter(Boolean), rank = (x: Case): number => archived(x) ? 2 : isDone(x, d.s) ? 1 : 0;
    return s.all().filter(x => x.uid && x.path !== c.path && s.joins(x, c) && (up ? x.uid !== c.parent && !s.within(c, x) : x.parent !== c.uid && !s.within(x, c)) && w.every(t => `${x.full} ${x.kind}`.toLowerCase().includes(t)))
      .sort((a, b) => rank(a) - rank(b) || ms(b.created) - ms(a.created));
  }
  html(): Html {
    const { c, d, up, word } = this, L = this.list(), areas = this.store === d.tasks && d.tasks.boards().length > 1;
    return html`${head(this.label(), 'link-simple')}<div class="dlg" data-s="dlg"><p>${up ? `${short(c)} becomes a subtask of the ${word} you pick.` : `The ${word} you pick becomes a subtask of ${short(c)}.`}${areas ? ' Only tasks on the same board can be joined.' : ''}</p>
<div class="find">${icon('magnifying-glass')}<input type="search" data-k="pq" placeholder="Find a ${word}" aria-label="Find a ${word}" value="${this.q}" autocomplete="off"></div>
<div class="rows">${L.slice(0, CAP).map(x => { const p = this.store.parentOf(x); return html`<button type="button" data-do="take" data-a="${x.path}" data-k="take-${x.path}">${tile(x.kind)}<span class="g"><b>${x.title || 'Untitled'}</b><span class="dim sm">${[x.id, d.s.statuses[x.col].label, ms(x.created) ? `created ${day(ms(x.created))}` : '', p ? `now part of ${short(p)}` : ''].filter(Boolean).join(', ')}</span></span></button>`; })}</div>${L.length > CAP ? html`<p class="dim sm">${L.length - CAP} more. Type a few letters or a number to find it.</p>` : L.length ? '' : html`<p class="empty">${this.q ? 'No matches here.' : `There is no other ${word} to pick.`}</p>`}</div>`;
  }
  override input(_: Desk, e: InputEvent): void { const t = e.target as HTMLInputElement; if (t.dataset.k === 'pq') { this.q = t.value; this.draw(); } }
  override key(_: Desk, e: KeyboardEvent): boolean {
    const t = e.target as HTMLElement, L = [...this.box.querySelectorAll<HTMLElement>('[data-k=pq],[data-do=take]')], i = L.indexOf(t); if (i < 0) return false;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { L[i + (e.key === 'ArrowDown' ? 1 : -1)]?.focus(); return true; } if (e.key === 'Enter' && !i) { L[1]?.click(); return true; } return false;
  }
}

/** The last entry of a card's menu. It asks first, with the safe answer in front. */
export function deleteItem(d: Desk, s: CaseStore, c: Case, word: 'case' | 'task', from: HTMLElement): Item {
  const ask = (): void => d.menu(from, [{ p: `Delete "${short(c)}"? Its note goes to the trash.${s.all().some(x => x.parent === c.uid) ? ' Its subtasks are kept.' : ''}` }, { t: 'Cancel', i: 'x', go: () => undefined }, { t: `Delete ${word}`, i: 'trash', go: () => d.act(() => s.remove(c.path), `${short(c)} deleted`) }], `Delete ${nameOf(c)}`);
  return { t: `Delete ${word}`, i: 'trash', go: ask };
}
/** What the menu of a card offers. open: opens its window with the cursor in this field. */
export function partItems(d: Desk, s: CaseStore, c: Case, open: (focus: string) => Promise<void>): Item[] {
  const p = s.parentOf(c);
  return [{ t: 'Add subtask', i: 'plus', go: async () => { await open('w-newpart'); d.win?.box.querySelector('[data-k=w-newpart]')?.scrollIntoView({ block: 'center' }); } }, { t: p ? 'Change parent' : 'Attach to a parent', i: 'link-simple', go: () => { new Pick(d, s, c, 'parent').show('pq'); } }, ...(p ? [{ t: `Take out of ${short(p)}`, i: 'x', go: () => takeOut(d, s, c) }] : [])];
}
