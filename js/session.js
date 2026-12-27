/*
  The workout in progress. Every timer is an end time on the real clock, so it stays right if the
  phone locks, and the whole thing is saved after each step so it can be picked up again.

  at = { type: 'warm', i } | { type: 'change', i, r } | { type: 'set', i, r, side } | { type: 'rest', i, r } | { type: 'end' }
*/
import { byId } from './library.js';
import { PACE, nextRound, setSeconds, stateFor, kitOf, readLoad } from './training.js';
import { CHANGE, REST, outside } from './planner.js';

const SEC = 1000;
/* longer away than this and the workout waits where it was left */
export const AWAY = 5 * 60 * SEC;

export function begin(plan, now) {
  const live = { id: now, start: now, plan: JSON.parse(JSON.stringify(plan)), gone: [], sets: [], hurt: [], ask: -1, paused: 0, seen: now, scores: {}, at: null, from: now, until: 0 };
  go(live, { type: 'warm', i: 0 }, now);
  return live;
}

const sidesOf = it => it.sides === 2 && !PACE[it.id].alternate ? ['L', 'R'] : [''];
const itemAt = live => live.plan.items[live.at.i];

/* move to a step and start its timer, if it has one */
function go(live, at, now) {
  live.at = at; live.from = now; live.until = 0;
  const seconds = at.type === 'warm' ? live.plan.warm[at.i].seconds : at.type === 'change' ? CHANGE : at.type === 'rest' ? REST
    : at.type === 'set' && live.plan.items[at.i].hold ? live.plan.items[at.i].reps : 0;
  if (seconds) live.until = now + seconds * SEC;
  if (at.type === 'set') live.at.side = at.side ?? sidesOf(live.plan.items[at.i])[0];
}

/* the exercise after (i, r), missing out any that were skipped */
function following(live, i, r) {
  const { items, rounds } = live.plan;
  for (;;) {
    i++;
    if (i >= items.length) { i = 0; r++; }
    if (r >= rounds) return null;
    if (!items[i].skipped) return { i, r };
    if (items.every(k => k.skipped)) return null;
  }
}

function onward(live, now) {
  const { i, r } = live.at, next = following(live, i, r);
  if (!next) return go(live, { type: 'end' }, now);
  go(live, { type: next.r > r ? 'rest' : 'change', ...next }, now);
}

/* finish the set on screen; reps is what was asked unless told otherwise */
export function done(live, now, reps) {
  if (live.at.type !== 'set') return;
  const it = itemAt(live), sides = sidesOf(it), n = sides.indexOf(live.at.side);
  if (n + 1 < sides.length) { live.at = { ...live.at, side: sides[n + 1] }; live.from = now; return; }
  const amount = reps ?? (it.hold && live.until ? Math.max(1, Math.min(it.reps, Math.round((now - live.from) / SEC))) : it.reps);
  live.sets.push({ id: it.id, i: live.at.i, r: live.at.r, load: it.load, step: it.step, reps: amount, left: null, asked: it.reps, light: !!it.light });
  live.ask = live.sets.length - 1;
  onward(live, now);
}

/* how long the whole workout will take, using what was really done so far */
export function projected(live) {
  const { items, rounds } = live.plan;
  let sec = outside(items.length, rounds);
  for (let r = 0; r < rounds; r++) items.forEach((it, i) => {
    const s = live.sets.find(k => k.i === i && k.r === r);
    sec += s ? setSeconds(byId[s.id], s.step, s.reps) : it.skipped ? 0 : setSeconds(byId[it.id], it.step, it.reps);
  });
  return sec;
}

