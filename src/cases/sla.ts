/** The SLA clock. It starts when the alert was raised, or when the case was created if that is not recorded. */
import { dur, ms, span } from '../util.ts';
import { startOf, type Case } from './model.ts';

export type Policy = Record<string, [respond: number, resolve: number]>;
export interface Clock { label: string; target: string; due: number; end: number; off?: boolean; cls: string; left: number; late: boolean; share: number; text: string; short: string }

export const noClock = (c: Case, policy: Policy): string => !c.incident ? 'No SLA, because this is not an incident.' : !c.sev ? 'Set a severity to start the SLA clock.' : !policy[c.sev] ? `${c.sev} cases have no SLA.` : !startOf(c) ? 'Add a created time to start the SLA clock.' : '';

/** which: 0 is time to respond, 1 is time to resolve. */
export function clock(c: Case, which: 0 | 1, policy: Policy, done: boolean, now: number): Clock {
  const mins = policy[c.sev][which], start = startOf(c), due = start + mins * 6e4, end = which ? ms(c.resolved) : ms(c.responded) || (done ? ms(c.resolved) : 0);
  const base = { label: which ? 'Resolve' : 'Respond', target: span(mins), due, end };
  if (done && !end) return { ...base, off: true, cls: 'idle', left: 0, late: false, share: 0, text: 'Not recorded', short: 'SLA not recorded' };
  const left = due - (end || now), late = left < 0, share = Math.min(1, Math.max(0, left / (mins * 6e4))), took = end - start;
  return {
    ...base, left, late, share, cls: late ? 'late' : !end && share < .25 ? 'risk' : 'ok',
    text: end ? (late ? `Missed by ${dur(left)}` : took > -6e4 ? `Met in ${dur(took)}` : 'Met') : late ? `${dur(left)} late` : `${dur(left, left < 36e5)} left`,
    short: end ? (late ? 'SLA missed' : 'SLA met') : late ? `${dur(left)} late` : `${base.label} in ${dur(left, left < 36e5)}`,
  };
}
/** The one clock a card shows: respond until someone has, then resolve. */
export const mainClock = (c: Case, policy: Policy, done: boolean, now: number): Clock | null => noClock(c, policy) ? null : clock(c, done || c.responded ? 1 : 0, policy, done, now);
