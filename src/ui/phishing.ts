/** One reported email: what is wrong with it on the left, what the user saw on the right, and the decision at the top. */
import type { Case } from '../cases/model.ts';
import { newCase } from '../cases/state.ts';
import type { Undo } from '../cases/store.ts';
import { defang, defangAll, phrase, typeOf } from '../lookup/ioc.ts';
import { attachedMail, lookOf, openMail, peek, type Mail } from '../phishing/mail.ts';
import { TYPES, VERDICT, guessType, inert, nextSteps, numberIn, summary, type MailWord } from '../phishing/note.ts';
import { Pdf, type Drawn } from '../phishing/pdf.ts';
import { page } from '../phishing/render.ts';
import { TABS, bytes, clean, type Check, type MailTab, type Mark } from '../phishing/rows.ts';
import type { MailVerdict } from '../settings.ts';
import { day, iso, many, reason } from '../util.ts';
import { imageDataUrl, previewText } from '../vendor/responder/soc/preview.ts';
import { head, pick, said } from './bits.ts';
import type { Action, Desk } from './desk.ts';
import { missing, warn } from './folders.ts';
import { Html, btn, fill, html, icon, raw, tf } from './html.ts';
import { toLookup } from './lookup.ts';
import { openTicket } from './ticket.ts';
import { Win } from './win.ts';

const VIEWS = ['Rendered', 'HTML', 'Plain text', 'Source'];
export const fresh = () => ({
  mail: null as Mail | null, busy: '', error: '', q: '', more: 1,
  /** Subject and sender of the emails in the vault, read once per file. */
  heads: new Map<string, { subject: string; from: string }>(), reading: false,
  pl: 'Details' as MailTab, pr: 'Rendered', links: true, flags: new Set<string>(), flash: '',
  /** Attachments that have a tab, by position, and the PDFs that were opened. */
  open: [] as number[], pdfs: new Map<number, Pdf>(),
});
const LOOK: Record<Mark, [cls: string, icon: string, says: string]> = { bad: ['late', 'warning-circle', 'Problem'], warn: ['risk', 'minus-circle', 'Worth checking'], good: ['ok', 'check-circle', 'Looks fine'] };
const VD: Record<MailWord, [cls: string, icon: string]> = { Malicious: ['late', 'warning-circle'], Suspicious: ['risk', 'warning'], Safe: ['ok', 'check-circle'] };
const stOf = (d: Desk, r: Check): Mark | undefined => d.mail.flags.has(r.id) ? 'bad' : r.k;
const outer = (m: Mail): Mail => m.parent ? outer(m.parent) : m, domainOf = (m: Mail): string => m.report.headers.fromAddress.split('@').pop()?.toLowerCase() ?? '';
/** A reopened email keeps its record, with no verdict, so that the link to its case is not lost. */
const verdictOf = (d: Desk, m: Mail): MailVerdict | undefined => d.s.mails[m.hash]?.verdict ? d.s.mails[m.hash] : undefined;
/** The case this email belongs to: the one it was added to, or the one with the number in its file name. */
function caseOf(d: Desk, m: Mail): Case | undefined { const v = d.s.mails[m.hash], n = numberIn(outer(m).name); return (v?.case ? d.cases.get(v.case) : undefined) ?? (n ? d.cases.byNumber(n) : undefined); }

