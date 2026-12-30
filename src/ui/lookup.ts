/** One place to check an indicator: one score, why it is that score, and where it was seen before. */
import { addition, typeFor } from '../cases/iocs.ts';
import { nameOf } from '../cases/model.ts';
import { openCases } from '../cases/state.ts';
import { copyKeys, keyOf, keysInResponder, setKey } from '../settings.ts';
import { defang, phrase, refang, typeOf } from '../lookup/ioc.ts';
import { split } from '../lookup/run.ts';
import { NAMES, SOURCES, type Entry, type SourceName } from '../lookup/score.ts';
import { iso, many, stamp, when } from '../util.ts';
import { empty, head, tile } from './bits.ts';
import type { Action, Desk } from './desk.ts';
import { Html, btn, html, icon, raw } from './html.ts';
import { openTicket } from './ticket.ts';
import { Win } from './win.ts';

const list = (w: string[]): string => w.length < 2 ? w.join('') : `${w.slice(0, -1).join(', ')} and ${w[w.length - 1]}`, low = (s: string): string => s.charAt(0).toLowerCase() + s.slice(1), dot = (s: string): string => /[.!?]$/.test(s) ? s : `${s}.`;
const now = (d: Desk): Entry | undefined => d.plugin.lk.list[d.plugin.lk.sel];
/** One value as it is. A list or a sentence is split like pasted text. link: this is one link from an email, so a space belongs to it. */
const exact = (v: string, link: boolean): string[] => { if (typeOf(v)) return [v]; if (link && /^https?:/i.test(v)) try { return [new URL(v).href]; } catch { /* split it */ } return split(v); };
/** Puts values in the box. They are only sent when Look up is pressed, or right away with go. */
export function toLookup(d: Desk, values: string[], go = false): void {
  const lk = d.plugin.lk; lk.text = values.map(v => defang(refang(v))).join('\n'); lk.given = { text: lk.text, values: values.flatMap(v => exact(v.trim(), go)) }; lk.msg = go ? '' : `${many(values.length, 'indicator is', 'indicators are')} ready. Nothing is sent until you press Look up.`; d.go('Lookup'); d.focusKey('lkgo'); if (go) void lk.start();
}
/** The result as text for a note or a message, with every address made safe. */
function say(d: Desk, e: Entry): string {
  const s = d.plugin.lk.score(e); return [`${defang(e.v)} (${e.t || 'not recognised'}): ${s.label}${s.n != null ? `, ${s.n} out of 100` : ''}`, ...s.rows.map(r => `- ${r.n}: ${[r.a.head, ...r.a.more].map(dot).join(' ')}`), ...s.skip.filter(x => SOURCES[x[0] as SourceName] && e.r[x[0] as SourceName]).map(x => `- ${x[0]}: ${x[1]}.`), ...s.fail.map(f => `- ${f[0]}: no answer. ${f[1]}`), ...(e.state === 'done' ? [`Checked ${stamp(iso(e.at))} UTC`] : [])].join('\n');
}

