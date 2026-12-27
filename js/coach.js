/*
  What to suggest today, and what to remember after each workout.
*/
import { LIBRARY, byId } from './library.js';
import { AREAS, DAY, dayOf, startOfDay, hasKit } from './rules.js';
import { kitOf, loadsFor, stateFor, stepUp, stepBack, learn, readLoad } from './training.js';

const last = list => list[list.length - 1];

/* ---------- which workout next ---------- */

export function nextKind(state) {
  const w = last(state.log.filter(k => k.kind !== 'D'));
  if (!w) return 'A';
  return w.full ? { A: 'B', B: 'C', C: 'A' }[w.kind] : w.kind;
}

/* hard days (main workouts or HIIT) in a row, up to today or yesterday */
export function hardRun(state, now) {
  const hard = new Set([...state.log.filter(w => w.kind !== 'D').map(w => dayOf(w.end)), ...state.hiit.map(h => dayOf(h.at))]);
  let d = dayOf(now), n = 0;
  if (!hard.has(d)) d--;
  while (hard.has(d)) { n++; d--; }
  return n;
}

export function suggestion(state, now) {
  const run = hardRun(state, now), main = state.log.filter(w => w.kind !== 'D' && dayOf(now) - dayOf(w.end) < 7).length;
  if (run >= 3) return { kind: 'D', rest: true, text: `You've had ${run === 3 ? 'three' : run} hard days in a row. Rest today, or do the lighter workout D.` };
  if (main >= 3) return { kind: 'D', rest: false, text: `You've done ${main === 3 ? 'three' : main} main workouts in the last seven days. D is the lighter extra one.` };
  return { kind: nextKind(state), rest: false, text: '' };
}

/* 20 minutes for the first two weeks, then whatever was chosen last */
export function minutesToday(state, now) {
  return !state.log.length || now - state.log[0].start < 14 * DAY ? 20 : state.settings.minutes;
}

/* ---------- the plan changes every four to six weeks ---------- */

export function blockFor(state, now) {
  const b = state.block;
  if (!b.start) return { n: b.n, week: 1, isNew: false };
  const days = dayOf(now) - dayOf(b.start), done = state.log.filter(w => w.block === b.n && w.start >= b.start && w.kind !== 'D').length;
  const due = days >= 42 || (days >= 35 && done >= 12);
  return due ? { n: b.n + 1, week: 1, isNew: true } : { n: b.n, week: Math.floor(days / 7) + 1, isNew: false };
}

/* ---------- a break of ten days or more: everything goes back one level, once ---------- */

export function backFromBreak(state, now) {
  const w = last(state.log);
  if (!w || now - w.end < 10 * DAY || state.breakAfter === w.id) return 0;
  const kit = kitOf(state);
  for (const x of LIBRARY) if (state.ex[x.id]?.mode === 'set') state.ex[x.id] = stepBack(x, stateFor(x, state, kit), kit);
  state.breakAfter = w.id;
  if (state.block.start) state.block.start += now - w.end;       /* the break does not use up the plan */
  return dayOf(now) - dayOf(w.end);
}

/* ---------- the next-day question ---------- */

export function dueCheck(state, now) {
  const w = last(state.log);
  return w && !w.checked && dayOf(now) > dayOf(w.end) ? w : null;
}

export function answerCheck(state, id, worse, now) {
  const w = state.log.find(k => k.id === id);
  if (!w) return;
  w.checked = { at: now, worse: AREAS.filter(a => worse.includes(a)) };
  for (const a of w.checked.worse) state.hold[a] = id;
}

/* areas that deserve a professional's opinion: worse after two workouts running, or scores that keep climbing */
export function worrying(state) {
  const three = state.log.slice(-3), asked = state.log.filter(w => w.checked).slice(-2);
  return AREAS.filter(a => (asked.length === 2 && asked.every(w => w.checked.worse.includes(a))) ||
    (three.length === 3 && three[2].scores[a] >= 3 && three[0].scores[a] < three[1].scores[a] && three[1].scores[a] < three[2].scores[a]));
}

/* ---------- HIIT ---------- */

/* a past day has no exact time, so the very end of that day is used, which keeps the 48 hours safe */
export function logHiit(state, { daysAgo = 0, legs = true, press = true }, now) {
  const at = daysAgo ? startOfDay(dayOf(now) - daysAgo + 1) - 6e4 : now, entry = { id: now, at, legs, press };
  state.hiit.push(entry);
  state.hiit.sort((a, b) => a.at - b.at);
  return entry;
}

