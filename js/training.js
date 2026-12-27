/*
  How each exercise is paced, which weight comes next, and how it is made harder or easier.

  A weight is written as a short code so it is easy to store:
    b8 one 8 kg kettlebell   b12+6 one in each hand   a1 ankle weights of 1 kg
    d1.5 a 1.5 kg dumbbell   l long band   m1 lighter mini band   m2 stronger mini band
    b12&m1 a kettlebell and a mini band   '' no weight
*/
import { byId } from './library.js';

/*
  tempo   seconds to lower, pause, lift and settle in one normal rep
  first   does the rep start by going down or up?
  pause   where the pause goes when it is added
  slow    what takes longer when the lowering is slowed down, for moves where nothing is lowered
  start   the first weight to try, in kg
  swap    seconds to change sides
  side    which words say the side: arm, hand, leg, stand (the leg you stand on), front (the foot in front) or down (the side you lie on)
*/
const down = [2, 0, 1, 1], up = [2, 1, 1, 0], squeeze = [2, 2, 1, 0];
const low = 'at the bottom', high = 'at the top';
export const PACE = {
  'goblet-squat': { tempo: down, first: 'down', pause: low, start: 6 },
  'goblet-squat-one-and-half': { tempo: down, first: 'down', pause: low, start: 6, half: true },
  'goblet-squat-staggered': { tempo: down, first: 'down', pause: low, start: 6, side: 'front' },
  'single-leg-squat-wall': { tempo: down, first: 'down', pause: low, start: 0, side: 'stand' },
  'wall-sit': { start: 4 },
  'reverse-nordic': { tempo: down, first: 'down', pause: 'at the furthest point' },
  'straight-leg-raise': { tempo: up, first: 'up', pause: high, side: 'leg' },
  'knee-extension-towel': { tempo: squeeze, first: 'up', pause: high, side: 'leg' },
  'wall-squat': { tempo: down, first: 'down', pause: low, start: 4 },
  'seated-leg-lift': { tempo: up, first: 'up', pause: high, start: 0, side: 'leg' },
  'suitcase-squat': { tempo: down, first: 'down', pause: low, start: 6, side: 'hand', swap: 8 },
  'band-leg-press': { tempo: up, first: 'up', pause: 'with your leg out', slow: 'to return', side: 'leg', swap: 10 },
  'deadlift': { tempo: down, first: 'up', pause: 'just above the floor', start: 12 },
  'romanian-deadlift': { tempo: down, first: 'down', pause: low, start: 8 },
  'single-leg-rdl-wall': { tempo: down, first: 'down', pause: low, start: 0, side: 'stand' },
  'glute-bridge': { tempo: up, first: 'up', pause: high, start: 8 },
  'single-leg-bridge': { tempo: up, first: 'up', pause: high, side: 'leg' },
  'leg-curl': { tempo: up, first: 'up', pause: high, side: 'leg' },
  'side-lying-leg-raise': { tempo: up, first: 'up', pause: high, side: 'leg', swap: 10 },
  'romanian-deadlift-staggered': { tempo: down, first: 'down', pause: low, start: 6, side: 'front' },
  'heel-bridge': { tempo: up, first: 'up', pause: high },
  'clamshell': { tempo: up, first: 'up', pause: high, side: 'leg', swap: 10 },
  'suitcase-deadlift': { tempo: down, first: 'up', pause: 'just above the floor', start: 8, side: 'hand', swap: 8 },
  'kneeling-hip-hinge': { tempo: down, first: 'down', pause: 'with your hips back', slow: 'to go back', start: 6 },
  'face-down-leg-lift': { tempo: up, first: 'up', pause: high, side: 'leg' },
  'one-arm-row': { tempo: up, first: 'up', pause: high, start: 6, side: 'arm' },
  'two-hand-row': { tempo: up, first: 'up', pause: high, start: 8 },
  'half-kneeling-row': { tempo: up, first: 'up', pause: high, start: 6, side: 'arm' },
  'seated-band-row': { tempo: up, first: 'up', pause: 'with your elbows back', slow: 'to return' },
  'one-arm-band-row': { tempo: up, first: 'up', pause: 'with your elbow back', slow: 'to return', side: 'arm' },
  'floor-press': { tempo: down, first: 'up', pause: 'with your upper arm on the mat', start: 4, side: 'arm', swap: 8 },
  'knee-push-up': { tempo: down, first: 'down', pause: low },
  'two-hand-floor-press': { tempo: down, first: 'up', pause: 'just above your chest', start: 6 },
  'band-floor-press': { tempo: down, first: 'up', pause: 'with your upper arms on the mat' },
  'seated-band-press': { tempo: down, first: 'up', pause: 'with your hands by your chest', slow: 'to return' },
  'dead-bug': { tempo: [2, 0, 2, 0], first: 'down', pause: 'with the leg out', alternate: true },
  'knee-plank': {},
  'side-plank-lift': { tempo: up, first: 'up', pause: high, side: 'down', swap: 10 },
  'knee-drops': { tempo: [2, 0, 2, 0], first: 'down', pause: 'at the side', slow: 'to go over', alternate: true },
  'band-pull-apart': { tempo: up, first: 'up', pause: 'with the band on your chest', slow: 'to return' },
  'band-external-rotation': { tempo: up, first: 'up', pause: 'at the widest point', slow: 'to return' },
  'side-lying-external-rotation': { tempo: [3, 1, 1, 0], first: 'up', pause: high, side: 'arm', swap: 10 },
  'band-face-pull': { tempo: up, first: 'up', pause: 'with your elbows back', slow: 'to return' },
  'face-down-squeeze': { tempo: squeeze, first: 'up', pause: high },
  'side-lying-reverse-fly': { tempo: up, first: 'up', pause: high, side: 'arm', swap: 10 }
};

