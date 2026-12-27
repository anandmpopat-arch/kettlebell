/* Turning an exercise in a workout into words and pictures. */
import { byId } from './library.js';
import { readLoad, loadWords, stepWords, PACE } from './training.js';
import { drawMove, flipFor } from './moves.js';
import { raw, listWords } from './ui.js';

export const areaName = (area, settings) => area === 'shoulders'
  ? { left: 'Left shoulder', right: 'Right shoulder' }[settings.side] || 'Shoulder'
  : { feet: 'Feet', knees: 'Knees' }[area];

export const nameOf = id => byId[id]?.name || id.replace(/-/g, ' ').replace(/^./, c => c.toUpperCase());

/* the same name in the middle of a sentence: "goblet squat", but "Romanian deadlift" keeps its capital */
export const inText = id => { const n = nameOf(id); return n.startsWith('Romanian') ? n : n.charAt(0).toLowerCase() + n.slice(1); };

/* the drawing that matches the weight: two kettlebells have their own */
export const drawingOf = it => { const x = byId[it.id]; return x.twoBells && readLoad(it.load).bells.length === 2 ? x.twoBells : it.drawing || x.id; };

/* what to show in the drawing. hands = { R, L } when two kettlebells are held. */
export function pictureOpts(it, { hands, side } = {}) {
  const l = readLoad(it.load), id = drawingOf(it);
  return { kit: { bells: hands ? [hands.R, hands.L] : l.bells, ankle: l.ankle, dumbbell: l.dumbbell, band: l.mini }, flip: flipFor(id, side) };
}

/* the moment in each movement that is easiest to recognise in a small picture */
const BEST = { deadlift: 0.25, 'deadlift-two': 0.25, 'suitcase-deadlift': 0.25, 'floor-press': 0.9, 'two-hand-floor-press': 0.9, 'band-floor-press': 0.9, 'dead-bug': 1, 'side-lying-external-rotation': 0.85 };
const drawn = new Map();        /* small pictures are drawn once and kept, so lists open quickly */
function small(id, opts) {
  const key = id + JSON.stringify(opts);
  if (!drawn.has(key)) drawn.set(key, drawMove(id, BEST[id] ?? 1, opts));
  return raw(drawn.get(key));
}
export const thumb = it => small(drawingOf(it), pictureOpts(it));
export const plainThumb = id => small(id, {});

/* "10 reps", "10 each side" or "30 seconds" */
export const amount = it => it.hold ? `${it.reps} seconds` : byId[it.id].sides === 2 ? `${it.reps} each side` : `${it.reps} reps`;

/* the weight as one big part and one small part, for the workout screen */
export function bigLoad(code, hands) {
  const l = readLoad(code), band = l.mini ? (l.mini === 1 ? 'lighter mini band' : 'stronger mini band') : '';
  if (l.bells.length === 2) return { big: `${l.bells[0]} + ${l.bells[1]}`, unit: '', small: hands ? `${hands.L} kg left, ${hands.R} kg right` : 'kg, one in each hand', bell: true };
  if (l.bells.length) return { big: `${l.bells[0]}`, unit: 'kg', small: band ? 'and ' + band : 'kettlebell', bell: true };
  if (l.ankle) return { big: `${l.ankle}`, unit: 'kg', small: 'ankle weights' };
  if (l.dumbbell) return { big: `${l.dumbbell}`, unit: 'kg', small: 'dumbbell' };
  if (l.long) return { text: 'Long band' };
  if (l.mini) return { text: l.mini === 1 ? 'Lighter mini band' : 'Stronger mini band' };
  return { text: 'No weight' };
}

/* how to do the reps today */
export const howWords = it => stepWords(byId[it.id], it.step);

/* spoken: "Goblet squat. 8 kg. 10 reps." */
export const spoken = (it, side) => `${nameOf(it.id)}. ${loadWords(it.load)}. ${it.hold ? it.reps + ' seconds' : it.reps + ' reps'}${side ? ', ' + side : ''}.`;

/* ---------- what to lay out before starting ---------- */

export function layOut(w) {
  const bells = new Set(), bits = [], all = [...w.items, ...w.warm], loads = all.map(i => readLoad(i.load));
  loads.forEach(l => l.bells.forEach(kg => bells.add(kg)));
  if (bells.size) bits.push(`${listWords([...bells].sort((a, b) => a - b).map(String))} kg kettlebell${bells.size > 1 ? 's' : ''}`);
  if (loads.some(l => l.long)) bits.push('Long band');
  for (const n of [1, 2]) if (loads.some(l => l.mini === n)) bits.push(n === 1 ? 'Lighter mini band' : 'Stronger mini band');
  const ankle = loads.find(l => l.ankle), dumbbell = loads.find(l => l.dumbbell);
  if (ankle) bits.push(`Ankle weights, ${ankle.ankle} kg each`);
  if (dumbbell) bits.push(`${dumbbell.dumbbell} kg dumbbell`);
  const needs = new Set(w.items.flatMap(i => byId[i.id].needs));
  if (needs.has('towel')) bits.push('Towel, rolled up');
  if (needs.has('wall')) bits.push('A clear bit of solid wall');
  if (needs.has('anchor')) bits.push('Your band anchor');
  if (all.some(i => i.position !== 'standing')) bits.push('Mat');
  return bits;
}

/* ---------- what changed after a workout ---------- */

export function changeWords(c) {
  const x = byId[c.id], load = loadWords(c.load);
  if (c.change === 'down') return c.load !== c.from.load ? `Next time ${load}, so every rep stays good.` : 'Next time a little easier, so every rep stays good.';
  if (c.load !== c.from.load) return c.finding ? `Too easy. Next time try ${load}.` : `Next time ${load}, from ${c.reps} ${x.hold ? 'seconds' : 'reps'}.`;
  if (c.step === 'single') return `Next time try the ${inText(x.single)}.`;
  if (c.step && c.step !== c.from.step) return `Next time: ${stepWords(x, c.step).replace(/^./, s => s.toLowerCase())}.`;
  if (c.wide) return `Same weight, building up to ${x.hold ? '60 seconds' : '20 reps'}.`;
  return 'Next time a little harder.';
}
export const alternating = id => !!PACE[id]?.alternate;