function detail(d: Desk, e: Entry): Html {
  const lk = d.plugin.lk, s = lk.score(e), name = html`<h2 class="wrap ${e.v.length > 40 ? 'long mono' : ''}">${defang(e.v)}</h2>`, box = (x: Html): Html => html`<div class="scroll lkres ${lk.fresh ? 'fresh' : ''}" data-s="lk-${e.v}">${x}</div>`;
  if (e.state === 'checking') {
    const L = lk.asks(e), left = L.filter(n => !e.r[n]);
    return box(html`<div class="band lband idle" aria-busy="true"><span class="sc xl sk"></span><div>${name}<p class="vd">${left.length === L.length ? `Checking ${many(L.length, 'source')}` : `Waiting for ${list(left)}`}</p><p class="dim">${e.t}</p></div></div><div class="body"><section><h3 class="vh">Sources</h3>${L.map(n => { const r = e.r[n]; return html`<div class="src"><h4>${n}</h4><div>${r ? html`<p class="fnd">${'fail' in r ? 'No answer' : r.head}</p><p class="dim">${'fail' in r ? r.fail : r.more[0]}</p>` : e.wait[n] ? html`<p class="dim">${e.wait[n]}.</p>` : raw('<div aria-hidden="true"><p class="sk" style="width:60%">Finding</p><p class="sk" style="width:38%;margin-top:8px">Reason</p></div>')}</div>${r ? raw('<span></span>') : raw('<span class="sk" aria-hidden="true">Points</span>')}</div>`; })}</section></div>`);
  }
  if (e.state !== 'done') return box(html`<div class="band lband idle"><span class="sc xl">${icon(s.icon)}</span><div>${name}<p class="vd">${s.label}</p><p>${e.state === 'own' ? `This is ${e.own === 'company' ? 'one of our own addresses' : 'an internal address'}, so nothing was sent to any outside source. Check it in CrowdStrike or Wiz instead.` : e.state === 'odd' ? 'This does not look like an IP, domain, URL, hash or email address. Check it for typing mistakes.' : `Recognised as ${/^[aeiou]/i.test(e.t) ? 'an' : 'a'} ${phrase(e.t)}. Press Look up to check it.`}</p></div></div>${e.t ? html`<div class="body"><section><h3>In your notes</h3>${seen(d, e)}</section></div>` : ''}`);
  const bad = s.rows.filter(r => r.a.worry || r.share >= .2), zone = s.n == null ? -1 : s.n >= 60 ? 2 : s.n >= 20 ? 1 : 0, facts = new Map<string, string>(); for (const n of NAMES) { const r = e.r[n]; if (r && !('fail' in r)) for (const [k, v] of r.facts ?? []) if (!facts.has(k)) facts.set(k, v); }
  const asked = NAMES.filter(n => e.r[n]), why = s.fail.length && s.n == null ? `${list(s.fail.map(f => f[0]))} did not answer, so a low score here would not mean it is safe.` : !asked.length ? 'No source was asked, because no key is saved for this type of indicator. Add one in Sources and keys.' : s.n == null ? s.rows.length ? 'Only the site this link is on was checked, not the link itself, so this does not say the page is safe. Links that hold one of our own addresses are never sent whole.' : 'None of the sources has a record of it. That does not prove it is safe.'
    : bad.length ? `${bad.length} of ${many(s.rows.length, 'source')} raised a concern. Strongest: ${s.rows[0].n}, ${low(s.rows[0].a.head)}.` : `${s.rows.length === 1 ? `${s.rows[0].n} did not raise a concern` : `None of the ${s.rows.length} sources raised a concern`}. That does not prove it is safe.`;
  return box(html`<div class="band lband ${s.cls}"><span class="sc xl" role="img" aria-label="${s.n != null ? `Score ${s.n} out of 100` : 'No score'}">${s.n ?? icon(s.icon)}</span><div>${name}<p class="vd">${icon(s.icon)}${s.label}</p><p>${why}</p><p class="dim sm">${e.t}, checked ${when(e.at)}</p><div class="acts">${asked.length ? html`${btn('Copy result', 'lkcopy', { c: 'main', i: 'copy' })}<button type="button" class="btn hasmenu" data-do="lkcase" data-k="lkcase" aria-haspopup="menu" aria-expanded="false">Add to case${icon('caret-down')}</button>` : btn('Sources and keys', 'sources', { c: 'main', i: 'gear-six', k: 'sources2' })}${btn('Check again', 'lkagain', { i: 'arrows-clockwise' })}</div></div></div>
<div class="body">${s.fail.map(f => html`<div class="fail" role="status">${icon('warning')}<p><b>${f[0]} did not answer.</b> ${f[1]}</p>${btn('Try again', 'lkagain', { c: 'small', k: `again-${f[0]}` })}</div>`)}
${s.rows.length || s.skip.length ? html`<section><h3>${s.n == null ? 'What we have so far' : `Why it scored ${s.n}`}</h3>${s.n == null ? '' : html`<div class="scale" role="img" aria-label="${s.n} on a scale of 0 to 100. Under 20 is no threat found, 20 to 59 is suspicious, 60 and over is likely malicious."><div class="z">${['#12a35c', '#ffc81f', '#dd1730'].map((c, i) => html`<i style="--zc:${c}" class="${i === zone ? 'on' : ''}"></i>`)}</div><div class="m" style="left:${Math.min(99.5, Math.max(.5, s.n))}%"><b>${s.n}</b></div><div class="l" aria-hidden="true"><span><b>0 to 19</b>No threat found</span><span><b>20 to 59</b>Suspicious</span><span><b>60 and over</b>Likely malicious</span></div></div>`}
<div>${s.rows.map(r => html`<div class="src ${r.share >= .6 ? 'late' : r.a.worry || r.share >= .2 ? 'risk' : 'ok'}"><h4>${r.n}</h4><div><p class="fnd">${r.a.head}</p><ul>${r.a.more.map(m => html`<li>${m}</li>`)}</ul>${r.a.link ? html`<button type="button" class="lk sm" data-do="url" data-a="${r.a.link}" data-k="rep-${r.n}">Open on ${r.n}${icon('arrow-square-out')}</button>` : ''}</div><div><p class="pts num"><b>${r.pts}</b> <span class="dim">of ${r.max} points</span></p><div class="meter"><i style="width:${r.max ? r.pts / r.max * 100 : 0}%"></i></div></div></div>`)}</div>
${s.skip.length ? html`<p class="dim ruleup">Not counted: ${s.skip.map(k => `${k[0]} (${k[1]})`).join(', ')}.</p>` : ''}</section>` : ''}
<div class="duo">${facts.size ? html`<section><h3>About this ${phrase(e.t)}</h3><dl class="kv">${[...facts].map(([k, v]) => html`<dt>${k}</dt><dd>${v}</dd>`)}</dl></section>` : ''}<section><h3>In your notes</h3>${seen(d, e)}</section></div>
${s.n == null ? '' : html`<details><summary class="dim" data-k="how">${icon('caret-down')}How the score is worked out</summary><p class="dim how">Each source can add a set number of points: ${s.rows.map(r => `${r.n} ${r.max}`).join(', ')}. VirusTotal gives all of its points once 10 vendors flag something. This one got ${s.got} of ${s.of} possible points, which is ${s.of ? Math.round(s.got / s.of * 100) : 0} out of 100. If any source raises a concern, the score is at least 20. You can change the points in Sources and keys.</p></details>`}</div>`);
}
function seen(d: Desk, e: Entry): Html {
  if (!e.seen) return raw('<p class="dim up">Searching your notes.</p>'); if (!e.seen.length) return raw('<p class="dim up">Not in any of your case or hunt notes.</p>');
  return html`<dl class="kv">${e.seen.slice(0, 6).map(p => { const c = d.cases.get(p), h = d.plugin.hunts.get(p), file = p.replace(/^.*\//, '').replace(/\.md$/, ''); return html`<dt>${c ? c.id || 'Case' : h ? 'Hunt' : 'Note'}</dt><dd>${c ? c.title : h ? h.title : file}<br><button type="button" class="lk" data-do="${c ? 'open' : h ? 'hunt' : 'note'}" data-a="${p}" data-k="seen-${p}">${c ? 'Open ticket' : h ? 'Open hunt' : 'Open note'}</button></dd>`; })}</dl>${e.seen.length > 6 ? html`<p class="dim up">And ${many(e.seen.length - 6, 'more note')}.</p>` : ''}`;
}