/* ---------- weights ---------- */

const num = n => +(+n).toFixed(2);

export function readLoad(code) {
  const out = { bells: [], ankle: 0, dumbbell: 0, long: false, mini: 0, kg: 0 };
  for (const part of String(code || '').split('&')) {
    if (/^b/.test(part)) out.bells = part.slice(1).split('+').map(Number);
    else if (/^a/.test(part)) out.ankle = +part.slice(1);
    else if (/^d/.test(part)) out.dumbbell = +part.slice(1);
    else if (part === 'l') out.long = true;
    else if (/^m/.test(part)) out.mini = +part.slice(1);
  }
  out.kg = num(out.bells.reduce((a, b) => a + b, 0) || out.ankle || out.dumbbell);
  return out;
}

/* what is switched on in Settings, in a simple form */
export function kitOf(state) {
  const k = state.kit;
  return {
    bells: k.bells.filter(b => b.on && b.kg > 0).map(b => num(b.kg)).sort((a, b) => a - b),
    ankle: k.ankle.on ? num(k.ankle.kg) : 0, dumbbell: k.dumbbell.on ? num(k.dumbbell.kg) : 0,
    mini: [k.miniLight && 1, k.miniStrong && 2].filter(Boolean), long: !!k.long,
    mat: !!k.mat, towel: !!k.towel, wall: !!k.wall, anchor: !!k.anchor
  };
}

/* one kettlebell, or one in each hand if they are no more than 8 kg apart; one entry for each total */
function pairs(bells) {
  const by = new Map(), keep = (kg, code, gap) => { kg = num(kg); if (!by.has(kg) || by.get(kg).gap > gap) by.set(kg, { code, gap }); };
  bells.forEach(kg => keep(kg, 'b' + kg, -1));
  bells.forEach((a, i) => bells.slice(i + 1).forEach(b => { if (b - a <= 8) keep(a + b, `b${b}+${a}`, b - a); }));
  return [...by].sort((a, b) => a[0] - b[0]).map(e => e[1].code);
}

/* every weight you own that suits an exercise, lightest first */
export function loadsFor(x, kit) {
  const one = [...new Set(kit.bells)].map(kg => 'b' + kg);
  if (x.id === 'glute-bridge') {
    const top = one[one.length - 1];
    return ['', ...(kit.mini.length ? ['m' + kit.mini[0]] : []), ...one, ...(top ? kit.mini.map(m => `${top}&m${m}`) : [])];
  }
  if (x.load === 'pair') return pairs(kit.bells);
  if (x.load === 'bell') return x.optionalLoad ? ['', ...one] : one;
  if (x.load === 'ankle') return kit.ankle ? ['', 'a' + kit.ankle] : [''];
  if (x.load === 'dumbbell') return [...(x.optionalLoad ? [''] : []), ...(kit.dumbbell ? ['d' + kit.dumbbell] : [])];
  if (x.load === 'mini-band') return kit.mini.map(m => 'm' + m);
  if (x.load === 'band') return kit.long ? ['l'] : kit.mini.includes(1) && !x.needs.includes('long-band') ? ['m1'] : [];
  return [''];
}

