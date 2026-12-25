/**
 * The text of a ticket. One view shows it while it is read and while it is written, so a click on it changes nothing but the cursor.
 * It holds the text exactly as it is in the note and hides the signs of markdown. What a key does to the text is decided in src/prose.
 */
import { cursorPageDown, cursorPageUp, history, historyKeymap, selectAll, selectPageDown, selectPageUp } from '@codemirror/commands';
import { Annotation, EditorSelection, EditorState, Prec, StateEffect, StateField, Transaction, type Range, type SelectionRange } from '@codemirror/state';
import { Decoration, EditorView, WidgetType, keymap, placeholder, type DecorationSet } from '@codemirror/view';
import { Menu } from 'obsidian';
import { after, clean, copy, enter, erase, leave, paste, places, plainList, read, remove, rowOf, settle, shift, step, timeline, toggle, trim, type, type Doc, type Edit, untick } from '../prose/edit.ts';
import { diff } from '../prose/merge.ts';
import { hidden, words, type Look, type Row } from '../prose/parse.ts';
import { add, block, child, enterItem, filled, itemAt, move, pasted, setKind, sort, suspect, tick } from '../prose/events.ts';
import { NAMES, weekday, type App, type Head, type Part, type Sort, type Style } from '../prose/timeline.ts';
import { defangAll } from '../lookup/ioc.ts';
import { fill, html, icon, raw, type Html } from './html.ts';
import { many } from '../util.ts';

/** us: this plugin worked out the change. note: the text was changed in the note. Anything else comes from the browser and is worked out again. */
const by = Annotation.define<'us' | 'note'>();
const kind = (c: string): number => !c.trim() ? 0 : /[\p{L}\p{N}_]/u.test(c) ? 1 : 2;