export function draw(d: Desk): Html {
  const lk = d.plugin.lk, L = lk.list, e = now(d), keys = NAMES.filter(lk.hasKey).length;
  const left = html`<div class="lq scroll" data-s="lq"><textarea class="box mono" data-find data-k="lktext" spellcheck="false" aria-label="Indicators to look up" placeholder="Paste IPs, domains, URLs or hashes, one per line">${lk.text}</textarea>${btn('Look up', 'lkgo', { c: 'main', i: 'magnifying-glass' })}<p class="dim sm">${lk.msg || (keys ? 'Nothing is sent until you press Look up. Our own addresses are never sent.' : 'No keys saved yet, so only your own notes are searched. Add your keys in Sources and keys.')}</p>
${L.length ? html`<div class="lqh"><h2>${many(L.length, 'result')}</h2>${btn('Copy all', 'lkall', { c: 'small' })}</div><div class="hits" data-s="hits">${L.map((l, i) => { const r = lk.score(l); return html`<button type="button" class="hit ${r.cls}" data-do="lksel" data-a="${i}" data-k="hit-${i}"${i === lk.sel ? raw(' aria-current="true"') : ''}><span class="sc ${l.state === 'checking' ? 'sk' : ''}">${l.state === 'checking' ? '' : r.n ?? icon(r.icon)}</span><div><b title="${defang(l.v)}">${defang(l.v)}</b><span>${r.label}</span></div></button>`; })}</div>` : ''}${btn('Sources and keys', 'sources', { i: 'gear-six', c: 'small' })}</div>`;
  return html`<div class="split lkp">${left}${e ? detail(d, e) : empty('magnifying-glass', 'Check an indicator', 'Paste an IP, domain, URL or hash. You get one score, the reasons behind it, and where it appears in your own notes.')}</div>`;
}
export function input(d: Desk, e: Event): void { const t = e.target as HTMLTextAreaElement; if (t.dataset.k === 'lktext') d.plugin.lk.text = t.value; }
export function key(d: Desk, e: KeyboardEvent): boolean { if (!(e.metaKey || e.ctrlKey) || e.key !== 'Enter' || (e.target as HTMLElement).dataset.k !== 'lktext') return false; void d.plugin.lk.start(); return true; }

