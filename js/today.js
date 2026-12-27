/* The Today tab: what to do today, the three scores, HIIT, and the workout before it starts. */
import { app, save, go, refresh, keepDraft } from './core.js';
import { byId } from './library.js';
import { AREAS, HOUR, dayOf, level, pressing } from './rules.js';
import { buildWorkout, withItem, stillFine, keepSwap, planFor, totalSeconds, SHAPE } from './planner.js';
import * as coach from './coach.js';
import { loadWords } from './training.js';
import { h, icon, listWords, longDate, dayName, clock, plural, minutesOf, sheet, toast, wholeBar } from './ui.js';
import { areaName, nameOf, inText, amount, thumb, howWords, layOut, changeWords, drawingOf } from './words.js';
import { guideSheet } from './guide.js';
import { swapSheet } from './swap.js';
import { begin, carryOn, tooOld, warnings } from './workout.js';
import { showQuote } from './quote-screen.js';
import { exportBackup, importBackup } from './backup.js';
import { isApple, isPad, device, installed } from './device.js';

const now = () => Date.now();
const last = list => list[list.length - 1];

/* ---------- today's choices ---------- */

function draft() {
  const t = now(), d = app.draft;
  if (d && d.day === dayOf(t)) { if (!d.picked) d.kind = coach.suggestion(app.state, t).kind; return d; }
  return (app.draft = { day: dayOf(t), kind: coach.suggestion(app.state, t).kind, picked: false, minutes: coach.minutesToday(app.state, t), scores: Object.fromEntries(AREAS.map(a => [a, null])), plan: null });
}
const changed = () => { app.draft.plan = null; keepDraft(); };
const rated = d => AREAS.every(a => d.scores[a] !== null);

/* ---------- cards ---------- */

const segment = (legend, name, choices, value) => h`<fieldset class="seg"><legend>${legend}</legend>${choices.map(([v, text, label]) => h`<button data-do="${name}" data-v="${v}" aria-pressed="${String(v) === String(value) ? 'true' : 'false'}" ${label ? h`aria-label="${label}"` : ''}>${text}</button>`)}</fieldset>`;

const HOW = { normal: 'Normal', gentle: 'Take it easy', out: 'Leave out today' };
const slider = (a, v) => h`<div class="score" data-area="${a}" data-level="${v === null ? '' : level(v)}"><div class="score-top"><label for="score-${a}">${areaName(a, app.state.settings)}</label><span class="score-how">${v === null ? 'Not rated yet' : HOW[level(v)]}</span><output for="score-${a}">${v === null ? '–' : v}</output></div>
  <input id="score-${a}" type="range" min="0" max="10" step="1" value="${v ?? 0}" data-input="score" data-do="score" data-a="${a}" aria-valuetext="${v === null ? 'not rated' : `${v}, ${HOW[level(v)]}`}"></div>`;

function workoutCard(t) {
  const d = draft(), tip = coach.suggestion(app.state, t), block = coach.blockFor(app.state, t), plan = planFor(block.n, d.kind), names = [plan.quads, plan.pull, plan.hams].map(id => inText(id));
  const tag = d.kind !== tip.kind ? 'Your choice' : tip.kind === 'D' ? (tip.rest ? 'Suggested, or rest' : 'Suggested') : 'Next up', ready = rated(d);
  return h`${tip.rest ? h`<section class="card tint"><h2>Time for an easier day</h2><p>${tip.text}</p></section>` : ''}
  <section class="card main halves"><div class="half"><p class="over">${tag}</p><h2 class="big">Workout ${d.kind}</h2>
    <p>${d.kind === 'D' ? 'The lighter one: ' : ''}${names.join(', ').replace(/^./, c => d.kind === 'D' ? c : c.toUpperCase())} and more.${!tip.rest && tip.text ? ' ' + tip.text : ''}</p>
    ${block.isNew ? h`<p class="note">A new plan starts today, with some new exercises. Your weights carry on.</p>` : app.state.block.start ? h`<p class="soft">Week ${block.week} of this plan</p>` : ''}
    ${segment('Workout', 'kind', ['A', 'B', 'C', 'D'].map(k => [k, k === 'D' ? 'D light' : k, `Workout ${k}${k === 'D' ? ', lighter' : ''}`]), d.kind)}
    ${segment('Minutes', 'minutes', Object.keys(SHAPE).map(m => [m, m]), d.minutes)}</div>
    <div class="half"><h3>How do these feel right now?</h3><p class="soft">0 is no pain, 10 is the worst.</p>
    ${AREAS.map(a => slider(a, d.scores[a]))}
    <div class="stack"><button class="btn quiet" data-do="zeros" ${ready ? h`hidden` : ''}>All three are 0</button><button class="btn big" data-do="build" ${ready ? '' : h`disabled`}>${ready ? 'See the workout' : 'Rate all three first'}</button></div></div>
  </section>`;
}