const model = StateField.define<Doc>({
  create: s => read(s.doc.toString()),
  update(d, tr) {
    if (!tr.docChanged && !tr.selection) return d; const line = tr.newDoc.lineAt(tr.newSelection.main.head), was = d.open < 0 ? -1 : tr.changes.mapPos(d.open);
    const open = !line.text.trim() && (line.from === was || (tr.docChanged && tr.annotation(by) !== 'note')) ? line.from : -1; return !tr.docChanged && open === d.open ? d : read(tr.newDoc.toString(), open);
  },
});
const LOOK: Record<Look, Decoration> = { b: Decoration.mark({ tagName: 'b' }), i: Decoration.mark({ tagName: 'em' }), s: Decoration.mark({ tagName: 's' }), mark: Decoration.mark({ tagName: 'mark' }), code: Decoration.mark({ tagName: 'code' }) }, LINK = Decoration.mark({ class: 'ln' }), TIME = Decoration.mark({ class: 'tl-tm' }), LABEL = Decoration.mark({ class: 'tl-lb' }), NAME = Decoration.mark({ class: 'tl-exe' }), COMMAND = Decoration.mark({ class: 'tl-cmd' }), GONE = Decoration.replace({}), HERE = Decoration.line({ class: 'here' });
const STYLES: [Style, string, string][] = [['events', 'Events', 'git-commit-vertical'], ['steps', 'Steps', 'list-checks'], ['chain', 'Process chain', 'git-fork']];
const ICON: Record<Sort, string> = { alert: 'warning', done: 'shield-check', run: 'code', web: 'globe-hemisphere-west', email: 'envelope-simple', file: 'file', user: 'user', host: 'monitor' };
const PROGRAM: Record<App, string> = { shell: 'code', browser: 'globe-hemisphere-west', office: 'file', mail: 'envelope-simple', system: 'gear-six' };
const picture = (n: string): string => `--ic:url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256">${icon(n).text.replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg>`)}");`;
/** The lines of a process tree, next to one process. The way to a suspicious one is red. */
function branches({ past, hangs }: NonNullable<Part['tree']>, depth: number): string {
  const bit = (bad: boolean, x: number, y: number, w: number, h: string): string => { const c = bad ? 'var(--crit)' : 'var(--rail)'; return `linear-gradient(${c},${c}) ${x}px ${y}px/${w}px ${h} no-repeat`; }, x = (depth - 1) * 20 + 9, L = hangs ? [bit(hangs === 'bad' || hangs === 'side', x, 0, 2, '22px'), bit(hangs === 'bad', x, 20, 11, '2px')] : []; L.push(...past.map(([l, bad]) => bit(bad, l * 20 + 9, 0, 2, '100%'))); return L.length ? `--tree:${L.join(',')};` : '';
}
/** How a row of a timeline is drawn. */
function inLine(r: Row, gone: boolean, folded: boolean): { cls: string; css: string; more: Record<string, string> } {
  const { tl } = r; if (!tl) return { cls: '', css: '', more: {} }; if (tl.head) return { cls: ' tl-h', css: '', more: {} }; const pic = tl.done ? 'check' : tl.style === 'chain' && tl.marked ? 'warning' : tl.kind ? ICON[tl.kind] : tl.app ? PROGRAM[tl.app] : tl.style === 'events' && tl.marked ? 'flag' : '';
  return { cls: ` tl-row tl-${tl.style}${tl.top ? ' tl-top' : ''}${tl.rail ? ` tl-rail-${tl.rail}` : ''}${tl.fact ? ' tl-fact' : ''}${tl.kind ? ` tl-k-${tl.kind}` : ''}${tl.done ? ' tl-done' : ''}${tl.marked ? tl.style === 'chain' ? ' tl-bad' : ' tl-key' : ''}${tl.app ? ' tl-app' : ''}${tl.long ? ' tl-long' : ''}${gone ? ' tl-gone' : ''}${folded ? ' tl-folded' : ''}${tl.day ? ' tl-dated' : ''}${tl.wait || tl.late ? ' tl-wait' : ''}${tl.late ? ' tl-late' : ''}`, css: `--tw:${tl.wide ? Math.round(tl.wide * 7 + 9) : 0}px;${pic ? picture(pic) : ''}${tl.tree ? branches(tl.tree, (r.under ?? r).depth) : ''}`, more: { ...(tl.n ? { 'data-n': String(tl.n) } : {}), ...(tl.wait || tl.late ? { 'data-w': tl.late ? 'Earlier than the one above' : `${tl.wait} later` } : {}) } };
}
/** Days and times are drawn around everything else, also around bold ones, or a click in a bold time would go to its end. */
const times = (d: Doc): DecorationSet => Decoration.set(d.rows.flatMap(({ tl: t }) => [...(t?.day ? [Decoration.mark({ class: 'tl-day', attributes: { 'data-day': weekday(d.text.slice(...t.day)) } }).range(...t.day)] : []), ...(t?.time ? [TIME.range(...t.time)] : [])]));
type Act = (what: 'add' | 'sort' | 'more' | 'fold' | 'jump', at: number, e: MouseEvent, n?: number) => void;
const fold = StateEffect.define<number[]>();
/** The bullets whose lower ones are folded away, by where their line starts. It is only about the screen: the text keeps everything. */
const folded = StateField.define<number[]>({
  create: () => [],
  update(was, tr) {
    let L = was; for (const e of tr.effects) if (e.is(fold)) L = e.value; if (!L.length || (L === was && !tr.docChanged && !tr.selection)) return L; if (tr.docChanged) L = L.map(p => tr.changes.mapPos(p, 1)); const d = tr.state.field(model), { head } = tr.state.selection.main, r = d.rows[rowOf(d, head)];
    const now = [...new Set(L)].filter(p => { const x = d.rows[rowOf(d, p)]; return x.from === p && !!x.tl?.under && !hiddenBy(d, [p]).has(r); }); return now.length === was.length && now.every((p, i) => p === was[i]) ? was : now; // the cursor went into it, or it has nothing below it any more
  },
});
/** The rows that are folded away. */
function hiddenBy(d: Doc, folds: number[]): Set<Row> { const out = new Set<Row>(); for (const p of folds) { const k = rowOf(d, p), x = d.rows[k]; for (let i = k + 1; d.rows[i]?.tl && !d.rows[i].tl!.head && (d.rows[i].kind !== 'li' || d.rows[i].depth > x.depth); i++) out.add(d.rows[i]); } return out; }
/** Behind the words of a bullet: what is worth a look, and the button that folds what is under it. */
class Tail extends WidgetType {
  readonly n: number; readonly bad: number; readonly shut: boolean; readonly hint: string[]; readonly act: Act;
  constructor(n: number, bad: number, shut: boolean, hint: string[], act: Act) { super(); this.n = n; this.bad = bad; this.shut = shut; this.hint = hint; this.act = act; }
  override eq(o: Tail): boolean { return o.n === this.n && o.bad === this.bad && o.shut === this.shut && o.hint.join() === this.hint.join(); }
  override toDOM(view: EditorView): HTMLElement {
    const e = view.dom.ownerDocument.createElement('span'), { n, bad, shut, hint } = this; e.className = 'tl-tail'; e.contentEditable = 'false';
    fill(e, html`${hint.length ? html`<span class="tl-hint" title="${`Worth a look: ${hint.join(', ').toLowerCase()}`}">${hint[0]}${hint.length > 1 ? ` +${hint.length - 1}` : ''}</span>` : ''}${n ? html`<button type="button" class="tl-fold" tabindex="-1" aria-expanded="${String(!shut)}" aria-label="${shut ? 'Show what is under it' : 'Fold what is under it'}">${icon(shut ? 'caret-right' : 'caret-down')}${shut ? `${n} more` : ''}${shut && bad ? html`<b>${bad} suspicious</b>` : ''}</button>` : ''}`);
    e.addEventListener('mousedown', x => { if ((x.target as Element).closest('button')) { x.preventDefault(); x.stopPropagation(); } }); e.addEventListener('click', x => { if ((x.target as Element).closest('button')) this.act('fold', view.posAtDOM(e), x); }); return e;
  }
  override ignoreEvent(e: Event): boolean { return !!(e.target as Element).closest?.('button'); }
}
/** The heading of a timeline, in the place of its hidden line. Its buttons are in the right-click menu too, for whoever uses the keys. */
class Title extends WidgetType {
  readonly h: Head; readonly act: Act;
  constructor(h: Head, act: Act) { super(); this.h = h; this.act = act; }
  override eq(o: Title): boolean { return JSON.stringify(o.h) === JSON.stringify(this.h); }
  override toDOM(view: EditorView): HTMLElement {
    const { h } = this, e = view.dom.ownerDocument.createElement('span'), b = (what: string, i: string, label: string): Html => html`<button type="button" class="ib" tabindex="-1" data-tl="${what}" aria-label="${label}">${icon(i)}</button>`; e.className = 'tl-title'; e.contentEditable = 'false';
    const more = h.style === 'steps' ? `${h.done} of ${h.count} done` : h.style === 'chain' ? `${many(h.count, 'process', 'processes')}${h.marked ? `, ${h.marked} suspicious` : ''}` : `${many(h.count, 'event')}${h.over ? ` over ${h.over}` : ''}${h.marked ? `, ${h.marked} key` : ''}`;
    fill(e, html`<span class="tl-hl"><b>${h.style === 'steps' ? 'Steps' : h.style === 'chain' ? 'Process chain' : 'Timeline'}</b><span class="tl-more">${more}</span>${h.style === 'steps' ? html`<span class="tl-bar" aria-hidden="true"><i style="width:${h.count ? Math.round(h.done / h.count * 100) : 0}%"></i></span>` : ''}${h.mixed ? raw('<button type="button" class="lk" tabindex="-1" data-tl="sort">Sort by time</button>') : ''}<span class="sp"></span>${b('add', 'plus', h.style === 'steps' ? 'Add a step' : h.style === 'chain' ? 'Add a process' : 'Add an event')}${b('more', 'dots-three-vertical', 'More')}</span>${h.strip.length ? html`<span class="tl-strip"><span>${h.ends[0]}</span><span class="tl-track">${h.strip.map(x => html`<button type="button" tabindex="-1" data-tl="jump" data-n="${x.n}" class="${x.kind ? `tl-k-${x.kind}` : ''} ${x.key ? 'key' : ''}" style="left:${x.at * 100}%" aria-label="Go to event ${x.n + 1}"></button>`)}</span><span>${h.ends[1]}</span></span>` : ''}`);
    e.addEventListener('mousedown', x => { x.preventDefault(); x.stopPropagation(); }); e.addEventListener('click', x => { const t = (x.target as Element).closest<HTMLElement>('[data-tl]'); if (t) this.act(t.dataset.tl as 'add', view.posAtDOM(e), x, Number(t.dataset.n ?? 0)); }); return e;
  }
  override ignoreEvent(): boolean { return true; }
}
function paint(d: Doc, act: Act, folds: number[]): DecorationSet {
  const gone = hiddenBy(d, folds);
  const out: Range<Decoration>[] = [];
  d.rows.forEach((r, i) => {
    const { cls, css, more } = inLine(r, gone.has(r), folds.includes(r.from)), t = r.tl; if (t?.under || t?.hint?.length) out.push(Decoration.widget({ widget: new Tail(t.under ?? 0, t.bad ?? 0, folds.includes(r.from), t.hint ?? [], act), side: 2 }).range(r.to)); if (t?.name) out.push(NAME.range(...t.name)); if (t?.label) out.push(LABEL.range(...t.label)); if (t?.code) out.push(COMMAND.range(...t.code));
    out.push(Decoration.line({ attributes: { class: `r-${r.kind}${r.edge}${r.under ? ' under' : ''}${words(d.text, r) ? '' : ' bare'}${(r.under ?? r).mark.length > 2 ? ' wide' : ''}${cls}`, ...more, style: `--d:${(r.under ?? r).depth};${css}`, 'data-m': r.mark } }).range(i ? r.from : 0));
    if (r.kind !== 'gap') { for (const p of r.pairs) out.push(LOOK[p.look].range(p.from, p.to)); for (const p of r.pieces) if (p.link && p.seen) out.push(LINK.range(...p.seen)); }
  });
  for (const [a, b] of hidden(d.rows, d.text.length)) { const h = d.rows.find(r => r.from === a && r.to === b && r.tl?.head); out.push((h ? Decoration.replace({ widget: new Title(h.tl!.head!, act) }) : GONE).range(a, b)); } return Decoration.set(out, true);
}

