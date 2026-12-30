/**
 * How a timeline, a process tree or a list of steps looks. The same in a ticket, in a note and in reading view.
 * Nothing is drawn in the place of the words: they stay the text of the note, with a sign in front of them, a label, and what could be read out of them.
 */
import { StateEffect, StateField, type Range } from '@codemirror/state';
import { Decoration, EditorView, WidgetType } from '@codemirror/view';
import { past, rowOf, type Doc } from '../prose/edit.ts';
import { movable } from '../prose/events.ts';
import { NODES, needle, type Fact, type Node } from '../prose/infer.ts';
import type { Row } from '../prose/parse.ts';
import { NAMES, weekday, type Head, type Part, type Sort, type Style } from '../prose/timeline.ts';
import { many } from '../util.ts';
import { visibleName } from '../vendor/responder/soc/ioc.ts';
import { fill, html, icon, type Html } from './html.ts';

/** What was clicked. at: a place in the text it belongs to. text: for who, the value. */
export type Act = (what: 'add' | 'fill' | 'sort' | 'more' | 'fold' | 'sign' | 'kind' | 'who' | 'drag' | 'grip' | 'when', at: number, e: MouseEvent, view: EditorView, text?: string) => void;
export interface Paint {
  act: Act; folds: number[];
  /** What is looked for in it: only the events that name it stay bright. */
  lit: string;
  /** It is only looked at, so there is nothing to add or to change. */
  still?: boolean;
  /** How many events or processes the rest of the note tells about, to start an empty one with. */
  more?(s: Style): number;
}
const ICON: Record<Sort, string> = { alert: 'warning', done: 'shield-check', run: 'code', web: 'globe-hemisphere-west', email: 'envelope-simple', file: 'file', user: 'user', host: 'monitor' };
const NODE: Record<Node, string> = { shell: 'terminal', script: 'code', browser: 'globe-hemisphere-west', office: 'note-pencil', mail: 'envelope-simple', system: 'gear-six', tool: 'crosshair', remote: 'arrow-square-out', dev: 'braces', thing: 'file', net: 'share-network', reg: 'key', service: 'pulse', task: 'clock-countdown', person: 'user', machine: 'monitor' };
export const nodeName = (n: Node): string => NODES.find(x => x[0] === n)![1];
const WHO: Record<Fact['kind'], [string, string]> = { user: ['user', 'Person'], host: ['monitor', 'Computer'], ip: ['share-network', 'IP address'], domain: ['globe-hemisphere-west', 'Domain'], file: ['file', 'File'], hash: ['fingerprint-simple', 'Hash'] };
const TITLE: Record<Style, [name: string, icon: string, add: string, hint: string, fill: string]> = {
  events: ['Timeline', 'timeline', 'Add an event', 'Time and what happened, such as 09:41 UTC User opened the attachment', 'event'],
  steps: ['Steps', 'list-checks', 'Add a step', 'What has to be done', ''],
  chain: ['Process tree', 'process-tree', 'Add a process', 'Program or command, such as powershell.exe -enc ...', 'process'],
};
const name = (k: Sort): string => NAMES.find(n => n[0] === k)![1];
/** Folding and looking for something change what is on the screen, never the text. */
export const look = StateEffect.define<string>(), looked = StateField.define<string>({ create: () => '', update: (v, tr) => { for (const e of tr.effects) if (e.is(look)) v = e.value; return v; } });