const yesNo = (name, id, value) => h`<span class="yesno">${[[true, 'Yes'], [false, 'No']].map(([v, text]) => h`<button data-do="hiit-set" data-id="${id}" data-k="${name}" data-v="${v ? 1 : 0}" aria-pressed="${value === v ? 'true' : 'false'}">${text}</button>`)}</span>`;

function doneCard(w) {
  const next = coach.suggestion(app.state, now());
  return h`<section class="card main"><p class="over">Done for today</p><h2 class="big">Workout ${w.kind}</h2><p>${plural(w.items.reduce((n, i) => n + i.sets.length, 0), 'set')}, saved at ${clock(w.end)}. Rest now. ${next.text || `Workout ${next.kind} is next.`}</p><div class="stack"><button class="btn quiet" data-do="again">Train again today anyway</button></div></section>`;
}

function hiitCard(t) {
  const recent = app.state.hiit.filter(e => dayOf(t) - dayOf(e.at) <= 3).reverse(), today = recent.some(e => dayOf(e.at) === dayOf(t));
  const when = e => ['today', 'yesterday'][dayOf(t) - dayOf(e.at)] || dayName(e.at);
  return h`<section class="card hiit-card"><h2>HIIT</h2>
    ${recent.map((e, i) => i && !(app.hiitOpen === e.id) ? h`<p class="hiit-line"><span>HIIT ${when(e)}: legs ${e.legs ? 'yes' : 'no'}, pressing ${e.press ? 'yes' : 'no'}</span><button class="link" data-do="hiit-open" data-id="${e.id}">Change</button></p>`
      : h`<div class="hiit" tabindex="-1" data-hiit="${e.id}"><p><b>HIIT logged ${when(e).replace(/^[A-Z]/, d => 'for ' + d)}.</b> Change these if they're wrong:</p><p class="q"><span>Did it work your legs?</span>${yesNo('legs', e.id, e.legs)}</p><p class="q"><span>Any pressing, such as push-ups, chest or shoulder presses?</span>${yesNo('press', e.id, e.press)}</p><button class="link" data-do="hiit-remove" data-id="${e.id}">Remove it</button></div>`)}
    ${today ? '' : h`<button class="btn quiet" data-do="hiit">I did HIIT today</button>`}<button class="link" data-do="hiit-other">Log another day</button></section>`;
}

function checkCard(w) {
  const picked = app.worse ||= new Set();
  return h`<section class="card main"><h2>Quick check first</h2><p>The day after workout ${w.kind} on ${dayName(w.end)}, did any of these feel <b>worse</b>?</p>
    <div class="chips">${AREAS.map(a => h`<button data-do="worse" data-a="${a}" aria-pressed="${picked.has(a) ? 'true' : 'false'}">${areaName(a, app.state.settings)}</button>`)}</div>
    <div class="stack"><button class="btn big" data-do="checked">${picked.size ? 'Save' : 'No, all fine'}</button></div>
    <p class="soft">Anything you pick is left out of your next workout, then comes back one level easier.</p></section>`;
}

function welcomeCard() {
  const s = app.state.settings, k = app.state.kit;
  return h`<section class="card main"><h2 class="big">Welcome</h2><p>Two quick things before your first workout.</p>
    ${segment('Which shoulder needs extra care?', 'side', [['left', 'Left'], ['right', 'Right'], ['', 'Neither']], app.sideChosen ? s.side : 'none')}
    ${segment('How heavy is each ankle weight?', 'ankle', [['0.5', '0.5 kg'], ['1', '1 kg'], ['1.5', '1.5 kg'], ['2', '2 kg'], ['0', 'None']], k.ankle.on ? k.ankle.kg : 0)}
    <p class="soft">You can change these and the rest of your kit in Settings.</p>
    <div class="stack"><button class="btn big" data-do="welcomed">Get started</button></div></section>`;
}
/* an iPad is usually the second device, and it starts with an empty history */
const bringOver = () => h`<section class="card tint"><h2>Already use it on your phone?</h2><p>This iPad keeps its own history, which starts empty. To bring yours over, open the app on your phone, go to Settings, tap <b>Back up now</b> and save the file to iCloud Drive. Then choose that file here.</p><label class="btn quiet file">Bring back a backup<input type="file" accept=".json,application/json,text/plain" data-change="restore"></label></section>`;

function notices(t) {
  const s = app.state, w = last(s.log), out = [], bad = coach.worrying(s);
  if (app.update) out.push(h`<section class="card tint row"><p><b>An update is ready.</b> Your history stays as it is.</p><button class="btn small" data-do="update">Update</button></section>`);
  if (app.locked) out.push(h`<section class="card warn"><p><b>Your history was saved by a newer version of this app.</b> It is safe, but this older version can't add to it. Close the app fully, open it with the internet on, and it will update itself.</p></section>`);
  if (app.full) out.push(h`<section class="card warn"><p><b>The ${device} couldn't save your last change.</b> Its storage may be full. Free up some space, then make a backup.</p><button class="btn small" data-do="backup">Back up now</button></section>`);
  if (app.from === 'before' || app.from === 'mirror') out.push(h`<section class="card tint"><p><b>Your history was brought back from the spare copy</b> because the main one was missing or damaged. Please check Progress looks right.</p></section>`);
  if (isApple && !installed()) out.push(h`<section class="card tint"><h2>Add it to your Home Screen first</h2><p>The Home Screen app keeps its own history, separate from Safari. Tap the Share button, then <b>Add to Home Screen</b>, and open it from there.</p></section>`);
  if (bad.length) out.push(h`<section class="card warn"><h2>${listWords(bad.map(a => areaName(a, s.settings)))}: worth getting checked</h2><p>${bad.length > 1 ? 'These have' : 'This has'} been getting worse over your last few workouts. Please see a professional before you push on.</p></section>`);
  if (w && s.breakAfter === w.id) out.push(h`<section class="card tint"><p><b>Welcome back.</b> It's been ${plural(dayOf(t) - dayOf(w.end), 'day')} since your last workout, so every exercise starts one level easier.</p></section>`);
  if (coach.backupDue(s, t)) out.push(h`<section class="card tint row"><p><b>Time for a backup.</b> ${s.backup.last ? "It's been two weeks since the last one." : 'Keep a copy of your history outside this app.'}</p><button class="btn small" data-do="backup">Back up</button></section>`);
  return out;
}

