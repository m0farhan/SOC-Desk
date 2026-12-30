/** A small calendar with the hour and the minute, for any time that is written. Everything is in UTC: the numbers shown are the numbers written. */
import { MONTHS, stamp } from '../util.ts';
import { fill, html, icon } from './html.ts';

const FULL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export interface Picking { at: number | null; zone?: string; done(at: number): void; clear?(): void }
let shut: (() => void) | null = null, shown: HTMLElement | null = null;
/** For Escape in a window of the plugin, which Obsidian hands over before the calendar hears of it. */
export const closePick = (): boolean => { const is = !!shut && !!shown?.isConnected; shut?.(); return is; }; // one that went with its window has nothing to shut, so Escape goes on
/** from: what it opens next to. */
export function pickWhen(doc: Document, from: { left: number; top: number; bottom: number }, o: Picking): void {
  shut?.();
  const win = doc.defaultView!, box = (doc.activeElement?.closest('.modal') ?? doc.body).appendChild( // inside a window of Obsidian, which would pull the focus back from anything outside it
    Object.assign(doc.createElement('div'), { className: 'socd socd-pick' })); box.popover = 'auto'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Pick date and time');
  const start = new Date(o.at ?? Date.now()); let y = start.getUTCFullYear(), m = start.getUTCMonth(), day = Date.UTC(y, m, start.getUTCDate()), h = start.getUTCHours(), min = start.getUTCMinutes();
  const two = (n: number): string => String(n).padStart(2, '0'), at = (): number => day + (h * 60 + min) * 6e4;
  const draw = (focus = ''): void => {
    const first = Date.UTC(y, m, 1), lead = (new Date(first).getUTCDay() + 6) % 7, days = Array.from({ length: 42 }, (_, i) => first + (i - lead) * 864e5), today = new Date().setUTCHours(0, 0, 0, 0);
    const list = (name: string, label: string, L: [number, string][], now: number) => html`<select data-s="${name}" data-f="${name}" aria-label="${label}">${L.map(([v, t]) => html`<option value="${v}" ${v === now ? 'selected' : ''}>${t}</option>`)}</select>`;
    fill(box, html`<div class="pk-head"><button type="button" class="ib" data-go="-1" data-f="back" aria-label="Month before">${icon('caret-left')}</button><b aria-live="polite">${FULL[m]} ${y}</b><button type="button" class="ib" data-go="1" data-f="on" aria-label="Month after">${icon('caret-right')}</button></div>
<div class="pk-grid">${['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map(d => html`<i>${d}</i>`)}${days.map(d => { const x = new Date(d); return html`<button type="button" class="${x.getUTCMonth() === m ? '' : 'out'} ${d === today ? 'today' : ''}" data-d="${d}" data-f="d${d}" tabindex="${d === day || (new Date(day).getUTCMonth() !== m && d === first) ? 0 : -1}" aria-pressed="${String(d === day)}" aria-label="${x.getUTCDate()} ${MONTHS[x.getUTCMonth()]} ${x.getUTCFullYear()}">${x.getUTCDate()}</button>`; })}</div>
<div class="pk-time">${list('h', 'Hour', Array.from({ length: 12 }, (_, i) => [i, String(i || 12)]), h % 12)}<span>:</span>${list('min', 'Minute', Array.from({ length: 60 }, (_, i) => [i, two(i)]), min)}${list('half', 'AM or PM', [[0, 'AM'], [12, 'PM']], h < 12 ? 0 : 12)}<span class="pk-zone">${o.zone ?? 'UTC'}</span></div>
<p class="pk-say">${stamp(new Date(at()).toISOString())}</p>
<div class="pk-foot"><button type="button" class="btn quiet" data-do="pknow" data-f="now">Now</button>${o.clear ? html`<button type="button" class="btn quiet" data-do="pkclear" data-f="clear">Clear</button>` : ''}<span class="sp"></span><button type="button" class="btn main" data-do="pkset" data-f="set">Set</button></div>`);
    if (focus) box.querySelector<HTMLElement>(`[data-f="${focus}"]`)?.focus();
  };
  /** Scrolling behind it, or another size of the window, would leave it standing next to the wrong thing. */
  const away = (e: Event): void => { if (!box.contains(e.target as Node)) close(); }, watch = (on: boolean): void => { const how = on ? 'addEventListener' : 'removeEventListener'; doc[how]('wheel', away, { capture: true }); win[how]('resize', away); };
  const close = (): void => { if (shut !== close) return; shut = null; shown = null; watch(false); if (box.matches(':popover-open')) box.hidePopover(); box.remove(); }, set = (): void => { const t = at(); close(); o.done(t); };
  const go = (to: number, focus: boolean): void => { const x = new Date(to); day = to; y = x.getUTCFullYear(); m = x.getUTCMonth(); draw(focus ? `d${to}` : ''); };
  box.addEventListener('click', e => {
    const b = (e.target as Element).closest<HTMLElement>('button'); if (!b) return; e.stopPropagation(); const { d, go: month, do: what, f } = b.dataset;
    if (d) { if (e.detail > 1 && +d === day) set(); else go(+d, true); } else if (month) { const x = new Date(Date.UTC(y, m + +month, 1)); y = x.getUTCFullYear(); m = x.getUTCMonth(); draw(f); } else if (what === 'pkset') set(); else if (what === 'pkclear') { close(); o.clear!(); } else if (what === 'pknow') { const x = new Date(); h = x.getUTCHours(); min = x.getUTCMinutes(); go(x.setUTCHours(0, 0, 0, 0), false); draw('set'); }
  });
  box.addEventListener('change', e => { const s = e.target as HTMLSelectElement, v = +s.value, k = s.dataset.s; if (k === 'h') h = (h < 12 ? 0 : 12) + v; else if (k === 'min') min = v; else h = h % 12 + v; draw(k); });
  box.addEventListener('keydown', e => {
    const b = (e.target as Element).closest<HTMLElement>('[data-d]'), by = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key]; e.stopPropagation(); // the keys are for the picker, not for the ticket or the note behind it
    if (e.key === 'Escape') { e.preventDefault(); close(); } else if (b && by) { e.preventDefault(); go(+b.dataset.d! + by * 864e5, true); } else if (b && e.key === 'Enter') { e.preventDefault(); day = +b.dataset.d!; set(); }
  });
  box.addEventListener('toggle', e => { if ((e as ToggleEvent).newState === 'closed') close(); });
  shut = close; shown = box; draw(); box.showPopover(); watch(true);
  const q = box.getBoundingClientRect(), under = from.bottom + 6; box.style.left = `${Math.max(8, Math.min(from.left, win.innerWidth - q.width - 8))}px`; box.style.top = `${under + q.height <= win.innerHeight - 8 ? under : Math.max(8, from.top - q.height - 6)}px`;
  box.querySelector<HTMLElement>('[data-d][tabindex="0"]')?.focus();
}