/** A cursor at head, drawn on the side of the letter it belongs to: behind the last letter of a code word it stands inside the box. assoc: the side to use where nothing is hidden, such as the end of a line on the screen. */
function caret(d: Doc, head: number, goal?: number, assoc = 0): SelectionRange {
  const H = hidden(d.rows, d.text.length), side = head > d.rows[rowOf(d, head)].at && H.some(([a]) => a === head) ? -1 : H.some(([, b]) => b === head) ? 1 : assoc; return EditorSelection.cursor(head, side, undefined, goal);
}
const one = (r: SelectionRange): EditorSelection => EditorSelection.create([r]);
/** Every move of the cursor ends where a cursor can be, and every change the browser makes by itself follows the same rules as a key. */
const tidy = EditorState.transactionFilter.of(tr => {
  if (tr.annotation(by) || tr.isUserEvent('input.type.compose') || !(tr.docChanged || tr.selection)) return tr; const d = tr.startState.field(model), was = tr.startState.selection.main;
  if (tr.docChanged) {
    const L: [number, number, string][] = []; tr.changes.iterChanges((a, b, _x, _y, t) => { L.push([a, b, t.toString()]); }); if (L.length !== 1) return tr; const [a, b, t] = L[0], e = clean(d, !t ? remove(d, a, b) : (t.includes('\n') ? paste : type)(d, a, b, t));
    return { changes: e.changes, selection: one(caret(after(d, e), e.head)), annotations: by.of('us'), userEvent: tr.annotation(Transaction.userEvent), scrollIntoView: true };
  }
  const s = tr.newSelection.main, mouse = tr.isUserEvent('select.pointer'); let { head } = s; const k = rowOf(d, head); if (mouse && s.anchor < head && head === d.rows[k].from && k > rowOf(d, s.anchor)) { let i = k - 1; while (i && d.rows[i].kind === 'gap') i--; head = d.rows[i].to; } // three clicks take the row, not the line break behind it
  head = settle(d, head, Math.sign(head - was.head), mouse); const anchor = s.empty ? head : settle(d, s.anchor), T = was.empty && head !== was.head ? tr.startState.changes(trim(d, was.head)) : null;
  if (T && !T.empty) return { changes: T, selection: { anchor: T.mapPos(anchor), head: T.mapPos(head) }, annotations: [by.of('us'), Transaction.addToHistory.of(false)], scrollIntoView: tr.scrollIntoView };
  return [tr, { selection: one(s.empty ? caret(d, head, s.goalColumn, s.assoc) : EditorSelection.range(anchor, head, s.goalColumn)) }];
});

