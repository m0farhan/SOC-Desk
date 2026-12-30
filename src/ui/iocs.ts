/** The indicators of a ticket: add, copy, look up, edit and remove them. The same in the window, in the side panel and for a case that is not added yet. */
import { TYPES, addition, change, fromText, inText, keyOf, real, removal, shown, typeFor, type Change, type Ioc } from '../cases/iocs.ts';
import type { Undo } from '../cases/store.ts';
import { ownedBy } from '../lookup/ioc.ts';
import { many } from '../util.ts';
import { type Option, pick } from './bits.ts';
import type { Desk } from './desk.ts';
import { type Html, btn, html, icon, raw } from './html.ts';

/** What this section needs from the ticket it is in. */
export interface Owner {
  readonly d: Desk;
  list(): Ioc[];
  /** The text that may hold more of them. */
  text(): string;
  /** Saves a change and gives the way back, or null when it could not be saved. next: what gets the focus when the thing that had it is gone. */
  save(c: Change, next?: string): Promise<Undo | null>;
  draw(next?: string): void;
  /** Goes to the Lookup screen. Missing while the case is not added yet, because that would close it. */
  lookUp?(value: string): unknown;
}
const word = (t: string): string => TYPES[t]?.[0] ?? t, sign = (t: string): Html => icon(TYPES[t]?.[1] ?? 'question'), cut = (v: string): string => v.length > 110 ? `${v.slice(0, 107)}...` : v;

export class Iocs {
  private readonly o: Owner; private typed = ''; private said = ''; private edit: (Ioc & { was: Ioc }) | null = null;
  readonly does: Record<string, (a: string, el: HTMLElement) => unknown>;
  constructor(o: Owner) {
    this.o = o; const { d } = o, with_ = (f: (i: Ioc, el: HTMLElement) => unknown) => (a: string, el: HTMLElement): unknown => { const i = o.list().find(x => keyOf(x) === a); return i && f(i, el); };
    this.does = {
      iocadd: () => this.add(), iocfound: (_, el) => this.offer(el), iocsave: () => this.keep(), ioccancel: () => this.leave(), iocall: () => d.copy(o.list().map(shown).join('\n'), `${many(o.list().length, 'indicator')} copied, made safe`),
      ioccopy: with_(i => d.copy(shown(i), 'Copied, made safe')), ioclook: with_(i => o.lookUp?.(real(i.value))), iocmore: with_((i, el) => this.more(i, el)),
    };
  }
  /** Indicators in the note that are not in the list yet. */
  found(): Ioc[] { return inText(this.o.text(), this.o.list(), this.o.d.s.own); }

  html(): Html {
    const L = this.o.list(), n = this.found().length;
    return html`<section class="iocs" aria-label="Indicators"><header><h3>Indicators${L.length ? html` <span class="dim num">${L.length}</span>` : ''}</h3>${n ? html`<button type="button" class="lk sm hasmenu" data-do="iocfound" data-k="ioc-found" aria-haspopup="menu" aria-expanded="false"><span>${n} found<span class="far"> in the ${this.o.lookUp ? 'note' : 'text'}</span></span>${icon('caret-down')}</button>` : ''}${L.length > 1 ? html`<button type="button" class="ib" data-do="iocall" data-k="ioc-all" aria-label="Copy all, made safe">${icon('copy')}</button>` : ''}</header>
${L.length ? html`<ul>${L.map(i => this.edit && keyOf(this.edit.was) === keyOf(i) ? this.form(this.edit) : this.row(i))}</ul>` : ''}<div class="iocadd"><textarea class="box" rows="1" data-k="ioc-add" aria-label="Add indicators" placeholder="Add an IP, domain, URL or hash" spellcheck="false">${this.typed}</textarea>${btn('Add', 'iocadd')}</div>${this.said ? html`<p class="dim sm" role="status">${this.said}</p>` : ''}</section>`;
  }
  private row(i: Ioc): Html {
    const k = keyOf(i), v = shown(i), ours = ownedBy(real(i.value), this.o.d.s.own), b = (act: string, sign: string, label: string, c = ''): Html => html`<button type="button" class="ib ${c}" data-do="${act}" data-a="${k}" data-k="${act}-${k}" aria-label="${label}"${c ? raw(' aria-haspopup="menu" aria-expanded="false"') : ''}>${icon(sign)}</button>`;
    return html`<li class="ioc" data-ioc="${k}"><span title="${word(i.type)}">${sign(i.type)}<span class="vh">${word(i.type)}: </span></span><div><span class="v ${i.type === 'hash' ? 'mono' : ''} ${v.length > 110 ? 'long' : ''}"${v.length > 110 ? html` title="${v}"` : ''}>${v}</span>${ours ? raw(' <span class="ours">Ours</span>') : ''}${i.note ? html`<p class="dim sm">${i.note}</p>` : ''}</div><span class="iact">${b('ioccopy', 'copy', 'Copy, made safe')}${ours || !this.o.lookUp ? '' : b('ioclook', 'magnifying-glass', 'Look up')}${b('iocmore', 'dots-three-vertical', `More for ${cut(v)}`, 'hasmenu')}</span></li>`;
  }
  private form(e: Ioc): Html {
    const types: Option[] = [...Object.entries(TYPES).map(([k, [t]]): Option => [k, t]), ...(e.type in TYPES ? [] : [e.type])];
    return html`<li class="iocedit"><textarea class="box ${e.type === 'hash' ? 'mono' : ''}" rows="1" data-ie="value" data-k="ioc-value" aria-label="Indicator" spellcheck="false">${e.value}</textarea><textarea class="box" rows="1" data-ie="note" data-k="ioc-note" aria-label="Note" placeholder="Note, such as what it did">${e.note}</textarea><div>${pick('type', types, e.type, 'Type', { attr: 'ie', c: 'edged' })}${btn('Cancel', 'ioccancel', { c: 'small' })}${btn('Save', 'iocsave', { c: 'small main' })}</div></li>`;
  }

