/** Everything the plugin remembers in its own data file. API keys are not here: they live in Obsidian's secret storage. */
import type { App } from 'obsidian';
import { SEVERITIES, type Status } from './cases/model.ts';
import type { Policy } from './cases/sla.ts';
import { defaultFormat, type Row } from './handover/table.ts';
import { SOURCES, NAMES, type SourceName } from './lookup/score.ts';
import { clean, customDefaults, type Custom } from './custom.ts';
import { iso } from './util.ts';

/** What was decided about an email. It is found again by the file's own hash, so moving or renaming the file changes nothing. */
export interface MailVerdict { verdict: string; type: string; note: string; at: string; path: string; case: string }
export interface Settings extends Custom {
  /** Set once the first start has copied the team, statuses and SLA times from Responder. */
  ready: boolean;
  me: string; team: string[];
  cases: string; newCases: string; handovers: string; hunts: string; emails: string;
  /** The table with one row for every hunt. */
  tracker: string;
  /** Tasks, requests and goals. */
  tasks: string;
  statuses: Status[]; sla: Policy;
  /** Never sent to a lookup service: our own domains, addresses and ranges. */
  own: string[];
  /** Names worth copying, for the look-alike checks on emails. */
  brands: string[];
  points: Record<string, number>; format: Row[];
  /** The board that is open on the Tasks screen. Empty: all of them. */
  board: string;
  /** The order of the tabs at the top. Empty: the usual one. */
  tabs: string[];
  /** The columns that are minimized, by board. */
  columnsHidden: Record<string, string[]>;
  /** Finished cases and tasks that were put in the archive by hand, before they went there by themselves. */
  shelf: string[];
  huntsSince: string; huntsRead: string[]; intelView: string; intelHide: string[]; mails: Record<string, MailVerdict>;
}

export const defaults = (): Settings => ({
  ready: false, me: '', team: [],
  cases: '01_INCIDENT_RESPONSE', newCases: '01_INCIDENT_RESPONSE/Active Cases/Tasks', handovers: '01_INCIDENT_RESPONSE/Handovers',
  hunts: '01_INCIDENT_RESPONSE/Threat Hunts/Daily Hunts', emails: '05_RESOURCES/Emails', tracker: '01_INCIDENT_RESPONSE/Threat Hunts/Daily Hunts Tracker.md', tasks: '02_TASKS_GOALS',
  statuses: [{ id: 'todo', label: 'To Do', done: false }, { id: 'in-progress', label: 'In Progress', done: false }, { id: 'done', label: 'Done', done: true }],
  sla: { Critical: [10, 480], High: [15, 1440], Medium: [30, 2880], Low: [60, 4320] },
  own: [], brands: [],
  points: Object.fromEntries(NAMES.map(n => [n, SOURCES[n].points])), format: defaultFormat(),
  ...customDefaults(), board: '', tabs: [], columnsHidden: {}, shelf: [], huntsSince: iso(Date.now()).slice(0, 10), huntsRead: [], intelView: 'Reader', intelHide: [], mails: {},
});

/** The settings that name a folder, or in the case of the tracker a note. */
export const PLACES = ['tasks', 'cases', 'newCases', 'handovers', 'hunts', 'tracker', 'emails'] as const;
export type Place = typeof PLACES[number];
/** A folder or note was moved or renamed in the vault. The settings that point at it, or at something in it, follow. Returns whether one did. */
export function followRename(s: Settings, old: string, now: string): boolean {
  let moved = false; for (const k of PLACES) if (s[k] === old || s[k].startsWith(`${old}/`)) { s[k] = now + s[k].slice(old.length); moved = true; } return moved;
}