/* ── before an email is open ── */
interface Item { path: string; name: string; size: number; at: number; id: string; c?: Case; v?: MailVerdict }
function mails(d: Desk): Item[] {
  const dir = d.s.emails + '/', by = new Map(Object.values(d.s.mails).filter(v => v.verdict).map(v => [v.path, v]));
  return d.app.vault.getFiles().filter(f => f.path.startsWith(dir) && /^(eml|msg)$/i.test(f.extension)).map(f => { const id = numberIn(f.name), c = id ? d.cases.byNumber(id) : undefined; return { path: f.path, name: f.basename, size: f.stat.size, at: Date.parse(c?.created || '') || f.stat.ctime, id, c, v: by.get(f.path) }; }).sort((a, b) => b.at - a.at);
}
function start(d: Desk): Html {
  const st = d.mail, all = mails(d), q = st.q.trim().toLowerCase(), of = (x: Item) => st.heads.get(x.path), hit = all.filter(x => !q || `${x.name} ${of(x)?.subject ?? ''} ${of(x)?.from ?? ''} ${x.c?.title ?? ''} ${x.v?.verdict ?? x.c?.verdict ?? ''}`.toLowerCase().includes(q)), cap = st.more * 12;
  return html`<div class="start scroll" data-s="mailstart"><div class="drop ${st.busy ? 'busy' : ''}" aria-busy="${tf(st.busy)}">${icon('envelope-open')}<h2>${st.busy ? 'Reading the email' : 'Open a reported email'}</h2><p>${st.busy || 'Drop an .eml file here. It is read on this computer and nothing is sent.'}</p>${btn('Choose a file', 'mailfile', { c: 'main', off: !!st.busy })}</div>
${st.error ? html`<div class="fail" role="alert">${icon('warning')}<p>${st.error}</p></div>` : ''}
${all.length ? html`<div class="mails"><div class="lqh"><h2>${many(all.length, 'email')} in your vault</h2>${all.length > 8 ? html`<div class="find">${icon('magnifying-glass')}<input type="search" data-find data-k="mq" placeholder="Find an email" aria-label="Find an email" value="${st.q}"><kbd>/</kbd></div>` : ''}</div><div class="rows">${hit.slice(0, cap).map(x => html`<button type="button" data-do="mailopen" data-a="${x.path}" data-k="mo-${x.path}">${icon('envelope-simple')}<span class="g"><b>${of(x)?.subject || x.c?.title || x.name.replace(/^RQ-?\d+\s*[-_:]*\s*/i, '') || x.name}</b><span class="dim sm">${[x.id, of(x)?.from && `from ${of(x)!.from}`, day(x.at), bytes(x.size)].filter(Boolean).join(', ')}</span></span>${x.v ? html`<span class="sm vdt ${VD[x.v.verdict as MailWord]?.[0]}">${icon(VD[x.v.verdict as MailWord]?.[1] ?? 'flag')}${x.v.verdict}</span>` : x.c?.verdict ? html`<span class="sm dim">${said(x.c.verdict)}</span>` : ''}${icon('caret-right')}</button>`)}${hit.length ? '' : raw('<p class="empty">No emails match.</p>')}</div>${hit.length > cap ? btn(`Show more of ${hit.length - cap}`, 'mailmore', { c: 'small' }) : ''}</div>` : missing(d, 'emails') ? html`<p class="dim sm">The folder for reported emails, ${d.s.emails}, is not in this vault.</p>${warn(d, 'emails')}` : html`<p class="dim sm">Emails saved in ${d.s.emails} are listed here.</p>`}</div>`;
}

async function subjects(d: Desk): Promise<void> {
  const st = d.mail, L = mails(d).filter(x => !st.heads.has(x.path)); if (st.reading || !L.length) return; st.reading = true;
  for (const x of L) try { st.heads.set(x.path, await peek(d.app, x.path)); } catch { st.heads.set(x.path, { subject: '', from: '' }); } // the file name is shown instead
  st.reading = false; if (d.tab === 'Phishing' && !st.mail) d.draw();
}