export interface Options {
  /** The name focusKey() finds it by. */
  key: string; label: string; hint: string; root: Document;
  /** How much of the bottom is covered by something else. The cursor stays above it. */
  foot: number;
  /** Something was written. */
  wrote(text: string): void;
  /** The focus went somewhere else. */
  left(): void;
  say(message: string): void;
  /** Times of the ticket that are already known, to start a timeline with. */
  times?(): [at: number, text: string][];
}
/** What was copied last, here or in another ticket. Pasted here again it keeps its bold words and highlights. */
let last = { text: '', md: '' };

export class Prose {
  readonly view: EditorView; private readonly o: Options; private readonly eye: ResizeObserver;
  /** Switched on while nothing was selected: the next word starts with it. */
  private arm: Look | null = null;
  /** Nothing was done here since the focus came, so Tab moves on instead of moving a bullet. */
  private fresh = true; private away = false;
  constructor(parent: HTMLElement, text: string, o: Options) {
    this.o = o; const doc = whole(text), key = (key: string, run: () => boolean, more?: () => boolean) => ({ key, run, shift: more, preventDefault: true }), mac = (mac: string, run: () => boolean) => ({ mac, run, preventDefault: true });
    this.view = new EditorView({
      parent, root: o.root,
      state: EditorState.create({ doc, selection: one(caret(read(doc), settle(read(doc), doc.length))), extensions: [
        model, folded, tidy, EditorView.decorations.compute([model, folded], s => paint(s.field(model), this.act, s.field(folded))), EditorView.decorations.compute([model, 'selection'], s => { const d = s.field(model), i = rowOf(d, s.selection.main.head); return Decoration.set(HERE.range(i ? d.rows[i].from : 0)); }), Prec.low(EditorView.decorations.compute([model], s => times(s.field(model)))), EditorView.lineWrapping, history(), placeholder(o.hint), EditorView.scrollHandler.of((_, r) => this.reveal(r)),
        EditorView.contentAttributes.of({ 'aria-label': o.label, 'data-k': o.key }),
        EditorView.updateListener.of(u => { if (u.selectionSet || u.docChanged) this.arm = null; if (u.docChanged && u.transactions.some(t => t.docChanged && t.annotation(by) !== 'note')) o.wrote(this.text); }),
        EditorView.inputHandler.of((_, from, to, t) => { const { main } = this.view.state.selection; if (this.view.composing) return false; const [a, b] = from === to && main.empty ? [main.head, main.head] : [from, to]; return this.put(t.includes('\n') ? paste(this.doc, a, b, t) : t ? type(this.doc, a, b, t, this.arm ?? undefined) : remove(this.doc, a, b), 'input.type'); }),
        EditorView.domEventHandlers({
          beforeinput: e => {
            if (e.isComposing || this.view.composing) return false; const { from, to } = this.view.state.selection.main, [r] = e.getTargetRanges(), other = !!r && from === to && !(r.startContainer === r.endContainer && r.startOffset === r.endOffset); // a correction replaces words that are not selected
            if (e.inputType === 'insertText' && e.data && !other) { e.preventDefault(); return this.put(type(this.doc, from, to, e.data, this.arm ?? undefined), 'input.type'); }
            if (e.inputType === 'insertParagraph' || e.inputType === 'insertLineBreak') { e.preventDefault(); return this.enter(); } return false;
          },
          mousedown: e => { this.fresh = false; const r = e.button ? null : this.knob(e); if (!r) return false; e.preventDefault(); this.press(r, e); return true; }, focus: () => { if (!this.away) this.fresh = !this.view.dom.matches(':active'); this.away = false; }, blur: () => { this.away = this.on; if (!this.away) this.leave(); o.left(); }, // away: another app is in front, and the cursor is still here
          copy: e => this.copy(e), cut: e => { if (!this.copy(e)) return false; const { from, to } = this.view.state.selection.main; return from === to || this.put(remove(this.doc, from, to), 'delete.cut'); },
          paste: e => { e.preventDefault(); return this.paste(e.clipboardData?.getData('text/plain') ?? '', e.clipboardData?.getData('text/markdown')); },
          dragstart: e => { e.preventDefault(); return true; }, contextmenu: e => this.menu(e),
          drop: e => { e.preventDefault(); const t = e.dataTransfer?.getData('text/plain'), at = this.view.posAtCoords(e, false); if (t) { this.put({ changes: this.view.state.changes(), head: settle(this.doc, at, 0, true) }, 'select'); this.view.focus(); this.paste(t); } return true; },
        }),
        Prec.high(keymap.of([
          key('ArrowLeft', () => this.go(-1), () => this.go(-1, true)), key('ArrowRight', () => this.go(1), () => this.go(1, true)), key('ArrowUp', () => this.line(-1), () => this.line(-1, true)), key('ArrowDown', () => this.line(1), () => this.line(1, true)),
          { ...key('Mod-ArrowLeft', () => this.go(-1, false, true), () => this.go(-1, true, true)), mac: 'Alt-ArrowLeft' }, { ...key('Mod-ArrowRight', () => this.go(1, false, true), () => this.go(1, true, true)), mac: 'Alt-ArrowRight' },
          { ...key('Home', () => this.edge(-1), () => this.edge(-1, true)) }, { ...key('End', () => this.edge(1), () => this.edge(1, true)) }, { mac: 'Cmd-ArrowLeft', run: () => this.edge(-1), shift: () => this.edge(-1, true), preventDefault: true }, { mac: 'Cmd-ArrowRight', run: () => this.edge(1), shift: () => this.edge(1, true), preventDefault: true },
          { ...key('Mod-Home', () => this.end(-1), () => this.end(-1, true)), mac: 'Cmd-ArrowUp' }, { ...key('Mod-End', () => this.end(1), () => this.end(1, true)), mac: 'Cmd-ArrowDown' },
          { key: 'PageUp', run: cursorPageUp, shift: selectPageUp }, { key: 'PageDown', run: cursorPageDown, shift: selectPageDown }, { key: 'Mod-a', run: selectAll, preventDefault: true },
          mac('Ctrl-b', () => this.go(-1)), mac('Ctrl-f', () => this.go(1)), mac('Ctrl-p', () => this.line(-1)), mac('Ctrl-n', () => this.line(1)), mac('Ctrl-a', () => this.edge(-1)), mac('Ctrl-e', () => this.edge(1)), mac('Ctrl-h', () => this.del(-1)), mac('Ctrl-d', () => this.del(1)), mac('Ctrl-k', () => this.del(1, 'row')),
          key('Backspace', () => this.del(-1), () => this.del(-1)), key('Delete', () => this.del(1), () => this.del(1)), { key: 'Mod-Backspace', mac: 'Alt-Backspace', run: () => this.del(-1, 'word'), preventDefault: true }, { key: 'Mod-Delete', mac: 'Alt-Delete', run: () => this.del(1, 'word'), preventDefault: true }, mac('Cmd-Backspace', () => this.del(-1, 'row')), mac('Cmd-Delete', () => this.del(1, 'row')),
          key('Enter', () => this.enter(), () => this.enter()), key('Alt-ArrowUp', () => this.put(move(this.doc, this.at.head, -1), 'move.line')), key('Alt-ArrowDown', () => this.put(move(this.doc, this.at.head, 1), 'move.line')), { key: 'Tab', run: () => this.tab(1), shift: () => this.tab(-1) }, key('Mod-b', () => this.look('b')), key('Mod-i', () => this.look('i')), key('Mod-Enter', () => this.put(tick(this.doc, this.at.head) ?? suspect(this.doc, this.at.head), 'input')), ...historyKeymap,
        ])),
      ] }),
    });
    // The editor keeps the line heights of its first look, when the text is not on the screen yet. A click would land one line too low then, so it looks again whenever the size changes.
    const { view } = this; this.eye = new ((o.root.defaultView ?? window)).ResizeObserver(() => { const inner = (view as unknown as { viewState?: { mustMeasureContent?: unknown } }).viewState; if (inner) inner.mustMeasureContent = true; view.requestMeasure(); }); this.eye.observe(view.contentDOM);
  }
  private get doc(): Doc { return this.view.state.field(model); }
  private get folds(): number[] { return this.view.state.field(folded); }
  private get at(): SelectionRange { return this.view.state.selection.main; }
  get text(): string { return this.view.state.doc.toString(); }
  /** The cursor is in it. */
  get on(): boolean { const { dom, contentDOM } = this.view; return dom.ownerDocument.activeElement === contentDOM; }