/** New work, and notes with a status that is not in the list, go in the first column, so that one is never a finished one. */
const openFirst = (L: Status[]): Status[] => { const i = L.findIndex(s => !s.done); return i > 0 ? [L[i], ...L.filter((_, k) => k !== i)] : L; };
/** Saved data on top of the defaults. Anything of the wrong type is ignored, so a damaged file never stops the plugin. */
export function merge(saved: unknown): Settings {
  const out = defaults(); if (!saved || typeof saved !== 'object') return out;
  for (const [k, v] of Object.entries(saved)) {
    const was = (out as unknown as Record<string, unknown>)[k];
    if (was !== undefined && typeof v === typeof was && v !== null && Array.isArray(v) === Array.isArray(was)) (out as unknown as Record<string, unknown>)[k] = v;
  }
  out.statuses = out.statuses.filter(s => typeof s?.id === 'string' && typeof s?.label === 'string');
  if (!out.statuses.some(s => s.done) || !out.statuses.some(s => !s.done)) out.statuses = defaults().statuses; out.statuses = openFirst(out.statuses);
  const D = defaults(), texts = (L: unknown[]): string[] => L.filter((x): x is string => typeof x === 'string'), only = <T>(o: Record<string, T>, ok: (v: T) => boolean): Record<string, T> => Object.fromEntries(Object.entries(o).filter(([, v]) => ok(v)));
  for (const k of ['team', 'own', 'brands', 'shelf', 'huntsRead', 'intelHide', 'tabs'] as const) out[k] = texts(out[k]);
  out.columnsHidden = Object.fromEntries(Object.entries(only(out.columnsHidden, Array.isArray)).map(([k, v]) => [k, texts(v)]));
  out.sla = { ...D.sla, ...only(out.sla, v => Array.isArray(v) && v.length === 2 && v.every(n => Number.isFinite(n) && n > 0)) }; out.points = { ...D.points, ...only(out.points, Number.isFinite) };
  out.mails = only(out.mails, v => !!v && typeof v === 'object'); out.format = out.format.filter(r => typeof r?.h === 'string' && typeof r?.b === 'string'); if (!out.format.length) out.format = D.format;
  clean(out);
  return out;
}

const RESPONDER = 'casefile';
async function responder(app: App): Promise<Record<string, unknown> | null> {
  try { return JSON.parse(await app.vault.adapter.read(`${app.vault.configDir}/plugins/${RESPONDER}/data.json`)) as Record<string, unknown>; } catch { return null; }
}
const names = (v: unknown): string[] => Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string' && !!x.trim()) : [];
/** Copies the names, statuses and SLA times that Responder already has. Its file is only read. Returns what was found. */
export async function readResponder(app: App, s: Settings): Promise<boolean> {
  const d = await responder(app); if (!d) return false;
  const st = Array.isArray(d.statuses) ? (d.statuses as Record<string, unknown>[]).filter(x => typeof x?.id === 'string' && typeof x?.label === 'string').map(x => ({ id: x.id as string, label: x.label as string, done: x.complete === true })) : [];
  if (st.length > 1 && st.some(x => x.done) && st.some(x => !x.done)) s.statuses = openFirst(st);
  if (names(d.globalTeamMembers).length) s.team = names(d.globalTeamMembers);
  if (typeof d.currentUser === 'string' && d.currentUser) s.me = d.currentUser;
  for (const [id, label] of SEVERITIES) {
    const p = (d.slaPolicies as Record<string, { responseMins?: number; resolutionMins?: number }> | undefined)?.[id];
    if (p && Number(p.responseMins) > 0 && Number(p.resolutionMins) > 0) s.sla[label] = [Number(p.responseMins), Number(p.resolutionMins)];
  }
  s.own = [...new Set([...s.own, ...names(d.ownedAssets)])]; s.brands = [...new Set([...s.brands, ...names(d.phishBrands)])];
  return true;
}

/* ── API keys ── */
const OLD: Partial<Record<SourceName, string>> = { VirusTotal: 'virusTotalApiKey', AbuseIPDB: 'abuseIpdbApiKey', 'abuse.ch': 'abuseChApiKey' };
export const keyOf = (app: App, n: SourceName): string => app.secretStorage.getSecret(SOURCES[n].secret)?.trim() ?? '';
export const setKey = (app: App, n: SourceName, v: string): void => app.secretStorage.setSecret(SOURCES[n].secret, v.trim());
/** Sources that have a key in Responder but not here. Only the names are returned. */
export async function keysInResponder(app: App): Promise<SourceName[]> {
  const d = await responder(app); return d ? NAMES.filter(n => OLD[n] && typeof d[OLD[n]] === 'string' && (d[OLD[n]] as string).trim() && !keyOf(app, n)) : [];
}
/** Copies those keys into secret storage. Only runs when the person presses the button for it. */
export async function copyKeys(app: App): Promise<SourceName[]> {
  const d = await responder(app), list = await keysInResponder(app); for (const n of list) setKey(app, n, d![OLD[n]!] as string); return list;
}
