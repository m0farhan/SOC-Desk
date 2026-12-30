/**
 * What the plugin adds to an ordinary note: a timeline or process tree is drawn there as in a ticket, and the right-click menu can start one, defang what was clicked and more.
 * The note itself stays plain text, and it is written in as always: the drawing only gives its lines another look.
 */
import { ChangeSet, EditorSelection, EditorState, MapMode, Prec, RangeSet, StateEffect, StateField, Transaction, type ChangeSpec, type Extension, type Range, type Text, type TransactionSpec } from '@codemirror/state';
import { foldedRanges } from '@codemirror/language';
import { Decoration, EditorView, ViewPlugin, keymap, type DecorationSet } from '@codemirror/view';
import { MarkdownRenderChild, Menu, Notice, editorInfoField, editorLivePreviewField, type Editor, type MarkdownPostProcessorContext, type MarkdownView, type TFile } from 'obsidian';
import { timesOf } from '../cases/model.ts';
import { PROPS } from '../cases/sections.ts';
import type SocDesk from '../main.ts';
import { after, clean, erase, paste, plainList, read, rowOf, shift, timeline, type Doc, type Edit } from '../prose/edit.ts';
import { enterItem, pasted, sort, writeKinds } from '../prose/events.ts';
import { around, blocks, refold, type Block } from '../prose/find.ts';
import type { Row } from '../prose/parse.ts';
import type { Style } from '../prose/timeline.ts';
import { defangIn, refangIn, wordAt } from '../lookup/ioc.ts';
import { drag } from './drag.ts';
import { CHANGED, act, belowAt, copied, copyItem, found as told, lineMenu, safeMenu, type Host, type Words } from './lines.ts';
import { Still } from './prose.ts';
import { Title, around as framed, dimmed, fit, hiddenBy, lineOf, look, looked, rowsOf, type Act } from './timeline.ts';
import { start } from './tasks.ts';

const say = (m: string): void => { new Notice(m); };
const viewOf = (e: Editor): EditorView | null => (e as Editor & { cm?: EditorView }).cm ?? null;
/** Obsidian edits one cell of a table in an editor of its own. A timeline would break the table. */
const inCell = (e: Editor): boolean => (e as Editor & { inTableCell?: boolean }).inTableCell === true;

/** A menu can stay open for a while. When the note was changed meanwhile its places are no longer right, so nothing is written. */
const unchanged = (view: EditorView): (() => boolean) => { const was = view.state.doc; return () => (view.dom.isConnected && view.state.doc.eq(was)) || (say(CHANGED), false); };
/** Changes a part of the note. The cursor only goes there when something new has to be written, or when it is there already. */
function put(view: EditorView, off: number, text: string, e: Edit | null, inside: boolean, still = false): void {
  if (!e) return; const d = read(text), x = inside ? clean(d, e) : e, next = after(d, x), more = next.rows.length > d.rows.length, changes: { from: number; to: number; insert: string }[] = []; x.changes.iterChanges((from, to, _a, _b, t) => { changes.push({ from: off + from, to: off + to, insert: t.toString() }); });
  const move = !inside || more || !still && view.state.selection.main.head >= off && view.state.selection.main.head <= off + text.length; view.dispatch({ changes, userEvent: 'input', ...(move ? { selection: { anchor: off + x.head }, scrollIntoView: true } : {}) });
}
/** What changes a whole timeline leaves the cursor at its own words, so it is the same change made from where the cursor is. */
function here(d: Doc, pos: number, e: Edit): Edit {
  if (pos < 0 || pos > d.text.length) return e; const same = (x: Edit | null): x is Edit => !!x && JSON.stringify(x.changes) === JSON.stringify(e.changes); for (const f of [sort, writeKinds, plainList]) { const x = f(d, pos); if (same(x)) return x; } return e;
}
/** The menu for a place in the note. */
function hostAt(p: SocDesk | null, view: EditorView, at: number, still = false): { host: Host; pos: number; block: boolean } {
  const { doc, off, end, block } = around(view.state.doc.toString(), at), same = unchanged(view), mine = (n: number): boolean => n >= off && n <= end;
  return { block, pos: at - off, host: {
    doc, get folds() { return view.state.field(kept, false)?.filter(mine).map(n => n - off) ?? []; }, win: view.dom.ownerDocument.defaultView!, focus: () => view.focus(), say, ...(view.state.field(live, false) && { shut: (L: number[]) => { if (same()) view.dispatch(fold(view.state, [...view.state.field(kept).filter(n => !mine(n)), ...L.map(n => n + off)])); } }),
    put: e => { if (!same() || !e) return; view.focus(); put(view, off, view.state.sliceDoc(off, end), block && !still ? here(doc, view.state.selection.main.head - off, e) : e, block, still); }, note: () => view.state.doc.toString(), times: () => p ? timesIn(p, view.state) : [],
  } };
}
/** The times of the case, when the note is one. */
const timesIn = (p: SocDesk, s: EditorState): [number, string][] => { const f = s.field(editorInfoField, false)?.file, c = f && p.cases.all().find(c => c.path === f.path); return c ? timesOf(c) : []; };

