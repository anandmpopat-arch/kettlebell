/*
  Builds a workout from the plan, the scores given today, the kit that is switched on and what was done before.
  Nothing is chosen that the safety rules do not allow, and the reps are adjusted so it fits the time.
*/
import { LIBRARY, byId } from './library.js';
import { AREAS, dayOf, pressing, formFor, blocked, goLighter, level } from './rules.js';
import { PACE, kitOf, loadsFor, rangeFor, setSeconds, stateFor, lighter } from './training.js';
import { PLANS, FIRST_CHOICE, FILL_IN } from './plans.js';

export const WARM = 180, CHANGE = 20, REST = 120;
/* 20 minutes is 6 exercises x 2 rounds, 25 is 5 x 3, 30 is 6 x 3 */
export const SHAPE = { 20: { n: 6, rounds: 2 }, 25: { n: 5, rounds: 3 }, 30: { n: 6, rounds: 3 } };

/* ---------- today's limits ---------- */

export function contextFor(state, { kind, scores, now }) {
  const held = AREAS.filter(a => state.hold[a]), given = Object.fromEntries(AREAS.map(a => [a, scores?.[a] || 0]));
  const eff = Object.fromEntries(AREAS.map(a => [a, held.includes(a) ? 10 : given[a]]));
  const press = pressing(state, now), two = state.log.slice(-2);
  return {
    kit: kitOf(state), scores: eff, given, held, kind, floor: kind === 'D', now, press, pressOk: press.ok,
    legsTired: state.hiit.some(h => h.legs && [0, 1].includes(dayOf(now) - dayOf(h.at))),
    /* standing on one leg only after two workouts in a row with comfortable feet */
    singleOk: two.length === 2 && two.every(w => w.scores.feet <= 2) && eff.feet <= 2,
    off: new Set(Object.keys(state.ex).filter(id => state.ex[id].off))
  };
}

/* sets done for each muscle group in the last seven days */
export function weekSets(state, now) {
  const n = { quads: 0, hams: 0, pull: 0, push: 0, core: 0, shoulder: 0 };
  for (const w of state.log) if (dayOf(now) - dayOf(w.end) < 7 && w.end <= now + 6e4) for (const i of w.items) if (byId[i.id]) n[byId[i.id].group] += i.sets.length;
  return n;
}

/* ---------- one exercise in a workout ---------- */

const settle = it => { it.sec = setSeconds(byId[it.id], it.step, it.reps); return it; };

function itemFor(state, x, slot, ctx, from) {
  const form = formFor(x, ctx), saved = stateFor(x, state, ctx.kit);
  const light = goLighter(form, ctx) || (ctx.kind === 'D' && x.group === 'pull');
  let st = light ? lighter(x, saved, ctx.kit) : saved;
  if (st.step === 'single') st = { ...st, step: x.ladder[x.ladder.length - 1] || '' };
  const range = rangeFor(x, st), reps = Math.min(range[1], Math.max(range[0], st.reps));
  return settle({ slot, id: x.id, group: x.group, drawing: form.drawing, position: form.position, load: st.load, step: st.step,
    reps, want: reps, range, sides: x.sides, hold: !!x.hold, light, find: !light && saved.mode === 'find', ...(from ? { from } : {}) });
}

/* the plan's own exercise, or its single-leg version once that is the next step */
function chosen(state, id, ctx) {
  const x = byId[id];
  if (x.single && state.ex[id]?.step === 'single' && !blocked(byId[x.single], ctx)) return { x: byId[x.single], from: id };
  return { x };
}

/* ---------- which exercises could go in each place ---------- */

const place = (x, list) => { const i = list.indexOf(x.id); return i < 0 ? 9 : i; };

