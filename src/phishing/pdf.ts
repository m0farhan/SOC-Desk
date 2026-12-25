/**
 * Draws a PDF page by page as a picture, with the PDF reader that is part of Obsidian. Scripts, forms that send data and anything that starts by itself
 * are never run: only the drawing part of the reader is used. Fonts from the file are drawn as shapes and are not added to Obsidian.
 */
import { loadPdfJs } from 'obsidian';
import { reason } from '../util.ts';

export interface PageLink { url: string; left: number; top: number; width: number; height: number }
/** width is how wide the page is on screen. */
export interface Drawn { key: string; canvas: HTMLCanvasElement; links: PageLink[]; width: number }
interface Viewport { width: number; height: number; convertToViewportRectangle(r: number[]): number[] }
interface PdfPage { getViewport(o: { scale: number }): Viewport; render(o: object): { promise: Promise<void>; cancel(): void }; getAnnotations(o: object): Promise<{ subtype?: string; url?: string; unsafeUrl?: string; rect?: number[] }[]>; cleanup(): void }
interface PdfDoc { numPages: number; getPage(n: number): Promise<PdfPage> }
interface Task { promise: Promise<PdfDoc>; destroy(): Promise<void>; onPassword?: (answer: (p: string) => void, why: number) => void }
const HOME = '/lib/pdfjs/', PIXELS = 16_000_000;

export class Pdf {
  state: 'opening' | 'locked' | 'ready' | 'failed' = 'opening'; why = '';
  page = 1; pages = 0;
  /** 0 fits the page to the width of the pane. 1 is the size on paper. */
  zoom = 0; now = 1;
  /** What was drawn last, so going back to this tab does not draw it again. */
  shown: Drawn | null = null;
  private doc: PdfDoc | null = null; private task: Task | null = null; private answer: ((p: string) => void) | null = null; private busy: { cancel(): void } | null = null; private closed = false;
  private readonly changed: () => void;
  constructor(bytes: Uint8Array, changed: () => void) { this.changed = changed; void this.open(bytes); }

  private async open(bytes: Uint8Array): Promise<void> {
    try {
      const lib = await loadPdfJs() as { getDocument(o: object): Task }; if (this.closed) return;
      const task = this.task = lib.getDocument({ data: bytes.slice(), isEvalSupported: false, enableXfa: false, disableFontFace: true, verbosity: 0, cMapUrl: `${HOME}cmaps/`, cMapPacked: true, standardFontDataUrl: `${HOME}standard_fonts/`, wasmUrl: `${HOME}wasm/`, iccUrl: `${HOME}iccs/` });
      task.onPassword = (answer, why) => { this.answer = answer; this.state = 'locked'; this.why = why === 2 ? 'That password did not open it.' : ''; this.changed(); };
      this.doc = await task.promise; this.pages = this.doc.numPages; this.state = 'ready'; this.why = '';
    } catch (e) { this.state = 'failed'; this.why = reason(e); }
    if (!this.closed) this.changed();
  }
  unlock(password: string): void { const f = this.answer; if (!f) return; this.answer = null; this.state = 'opening'; this.changed(); f(password); }

  /** Draws the current page for a pane of this width. Null when something newer was asked for in the meantime. */
  async draw(room: number, dpr: number): Promise<Drawn | null> {
    const { doc, page: n, zoom } = this, key = `${n}|${zoom}|${zoom ? '' : room}|${dpr}`; if (!doc) return null; if (this.shown?.key === key) return this.shown;
    this.busy?.cancel(); const page = await doc.getPage(n), one = page.getViewport({ scale: 1 }), css = zoom ? zoom * 96 / 72 : room / one.width, scale = Math.min(css * dpr, Math.sqrt(PIXELS / (one.width * one.height)));
    const view = page.getViewport({ scale }), canvas = createEl('canvas'); canvas.width = Math.max(1, Math.floor(view.width)); canvas.height = Math.max(1, Math.floor(view.height));
    if (this.closed || this.page !== n || this.zoom !== zoom) return null; const job = this.busy = page.render({ canvasContext: canvas.getContext('2d'), canvas, viewport: view, annotationMode: 1 });
    try { await job.promise; } catch (e) { if ((e as Error)?.name === 'RenderingCancelledException') return null; throw e; } finally { if (this.busy === job) this.busy = null; }
    const links = (await page.getAnnotations({ intent: 'display' })).filter(a => a.subtype === 'Link' && (a.unsafeUrl || a.url) && a.rect).map(a => {
      const [x1, y1, x2, y2] = view.convertToViewportRectangle(a.rect!), pc = (v: number, of: number): number => v / of * 100; return { url: (a.unsafeUrl || a.url)!, left: pc(Math.min(x1, x2), view.width), top: pc(Math.min(y1, y2), view.height), width: pc(Math.abs(x2 - x1), view.width), height: pc(Math.abs(y2 - y1), view.height) };
    });
    this.now = css * 72 / 96; return this.shown = { key, canvas, links, width: one.width * css };
  }
  /** The next step up or down from the size it has now. */
  step(by: number): void { const S = [.25, .5, .75, 1, 1.25, 1.5, 2, 3], at = this.zoom || this.now; this.zoom = (by > 0 ? S.find(z => z > at + .01) : [...S].reverse().find(z => z < at - .01)) ?? (by > 0 ? 3 : .25); }
  close(): void { this.closed = true; this.busy?.cancel(); this.shown = null; void this.task?.destroy().catch(() => undefined); }
}
