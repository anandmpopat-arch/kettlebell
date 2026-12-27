/*
  The fixed safety rules. Nothing in Settings changes or switches off anything in this file.
  Every workout, warm-up and swap is checked here before it is offered.
*/

export const HOUR = 36e5, DAY = 24 * HOUR;

/* calendar day as a whole number, in the phone's own time zone */
export const dayOf = ts => { const d = new Date(ts); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY); };
/* midnight at the start of that calendar day */
export const startOfDay = day => { const d = new Date(day * DAY); return new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()).getTime(); };

/* ---------- scores from 0 to 10 for each area ---------- */

export const AREAS = ['feet', 'shoulders', 'knees'];
/* 0-2 normal, 3-4 lying or kneeling and lighter, 5 or more left out for the day */
export const level = score => score >= 5 ? 'out' : score >= 3 ? 'gentle' : 'normal';

/* ---------- pressing: 48 hours apart, two sessions a week at most ---------- */

export const PRESS_GAP = 48 * HOUR, PRESS_A_WEEK = 2;

/* when pressing last happened, in workouts and in HIIT */
export const pressTimes = state => [
  ...state.log.filter(w => w.press).map(w => w.end),
  ...state.hiit.filter(h => h.press).map(h => h.at)
].sort((a, b) => a - b);

export function pressing(state, now) {
  const past = pressTimes(state), last = past[past.length - 1];
  if (last && now - last < PRESS_GAP) return { ok: false, why: 'gap', until: last + PRESS_GAP };
  const week = past.filter(t => dayOf(now) - dayOf(t) < 7);
  if (week.length >= PRESS_A_WEEK) return { ok: false, why: 'week', until: startOfDay(dayOf(week[week.length - PRESS_A_WEEK]) + 7) };
  /* keep clear of a usual HIIT day that includes pressing */
  const { hiitDays = [], hiitPress = true } = state.settings || {};
  if (hiitPress) for (const ahead of [1, 2]) {
    const day = new Date(startOfDay(dayOf(now) + ahead));
    if (hiitDays.includes(day.getDay())) return { ok: false, why: 'hiit', day: day.getDay(), until: startOfDay(dayOf(now) + ahead + 1) + PRESS_GAP };
  }
  return { ok: true };
}

/* ---------- which form of an exercise suits the day ---------- */

/* The two band moves can be done standing, kneeling or sitting; everything else has one form. */
export function formFor(x, ctx) {
  if (!x.kneeling || !(ctx.floor || ctx.scores.feet >= 3)) return { drawing: x.id, position: x.position, areas: x.areas };
  return ctx.scores.knees >= 3
    ? { drawing: x.sitting, position: 'sitting', areas: { ...x.areas, feet: 0 } }
    : { drawing: x.kneeling, position: 'kneeling', areas: { ...x.areas, feet: 0, knees: 1 } };
}

/* the only exercises in the lighter workout D: rows, bridges, lying ankle-weight work, shoulder health and core */
export const LIGHT_DAY = new Set(['one-arm-row', 'two-hand-row', 'half-kneeling-row', 'seated-band-row', 'one-arm-band-row',
  'glute-bridge', 'single-leg-bridge', 'heel-bridge',
  'straight-leg-raise', 'knee-extension-towel', 'leg-curl', 'side-lying-leg-raise', 'face-down-leg-lift',
  'band-pull-apart', 'band-external-rotation', 'side-lying-external-rotation', 'side-lying-reverse-fly', 'face-down-squeeze',
  'dead-bug', 'knee-drops', 'knee-plank', 'side-plank-lift']);

const isLeg = x => x.group === 'quads' || x.group === 'hams';

/* is the kit for it switched on? */
export function hasKit(x, kit) {
  const have = {
    bell: kit.bells.length > 0 || x.optionalLoad, ankle: kit.ankle > 0 || x.optionalLoad, dumbbell: kit.dumbbell > 0 || x.optionalLoad,
    mat: kit.mat, wall: kit.wall, towel: kit.towel, anchor: kit.anchor,
    'long-band': kit.long, 'mini-band': kit.mini.length > 0, band: kit.long || kit.mini.includes(1)
  };
  return x.needs.every(n => have[n]);
}

/* does a sore area allow it? */
function areaAllows(x, form, area, score) {
  const load = form.areas[area], how = level(score);
  if (how === 'normal' || load === 0) return true;
  if (how === 'out') return false;
  const down = form.position !== 'standing';
  if (area !== 'shoulders') return down && load === 1;
  if (x.press) return form.position === 'lying' && x.sides === 1 && x.load !== 'body';      /* both arms share a light load, and the floor stops the elbows */
  return load === 1 || (down && load === 2 && x.load !== 'body');
}

/*
  Returns '' when an exercise is fine today, or a short reason when it is not.
  ctx = { kit, scores, floor, kind, pressOk, legsTired, singleOk, off, avoid }
*/
export function blocked(x, ctx) {
  if (ctx.off.has(x.id)) return 'off';
  if (!hasKit(x, ctx.kit)) return 'kit';
  if (x.press && (!ctx.pressOk || ctx.kind === 'D')) return 'press';
  if (ctx.kind === 'D' && !LIGHT_DAY.has(x.id)) return 'light';
  if (ctx.legsTired && isLeg(x) && x.position !== 'lying') return 'legs';
  if (x.areas.feet === 3 && !ctx.singleOk) return 'single';
  const form = formFor(x, ctx);
  for (const area of AREAS) if (!areaAllows(x, form, area, ctx.scores[area])) return area;
  return '';
}

/* one weight lighter when a sore area carries any of the load */
export const goLighter = (form, ctx) => AREAS.some(a => level(ctx.scores[a]) === 'gentle' && form.areas[a] > 0);
