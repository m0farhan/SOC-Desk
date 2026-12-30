/** The indicators being looked up. Results are kept in memory only and are gone when Obsidian closes. */
import { requestUrl, type App } from 'obsidian';
import { keyOf, type Settings } from '../settings.ts';
import { isHash, ownedBy, refang, typeOf } from './ioc.ts';
import { NAMES, SOURCES, rank, score, type Entry, type Scored, type SourceName } from './score.ts';
import { ask, type Send } from './sources.ts';
import { unwrapUrl } from '../vendor/responder/soc/phish.ts';

const PATIENCE = 20_000;
export const send: Send = async r => {
  const reply = requestUrl({ url: r.url, method: r.method ?? 'GET', headers: r.headers, body: r.body, contentType: r.contentType, throw: false }); let timer = 0;
  try { const x = await Promise.race([reply, new Promise<never>((_, no) => { timer = window.setTimeout(() => no(new Error('timeout')), PATIENCE); })]); let body: unknown = null; try { body = x.json; } catch { /* not JSON: the reader says it could not read it */ } return { status: x.status, body }; } finally { window.clearTimeout(timer); }
};

/** The words of a pasted text that can be indicators. Plain words such as "IP:" are left out, a value that is mistyped is kept so it can be pointed out. */
export const split = (text: string): string[] => [...new Set(text.split(/\s+/).map(w => refang(w.replace(/^[("'<`*|]+|[)"'>`*|.,;]+$/g, '').replace(/^((?:\d{1,3}\.){3}\d{1,3}):\d+$/, '$1'))).filter(w => w && !/^[a-z]{1,24}:?$/i.test(w) && !/^[-*>•|#]+$/.test(w)))];
/** A link that a mail gateway rewrote (Safe Links) is checked as the link it leads to: the gateway's own site says nothing, and its address holds the reader's. */
const inner = (v: string): string => { const to = typeOf(v) === 'URL' ? unwrapUrl(v).target : ''; return typeOf(to) === 'URL' ? to : v; };

export class Lookups {
  text = ''; list: Entry[] = []; sel = 0; msg = ''; fresh = false; sending: Send = send;
  /** Values another screen handed over, and the text they were put in the box as. A link is looked up exactly as it was, until that text is changed. */
  given: { text: string; values: string[] } | null = null;
  private readonly app: App; private readonly cfg: () => Settings; private readonly changed: () => void;
  constructor(app: App, cfg: () => Settings, changed: () => void) { this.app = app; this.cfg = cfg; this.changed = changed; }
  hasKey = (n: SourceName): boolean => !!keyOf(this.app, n);
  score(e: Entry): Scored { return score(e, this.cfg().points, this.hasKey); }
  asks(e: Entry): SourceName[] { return NAMES.filter(n => SOURCES[n].can(e.t) && this.hasKey(n)); }
  private entry = (v: string): Entry => { const t = typeOf(v), own = t && !isHash(t) ? ownedBy(v, this.cfg().own) : ''; return { v, t, own, state: !t ? 'odd' : own ? 'own' : 'ready', at: Date.now(), r: {}, wait: {}, seen: null }; };

  /** Looks up everything in the box, or one entry again. */
  async start(only?: Entry): Promise<void> {
    if (!only) { this.list = [...new Set((this.given?.text === this.text ? this.given.values : split(this.text)).map(inner))].map(this.entry); this.sel = 0; this.msg = this.list.length ? '' : 'Paste at least one IP, domain, URL or hash first.'; }
    const L = (only ? [only] : this.list).filter(e => e.state === 'ready' || e.state === 'done'), mine = this.list; if (!L.length) { void this.notes(this.list); return this.changed(); }
    for (const e of L) Object.assign(e, { state: 'checking', r: {}, wait: {}, seen: null }); this.fresh = true; void this.notes(only ? L : this.list); this.changed();
    await Promise.all(L.map(async e => {
      const gone = (): boolean => !this.list.includes(e);
      await Promise.all(this.asks(e).map(async n => { e.r[n] = await ask(n, e.t, e.v, keyOf(this.app, n), this.cfg().own, x => this.sending(x), w => { e.wait[n] = w; if (!gone()) this.changed(); }, gone); delete e.wait[n]; if (!gone()) this.changed(); }));
      e.state = 'done'; e.at = Date.now(); if (!gone()) this.changed();
    }));
    if (this.list !== mine) return; const now = this.list[this.sel]; // the worst goes to the top, and what is being read stays selected
    if (!only) { const first = this.sel === 0; this.list.sort((a, b) => rank(b, this.score(b)) - rank(a, this.score(a))); this.sel = first ? 0 : Math.max(0, this.list.indexOf(now)); } this.changed(); this.fresh = false;
  }

  /** Finds the notes that mention an indicator, written plainly or made safe. */
  private async notes(L: Entry[]): Promise<void> {
    const q = L.filter(e => e.t).map(e => ({ e, r: mention(e.v), hits: [] as { path: string; at: number }[] })); if (!q.length) return; const dir = this.cfg().cases + '/';
    for (const f of this.app.vault.getMarkdownFiles()) {
      if (!f.path.startsWith(dir)) continue; let t = ''; try { t = (await this.app.vault.cachedRead(f)).replace(/\[\.\]|\(\.\)|\{\.\}|\[dot\]|\(dot\)/gi, '.').replace(/hxxp/gi, 'http').replace(/\[:\/\/\]/g, '://').replace(/\[:\]/g, ':').replace(/\[@\]|\[at\]|\(at\)/gi, '@'); } catch { continue; }
      for (const x of q) if (x.r.test(t)) x.hits.push({ path: f.path, at: f.stat.ctime });
    }
    for (const x of q) x.e.seen = x.hits.sort((a, b) => b.at - a.at).map(h => h.path); this.changed();
  }
}
/** The value on its own: 1.2.3.4 is not found in 11.2.3.45, and a domain is also found as the end of a longer host name. */
export function mention(v: string): RegExp {
  const x = v.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&'), k = typeOf(v);
  return new RegExp(k === 'IP address' ? `(?<![\\d.])${x}(?!\\d|\\.\\d)` : k === 'Domain' ? `(?<![\\w-])${x}(?![\\w-]|\\.\\w)` : k === 'URL' ? `${x}(?![\\w/?=&%-])` : `(?<![\\w.+-])${x}(?![\\w-]|\\.\\w)`, 'i');
}