/** Everything here is a part of the text line it belongs to. A button takes its own click, and the cursor stays where it is. */
abstract class Bit extends WidgetType {
  abstract key: string; abstract tag: 'span' | 'div'; abstract cls: string; abstract draw(): Html | string; act?: Act;
  override eq(o: Bit): boolean { return o.key === this.key; }
  override toDOM(view: EditorView): HTMLElement {
    const e: HTMLElement = view.dom.ownerDocument.createElement(this.tag), { act } = this; e.className = this.cls; e.contentEditable = 'false'; const x = this.draw(); fill(e, typeof x === 'string' ? html`${x}` : x);
    e.addEventListener('mousedown', x => { const b = (x.target as Element).closest<HTMLElement>('button'); if (!b) return; x.preventDefault(); if (!view.hasFocus && !/^(?:who|fold|all)$/.test(b.dataset.tl ?? '')) view.focus(); }); // Obsidian has to see the press too, or a menu that is open stays. The focus comes before it writes: with the note open twice, Obsidian writes the last words again when a pane gets the focus and is changed at once
    e.addEventListener('pointerdown', x => { if (!x.button && !x.ctrlKey && (x.target as Element).closest('[data-tl=drag]')) { x.preventDefault(); act?.('drag', this.place(view, e), x, view); } });
    e.addEventListener('click', x => { const b = (x.target as Element).closest<HTMLElement>('[data-tl]'); if (!b) return; x.stopPropagation(); if (b.dataset.tl === 'drag') { if (!b.dataset.dragged) act?.('grip', this.place(view, e), x, view); delete b.dataset.dragged; return; } if (b.dataset.tl === 'all') { b.closest('.tl-who')!.classList.add('all'); view.requestMeasure(); } else act?.(b.dataset.tl as 'add', this.place(view, e), x, view, b.dataset.v); }); return e;
  }
  /** The place in the text it belongs to. */
  place(view: EditorView, e: HTMLElement): number { return view.posAtDOM(e); }
  override ignoreEvent(e: Event): boolean { return !!(e.target as Element).closest?.('button'); }
}
/** The sign in front: what kind of event, the number of a step, or what kind of program. With how long it took since the last one. */
class Sign extends Bit {
  key: string; tag = 'span' as const; cls = 'tl-front'; private readonly t: Part; private readonly still: boolean;
  constructor(t: Part, act: Act, still: boolean) { super(); this.t = t; this.act = act; this.still = still; this.key = ['front', t.style, t.kind, t.auto, t.done, t.marked, t.n, t.is, t.app, t.role, t.wait, t.late, !!t.day, t.long, still].join(); }
  draw(): Html {
    const { t } = this, pic = t.style === 'steps' ? t.done ? 'check' : '' : t.style === 'chain' ? t.is ? NODE[t.is] : t.marked ? 'warning' : t.app ? NODE[t.app] : 'app-window' : t.kind ? ICON[t.kind] : t.marked ? 'flag' : '', in1 = t.style === 'steps' && !t.done ? html`<span>${t.n}</span>` : pic ? icon(pic) : '';
    const say = t.style === 'steps' ? t.done ? 'Done. Open it again' : `Step ${t.n}. Tick it off` : t.style === 'chain' ? `${t.is ? nodeName(t.is) : t.role ?? (t.app ? nodeName(t.app) : 'Process')}${t.marked ? ', suspicious' : ''}. Change what it is` : t.kind ? `${name(t.kind)}${t.auto ? ', read from the words' : ''}. Change what kind it is` : 'Say what kind it is';
    return html`${t.wait && !t.day && !t.late ? html`<span class="tl-gap">${t.wait} later</span>` : t.late ? html`<span class="tl-gap late">Earlier than the one above</span>` : ''}${this.still ? html`<span class="tl-sign">${in1}</span>` : html`<button type="button" class="tl-sign" tabindex="-1" data-tl="sign" aria-label="${say}">${in1}</button>`}`;
  }
}
/** The label of an event nobody gave one: read from its words, or the room for one. */
class Tag extends Bit {
  key: string; tag = 'span' as const; cls = 'tl-tag'; private readonly kind?: Sort; private readonly still: boolean;
  constructor(kind: Sort | undefined, act: Act, still: boolean) { super(); this.kind = kind; this.act = act; this.still = still; this.key = `tag ${kind} ${still}`; }
  draw(): Html { const { kind: k } = this; return this.still ? html`<span class="tl-lb auto">${k ? name(k) : ''}</span>` : html`<button type="button" class="tl-lb auto ${k ? '' : 'none'}" tabindex="-1" data-tl="kind" title="${k ? 'Read from the words. Click to change it' : 'Say what kind it is'}">${k ? name(k) : 'Label'}</button>`; }
}
const badges = (L: string[]): Html | '' => L.length ? html`<span class="tl-hints">${L.map(h => html`<span class="tl-hint">${h}</span>`)}</span>` : '';
/** Above a command: which program it is, what it is for, and what is worth a look. */
class Program extends Bit {
  key: string; tag = 'span' as const; cls = 'tl-prog'; private readonly n: string; private readonly t: Part;
  constructor(n: string, t: Part) { super(); this.n = n; this.t = t; this.key = `prog ${n} ${t.role} ${t.hint?.join()}`; }
  draw(): Html { return html`<b>${visibleName(this.n)}</b>${this.t.role ? html`<span class="tl-role">${this.t.role}</span>` : ''}${badges(this.t.hint ?? [])}`; }
}
/** Behind the words: what kind of program it is when that is not above it, and the button that folds what is below it. */
class Tail extends Bit {
  key: string; tag = 'span' as const; cls = 'tl-tail'; private readonly t: Part; private readonly shut: boolean; private readonly more: boolean;
  constructor(t: Part, shut: boolean, more: boolean, act: Act) { super(); this.t = t; this.shut = shut; this.more = more; this.act = act; this.key = `tail ${t.under} ${t.bad} ${shut} ${more} ${more && [t.role, t.hint]}`; }
  draw(): Html { const { t, shut } = this, n = t.under ?? 0; return html`${this.more ? html`${t.role ? html`<span class="tl-role">${t.role}</span>` : ''}${badges(t.hint ?? [])}` : ''}${n ? html`<button type="button" class="tl-fold" tabindex="-1" data-tl="fold" aria-expanded="${String(!shut)}" aria-label="${shut ? 'Show what is under it' : 'Fold what is under it'}">${icon(shut ? 'caret-right' : 'caret-down')}${shut ? `${n} more` : ''}${shut && t.bad ? html`<b>${t.bad} suspicious</b>` : ''}</button>` : ''}`; }
}
/** At the end of the first line: the date and time of an event, and the grip to take it to another place. */
class Tools extends Bit {
  key: string; tag = 'span' as const; cls = 'tl-tools'; private readonly when: boolean; private readonly grip: boolean;
  constructor(when: boolean, grip: boolean, act: Act) { super(); this.when = when; this.grip = grip; this.act = act; this.key = `tools ${when} ${grip}`; }
  draw(): Html { return html`${this.when ? html`<button type="button" class="tl-when" tabindex="-1" data-tl="when" aria-label="Pick date and time">${icon('calendar-blank')}</button>` : ''}${this.grip ? html`<button type="button" class="tl-drag" tabindex="-1" data-tl="drag" aria-label="Drag to move">${icon('dots-six-vertical')}</button>` : ''}`; }
}
class Decoded extends Bit { key: string; tag = 'span' as const; cls = 'tl-plain'; private readonly t: string; constructor(t: string) { super(); this.t = t; this.key = `plain ${t}`; } draw(): Html { return html`<span class="tl-role">Decoded</span><span class="tl-code">${this.t.length > 600 ? `${this.t.slice(0, 600)}...` : this.t}</span>`; } }
class Hint extends Bit { key: string; tag = 'span' as const; cls = 'tl-ph'; private readonly t: string; constructor(t: string) { super(); this.t = t; this.key = `ph ${t}`; } draw(): string { return this.t; } }
/** Under the last one: the next one, or for an empty one what the note already tells. */
class Next extends Bit {
  key: string; tag = 'div' as const; cls: string; private readonly s: Style; private readonly n: number;
  constructor(s: Style, n: number, act: Act) { super(); this.s = s; this.n = n; this.act = act; this.cls = `socd tl-w tl-next tl-${s}`; this.key = `next ${s} ${n}`; }
  draw(): Html { const [, , add, , what] = TITLE[this.s]; return html`<button type="button" tabindex="-1" data-tl="add">${icon('plus')}<span>${add}</span></button>${this.n ? html`<button type="button" class="tl-fill" tabindex="-1" data-tl="fill">${icon('note-pencil')}<span>Fill from this note, ${many(this.n, what, what === 'process' ? 'processes' : `${what}s`)}</span></button>` : ''}`; }
  override place(view: EditorView, e: HTMLElement): number { const p = view.posAtDOM(e); return view.state.sliceDoc(Math.max(0, p - 1), p) === '\n' ? p - 1 : p; }
  override get estimatedHeight(): number { return 44; }
}
const short = (f: Fact): string => f.kind === 'hash' ? `${f.value.slice(0, 8)}...${f.value.slice(-4)}` : f.value;
/** The heading, in the place of the hidden line: what it is, how much there is, and who and what is in it. */
export class Title extends Bit {
  key: string; tag = 'span' as const; cls = 'socd tl-w tl-title'; readonly h: Head; private readonly lit: string; private readonly still: boolean;
  constructor(h: Head, act: Act, lit = '', still = false) { super(); this.h = h; this.act = act; this.lit = lit; this.still = still; this.key = `title ${JSON.stringify(h)} ${lit} ${still}`; }
  draw(): Html {
    const { h, lit } = this, [title, pic] = TITLE[h.style], b = (what: string, i: string, label: string): Html => html`<button type="button" class="ib" tabindex="-1" data-tl="${what}" aria-label="${label}">${icon(i)}</button>`;
    const more = h.empty ? '' : h.style === 'steps' ? `${h.done} of ${h.count} done` : [h.style === 'chain' ? many(h.count, 'process', 'processes') : `${many(h.count, 'event')}${h.over ? ` over ${h.over}` : ''}`, h.style === 'chain' ? '' : h.marked ? many(h.marked, 'key event') : '', h.style === 'events' && h.zone ? h.zone : ''].filter(Boolean).join(' · ');
    return html`<span class="tl-hl">${icon(pic)}<b>${title}</b><span class="tl-more">${more}</span>${h.style === 'chain' && h.marked ? html`<span class="tl-more bad">${h.marked} suspicious</span>` : ''}${h.style === 'chain' && h.look ? html`<span class="tl-more look">${h.look} worth a look</span>` : ''}${h.style === 'steps' && !h.empty ? html`<span class="tl-bar" aria-hidden="true"><i style="width:${h.count ? Math.round(h.done / h.count * 100) : 0}%"></i></span>` : ''}${h.mixed && !this.still ? html`<button type="button" class="lk" tabindex="-1" data-tl="sort">Sort by time</button>` : ''}<span class="sp"></span>${this.still ? '' : b('add', 'plus', TITLE[h.style][2])}${b('more', 'dots-three-vertical', 'More')}</span>${h.who.length ? html`<span class="tl-who ${h.who.length > 6 ? 'cut' : ''}">${h.who.map(f => { const v = f.value.toLowerCase(); return html`<button type="button" tabindex="-1" data-tl="who" data-v="${v}" aria-pressed="${String(lit === v)}" title="${WHO[f.kind][1]}: ${f.value}. Click to show where it is">${icon(WHO[f.kind][0])}<span>${short(f)}</span></button>`; })}${h.who.length > 6 ? html`<button type="button" class="tl-rest" tabindex="-1" data-tl="all">${h.who.length - 6} more</button>` : ''}</span>` : ''}`;
  }
  override ignoreEvent(): boolean { return true; }
  /** The same heading, drawn again: when all names are shown they stay. */
  override updateDOM(e: HTMLElement): boolean { const all = !!e.querySelector('.tl-who.all'); fill(e, this.draw()); if (all) e.querySelector('.tl-who')?.classList.add('all'); return true; }
}

