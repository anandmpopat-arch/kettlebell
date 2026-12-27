/* Turns the saved history into the numbers shown on the Progress tab. */
import { byId, GROUPS } from './library.js';
import { AREAS, dayOf, startOfDay } from './rules.js';
import { readLoad } from './training.js';

/* ---------- weeks start on Monday and are counted in whole numbers ---------- */

export const weekOf = ts => Math.floor((dayOf(ts) + 3) / 7);
export const weekStart = week => startOfDay(week * 7 - 3);
const range = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);

/* the first thing ever logged */
export const began = state => Math.min(...[...state.log.map(w => w.end), ...state.hiit.map(h => h.at)]);
export const weeksSoFar = (state, now) => weekOf(now) - weekOf(began(state)) + 1;

/*
  The weeks to draw. A new history starts at the left and fills up towards the right;
  after n weeks the oldest one drops off.
*/
export function weeksToShow(state, now, n) {
  const here = weekOf(now), from = Math.max(weekOf(Math.min(began(state), now)), here - n + 1);
  return range(from, from + n - 1);
}

/* ---------- sets a week for each muscle group ---------- */

export function weeklySets(state, weeks) {
  const by = new Map(weeks.map(week => [week, { week, ...Object.fromEntries(GROUPS.map(([g]) => [g, 0])) }]));
  for (const w of state.log) { const row = by.get(weekOf(w.end)); if (row) for (const i of w.items) if (byId[i.id]) row[byId[i.id].group] += i.sets.length; }
  return [...by.values()];
}

/* ---------- what happened on each day ---------- */

export function days(state) {
  const by = new Map(), at = ts => { const d = dayOf(ts); if (!by.has(d)) by.set(d, { workouts: [], hiit: [] }); return by.get(d); };
  state.log.forEach(w => at(w.end).workouts.push(w)); state.hiit.forEach(h => at(h.at).hiit.push(h));
  return by;
}

/* ---------- one exercise over time ---------- */

/*
  One entry for each workout it was in: the heaviest weight used, and the most reps done with it.
  light marks days when a lighter weight was given on purpose.
*/
export function sessions(state, id) {
  const out = [];
  for (const w of state.log) for (const i of w.items) if (i.id === id && i.sets.length) {
    const kg = Math.max(...i.sets.map(s => readLoad(s.load).kg)), top = i.sets.filter(s => readLoad(s.load).kg === kg), best = top.reduce((a, s) => s.reps > a.reps ? s : a);
    out.push({ at: w.end, kg, load: best.load, step: best.step, reps: best.reps, sets: i.sets, light: !!i.light, hurt: !!i.hurt });
  }
  return out;
}

/* exercises that have been done, with how often, in the order of the Exercises tab */
export function doneExercises(state) {
  const n = {};
  for (const w of state.log) for (const i of w.items) if (byId[i.id] && i.sets.length) n[i.id] = (n[i.id] || 0) + 1;
  return GROUPS.map(([g, name]) => [name, Object.keys(byId).filter(id => byId[id].group === g && n[id]).map(id => ({ id, n: n[id] }))]).filter(([, list]) => list.length);
}

/* the one shown first: the exercise with a kettlebell that was done most in the last six weeks */
export function favourite(state, now) {
  const n = {};
  for (const w of state.log) for (const i of w.items) if (byId[i.id] && !i.light) n[i.id] = (n[i.id] || 0) + (now - w.end < 42 * 864e5 ? 1 : 0.01) * (Math.max(...i.sets.map(s => readLoad(s.load).bells.length)) ? 1 : 0.2);
  return Object.keys(n).sort((a, b) => n[b] - n[a])[0] || doneExercises(state)[0]?.[1][0].id || '';
}

/* ---------- the three scores ---------- */

export const scores = state => state.log.map(w => ({ at: w.end, ...Object.fromEntries(AREAS.map(a => [a, w.scores[a]])), worse: w.checked?.worse || [] }));
