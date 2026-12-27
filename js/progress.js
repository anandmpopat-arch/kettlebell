/* The Progress tab: workouts done, weight and reps, sets each week, and the three scores over time. */
import { app, refresh } from './core.js';
import { byId, GROUPS } from './library.js';
import { AREAS, dayOf } from './rules.js';
import { loadWords, readLoad, stepWords } from './training.js';
import * as H from './history.js';
import { weekColumns, linePanels, calendar, live, ticksFor, COLOR } from './charts.js';
import { h, raw, icon, sheet, plural, listWords, shortDate as thisYear, monthAndYear, dayAndDate, minutesOf } from './ui.js';
import { areaName, nameOf, thumb } from './words.js';

const GOAL = 10, MAIN = ['quads', 'hams'], LONGEST = 104;
/* "25 Dec", or "25 Dec 25" for an earlier year */
const shortDate = ts => new Date(ts).getFullYear() === new Date(Date.now()).getFullYear() ? thisYear(ts) : monthAndYear(ts);
const cap = s => s.replace(/^./, c => c.toUpperCase());

let picked = '', long = false, more = 6;
const table = new Set();

/* ---------- small pieces ---------- */

const chart = (name, label) => h`<svg class="chart" data-chart="${name}" tabindex="0" role="img" aria-label="${label}"></svg>`;
const readout = (name, words, lines = 2) => h`<p class="readout n${lines}" data-readout="${name}" aria-live="polite">${words}</p>`;
const tell = (name, words) => { const el = document.querySelector(`[data-readout="${name}"]`); if (el) el.innerHTML = String(words); };
const swap = name => h`<button class="link" data-do="table" data-t="${name}" aria-pressed="${table.has(name) ? 'true' : 'false'}">${table.has(name) ? 'Show the chart' : 'Show as a table'}</button>`;
const grid = (heads, rows) => h`<div class="table"><table><thead><tr>${heads.map(t => h`<th scope="col">${t}</th>`)}</tr></thead><tbody>${rows.map(([first, ...rest]) => h`<tr><th scope="row">${first}</th>${rest.map(t => h`<td>${t}</td>`)}</tr>`)}</tbody></table></div>`;
const key = items => h`<ul class="legend">${items.map(([shape, text]) => h`<li>${raw(shape)}${text}</li>`)}</ul>`;
const square = c => `<i style="background:${c}"></i>`, dot = c => `<i class="dot" style="background:${c}"></i>`;

const span = now => long ? Math.min(LONGEST, H.weeksSoFar(app.state, now)) : 12;

/* "8 kg: 10, 10" with a new part whenever the weight changes */
const setWords = (sets, x) => {
  const out = [];
  for (const s of sets) { const last = out[out.length - 1]; if (last?.load === s.load) last.reps.push(s.reps); else out.push({ load: s.load, reps: [s.reps] }); }
  return out.map(p => `${loadWords(p.load)}: ${p.reps.join(', ')}${x?.hold ? ' seconds' : ''}`).join('; ');
};
/* two kettlebells are shown with their total */
const weightWords = load => { const l = readLoad(load); return l.bells.length === 2 ? `${l.bells[0]} + ${l.bells[1]} = ${l.kg} kg` : l.kg && l.mini ? `${l.kg} kg + band` : l.kg ? `${l.kg} kg` : loadWords(load); };

/* ---------- workouts done ---------- */

const hiitWords = e => `HIIT${e.legs || e.press ? ': ' + [e.legs && 'legs', e.press && 'pressing'].filter(Boolean).join(' and ') : ''}`;
const workoutWords = w => `Workout ${w.kind}, ${plural(w.items.reduce((n, i) => n + i.sets.length, 0), 'set')} in ${plural(minutesOf(w), 'minute')}`;

function doneCard(now) {
  return h`<section class="card"><h2>Workouts done</h2>${readout('days', 'Tap a day to see what you did.')}${chart('days', 'Calendar of workouts and HIIT. The list at the end of this page has the same days in words.')}
    ${key([[square(COLOR.main), 'A, B or C'], [square(COLOR.light), 'D, lighter'], [dot(COLOR.hiit), 'HIIT']])}</section>`;
}