/** Keys and points. A key is never shown again after it is saved. */
class Sources extends Win {
  private editing: SourceName | '' = ''; private value = ''; private old: SourceName[] = [];
  constructor(d: Desk) {
    super(d); void this.look(); Object.assign(this.does, {
      key: (a: string) => { this.editing = a as SourceName; this.value = ''; this.draw(); d.focusKey('newkey'); }, nokey: () => { const k = this.editing; this.editing = ''; this.draw(); d.focusKey(`key${k}`); }, savekey: () => this.save(),
      delkey: (a: string) => { const n = a as SourceName, was = keyOf(d.app, n); return d.act(() => { setKey(d.app, n, ''); this.editing = ''; return () => setKey(d.app, n, was); }, `${n} key removed`); },
      copykeys: async () => { const L = await copyKeys(d.app); this.old = []; this.draw(); d.draw(); d.toast(`${many(L.length, 'key')} copied from Responder`); },
    });
  }
  private async look(): Promise<void> { this.old = await keysInResponder(this.d.app); if (this.old.length) this.draw(); }
  label(): string { return 'Sources and keys'; }
  html(): Html {
    const { d } = this, p = d.s.points; return html`${head('Sources and keys', 'gear-six')}<div class="dlg" data-s="dlg"><p>Keys are kept in Obsidian's own secret storage on this computer, not in the plugin's settings file. Points decide how much each source counts towards the score.</p>
${this.old.length ? html`<div class="fail">${icon('key')}<p>Responder already has a key for ${list(this.old)}.</p>${btn('Copy here', 'copykeys', { c: 'small' })}</div>` : ''}<div class="rows">${NAMES.map(n => {
      const has = !!keyOf(d.app, n), points = html`<label class="sm pt"><input type="number" class="box num" min="0" max="100" data-pts="${n}" data-k="pts-${n}" value="${p[n]}"${has ? '' : raw(' disabled')} aria-label="Points for ${n}">points</label>`;
      return this.editing === n ? html`<div class="keyrow"><span class="g"><b>${n}</b><span class="dim sm">Paste the key from ${SOURCES[n].site}</span></span><input type="password" class="box mono" data-key data-k="newkey" value="${this.value}" aria-label="Key for ${n}" autocomplete="off" spellcheck="false">${btn('Save key', 'savekey', { c: 'main small' })}${has ? btn('Remove', 'delkey', { a: n, c: 'small' }) : ''}${btn('Cancel', 'nokey', { c: 'small' })}</div>`
        : html`<div><span class="g"><b>${n}</b><span class="dim sm">${SOURCES[n].what}</span></span><span class="sm has ${has ? 'ok' : 'idle'}">${icon(has ? 'check-circle' : 'circle')}${has ? 'Key saved' : 'No key'}</span>${btn(has ? 'Change' : 'Add key', 'key', { a: n, c: 'small' })}${SOURCES[n].points || p[n] ? points : raw('<span class="sm dim pt">facts only</span>')}</div>`;
    })}</div><footer>${btn('Done', 'close', { c: 'main', k: 'done' })}</footer></div>`;
  }
  private save(): void { const n = this.editing; if (!n) return; const v = this.value.trim(); if (!v) return this.d.toast('Paste the key first'); setKey(this.d.app, n, v); this.editing = ''; this.value = ''; this.draw(); this.d.draw(); this.d.toast(`${n} key saved`); this.d.focusKey(`key${n}`); }
  override input(_: Desk, e: Event): void { const t = e.target as HTMLInputElement; if (t.matches('[data-key]')) this.value = t.value; }
  override change(d: Desk, e: Event): void { const t = e.target as HTMLInputElement; if (!t.dataset.pts) return; d.s.points = { ...d.s.points, [t.dataset.pts]: Math.min(100, Math.max(0, Math.round(+t.value) || 0)) }; d.plugin.save(); this.draw(); d.draw(); }
  override key(_: Desk, e: KeyboardEvent): boolean { if (e.key !== 'Enter' || !(e.target as HTMLElement).matches('[data-key]')) return false; this.save(); return true; }
}