  private put(e: Edit | null, event: string): boolean {
    this.fresh = false; if (e) e = clean(this.doc, e); if (e) this.view.dispatch({ changes: e.changes, selection: one(e.anchor == null || e.anchor === e.head ? caret(after(this.doc, e), e.head) : EditorSelection.range(e.anchor, e.head)), annotations: by.of('us'), userEvent: event, scrollIntoView: true }); return true;
  }
  /** Through the filter above, so spaces left at the end of a bold word go behind it. */
  private to(head: number, grow = false, goal?: number, assoc?: number): boolean { this.fresh = false; this.view.dispatch({ selection: one(grow ? EditorSelection.range(this.at.anchor, head, goal) : EditorSelection.cursor(head, assoc, undefined, goal)), userEvent: 'select', scrollIntoView: true }); return true; }

  /* ── moving ── */
  private go(dir: 1 | -1, grow = false, word = false): boolean { const { head, from, to, empty } = this.at; if (!grow && !empty) { const end = dir < 0 ? from : to; return this.to(word ? step(this.doc, end, dir, kind) : end); } return this.to(step(this.doc, head, dir, word ? kind : undefined, grow), grow); }
  private line(dir: 1 | -1, grow = false): boolean {
    const { doc, view, at } = this; let r = grow || at.empty ? at : EditorSelection.cursor(dir < 0 ? at.from : at.to); const from = r.head;
    for (let i = 0; i < 4; i++) { r = view.moveVertically(r, dir > 0); if (doc.rows[rowOf(doc, r.head)].kind !== 'gap') break; } // an empty line is only a gap here, so the cursor passes it
    const to = settle(doc, r.head, dir); if (dir > 0 && to === from && !grow && doc.rows[doc.rows.length - 1].kind === 'code') return this.put(leave(doc), 'input'); return this.to(to, grow, r.goalColumn, r.assoc);
  }
  private edge(dir: 1 | -1, grow = false): boolean { const { doc, view, at } = this, r = doc.rows[rowOf(doc, at.head)], to = view.moveToLineBoundary(at, dir > 0); return this.to(settle(doc, Math.max(places(doc.text, r)[0].at, Math.min(r.to, to.head))), grow, undefined, to.assoc); }
  private end(dir: 1 | -1, grow = false): boolean { return this.to(settle(this.doc, dir < 0 ? 0 : this.doc.text.length, dir < 0 ? 1 : -1), grow); }