/* ── an open email ── */
const look = (d: Desk): string => { const m = d.mail.mail!, v = verdictOf(d, m); return `band ${v ? VD[v.verdict as MailWord]?.[0] ?? '' : 'idle'}`; };
function band(d: Desk): Html {
  const m = d.mail.mail!, v = verdictOf(d, m), c = caseOf(d, m), inner = m.report.attachments.map((a, i) => ({ a, i })).filter(x => attachedMail(x.a)), of = (k: Mark): Check[] => m.rows.filter(r => stOf(d, r) === k && (r.s || d.mail.flags.has(r.id))), bad = of('bad'), warn = of('warn');
  const chips = (k: Mark, L: Check[], t: string): Html | '' => { if (!L.length) return ''; const by = new Map<string, Check[]>(); for (const r of L) { const n = r.s || `${r.n} flagged`; by.set(n, [...by.get(n) ?? [], r]); } return html`<div class="${LOOK[k][0]}" role="group" aria-label="${t}"><b>${t}</b>${[...by].map(([n, R]) => html`<button type="button" data-do="find" data-a="${R[0].id}" data-k="fd-${R[0].id}">${icon(LOOK[k][1])}${n}${R.length > 1 ? ` (${R.length})` : ''}</button>`)}</div>`; };
  return html`<div class="pband"><div><h2>${m.head.subject}</h2><p class="dim">From ${m.head.from}${m.head.when ? `, ${m.head.when}` : ''}</p>${m.parent ? html`<p class="dim">Attached to "${m.parent.head.subject}". <button type="button" class="lk" data-do="mailback" data-k="mailback">Back to that email</button></p>` : inner.length ? html`<p class="dim">${inner.length > 1 ? `${inner.length} emails are` : 'The reported email is'} attached to this one. ${inner.slice(0, 3).map(x => html`<button type="button" class="lk" data-do="mailin" data-a="${x.i}" data-k="in-${x.i}">Open ${inner.length > 1 ? clean(x.a.filename, 40) : 'it'}</button> `)}</p>` : ''}</div>
<div class="rz">${v ? html`<p class="vd ${VD[v.verdict as MailWord]?.[0]}">${icon(VD[v.verdict as MailWord]?.[1] ?? 'flag')}Resolved as ${v.verdict.toLowerCase()}</p>${c ? btn('Open ticket', 'open', { a: c.path, c: 'main', k: 'mailcase' }) : ''}${btn('Reopen', 'reopen', { i: 'arrow-counter-clockwise' })}` : html`<span class="dim">Resolve as</span>${VERDICT.map(t => btn(t, 'resolve', { a: t, c: VD[t][0], i: VD[t][1] }))}${c ? btn('Open ticket', 'open', { a: c.path, k: 'mailcase', x: html`title="${c.id} ${c.title}"` }) : ''}`}${btn('Open another', 'mailclose', { i: 'envelope-open' })}</div></div>
<div class="finds">${chips('bad', bad, many(bad.length, 'problem'))}${chips('warn', warn, `${warn.length} worth checking`)}${bad.length + warn.length ? '' : raw('<p class="dim">No problems found.</p>')}</div>`;
}
function left(d: Desk): Html {
  const st = d.mail, m = st.mail!, worst = (t: MailTab): Mark | undefined => (['bad', 'warn'] as const).find(k => m.rows.some(r => r.tab === t && stOf(d, r) === k)), R = m.rows.filter(r => r.tab === st.pl);
  return html`<div class="tabs" role="tablist" aria-label="Email checks">${TABS.map(t => { const w = worst(t); return html`<button type="button" role="tab" aria-selected="${tf(t === st.pl)}" tabindex="${t === st.pl ? 0 : -1}" data-do="pl" data-a="${t}" data-k="pl-${t}">${w ? html`<span class="${LOOK[w][0]} pm">${icon(LOOK[w][1])}</span>` : ''}${t}${w ? html`<span class="vh">, ${LOOK[w][2].toLowerCase()}</span>` : ''}</button>`; })}</div>
<div class="scroll" role="tabpanel" aria-label="${st.pl}" data-s="pl-${st.pl}"><div class="rowsw">${R.map(r => {
    const k = stOf(d, r), none = /^(None|Not recorded)$/.test(r.v), a = r.tab === 'Attachments' && r.file != null ? m.report.attachments[r.file] : undefined, see = a ? lookOf(a) : '';
    return html`<div class="pr ${k ? LOOK[k][0] : ''} ${st.flash === r.id ? 'flash' : ''}" data-row="${r.id}">${k ? icon(LOOK[k][1]) : raw('<span></span>')}<b>${k ? html`<span class="vh">${LOOK[k][2]}: </span>` : ''}${r.n}</b><div class="v"><span class="${none && !k ? 'dim' : ''} ${r.mono ? 'mono sm' : ''}">${r.v}</span>${r.y ? html`<p class="y">${r.y}</p>` : ''}${st.flags.has(r.id) ? raw('<p class="y">Flagged by you.</p>') : ''}${a && attachedMail(a) ? html`<div class="go">${btn('Open this email', 'mailin', { a: r.file, c: 'small', i: 'envelope-open', k: `inr-${r.file}` })}</div>` : see ? html`<div class="go">${btn({ pdf: 'Show PDF', image: 'Show picture', text: 'Show as text' }[see], 'pr', { a: `file:${r.file}`, c: 'small', k: `see-${r.file}` })}</div>` : ''}</div>${none ? raw('<span></span>') : html`<button type="button" class="ib hasmenu" data-do="mailmenu" data-a="${r.id}" data-k="mm-${r.id}" aria-haspopup="menu" aria-expanded="false" aria-label="More for ${r.n}">${icon('dots-three-vertical')}</button>`}</div>`;
  })}${R.length ? '' : html`<p class="empty">${{ URLs: 'There are no links in this email.', Attachments: 'Nothing is attached.', 'X-headers': 'There are no extra headers.', Transmission: 'The headers do not show how it travelled.' }[st.pl as string] ?? 'Nothing to show.'}</p>`}</div></div>`;
}
const fileAt = (st: Desk['mail']): number => st.pr.startsWith('file:') ? +st.pr.slice(5) : -1;
function tabs(d: Desk): Html {
  const st = d.mail, m = st.mail!, one = (k: string, label: Html | string, title = ''): Html => html`<button type="button" role="tab" aria-selected="${tf(k === st.pr)}" tabindex="${k === st.pr ? 0 : -1}" data-do="pr" data-a="${k}" data-k="pr-${k}"${title ? html` title="${title}"` : ''}>${label}</button>`;
  return html`${VIEWS.map(v => one(v, v))}${st.open.map(i => { const n = clean(m.report.attachments[i].filename, 120); return one(`file:${i}`, html`${icon('paperclip')}<span class="fn">${n}</span>`, n); })}`;
}
const LIMIT = 200_000;
function text(t: string, k: string, none: string): Html {
  const cut = t.length > LIMIT; return t.trim() ? html`${cut ? html`<div class="pbar"><span class="dim sm">Only the first ${bytes(LIMIT)} of ${bytes(t.length)} are shown.</span></div>` : ''}<pre class="srcv scroll" data-s="tx-${k}" tabindex="0">${defangAll(cut ? t.slice(0, LIMIT) : t)}</pre>` : html`<p class="empty">${none}</p>`;
}
function right(d: Desk): Html {
  const st = d.mail, m = st.mail!, r = m.report, i = fileAt(st), a = r.attachments[i], links = html`<button type="button" class="btn small" data-do="links" data-k="links" aria-pressed="${tf(st.links)}">${icon(st.links ? 'check' : 'link-simple')}Show where links go</button>`;
  if (st.pr === 'HTML') return text(r.htmlSource, 'html', 'This email has no HTML part.'); if (st.pr === 'Plain text') return text(r.text || r.htmlText, 'plain', 'This email has no text.'); if (st.pr === 'Source') return text(m.raw, 'src', 'The file is empty.');
  if (!a) return html`<div class="pbar"><span class="dim sm sp">Links are off and remote pictures are blocked.</span>${links}</div><div class="pstage fr"><iframe title="The email as the user saw it" sandbox="" referrerpolicy="no-referrer" srcdoc="${page(r.htmlSource, r.text || r.htmlText, m.pictures, st.links)}"></iframe></div>`;
  const see = lookOf(a), facts = m.rows.filter(x => x.file === i && x.y && (x.k === 'bad' || x.k === 'warn')), found = facts.length ? html`<ul class="pfind">${facts.slice(0, 6).map(x => html`<li><span class="${LOOK[x.k!][0]} pm">${icon(LOOK[x.k!][1])}</span><span>${x.tab === 'URLs' ? `Links to ${x.v}. ` : ''}${x.y}</span></li>`)}</ul>` : '';
  if (see === 'text') { const t = previewText(a.bytes, LIMIT, a.charset); return html`<div class="pbar"><span class="dim sm">Shown as text. Nothing in it is run.${t.truncated ? ` Only the first ${bytes(LIMIT)} are shown.` : ''}</span></div>${text(t.text, st.pr, 'This file is empty.')}${found}`; }
  if (see === 'image') { const u = imageDataUrl(a.bytes, a.sniffed); return html`<div class="pstage" data-s="img" tabindex="0" role="region" aria-label="Picture">${u ? html`<img class="shot" src="${u}" alt="${clean(a.filename, 120)}">` : raw('<p class="empty">This picture is larger than 8 MB, so it is not drawn.</p>')}</div>${found}`; }
  if (!see) return raw('<p class="empty">This kind of file is not shown here.</p>');
  const p = st.pdfs.get(i), name = clean(a.filename, 80); if (!p || p.state === 'opening') return raw('<p class="empty" role="status">Opening the PDF.</p>');
  if (p.state === 'failed') return html`<div class="pstage"><div class="fail">${icon('warning')}<p><b>This PDF could not be drawn.</b> ${clean(p.why, 200)}</p></div></div>${found}`;
  if (p.state === 'locked') return html`<div class="pstage"><div class="lockd">${icon('key')}<h3>This PDF is locked with a password</h3><p class="dim">Senders often write the password in the email itself.</p><div class="lockr"><input class="box" data-pw data-k="pdfpw" aria-label="Password for the PDF" autocomplete="off" spellcheck="false">${btn('Open', 'pdfgo', { c: 'main' })}</div>${p.why ? html`<p class="warn" role="alert">${p.why}</p>` : ''}</div></div>${found}`;
  return html`<div class="pbar">${btn(icon('caret-left'), 'pg', { a: -1, c: 'small', off: p.page <= 1, x: raw('aria-label="Previous page"') })}<span class="num">${p.page} of ${p.pages}</span>${btn(icon('caret-right'), 'pg', { a: 1, c: 'small', off: p.page >= p.pages, x: raw('aria-label="Next page"') })}<i class="sp"></i>${links}${btn(icon('minus'), 'zoom', { a: -1, c: 'small', off: p.zoom === .25, x: raw('aria-label="Zoom out"') })}<button type="button" class="num zl" data-do="fit" data-k="fit" title="Fit to the width">${p.zoom ? `${Math.round(p.zoom * 100)}%` : 'Fit'}</button>${btn(icon('plus'), 'zoom', { a: 1, c: 'small', off: p.zoom === 3, x: raw('aria-label="Zoom in"') })}</div>
<div class="pstage pdfs" data-s="pdf-${i}" tabindex="0" role="region" aria-label="${name}, page ${p.page} of ${p.pages}"><div class="pdf ${st.links ? 'showl' : ''}"></div></div>${found}`;
}
/** What the right side depends on. It is only drawn again when this changes, because a frame that is drawn again starts from the top. */
function rightKey(d: Desk): string { const st = d.mail, i = fileAt(st), p = st.pdfs.get(i); return [st.pr, st.pr === 'Rendered' || p ? st.links : '', p ? [p.state, p.why, p.page, p.zoom].join() : ''].join('|'); }