export const does: Record<string, Action> = {
  lkgo: d => { void d.plugin.lk.start(); }, lkagain: d => { const e = now(d); if (e) void d.plugin.lk.start(e.state === 'done' ? e : undefined); }, sources: d => { new Sources(d).show('done'); }, note: (d, a) => d.plugin.openNote(a),
  lksel: (d, a) => { d.plugin.lk.sel = +a; d.plugin.lk.fresh = false; d.draw(); d.root.querySelector('.lkres')?.scrollTo(0, 0); },
  lkcopy: d => { const e = now(d); return e && d.copy(say(d, e), 'Result copied, with addresses made safe'); }, lkall: d => d.copy(d.plugin.lk.list.map(e => say(d, e)).join('\n\n'), `${many(d.plugin.lk.list.length, 'result')} copied`),
  lkcase: (d, _a, el) => {
    const e = now(d); if (!e) return; const s = d.plugin.lk.score(e), line = `${defang(e.v)}: ${low(s.label)}${s.n != null ? `, ${s.n} out of 100` : ''}. ${s.rows.map(r => `${r.n}: ${dot(low(r.a.head))}`).join(' ')}`.trim(), L = openCases(d.cases.top(), d.s);
    d.menu(el, [{ p: L.length ? 'Add this result to' : 'There is no open case on your board.' }, ...L.map(c => ({ t: `${nameOf(c)} ${c.id ? c.title : ''}`.trim().slice(0, 48), html: tile(c.kind), go: () => d.act(async () => { const t = await d.cases.texts(c.path), undo = await d.cases.saveText(c.path, 'Summary', `${t.desc}${t.desc ? '\n\n' : ''}${line}`); try { const back = await d.cases.iocs(c.path, ...addition([{ type: typeFor(e.v), value: e.v, note: '' }])); return async () => { await back(); await undo(); }; } catch (x) { await undo(); throw x; } }, `Added to ${nameOf(c)}`, ['Open', () => openTicket(d, c.path)]) }))], 'Add to case');
  },
};