/* is the next weight a small enough step to go straight to it? (no more than 25% heavier) */
export function smallStep(x, from, to) {
  if (x.id === 'glute-bridge') return true;                 /* the kettlebell is a small part of what is lifted */
  const a = readLoad(from).kg, b = readLoad(to).kg;
  if (x.load === 'ankle' && a === 0) return b <= 2.5;       /* likewise, compared with the leg itself */
  return a > 0 && b > 0 && b / a <= 1.25 + 1e-9;
}

/* while finding the right weight, go up in bigger steps */
function jumpUp(x, list, i) {
  if (i + 1 >= list.length) return -1;
  if (x.load !== 'pair') return i + 1;
  const need = readLoad(list[i]).kg * 1.25, j = list.findIndex((c, n) => n > i && readLoad(c).kg >= need - 1e-9);
  return j < 0 ? list.length - 1 : j;
}

/* ---------- reps, seconds and tempo ---------- */

export function rangeFor(x, st) {
  let [lo, hi] = x.reps || x.hold;
  if (st.step === 'half') { lo = Math.max(5, lo - 2); hi -= 2; }
  if (st.step === 'longer') { lo = hi; hi = 60; }
  if (st.wide) hi = x.hold ? 60 : Math.max(20, hi);
  return [lo, hi];
}

export function tempoFor(x, step) {
  const p = PACE[x.id];
  let [lower, pause, lift, settle] = p.tempo;
  if (step === 'slow') lower += 1;
  if (step === 'pause') { pause = p.tempo[1] > 1 ? p.tempo[1] + 1 : 2; settle = 0; }
  const half = step === 'half' || !!p.half;
  return { lower, pause, lift, settle, half, rep: lower + pause + lift + settle + (half ? 2 : 0) };
}

/* seconds for one set, both sides included */
export function setSeconds(x, step, amount) {
  if (x.hold) return amount;
  const each = amount * tempoFor(x, step).rep;
  return x.sides === 1 ? each : each * 2 + (PACE[x.id].alternate ? 0 : PACE[x.id].swap || 5);
}

/* ---------- where someone has got to with an exercise ---------- */

const stepSize = ([lo, hi], x) => x.hold ? 5 : Math.max(2, Math.round((hi - lo) / 4));

/* start light */
export function firstState(x, kit) {
  const list = loadsFor(x, kit), want = PACE[x.id].start;
  let load = list[0] ?? '';
  if (x.load === 'ankle') load = want !== 0 && kit.ankle && kit.ankle <= 1.5 ? 'a' + kit.ankle : '';
  else if (want !== undefined) for (const c of list) if (readLoad(c).kg <= want && !readLoad(c).mini) load = c;
  const [lo, hi] = rangeFor(x, {});
  return { load, step: '', reps: lo + stepSize([lo, hi], x), hits: 0, low: 0, mode: 'find', wide: false, last: 0, hurt: 0, off: false };
}

/* the saved state, corrected if the weight it used is no longer switched on */
export function stateFor(x, state, kit) {
  const st = state.ex[x.id];
  if (!st || !st.mode) return { ...firstState(x, kit), hurt: st?.hurt || 0, off: !!st?.off };
  const list = loadsFor(x, kit);
  if (!list.length || list.includes(st.load)) return st;
  const kg = readLoad(st.load).kg, under = list.filter(c => readLoad(c).kg <= kg);
  return { ...st, load: under[under.length - 1] ?? list[0], step: '', reps: rangeFor(x, {})[0] + 1, hits: 0, low: 0, wide: false };
}

/* ---------- harder and easier ---------- */

/* a new weight starts at the bottom of the range; the same weight done a new way starts a little higher */
const fresh = (x, st, change) => {
  const next = { ...st, hits: 0, low: 0, wide: false, ...change }, range = rangeFor(x, next);
  const same = change.load === undefined || change.load === st.load;
  return { ...next, reps: change.wide ? st.reps : range[0] + (same ? stepSize(range, x) : 0) };
};

