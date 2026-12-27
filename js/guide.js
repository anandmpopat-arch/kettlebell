/* One exercise guide: pictures, steps, cues and how to protect each area. Used as a page and during a workout. */
import { videoSearch } from './library.js';
import { MOVES, drawMove, frameFor } from './moves.js';
import { FOOT_TEXT, footKind, footSvg, play } from './animate.js';
import { h, raw, icon, sheet, esc } from './ui.js';
import { areaName } from './words.js';

const VARIANTS = {
  'deadlift-two': 'With one kettlebell in each hand', 'romanian-deadlift-two': 'With one kettlebell in each hand',
  'band-pull-apart-kneeling': 'Kneeling, when your feet are sore', 'band-external-rotation-kneeling': 'Kneeling, when your feet are sore',
  'band-pull-apart-sitting': 'Sitting, when your feet and knees are sore', 'band-external-rotation-sitting': 'Sitting, when your feet and knees are sore'
};

const still = (id, t, opts, caption, name) => h`<figure><div class="pic">${raw(drawMove(id, t, { ...opts, label: esc(`${name}: ${caption}`) }))}</div><figcaption>${caption}</figcaption></figure>`;

/* the moving picture first, then start and finish with the direction of movement */
export function pictures(id, name) {
  const m = MOVES[id], box = frameFor(id), wide = box[2] / box[3] > 1.45, stills = (m.panels || [[0, 'Start'], [1, 'Finish']]).map(([t, label, arrows], i) => still(id, t, { arrow: arrows || i === 0 }, label, name));
  if (m.above) stills.push(still(id, m.above.t, m.above, m.above.caption || 'From above', name));
  return h`<div class="pics ${wide ? 'wide' : ''} n${stills.length}">
    <figure class="moving"><div class="pic"><svg data-play="${id}" role="img" aria-label="${name}: slow movement"></svg></div></figure>${stills}</div>
    <p class="foot">${raw(footSvg(footKind(id)))}<span>${FOOT_TEXT[footKind(id)]}</span></p>`;
}

/* start every moving picture inside a piece of the page */
export function playAll(root) { for (const svg of root.querySelectorAll('svg[data-play]')) if (!svg.dataset.on) { svg.dataset.on = 1; play(svg, svg.dataset.play); } }

const list = (tag, items) => raw(`<${tag}>${items.map(i => `<li>${esc(i)}</li>`).join('')}</${tag}>`);

export const videoButton = x => h`<a class="btn quiet" href="${videoSearch(x)}" target="_blank" rel="noopener noreferrer">${icon('video')} Watch videos</a>`;

/* first = the drawing to show at the top (for example the kneeling version); the others follow at the end */
export function guideHtml(x, settings, { first = x.id, variants = true } = {}) {
  const others = variants ? [x.id, ...Object.keys(VARIANTS).filter(id => MOVES[id].variantOf === x.id)].filter(id => id !== first) : [];
  return h`<div class="guide"><div class="look">
    ${VARIANTS[first] ? h`<p class="tag">${VARIANTS[first]}</p>` : ''}${pictures(first, x.name)}</div><div class="text">
    <section class="cues"><h3>Three things to remember</h3>${list('ol', x.cues)}</section>
    <section><h3>Set-up</h3>${list('ol', x.setup)}</section>
    <section><h3>Movement</h3>${list('ol', x.steps)}</section>
    <section><h3>Where you should feel it</h3><p>${x.feel}</p></section>
    <section><h3>Breathing</h3><p>${x.breathe}</p></section>
    <section><h3>Common mistakes</h3>${list('ul', x.mistakes)}</section>
    <section><h3>Protect yourself</h3><dl>${['feet', 'shoulders', 'knees'].map(a => h`<dt>${a === 'shoulders' && !settings.side ? 'Shoulders' : areaName(a, settings)}</dt><dd>${x.protect[a]}</dd>`)}</dl></section>
    <section class="two"><div><h3>Easier</h3><p>${x.easier}</p></div><div><h3>Harder</h3><p>${x.harder}</p></div></section>
    ${others.map(id => h`<section><h3>${VARIANTS[id] || 'The usual version'}</h3>${pictures(id, x.name)}</section>`)}
    <ul class="key" aria-label="What the colours mean"><li><i style="background:#f2640c"></i>Kettlebell</li><li><i style="background:#ffc42e"></i>Band</li><li><i style="background:#7a1fd1"></i>Direction of movement</li><li><i style="background:#0f9d4f"></i>Where the weight sits on your foot</li></ul>
  </div></div>`;
}

export function guideSheet(x, settings, first) {
  const s = sheet({ title: x.name, kind: 'tall', body: h`${guideHtml(x, settings, { first, variants: false })}<div class="stack">${videoButton(x)}<button class="btn" data-do="ok">Back to the workout</button></div>`, actions: { ok: (_, close) => close() } });
  playAll(s.el);
  return s;
}