/* ---------- the Today screen ---------- */

/* On an iPad on its side a short card and the rest stand next to each other; everywhere else they simply follow each other. */
const parts = (t, main, more = '', wide) => h`<div class="${wide ? 'whole' : 'cols'} today"><div class="notes">${notices(t)}</div><div class="first">${main}</div><div class="more">${more}</div></div>`;

function view() {
  const t = now(), s = app.state, due = coach.dueCheck(s, t), l = s.live;
  const head = h`<header class="head"><p class="over">${longDate(t)}</p><h1>Today</h1></header>`;
  if (l) {
    const old = tooOld(l, t);
    return h`${head}<section class="card main"><p class="over">${old ? 'Unfinished' : 'Paused'}</p><h2 class="big">Workout ${l.plan.kind}</h2><p>${plural(l.sets.length, 'set')} done${old ? ` on ${dayName(l.seen)}` : ''}.</p><div class="stack"><button class="btn big" data-do="resume">${old ? 'Save or delete it' : 'Resume workout'}</button></div></section>`;
  }
  if (!s.welcomed && !s.log.length) return h`${head}${parts(t, welcomeCard(), isPad && installed() ? bringOver() : '')}`;
  if (due) return h`${head}${parts(t, checkCard(due), hiitCard(t))}`;
  const w = last(s.log);
  if (w && dayOf(w.end) === dayOf(t) && app.again !== w.id) return h`${head}${parts(t, doneCard(w), hiitCard(t))}`;
  return h`${head}${parts(t, workoutCard(t), hiitCard(t), true)}`;
}