function optionsFor(state, slot, ctx) {
  const want = byId[slot.id], out = [];
  const add = (x, cost, from) => {
    if (out.some(o => o.id === x.id) || blocked(x, ctx) || !loadsFor(x, ctx.kit).length) return;
    const it = itemFor(state, x, slot.slot, ctx, from), form = formFor(x, ctx);
    for (const a of AREAS) if (level(ctx.scores[a]) === 'gentle') cost += form.areas[a] * 0.8;
    if (ctx.scores.knees >= 3 && form.position === 'kneeling') cost += 1.5;
    out.push({ ...it, cost, min: shortest(x, it), max: setSeconds(x, it.step, it.range[1]) });
  };
  const own = chosen(state, slot.id, ctx);
  add(own.x, 0, own.from); add(want, own.from ? 1 : 0);
  if (slot.fixed) return out;
  for (const id of slot.also || []) add(byId[id], 1.9);
  for (const x of LIBRARY) if (x.group === slot.group) add(x, 2 + place(x, FIRST_CHOICE[x.group]) * 0.12 + (x.sides !== want.sides ? 0.3 : 0));
  (FILL_IN[slot.group] || []).forEach((g, n) => { for (const x of LIBRARY) if (x.group === g) add(x, 6 + n * 3 + place(x, FIRST_CHOICE[g]) * 0.12); });
  return out.sort((a, b) => a.cost - b.cost).slice(0, 14);
}

/* fewest reps allowed when time is short */
const floorOf = it => it.hold ? it.range[0] : it.range[0] >= 10 ? 8 : it.range[0];
const shortest = (x, it) => setSeconds(x, '', x.hold ? it.range[0] : floorOf(it));

/* ---------- time ---------- */

export const outside = (n, rounds) => WARM + CHANGE + rounds * (n - 1) * CHANGE + (rounds - 1) * REST;
export const totalSeconds = w => outside(w.items.length, w.rounds) + w.rounds * w.items.reduce((s, i) => s + i.sec, 0);

/* adjust reps so the workout fits: small exercises first, the main lifts only if they must */
export function fit(w) {
  const target = w.minutes * 60, small = i => i.group === 'shoulder' || i.group === 'core' || ['ankle', 'mini-band'].includes(byId[i.id].load);
  const shift = (it, by) => { it.reps += by * (it.hold ? 5 : 1); settle(it); };
  for (const it of w.items) { it.reps = it.want; settle(it); }
  const cut = (limit, which, low) => {
    for (;;) {
      if (totalSeconds(w) <= limit) return;
      const it = w.items.filter(i => which(i) && i.reps - (i.hold ? 5 : 1) >= low(i)).sort((a, b) => b.sec - a.sec)[0];
      if (!it) return;
      shift(it, -1);
    }
  };
  const grow = (limit, which) => {
    for (;;) {
      if (totalSeconds(w) >= limit) return;
      const it = w.items.filter(i => which(i) && i.reps + (i.hold ? 5 : 1) <= i.range[1]).sort((a, b) => a.reps / a.range[1] - b.reps / b.range[1])[0];
      if (!it) return;
      shift(it, 1);
    }
  };
  cut(target + 45, small, i => i.range[0]);
  cut(target + 95, () => true, i => i.range[0]);
  cut(target + 105, () => true, floorOf);
  while (totalSeconds(w) > target + 105) {                 /* last resort: normal speed for the longest one */
    const it = w.items.filter(i => i.step && i.step !== 'longer').sort((a, b) => b.sec - a.sec)[0];
    if (!it) break;
    it.step = ''; it.eased = true; settle(it);
  }
  grow(target - 45, i => small(i) && !i.light);
  grow(target - 95, () => true);
  for (const it of w.items) { it.trimmed = it.reps < it.want; it.stretched = it.reps > it.want; }
  w.seconds = totalSeconds(w);
  return w;
}

/* ---------- putting the exercises in order ---------- */

function choose(slots, rounds, minutes) {
  const n = slots.length, out = outside(n, rounds), most = (minutes * 60 + 105 - out) / rounds, least = (minutes * 60 - 105 - out) / rounds;
  const ideal = (minutes * 60 - out) / rounds, slack = 60 / rounds;
  let best = null, looked = 0;
  const walk = (i, picked, cost, min, max, sec) => {
    if ((best && cost >= best.cost) || min > most || ++looked > 150000) return;
    if (i === n) {
      if (n > 1 && picked[0].group === picked[n - 1].group) return;      /* the last one runs into the first when the round restarts */
      if (max < least) return;
      cost += Math.max(0, Math.abs(sec - ideal) - slack) / 90;
      if (!best || cost < best.cost) best = { cost, picked: picked.slice() };
      return;
    }
    for (const o of slots[i].options) {
      if ((i && picked[i - 1].group === o.group) || picked.some(p => p.id === o.id)) continue;
      picked.push(o);
      walk(i + 1, picked, cost + o.cost, min + o.min, max + o.max, sec + o.sec);
      picked.pop();
    }
  };
  walk(0, [], 0, 0, 0, 0);
  return best && best.picked.map(({ cost, min, max, ...it }) => it);
}