function drawDays(svg, now) {
  const weeks = H.weeksToShow(app.state, now, span(now)), first = weeks[0] * 7 - 3, today = dayOf(now), by = H.days(app.state);
  const months = weeks.map((w, i) => [i, new Date(H.weekStart(w)).toLocaleDateString('en-GB', { month: 'short' })]).filter(([i, m], n, a) => !n || a[n - 1][1] !== m);
  const marks = d => { const m = by.get(d); if (!m) return null; const w = m.workouts.find(k => k.kind !== 'D') || m.workouts[0]; return { letter: w?.kind || '', kind: w ? w.kind === 'D' ? 'light' : 'main' : '', hiit: m.hiit.length > 0 }; };
  live(svg, {
    start: -1, last: today - first, across: 7, up: 1,
    make: (W, sel) => calendar(W, { weeks: weeks.length, first, today, sel, marks, months }),
    picked: i => { const m = by.get(first + i), date = dayAndDate(H.weekStart(weeks[0]) + i * 864e5 + 432e5); tell('days', h`<b>${date}</b> ${m ? listWords([...m.workouts.map(workoutWords), ...m.hiit.map(hiitWords)]) : 'Nothing logged'}`); }
  });
}

/* ---------- weight and reps for one exercise ---------- */

function chosen(now) {
  const done = H.doneExercises(app.state), ids = done.flatMap(([, list]) => list.map(e => e.id));
  if (!ids.includes(picked)) picked = H.favourite(app.state, now);
  return { done, id: picked, x: byId[picked] };
}

/* lighter days on purpose are left out of the lines, so they show real progress */
function pointsFor(id, now) {
  const from = H.weekStart(H.weeksToShow(app.state, now, span(now))[0]), all = H.sessions(app.state, id), here = all.filter(s => s.at >= from), real = here.filter(s => !s.light);
  return { all, here, points: real.length ? real : here, left: real.length ? here.length - real.length : 0 };
}

const repWord = x => x.hold ? 'Seconds' : x.sides === 2 ? 'Reps each side' : 'Reps';

function exerciseCard(now) {
  const { done, id, x } = chosen(now);
  if (!id) return '';
  const { all, here, points, left } = pointsFor(id, now), real = all.filter(s => !s.light), a = real[0], b = real[real.length - 1];
  const better = a && b && b.kg > a.kg ? h`<p class="soft">Since ${shortDate(a.at)}: from ${loadWords(a.load)} to ${loadWords(b.load)}.</p>` : '';
  const pickOne = h`<label class="select"><span class="hide">Exercise</span><select data-change="exercise">${done.map(([name, list]) => h`<optgroup label="${name}">${list.map(e => h`<option value="${e.id}" ${raw(e.id === id ? 'selected' : '')}>${nameOf(e.id)} (${e.n})</option>`)}</optgroup>`)}</select>${icon('down')}</label>`;
  return h`<section class="card" id="by-exercise"><h2>Weight and reps</h2>${pickOne}
    ${!here.length ? h`<p>Not done in the last 12 weeks.</p>` : table.has('exercise')
      ? grid(['Date', 'Weight', x.hold ? 'Seconds' : 'Reps'], here.slice().reverse().map(s => [shortDate(s.at), h`${weightWords(s.load)}${s.light ? h`<small>Lighter day</small>` : ''}${s.step ? h`<small>${stepWords(x, s.step)}</small>` : ''}`, s.sets.map(k => k.reps).join(', ')]))
      : h`${readout('exercise', pointWords(points[points.length - 1], x))}${chart('exercise', `${x.name}: weight and reps over time. The table has the same numbers.`)}${left ? h`<p class="soft">${plural(left, 'lighter day')} left out of the lines.</p>` : ''}`}
    ${better}${here.length ? swap('exercise') : ''}</section>`;
}

const pointWords = (s, x) => h`<b>${dayAndDate(s.at)}</b> ${plural(s.sets.length, 'set')}: ${setWords(s.sets, x)}${s.step ? '. ' + stepWords(x, s.step) : ''}`;
/* dates turned into places from 0 to 1 */
const places = list => { const a = list[0].at, b = list[list.length - 1].at; return list.map(s => b > a ? (s.at - a) / (b - a) : 0.5); };

function drawExercise(svg, now) {
  const { x, id } = chosen(now), { points } = pointsFor(id, now), kg = Math.max(...points.map(s => s.kg)), reps = Math.max(...points.map(s => s.reps));
  live(svg, {
    start: points.length - 1, last: points.length - 1, picked: i => tell('exercise', pointWords(points[i], x)),
    make: (W, sel) => linePanels(W, {
      at: places(points), sel, from: shortDate(points[0].at), to: shortDate(points[points.length - 1].at),
      panels: [
        ...(kg ? [{ name: 'Weight, kg', shown: weightWords(points[sel].load), values: points.map(s => s.kg), tall: 84, top: kg * 1.14, ticks: ticksFor(kg), step: true }] : []),
        { name: repWord(x), shown: String(points[sel].reps), values: points.map(s => s.reps), tall: 84, top: reps * 1.14, ticks: ticksFor(reps) }]
    })
  });
}