/* "How many more could you have done?" 0, 1 (one to three) or 4 (four or more). It sets up the next round. */
export function answer(live, state, left, reps) {
  const s = live.sets[live.ask];
  if (!s) return null;
  s.left = left;
  if (reps !== undefined) s.reps = reps;
  const it = live.plan.items[s.i];
  let change = null;
  if (it && it.id === s.id && s.r + 1 < live.plan.rounds) {
    const x = byId[s.id], kit = kitOf(state), st = { ...stateFor(x, state, kit), step: it.step, load: s.load, mode: it.light ? 'set' : it.find ? 'find' : 'set' };
    change = nextRound(x, st, s, kit);
    if (it.light && change.why === 'more') change = { ...change, reps: s.reps, why: '' };
    it.asked ??= it.reps;
    it.load = change.load; it.reps = change.reps;
    /* extra reps are only added while the workout still fits the time */
    const least = Math.min(change.reps, s.reps), by = it.hold ? 5 : 1;
    while (it.reps - by >= least && projected(live) > live.plan.minutes * 60 + 90) it.reps -= by;
    if (change.why === 'more' && it.reps <= s.reps) change = { ...change, why: '' };
    change = { ...change, reps: it.reps };
  }
  return change;
}
export const closeAsk = live => { live.ask = -1; };
/* take a set back: "I didn't do that one" */
export function dropSet(live) { if (live.ask >= 0) { live.sets.splice(live.ask, 1); live.ask = -1; } }

/* move on past any timers that have run out; true if the step changed */
export function tick(live, now) {
  let moved = false;
  while (!live.paused && live.until && now >= live.until) {
    const t = live.until, { type, i, r } = live.at;
    if (type === 'warm') { const first = following(live, -1, 0); go(live, i + 1 < live.plan.warm.length ? { type: 'warm', i: i + 1 } : first ? { type: 'change', ...first } : { type: 'end' }, t); }
    else if (type === 'change' || type === 'rest') go(live, { type: 'set', i, r }, t);
    else if (type === 'set') done(live, t, live.plan.items[i].reps);
    else break;
    moved = true;
  }
  return moved;
}

/* skip the timer, or skip the rest of the warm-up step */
export const skipAhead = (live, now) => { if (live.until) { live.until = now; tick(live, now); } };
export const addTime = (live, seconds) => { if (live.until) live.until += seconds * SEC; };

export function pause(live, now) { if (!live.paused) live.paused = now; }
export function resume(live, now) {
  if (!live.paused) return;
  const gap = now - live.paused;
  live.paused = 0; live.seen = now; live.from += gap;
  if (live.until) live.until = Math.max(live.until + gap, now + 5 * SEC);
}
/* called when the app comes back: after a long time away the workout waits to be resumed */
export function comeBack(live, now) {
  if (!live.paused && now - live.seen > AWAY && now - Math.max(live.seen, live.until || 0) > AWAY) live.paused = live.seen;
  return !!live.paused;
}

/* put a different exercise in a place; if it is up now it starts after a normal changeover, and a rest carries on */
export function replace(live, index, item, now) {
  const old = live.plan.items[index];
  if (live.sets.some(s => s.id === old.id) && !live.gone.some(g => g.id === old.id)) live.gone.push(old);
  live.plan.items[index] = { ...item, slot: old.slot };
  if (live.at.i === index && ['set', 'change'].includes(live.at.type)) go(live, { type: 'change', i: index, r: live.at.r }, now);
}

/* leave an exercise out for the rest of the workout */
export function skipItem(live, index, now) {
  live.plan.items[index].skipped = true;
  if (live.at.i !== index || !['set', 'change', 'rest'].includes(live.at.type)) return;
  const next = following(live, live.at.i, live.at.r);
  if (next && live.at.type === 'rest' && next.r === live.at.r) live.at = { type: 'rest', ...next };        /* the rest carries on */
  else onward(live, now);
}

/* ---------- for the screen ---------- */

export const secondsLeft = (live, now) => live.until ? Math.max(0, Math.ceil(((live.until - (live.paused || now)) / SEC) - 0.02)) : 0;

/* With two kettlebells the hands swap every round. Right hand first in the list. */
export function handsFor(live, it, r) {
  const b = readLoad(it.load).bells;
  if (b.length < 2 || b[0] === b[1]) return null;
  return (r + Math.floor(live.start / 864e5)) % 2 ? { R: b[1], L: b[0] } : { R: b[0], L: b[1] };
}

export function upNext(live) {
  const { type, i, r } = live.at;
  if (type === 'warm') {
    if (i + 1 < live.plan.warm.length) return { warm: live.plan.warm[i + 1] };
    const first = following(live, -1, 0);
    return first ? { item: live.plan.items[first.i], ...first } : null;
  }
  if (type === 'end') return null;
  if (type !== 'set') return { item: live.plan.items[i], i, r };
  const n = following(live, i, r);
  return n ? { item: live.plan.items[n.i], ...n, rest: n.r > r } : null;
}
