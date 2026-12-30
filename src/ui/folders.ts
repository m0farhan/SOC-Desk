/** The folders from the settings: a screen whose folder is not in the vault says so, and offers what it may be called now. */
import { TFile, TFolder, normalizePath, type App } from 'obsidian';
import type { Place } from '../settings.ts';
import { btn, raw, type Html } from './html.ts';
import type { Action, Desk, Item } from './desk.ts';

const there = (app: App, k: Place, path: string): boolean => app.vault.getAbstractFileByPath(normalizePath(path)) instanceof (k === 'tracker' ? TFile : TFolder);
export const missing = (d: Desk, k: Place): boolean => !there(d.app, k, d.s[k]) && !unused(d, k);
/** The folders for cases and tasks are made with the first note. As long as the vault has no such note anywhere, nothing is out of sight. */
const unused = (d: Desk, k: Place): boolean => (k === 'cases' || k === 'tasks') && !d.app.vault.getMarkdownFiles().some(f => d.app.metadataCache.getFileCache(f)?.frontmatter?.['pm-task'] === true);
/** What is next to where it should be: the folder was most likely renamed. The most similar names come first. */
function near(d: Desk, k: Place): string[] {
  let up = d.s[k]; do up = up.includes('/') ? up.replace(/\/[^/]*$/, '') : ''; while (up && !there(d.app, 'cases', up));
  const dir = up ? d.app.vault.getAbstractFileByPath(up) : d.app.vault.getRoot(); if (!(dir instanceof TFolder)) return [];
  const words = (t: string): string[] => t.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean), want = words(d.s[k].slice(up ? up.length + 1 : 0)), like = (p: string): number => words(p.slice(up.length)).filter(w => want.includes(w)).length;
  return dir.children.filter(f => k === 'tracker' ? f instanceof TFile && f.extension === 'md' : f instanceof TFolder).map(f => f.path).sort((a, b) => like(b) - like(a) || a.localeCompare(b)).slice(0, 8);
}
/** The button in the bar, only there when something is wrong. */
export const warn = (d: Desk, k: Place): Html | '' => missing(d, k) ? btn('Folder not found', 'wherefolder', { a: k, k: `where-${k}`, c: 'nover hasmenu', i: 'warning', x: raw('aria-haspopup="menu" aria-expanded="false"') }) : '';
export const does: Record<string, Action> = {
  wherefolder: (d, a, el) => {
    const k = a as Place; if (!missing(d, k)) return d.draw(); const L = near(d, k);
    d.menu(el, [{ p: `${d.s[k]} is not in this vault. ${L.length ? 'Is it one of these now?' : 'Set the right one in the settings.'}` }, ...L.map((p): Item => ({ t: p, i: 'file', go: async () => { d.s[k] = p; d.plugin.save(); await d.plugin.reread(); d.toast(`Now read from ${p}`); } })), '-', { t: 'Open the settings', i: 'gear-six', go: () => d.plugin.openSettings() }], 'Folder not found');
  },
};
