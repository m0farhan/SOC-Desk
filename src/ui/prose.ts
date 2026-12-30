/**
 * The text of a ticket. One view shows it while it is read and while it is written, so a click on it changes nothing but the cursor.
 * It holds the text exactly as it is in the note and hides the signs of markdown. What a key does to the text is decided in src/prose.
 */
import { cursorPageDown, cursorPageUp, history, historyKeymap, selectAll, selectPageDown, selectPageUp } from '@codemirror/commands';
import { Annotation, EditorSelection, EditorState, MapMode, Prec, StateEffect, StateField, Transaction, type Range, type SelectionRange } from '@codemirror/state';
import { Decoration, EditorView, keymap, placeholder, type DecorationSet } from '@codemirror/view';
import { Menu } from 'obsidian';
import { after, clean, copy, enter, erase, leave, paste, places, read, remove, rowOf, settle, shift, step, toggle, trim, type, type Doc, type Edit, untick } from '../prose/edit.ts';
import { refold } from '../prose/find.ts';
import { parts } from '../prose/merge.ts';
import { hidden, words, type Look } from '../prose/parse.ts';
import { block, enterItem, move, pasted, suspect, tick } from '../prose/events.ts';
import type { Style } from '../prose/timeline.ts';
import { wordAt } from '../lookup/ioc.ts';
import { drag } from './drag.ts';
import { CHANGED, act, belowAt, found, lineMenu, safeMenu, type Host, type Words } from './lines.ts';
import { Title, around, dimmed, fit, hiddenBy, lineOf, look, looked, rowsOf, type Act, type Paint } from './timeline.ts';

/** us: this plugin worked out the change. note: the text was changed in the note. Anything else comes from the browser and is worked out again. */
const by = Annotation.define<'us' | 'note'>();
const kind = (c: string): number => !c.trim() ? 0 : /[\p{L}\p{N}_]/u.test(c) ? 1 : 2;

const model = StateField.define<Doc>({
  create: s => read(s.doc.toString()),
  update(d, tr) {
    if (!tr.docChanged && !tr.selection) return d; const line = tr.newDoc.lineAt(tr.newSelection.main.head), was = d.open < 0 ? -1 : tr.changes.mapPos(d.open, 1);
    const open = !line.text.trim() && (line.from === was || (tr.docChanged && tr.annotation(by) !== 'note')) ? line.from : -1; return !tr.docChanged && open === d.open ? d : read(tr.newDoc.toString(), open);
  },
});
const LOOK: Record<Look, Decoration> = { b: Decoration.mark({ tagName: 'b' }), i: Decoration.mark({ tagName: 'em' }), s: Decoration.mark({ tagName: 's' }), mark: Decoration.mark({ tagName: 'mark' }), code: Decoration.mark({ tagName: 'code' }) }, LINK = Decoration.mark({ class: 'ln' }), GONE = Decoration.replace({}), HERE = Decoration.line({ class: 'here' });
const fold = StateEffect.define<number[]>();
/** The bullets whose lower ones are folded away, by where their line starts. It is only about the screen: the text keeps everything. */
const folded = StateField.define<number[]>({
  create: () => [],
  update(was, tr) {
    let L = was; for (const e of tr.effects) if (e.is(fold)) L = e.value; if (!L.length || (L === was && !tr.docChanged && !tr.selection)) return L; if (tr.docChanged && L === was) L = refold(tr.startState.doc.toString(), tr.newDoc.toString(), L, p => tr.changes.mapPos(p, 1), p => tr.changes.mapPos(p, 1, MapMode.TrackAfter) === null, p => !tr.changes.touchesRange(p)); const d = tr.state.field(model), { head } = tr.state.selection.main, r = d.rows[rowOf(d, head)];
    const now = [...new Set(L)].filter(p => { const x = d.rows[rowOf(d, p)]; return x.from === p && !!x.tl?.under && !hiddenBy(d, [p]).has(r); }); return now.length === was.length && now.every((p, i) => p === was[i]) ? was : now; // the cursor went into it, or it has nothing below it any more
  },
});
/** Counts how often the rest of the note changed: an empty timeline shows what it can be filled with. */
const anew = StateEffect.define<null>(), turns = StateField.define<number>({ create: () => 0, update: (n, tr) => tr.effects.some(e => e.is(anew)) ? n + 1 : n });
function paint(d: Doc, p: Paint): DecorationSet {
  const gone = hiddenBy(d, p.folds), off = dimmed(d, p.lit), out: Range<Decoration>[] = rowsOf(d, p);
  d.rows.forEach((r, i) => {
    const t = r.tl && !r.tl.head ? lineOf(r, d, gone.has(r), p.folds.includes(r.from), off.has(r)) : null, bare = words(d.text, r) ? '' : ' bare';
    out.push(Decoration.line({ attributes: t ? { class: `${t.cls}${r.kind === 'code' ? ` r-code${r.edge}` : ''}${bare}`, style: t.css } : { class: `r-${r.kind}${r.edge}${r.under ? ' under' : ''}${bare}${(r.under ?? r).mark.length > 2 ? ' wide' : ''}${r.tl ? ' tl-h' : ''}`, style: `--d:${Math.min(4, (r.under ?? r).depth)};`, 'data-m': r.mark } }).range(i ? r.from : 0));
    if (r.kind !== 'gap') { for (const p of r.pairs) out.push(LOOK[p.look].range(p.from, p.to)); for (const p of r.pieces) if (p.link && p.seen) out.push(LINK.range(...p.seen)); }
  });
  for (const [a, b] of hidden(d.rows, d.text.length)) { const h = d.rows.find(r => r.from === a && r.to === b && r.tl?.head); out.push((h ? Decoration.replace({ widget: new Title(h.tl!.head!, p.act, p.lit, p.still) }) : GONE).range(a, b)); } return Decoration.set(out, true);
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
  /** The whole note, to find in it what a timeline can start with. */
  note?(): string;
}
/** What was copied last, here or in another ticket. Pasted here again it keeps its bold words and highlights. */
let last = { text: '', md: '' };

