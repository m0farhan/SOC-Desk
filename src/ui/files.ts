/** The attachments of a ticket: pictures and documents that are dropped on it, pasted or chosen. They are kept in the vault and listed in the note. */
import { Modal, type App, type TFile } from 'obsidian';
import { extOf, listed, sortOf } from '../cases/files.ts';
import type { CaseStore, Undo } from '../cases/store.ts';
import { iso, many } from '../util.ts';
import type { Desk } from './desk.ts';
import { type Html, html, icon } from './html.ts';

/** What this section needs from the ticket it is in. */
export interface Owner {
  readonly d: Desk;
  store(): CaseStore;
  /** The note, or '' while it is not added yet. Files wait in held() until then. */
  path(): string;
  held(): File[];
  /** Everything written in the note. */
  text(): string;
  /** Runs a change of the note, reads it again and offers Undo. */
  run(job: () => Promise<Undo>, message: string): Promise<void>;
  draw(): void;
  /** Saves and closes the ticket, because something else is opened. */
  leave(): Promise<void>;
}
const MOST = 100 * 2 ** 20;
const size = (n: number): string => n < 1024 ? `${n} B` : n < 2 ** 20 ? `${Math.round(n / 1024)} KB` : `${(n / 2 ** 20).toFixed(1)} MB`;
/** Obsidian can do these two, but does not list them for plugins. */
type Shell = App & { showInFolder?(path: string): void; openWithDefaultApp?(path: string): void };