function setScore(a, v) {
  const d = draft();
  if (d.scores[a] === v) return;
  d.scores[a] = v; changed();
  /* only the parts that show the score change, so the slider keeps moving under the finger */
  const box = document.querySelector(`.score[data-area="${a}"]`), how = HOW[level(v)];
  box.dataset.level = level(v); box.querySelector('output').textContent = v; box.querySelector('.score-how').textContent = how; box.querySelector('input').setAttribute('aria-valuetext', `${v}, ${how}`);
  const build = document.querySelector('[data-do="build"]');
  if (rated(d) && build.disabled) { build.disabled = false; build.textContent = 'See the workout'; document.querySelector('[data-do="zeros"]').hidden = true; }
}

const actions = {
  kind(el) { const d = draft(); d.kind = el.dataset.v; d.picked = true; changed(); refresh(); },
  minutes(el) { draft().minutes = +el.dataset.v; app.state.settings.minutes = +el.dataset.v; changed(); save(); refresh(); },
  score(el) { setScore(el.dataset.a, +el.value); },
  zeros() { AREAS.forEach(a => { draft().scores[a] = 0; }); changed(); refresh(); },
  build() { const d = draft(); if (rated(d)) { d.plan = null; go('plan'); } },
  resume: carryOn,
  again() { app.again = last(app.state.log).id; refresh(); },
  worse(el) { const set = app.worse, a = el.dataset.a; if (set.has(a)) set.delete(a); else set.add(a); refresh(); },
  checked() { const w = coach.dueCheck(app.state, now()), list = [...app.worse]; coach.answerCheck(app.state, w.id, list, now()); app.worse = null; save(); refresh(); if (list.length) toast(`${listWords(list.map(a => areaName(a, app.state.settings)))}: left out of your next workout.`); },
  side(el) { app.state.settings.side = el.dataset.v; app.sideChosen = true; save(); refresh(); },
  ankle(el) { const kg = +el.dataset.v; app.state.kit.ankle = kg ? { kg, on: true } : { ...app.state.kit.ankle, on: false }; save(); refresh(); },
  welcomed() { app.state.welcomed = true; save(); refresh(); scrollTo(0, 0); },
  hiit() { const e = coach.logHiit(app.state, {}, now()); changed2(); showHiit(e.id); },
  'hiit-other'() {
    const t = now();
    sheet({ title: 'When was it?', body: h`<div class="stack">${[1, 2, 3].map(n => h`<button class="btn quiet" data-do="day" data-n="${n}">${n === 1 ? 'Yesterday' : dayName(t - n * 24 * HOUR)}</button>`)}</div>`,
      actions: { day: (el, close) => { close(); const e = coach.logHiit(app.state, { daysAgo: +el.dataset.n }, now()); app.hiitOpen = e.id; changed2(); showHiit(e.id); } } });
  },
  'hiit-set'(el) { const e = app.state.hiit.find(k => k.id === +el.dataset.id); if (e) { e[el.dataset.k] = el.dataset.v === '1'; app.hiitOpen = e.id; changed2(); } },
  'hiit-open'(el) { app.hiitOpen = +el.dataset.id; refresh(); },
  'hiit-remove'(el) { const e = app.state.hiit.find(k => k.id === +el.dataset.id); removeHiit(e.id); toast('HIIT removed.', { undo: () => { app.state.hiit.push(e); app.state.hiit.sort((a, b) => a.at - b.at); changed2(); } }); },
  backup: exportBackup,
  restore(el) { const f = el.files[0]; el.value = ''; if (f) importBackup(f); },
  update() { app.update?.(); }
};
const changed2 = () => { if (app.draft) changed(); save(); refresh(); };
/* right after logging: bring the two questions about it into view */
const showHiit = id => { const el = document.querySelector(`[data-hiit="${id}"]`); if (el) { el.scrollIntoView({ block: 'center' }); el.focus({ preventScroll: true }); } };
const removeHiit = id => { app.state.hiit = app.state.hiit.filter(e => e.id !== id); changed2(); };

