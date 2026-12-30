/** The boards of the Tasks screen: the button that says which one is open, and adding, changing and deleting one. */
import type { Area, Task } from '../cases/tasks.ts';
import { many } from '../util.ts';
import { head } from './bits.ts';
import type { Action, Desk, Item } from './desk.ts';
import { Html, btn, html, icon, raw, tf } from './html.ts';
import { Win } from './win.ts';

const COLOURS: [colour: string, name: string][] = [['#2f6bff', 'Blue'], ['#8b47f5', 'Purple'], ['#d92e84', 'Pink'], ['#d42346', 'Red'], ['#ff7a1a', 'Orange'], ['#10803f', 'Green'], ['#0b7f9c', 'Teal'], ['#66717c', 'Grey']];
const dot = (b?: Area): Html => html`<i class="bdot ${b ? '' : 'all'}" aria-hidden="true"${b ? html` style="--t:${b.colour || COLOURS[0][0]}"` : ''}></i>`;

/** The board that is open. Nothing: all of them together, also when the one that was open is gone. */
export const openBoard = (d: Desk, B = d.tasks.boards()): Area | undefined => B.find(b => b.id === d.work.area);
function open(d: Desk, id: string): void { d.work.area = d.s.board = id; d.work.more = {}; d.work.col = -1; d.plugin.save(); d.draw(); }

export const switcher = (at?: Area): Html => html`<button type="button" class="btn hasmenu bsw" data-do="boards" data-k="boards" aria-haspopup="menu" aria-expanded="false" title="${at?.title ?? 'All boards'}"><span class="vh">Board: </span>${dot(at)}<span class="cut">${at?.title ?? 'All boards'}</span>${icon('caret-down')}</button>`;

function menu(d: Desk, _: string, from: HTMLElement): void {
  const B = d.tasks.boards(), at = openBoard(d, B), one = at?.path ? at : null;
  d.menu(from, [{ t: 'All boards', html: dot(), on: !at, go: () => open(d, '') }, ...B.map(b => ({ t: b.title, html: dot(b), on: b === at, go: () => open(d, b.id) })), '-', { t: 'New board', i: 'plus', go: () => { new BoardWin(d).show('b-name'); } },
    one && { t: 'Edit board', i: 'note-pencil', go: () => { new BoardWin(d, one).show('b-name'); } }, one && one !== B[0] && { t: 'Delete board', i: 'trash', go: () => ask(d, one, B[0], from) }], 'Boards');
}
/** Asks first, with the safe answer in front. */
function ask(d: Desk, b: Area, main: Area, from: HTMLElement): void {
  const n = d.tasks.all().filter(t => t.project === b.id).length;
  d.menu(from, [{ p: `Delete the board "${b.title}"? ${n ? `Its ${many(n, 'task')} will move to ${main.title}.` : 'There is nothing on it.'}` }, { t: 'Cancel', i: 'x', go: () => undefined }, { t: 'Delete board', i: 'trash', go: () => d.act(async () => { const u = await d.tasks.dropBoard(b.id); open(d, n ? main.id : ''); return async () => { await u(); open(d, b.id); }; }, `${b.title} deleted${n ? `. Its ${many(n, 'task')} moved to ${main.title}` : ''}`) }], `Delete ${b.title}`);
}
/** In the menu of a card. Not for a subtask: it is where its parent is. One whose parent is gone is on its own. */
export function moveItem(d: Desk, t: Task, from: HTMLElement): Item | false {
  const B = d.tasks.boards(), at = d.tasks.boardOf(B)(t); if (B.length < 2 || d.tasks.parentOf(t)) return false;
  return { t: 'Move to another board', i: 'kanban', go: () => d.menu(from, B.map(b => ({ t: b.title, html: dot(b), on: b === at, go: () => b === at ? undefined : d.act(() => d.tasks.move(t.path, b.id), `Moved to ${b.title}`) })), 'Move to another board') };
}