/* ---------- sets each week ---------- */

const ORDER = ['quads', 'hams', 'pull', 'push', 'shoulder', 'core'], names = Object.fromEntries(GROUPS);

function setsCard(now) {
  const weeks = H.weeksToShow(app.state, now, span(now)), here = H.weekOf(now), rows = H.weeklySets(app.state, weeks.filter(w => w <= here));
  /* the week that is still going, and the first one, are not whole weeks */
  const full = rows.filter(r => r.week < here && r.week > H.weekOf(H.began(app.state))), mean = g => Math.round(full.reduce((n, r) => n + r[g], 0) / full.length);
  return h`<section class="card"><h2>Sets each week</h2>
    ${table.has('sets') ? grid(['Week of', ...ORDER.map(g => ({ hams: 'Hams, glutes', shoulder: 'Shoul\u00adder' })[g] || names[g])], rows.slice().reverse().map(r => [shortDate(H.weekStart(r.week)), ...ORDER.map(g => r[g])]))
      : h`${readout('sets', h`<b>This week so far</b>`, 1)}${chart('sets', 'Sets each week for each muscle group. The table has the same numbers.')}`}
    <p class="soft">The goal is about ${GOAL} a week for quads, and ${GOAL} for hamstrings and glutes.${full.length > 1 ? ` Your average is ${mean('quads')} and ${mean('hams')}.` : ''}</p>${swap('sets')}</section>`;
}

function drawSets(svg, now) {
  const weeks = H.weeksToShow(app.state, now, span(now)), here = weeks.indexOf(H.weekOf(now)), rows = H.weeklySets(app.state, weeks), labels = weeks.map(w => shortDate(H.weekStart(w)));
  live(svg, {
    start: here, last: here, picked: i => tell('sets', h`<b>${i === here ? 'This week so far' : 'Week of ' + labels[i]}</b>`),
    make: (W, sel) => weekColumns(W, { rows: ORDER.map(g => ({ name: names[g], values: rows.map(r => r[g]), goal: MAIN.includes(g) ? GOAL : 0 })), labels, here, sel })
  });
}

/* ---------- the three scores ---------- */

const ZONES = [{ from: 0, to: 2.5, fill: '#e2f3e9' }, { from: 2.5, to: 4.5, fill: '#fff0c9' }, { from: 4.5, to: 10, fill: '#fdf0ee' }];
const inWindow = now => { const from = H.weekStart(H.weeksToShow(app.state, now, span(now))[0]); return H.scores(app.state).filter(s => s.at >= from); };
const scoreWords = s => h`<b>${dayAndDate(s.at)}</b> ${s.worse.length ? `${cap(listWords(s.worse.map(a => areaName(a, app.state.settings).toLowerCase())))} felt worse the day after` : ''}`;

function scoresCard(now) {
  const list = inWindow(now);
  if (!list.length) return '';
  return h`<section class="card"><h2>How you felt</h2><p class="soft">Your scores before each workout. 0 is no pain, 10 is the worst.</p>
    ${table.has('scores') ? grid(['Date', ...AREAS.map(a => areaName(a, app.state.settings)), 'Worse next day'], list.slice().reverse().map(s => [shortDate(s.at), ...AREAS.map(a => s[a]), s.worse.length ? listWords(s.worse.map(a => areaName(a, app.state.settings))) : '–']))
      : h`${readout('scores', scoreWords(list[list.length - 1]))}${chart('scores', 'Your three scores over time. The table has the same numbers.')}
      ${key([...ZONES.map((z, i) => [square(z.fill), ['0 to 2, normal', '3 or 4, easier', '5 or more, left out'][i]]), ...(list.some(s => s.worse.length) ? [['<i class="worse"></i>', 'Worse the day after']] : [])])}`}
    ${swap('scores')}</section>`;
}

function drawScores(svg, now) {
  const list = inWindow(now);
  live(svg, {
    start: list.length - 1, last: list.length - 1, picked: i => tell('scores', scoreWords(list[i])),
    make: (W, sel) => linePanels(W, {
      at: places(list), sel, from: shortDate(list[0].at), to: shortDate(list[list.length - 1].at),
      panels: AREAS.map(a => ({ name: areaName(a, app.state.settings), shown: String(list[sel][a]), values: list.map(s => s[a]), tall: 60, top: 10, ticks: [0, 5, 10], zones: ZONES, flags: list.flatMap((s, i) => s.worse.includes(a) ? [i] : []) }))
    })
  });
}

/* ---------- every workout, newest first ---------- */

