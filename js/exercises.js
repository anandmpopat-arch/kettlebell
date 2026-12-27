/* The Exercises tab: every exercise, and the full guide for each one. */
import { app, save, go, refresh, keepDraft } from './core.js';
import { GROUPS, LIBRARY, byId } from './library.js';
import { kitOf, loadWords, stateFor, stepWords, stepShort } from './training.js';
import { hasKit, dayOf } from './rules.js';
import { setOff } from './coach.js';
import { sessions } from './history.js';
import { h, icon, plural, toast } from './ui.js';
import { plainThumb, thumb } from './words.js';
import { guideHtml, playAll, videoButton } from './guide.js';

const POSITION = { standing: 'Standing', kneeling: 'Kneeling', sitting: 'Sitting', lying: 'Lying' };
const KIT = { bell: 'kettlebell', wall: 'solid wall', mat: 'mat', ankle: 'ankle weights', towel: 'rolled-up towel', 'mini-band': 'mini band', 'long-band': 'long band', band: 'long band or mini band', dumbbell: 'light dumbbell', anchor: 'solid band anchor' };

const levelWords = (x, st, short) => st.off ? 'Turned off' : !st.mode || !st.last ? 'Not tried yet' : `${loadWords(st.load)}, ${st.reps} ${x.hold ? 'seconds' : 'reps'}${st.step ? ', ' + (short ? stepShort(st.step) : stepWords(x, st.step).replace(/^./, c => c.toLowerCase())) : ''}`;

let filter = 'all';

function listView() {
  const kit = kitOf(app.state), shown = GROUPS.filter(([g]) => filter === 'all' || filter === g);
  const card = x => {
    const st = stateFor(x, app.state, kit), ready = hasKit(x, kit);
    return h`<li><a class="move ${st.off || !ready ? 'dim' : ''}" href="#/exercises/${x.id}"><span class="move-pic">${st.last && !st.off ? thumb({ id: x.id, load: st.load }) : plainThumb(x.id)}</span><b>${x.name}</b><small>${!ready && !st.off ? 'Kit is switched off' : levelWords(x, st, true)}</small></a></li>`;
  };
  return h`<header class="head"><h1>Exercises</h1></header>
    <div class="chips scroll" role="group" aria-label="Show">${[['all', 'All'], ...GROUPS].map(([g, name]) => h`<button data-do="filter" data-g="${g}" aria-pressed="${filter === g ? 'true' : 'false'}">${name}</button>`)}</div>
    ${shown.map(([g, name]) => h`<section><h2 class="group">${name}</h2><ul class="moves">${LIBRARY.filter(x => x.group === g).map(card)}</ul></section>`)}`;
}

const ago = (ts, now = Date.now()) => { const d = dayOf(now) - dayOf(ts); return d === 0 ? 'today' : d === 1 ? 'yesterday' : `${plural(d, 'day')} ago`; };

function guideView(id) {
  const x = byId[id];
  if (!x) return h`<header class="nav"><button class="round" data-do="back" aria-label="Back">${icon('back')}</button><h1>Not found</h1></header>`;
  const kit = kitOf(app.state), st = stateFor(x, app.state, kit), done = sessions(app.state, id), last = done[done.length - 1], needs = x.needs.map(k => KIT[k]).filter((k, i, a) => a.indexOf(k) === i);
  const range = x.hold ? `${x.hold[0]} to ${x.hold[1]} seconds` : `${x.reps[0]} to ${x.reps[1]} reps${x.sides === 2 ? ' each side' : ''}`;
  return h`<header class="nav"><button class="round" data-do="back" aria-label="Back to all exercises">${icon('back')}</button><h1>${x.name}</h1></header>
    <p class="lead">${POSITION[x.position]}. ${range}. Needs ${needs.length ? needs.join(', ') : 'no kit'}.</p>
    ${st.off ? h`<section class="card warn"><p><b>This exercise is turned off.</b> ${st.hurt >= 2 ? 'You flagged it as hurting twice.' : ''} It won't appear in your workouts.</p><button class="btn small" data-do="on" data-id="${id}">Turn it back on</button></section>`
      : last ? h`<section class="card tint"><p><b>Your level:</b> ${levelWords(x, st)}.</p><p class="soft">Last done ${ago(last.at)}: ${last.sets.map(s => `${loadWords(s.load)} for ${s.reps}${x.hold ? ' s' : ''}`).join(', ')}. <a href="#/progress/${id}">See it over time</a></p></section>` : ''}
    <section class="card">${guideHtml(x, app.state.settings)}</section>
    <div class="stack">${videoButton(x)}${st.off ? '' : h`<button class="btn plain" data-do="off" data-id="${id}">Turn this exercise off</button>`}</div>`;
}

const flip = (id, off) => { setOff(app.state, id, off); if (app.draft) { app.draft.plan = null; keepDraft(); } save(); refresh(); };

export const exercises = {
  title: 'Exercises', tab: 'exercises',
  view: ([id]) => id ? guideView(id) : listView(),
  mount(root) { playAll(root); },
  actions: {
    filter(el) { filter = el.dataset.g; refresh(); document.querySelector('.chips [aria-pressed="true"]')?.scrollIntoView({ block: 'nearest', inline: 'center' }); },
    back() { go('exercises'); },
    off(el) { const id = el.dataset.id; flip(id, true); toast(`${byId[id].name} is off.`, { undo: () => flip(id, false) }); },
    on(el) { flip(el.dataset.id, false); toast(`${byId[el.dataset.id].name} is back on.`); }
  }
};