/** The lines of a process tree, next to one process. The way to a suspicious one is red. */
function branches({ past, hangs }: NonNullable<Part['tree']>, depth: number): string {
  const bit = (bad: boolean, level: number, y: string, w: string, h: string): string => { const c = bad ? 'var(--crit)' : 'var(--rail)'; return `linear-gradient(${c},${c}) calc(var(--st)*${level} + var(--bx)) ${y}/${w} ${h} no-repeat`; };
  const L = hangs ? [bit(hangs === 'bad' || hangs === 'side', depth - 1, '0px', '2px', 'calc(var(--mid) + 1px)'), bit(hangs === 'bad', depth - 1, 'calc(var(--mid) - 1px)', 'var(--bw)', '2px')] : []; L.push(...past.map(([l, bad]) => bit(bad, l, '0px', '2px', '100%'))); return L.length ? `--tree:${L.join(',')};` : '';
}
/** The rows that are folded away. */
export function hiddenBy(d: Doc, folds: number[]): Set<Row> { const out = new Set<Row>(); for (const p of folds) { const k = rowOf(d, p), x = d.rows[k]; for (let i = k + 1; d.rows[i]?.tl && !d.rows[i].tl!.head && (d.rows[i].kind !== 'li' || d.rows[i].depth > x.depth); i++) out.add(d.rows[i]); } return out; }
const own = (t: Part): boolean => !t.fact && !!(t.top || (t.style === 'chain' && t.tree && t.card && t.card !== 'mid' && t.card !== 'end'));
/** The attributes of the line a row is on. */
export function lineOf(r: Row, d: Doc, gone: boolean, shut: boolean, off: boolean): { cls: string; css: string } {
  const t = r.tl!, h = d.rows.slice(0, d.rows.indexOf(r)).reverse().find(x => x.tl?.head)?.tl!.head, on = own(t), mark = r.kind === 'li' && r.mark !== '•';
  return { cls: `${mark ? 'tl-mk ' : ''}socd tl-row tl-${t.style} tl-${t.card ?? 'free'}${on ? ' tl-top' : ''}${r.kind === 'gap' ? ' tl-air' : ''}${r.kind === 'li' && !on && !(t.top && t.fact) ? ' tl-dot' : ''}${t.fact ? t.top ? ' tl-facts' : ' tl-fact' : ''}${t.rail ? ` tl-rail-${t.rail}` : ''}${t.kind ? ` tl-k-${t.kind}` : ''}${t.done ? ' tl-done' : ''}${t.marked ? t.style === 'chain' ? ' tl-bad' : ' tl-key' : ''}${t.long ? ' tl-long' : ''}${t.day ? ' tl-dated' : ''}${(t.wait && !t.day) || t.late ? ' tl-wait' : ''}${on && t.style === 'events' && !t.time ? ' tl-untimed' : ''}${gone ? ' tl-gone' : ''}${shut ? ' tl-folded' : ''}${off ? ' tl-off' : ''}`,
    css: `${mark ? `--m:"${r.mark}";` : ''}--d:${t.style === 'chain' ? `${t.level};--deep:${Math.max(1, h?.deep ?? 1)}` : Math.min(4, t.level ?? 0)};--tw:${(t.style === 'events' || t.fact) && t.wide ? (t.wide + (t.fact ? 1.2 : .55)).toFixed(2) : 0}em;--lw:${h?.tags && t.style === 'events' ? 5.9 : 0}em;${t.tree ? branches(t.tree, t.level ?? 0) : ''}` };
}
const TIME = Decoration.mark({ class: 'tl-tm' }), ZONE = Decoration.mark({ class: 'tl-zn' }), LABEL = Decoration.mark({ class: 'tl-lb own' }), BOLD = Decoration.mark({ class: 'tl-nm' }), IS = Decoration.mark({ class: 'tl-is' }), COLON = Decoration.mark({ class: 'tl-co' }), NAME = Decoration.mark({ class: 'tl-exe' }), COMMAND = Decoration.mark({ class: 'tl-cmd' }), HIT = Decoration.mark({ class: 'tl-hit' });
/** With a word in front of it, such as "On", the day begins at that word. Days, times and labels are drawn around everything else, also around bold ones, or a click in a bold time would go to its end. */
export const around = (d: Doc): Range<Decoration>[] => d.rows.flatMap(({ at, tl: t }) => !t || t.head ? [] : [...(t.day ? [Decoration.mark({ class: 'tl-day', attributes: { 'data-day': [weekday(d.text.slice(...t.day)), t.wait && !t.late ? `${t.wait} later` : ''].filter(Boolean).join(' · '), 'data-slim': t.wait && !t.late ? `+${t.wait}` : weekday(d.text.slice(...t.day)) } }).range(at, t.day[1])] : []), ...(t.time ? [TIME.range(...t.time)] : []), ...(t.isAt ? [IS.range(...t.isAt)] : []), ...(t.label ? [(t.tag ? LABEL : BOLD).range(...t.label)] : [])]);
/** Everything about the timelines in a text, except the days and times. */
export function rowsOf(d: Doc, p: Paint): Range<Decoration>[] {
  const out: Range<Decoration>[] = [], still = !!p.still, go = still ? new Set<Row>() : movable(d), put = (w: WidgetType, at: number, side: number): void => { out.push(Decoration.widget({ widget: w, side }).range(at)); };
  d.rows.forEach((r, i) => {
    const t = r.tl; if (!t || t.head) return; const on = own(t), empty = on && r.at === r.to, shut = p.folds.includes(r.from), h = d.rows.slice(0, i).reverse().find(x => x.tl?.head)!.tl!.head!;
    if (on) put(new Sign(t, p.act, still), r.at, -3); if (empty && !still) put(new Hint(TITLE[t.style][3]), r.to, 1);
    if (on && t.style === 'events' && h.tags && !t.tag && !empty) put(new Tag(t.auto ? t.kind : undefined, p.act, still), t.label && !t.tag ? t.label[0] : t.text ?? r.at, -2);
    const over = !!t.name && !!t.code && (t.name[0] > t.code[0] + 1 || t.name[1] < t.code[1] - 1); if (over) put(new Program(d.text.slice(...t.name!), t), r.at, -1); if (t.name) out.push(NAME.range(...t.name)); if (t.code) out.push(COMMAND.range(...t.code)); if (t.zone && t.zone[1] > t.zone[0]) out.push(ZONE.range(...t.zone)); if (t.tag) out.push(COLON.range(t.label![1] - 1, t.label![1]));
    if (t.under || (!over && (t.role || t.hint?.length))) put(new Tail(t, shut, !over, p.act), r.to, 2); if (t.plain) put(new Decoded(t.plain), r.to, 3);
    if (!still && r.kind === 'li' && !t.fact && (t.top || t.style === 'chain')) { const when = t.style === 'events', grip = go.has(r); if (when || grip) put(new Tools(when, grip, p.act), r.to, 4); }
    const next = d.rows[i + 1]; if (!still && (!next?.tl || next.tl.head)) { const at = past(d.text, r), last = at >= d.text.length; out.push(Decoration.widget({ widget: new Next(t.style, h.empty ? p.more?.(t.style) ?? 0 : 0, p.act), side: last ? 5 : -5, block: true }).range(last ? at : at + 1)); } // in front of the next line, not behind this one: there the browser takes an empty line below for a part of what is typed
  });
  if (p.lit) for (const m of d.text.matchAll(needle(p.lit))) { const r = d.rows[rowOf(d, m.index)]; if (r.tl && !r.tl.head && m.index >= r.at && m.index + m[0].length <= r.to) out.push(HIT.range(m.index, m.index + m[0].length)); }
  return out;
}
/** The rows that do not name what is looked for: a bullet with everything under it counts as one. Another timeline that does not have it stays as it is. */
export function dimmed(d: Doc, lit: string): Set<Row> {
  const out = new Set<Row>(); if (!lit) return out; let group: Row[] = [], all: Row[][] = []; const has = (g: Row[]): boolean => g.some(r => d.text.slice(r.at, r.to).search(needle(lit)) >= 0), end = (): void => { if (group.length) all.push(group); group = []; if (all.some(has)) for (const g of all) if (!has(g)) for (const r of g) out.add(r); all = []; };
  for (const r of d.rows) { if (!r.tl || r.tl.head) { end(); continue; } if (own(r.tl) && group.length) { all.push(group); group = []; } group.push(r); } end(); return out;
}
/** When there is little room the times and labels go in the line with the words. How much there is also says how far a deep process tree can move in. */
export const SLIM = 520;
export const fit = (v: EditorView): void => { const w = v.contentDOM.clientWidth, s = w < SLIM, px = `${w}px`; if (w && v.scrollDOM.style.getPropertyValue('--tl-w') !== px) { v.scrollDOM.style.setProperty('--tl-w', px); v.requestMeasure(); } if ((v.scrollDOM.dataset.tl === 'slim') !== s) { if (s) v.scrollDOM.dataset.tl = 'slim'; else delete v.scrollDOM.dataset.tl; v.requestMeasure(); } };