  /* ── writing ── */
  private del(dir: 1 | -1, what: 'letter' | 'word' | 'row' = 'letter'): boolean {
    const { doc } = this, { from, to, head } = this.at; if (from !== to) return this.put(remove(doc, from, to), 'delete.selection');
    if (what === 'row') { const r = doc.rows[rowOf(doc, head)], end = dir < 0 ? places(doc.text, r)[0].at : r.to; if (end !== head) return this.put(remove(doc, Math.min(head, end), Math.max(head, end), false, true), 'delete.line'); }
    const e = what === 'letter' ? untick(doc, head, dir) : null; if (e) return this.put(e, 'input.format');
    return this.put(erase(doc, head, dir, what === 'word' ? kind : undefined), dir < 0 ? 'delete.backward' : 'delete.forward');
  }
  private enter(): boolean {
    const { doc } = this, { from, to } = this.at; if (from === to) return this.put(enterItem(doc, from, this.folds.includes(doc.rows[rowOf(doc, from)].from)) ?? enter(doc, from), 'input'); const a = remove(doc, from, to), b = enter(after(doc, a), a.head); return this.put({ changes: a.changes.compose(b.changes), head: b.head }, 'input');
  }
  private tab(dir: 1 | -1): boolean { const { doc } = this, { anchor, head } = this.at, r = doc.rows[rowOf(doc, head)]; if (this.fresh || (r.kind !== 'li' && !r.under)) return false; const e = shift(doc, Math.min(anchor, head), Math.max(anchor, head), dir, head); return this.put(e && { ...e, anchor: e.changes.mapPos(anchor, 1) }, 'input.indent'); }
  look(k: Look): boolean {
    const { from, to, empty } = this.at, e = toggle(this.doc, from, to, k, kind); if (e) return this.put(e, 'input.format'); if (empty) this.arm = this.arm === k ? null : k; return true;
  }
  private copy(e: ClipboardEvent): boolean {
    const { from, to } = this.at, c = e.clipboardData; if (!c) return false; e.preventDefault(); if (from === to) return true; const x = copy(this.doc, from, to); last = x; c.setData('text/plain', x.text); c.setData('text/html', x.html); c.setData('text/markdown', x.md); return true;
  }
  private paste(text: string, md = ''): boolean {
    const t = text.replace(/\r\n?/g, '\n'), own = md || (t && t === last.text ? last.md : t), { from, to } = this.at; if (!own.trim()) { if (!t) this.o.say('There is no text to paste'); return true; } const r = this.doc.rows[rowOf(this.doc, from)], code = r.kind === 'code' || r.pairs.some(p => p.look === 'code' && p.from <= from && to <= p.to); // in code the signs of bold or highlight would be part of the command
    const b = md || code ? null : block(this.doc, from); return this.put(paste(this.doc, from, to, code ? t : b ? pasted(b.head.style, own) : own), 'input.paste');
  }