/* ---------- warm-up: three minutes, always with light band work unless the shoulders are left out ---------- */

export function warmUp(ctx) {
  const list = [], add = (id, load, note, bare) => {
    const x = byId[id], as = bare ? { ...x, areas: { ...x.areas, shoulders: x.load === 'bell' ? 0 : x.areas.shoulders }, needs: x.needs.filter(k => k === 'mat' || k === 'wall'), optionalLoad: true } : x;
    if (ctx.off.has(id) || (bare && blocked(as, ctx))) return;
    const form = formFor(as, ctx);
    list.push({ id, drawing: form.drawing, position: form.position, load, note });
  };
  if (level(ctx.scores.shoulders) !== 'out') {
    const band = ctx.kit.long ? 'l' : '', turn = ctx.kit.long ? 'l' : ctx.kit.mini.includes(1) ? 'm1' : '', words = load => load ? 'Light and easy.' : 'No band. Slow and easy.';
    add('band-pull-apart', band, words(band)); add('band-external-rotation', turn, words(turn));
  }
  /* no weights here: easy movements to get warm */
  const easy = ['glute-bridge', 'goblet-squat', 'dead-bug', 'straight-leg-raise', 'heel-bridge', 'leg-curl', 'knee-extension-towel', 'seated-leg-lift'];
  for (const id of easy) if (list.length < 4) add(id, '', 'No weight. Easy pace.', true);
  /* on the floor first, then the bands, and the standing squat last, ready for the first exercise */
  const turn = i => i.id === 'goblet-squat' ? 2 : i.id.startsWith('band') ? 1 : 0;
  list.sort((a, b) => turn(a) - turn(b));
  return list.map(i => ({ ...i, seconds: WARM / list.length }));
}

/* ---------- the workout ---------- */

export const planFor = (n, kind) => PLANS[n % PLANS.length][kind];

/* A pressing exercise done least recently; the two in each plan take turns. */
function pushFor(state, plan) {
  const seen = id => { let t = 0; for (const w of state.log) if (w.items.some(i => i.id === id && i.sets.length)) t = w.end; return t; };
  return plan.push.slice().sort((a, b) => seen(a) - seen(b));
}

export function slotsFor(state, { kind, minutes, block }, ctx) {
  const plan = PLANS[block % PLANS.length], day = plan[kind], { n } = SHAPE[minutes], sets = weekSets(state, ctx.now);
  let group = 'hams';                                       /* with five exercises the last one meets the first, which is quads */
  if (n === 6) {
    if (sets.quads !== sets.hams) group = sets.quads < sets.hams ? 'quads' : 'hams';
    else if (day.lead !== 'turns') group = day.lead;
    else {
      const before = state.log.filter(w => w.kind === kind).slice(-1)[0], i = before?.items.find(k => k.slot === 'second');
      group = i && byId[i.id]?.group === 'quads' ? 'hams' : 'quads';
    }
  }
  const mine = (state.block.n === block && state.block.swaps[kind]) || {};
  const slot = (name, g, id, more) => ({ slot: name, group: g, id: mine[name === 'second' ? 'second-' + g : name] || id, ...more });
  const push = pushFor(state, plan);
  const fourth = kind === 'D' ? slot('push', 'shoulder', day.shoulder)
    : ctx.pressOk ? slot('push', 'push', push[0], { also: [push[1]] })
      : { slot: 'push', group: 'shoulder', id: FIRST_CHOICE.shoulder.find(id => id !== day.last && !blocked(byId[id], ctx)) || 'band-external-rotation' };
  return [slot('quads', 'quads', day.quads), slot('pull', 'pull', day.pull), slot('hams', 'hams', day.hams), fourth,
    slot('second', group, day.second[group]), slot('last', byId[day.last].group, day.last)].slice(0, n);
}

