/** Dragging an event, a step or a process to another place. While it is held only the screen shows where it would go: the text is written once, when it is let go. */
import { BlockType, type EditorView } from '@codemirror/view';
import { copy } from '../prose/edit.ts';
import { endOf, itemAt, moveTo, siblings } from '../prose/events.ts';
import type { Host } from './lines.ts';

/** at: a place in the text of h. from: where that text starts in the view. */
export function drag(h: Host, view: EditorView, at: number, from: number, down: PointerEvent): void {
  const { doc } = h, r = itemAt(doc, at), L = siblings(doc, at), i = r ? L.indexOf(r) : -1; if (i < 0 || L.length < 2) return;
  const dom = view.dom.ownerDocument, win = dom.defaultView!, grip = (down.target as Element).closest<HTMLElement>('button')!; let x = down.clientX, y = down.clientY, to = i, on = false, frame = 0, boxes: HTMLElement[] = [];
  let scroll: HTMLElement | null = view.scrollDOM; while (scroll && !(scroll.scrollHeight > scroll.clientHeight + 1 && /auto|scroll/.test(win.getComputedStyle(scroll).overflowY))) scroll = scroll.parentElement;
  /** The line itself, without the button for the next one that hangs under the last. */
  const line = (pos: number): { top: number; bottom: number } => { const b = view.lineBlockAt(pos); return Array.isArray(b.type) ? b.type.find(x => x.type === BlockType.Text) ?? b : b; };
  const ends = L.map(x => from + endOf(doc, x)); // found once: the pointer moves far more often than the text changes
  const top = (k: number): number => line(from + L[k].from).top + view.documentTop, bottom = (k: number): number => line(ends[k]).bottom + view.documentTop;
  const show = (): void => {
    let gap = 0; while (gap < L.length && y > (top(gap) + bottom(gap)) / 2) gap++; to = gap > i ? gap - 1 : gap;
    const q = view.contentDOM.getBoundingClientRect(), [held, mark, label] = boxes, seen = scroll?.getBoundingClientRect() ?? { top: 0, bottom: win.innerHeight }, side = `left:${q.left}px;width:${q.width}px;`; // the marks stay inside what can be seen of the text
    const a = Math.max(top(i), seen.top), z = Math.min(bottom(i), seen.bottom), at = (gap < L.length ? top(gap) : bottom(L.length - 1)) - 1;
    held.style.cssText = `${side}top:${a}px;height:${Math.max(0, z - a)}px`; held.hidden = z <= a; mark.style.cssText = `${side}top:${at}px`; mark.hidden = to === i || at < seen.top - 2 || at > seen.bottom;
    label.style.cssText = `left:${x + 14}px;top:${y + 12}px`; label.style.left = `${Math.max(8, Math.min(x + 14, win.innerWidth - label.offsetWidth - 8))}px`;
  };
  /** Near the top or the bottom the text goes on by itself. */
  const roll = (): void => { frame = win.requestAnimationFrame(roll); if (!scroll) return; const q = scroll.getBoundingClientRect(), by = y < q.top + 48 ? y - q.top - 48 : y > q.bottom - 48 ? y - q.bottom + 48 : 0; if (by) { scroll.scrollTop += Math.max(-24, Math.min(24, by / 4)); show(); } };
  const moved = (e: PointerEvent): void => {
    x = e.clientX; y = e.clientY; if (!on) { if (Math.abs(e.clientY - down.clientY) + Math.abs(e.clientX - down.clientX) < 5) return; on = true; grip.dataset.dragged = '1'; boxes = ['socd-held', 'socd-drop', 'socd-ghost'].map(c => dom.body.appendChild(Object.assign(dom.createElement('div'), { className: c }))); boxes[2].textContent = copy(doc, r!.at, r!.to).text.trim() || 'Empty'; dom.body.classList.add('socd-dragging'); roll(); } show();
  };
  /** Scrolled with the wheel while it is held. */
  const scrolled = (): void => { if (on) show(); };
  /** A short glow where it came down. */
  const landed = (pos: number, height: number): void => { win.requestAnimationFrame(() => { if (!view.dom.isConnected) return; const q = view.contentDOM.getBoundingClientRect(), box = dom.body.appendChild(Object.assign(dom.createElement('div'), { className: 'socd-landed' })); box.style.cssText = `left:${q.left}px;width:${q.width}px;top:${line(pos).top + view.documentTop}px;height:${height}px`; win.setTimeout(() => box.remove(), 700); }); };
  const stop = (drop: boolean): void => {
    win.removeEventListener('pointermove', moved, true); win.removeEventListener('pointerup', up, true); win.removeEventListener('pointercancel', cancel, true); win.removeEventListener('keydown', key, true); win.removeEventListener('blur', cancel); win.removeEventListener('scroll', scrolled, true); win.cancelAnimationFrame(frame); for (const b of boxes) b.remove(); dom.body.classList.remove('socd-dragging');
    if (drop && on && to !== i && view.dom.isConnected) { const e = moveTo(doc, at, to), height = bottom(i) - top(i); h.focus(); h.put(e); if (e && h.doc !== doc) return; if (e) landed(from + e.head, height); }
  };
  const up = (): void => stop(true), cancel = (): void => stop(false), key = (e: KeyboardEvent): void => { if (e.key !== 'Escape') return; e.preventDefault(); e.stopPropagation(); cancel(); };
  delete grip.dataset.dragged; win.addEventListener('pointermove', moved, true); win.addEventListener('pointerup', up, true); win.addEventListener('pointercancel', cancel, true); win.addEventListener('keydown', key, true); win.addEventListener('blur', cancel); win.addEventListener('scroll', scrolled, true);
}