  /** Adds what is in the box. What was not understood stays in it. */
  private async add(): Promise<void> {
    const { o } = this, was = this.typed, { add, twice, odd } = fromText(was, o.list()); if (!was.trim()) return;
    if (add.length || twice.length) this.typed = odd.join('\n');
    this.said = [!add.length && twice.length ? `${twice.length > 1 ? 'These are' : `${cut(shown(twice[0]))} is`} already in the list.` : '', odd.length ? `${odd.length > 1 ? 'These were' : 'This was'} not recognised. Check for typing mistakes.` : !add.length && !twice.length ? 'That is not an IP, domain, URL, hash or email address.' : ''].filter(Boolean).join(' ');
    if (!add.length) return o.draw(); const undo = await o.save(addition(add)); if (!undo) { this.typed = [was, this.typed].filter(Boolean).join('\n'); return o.draw(); } if (add.length > 1) o.d.toast(`${add.length} indicators added`, undo);
  }
  /** The ones that are in the text of the note, to add with a click. */
  private offer(from: HTMLElement): void {
    const { o } = this, { d } = o, put = async (L: Ioc[]): Promise<void> => { const undo = await o.save(addition(L)); if (!undo) return; if (!this.found().length) { d.closeMenu(); d.focusKey('ioc-add'); } if (L.length > 1) d.toast(`${L.length} indicators added`, undo); };
    d.menu(from, () => { const L = this.found(); return [L.length > 1 && { t: `Add all ${L.length}`, i: 'plus', go: () => put(L) }, L.length > 1 && '-', ...L.map(i => ({ t: cut(shown(i)), html: sign(i.type), stay: true, go: () => put([i]) }))]; }, 'Add from the note');
  }
  private more(i: Ioc, from: HTMLElement): void {
    const { o } = this, { d } = o;
    d.menu(from, [real(i.value) !== shown(i) && { t: 'Copy the real value', i: 'copy', go: () => d.copy(real(i.value), 'Copied as it really is') }, { t: i.note ? 'Edit' : 'Edit or add a note', i: 'note-pencil', go: () => { this.edit = { ...i, value: shown(i), was: i }; o.draw(); d.focusKey('ioc-note'); } }, { t: 'Remove', i: 'trash', go: async () => { const undo = await o.save(removal(i), 'ioc-add'); if (undo) d.toast(`${cut(shown(i))} removed`, undo); } }], `Actions for ${shown(i)}`);
  }
  /** Saves the row that is being edited. A value that was not touched stays exactly as it is in the note. */
  private async keep(): Promise<void> {
    const { o, edit: e } = this; if (!e) return; const v = real(e.value.trim()), same = v === real(e.was.value); if (!v) return o.d.toast('An indicator needs a value');
    const now: Ioc = { type: same || e.type !== e.was.type ? e.type : typeFor(v) || e.type, value: same ? e.was.value : v, note: e.note.trim() }, k = keyOf(now); if (!same && k !== keyOf(e.was) && o.list().some(i => keyOf(i) === k)) return o.d.toast('That one is already in the list');
    this.edit = null; if (now.type === e.was.type && now.value === e.was.value && now.note === e.was.note) return o.draw(`iocmore-${k}`); if (!await o.save(change(e.was, now), `iocmore-${k}`)) { this.edit = e; o.draw('ioc-value'); }
  }
  private leave(): void { const next = this.edit ? `iocmore-${keyOf(this.edit.was)}` : ''; this.edit = null; this.o.draw(next); }

  /* ── the ticket passes on what happens in here. true: it was for this section ── */
  input(t: HTMLTextAreaElement): boolean {
    if (t.dataset.ie && this.edit) { this.edit[t.dataset.ie as 'value' | 'note' | 'type'] = t.value; return true; } if (t.dataset.k !== 'ioc-add') return false;
    this.typed = t.value; if (this.said) { this.said = ''; t.closest('.iocs')?.querySelector('[role=status]')?.remove(); } return true;
  }
  key(e: KeyboardEvent): boolean { const t = e.target as HTMLElement; if (e.key !== 'Enter' || e.shiftKey || !t.matches('textarea')) return false; if (t.dataset.k === 'ioc-add') void this.add(); else if (t.dataset.ie) void this.keep(); else return false; return true; }
  /** Escape stops editing a row, or empties the box for new ones. */
  escape(): boolean { if (this.edit) { this.leave(); return true; } if (!this.typed || (this.o.d.root.doc.activeElement as HTMLElement | null)?.dataset.k !== 'ioc-add') return false; this.typed = this.said = ''; this.o.draw(); return true; }
  /** Something is typed that is not in the list yet. */
  get unsaved(): boolean { return !!this.edit || !!this.typed.trim(); }
  /** The ticket is closing: whatever was typed and not saved yet is saved now. */
  async flush(): Promise<void> { const row = this.edit ? this.keep() : null; if (this.o.lookUp) await row; if (fromText(this.typed, this.o.list()).add.length) await this.add(); await row; } // a new case is made from what is in its list right after this is called, so there it does not wait for the row
}