export function draw(d: Desk): Html {
  const m = d.mail.mail; if (!m) return start(d); need(d);
  return html`<div class="${look(d)}" role="group" aria-label="This email">${band(d)}</div><div class="split ph" data-mail="${m.hash}"><section class="pane">${left(d)}</section><section class="pane"><div class="tabs" role="tablist" aria-label="Email content">${tabs(d)}</div><div class="ppr" role="tabpanel" aria-label="Email content" data-key="${rightKey(d)}">${right(d)}</div></section></div>`;
}
export function update(d: Desk): boolean {
  const m = d.mail.mail, w = d.view.querySelector<HTMLElement>('.ph'), top = d.view.querySelector<HTMLElement>(':scope>.band'); if (!m || !w || !top || w.dataset.mail !== m.hash) return false; need(d);
  const [l, r] = w.querySelectorAll<HTMLElement>(':scope>.pane'), body = r.querySelector<HTMLElement>('.ppr')!, k = rightKey(d), other = body.dataset.key !== k, put = fill;
  d.keep(d.view, () => { top.className = look(d); put(top, band(d)); put(l, left(d)); put(r.querySelector('.tabs')!, tabs(d)); if (other) { body.dataset.key = k; put(body, right(d)); } });
  after(d, other); return true;
}
export function after(d: Desk, right = true): void { const st = d.mail; if (!st.mail) { void subjects(d); return; } if (st.flash) { d.root.querySelector(`[data-row="${CSS.escape(st.flash)}"]`)?.scrollIntoView({ block: 'nearest' }); st.flash = ''; } if (right) void paint(d); }

