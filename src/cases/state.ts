/** Where a case stands right now: its clock, whether it is old, and what comes first on the board. */
import type { Settings } from '../settings.ts';
import { DAY, iso, ms } from '../util.ts';
import type { Case } from './model.ts';
import { mainClock, type Clock } from './sla.ts';

export const isDone = (c: Case, s: Settings): boolean => !!s.statuses[c.col]?.done;
export const live = (c: Case, s: Settings, now = Date.now()): Clock | null => mainClock(c, s.sla, isDone(c, s), now);
export const madeAt = (c: Case): number => ms(c.created) || ms(c.alerted);
/** Many older notes have no resolved time, only the day they were completed, or neither. */
const closedAt = (c: Case): number => ms(c.resolved) || (c.closed.length === 10 ? ms(c.closed) + DAY : ms(c.closed)) || madeAt(c); // a day without a time counts to its end
export const isOld = (c: Case, s: Settings, now = Date.now()): boolean => !isDone(c, s) && madeAt(c) > 0 && now - madeAt(c) > 30 * DAY;
export const isEarlier = (c: Case, s: Settings, now = Date.now()): boolean => isDone(c, s) && now - closedAt(c) > DAY;
export const isLate = (c: Case, s: Settings, now = Date.now()): boolean => !isDone(c, s) && !!live(c, s, now)?.late;
export function isSoon(c: Case, s: Settings, now = Date.now()): boolean { const k = isDone(c, s) ? null : live(c, s, now); return !!k && !k.late && (k.left < 36e5 || k.cls === 'risk'); }
/** Open cases by what is due first, closed ones by what was closed last. */
export const order = (s: Settings, now = Date.now()) => (a: Case, b: Case): number =>
  isDone(a, s) ? closedAt(b) - closedAt(a) : (live(a, s, now)?.due ?? Infinity) - (live(b, s, now)?.due ?? Infinity) || madeAt(b) - madeAt(a);

/** Cases to offer when something is added to one: open, not forgotten, and what is due first at the top. */
export const openCases = (all: Case[], s: Settings, now = Date.now()): Case[] => all.filter(c => !isDone(c, s) && !isOld(c, s, now)).sort(order(s, now));

/** A case that has not been written to a note yet. */
export const newCase = (s: Settings, o: Partial<Case> = {}): Case => ({
  path: '', full: '', id: '', rule: '', title: '', kind: '', tags: [], sev: '', status: s.statuses[0].id, col: 0, step: 0,
  created: iso(Date.now()), alerted: '', responded: '', resolved: '', closed: '', verdict: '', who: s.me ? [s.me] : [], incident: true, iocs: [], uid: '', parent: '', project: '', ...o,
});