export class Prose {
  readonly view: EditorView; private readonly o: Options; private readonly eye: ResizeObserver;
  /** Switched on while nothing was selected: the next word starts with it. */
  private arm: Look | null = null;
  /** Counts the changes someone made, here or in the note, so an open menu knows that its places are no longer right. Spaces that go by themselves when the focus leaves do not count. */
  private turn = 0;
  /** Nothing was done here since the focus came, so Tab moves on instead of moving a bullet. */
  private fresh = true; private away = false;
  constructor(parent: HTMLElement, text: string, o: Options) {
    this.o = o; const doc = whole(text), key = (key: string, run: () => boolean, more?: () => boolean) => ({ key, run, shift: more, preventDefault: true }), mac = (mac: string, run: () => boolean) => ({ mac, run, preventDefault: true });
    this.view = new EditorView({
      parent, root: o.root,
      state: EditorState.create({ doc, selection: one(caret(read(doc), settle(read(doc), doc.length))), extensions: [
        model, folded, looked, turns, tidy, EditorView.decorations.compute([model, folded, looked, turns], s => paint(s.field(model), { act: this.act, folds: s.field(folded), lit: s.field(looked), more: k => this.told(k) })), EditorView.decorations.compute([model, 'selection'], s => { const d = s.field(model), i = rowOf(d, s.selection.main.head); return Decoration.set(HERE.range(i ? d.rows[i].from : 0)); }), Prec.low(EditorView.decorations.compute([model], s => Decoration.set(around(s.field(model)), true))), EditorView.lineWrapping, history(), placeholder(o.hint), EditorView.scrollHandler.of((_, r) => this.reveal(r)),
        EditorView.contentAttributes.of({ 'aria-label': o.label, 'data-k': o.key }),
        EditorView.updateListener.of(u => { if (u.selectionSet || u.docChanged) this.arm = null; if (u.docChanged && u.transactions.some(t => t.docChanged && t.annotation(by) !== 'note')) o.wrote(this.text); if (u.transactions.some(t => t.docChanged && (t.annotation(by) === 'note' || t.annotation(Transaction.userEvent)))) this.turn++; }),
        EditorView.inputHandler.of((_, from, to, t) => { const { main } = this.view.state.selection; if (this.view.composing) return false; const [a, b] = from === to && main.empty ? [main.head, main.head] : [from, to]; return this.put(t.includes('\n') ? paste(this.doc, a, b, t) : t ? type(this.doc, a, b, t, this.arm ?? undefined) : remove(this.doc, a, b), 'input.type'); }),
        EditorView.domEventHandlers({
          beforeinput: e => {
            if (e.isComposing || this.view.composing) return false; const { from, to } = this.view.state.selection.main, [r] = e.getTargetRanges(), other = !!r && from === to && !(r.startContainer === r.endContainer && r.startOffset === r.endOffset); // a correction replaces words that are not selected
            if (e.inputType === 'insertText' && e.data && !other) { e.preventDefault(); return this.put(type(this.doc, from, to, e.data, this.arm ?? undefined), 'input.type'); }
            if (e.inputType === 'insertParagraph' || e.inputType === 'insertLineBreak') { e.preventDefault(); return this.enter(); } return false;
          },
          mousedown: () => { this.fresh = false; return false; }, focus: () => { if (!this.away) this.fresh = !this.view.dom.matches(':active'); this.away = false; }, blur: () => { this.away = this.on; if (!this.away) this.leave(); o.left(); }, // away: another app is in front, and the cursor is still here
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
    const { view } = this; this.eye = new ((o.root.defaultView ?? window)).ResizeObserver(() => { const inner = (view as unknown as { viewState?: { mustMeasureContent?: unknown } }).viewState; if (inner) inner.mustMeasureContent = true; fit(view); view.requestMeasure(); }); this.eye.observe(view.contentDOM);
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
  /** Something else in the note was written. */
  again(): void { if (this.doc.rows.some(r => r.tl?.head?.empty)) this.view.dispatch({ effects: anew.of(null) }); }
  private go(dir: 1 | -1, grow = false, word = false): boolean { const { head, from, to, empty } = this.at; if (!grow && !empty) { const end = dir < 0 ? from : to; return this.to(word ? step(this.doc, end, dir, kind) : end); } return this.to(step(this.doc, head, dir, word ? kind : undefined, grow), grow); }
  private line(dir: 1 | -1, grow = false): boolean {
    const { doc, view, at } = this; let r = grow || at.empty ? at : EditorSelection.cursor(dir < 0 ? at.from : at.to); const from = r.head;
    const top = (p: number, side: 1 | -1 = 1): number => view.coordsAtPos(p, side)?.top ?? NaN, own = doc.rows[rowOf(doc, from)], first = places(doc.text, own)[0].at, named = dir < 0 && Math.abs(top(first) - top(from, r.assoc < 0 ? -1 : 1)) < 6;
    for (let i = 0; i < 6; i++) { r = view.moveVertically(r, dir > 0); const k = doc.rows[rowOf(doc, r.head)]; if (k.kind !== 'gap' && !(named && k === own && r.head <= first)) break; } // an empty line is only a gap here, so the cursor passes it, and so is the name of a program above its command: from there it is still on the same line. Marked words and code stand a pixel higher than the rest of it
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
    const { from, to, empty } = this.at, e = toggle(this.doc, from, to, k, kind); if (this.doc.rows[rowOf(this.doc, from)].kind === 'code') return true; /* in a block such as Activity the signs would be letters */ if (e) return this.put(e, 'input.format'); if (empty) this.arm = this.arm === k ? null : k; return true;
  }
  private copy(e: ClipboardEvent): boolean {
    const { from, to } = this.at, c = e.clipboardData; if (!c) return false; e.preventDefault(); if (from === to) return true; const x = copy(this.doc, from, to); last = x; c.setData('text/plain', x.text); c.setData('text/html', x.html); c.setData('text/markdown', x.md); return true;
  }
  private paste(text: string, md = ''): boolean {
    const t = text.replace(/\r\n?/g, '\n'), own = md || (t && t === last.text ? last.md : t), { from, to } = this.at; if (!own.trim()) { if (!t) this.o.say('There is no text to paste'); return true; } const r = this.doc.rows[rowOf(this.doc, from)], code = r.kind === 'code' || r.pairs.some(p => p.look === 'code' && p.from <= from && to <= p.to); // in code the signs of bold or highlight would be part of the command
    const b = md || code ? null : block(this.doc, from); return this.put(paste(this.doc, from, to, code ? t : b ? pasted(b.head.style, own) : own), 'input.paste');
  }

  /* ── timelines ── */
  private readonly act: Act = (what, at, e, _v, text) => {
    if (what === 'fold') { const { from } = this.doc.rows[rowOf(this.doc, at)]; this.shut(this.folds.includes(from) ? this.folds.filter(p => p !== from) : [...this.folds, from]); } else if (what === 'who') this.view.dispatch({ effects: look.of(this.view.state.field(looked) === text ? '' : text!) }); else if (what === 'drag') drag(this.host, _v, at, 0, e as PointerEvent); else act(this.host, what, at, e);
  };
  /** What the note tells, counted. The answer is kept while the note and the times of the ticket are the same. */
  private count?: { of: string; n: Partial<Record<Style, number>> };
  private told(k: Style): number { const note = this.o.note?.() ?? '', times = this.o.times?.() ?? [], of = JSON.stringify([note, times]); if (this.count?.of !== of) this.count = { of, n: {} }; return this.count.n[k] ??= found(k, note, times).length; }
  /** Folds bullets. A cursor that would disappear goes to the end of the bullet it is under. */
  private shut(folds: number[]): void { const { doc } = this, r = doc.rows[rowOf(doc, this.at.head)], p = folds.find(p => hiddenBy(doc, [p]).has(r)); this.view.dispatch({ effects: fold.of(folds), ...(p == null ? {} : { selection: one(caret(doc, doc.rows[rowOf(doc, p)].to)) }) }); }
  /** For one menu or click. When someone changed the text since, it keeps to the old text and writes nothing. */
  private get host(): Host {
    const p = this, { turn, doc } = p, when = (go: () => unknown): void => { if (turn === p.turn) go(); else p.o.say(CHANGED); };
    return { get doc() { return turn === p.turn ? p.doc : doc; }, get folds() { return p.folds; }, win: p.view.dom.ownerDocument.defaultView!, shut: L => when(() => p.shut(L)), put: e => when(() => p.put(e, 'input')), focus: () => p.view.focus(), say: m => p.o.say(m), times: () => p.o.times?.() ?? [], note: () => p.o.note?.() ?? '' };
  }
  /** What Defang is about: the selection, or the word under the click. */
  private words(): Words {
    const { from, to } = this.at, { text } = this, start = text.lastIndexOf('\n', from - 1) + 1, nl = text.indexOf('\n', to), w = wordAt(text.slice(start, nl < 0 ? undefined : nl), from - start, to - start), [a, b] = w ? [w[0] + start, w[1] + start] : [from, from], t = text.slice(a, b), { turn } = this, put = (at: number, end: number, t: string, head: number): void => { const changes = this.view.state.changes({ from: at, to: end, insert: t }); this.put({ changes, head }, 'input'); };
    const same = (): boolean => (turn === this.turn && this.text.slice(a, b) === t) || (this.o.say(CHANGED), false);
    return { t, win: this.host.win, say: this.o.say, replace: t => { if (same()) put(a, b, t, a + t.length); }, below: t => { if (!same()) return; const at = belowAt(this.text, b), code = t.split('\n').slice(1).map(l => l.replace(/^> ?/, '')).join('\n'); put(at, at, `\n\n${code}`, at + 2 + code.length); } }; // a ticket shows no callouts, so here it is only the box with the text
  }
  /** The button above the text: starts a timeline where the cursor is. */
  start(el: HTMLElement): void { const m = new Menu(), at = this.at.head, r = el.getBoundingClientRect(); if (!lineMenu(this.host, m, at, !!block(this.doc, at))) { this.o.say('A timeline cannot start inside a code block, a quote or a table'); return; } m.showAtPosition({ x: r.left, y: r.bottom + 4 }, el.ownerDocument); }
  private menu(e: MouseEvent): boolean {
    e.preventDefault(); const m = new Menu(), add = (t: string, icon: string, go: () => unknown): void => { m.addItem(i => i.setTitle(t).setIcon(icon).onClick(() => { this.view.focus(); go(); })); }, { ownerDocument: doc } = this.view.dom, p = this.view.posAtCoords({ x: e.clientX, y: e.clientY }), { from, to } = this.at;
    if (p != null && (p < from || p > to)) this.view.dispatch({ selection: one(caret(this.doc, p)) }); // the menu is about what was clicked, unless that is selected
    add('Bold', 'bold', () => this.look('b')); add('Italic', 'italic', () => this.look('i')); add('Highlight', 'highlighter', () => this.look('mark')); add('Code', 'code', () => this.look('code')); m.addSeparator();
    if (safeMenu(m, this.words())) m.addSeparator(); if (lineMenu(this.host, m, this.at.head)) m.addSeparator();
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
    const now = whole(text), { state } = this.view; if (now === this.text) return; const c = state.changes(parts(this.text, now)), { open } = this.doc, d = read(now, open < 0 ? open : c.mapPos(open, 1)), { anchor, head } = this.at, to = (p: number): number => settle(d, c.mapPos(p, 1));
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

/** A timeline as it is drawn in a ticket, only to be looked at. This is what reading view shows. */
export class Still {
  readonly view: EditorView; private readonly eye: ResizeObserver;
  /** open: a link to a note was clicked. menu: a right click, or the button for more. */
  constructor(parent: HTMLElement, text: string, o: { menu(e: MouseEvent): void; open(note: string, tab: boolean): void }) {
    const doc = parent.ownerDocument, act: Act = (what, at, e, _v, text) => { if (what === 'fold') { const { from } = this.doc.rows[rowOf(this.doc, at)]; this.view.dispatch({ effects: fold.of(this.folds.includes(from) ? this.folds.filter(p => p !== from) : [...this.folds, from]) }); } else if (what === 'who') this.view.dispatch({ effects: look.of(this.view.state.field(looked) === text ? '' : text!) }); else if (what === 'more') o.menu(e); };
    this.view = new EditorView({ parent, root: doc, state: EditorState.create({ doc: text, extensions: [
      model, folded, looked, EditorState.readOnly.of(true), EditorView.editable.of(false), EditorView.lineWrapping, EditorView.decorations.compute([model, folded, looked], s => paint(s.field(model), { act, folds: s.field(folded), lit: s.field(looked), still: true })), Prec.low(EditorView.decorations.compute([model], s => Decoration.set(around(s.field(model)), true))),
      EditorView.domEventHandlers({
        click: e => {
          const s = doc.getSelection(), ln = (e.target as Element).closest('.ln'); if (!ln || (s && !s.isCollapsed)) return false;
          const p = this.view.posAtDOM(ln), x = this.doc.rows.flatMap(r => r.pieces).find(x => x.link && x.from <= p && p < x.to), name = x && this.doc.text.slice(x.from, x.to).match(/^!?\[\[([^\]|]+)/)?.[1]; if (!name) return false; o.open(name.trim(), e.metaKey || e.ctrlKey); return true; // only to a note: a web address in a case is not one to open by accident
        },
        contextmenu: e => { e.preventDefault(); e.stopPropagation(); o.menu(e); return true; },
      }),
    ] }) });
    // The browser selects words by itself here. The editor would do it too, and take other rows than the mouse is on, so it does not hear of the mouse.
    parent.addEventListener('mousedown', e => { if (!e.button && !(e.target as Element).closest('button')) e.stopPropagation(); }, true);
    const { view } = this; this.eye = new (doc.defaultView ?? window).ResizeObserver(() => { const inner = (view as unknown as { viewState?: { mustMeasureContent?: unknown } }).viewState; if (inner) inner.mustMeasureContent = true; fit(view); view.requestMeasure(); }); this.eye.observe(view.contentDOM);
  }
  get doc(): Doc { return this.view.state.field(model); }
  get folds(): number[] { return this.view.state.field(folded); }
  destroy(): void { this.eye.disconnect(); this.view.destroy(); }
}
