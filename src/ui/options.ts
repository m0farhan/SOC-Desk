/** The plugin's page in Obsidian's settings. */
import { Notice, PluginSettingTab, SettingGroup, TFile, TFolder, debounce, type App, type Setting } from 'obsidian';
import { KINDS, type Status } from '../cases/model.ts';
import { BUILT_KINDS, SEV_COLOURS, customDefaults } from '../custom.ts';
import { WORK } from '../cases/tasks.ts';
import type SocDesk from '../main.ts';
import { badRules } from '../lookup/ioc.ts';
import { defaults, readResponder, type Place } from '../settings.ts';
import { span } from '../util.ts';
import { TABS } from './desk.ts';
import ICONS from './icons.json';

const FOLDERS: [Place, string, string][] = [['cases', 'Case notes', 'Every case note in this folder and below it is on the board.'], ['newCases', 'New cases', 'Where a case you add on the board is saved.'], ['tasks', 'Tasks and goals', 'Every task, request and goal in this folder and below it is on the Tasks screen.'], ['handovers', 'Handovers', 'Each handover is saved here as its own note.'], ['hunts', 'Daily hunts', 'Your daily threat intel notes. Only the status of a hunt is ever changed in them.'], ['tracker', 'Hunts tracker', 'The note with one table row for every hunt. It gives the Intel table its columns.'], ['emails', 'Reported emails', 'Emails saved here are listed on the Phishing screen.']];
/** A new id that no other entry has, made from the name. */
const idFor = (name: string, taken: string[]): string => { const base = name.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'item'; let id = base; for (let i = 2; taken.includes(id); i++) id = `${base}-${i}`; return id; };

