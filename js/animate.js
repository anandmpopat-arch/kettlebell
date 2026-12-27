/*
  Slow start-to-finish movement for a drawing, plus the small foot picture
  that shows where the weight sits.
*/
import { MOVES, drawInner, frameFor } from './moves.js';
import { INK } from './figure.js';

const ease = p => (1 - Math.cos(Math.PI * p)) / 2;

/* where the movement has got to after a number of seconds; it loops for ever */
export function pointAt(id, seconds) {
  const stops = MOVES[id].steps || [0, 1, 0];
  const move = stops.length > 3 ? 1.7 : 2.4, rest = 0.8, one = move + rest;
  const s = seconds % (one * (stops.length - 1)), i = Math.floor(s / one), into = s - i * one;
  const p = into < rest ? 0 : ease((into - rest) / move);
  return stops[i] + (stops[i + 1] - stops[i]) * p;
}

const views = new Map();
let timer = 0;

function tick(now) {
  timer = views.size ? requestAnimationFrame(tick) : 0;
  for (const [svg, v] of views) {
    if (!svg.isConnected) { views.delete(svg); continue; }
    if (!v.seen || now - v.last < 38) continue;
    if (v.last) v.clock += Math.min(0.1, (now - v.last) / 1000);
    v.last = now;
    const t = pointAt(v.id, v.clock);
    if (Math.abs(t - v.t) > 0.002) { v.t = t; svg.innerHTML = drawInner(v.id, t, v.opts); }
  }
}

/* only drawings that are on screen are redrawn */
const watcher = typeof IntersectionObserver === 'undefined' ? null : new IntersectionObserver(list => {
  for (const e of list) { const v = views.get(e.target); if (v) { v.seen = e.isIntersecting; if (!v.seen) v.last = 0; } }
});

const still = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/*
  Turn an empty <svg> into a slowly moving drawing; returns a function that stops it.
  opts goes to the drawing: kit (which weights), flip (the other side).
  With "Reduce Motion" switched on in the phone it stays still, with an arrow to show the movement.
*/
export function play(svg, id, opts = {}) {
  svg.setAttribute('viewBox', frameFor(id).map(n => n.toFixed(1)).join(' '));
  if (still()) { svg.innerHTML = drawInner(id, 0, { ...opts, arrow: true }); return () => {}; }
  svg.innerHTML = drawInner(id, 0, opts);
  views.set(svg, { id, opts, clock: 0, last: 0, t: 0, seen: !watcher });
  watcher?.observe(svg);
  if (!timer) timer = requestAnimationFrame(tick);
  return () => { views.delete(svg); watcher?.unobserve(svg); };
}

/* ---------- where the weight sits on the foot ---------- */

export const FOOT_TEXT = {
  flat: 'Weight on heels and mid-foot',
  one: 'Weight on the heel and mid-foot',
  heel: 'Push through your heels',
  laces: 'Tops of your feet down',
  half: 'Front foot flat, top of the back foot down',
  arch: 'Band under your arches',
  'arch-one': 'Band under your arch',
  none: 'No weight on your feet'
};

const SOLE = 'M20 3C28 3 32.5 11 31.6 21C31 28 28.4 33 28.4 41C28.4 52 27 61 20 61C13 61 12 52 12 42C12 34 8.8 29 8.6 20C8.4 10 12 3 20 3Z';
const LACES = 'M3 47C3 43 7 41 12 41L25 39C29 38.4 32 39 33.5 42L36 47Z';

export function footKind(id) {
  const m = MOVES[id];
  return m.foot === 'flat' && m.pads && !(m.pads.R && m.pads.L) ? 'one' : m.foot;
}

let clips = 0;
export function footSvg(kind) {
  const n = ++clips, base = `<path d="${SOLE}" fill="#fff" stroke="${INK.line}" stroke-width="2.2"/>`;
  const fill = (y0, y1, c) => `<clipPath id="foot${n}"><path d="${SOLE}"/></clipPath><rect x="0" y="${y0}" width="40" height="${y1 - y0}" fill="${c}" clip-path="url(#foot${n})"/>` +
    `<path d="${SOLE}" fill="none" stroke="${INK.line}" stroke-width="2.2"/>`;
  const topDown = `<path d="${LACES}" fill="#fff" stroke="${INK.line}" stroke-width="2.2" stroke-linejoin="round"/>` +
    `<path d="M9 40.4L28 37.4" stroke="${INK.sole}" stroke-width="4" stroke-linecap="round"/><path d="M1 49.5H39" stroke="${INK.weight}" stroke-width="4" stroke-linecap="round"/>`;
  const body = {
    flat: base + fill(31, 62, INK.weight), one: base + fill(31, 62, INK.weight), heel: base + fill(44, 62, INK.weight),
    arch: base + fill(32, 41, INK.band), 'arch-one': base + fill(32, 41, INK.band), none: `<path d="${SOLE}" fill="#eef1f4" stroke="#9aa5b1" stroke-width="2.2" stroke-dasharray="4 3.5"/>`,
    laces: topDown, half: `<g transform="translate(8 0) scale(.6)">${base}${fill(31, 62, INK.weight)}</g><g transform="translate(3 21) scale(.84)">${topDown}</g>`
  }[kind];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 64" aria-hidden="true">${body}</svg>`;
}