/* ---------- after a workout ---------- */

/*
  live = { id, start, plan, gone: items swapped out, sets: [{ id, load, step, reps, left }], hurt: [{ id, area }] }
  Saves the workout, works out the next target for each exercise, and returns what changed.
*/
export function finish(state, live, now) {
  const { plan } = live, kit = kitOf(state), changes = [];
  const items = [...plan.items, ...live.gone].map(it => ({ it, sets: live.sets.filter(s => s.id === it.id) })).filter(k => k.sets.length);
  if (!items.length) return null;
  const canUse = x => !state.ex[x.id]?.off && hasKit(x, kit), hurt = new Set(live.hurt.map(h => h.id));

  for (const { it, sets } of items) {
    const x = byId[it.id], before = stateFor(x, state, kit);
    if (it.light || it.eased || hurt.has(it.id)) { state.ex[it.id] = { ...before, last: now }; continue; }
    const { state: after, change } = learn(x, before, sets, { reps: it.asked ?? it.reps, rounds: plan.rounds, trimmed: it.trimmed }, kit, canUse);
    state.ex[it.id] = { ...after, last: now };
    if (change) changes.push({ id: it.id, change, load: after.load, step: after.step, reps: after.reps, wide: after.wide && !before.wide, from: { load: before.load, step: before.step }, finding: before.mode === 'find' });
    /* the single-leg version has done its job: the two-leg exercise moves on to the next weight */
    if (change === 'up' && it.from && state.ex[it.from]?.step === 'single') {
      const p = byId[it.from], ps = stateFor(p, state, kit), list = loadsFor(p, kit), next = list[list.indexOf(ps.load) + 1];
      if (next !== undefined) { state.ex[it.from] = { ...stepUp(p, ps, kit, () => false), last: ps.last }; changes.push({ id: it.from, change: 'up', load: state.ex[it.from].load, step: '', reps: state.ex[it.from].reps, from: { load: ps.load, step: 'single' } }); }
    }
  }

  /* areas that were left out come back one level lower */
  for (const a of plan.held || []) {
    if (!state.hold[a]) continue;
    delete state.hold[a];
    for (const x of LIBRARY) if (x.areas[a] > 0 && state.ex[x.id]?.mode === 'set') state.ex[x.id] = stepBack(x, stateFor(x, state, kit), kit);
  }

  const done = live.sets.length, planned = plan.items.length * plan.rounds;
  const w = {
    id: live.id, kind: plan.kind, block: plan.block, minutes: plan.minutes, start: live.start, end: now,
    scores: { ...plan.scores }, held: [...(plan.held || [])], full: done >= planned / 2, planned,
    press: live.sets.some(s => byId[s.id].press),
    items: items.map(({ it, sets }) => ({ id: it.id, slot: it.slot, ...(it.light ? { light: true } : {}), ...(hurt.has(it.id) ? { hurt: live.hurt.find(h => h.id === it.id).area } : {}),
      sets: sets.map(s => ({ load: s.load, step: s.step, reps: s.reps, left: s.left ?? null })) }))
  };
  state.log.push(w);
  state.log.sort((a, b) => a.end - b.end);
  if (plan.kind !== 'D' && (state.block.n !== plan.block || !state.block.start)) state.block = { n: plan.block, start: live.start, swaps: state.block.n === plan.block ? state.block.swaps : {} };
  return { workout: w, changes };
}

/* "This hurts": the second time, the exercise is removed until it is switched back on */
export function markHurt(state, id) {
  const kit = kitOf(state), st = stateFor(byId[id], state, kit), hurt = (st.hurt || 0) + 1;
  state.ex[id] = { ...st, hurt, off: st.off || hurt >= 2 };
  return state.ex[id].off;
}
export function setOff(state, id, off) {
  const st = stateFor(byId[id], state, kitOf(state));
  state.ex[id] = { ...st, off, hurt: off ? st.hurt : 0 };
}

/* ---------- backups ---------- */

export function backupDue(state, now) {
  if (!state.log.length) return false;
  const since = state.backup.last || state.log[0].start;
  return now - since >= 14 * DAY && last(state.log).end > (state.backup.last || 0);
}

export const heaviest = item => Math.max(0, ...item.sets.map(s => readLoad(s.load).kg));