/* ── drawn in the editor ── */
type Known = Block & { doc: Doc };
const know = (text: string, was: Known[] = []): Known[] => blocks(text).map(b => { const t = text.slice(b.from, b.to), old = was.find(w => w.doc.text === t); return { ...b, doc: old ? old.doc : read(t) }; });
const found = StateField.define<Known[]>({ create: s => know(s.doc.toString()), update: (B, tr) => tr.docChanged ? know(tr.newDoc.toString(), B) : B });
/** Live Preview is on. In source mode everything is shown as it is written. */
const live = StateField.define<boolean>({ create: s => !!s.field(editorLivePreviewField, false), update: (_, tr) => !!tr.state.field(editorLivePreviewField, false) });
const blockAt = (s: EditorState, pos: number): Known | undefined => s.field(live) ? s.field(found).find(b => pos > b.mark && pos <= b.to) : undefined, rowIn = (b: Known, pos: number): Row => b.doc.rows[rowOf(b.doc, pos - b.from)];
/** The same bullets after a change of the note, also when they were moved. */
function moved(L: number[], tr: Transaction): number[] {
  const old = tr.startState.doc.toString(), text = tr.newDoc.toString(), B = tr.state.field(found), O = tr.startState.field(found), to = (p: number): number => tr.changes.mapPos(p, 1), kept = (F: number[]): number[] => F.flatMap(p => tr.changes.mapPos(p, 1, MapMode.TrackAfter) ?? []);
  return kept(L.filter(p => !O.some(a => p >= a.from && p <= a.to))).concat(O.flatMap(a => { const F = L.filter(p => p >= a.from && p <= a.to); if (!F.length) return []; const at = to(a.from), b = B.find(b => b.from <= at && at <= b.to); return b ? refold(old.slice(a.from, a.to), text.slice(b.from, b.to), F.map(p => p - a.from), p => to(p + a.from) - b.from, p => tr.changes.mapPos(p + a.from, 1, MapMode.TrackAfter) === null, p => !tr.changes.touchesRange(p + a.from)).map(p => p + b.from) : kept(F); }));
}
/** What is folded, by where the lines start in the note. What the cursor goes into is opened. */
const keep = StateEffect.define<number[]>(), kept = StateField.define<number[]>({
  create: () => [],
  update(L, tr) {
    if (tr.docChanged && L.length) L = moved(L, tr); for (const e of tr.effects) if (e.is(keep)) L = e.value; if (!L.length || !(tr.selection || tr.docChanged)) return L;
    const { head } = tr.state.selection.main, b = tr.state.field(found).find(b => head > b.mark && head <= b.to); if (!b) return L; const r = rowIn(b, head), now = L.filter(p => p < b.from || p > b.to || !hiddenBy(b.doc, [p - b.from]).has(r)); return now.length === L.length ? L : now;
  },
});
/** Folds these. A cursor in what is folded away goes to the end of the last row above it that is still seen. */
function fold(s: EditorState, L: number[]): TransactionSpec { const b = blockAt(s, s.selection.main.head), effects = keep.of(L); if (!b) return { effects }; const gone = hiddenBy(b.doc, L.filter(p => p >= b.from && p <= b.to).map(p => p - b.from)); let i = rowOf(b.doc, s.selection.main.head - b.from); if (!gone.has(b.doc.rows[i])) return { effects }; while (gone.has(b.doc.rows[i])) i--; return { effects, selection: { anchor: b.from + b.doc.rows[i].to } }; }
/** What Obsidian has folded away, under a heading or in a list. */
const away = StateField.define<DecorationSet>({ create: s => foldedRanges(s), update: (_, tr) => foldedRanges(tr.state) });
const PREFIX = Decoration.replace({});
/** The ``` around a code block has no row of its own, so it looks like the code next to it. The one below is the end of the card when the code was. */
function fence(d: Doc, at: number, look: (r: Row) => { cls: string; css: string }): { class: string; style: string } {
  const i = d.rows.findLastIndex(r => r.from <= at), below = d.rows[i]?.kind === 'code', r = below ? d.rows[i] : d.rows[i + 1]; if (r?.kind !== 'code') return { class: 'socd tl-row tl-note tl-mid tl-fence', style: '' };
  const { cls, css } = look(r); return { class: `${below ? cls : cls.replace(' tl-end', ' tl-mid')} tl-note tl-fence`, style: css };
}
/** The drawing leaves every word where it is. It gives the lines their looks, puts a sign in the place of the dash, and a heading in the place of the hidden line. */
function drawn(s: EditorState, act: Act, more: (s: EditorState, k: Style) => number): Range<Decoration>[] {
  if (!s.field(live)) return []; const shut = (b: Known): boolean => { let is = false; s.field(away).between(b.from, b.to, (x, y) => { is ||= x <= b.from && y >= b.to; }); return is; }; const lit = s.field(looked), K = s.field(kept);
  return s.field(found).flatMap(b => {
    const { doc: d } = b, folds = K.filter(p => p >= b.from && p <= b.to).map(p => p - b.from), gone = hiddenBy(d, folds), off = dimmed(d, lit), head = d.rows.find(r => r.tl?.head)?.tl?.head, out: Range<Decoration>[] = rowsOf(d, { act, folds, lit, more: k => more(s, k) }).filter(r => !r.value.spec.block || !shut(b)).map(r => { const at = r.from + b.from; return r.value.spec.block && at < s.doc.length ? Decoration.widget({ ...r.value.spec, side: -5 }).range(at + 1) : r.value.range(at, r.to + b.from); }), lines = new Set<number>();
    for (const r of d.rows) { if (!r.tl || r.tl.head) continue; const { cls, css } = lineOf(r, d, gone.has(r), folds.includes(r.from), off.has(r)), last = r.kind === 'code' && r.edge.includes('last'); lines.add(b.from + r.from); out.push(Decoration.line({ attributes: { class: `${last ? cls.replace(' tl-end', ' tl-mid') : cls} tl-note${r.kind === 'code' ? ' tl-in' : ''}`, style: css } }).range(b.from + r.from)); if (r.at > r.from && r.kind !== 'code') out.push(PREFIX.range(b.from + r.from, b.from + r.at)); }
    for (let n = s.doc.lineAt(b.mark).number + 1; n <= s.doc.lineAt(b.to).number; n++) { const { from, text } = s.doc.line(n); if (!lines.has(from)) out.push(Decoration.line(text.trim() ? { attributes: fence(d, from - b.from, r => lineOf(r, d, gone.has(r), false, off.has(r))) } : { class: 'socd tl-row tl-note tl-air' }).range(from)); }
    if (head) out.push(Decoration.replace({ widget: new Title(head, act, lit) }).range(b.from, b.mark), Decoration.line({ class: 'tl-line' }).range(b.from)); return out;
  });
}
/** The end of the row above one, or the line above the timeline. */
function above(b: Known, w: Row, tops = 0): number { const L = b.doc.rows.filter(x => x.tl && !x.tl.head && x.kind !== 'gap'), i = L.indexOf(w); return i > 0 ? b.from + L[i - 1].to : b.from > tops ? b.from - 1 : b.from + w.at; }
/** The place of the dash is no place for the cursor: there it would write in front of the bullet. From behind it one step to the left is the line above. */
const stay = EditorState.transactionFilter.of(tr => {
  const s = tr.startState, typed = tr.isUserEvent('input.type'); if (!s.field(live, false) || !(tr.selection || tr.docChanged) || (tr.docChanged && typed)) return tr; const B = tr.docChanged ? know(tr.newDoc.toString(), s.field(found)) : s.field(found), old = s.selection.ranges, sel = tr.newSelection, start = (p: number): boolean => tr.newDoc.lineAt(p).from === p; let any = false, tops = 0; { const t = tr.newDoc.sliceString(0, 20_000).match(PROPS); if (t) tops = t[0].length; } // behind the properties nothing can be written
  /** Where a place that is not seen goes. was: where it came from. */
  const go = (p: number, was: number): number => {
    const h = B.find(b => p >= b.from && p <= b.to); if (!h) return p; const row = p > h.mark ? rowIn(h, p) : null, L = h.doc.rows.filter(x => x.tl && !x.tl.head && x.kind !== 'gap');
    if (!row || row.kind === 'gap') { const at = p - h.from, down = was <= p, next = down ? L.find(x => x.from > at) : L.filter(x => x.to < at).pop(); return next ? h.from + (down ? next.at : next.to) : !down && h.from > tops ? h.from - 1 : h.from + L[down ? L.length - 1 : 0].at; }
    const at = h.from + row.at; return row.kind === 'code' || p >= at || p < h.from + row.from ? p : was === at ? above(h, row, tops) : at;
  };
  // When the last word of a line is deleted the cursor waits in its indent for new ones. Without an indent it goes up, never into the next event.
  const R = sel.ranges.map((r, i) => {
    const o = tr.docChanged ? null : old.length === sel.ranges.length ? old[i] : s.selection.main; if (r.empty) { const gone = tr.isUserEvent('delete'), l = tr.newDoc.lineAt(r.head); if (gone && r.head > l.from && !l.text.trim()) return r; const p = go(r.head, o ? o.head : gone && B.some(b => r.head > b.mark && r.head <= b.to) ? Infinity : -1); if (p === r.head) return r; any = true; return EditorSelection.cursor(p); }
    if (B.some(b => b.from === r.from && b.to <= r.to)) return r; // all of a timeline, from its hidden line on, as with select all
    const whole = go(r.from, -1) !== r.from && start(r.from) && start(r.to) && (go(r.to, -1) !== r.to || B.some(b => b.to + 1 === r.to)), lo = r.from === r.head && o ? go(r.from, o.head) : go(r.from, -1), hi = whole ? r.to - 1 : r.to === r.head && o ? go(r.to, o.head) : go(r.to, -1); if (lo === r.from && hi === r.to) return r; any = true; return r.anchor <= r.head ? EditorSelection.range(lo, Math.max(lo, hi)) : EditorSelection.range(Math.max(lo, hi), lo);
  });
  return any ? [tr, { selection: EditorSelection.create(R, sel.mainIndex), sequential: true }] : tr;
});
/** Something else comes in the place of what is selected, as with a paste or Enter. When a timeline is part of it, the same words are written back in another way, and those stay as they are. */
const over = (tr: Transaction): boolean => { let is = false; tr.changes.iterChanges((a, z, _a, _b, t) => { is ||= a < z && tr.startState.selection.ranges.some(r => r.from === a && r.to === z) && !blocks(`${t.toString()}\n- x`).length; }, true); return is && !tr.isUserEvent('move'); };
/** A dash or a hidden line never goes by itself, and never stays behind in the words. Moving a bullet to the left takes nothing but the spaces in front of its dash. */
const guard = EditorState.transactionFilter.of(tr => {
  const s = tr.startState; if (!tr.docChanged || !s.field(live, false) || !(tr.isUserEvent('delete') || tr.isUserEvent('input.type') || over(tr)) || tr.isUserEvent('input.type.compose') || tr.isUserEvent('delete.dedent')) return tr; const out: ChangeSpec[] = [], start = (p: number): boolean => s.doc.lineAt(p).from === p; let any = false;
  tr.changes.iterChanges((a, z, _a, _b, insert) => {
    if (a === z && insert.line(insert.lines).length && s.field(found).some(b => b.from === a)) { any = true; out.push({ from: a, insert: `${insert.toString()}\n` }); return; } // in front of a timeline text gets a line of its own
    const b = a < z ? s.field(found).find(b => z >= b.from && z < b.to && !(a === b.from && z > b.mark)) : undefined; if (!b || (!insert.length && start(a) && (start(z) || (z <= s.doc.lineAt(a).to && !s.sliceDoc(a, z).trim() && /^\s*[-*+]/.test(s.sliceDoc(z, z + 200)))))) { out.push({ from: a, to: z, insert }); return; }
    if (a < b.from) { any = true; const first = b.from + b.doc.rows.find(r => r.tl && !r.tl.head)!.at; out.push({ from: a, to: b.from - 1, insert }); if (z > first) out.push({ from: first, to: z }); return; }
    const r = z > b.mark ? rowIn(b, z) : null, at = r ? b.from + r.at : 0; if (r?.kind === 'li' && z >= b.from + r.from && z < at) { any = true; out.push({ from: a, to: at, insert }); }
    else if (r?.kind === 'li' && z === at && a === b.from + r.from && !insert.length) { any = true; const up = above(b, r); if (up > b.mark) out.push({ from: up, to: at }); }
    else out.push({ from: a, to: z, insert });
  });
  return any ? { changes: out, ...(s.selection.ranges.length === 1 && (!s.selection.main.empty || tr.isUserEvent('input.type')) && { selection: tr.newSelection }), userEvent: tr.annotation(Transaction.userEvent), scrollIntoView: tr.scrollIntoView } : tr;
});
/** A click in a day, a time or a label goes where it was made. They are drawn in a column of their own, and the editor would look for the place behind them. */
const clicked = EditorView.mouseSelectionStyle.of((v, e) => {
  const on = (x: MouseEvent): boolean => !!(x.target as HTMLElement | null)?.closest?.('.tl-tm,.tl-lb.own,.tl-nm,.tl-day'); if (!v.state.field(live, false) || e.button || e.detail !== 1 || e.shiftKey || e.altKey || e.metaKey || e.ctrlKey || !on(e)) return null;
  const place = (x: MouseEvent): number => { const r = on(x) ? v.dom.ownerDocument.caretRangeFromPoint(x.clientX, x.clientY) : null; return r && v.contentDOM.contains(r.startContainer) ? v.posAtDOM(r.startContainer, r.startOffset) : v.posAtCoords({ x: x.clientX, y: x.clientY }, false); };
  let start = place(e); return { get: x => EditorSelection.single(start, x === e ? start : place(x)), update: u => { if (u.docChanged) start = u.changes.mapPos(start); } };
});
/** Enter in an empty bullet that cannot go further left ends the timeline there. An empty line stays in front of the new words, or they would be a part of the bullet above. From the first bullet it goes to a line above the timeline, and the only one goes with its timeline. */
function leave(v: EditorView, b: Known, r: Row): boolean {
  if (r.kind !== 'li' || r.at !== r.to || r.depth || r.tl?.under || !r.tl?.top) return false; const L = b.doc.rows.filter(x => x.tl && !x.tl.head && x.kind !== 'gap'), from = b.from + r.from, to = b.from + r.to; const alone = L.length < 2;
  const first = L[0] === r; v.dispatch({ changes: alone ? { from: b.from, to } : first ? [{ from: b.from, insert: '\n' }, { from, to: to + 1 }] : { from, to, insert: '\n' }, selection: { anchor: first ? b.from : from + 1 }, userEvent: 'input', scrollIntoView: true }); return true;
}
/** What a key does at the edges of a bullet. Everywhere else it is the key of the note. */
function keyed(v: EditorView, what: 'enter' | 'back' | 'del' | 'home' | 'line'): boolean {
  const { main, ranges } = v.state.selection, b = ranges.length === 1 && main.empty ? blockAt(v.state, main.head) : undefined; if (!b) return false; const { doc: d } = b, pos = main.head - b.from, i = rowOf(d, pos), r = d.rows[i]; if (r.kind !== 'li' && !r.under) return false; const go = (e: Edit | null): boolean => { if (!e) return false; put(v, b.from, d.text, e, true); return true; };
  if (what === 'home') return pos === r.at; if (what === 'enter') return leave(v, b, r) || go(r.kind === 'li' && r.at === r.to && r.depth && !r.tl?.under ? shift(d, pos, pos, -1, pos) : enterItem(d, pos, v.state.field(kept).includes(b.from + r.from))); // Enter in an empty bullet moves it one to the left
  if (what === 'del') return pos === r.to && i < d.rows.length - 1 && go(erase(d, pos, 1));
  if (what === 'line' && pos > r.at && r.kind !== 'code') { const from = Math.max(b.from + r.at, Math.min(v.moveToLineBoundary(main, false).head, main.head - 1)); v.dispatch({ changes: { from, to: main.head }, selection: { anchor: from }, userEvent: 'delete.backward', scrollIntoView: true }); return true; } // to the start of what is seen as the line, and never the dash
  if (pos !== r.at) return false;
  if (r.kind === 'li' && r.at === r.to) { // an empty bullet goes with its line, and the last one with its timeline
    const alone = d.rows.every(x => x === r || x.kind === 'gap'), first = !alone && b.from + r.from - 1 === b.mark, from = alone ? b.from : b.from + r.from - (first ? 0 : 1); v.dispatch({ changes: { from, to: b.from + r.to + (first ? 1 : 0) }, selection: { anchor: from }, userEvent: 'delete.backward', scrollIntoView: true }); return true;
  }
  return go(r.kind === 'li' && r.depth ? shift(d, pos, pos, -1, pos) : erase(d, pos, -1)) || true;
}
/** Several lines pasted into a timeline become bullets of it, as in a ticket: log lines, a chain with arrows, or the fields of a process. One line is pasted as everywhere else. */
function intake(e: ClipboardEvent, v: EditorView): boolean {
  const t = (e.clipboardData?.getData('text/plain') ?? '').replace(/\r\n?/g, '\n').trim(), { from, to } = v.state.selection.main, b = v.state.selection.ranges.length === 1 && t && !e.clipboardData?.files.length ? blockAt(v.state, from) : undefined; if (!b || to > b.to || rowIn(b, from).kind === 'code') return false;
  const { style } = b.doc.rows.find(r => r.tl?.head)!.tl!, x = pasted(style, t); const { doc: d } = b, r = rowIn(b, from), box = x.match(/^[-*+]\s+(\[[ xX]\]\s)?/);
  if (box && from === to && r.kind === 'li' && from === b.from + r.at && r.to > r.at) { // in front of the words of a bullet it becomes one of its own above it, or the two would be one line
    e.preventDefault(); const own = d.text.slice(r.from, r.at).match(/^(\s*(?:[-*+]|\d+[.)])\s+)(\[[ xX]\]\s+)?/)!, sign = own[1] + (box[1] ?? (own[2] ? '[ ] ' : '')), line = { changes: ChangeSet.of([{ from: r.from, insert: `${sign}\n` }], d.text.length), head: r.from + sign.length }, f = paste(after(d, line), line.head, line.head, x), changes = line.changes.compose(f.changes); put(v, b.from, d.text, { changes, head: changes.mapPos(r.at, 1) }, true); return true;
  }
  if (x === t && !t.includes('\n')) return false; e.preventDefault(); put(v, b.from, b.doc.text, paste(b.doc, from - b.from, to - b.from, x), true); return true;
}
const key = (key: string, what: Parameters<typeof keyed>[1]) => ({ key, run: (v: EditorView) => keyed(v, what) });
export function noteEditor(p: SocDesk): Extension {
  let last: { doc?: Text; n: Partial<Record<Style, number>> } = { n: {} }; const more = (s: EditorState, k: Style): number => { if (s.doc.length > 200_000) return 0; if (last.doc !== s.doc) last = { doc: s.doc, n: {} }; return last.n[k] ??= told(k, s.doc.toString(), timesIn(p, s)).length; };
  const run: Act = (what, at, e, v, text) => {
    if (what === 'who') v.dispatch({ effects: look.of(v.state.field(looked) === text ? '' : text!) }); else if (what === 'fold') { const { from } = v.state.doc.lineAt(at), L = v.state.field(kept); v.dispatch(fold(v.state, L.includes(from) ? L.filter(p => p !== from) : [...L, from])); } else { const { host, pos } = hostAt(p, v, at, what === 'sign' || what === 'kind' || what === 'grip' || what === 'drag'); if (what === 'drag') drag(host, v, pos, at - pos, e as PointerEvent); else act(host, what, pos, e); }
  };
  return [found, live, kept, looked, away, stay, guard, Prec.high(clicked), Prec.high(EditorView.decorations.compute([found, live, kept, looked, away], s => Decoration.set(drawn(s, run, more), true))), Prec.lowest(EditorView.decorations.compute([found, live], s => Decoration.set(s.field(live) ? s.field(found).flatMap(b => framed(b.doc).map(r => r.value.range(r.from + b.from, r.to + b.from))) : [], true))),
    EditorView.atomicRanges.of(v => v.state.field(live) ? RangeSet.of(v.state.field(found).flatMap(b => b.doc.rows.filter(r => r.tl && !r.tl.head && r.kind !== 'code' && r.at > r.from).map(r => PREFIX.range(b.from + r.from, b.from + r.at)))) : RangeSet.empty),
    ViewPlugin.define(v => { const right = (): void => void Promise.resolve().then(() => { if (v.dom.isConnected && v.state.field(live)) v.dispatch({ selection: v.state.selection }); }); right(); v.requestMeasure({ read: () => null, write: () => fit(v) }); return { update: u => { if (u.state.field(live) && !u.startState.field(live)) right(); if (u.geometryChanged) u.view.requestMeasure({ key: 'socd-fit', read: () => null, write: () => fit(u.view) }); } }; }),
    Prec.highest(EditorView.domEventHandlers({ paste: intake })), Prec.highest(keymap.of([key('Enter', 'enter'), key('Backspace', 'back'), key('Delete', 'del'), key('Home', 'home'), { mac: 'Cmd-ArrowLeft', run: v => keyed(v, 'home') }, { mac: 'Ctrl-a', run: v => keyed(v, 'home') }, key('Shift-Backspace', 'back'), key('Alt-Backspace', 'back'), { mac: 'Cmd-Backspace', run: v => keyed(v, 'line') }, key('Ctrl-Backspace', 'back')]))];
}