function pastCard() {
  const all = [...app.state.log.map(w => ({ at: w.end, w })), ...app.state.hiit.map(e => ({ at: e.at, e }))].sort((a, b) => b.at - a.at);
  return h`<section class="card"><h2>Everything you've logged</h2><ul class="past">${all.slice(0, more).map(({ at, w, e }) => w
    ? h`<li><button data-do="open" data-id="${w.id}"><span><b>${dayAndDate(at)}</b><small>${workoutWords(w)}</small></span>${icon('next')}</button></li>`
    : h`<li><span><b>${dayAndDate(at)}</b><small>${hiitWords(e)}</small></span></li>`)}</ul>${all.length > more ? h`<button class="btn quiet" data-do="more">Show more</button>` : ''}</section>`;
}

function openWorkout(id) {
  const w = app.state.log.find(k => k.id === id), set = app.state.settings;
  if (!w) return;
  const felt = AREAS.map(a => `${areaName(a, set).toLowerCase()} ${w.scores[a]}`), after = w.checked ? w.checked.worse.length ? ` The day after, ${listWords(w.checked.worse.map(a => areaName(a, set).toLowerCase()))} felt worse.` : ' The day after, nothing felt worse.' : '';
  sheet({
    title: `Workout ${w.kind}`, actions: {},
    body: h`<p><b>${dayAndDate(w.end)}.</b> ${plural(w.items.reduce((n, i) => n + i.sets.length, 0), 'set')} in ${plural(minutesOf(w), 'minute')}.</p><p class="soft">Before you started: ${listWords(felt)}.${after}</p>
      <ul class="plain">${w.items.filter(i => byId[i.id]).map(i => h`<li class="picked-row"><span class="pick-pic">${thumb({ id: i.id, load: i.sets[0].load })}</span><span class="pick-text"><b>${nameOf(i.id)}</b><small>${setWords(i.sets, byId[i.id])}</small>${i.light ? h`<small>Lighter on purpose</small>` : ''}${i.hurt ? h`<small class="danger-text">Stopped because it hurt</small>` : ''}</span></li>`)}</ul>`
  });
}

/* ---------- the screen ---------- */

const head = h`<header class="head"><h1>Progress</h1></header>`;

function view([id]) {
  const s = app.state, now = Date.now();
  if (id && byId[id]) picked = id;
  if (!s.log.length && !s.hiit.length) return h`${head}<section class="card main"><h2>Nothing here yet</h2><p>After your first workout you'll see your workouts, weights, weekly sets and scores here.</p><div class="stack"><button class="btn" data-do="today">Go to Today</button></div></section>`;
  const week = H.weekOf(now), thisWeek = s.log.filter(w => H.weekOf(w.end) === week).length, weeks = H.weeksSoFar(s, now);
  return h`${head}<section class="card stats"><p><b>${s.log.length}</b>${s.log.length === 1 ? 'workout' : 'workouts'}</p><p><b>${thisWeek}</b>this week</p><p><b>${s.hiit.length}</b>${s.hiit.length === 1 ? 'HIIT session' : 'HIIT sessions'}</p></section>
    ${weeks > 12 ? h`<fieldset class="seg white"><legend class="hide">How far back</legend>${[[false, 'Last 12 weeks'], [true, weeks > LONGEST ? 'Last 2 years' : 'Since the start']].map(([v, text]) => h`<button data-do="span" data-v="${v ? 1 : 0}" aria-pressed="${long === v ? 'true' : 'false'}">${text}</button>`)}</fieldset>` : ''}
    <div class="cols charts"><div>${doneCard(now)}${s.log.length ? exerciseCard(now) : ''}</div><div>${s.log.length ? h`${setsCard(now)}${scoresCard(now)}` : ''}</div></div>${pastCard()}`;
}

const DRAW = { days: drawDays, exercise: drawExercise, sets: drawSets, scores: drawScores };

export const progress = {
  title: 'Progress', tab: 'progress', view,
  mount(root, [id]) {
    for (const svg of root.querySelectorAll('svg[data-chart]')) DRAW[svg.dataset.chart](svg, Date.now());
    if (id) requestAnimationFrame(() => root.querySelector('#by-exercise')?.scrollIntoView());
  },
  actions: {
    span(el) { long = el.dataset.v === '1'; refresh(); },
    /* the address is reset so the choice in the list wins from now on */
    exercise(el) { picked = el.value; history.replaceState(null, '', '#/progress'); refresh(); },
    table(el) { const t = el.dataset.t; if (table.has(t)) table.delete(t); else table.add(t); refresh(); },
    open(el) { openWorkout(+el.dataset.id); },
    more() { more += 20; refresh(); },
    today() { location.hash = '#/today'; }
  }
};