/* ── the PDF page ── */
/** Opens the PDF of the tab that is showing. PDFs in other tabs stay closed until someone looks at them. */
function need(d: Desk): void { const st = d.mail, i = fileAt(st), a = st.mail?.report.attachments[i]; if (a && lookOf(a) === 'pdf' && !st.pdfs.has(i)) st.pdfs.set(i, new Pdf(a.bytes, () => d.draw())); }
async function paint(d: Desk): Promise<void> {
  const p = d.mail.pdfs.get(fileAt(d.mail)), stage = d.root.querySelector<HTMLElement>('.pstage.pdfs'); if (!p || p.state !== 'ready' || !stage) return;
  if (p.shown) place(d, p.shown); // the last page stays on screen until the new one is ready
  try { const x = await p.draw(Math.round(Math.max(240, Math.min(stage.clientWidth - 40, 900))), d.root.win.devicePixelRatio || 1); if (x && p === d.mail.pdfs.get(fileAt(d.mail))) place(d, x); } catch (e) { p.state = 'failed'; p.why = reason(e); d.draw(); }
}
function place(d: Desk, x: Drawn): void {
  const box = d.root.querySelector<HTMLElement>('.pstage.pdfs .pdf'); if (!box) return; box.style.width = `${x.width}px`; fill(box, html`${x.links.map(l => { const to = clean(defang(l.url), 200); return html`<span class="plink ${l.left > 50 ? 'r' : ''}" style="left:${l.left}%;top:${l.top}%;width:${l.width}%;height:${l.height}%" title="Goes to ${to}"><i>Goes to ${to}</i></span>`; })}`); box.prepend(x.canvas);
}