export const today = { title: 'Today', tab: 'today', view, actions, mount: root => root.querySelectorAll('.score input').forEach(el => wholeBar(el)) };

/* ---------- the workout before it starts ---------- */

function makePlan() {
  const d = draft();
  if (!rated(d)) return null;
  if (!d.plan || !stillFine(app.state, d.plan, now())) { d.plan = buildWorkout(app.state, { kind: d.kind, minutes: d.minutes, scores: d.scores, now: now(), block: coach.blockFor(app.state, now()).n }); if (d.plan.ok) keepDraft(); }
  return d.plan;
}

function pressNote(n) {
  const { why, until, day } = n.press, back = until ? ` It's fine again from ${dayName(until)}${why === 'gap' ? ' at ' + clock(until) : ''}.` : '';
  return why === 'gap' ? `No pressing today: it's less than 48 hours since the last time.${back}` : why === 'week' ? `No pressing today: you've already pressed twice this week.${back}` : `No pressing today, to keep 48 hours clear before your usual HIIT on ${['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][day]}.`;
}
const noteText = n => n.press ? pressNote(n) : n.area ? n.text.replace(/^Shoulder|^Feet|^Knees/, areaName(n.area, app.state.settings)) : n.text;

const itemRow = (it, i) => h`<li class="ex"><button class="ex-main" data-do="guide" data-i="${i}"><span class="pick-pic">${thumb(it)}</span><span class="pick-text"><b>${nameOf(it.id)}</b><span class="load ${/^b/.test(it.load) ? 'bell' : ''}">${loadWords(it.load)}</span> <span class="nowrap">${amount(it)}</span>${howWords(it) ? h`<small>${howWords(it)}</small>` : ''}${it.find || it.light ? h`<small class="first">${it.find ? 'First time' : 'Lighter today'}</small>` : ''}</span></button><button class="swap" data-do="swap" data-i="${i}" aria-label="Swap ${inText(it.id)}">${icon('swap')}<span>Swap</span></button></li>`;

function planView() {
  const w = makePlan();
  const top = title => h`<header class="nav"><button class="round" data-do="back" aria-label="Back">${icon('back')}</button><h1>${title}</h1></header>`;
  if (!w) return h`${top('Today')}`;
  if (!w.ok) return h`${top('Rest today')}<section class="card main"><h2>${w.why === 'sore' ? 'Too little is safe with those scores' : "There isn't enough kit switched on"}</h2><p>${w.why === 'sore' ? 'Take today off, or do some gentle stretching that feels comfortable. Try again tomorrow.' : 'Switch on more of your kit in Settings, and the workout will fit itself to it.'}</p>${w.why === 'sore' ? warnings() : ''}<div class="stack"><button class="btn" data-do="${w.why === 'sore' ? 'back' : 'settings'}">${w.why === 'sore' ? 'OK' : 'Open Settings'}</button></div></section>`;
  const secs = totalSeconds(w);
  return h`${top(`Workout ${w.kind}`)}
    <p class="lead">${w.items.length} exercises, ${w.rounds} rounds, about ${Math.round(secs / 60)} minutes. You'd finish at ${clock(now() + secs * 1000)}.</p>
    <div class="cols plan"><div class="ready">${w.notes.length ? h`<section class="card tint"><h2>Changed for today</h2><ul class="plain">${w.notes.map(n => h`<li>${noteText(n)}</li>`)}</ul></section>` : ''}
    <section class="card"><h2>Get ready</h2><ul class="lay">${layOut(w).map(k => h`<li>${k}</li>`)}</ul><p class="soft">Flat, cushioned shoes. Dry floor. Stay clear of the railing, and put the kettlebell down quietly.</p></section>
    <section class="card"><h2>Warm-up <small>3 minutes</small></h2><ol class="warmups">${w.warm.map(m => h`<li><span class="pick-pic">${thumb({ ...m, load: m.load })}</span>${nameOf(m.id)}</li>`)}</ol></section></div>
    <div class="list"><section class="card"><h2>Exercises <small>${w.rounds} rounds</small></h2>${w.items.some(i => i.find) ? h`<p class="soft">First-time exercises start easy. After each set, your answer sets the right level.</p>` : ''}<ol class="exs">${w.items.map(itemRow)}</ol></section></div>
    <div class="sticky"><button class="btn big" data-do="start">Start workout</button></div></div>`;
}

