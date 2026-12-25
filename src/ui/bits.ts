/** Small pieces of markup that more than one screen uses. */
import { KINDS } from '../cases/model.ts';
import { WORK } from '../cases/tasks.ts';
import { Html, html, icon, raw } from './html.ts';

export const tile = (kind: string, c = ''): Html => { const k: { icon: string; bg: string; fg?: string } = KINDS[kind] ?? WORK[kind] ?? KINDS.Other; return html`<span class="tile ${c}" style="--t:${k.bg};--tf:${k.fg ?? '#fff'}">${icon(k.icon)}</span>`; };
export const sevTag = (sev: string): Html => sev ? html`<span class="tag">${sev === 'Informational' ? 'Info' : sev}</span>` : raw('<span class="tag nr">Not rated</span>');

export function initials(name: string): string {
  const w = name.split(/[\s._-]+/).filter(Boolean), caps = name.replace(/[^A-Z]/g, '');
  return (w.length > 1 ? w[0][0] + w[w.length - 1][0] : caps.length > 1 ? caps.slice(0, 2) : name.slice(0, 2)).toUpperCase();
}
export const avatar = (name: string): Html => html`<i class="av" title="${name}">${initials(name)}</i>`;
/** named: the names are written out next to it. */
export const avatars = (who: string[], named = false): Html => html`<span class="avs" ${named ? raw('aria-hidden="true"') : html`role="img" aria-label="${who.length ? `Assigned to ${who.join(' and ')}` : 'Not assigned'}"`}>${who.length ? who.map(avatar) : html`<i class="av none" title="Not assigned">${icon('user')}</i>`}</span>`;

/** The row at the top of a window: icon, title, close button. */
export const head = (title: string, i: string): Html => html`<div class="wh plain">${icon(i)}<h2 class="sp">${title}</h2><button type="button" class="ib" data-do="close" data-k="close" aria-label="Close window">${icon('x')}</button></div>`;

export type Option = string | [value: string, label: string];
export interface PickOptions { c?: string; pre?: Html | ''; attr?: string }
/** A drop-down list. attr is the data attribute that names the field, data-f by default. */
export const pick = (field: string, options: Option[], now: string, label: string, o: PickOptions = {}): Html => html`<span class="pick ${o.c}">${o.pre}<select class="fld" data-${raw(o.attr ?? 'f')}="${field}" data-k="w-${field}" aria-label="${label}">${options.map(x => { const [v, t] = Array.isArray(x) ? x : [x, x]; return html`<option value="${v}"${v === now ? raw(' selected') : ''}>${t}</option>`; })}</select>${icon('caret-down')}</span>`;
/** "true-positive-suspicious" reads as "True positive suspicious". Only for showing: the note keeps what it has. */
export const said = (v: string): string => /^[a-z]+(-[a-z]+)+$/.test(v) ? v[0].toUpperCase() + v.slice(1).replace(/-/g, ' ') : v;
/** A value that is not in the list is kept and shown, never dropped. */
export const withOwn = (list: string[], v: string): string[] => v && !list.includes(v) ? [...list, v] : list;
export const empty = (i: string, title: string, text: Html | string, more: Html | '' = ''): Html => html`<div class="start">${icon(i)}<h2>${title}</h2><p>${text}</p>${more}</div>`;