/* ── opening ── */
export function leave(d: Desk): void { for (const p of d.mail.pdfs.values()) p.close(); d.mail.pdfs.clear(); }
function show(d: Desk, m: Mail | null): void {
  leave(d); Object.assign(d.mail, { mail: m, pl: 'Details', pr: 'Rendered', flags: new Set(), flash: '', open: m ? m.report.attachments.map((a, i) => lookOf(a) === 'pdf' ? i : -1).filter(i => i >= 0).slice(0, 4) : [] });
}
async function read(d: Desk, name: string, path: string, get: () => Promise<ArrayBuffer | Uint8Array>, parent: Mail | null = null): Promise<void> {
  const st = d.mail; if (st.busy) return; st.busy = name; st.error = ''; d.draw(); await new Promise(r => d.root.win.setTimeout(r, 30)); // so the screen can say it first
  try { show(d, await openMail(name, path, new Uint8Array(await get()), d.s.own, d.s.brands, parent)); d.fallback = 'pl-Details'; } catch (e) { st.error = reason(e); if (st.mail) d.fail(e); } finally { st.busy = ''; } d.draw(); if (st.mail) d.focusKey('pl-Details');
}
const readFile = (d: Desk, f: File): Promise<void> => read(d, f.name, '', () => f.arrayBuffer());
export function drop(d: Desk, el: HTMLElement): void {
  const mine = (e: DragEvent): boolean => d.tab === 'Phishing' && !!e.dataTransfer?.types.includes('Files'), light = (on: boolean): void => { d.view?.classList.toggle('dropping', on); };
  el.addEventListener('dragover', e => { if (!mine(e)) return; e.preventDefault(); e.stopPropagation(); e.dataTransfer!.dropEffect = 'copy'; light(true); });
  el.addEventListener('dragleave', e => { if (!el.contains(e.relatedTarget as Node | null)) light(false); });
  el.addEventListener('drop', e => { if (!mine(e)) return; e.preventDefault(); e.stopPropagation(); light(false); const L = [...e.dataTransfer!.files], f = L.find(x => /\.(eml|msg)$/i.test(x.name)) ?? L[0]; if (f) void readFile(d, f); });
}