/** Adds a board, or changes the name and colour of one. */
class BoardWin extends Win {
  private name: string; private colour: string; private busy = false; private bad = ''; private readonly b?: Area;
  constructor(d: Desk, b?: Area) {
    super(d); this.b = b; this.name = b?.title ?? ''; const used = d.tasks.boards().map(x => x.colour || COLOURS[0][0]); this.colour = b ? b.colour : (COLOURS.find(c => !used.includes(c[0])) ?? COLOURS[0])[0]; this.back = 'boards';
    this.does.colour = (a: string) => { this.colour = a; this.draw(); }; this.does.save = () => this.save();
  }
  label(): string { return this.b ? 'Edit board' : 'New board'; }
  html(): Html {
    const now = this.colour || COLOURS[0][0], own = COLOURS.some(c => c[0] === now) ? COLOURS : [[now, 'Its own colour'] as [string, string], ...COLOURS];
    return html`${head(this.label(), 'kanban')}<div class="dlg" data-s="dlg">${this.b ? '' : html`<p>A board has its own tasks, requests and goals, in the same columns as your other boards.</p>`}
<label class="f">Name<input class="fld" data-f="name" data-k="b-name" value="${this.name}" placeholder="For example: Detection engineering" autocomplete="off" maxlength="60" aria-describedby="socd-bbad"${this.bad ? raw(' aria-invalid="true"') : ''}><span class="bad" id="socd-bbad" role="alert">${this.bad}</span></label>
<div class="f"><p id="socd-bcol">Colour</p><div class="swatches" role="radiogroup" aria-labelledby="socd-bcol">${own.map(([c, n]) => html`<button type="button" role="radio" aria-checked="${tf(c === now)}" aria-label="${n}" title="${n}" data-do="colour" data-a="${c}" data-k="b-${c}" style="--t:${c}">${c === now ? icon('check') : ''}</button>`)}</div></div>
<footer>${btn('Cancel', 'close', { k: 'cancel' })}${btn(this.b ? 'Save' : 'Add board', 'save', { c: 'main', x: this.name.trim() ? raw('') : raw('disabled') })}</footer></div>`;
  }
  override input(_: Desk, e: InputEvent): void { const t = e.target as HTMLInputElement; if (t.dataset.f !== 'name') return; this.name = t.value; if (this.bad) { this.bad = ''; this.draw(); } const b = this.box.querySelector<HTMLButtonElement>('[data-do=save]'); if (b) b.disabled = !this.name.trim(); }
  override key(_: Desk, e: KeyboardEvent): boolean {
    const t = e.target as HTMLElement; if (e.key === 'Enter' && t.dataset.f === 'name') { void this.save(); return true; }
    const step = ({ ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 } as Record<string, number>)[e.key]; if (!step || !t.matches('.swatches button')) return false;
    const L = [...t.parentElement!.querySelectorAll<HTMLElement>('button')], n = L[(L.indexOf(t) + step + L.length) % L.length]; this.colour = n.dataset.a!; n.focus(); this.draw(); return true;
  }
  private async save(): Promise<void> {
    const { d, b } = this, name = this.name.replace(/\s+/g, ' ').trim(), { colour } = this, bad = d.tasks.badName(name, b?.id); if (this.busy) return; if (bad) { this.bad = bad; this.draw(); d.focusKey('b-name'); return; }
    if (b && name === b.title && colour === b.colour) { this.close(); return; } this.busy = true; const was = d.work.area;
    const ok = await d.act(async () => {
      if (b) return d.tasks.editBoard(b.id, name, colour);
      const r = await d.tasks.newBoard(name, colour); open(d, r.id); return async () => { await r.undo(); if (d.work.area === r.id) open(d, was); };
    }, b ? 'Board saved' : `${name} added. New tasks go on this board`); this.busy = false; if (ok) { this.close(); }
  }
}

export const does: Record<string, Action> = { boards: menu, newboard: d => { new BoardWin(d).show('b-name'); } };