/*
  The next step up: the next weight if it is no more than 25% heavier; otherwise a 3-second lowering,
  a pause, 1.5 reps, the single-leg version, and then the next weight. Steps that do not suit are skipped.
*/
export function stepUp(x, st, kit, canUse = () => true) {
  const list = loadsFor(x, kit), i = list.indexOf(st.load), next = list[i + 1];
  if (next !== undefined && smallStep(x, st.load, next)) return fresh(x, st, { load: next, step: '' });
  const ladder = [...x.ladder, ...(x.single && canUse(byId[x.single]) ? ['single'] : [])];
  const at = ladder.indexOf(st.step);
  if (at + 1 < ladder.length) return fresh(x, st, { step: ladder[at + 1] });
  if (next !== undefined) return fresh(x, st, { load: next, step: '' });
  if (st.step !== 'single' && !st.wide && rangeFor(x, st)[1] < (x.hold ? 60 : 20)) return fresh(x, st, { wide: true });
  return { ...st, hits: 0, low: 0 };
}

/* one level easier */
export function stepBack(x, st, kit) {
  const list = loadsFor(x, kit), i = list.indexOf(st.load), at = x.ladder.indexOf(st.step);
  if (st.step === 'single') return fresh(x, st, { step: x.ladder[x.ladder.length - 1] || '' });
  if (st.wide) return fresh(x, st, { wide: false });
  if (at > 0) return fresh(x, st, { step: x.ladder[at - 1] });
  if (at === 0) return fresh(x, st, { step: '' });
  if (i > 0) return fresh(x, st, { load: list[i - 1], step: smallStep(x, list[i - 1], st.load) ? '' : x.ladder[x.ladder.length - 1] || '' });
  return { ...st, hits: 0, low: 0, reps: rangeFor(x, st)[0] };        /* already the easiest: lowest reps */
}

/* for a sore area: one weight lighter, normal speed, lowest reps; nothing is saved from it */
export function lighter(x, st, kit) {
  const list = loadsFor(x, kit), i = list.indexOf(st.load);
  const next = fresh(x, st, { load: i > 0 ? list[i - 1] : st.load, step: '' });
  return { ...next, reps: rangeFor(x, next)[0] };
}

/* ---------- learning from the answers ---------- */

/* left = how many more could have been done: 0, 1 (one to three) or 4 (four or more) */
const more = (reps, by, hi) => Math.min(hi, reps + by);

/* what to change for the next round of the same exercise */
export function nextRound(x, st, set, kit) {
  const list = loadsFor(x, kit), i = list.indexOf(set.load), [lo, hi] = rangeFor(x, st), by = stepSize([lo, hi], x);
  if (set.left === 4) {
    const j = st.mode === 'find' ? jumpUp(x, list, i) : -1;
    if (j > 0) return { load: list[j], reps: lo + by, why: 'heavier' };
    return set.reps < hi ? { load: set.load, reps: more(set.reps, by, hi), why: 'more' } : { load: set.load, reps: set.reps, why: '' };
  }
  if (set.left === 0) {
    if (set.reps < lo && i > 0) return { load: list[i - 1], reps: lo, why: 'lighter' };
    return { load: set.load, reps: Math.max(Math.min(lo, set.reps), set.reps - by), why: 'fewer' };     /* never more than was just managed */
  }
  return { load: set.load, reps: set.reps, why: '' };
}