/* ── deciding ── */
class Resolve extends Win {
  private readonly m: Mail; private ver: MailWord; private type: string; private note = ''; private readonly off: Set<string>;
  constructor(d: Desk, m: Mail, ver: MailWord) {
    super(d); this.m = m; this.ver = ver; const guess = guessType(m.rows, m.head.subject); this.type = TYPES.includes(guess) ? guess : TYPES.includes('Other') ? 'Other' : TYPES[0]; this.off = new Set(this.rows().filter(r => stOf(d, r) !== 'bad').map(r => r.id));
    Object.assign(this.does, { rver: (a: string) => { this.ver = a as MailWord; this.draw(); }, only: () => this.save(false), both: () => this.save(true) });
  }
  label(): string { return 'Resolve this email'; }
  private rows(): Check[] { const { d, m } = this, of = (k: Mark): Check[] => m.rows.filter(r => stOf(d, r) === k && (r.s || d.mail.flags.has(r.id))); return [...of('bad'), ...of('warn')]; }
  html(): Html {
    const c = caseOf(this.d, this.m), R = this.rows();
    return html`${head('Resolve this email', 'flag')}<div class="dlg" data-s="dlg"><div class="f"><p>Verdict</p><div class="seg" role="group" aria-label="Verdict">${VERDICT.map(v => html`<button type="button" class="${VD[v][0]}" data-do="rver" data-a="${v}" data-k="rv-${v}" aria-pressed="${tf(v === this.ver)}">${icon(VD[v][1])}${v}</button>`)}</div></div>
${this.ver === 'Safe' ? '' : html`<label class="f">Type${pick('type', TYPES, this.type, 'Type', { c: 'edged' })}</label><div class="f"><p>Findings to put in the case</p>${R.length ? html`<div class="rows">${R.map(r => html`<label><input type="checkbox" class="ck" data-rf="${r.id}" data-k="rf-${r.id}"${this.off.has(r.id) ? '' : raw(' checked')}><span class="g fd"><b>${r.n}</b> ${r.mono ? `${r.v.slice(0, 16)}…` : r.v.length > 160 ? `${r.v.slice(0, 160)}…` : r.v}</span></label>`)}</div>` : raw('<p class="dim">Nothing was found or flagged. You can still write a note.</p>')}</div>`}
<label class="f">Note<textarea class="box" rows="2" data-f="note" data-k="r-note" placeholder="Anything the next analyst should know">${this.note}</textarea></label><footer>${btn('Resolve only', 'only')}${btn(c ? `Resolve and add to ${c.id || 'the case'}` : 'Resolve and create case', 'both', { c: 'main' })}</footer></div>`;
  }
  override input(_: Desk, e: Event): void { const t = e.target as HTMLTextAreaElement; if (t.dataset.f === 'note') this.note = t.value; }
  override change(_: Desk, e: Event): void { const t = e.target as HTMLInputElement; if (t.dataset.f === 'type') this.type = t.value; else if (t.dataset.rf) { if (t.checked) this.off.delete(t.dataset.rf); else this.off.add(t.dataset.rf); } }
  private async save(put: boolean): Promise<void> {
    const { d, m, ver } = this, { s } = d, c = caseOf(d, m), rows = ver === 'Safe' ? [] : this.rows().filter(r => !this.off.has(r.id)), words = summary(ver, ver === 'Safe' ? '' : this.type, rows, domainOf(m), this.note), was = s.mails, verdict = { Malicious: 'true-positive', Suspicious: '', Safe: 'false-positive' }[ver]; let path = c?.path ?? '';
    this.back = `pl-${d.mail.pl}`; this.close();
    await d.act(async () => {
      const back: Undo[] = [];
      if (put && c) { const t = await d.cases.texts(c.path); back.push(await d.cases.saveText(c.path, 'Summary', [t.desc, words].filter(Boolean).join('\n\n'))); if (verdict !== c.verdict && (!c.verdict || was[m.hash]?.case === c.path)) back.push(await d.cases.save(c.path, { verdict })); }
      else if (put) {
        const id = numberIn(outer(m).name), subject = m.head.subject.replace(/\[\[|\]\]/g, x => x[0]), title = `Reported email: ${subject}`, col = Math.max(0, s.statuses.findIndex((x, i) => i > 0 && !x.done)), now = iso(Date.now());
        const r = await d.cases.create(newCase(s, { id, title, full: [id, title].filter(Boolean).join(' - '), kind: 'Phishing', sev: { Malicious: 'High', Suspicious: 'Medium', Safe: 'Informational' }[ver], status: s.statuses[col].id, col, step: 2, responded: now, verdict }), { desc: words, next: nextSteps(ver, rows) }); path = r.path; back.push(r.undo); d.board.moved = r.path;
      }
      s.mails = { ...s.mails, [m.hash]: { verdict: ver, type: ver === 'Safe' ? '' : this.type, note: inert(this.note), at: iso(Date.now()), path: outer(m).path, case: path } }; d.plugin.save();
      return async () => { s.mails = was; d.plugin.save(); for (const u of back.reverse()) await u(); };
    }, !put ? `Resolved as ${ver.toLowerCase()}` : c ? `Resolved, and added to ${c.id || c.title}` : 'Resolved, and a case was created', put ? ['Open', () => openTicket(d, path)] : undefined);
  }
}