const planActions = {
  back() { go('today'); }, settings() { go('settings'); },
  guide(el) { const it = app.draft.plan.items[+el.dataset.i]; guideSheet(byId[it.id], app.state.settings, drawingOf(it)); },
  swap(el) {
    const w = app.draft.plan, i = +el.dataset.i;
    swapSheet(app.state, w, i, { onPick: (it, place) => {
      if (place) { keepSwap(app.state, w, place, it.id, now()); save(); }
      app.draft.plan = withItem(w, i, it); keepDraft(); refresh();
      toast(`${nameOf(it.id)} it is${place ? `, from now on in workout ${w.kind}` : ', just for today'}.`);
    } });
  },
  start() {
    const w = app.draft.plan, t = now();
    if (t - w.made > 2 * HOUR) { app.draft = null; keepDraft(); go('today'); return toast('That was a while ago, so please rate the three areas again.'); }
    if (!stillFine(app.state, w, t)) { app.draft.plan = null; refresh(); return toast('Updated, because of the time that has passed. Please check it, then start.'); }
    if (!showQuote(w)) begin(w);
  }
};

export const plan = { title: 'Workout', tab: 'today', view: planView, actions: planActions, mount() { if (!rated(draft())) go('today', { replace: true }); } };

/* ---------- after the workout ---------- */

function summaryView() {
  const r = app.summary;
  if (!r) return h`<h1>Today</h1>`;
  const w = r.workout, sets = w.items.reduce((n, i) => n + i.sets.length, 0), t = now(), p = pressing(app.state, t), next = coach.suggestion(app.state, t), hurt = w.items.filter(i => i.hurt);
  return h`<header class="head"><p class="over">Workout ${w.kind} saved</p><h1>Well done</h1></header>
    <div class="cols"><div><section class="card main"><p class="big">${plural(sets, 'set')} in ${plural(minutesOf(w), 'minute')}</p></section>
    <section class="card"><h2>Next time</h2>${r.changes.length ? h`<ul class="changes">${r.changes.map(c => h`<li class="${c.change}">${icon(c.change === 'up' ? 'up' : 'minus')}<span><b>${nameOf(c.id)}</b> ${changeWords(c)}</span></li>`)}</ul>` : h`<p>Everything stays at the same level. You're building up reps.</p>`}${hurt.length ? h`<p>${listWords(hurt.map(i => nameOf(i.id)))}: you flagged ${hurt.length > 1 ? 'these' : 'this'} as hurting. ${hurt.some(i => app.state.ex[i.id]?.off) ? 'Anything flagged twice is now off until you turn it back on in Exercises.' : 'If it happens again, it is left out until you turn it back on.'}</p>` : ''}</section></div>
    <div><section class="card"><h2>What's next</h2><p>${next.text || `Workout ${next.kind} is next.`}${w.press && p.until ? ` Pressing is fine again from ${dayName(p.until)}${p.why === 'gap' ? ' at ' + clock(p.until) : ''}.` : ''}</p><p class="soft">Next time you open the app, it asks whether anything felt worse the day after.</p></section>
    ${coach.backupDue(app.state, t) ? h`<section class="card tint row"><p><b>Time for a backup.</b></p><button class="btn small" data-do="backup">Back up</button></section>` : ''}
    <div class="stack"><button class="btn big" data-do="ok">Finish</button></div></div></div>`;
}
export const summary = { title: 'Well done', tab: 'today', view: summaryView, actions: { ok() { app.summary = null; go('today', { replace: true }); }, backup: exportBackup }, mount() { if (!app.summary) go('today', { replace: true }); } };