/* ── drawn while reading ── */
/** The hidden lines of a note, with the empty lines under them, as reading view last knew them. */
const known = new Map<string, string>(), marks = (text: string): string => blocks(text).map(b => text.slice(b.from, b.mark + text.slice(b.mark).search(/\S/))).join('\n');
/** Obsidian keeps the parts of a note whose own lines are still the same, and a hidden line is not in the same part as its list. So when one was added, changed or taken away, reading view is drawn again as a whole. */
export function redrawn(p: SocDesk): void {
  const look = (f: TFile, text: string): void => { const now = marks(text); if ((known.get(f.path) ?? '') === now) return; known.set(f.path, now); for (const l of p.app.workspace.getLeavesOfType('markdown')) { const v = l.view as Partial<MarkdownView>; if (v.file === f) v.previewMode?.rerender(true); } };
  p.registerEvent(p.app.workspace.on('quick-preview', look)); p.registerEvent(p.app.metadataCache.on('changed', look));
}
const box = (doc: Document): { out: HTMLElement; prose: HTMLElement } => { const out = doc.createElement('div'), prose = out.createDiv('prose'); out.className = 'socd socd-read'; out.contentEditable = 'false'; return { out, prose }; };
/** A list with the hidden line above it. Obsidian shows a note in parts, and says which lines a part has. */
export function reading(p: SocDesk, el: HTMLElement, ctx: MarkdownPostProcessorContext): void {
  const at = ctx.getSectionInfo(el); if (!at?.text.includes('%% timeline')) return; if (!known.has(ctx.sourcePath)) known.set(ctx.sourcePath, marks(at.text)); const L = at.text.split('\n'), starts: number[] = []; let n = 0; for (const l of L) { starts.push(n); n += l.length + 1; }
  const list = [...el.children].find(c => c.matches('ul,ol')), b = list && blocks(at.text).find(b => { const from = starts.findLastIndex(s => s <= b.from), to = starts.findLastIndex(s => s <= b.to); return from <= at.lineEnd && to >= at.lineStart && from >= at.lineStart - 3; }); if (!list || !b) return;
  const a = starts.findLastIndex(s => s <= b.from), z = starts.findLastIndex(s => s <= b.to); if (L.some((l, i) => i !== a && l.trim() && (i >= a && i <= z) !== (i >= at.lineStart && i <= at.lineEnd))) return; // the drawing takes the place of the whole list, so it must have all of it and nothing else. Otherwise Obsidian shows the list as always
  const { out, prose } = box(el.doc), child = new MarkdownRenderChild(out); list.replaceWith(out);
  const still: Still = new Still(prose, at.text.slice(b.from, b.to), { open: (name, tab) => void p.app.workspace.openLinkText(name, ctx.sourcePath, tab), menu: e => copyMenu(e) }), copyMenu = (e: MouseEvent): void => { const m = new Menu(); copyItem({ doc: still.doc, folds: [], win: el.win, put: () => undefined, focus: () => undefined, say }, m, still.doc.rows[1]?.at ?? 0); m.showAtMouseEvent(e); }; child.register(() => still.destroy()); ctx.addChild(child);
}