export function input(d: Desk, e: Event): void { const t = e.target as HTMLInputElement; if (t.dataset.k === 'mq') { d.mail.q = t.value; d.mail.more = 1; d.draw(); } }
export function key(d: Desk, e: KeyboardEvent): boolean {
  const t = e.target as HTMLInputElement; if (e.key === 'Enter' && t.matches('[data-pw]')) { unlock(d); return true; } if (e.key === 'Escape' && t.dataset.k === 'mq' && d.mail.q) { d.mail.q = ''; d.draw(); return true; } return false;
}
function unlock(d: Desk): void { const t = d.root.querySelector<HTMLInputElement>('[data-pw]'); if (t?.value) d.mail.pdfs.get(fileAt(d.mail))?.unlock(t.value); }
const pdf = (d: Desk, f: (p: Pdf) => void): void => { const p = d.mail.pdfs.get(fileAt(d.mail)); if (!p) return; f(p); d.fallback = `pr-${d.mail.pr}`; d.draw(); };
export const does: Record<string, Action> = {
  mailfile: d => { const f = d.root.doc.createElement('input'); f.type = 'file'; f.accept = '.eml,.msg,message/rfc822'; f.addEventListener('change', () => { if (f.files?.[0]) void readFile(d, f.files[0]); }); f.click(); },
  mailopen: (d, a) => { const f = d.cases.file(a); return read(d, f.name, f.path, () => d.app.vault.readBinary(f)); }, mailmore: d => { d.mail.more++; d.draw(); },
  mailin: (d, a) => { const m = d.mail.mail, x = m?.report.attachments[+a]; return m && x && read(d, x.filename, m.path, async () => x.bytes, m); }, mailback: d => { const p = d.mail.mail?.parent; if (p) { show(d, p); d.fallback = 'pl-Details'; d.draw(); } },
  mailclose: d => { const m = d.mail.mail; show(d, null); d.fallback = m?.path ? `mo-${m.path}` : 'mailfile'; d.draw(); },
  pl: (d, a) => { d.mail.pl = a as MailTab; d.draw(); }, links: d => { d.mail.links = !d.mail.links; d.draw(); },
  pr: (d, a) => { const st = d.mail; st.pr = a; const i = fileAt(st); if (i >= 0 && !st.open.includes(i)) st.open = [...st.open, i].sort((x, y) => x - y); d.draw(); },
  pg: (d, a) => pdf(d, p => { p.page = Math.min(p.pages, Math.max(1, p.page + +a)); }), zoom: (d, a) => pdf(d, p => p.step(+a)), fit: d => pdf(d, p => { p.zoom = 0; }), pdfgo: d => unlock(d),
  find: (d, a) => { const r = d.mail.mail?.rows.find(x => x.id === a); if (r) { d.mail.pl = r.tab; d.mail.flash = r.id; d.draw(); } },
  mailmenu: (d, a, el) => {
    const st = d.mail, r = st.mail?.rows.find(x => x.id === a); if (!r) return; const on = st.flags.has(r.id), t = r.q ? typeOf(r.q) : '';
    d.menu(el, [{ t: on ? 'Remove your flag' : 'Flag as malicious', i: 'flag', go: () => { if (on) st.flags.delete(r.id); else st.flags.add(r.id); d.draw(); } }, t && { t: `Look up this ${phrase(t)}`, i: 'magnifying-glass', go: () => toLookup(d, [r.q!], true) }, { t: 'Copy', i: 'copy', go: () => d.copy(defangAll(r.v), 'Copied') }], `Actions for ${r.n}`);
  },
  resolve: (d, a) => { if (d.mail.mail) new Resolve(d, d.mail.mail, a as MailWord).show(`rv-${a}`); },
  reopen: d => { const m = d.mail.mail; if (!m) return; const was = d.s.mails, put = (x: typeof was): void => { d.s.mails = x; d.plugin.save(); }; d.fallback = 'resolveMalicious'; return d.act(() => { put({ ...was, ...(was[m.hash] ? { [m.hash]: { ...was[m.hash], verdict: '' } } : {}) }); // the link to its case stays, so resolving again does not make a second one
 return () => put(was); }, 'Reopened'); },
};