/* returns { ok: true, ...workout } or { ok: false, why } when too little is safe today */
export function buildWorkout(state, { kind, minutes, scores, now, block = state.block.n }) {
  const ctx = contextFor(state, { kind, scores, now }), { rounds } = SHAPE[minutes];
  const slots = slotsFor(state, { kind, minutes, block }, ctx).map(s => ({ ...s, options: optionsFor(state, s, ctx) }));
  const items = choose(slots, rounds, minutes);
  if (!items) return { ok: false, why: AREAS.some(a => ctx.scores[a] >= 3) ? 'sore' : 'kit', held: ctx.held };
  const w = fit({ ok: true, kind, block, minutes, rounds, items, warm: warmUp(ctx), made: now, scores: ctx.given, held: ctx.held });
  w.notes = notesFor(ctx, w);
  return w;
}

/* ---------- swapping ---------- */

/* every safe replacement for one exercise that keeps the order and the time right, best first */
export function swapChoices(state, w, index, { ignoreTime = false, avoid = null } = {}) {
  const ctx = contextFor(state, { kind: w.kind, scores: w.scores, now: w.made });
  if (w.live) Object.assign(ctx.scores, w.live);
  if (w.pressed) ctx.pressOk = true;                       /* the pressing in this workout has already been counted */
  const old = w.items[index], n = w.items.length, near = [w.items[(index + n - 1) % n], w.items[(index + 1) % n]].map(i => i.group);
  const slot = { slot: old.slot, group: old.group, id: old.from || old.id };
  const home = { quads: 'quads', hams: 'hams', pull: 'pull', push: 'push' }[old.slot];
  const list = optionsFor(state, { ...slot, group: home && home !== old.group ? home : old.group }, ctx);
  const seen = new Set(w.items.map(i => i.id));
  return list.filter(o => !seen.has(o.id) && !near.includes(o.group) && !(avoid && formFor(byId[o.id], ctx).areas[avoid] > 0))
    .map(({ cost, min, max, ...it }) => it)
    .filter(it => ignoreTime || Math.abs(totalSeconds(withItem(w, index, it)) - w.minutes * 60) <= 120);
}

/*
  If an exercise is the plan's own choice for its place, the name of that place, so a swap can be kept
  for the rest of the plan. Otherwise '', for example when it is only there because of a sore area today.
*/
export function planPlace(state, w, index) {
  const ctx = contextFor(state, { kind: w.kind, scores: w.scores, now: w.made }), s = slotsFor(state, w, ctx)[index], it = w.items[index];
  if (!s || (s.id !== it.id && s.id !== it.from) || (s.slot === 'push' && w.kind !== 'D' && s.group !== 'push')) return '';
  return s.slot === 'second' ? 'second-' + s.group : s.slot;
}

/* keep a swap for the rest of this plan */
export function keepSwap(state, w, place, id, now) {
  if (state.block.n !== w.block) state.block = { n: w.block, start: now, swaps: {} };
  state.block.swaps[w.kind] = { ...state.block.swaps[w.kind], [place]: id };
}

/* is a workout that was put together earlier still allowed right now? */
export function stillFine(state, w, now) {
  const ctx = contextFor(state, { kind: w.kind, scores: w.scores, now });
  return w.items.every(i => byId[i.id] && !blocked(byId[i.id], ctx) && loadsFor(byId[i.id], ctx.kit).includes(i.load));
}

export function withItem(w, index, item) {
  const items = w.items.map((i, n) => n === index ? { ...item, slot: i.slot } : { ...i });
  return fit({ ...w, items });
}

/* ---------- plain words about what was changed today ---------- */

const NAMES = { feet: 'Feet', shoulders: 'Shoulder', knees: 'Knees' };
function notesFor(ctx, w) {
  const out = [];
  for (const a of AREAS) {
    const how = level(ctx.scores[a]);
    if (ctx.held.includes(a)) out.push({ area: a, text: `${NAMES[a]}: left out today, because it felt worse after last time.` });
    else if (how === 'out') out.push({ area: a, text: `${NAMES[a]} ${ctx.given[a]}: left out today.` });
    else if (how === 'gentle') out.push({ area: a, text: `${NAMES[a]} ${ctx.given[a]}: lying, sitting or kneeling moves, and lighter weights.` });
  }
  if (ctx.legsTired) out.push({ text: 'HIIT worked your legs, so leg exercises are lying down today.' });
  if (w.kind !== 'D' && !ctx.pressOk && level(ctx.scores.shoulders) !== 'out') out.push({ press: ctx.press, text: 'No pressing today, so shoulder health takes its place.' });
  return out;
}