/* ── the menu of a note ── */
/** What the menu is about: the selection, or the word that was clicked. The properties of a note are left out of a selection that goes on below them: they are the data of the case. */
function part(view: EditorView, from: number, to: number): [from: number, to: number] {
  const { doc } = view.state, top = from < to ? doc.toString().match(PROPS)?.[0].length ?? 0 : 0; if (from < top && to > top) from = top; const a = doc.lineAt(from).from, w = wordAt(doc.sliceString(a, doc.lineAt(to).to), from - a, to - a); return w ? [a + w[0], a + w[1]] : [from, from];
}
/** cell: one of a table. It has only one line, so nothing can be put under what was clicked. */
function words(view: EditorView, from: number, to: number, cell = false): Words {
  const [x, y] = part(view, from, to), same = unchanged(view);
  return { t: view.state.sliceDoc(x, y), win: view.dom.ownerDocument.defaultView!, say, replace: t => { if (!same()) return; view.focus(); view.dispatch({ changes: { from: x, to: y, insert: t }, userEvent: 'input', ...(from === to ? {} : { selection: { anchor: x, head: x + t.length } }) }); }, ...(!cell && { below: (t: string) => { if (!same()) return; view.focus(); const all = view.state.doc.toString(), at = belowAt(all, y); view.dispatch({ changes: { from: at, insert: `\n\n${t}${at < all.length ? '' : '\n'}` }, userEvent: 'input' }); } }) };
}
export function noteMenu(p: SocDesk, m: Menu, e: Editor): void {
  const view = viewOf(e); if (!view) return; const { ranges, main: { from, to, head } } = view.state.selection, t = view.state.sliceDoc(from, to).trim(); if (ranges.length > 1) several(m, view, e); else safeMenu(m, words(view, from, to, inCell(e)));
  if (t) m.addItem(i => i.setTitle('Add as a task').setIcon('list-plus').setSection('selection').onClick(() => void addTask(p, t))); if (inCell(e)) return; const { host, pos } = hostAt(p, view, head); m.addSeparator(); lineMenu(host, m, pos);
}
/** The same for several selections at once. */
function several(m: Menu, view: EditorView, e: Editor): void {
  const item = (t: string, i: string, go: (() => unknown) | null): void => { if (go) m.addItem(x => x.setTitle(t).setIcon(i).setSection('title').onClick(() => void go())); }, safe = view.state.selection.ranges.map(r => defangIn(view.state.sliceDoc(...part(view, r.from, r.to)))).join('\n'), go = swap(e, defangIn); item('Defang', 'shield', go);
  item('Copy defanged', 'copy', go && (async () => { try { await view.dom.ownerDocument.defaultView!.navigator.clipboard.writeText(safe); say(copied(safe)); } catch { say('Copying was blocked. Click in the text and try again'); } })); item('Refang', 'shield-off', swap(e, refangIn));
}
/** The first line with words in it is the title. The rest of what was selected goes in the description, or all of it when it starts with a line of only signs, such as ```. */
async function addTask(p: SocDesk, t: string): Promise<void> {
  const L = t.split('\n'), tidy = (l: string): string => l.replace(/^\s*(?:`{3}[^`]*|~{3}.*)$/, '').replace(/^\s*(?:[-*+>]|\d+[.)]|#{1,6})(?:\s+|$)(?:\[[ xX]\]\s+)?/, '').replace(/\*\*|==|`/g, '').replace(/!?\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1').trim(), i = L.findIndex(tidy), title = tidy(L[Math.max(0, i)]), long = title.length > 120; start(await p.show('Tasks'), 'Task', long ? `${title.slice(0, 117).replace(/\s+\S*$/, '')}...` : title, long || i ? t : L.slice(1).join('\n').trim());
}
/** Starts one where the cursor is, or changes how the one around it is drawn. null: that cannot be done here. */
export function insert(e: Editor, style: Style): (() => void) | null { const v = viewOf(e); if (!v || inCell(e)) return null; const { host, pos } = hostAt(null, v, v.state.selection.main.head); return timeline(host.doc, pos, style) ? () => { host.put(timeline(host.doc, pos, style)); v.focus(); } : null; }
/** Defang or Refang everything that is selected, or the words the cursors are in. null: there is nothing to change. */
export function swap(e: Editor, f: (t: string) => string): (() => void) | null {
  const v = viewOf(e); if (!v) return null; const { ranges, mainIndex } = v.state.selection, P = ranges.map(r => part(v, r.from, r.to)), L: { from: number; to: number; insert: string }[] = []; let end = -1; for (const [from, to] of P) { const t = v.state.sliceDoc(from, to), insert = f(t); if (insert !== t && from >= end) { L.push({ from, to, insert }); end = to; } } // two cursors can be in one word
  if (!L.length) return null; const c = v.state.changes(L), same = unchanged(v);
  return () => { if (!same()) return; v.focus(); v.dispatch({ changes: c, selection: EditorSelection.create(ranges.map((r, i) => r.empty ? r.map(c) : EditorSelection.range(c.mapPos(P[i][0], -1), c.mapPos(P[i][1], 1))), mainIndex), userEvent: 'input' }); };
}