/*
  The state after a workout. sets = [{ load, reps, left }], plan = { reps, rounds, trimmed }.
  Returns { state, change } where change is 'up', 'down' or ''.
*/
export function learn(x, st, sets, plan, kit, canUse) {
  if (!sets.length) return { state: st, change: '' };
  const last = sets[sets.length - 1], list = loadsFor(x, kit);

  if (st.mode === 'find') {
    const here = { ...st, load: list.includes(last.load) ? last.load : st.load };
    const [lo, hi] = rangeFor(x, here), by = stepSize([lo, hi], x), i = list.indexOf(here.load);
    if (last.left === 1) return { state: { ...here, mode: 'set', reps: Math.max(lo, more(last.reps, by, hi)) }, change: '' };
    if (last.left === 0) {
      if (last.reps < lo && i > 0) return { state: { ...here, mode: 'set', load: list[i - 1], reps: lo }, change: 'down' };
      return { state: { ...here, mode: 'set', reps: Math.max(lo, Math.min(hi, last.reps)) }, change: '' };
    }
    if (last.left === 4) {
      const j = jumpUp(x, list, i);
      if (j > 0) return { state: { ...here, load: list[j], reps: lo + by }, change: 'up' };
      if (last.reps < hi) return { state: { ...here, mode: 'set', reps: more(last.reps, 2 * by, hi) }, change: '' };
      return { state: { ...stepUp(x, here, kit, canUse), mode: 'set' }, change: 'up' };
    }
    return { state: here, change: '' };
  }

  const [lo, hi] = rangeFor(x, st), by = stepSize([lo, hi], x);
  const least = Math.min(...sets.map(s => s.reps)), empty = sets.some(s => s.left === 0), told = sets.every(s => s.left !== null && s.left !== undefined);
  const same = sets.every(s => s.load === st.load);
  if (!same) {                                            /* the weight was changed part-way */
    const load = list.includes(last.load) ? last.load : st.load;
    return { state: { ...st, load, step: load === st.load ? st.step : '', hits: 0, low: 0, reps: Math.max(lo, Math.min(hi, last.reps)) }, change: load === st.load ? '' : 'down' };
  }
  if (empty) {
    if (least < lo || st.low >= 1) return { state: stepBack(x, st, kit), change: 'down' };
    return { state: { ...st, hits: 0, low: st.low + 1, reps: Math.max(lo, Math.min(st.reps, least)) }, change: '' };
  }
  if (!told) return { state: { ...st, hits: 0 }, change: '' };
  /* top of the range on every set; if reps were cut to fit the time, doing all that was asked counts */
  const top = sets.length >= Math.min(2, plan.rounds) && (least >= hi || (st.reps >= hi && plan.trimmed && least >= plan.reps));
  if (top) {
    if (st.hits >= 1) return { state: stepUp(x, st, kit, canUse), change: 'up' };
    return { state: { ...st, hits: 1, low: 0, reps: hi }, change: '' };
  }
  const easy = sets.every(s => s.left === 4);
  return { state: { ...st, hits: 0, low: 0, reps: more(Math.max(plan.trimmed ? st.reps : 0, least), easy ? 2 * by : by, hi) }, change: '' };
}

/* ---------- words ---------- */

export function loadWords(code) {
  const l = readLoad(code), bits = [];
  if (l.bells.length === 2) bits.push(`${l.bells[0]} + ${l.bells[1]} kg`);
  else if (l.bells.length) bits.push(`${l.bells[0]} kg`);
  if (l.ankle) bits.push(`${l.ankle} kg ankle weights`);
  if (l.dumbbell) bits.push(`${l.dumbbell} kg dumbbell`);
  if (l.long) bits.push('Long band');
  if (l.mini) bits.push(bits.length ? (l.mini === 1 ? 'lighter mini band' : 'stronger mini band') : (l.mini === 1 ? 'Lighter mini band' : 'Stronger mini band'));
  return bits.join(' + ') || 'No weight';
}

export function stepWords(x, step) {
  const p = PACE[x.id];
  if (step === 'slow') return p.slow ? `Take ${tempoFor(x, 'slow').lower} seconds ${p.slow}` : `Lower for ${tempoFor(x, 'slow').lower} seconds`;
  if (step === 'pause') return `Pause for ${tempoFor(x, 'pause').pause} seconds ${p.pause}`;
  if (step === 'half') return p.first === 'down' ? '1.5 reps: down, half-way up, down, up' : '1.5 reps: up, half-way down, up, down';
  if (step === 'longer') return 'Longer hold';
  if (step === 'single') return `Moving on to: ${byId[x.single].name}`;
  return '';
}

/* the same in two or three words, for lists */
export const stepShort = step => ({ slow: 'slow lowering', pause: 'with a pause', half: '1.5-rep style', longer: 'longer hold', single: 'ready to move on' })[step] || '';

export function sideWords(x, side) {
  if (!side || x.sides === 1) return '';
  const p = PACE[x.id], s = side === 'L' ? 'Left' : 'Right';
  if (p.alternate) return '';
  return { arm: `${s} arm`, hand: `${s} hand`, down: `${s} side down`, leg: `${s} leg`, stand: `Stand on ${s.toLowerCase()} leg`, front: `${s} foot in front` }[p.side];
}