  /* ── timelines ── */
  private readonly act: Act = (what, at, e, n = 0) => {
    if (what === 'fold') { const r = this.doc.rows[rowOf(this.doc, at)]; this.shut(this.folds.includes(r.from) ? this.folds.filter(p => p !== r.from) : [...this.folds, r.from]); return; }
    if (what === 'jump') { const r = this.doc.rows.slice(rowOf(this.doc, at)).filter(x => x.tl?.top)[n]; this.view.focus(); this.put({ changes: this.view.state.changes(), head: r.to }, 'select'); return; }
    const h = this.doc.rows[rowOf(this.doc, at)], in1 = this.doc.rows[this.doc.rows.indexOf(h) + 1].at; if (what === 'add') { this.view.focus(); this.put(add(this.doc, in1), 'input'); } else if (what === 'sort') this.put(sort(this.doc, in1) ?? this.no('These times cannot be put in order, because their days or time zones are different'), 'input'); else { const m = new Menu(); this.lineMenu(m, in1, true); m.showAtMouseEvent(e); }
  };
  /** Folds bullets. A cursor that would disappear goes to the end of the bullet it is under. */
  private shut(folds: number[]): void { const { doc } = this, r = doc.rows[rowOf(doc, this.at.head)], p = folds.find(p => hiddenBy(doc, [p]).has(r)); this.view.dispatch({ effects: fold.of(folds), ...(p == null ? {} : { selection: one(caret(doc, doc.rows[rowOf(doc, p)].to)) }) }); }
  private no(message: string): null { this.o.say(message); return null; }
  /** The dot, number or sign in front of an event, step or process, when the mouse is on it. */
  private knob(e: MouseEvent): Row | null {
    const l = (e.target as Element).closest?.<HTMLElement>('.cm-line.tl-row.r-li:not(.tl-fact)'); if (!l || !(l.matches('.tl-top') || l.matches('.tl-chain')) || e.clientX - l.getBoundingClientRect().left > (l.matches('.tl-chain') ? 32 : 25)) return null; return itemAt(this.doc, this.view.posAtDOM(l));
  }
  private press(r: Row, e: MouseEvent): void {
    if (r.tl!.style === 'steps') { this.put(tick(this.doc, r.at), 'input'); return; } if (r.tl!.style === 'chain') { this.put(suspect(this.doc, r.at), 'input'); return; } const m = new Menu(); this.kinds(m, r); m.showAtMouseEvent(e);
  }
  private kinds(m: Menu, r: Row): void {
    const L = ['siren', 'terminal', 'globe', 'mail', 'file', 'user', 'monitor', 'shield-check']; NAMES.forEach(([k, name], i) => { m.addItem(x => x.setTitle(name).setIcon(L[i]).setChecked(r.tl!.kind === k).onClick(() => this.put(setKind(this.doc, r.at, k), 'input'))); }); if (r.tl!.kind) m.addItem(x => x.setTitle('No kind').setIcon('minus').onClick(() => this.put(setKind(this.doc, r.at, null), 'input'))); m.addSeparator(); m.addItem(x => x.setTitle('Key event').setIcon('flag').setChecked(!!r.tl!.marked).onClick(() => this.put(suspect(this.doc, r.at), 'input')));
  }
  /** What the menu offers for the timeline at a place, or to start one there. whole: it is about all of it, not about one bullet. */
  private lineMenu(m: Menu, at: number, whole = false): boolean {
    const { doc } = this, b = block(doc, at), r = itemAt(doc, at), row = doc.rows[rowOf(doc, at)], can = STYLES.filter(([s]) => timeline(doc, at, s)); if (!can.length) return false; const item = (t: string, i: string, go: () => Edit | null): void => { m.addItem(x => x.setTitle(t).setIcon(i).onClick(() => { this.view.focus(); this.put(go(), 'input'); })); };
    const under = (t: string, i: string, more: (sub: Menu) => void): void => { m.addItem(x => { x.setTitle(t).setIcon(i); more((x as unknown as { setSubmenu(): Menu }).setSubmenu()); }); };
    if (b && r && !whole) { if (r.tl!.n) item(r.tl!.done ? 'Open this step again' : 'Tick this step off', 'check', () => tick(this.doc, at)); if (b.head.style === 'chain') item(r.tl!.marked ? 'Not suspicious' : 'Mark as suspicious', 'alert-triangle', () => suspect(this.doc, at)); if (b.head.style === 'chain') item('Add a process under it', 'corner-down-right', () => child(this.doc, at)); if (b.head.style === 'events') { under('Kind of event', 'tag', s => this.kinds(s, r)); item('Add a detail', 'corner-down-right', () => child(this.doc, at)); } if (move(doc, at, -1)) item('Move up', 'arrow-up', () => move(this.doc, at, -1)); if (move(doc, at, 1)) item('Move down', 'arrow-down', () => move(this.doc, at, 1)); }
    const tall = b?.rows.filter(x => x.tl!.under).map(x => x.from) ?? []; if (whole && tall.length) { const all = tall.every(p => this.folds.includes(p)); m.addItem(x => x.setTitle(all ? 'Unfold all' : 'Fold all').setIcon(all ? 'chevrons-up-down' : 'chevrons-down-up').onClick(() => this.shut(all ? this.folds.filter(p => !tall.includes(p)) : [...new Set([...this.folds, ...tall])]))); }
    if (b?.head.style === 'events') { item('Add an event with the time now', 'clock', () => add(this.doc, at, Date.now())); if (b.head.head!.mixed) item('Sort by time', 'arrow-down-narrow-wide', () => sort(this.doc, at) ?? this.no('These times cannot be put in order, because their days or time zones are different')); }
    if (b) m.addItem(x => x.setTitle('Copy with safe links').setIcon('clipboard-copy').onClick(() => void this.copyAll(at)));
    const known = b || row.kind === 'li' || row.under ? [] : this.o.times?.() ?? [];
    under(b ? 'Show as' : row.kind === 'li' || row.under ? 'Make timeline' : 'Insert timeline', 'git-commit-vertical', s => { for (const [k, title, i] of can) s.addItem(x => x.setTitle(title).setIcon(i).setChecked(b?.head.style === k).onClick(() => { this.view.focus(); this.put(timeline(this.doc, at, k), 'input'); })); if (known.length) s.addItem(x => x.setTitle("Events from this ticket's times").setIcon('calendar-clock').onClick(() => { this.view.focus(); this.put(filled(this.doc, at, known), 'input'); })); });
    if (b) item('Back to a plain list', 'list', () => plainList(this.doc, at)); return true;
  }
  /** All of it, for Teams or a ticket. Links and addresses in it cannot be clicked any more. */
  private async copyAll(at: number): Promise<void> {
    const b = block(this.doc, at); if (!b) return; const { text, html: h } = copy(this.doc, b.rows[0].at, b.rows[b.rows.length - 1].to), win = this.view.dom.ownerDocument.defaultView!;
    try { await win.navigator.clipboard.write([new win.ClipboardItem({ 'text/plain': new win.Blob([defangAll(text)], { type: 'text/plain' }), 'text/html': new win.Blob([defangAll(h)], { type: 'text/html' }) })]); this.o.say('Timeline copied'); } catch { this.o.say('Copying was blocked. Click in the text and try again'); }
  }
  /** The button above the text: starts a timeline where the cursor is. */
  start(el: HTMLElement): void { const m = new Menu(), at = this.at.head, r = el.getBoundingClientRect(); if (!this.lineMenu(m, at, !!block(this.doc, at))) { this.o.say('A timeline cannot start inside a code block, a quote or a table'); return; } m.showAtPosition({ x: r.left, y: r.bottom + 4 }, el.ownerDocument); }
  private menu(e: MouseEvent): boolean {
    e.preventDefault(); const m = new Menu(), add = (t: string, icon: string, go: () => unknown): void => { m.addItem(i => i.setTitle(t).setIcon(icon).onClick(() => { this.view.focus(); go(); })); }, { ownerDocument: doc } = this.view.dom, p = this.view.posAtCoords({ x: e.clientX, y: e.clientY }), { from, to } = this.at;
    if (p != null && (p < from || p > to)) this.view.dispatch({ selection: one(caret(this.doc, p)) }); // the menu is about what was clicked, unless that is selected
    add('Bold', 'bold', () => this.look('b')); add('Italic', 'italic', () => this.look('i')); add('Highlight', 'highlighter', () => this.look('mark')); add('Code', 'code', () => this.look('code')); m.addSeparator();
    if (this.lineMenu(m, this.at.head)) m.addSeparator();
    add('Cut', 'scissors', () => doc.execCommand('cut')); add('Copy', 'copy', () => doc.execCommand('copy')); add('Paste', 'clipboard-paste', async () => { try { this.paste(await doc.defaultView!.navigator.clipboard.readText()); } catch { this.o.say('Pasting was blocked. Press Cmd V instead'); } });
    m.showAtMouseEvent(e); return true;
  }

