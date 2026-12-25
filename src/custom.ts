/** What a person can change about the lists and colours. The defaults are what the code itself says, and apply() puts a person's own choice in their place. */
import { KINDS, STEPS, VERDICTS } from './cases/model.ts';
import { WORK } from './cases/tasks.ts';
import { TYPES } from './phishing/note.ts';

export interface OwnKind { name: string; tag: string; words: string; bg: string; icon: string }
export interface Custom {
  verdicts: [id: string, label: string][]; steps: string[]; emailTypes: string[];
  /** Alert types added by the person. They are tried before the built-in ones. */
  kinds: OwnKind[];
  /** Another tile colour for a built-in alert type. */
  kindColours: Record<string, string>;
  sevColours: Record<string, string>; hiddenTabs: string[];
}
export const SEV_COLOURS: Record<string, string> = { Critical: '#e5344a', High: '#f07a2a', Medium: '#e3b341', Low: '#4c8fe0' };

const BUILT = { verdicts: VERDICTS.map(v => [...v] as [string, string]), steps: [...STEPS], types: [...TYPES], kinds: Object.entries(KINDS) };
export const BUILT_KINDS = BUILT.kinds.map(k => k[0]);
export const customDefaults = (): Custom => ({ verdicts: BUILT.verdicts.map(v => [...v] as [string, string]), steps: [...BUILT.steps], emailTypes: [...BUILT.types], kinds: [], kindColours: {}, sevColours: {}, hiddenTabs: [] });

const str = (v: unknown): v is string => typeof v === 'string' && !!v.trim(), HEX = /^#[0-9a-f]{6}$/i;
const colours = (o: Record<string, string>): Record<string, string> => Object.fromEntries(Object.entries(o).filter(([, v]) => typeof v === 'string' && HEX.test(v)));
/** Drops anything a damaged or hand-edited data file may hold. */
export function clean(c: Custom): void {
  const d = customDefaults();
  c.verdicts = c.verdicts.filter(v => Array.isArray(v) && str(v[0]) && str(v[1])); if (!c.verdicts.length) c.verdicts = d.verdicts;
  c.steps = d.steps.map((n, i) => str(c.steps[i]) ? c.steps[i] : n);
  c.emailTypes = c.emailTypes.filter(str); if (!c.emailTypes.length) c.emailTypes = d.emailTypes;
  c.kinds = c.kinds.filter(k => str(k?.name) && typeof k.tag === 'string' && typeof k.words === 'string' && HEX.test(k.bg) && typeof k.icon === 'string');
  c.hiddenTabs = c.hiddenTabs.filter(str); c.kindColours = colours(c.kindColours); c.sevColours = colours(c.sevColours);
}

const esc = (t: string): string => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), words = (t: string): string[] => t.toLowerCase().split(',').map(x => x.trim()).filter(Boolean);
/** The lists are changed in place, so everything that already reads them sees the change. */
export function apply(c: Custom): void {
  VERDICTS.splice(0, VERDICTS.length, ...c.verdicts.map(v => [...v] as [string, string]));
  STEPS.splice(0, STEPS.length, ...c.steps); TYPES.splice(0, TYPES.length, ...c.emailTypes);
  const own = c.kinds.filter(k => !BUILT_KINDS.includes(k.name) && !(k.name in WORK)).map(k => {
    // without a tag of its own, the choice would not stay on the note
    const tag = k.tag.trim().toLowerCase() || k.name.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, ''), w = words(k.words);
    return [k.name, { icon: k.icon, bg: k.bg, tag, tags: tag ? new RegExp(`^${esc(tag)}$`) : /$^/, words: w.length ? new RegExp(`(?<![\\p{L}\\p{N}])(?:${w.map(esc).join('|')})(?![\\p{L}\\p{N}])`, 'u') : /$^/ }] as const;
  });
  for (const k of Object.keys(KINDS)) delete KINDS[k];
  for (const [name, k] of own) KINDS[name] = k;
  for (const [name, k] of BUILT.kinds) KINDS[name] = c.kindColours[name] ? { ...k, bg: c.kindColours[name], fg: '#fff' } : k;
}
/** The severity colours are CSS variables on the page, so a window that pops out gets them too. Without them the style sheet has its own. */
export function paint(body: HTMLElement, chosen: Record<string, string>): void {
  for (const sev of Object.keys(SEV_COLOURS)) { const name = `--socd-sev-${sev.toLowerCase()}`; if (chosen[sev]) body.style.setProperty(name, chosen[sev]); else body.style.removeProperty(name); }
}