export class Files {
  private readonly o: Owner; private readonly urls = new Map<File, string>(); readonly does: Record<string, (a: string, el: HTMLElement) => unknown>;
  constructor(o: Owner) {
    this.o = o; this.does = { fileadd: (_, el) => this.choose(el), fileopen: (a, el) => this.open(a, el), filemore: (a, el) => this.more(a, el) };
  }
  private list(): { ref: string; file: TFile | null }[] { const p = this.o.path(); return p ? this.o.store().files(p, this.o.text()) : []; }
  html(): Html {
    const { o } = this, L = this.list(), H = o.held(), n = L.length + H.length, thumb = (src: string, name: string, k: string): Html => html`<button type="button" class="shot" data-do="fileopen" data-a="${k}" data-k="file-${k}" aria-label="Look at ${name}"><img src="${src}" alt="" loading="lazy" draggable="false"></button>`;
    const row = (k: string, name: string, about: string, src = ''): Html => html`<div class="file">${src ? thumb(src, name, k) : html`<span class="ext" aria-hidden="true">${extOf(name).slice(0, 4) || icon('file')}</span>`}<button type="button" class="g" data-do="fileopen" data-a="${k}" data-k="fname-${k}" title="${name}"><span class="cut">${name}</span><span class="dim sm">${about}</span></button><button type="button" class="ib hasmenu" data-do="filemore" data-a="${k}" data-k="filemore-${k}" aria-haspopup="menu" aria-expanded="false" aria-label="More for ${name}">${icon('dots-three-vertical')}</button></div>`;
    return html`<section class="tbox fbox"><h3 class="th">Attachments<span class="num">${n || ''}</span><button type="button" class="btn quiet" data-do="fileadd" data-k="fileadd" aria-label="Attach files">${icon('paperclip')}Attach</button></h3>${n ? html`<div class="files">${L.map(({ ref, file: f }) => f ? row(ref, f.name, size(f.stat.size), sortOf(f.extension) === 'picture' ? o.d.app.vault.getResourcePath(f) : '') : row(ref, ref.replace(/^.*\//, ''), 'Not in the vault any more'))}${H.map((f, i) => row(`+${i}`, f.name, `${size(f.size)}, saved when you add it`, sortOf(extOf(f.name)) === 'picture' ? this.url(f) : ''))}</div>` : ''}<p class="drop dim sm">Drop pictures or documents here, or paste a screenshot.</p></section>`;
  }
  private url(f: File): string { let u = this.urls.get(f); if (!u) this.urls.set(f, u = URL.createObjectURL(f)); return u; }
  private free(f: File): void { const u = this.urls.get(f); if (u) URL.revokeObjectURL(u); this.urls.delete(f); }
  private over = false;
  /** The ticket is closed for good. */
  end(): void { this.over = true; for (const f of [...this.urls.keys()]) this.free(f); }

  private choose(el: HTMLElement): void { const i = el.doc.createElement('input'); i.type = 'file'; i.multiple = true; i.addEventListener('change', () => void this.take([...i.files ?? []])); i.click(); }
  /** Adds files, from wherever they came. A folder is not a file, and has no type and hardly a size. */
  async take(all: File[]): Promise<void> {
    const { o } = this, big = all.filter(f => f.size > MOST), L = all.filter(f => f.size <= MOST).map(f => /^image\.\w+$/i.test(f.name) ? new File([f], `Screenshot ${iso(Date.now() - new Date().getTimezoneOffset() * 6e4).slice(0, 19).replace('T', ' ').replace(/:/g, '.')}.${extOf(f.name)}`, { type: f.type }) : f); // every pasted picture is called image.png
    if (big.length) o.d.fail(new Error(`${big.map(f => f.name).join(', ')} not attached. The limit is 100 MB for each file.`)); if (!L.length) return; // a notice of its own, because the next message takes the place of the last one
    if (!o.path()) { o.held().push(...L); o.draw(); this.ready = Promise.all([this.ready, ...L.map(f => this.keep(f))]).then(() => undefined); await this.ready; if (!this.over) o.draw(); return; }
    const read: { name: string; data: ArrayBuffer }[] = []; for (const f of L) try { read.push({ name: f.name, data: await f.arrayBuffer() }); } catch { this.unread(f); } if (!read.length) return;
    await o.run(() => o.store().attach(o.path(), read), read.length > 1 ? `${many(read.length, 'file')} attached` : `${read[0].name} attached`);
  }
  /** Done when every waiting file has been read. */
  ready: Promise<void> = Promise.resolve();
  private unread(f: File): void { this.o.d.fail(new Error(`${f.name} could not be read, so it was not attached. A folder has to be zipped first.`)); }
  /** Puts a copy of a waiting file in its place. The file itself can be moved, changed or deleted before the ticket is added, and then nothing could read it any more. */
  private async keep(f: File): Promise<void> {
    let copy: File[] = []; try { copy = [new File([await f.arrayBuffer()], f.name, { type: f.type })]; } catch { if (this.o.held().includes(f)) this.unread(f); } const H = this.o.held(), i = H.indexOf(f); if (i >= 0) H.splice(i, 1, ...copy); this.free(f);
  }
  /** Listens for files that are dropped or pasted anywhere on the ticket. */
  watch(el: HTMLElement): void {
    const has = (e: DragEvent): boolean => !!e.dataTransfer?.types.includes('Files'), off = (): void => el.classList.remove('taking'); let n = 0;
    el.addEventListener('dragenter', e => { if (has(e)) { n++; el.classList.add('taking'); } }); el.addEventListener('dragleave', e => { if (has(e) && --n <= 0) { n = 0; off(); } });
    el.addEventListener('dragover', e => { if (!has(e)) return; e.preventDefault(); e.stopPropagation(); e.dataTransfer!.dropEffect = 'copy'; }, true);
    el.addEventListener('drop', e => { if (!has(e)) return; e.preventDefault(); e.stopPropagation(); n = 0; off(); void this.take([...e.dataTransfer!.files]); }, true);
    el.addEventListener('paste', e => { const F = [...e.clipboardData?.files ?? []]; if (!F.length || e.clipboardData!.getData('text/plain').trim()) return; e.preventDefault(); e.stopPropagation(); void this.take(F); }, true); // text copied from Excel or Word comes with a picture of itself, and then the text is meant
  }

  private async open(a: string, el: HTMLElement): Promise<void> {
    const { o } = this, app = o.d.app as Shell, menu = (): void => this.more(a, el.closest('.file')?.querySelector<HTMLElement>('[data-do=filemore]') ?? el);
    if (a.startsWith('+')) { const f = o.held()[+a.slice(1)]; if (f && sortOf(extOf(f.name)) === 'picture') new Shot(app, this.url(f), f.name).open(); else if (f) menu(); return; }
    const f = this.list().find(x => x.ref === a)?.file; if (!f) return o.d.toast('That file is not in the vault any more'); const kind = sortOf(f.extension);
    if (kind === 'picture') return new Shot(app, app.vault.getResourcePath(f), f.name).open(); if (kind === 'inside') return this.show(f); menu();
  }
  private async show(f: TFile): Promise<void> { const { workspace: w } = this.o.d.app; await this.o.leave(); const l = w.getLeaf('tab'); await l.openFile(f); w.setActiveLeaf(l, { focus: true }); }
  private more(a: string, from: HTMLElement): void {
    const { o } = this, { d } = o, app = d.app as Shell; if (a.startsWith('+')) { const i = +a.slice(1), was = o.held()[i]?.name; return d.menu(from, [{ t: 'Remove', i: 'trash', go: () => { if (o.held()[i]?.name === was) for (const f of o.held().splice(i, 1)) this.free(f); o.draw(); } }], 'Actions for the file'); }
    const f = this.list().find(x => x.ref === a)?.file, kind = f ? sortOf(f.extension) : 'other', mine = listed(o.text()).has(a), name = f?.name ?? a;
    d.menu(from, [!!f && (kind === 'picture' || kind === 'inside') && { t: 'Open in a tab', i: 'arrow-square-out', go: () => this.show(f) }, !!f && kind === 'paper' && !!app.openWithDefaultApp && { t: 'Open in its own app', i: 'arrow-square-out', go: () => app.openWithDefaultApp!(f.path) }, !!f && !!app.showInFolder && { t: 'Show in folder', i: 'file', go: () => app.showInFolder!(f.path) }, ...(f && kind === 'other' ? [{ p: 'Not opened from here, because this kind of file can run something.' }] : []),
      ...(mine ? [{ t: 'Remove', i: 'trash', go: () => o.run(() => o.store().detach(o.path(), a), `${name} removed`) }] : [{ p: 'It is in the text of the note. Take it out there to remove it.' }])], `Actions for ${name}`);
  }
}
/** A picture, as large as the window allows. A click or Escape closes it. */
class Shot extends Modal {
  constructor(app: App, src: string, name: string) { super(app); this.modalEl.addClass('socd-shot'); this.modalEl.setAttr('aria-label', name); this.contentEl.createEl('img', { attr: { src, alt: name } }).addEventListener('click', () => this.close()); this.contentEl.createEl('p', { text: name }); }
}