  /** Keeps the cursor in sight. The editor can do this too, but the one in Obsidian 1.15 forgets what is covered when the cursor is in the last line. */
  private reveal(r: SelectionRange): boolean {
    const { view, o } = this, box = view.dom.closest<HTMLElement>('[data-s]'); if (!box) return false;
    view.requestMeasure({ key: 'reveal', read: () => { const c = view.coordsAtPos(Math.min(r.head, view.state.doc.length), r.assoc < 0 ? -1 : 1), b = box.getBoundingClientRect(); if (!c) return 0; const up = c.top - b.top - 12; return up < 0 ? up : Math.max(0, c.bottom - b.bottom + 12 + o.foot); }, write: by => { if (by) box.scrollTop += by; } }); return true;
  }

  /* ── from outside ── */
  /** The text was changed in the note. The cursor stays where it is, and Undo does not take that change back. */
  set(text: string): void {
    const now = whole(text), { state } = this.view; if (now === this.text) return; const c = state.changes(diff(this.text, now)), d = read(now), { anchor, head } = this.at, to = (p: number): number => settle(d, c.mapPos(p, 1));
    this.view.dispatch({ changes: c, selection: one(anchor === head ? caret(d, to(head)) : EditorSelection.range(to(anchor), to(head))), annotations: [by.of('note'), Transaction.addToHistory.of(false)] });
  }
  focus(): void { this.view.focus(); this.fresh = true; }
  blur(): void { this.view.contentDOM.blur(); }
  private leave(): void {
    const { at, doc, view } = this, T = at.empty ? trim(doc, at.head) : [], c = view.state.changes(T); this.arm = null;
    view.dispatch({ changes: c, selection: { anchor: settle(read(c.apply(view.state.doc).toString()), c.mapPos(at.head)) }, annotations: [by.of('us'), Transaction.addToHistory.of(false)] }); // an empty line nobody wrote in is only a gap again
  }
  destroy(): void { this.eye.disconnect(); this.view.destroy(); }
}
/** The last bullet of a note can be empty. Its space is gone when it is read, and without it it would be a dash. */
const whole = (t: string): string => t.replace(/\r\n?/g, '\n').replace(/(^|\n)([ \t]*(?:[-*+]|\d+[.)]))$/, '$1$2 ');