export class Options extends PluginSettingTab {
  override icon = 'shield-check'; private readonly own: SocDesk;
  /** The button that gets the focus once the page is drawn again, when it is no longer in the same place. */
  private goTo = '';
  constructor(app: App, own: SocDesk) { super(app, own); this.own = own; }
  override display(): void {
    const { containerEl: el, own } = this, { s } = own, at = el.scrollTop;
    const all = (): HTMLElement[] => [...el.querySelectorAll<HTMLElement>('input,select,textarea,button,.clickable-icon')], had = all().indexOf(el.doc.activeElement as HTMLElement), { goTo } = this; this.goTo = ''; el.empty();
    const again = debounce(() => void own.reread(), 700, true), done = (): void => { own.save(); own.refresh(); };
    /** For what changes how notes are read, such as the lists and columns. */
    const reread = (): void => { own.save(); own.custom(); again(); }, redo = (): void => { reread(); this.display(); };
    const lines = (t: string): string[] => [...new Set(t.split(/[\n,]/).map(x => x.trim()).filter(Boolean))], area = (x: Setting, now: string[], hint: string, set: (v: string[]) => void): void => { x.addTextArea(t => { t.setPlaceholder(hint).setValue(now.join('\n')).onChange(v => { set(lines(v)); done(); }); t.inputEl.rows = 4; }); };
    /** ok: whether the list may be like this. key: the name of the list, to find the arrow of the row that moved again. */
    const move = <T>(key: string, x: Setting, list: T[], i: number, ok: (next: T[]) => boolean): void => {
      const go = (to: number): void => { const next = list.filter((_, k) => k !== i); if (to >= 0) next.splice(to, 0, list[i]); if (!ok(next)) return; list.splice(0, list.length, ...next); if (to >= 0) this.goTo = `${key}-${to < i ? 'up' : 'down'}-${to}`; redo(); };
      x.addExtraButton(b => { b.setIcon('arrow-up').setTooltip('Move up').setDisabled(!i).onClick(() => go(i - 1)); b.extraSettingsEl.dataset.socd = `${key}-up-${i}`; });
      x.addExtraButton(b => { b.setIcon('arrow-down').setTooltip('Move down').setDisabled(i === list.length - 1).onClick(() => go(i + 1)); b.extraSettingsEl.dataset.socd = `${key}-down-${i}`; });
      x.addExtraButton(b => b.setIcon('trash').setTooltip('Remove').onClick(() => go(-1)));
    };
    const same = (a: string, b: string): boolean => a.trim().toLowerCase() === b.trim().toLowerCase();
    /** A new column or verdict gets its name before it exists, because its id is made from the name and is written into notes. */
    const adder = (g: SettingGroup, hint: string, button: string, taken: (n: string) => boolean, add: (n: string) => void): void => { g.addSetting(x => { let name = ''; x.addText(t => t.setPlaceholder(hint).onChange(v => { name = v.trim(); })).addButton(b => { b.buttonEl.dataset.socd = button; b.setButtonText(button).onClick(() => { if (!name) { new Notice('Type a name first'); return; } if (taken(name)) { new Notice(`"${name}" is already there`); return; } add(name); this.goTo = button; redo(); }); }); }); };
    const reset = (g: SettingGroup, name: string, run: () => void): void => { g.addSetting(x => x.setName(name).addButton(b => { b.buttonEl.dataset.socd = name; b.setButtonText('Reset').onClick(() => { run(); this.goTo = name; redo(); }); })); };

    const you = new SettingGroup(el).setHeading('You and your team');
    you.addSetting(x => x.setName('Your name').setDesc('New cases are assigned to this name.').addText(t => t.setPlaceholder('Your name').setValue(s.me).onChange(v => { s.me = v.trim(); done(); })));
    you.addSetting(x => { x.setName('Team').setDesc('The names you can assign a case to, one per line.'); area(x, s.team, 'One name per line', v => { s.team = v; }); });
    you.addSetting(x => { x.settingEl.hide(); x.setName('Settings from Responder').setDesc('Copies the team, the board columns and the SLA times from Responder. It replaces what you set here.')
      .addButton(b => b.setButtonText('Copy again').onClick(async () => { const ok = await readResponder(this.app, s); done(); await own.reread(); new Notice(ok ? 'Copied from Responder' : 'Responder has no settings to copy'); this.display(); }));
      void this.app.vault.adapter.exists(`${this.app.vault.configDir}/plugins/casefile/data.json`).then(y => { if (y) x.settingEl.show(); }); });

    const cols = new SettingGroup(el).setHeading('Board columns');
    cols.addSetting(x => x.setDesc('Used by the Board and Tasks screens. "Finished" marks the columns where work counts as done. A note in a removed column shows in the first one.'));
    /** The first column takes new work and notes with an unknown status, so it has to be an open one. */
    const fits = (L: Status[]): boolean => { const both = L.some(y => y.done) && L.some(y => !y.done), ok = both && !L[0].done; if (!ok) new Notice(both ? 'The first column has to be an open one' : 'Keep at least one open and one finished column'); return ok; };
    s.statuses.forEach((c, i) => cols.addSetting(x => {
      x.setName(`Column ${i + 1}`).setDesc(c.done ? 'Finished: work here counts as done.' : 'Open: the switch marks it finished.').addText(t => t.setValue(c.label).onChange(v => { const bad = !v.trim() || s.statuses.some(y => y !== c && same(y.label, v)); t.inputEl.toggleClass('mod-warning', bad); if (bad) return; c.label = v.trim(); reread(); }))
        .addToggle(t => t.setTooltip('Finished').setValue(c.done).onChange(v => { if (!fits(s.statuses.map((y, k) => k === i ? { ...y, done: v } : y))) { this.display(); return; } c.done = v; redo(); }));
      move('column', x, s.statuses, i, fits);
    }));
    adder(cols, 'Name of a new column', 'Add column', n => s.statuses.some(y => same(y.label, n)), n => { s.statuses.push({ id: idFor(n, s.statuses.map(y => y.id)), label: n, done: false }); });

    const steps = new SettingGroup(el).setHeading('Progress steps');
    s.steps.forEach((n, i) => steps.addSetting(x => x.setName(`Step ${i + 1}`).addText(t => t.setValue(n).onChange(v => { if (!v.trim()) return; s.steps[i] = v.trim(); reread(); }))));

    const verdicts = new SettingGroup(el).setHeading('Verdicts');
    s.verdicts.forEach((v, i) => verdicts.addSetting(x => {
      x.addText(t => t.setValue(v[1]).onChange(n => { const bad = !n.trim() || s.verdicts.some(y => y !== v && same(y[1], n)); t.inputEl.toggleClass('mod-warning', bad); if (bad) return; v[1] = n.trim(); reread(); }));
      move('verdict', x, s.verdicts, i, L => L.length > 0);
    }));
    adder(verdicts, 'Name of a new verdict', 'Add verdict', n => s.verdicts.some(y => same(y[1], n)), n => { s.verdicts.push([idFor(n, s.verdicts.map(y => y[0])), n]); });
    reset(verdicts, 'Usual verdicts', () => { s.verdicts = customDefaults().verdicts; });

    const types = new SettingGroup(el).setHeading('Alert types');
    types.addSetting(x => x.setDesc('Your own types are tried first. A case gets a type from its tag, or else from a word in its title.'));
    s.kinds.forEach((k, i) => {
      types.addSetting(x => {
        x.setName(`Your type ${i + 1}`).setDesc('Name, tag and title words.').addText(t => t.setPlaceholder('Name').setValue(k.name).onChange(v => { const n = v.trim(); const bad = !n || s.kinds.some(o => o !== k && same(o.name, n)) || [...BUILT_KINDS, ...Object.keys(WORK)].some(o => same(o, n)); t.inputEl.toggleClass('mod-warning', bad); if (bad) return; k.name = n; reread(); }))
          .addText(t => t.setPlaceholder('Tag').setValue(k.tag).onChange(v => { k.tag = v.trim().replace(/^#/, ''); reread(); }))
          .addText(t => t.setPlaceholder('Title words, with commas').setValue(k.words).onChange(v => { k.words = v; reread(); }));
      });
      types.addSetting(x => {
        x.setDesc('Its icon and colour.').addDropdown(d => { for (const n of Object.keys(ICONS)) d.addOption(n, n.replace(/-/g, ' ')); d.setValue(k.icon).onChange(v => { k.icon = v; reread(); }); })
          .addColorPicker(p => p.setValue(k.bg).onChange(v => { k.bg = v; reread(); }))
          .addExtraButton(b => b.setIcon('trash').setTooltip('Remove').onClick(() => { s.kinds.splice(i, 1); redo(); }));
      });
    });
    types.addSetting(x => x.addButton(b => b.setButtonText('Add alert type').onClick(() => { let n = 'New type'; for (let i = 2; n in KINDS; i++) n = `New type ${i}`; s.kinds.push({ name: n, tag: '', words: '', bg: '#66717c', icon: 'question' }); redo(); })));
    types.addSetting(x => x.setName('Colours of the built-in types').setHeading());
    for (const name of BUILT_KINDS) types.addSetting(x => x.setName(name).addColorPicker(p => p.setValue(KINDS[name].bg).onChange(v => { s.kindColours[name] = v; reread(); })));
    reset(types, 'Usual colours', () => { s.kindColours = {}; });

    const sevs = new SettingGroup(el).setHeading('Severity colours');
    for (const [sev, usual] of Object.entries(SEV_COLOURS)) sevs.addSetting(x => x.setName(sev).addColorPicker(p => p.setValue(s.sevColours[sev] ?? usual).onChange(v => { s.sevColours[sev] = v; reread(); })));
    reset(sevs, 'Usual colours', () => { s.sevColours = {}; });

    const tabs = new SettingGroup(el).setHeading('Screens');
    for (const t of Object.keys(TABS)) tabs.addSetting(x => x.setName(t).addToggle(g => g.setValue(!s.hiddenTabs.includes(t)).onChange(v => {
      s.hiddenTabs = v ? s.hiddenTabs.filter(y => y !== t) : [...s.hiddenTabs, t];
      if (Object.keys(TABS).every(y => s.hiddenTabs.includes(y))) { s.hiddenTabs = s.hiddenTabs.filter(y => y !== t); new Notice('Keep at least one screen'); this.display(); return; } done();
    })));

    const dirs = new SettingGroup(el).setHeading('Folders and notes');
    for (const [k, name, desc] of FOLDERS) dirs.addSetting(x => {
      const say = (): void => { x.setDesc(desc); if (!(this.app.vault.getAbstractFileByPath(s[k]) instanceof (k === 'tracker' ? TFile : TFolder))) x.descEl.createDiv({ cls: 'mod-warning', text: k === 'tracker' ? 'There is no note with this name in the vault.' : k === 'handovers' || k === 'newCases' ? 'This folder does not exist yet. It is made when it is needed.' : 'There is no folder with this name in the vault.' }); }; say();
      x.setName(name).addText(t => { t.setValue(s[k]).onChange(v => { s[k] = v.trim().replace(/^\/+|\/+$/g, ''); say(); own.save(); again(); }); t.inputEl.size = 38; });
    });

    const sla = new SettingGroup(el).setHeading('SLA times, in minutes');
    for (const sev of Object.keys(s.sla)) sla.addSetting(x => {
      const say = (): void => { x.setDesc(`Respond within ${span(s.sla[sev][0])}, resolve within ${span(s.sla[sev][1])}.`); }; x.setName(sev); say();
      for (const i of [0, 1] as const) x.addText(t => { t.setValue(String(s.sla[sev][i])).onChange(v => { const n = Math.round(+v); if (!(n > 0)) return; s.sla[sev][i] = n; say(); done(); }); t.inputEl.type = 'number'; t.inputEl.min = '1'; t.inputEl.setAttr('aria-label', `${sev}: ${i ? 'resolve' : 'respond'} within, in minutes`); t.inputEl.addClass('socd-mins'); });
    });
    reset(sla, 'Usual SLA times', () => { s.sla = defaults().sla; });

    const look = new SettingGroup(el).setHeading('Lookups and emails');
    look.addSetting(x => x.setName('Sources and keys').setDesc('Your keys for VirusTotal, AbuseIPDB and the others, and how many points each one gives.').addButton(b => b.setButtonText('Open').onClick(async () => { (this.app as App & { setting?: { close(): void } }).setting?.close(); const d = await own.show('Lookup'); d.run('sources', '', d.root); })));
    look.addSetting(x => { x.setName('Our own addresses'); const say = (): void => { const L = badRules(s.own); x.setDesc('Domains, IPs and ranges that are never sent to a lookup service, one per line.'); if (L.length) x.descEl.createDiv({ cls: 'mod-warning', text: `These lines cannot be read, so they protect nothing: ${L.join(', ')}` }); }; area(x, s.own, 'example.com', v => { s.own = v; say(); }); say(); });
    look.addSetting(x => { x.setName('Names worth copying').setDesc('Emails from a domain that looks like one of these are pointed out, one per line.'); area(x, s.brands, 'example.com', v => { s.brands = v; }); });
    look.addSetting(x => { x.setName('Email types').setDesc('The choices when you resolve a reported email, one per line.'); area(x, s.emailTypes, 'Spam', v => { if (v.length) { s.emailTypes = v; own.custom(); } }); });
    el.scrollTop = at; if (had < 0) return; // the keyboard stays where it was
    const L = all(), to = goTo ? L.find(x => x.dataset.socd === goTo) : L[Math.min(had, L.length - 1)]; (to?.hasClass('is-disabled') ? to.parentElement?.querySelector<HTMLElement>('.clickable-icon:not(.is-disabled)') : to)?.focus({ preventScroll: true });
  }
}
