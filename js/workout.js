/* The workout screen: big enough to read from two metres away, with timers that follow the real clock. */
import { app, save, saveNow, go, keepDraft } from './core.js';
import { byId } from './library.js';
import { AREAS, dayOf, formFor } from './rules.js';
import { contextFor, swapChoices, keepSwap, warmUp } from './planner.js';
import { finish, markHurt } from './coach.js';
import { loadWords, sideWords } from './training.js';
import * as S from './session.js';
import * as sound from './sound.js';
import { play } from './animate.js';
import { h, icon, sheet, ask, toast, minSec, plural, dayName, listWords } from './ui.js';
import { nameOf, inText, areaName, drawingOf, pictureOpts, bigLoad, howWords, spoken, alternating } from './words.js';
import { guideSheet } from './guide.js';
import { swapSheet, choiceRow } from './swap.js';
import { device, isPad } from './device.js';

/* a workout left for longer than this, or until another day, can be saved but not carried on */
const TOO_OLD = 3 * 36e5;

let root = null, timer = 0, stopDrawing = null, lastLeft = null, savedAt = 0, message = null, open = null, tapped = false;
const live = () => app.state.live;
const keep = () => { savedAt = Date.now(); live().seen = savedAt; save(); };
/* while paused, the workout's own clock stands still */
const clockNow = l => l.paused || Date.now();

/* ---------- which exercise is on screen, and which one was just done ---------- */

const current = l => l.at.type === 'warm' ? l.plan.warm[l.at.i] : l.at.type === 'end' ? null : l.plan.items[l.at.i];
const lastDone = l => l.sets[l.sets.length - 1];
const idle = l => l.at.type === 'change' || l.at.type === 'rest';
/* exercises that change sides on every rep have no side of their own */
const sideNow = l => l.at.type === 'set' ? l.at.side : idle(l) && current(l).sides === 2 && !alternating(current(l).id) ? 'L' : '';
export const tooOld = (l, now) => now - l.seen > TOO_OLD || dayOf(now) !== dayOf(l.seen);

/* ---------- the parts of the screen ---------- */

const dots = l => h`<span class="dots" role="img" aria-label="Exercise ${l.at.i + 1} of ${l.plan.items.length}">${l.plan.items.map((it, i) => h`<i class="${it.skipped ? 'gone' : l.sets.some(s => s.i === i && s.r === l.at.r) ? 'full' : i === l.at.i ? 'now' : ''}"></i>`)}</span>`;

function topHtml(l) {
  const { type, i, r } = l.at, kind = l.plan.kind;
  const where = type === 'warm' ? h`<b>Warm-up</b><span class="small">${i + 1} of ${l.plan.warm.length}</span>` : type === 'end' ? h`<b>Workout ${kind}</b>` : h`<b>Round ${r + 1} of ${l.plan.rounds}</b>${dots(l)}`;
  return h`${type === 'end' ? h`<span class="round blank"></span>` : h`<button class="round" data-do="more" aria-label="More choices"><span aria-hidden="true">•••</span></button>`}<div class="wk-where">${where}</div>${type === 'end' ? h`<span class="round blank"></span>` : h`<button class="round" data-do="pause" aria-label="Pause">${icon('pause')}</button>`}`;
}

/* "How many more could you have done?" stays until it is answered or the next set is finished */
function askHtml(l) {
  const s = l.sets[l.ask];
  if (!s) return message ? h`<p class="wk-said" role="status">${message}</p>` : '';
  const x = byId[s.id], step = x.hold ? 5 : 1;
  return h`<section class="wk-ask" aria-label="About your last set"><p><b>${nameOf(s.id)}</b>: ${x.hold ? 'how much longer could you have held it?' : 'how many more could you have done?'}</p>
    <div class="wk-answers">${[[0, '0'], [1, x.hold ? '1–10 s' : '1–3'], [4, x.hold ? '10+ s' : '4+']].map(([v, t]) => h`<button data-do="answer" data-v="${v}">${t}</button>`)}</div>
    <div class="wk-did"><span>You did</span><button class="round" data-do="fewer" data-by="${-step}" aria-label="Fewer">${icon('minus')}</button><b>${s.reps}${x.hold ? ' s' : ''}</b><button class="round" data-do="fewer" data-by="${step}" aria-label="More">${icon('plus')}</button><button class="link" data-do="undone">Didn't do it</button></div></section>`;
}

function facts(l, it, side) {
  const hands = S.handsFor(l, it, l.at.r), big = bigLoad(it.load, hands), words = sideWords(byId[it.id], side), both = byId[it.id].sides === 2 && !side;
  const load = big.text ? h`<b class="words">${big.text}</b>` : h`<b class="${big.big.length > 7 ? 'longest' : big.big.length > 3 ? 'long' : ''}">${big.big}${big.unit ? h`<em>${big.unit}</em>` : ''}</b><small>${big.small}</small>`;
  return h`<div class="wk-facts"><div class="fact load ${big.bell ? 'bell' : ''}">${load}</div>
    <div class="fact reps">${it.hold && l.at.type === 'set' ? h`<b data-clock></b><small>hold</small>` : h`<b>${it.reps}</b><small>${it.hold ? 'seconds' : both ? 'each side' : 'reps'}</small>`}</div></div>
    ${words ? h`<p class="wk-side">${words}${idle(l) ? ' first' : ''}</p>` : ''}`;
}

const notes = (l, it) => {
  const hands = S.handsFor(l, it, l.at.r), out = [howWords(it)];
  if (idle(l) && hands && l.at.r > 0) out.push('Swap hands from last round');
  if (idle(l) && it.find && l.at.r === 0) out.push('First time: this should feel light');
  if (it.light && !it.find) out.push('Lighter today');
  return out.filter(Boolean);
};

/* long names get slightly smaller letters, so they never need a third line */
/* on an iPad a word with a hyphen stays on one line (css/pad.css) */
const whole = name => isPad ? name.split(/(\S+-\S+)/).map((words, i) => i % 2 ? h`<span>${words}</span>` : words) : name;
const heading = id => h`<h1 class="${nameOf(id).length > 26 ? 'long' : ''}">${whole(nameOf(id))}</h1>`;

function mainHtml(l) {
  const { type } = l.at, it = current(l);
  if (type === 'end') return h`<div class="wk-end"><h1>Workout done</h1><p>${plural(l.sets.length, 'set')} finished. Put your kettlebells down quietly, and well done.</p></div>`;
  if (type === 'warm') return h`${heading(it.id)}<div class="wk-draw"><svg data-main></svg></div><p class="wk-clock" data-clock role="timer"></p><p class="wk-note">${it.load ? loadWords(it.load) + '. ' : ''}${it.note}</p>`;
  const bar = type === 'rest' ? h`<div class="wk-bar rest"><b data-clock role="timer"></b><span>Rest. Next is round ${l.at.r + 1} of ${l.plan.rounds}</span></div>` : type === 'change' ? h`<div class="wk-bar"><b data-clock role="timer"></b><span>Get ready for</span></div>` : '';
  const lines = notes(l, it);
  return h`${bar}${heading(it.id)}<div class="wk-draw"><svg data-main></svg></div>${facts(l, it, sideNow(l))}${lines.length ? h`<p class="wk-note">${lines.join('. ')}</p>` : ''}`;
}

function nextHtml(l) {
  if (l.at.type === 'end' || idle(l)) return '';
  const it = current(l), n = S.upNext(l);
  if (l.at.type === 'set' && l.at.side === 'L') return h`<p class="wk-next">Then: <b>${sideWords(byId[it.id], 'R').toLowerCase()}</b></p>`;
  if (!n) return h`<p class="wk-next">This is the last set</p>`;
  if (n.warm) return h`<p class="wk-next">Next: <b>${nameOf(n.warm.id)}</b></p>`;
  return h`<p class="wk-next">Next: <b>${n.rest ? 'rest' : nameOf(n.item.id)}</b>${n.rest || !n.item.load ? '' : h`, ${loadWords(n.item.load)}`}</p>`;
}

function footHtml(l) {
  const { type } = l.at;
  if (type === 'end') return h`<button class="done" data-do="finish">Save workout</button>`;
  const big = type === 'set' ? h`<button class="done" data-do="done">${current(l).hold ? 'Stop early' : 'Done'}</button>`
    : h`<div class="wk-pair"><button class="done go" data-do="skip">${type === 'warm' ? 'Skip' : 'Start now'}</button>${type === 'rest' ? h`<button class="done more" data-do="longer">+30 s</button>` : ''}</div>`;
  return h`${nextHtml(l)}${big}<div class="wk-row"><button class="hurts" data-do="hurts">${icon('alert')} This hurts</button><button data-do="how">${icon('book')} How to</button></div>`;
}

/* only the parts that have changed are drawn again, so the moving picture does not jump */
function patch(part, content) {
  const el = root.querySelector(`[data-part="${part}"]`), text = String(content);
  if (el.dataset.was === undefined || el.was !== text) { el.innerHTML = text; el.was = text; el.dataset.was = ''; return true; }
  return false;
}

function draw() {
  const l = live();
  if (!root || !l) return;
  root.firstElementChild.dataset.phase = l.at.type;
  root.firstElementChild.classList.toggle('asking', l.ask >= 0 && idle(l) || l.at.type === 'end');
  root.firstElementChild.classList.toggle('late', l.ask >= 0 && l.at.type === 'set');
  patch('top', topHtml(l)); patch('ask', askHtml(l)); patch('foot', footHtml(l));
  if (patch('main', mainHtml(l))) {
    stopDrawing?.(); stopDrawing = null;
    const svg = root.querySelector('svg[data-main]'), it = current(l);
    if (svg && it) {
      const id = l.at.type === 'warm' ? it.drawing : drawingOf(it), hands = l.at.type === 'warm' ? null : S.handsFor(l, it, l.at.r);
      stopDrawing = play(svg, id, pictureOpts({ ...it, drawing: id }, { hands, side: sideNow(l) }));
    }
  }
  clockText();
}

function clockText() {
  const l = live(), left = S.secondsLeft(l, Date.now()), text = left >= 60 ? minSec(left) : String(left);
  for (const el of root.querySelectorAll('[data-clock]')) if (el.textContent !== text) el.textContent = text;
}

/* ---------- sounds and spoken cues when the step changes ---------- */

function flash() { if (app.state.settings.sound !== 'quiet') return; const el = document.createElement('div'); el.className = 'flash'; document.body.append(el); setTimeout(() => el.remove(), 700); }

function announce(tapped) {
  const l = live(), it = current(l), { type } = l.at, side = it && sideWords(byId[it.id], sideNow(l));
  if (type === 'set') { if (!tapped) { sound.start(); flash(); } sound.say(it.hold ? `Go. Hold for ${it.reps} seconds.` : `Go. ${it.reps} reps${side ? ', ' + side : ''}.`); }
  else if (type === 'end') { sound.finished(); flash(); sound.say('That was the last set. Well done.'); }
  else {
    if (!tapped) { sound.change(); flash(); }
    if (type === 'warm') sound.say(nameOf(it.id));
    else sound.say(`${type === 'rest' ? 'Rest for two minutes. ' : ''}Next: ${spoken(it, side)}`);
  }
}

/* ---------- the clock ---------- */

function beat() {
  const l = live(), now = Date.now();
  if (!l || !root || l.paused) return;
  if (tooOld(l, now)) S.pause(l, l.seen);
  if (S.comeBack(l, now)) { saveNow(); return showPaused(); }
  const left = S.secondsLeft(l, now);
  if (l.until && left !== lastLeft && left >= 1 && left <= 3) sound.tick();
  lastLeft = left;
  l.seen = now;
  if (S.tick(l, now)) { message = null; keep(); announce(false); draw(); }
  else { if (now - savedAt > 15000) keep(); clockText(); }
}

/* ---------- pausing and coming back ---------- */

function showPaused() {
  if (open) return;
  const l = live(), now = Date.now(), old = tooOld(l, now), it = current(l), where = l.at.type === 'warm' ? 'the warm-up' : l.at.type === 'end' ? 'the end' : `round ${l.at.r + 1}, ${inText(it.id)}`;
  const count = l.sets.length;
  open = sheet({
    title: old ? 'Unfinished workout' : 'Paused', locked: true, onClose: () => { open = null; },
    body: old
      ? h`<p>You left workout ${l.plan.kind} on ${dayName(l.seen)}, at ${where}. It's too long ago to carry on safely, because your scores and rest times have moved on.</p><div class="stack">${count ? h`<button class="btn" data-do="store">Save the ${plural(count, 'set')} I did</button>` : ''}<button class="btn ${count ? 'plain' : ''}" data-do="drop">Delete it</button></div>`
      : h`<p>You're at ${where}. The clock is stopped.</p><div class="stack"><button class="btn big" data-do="resume">Resume</button><button class="btn plain" data-do="end">End workout</button></div>`,
    actions: {
      resume: (_, close) => { close(); sound.ready(app.state.settings); sound.stayAwake(true); S.resume(live(), Date.now()); keep(); draw(); },
      end: (_, close) => { close(); endEarly(); },
      store: (_, close) => { close(); complete(live().seen); },
      drop: (_, close) => { close(); throwAway(); }
    }
  });
}

function throwAway() { app.state.live = null; saveNow(); sound.stayAwake(false); sound.done(); go('today', { replace: true }); }

function endEarly() {
  const l = live(), n = l.sets.length;
  if (!l.paused) S.pause(l, Date.now());
  keep();
  open = sheet({
    title: 'End this workout?', locked: true, onClose: () => { open = null; },
    body: h`<p>${n ? `You've done ${plural(n, 'set')} of ${l.plan.items.filter(i => !i.skipped).length * l.plan.rounds}.` : "You haven't finished a set yet, so there is nothing to save."}</p>
      <div class="stack">${n ? h`<button class="btn" data-do="store">Save what I did</button>` : ''}<button class="btn ${n ? 'quiet' : ''}" data-do="stay">Keep going</button><button class="btn plain danger-text" data-do="drop">${n ? 'Delete it' : 'End without saving'}</button></div>`,
    actions: {
      store: (_, close) => { close(); complete(Date.now()); },
      stay: (_, close) => { close(); sound.ready(app.state.settings); S.resume(live(), Date.now()); keep(); draw(); },
      drop: async (_, close) => { if (n && !await ask({ title: 'Delete these sets?', text: `The ${plural(n, 'set')} you did today won't count.`, yes: 'Delete', danger: true })) return; close(); throwAway(); }
    }
  });
}

/* save the workout and show what changes next time */
function complete(end) {
  const l = live(), result = finish(app.state, l, end);
  app.state.live = null; app.summary = result; saveNow();
  sound.stayAwake(false); setTimeout(sound.done, 1500);
  go(result ? 'summary' : 'today', { replace: true });
}

/* ---------- "This hurts" ---------- */

export const STOP_TEXT = 'Stop and see a professional if you have numbness, tingling, swelling, a joint giving way, or pain that keeps getting worse.';
export const EMERGENCY_TEXT = 'Chest pain, fainting or severe breathlessness: stop and get emergency help now.';
export const warnings = () => h`<div class="warn"><p><b>${EMERGENCY_TEXT}</b></p><p>${STOP_TEXT}</p></div>`;

function hurts() {
  const l = live(), { type } = l.at, s = lastDone(l);
  /* during a changeover or a rest, it is the exercise that has just been done */
  const id = type === 'warm' || type === 'set' || !s ? current(l).id : s.id, index = type === 'warm' ? -1 : type === 'set' || !s ? l.at.i : s.i;
  if (!l.paused) S.pause(l, Date.now());
  keep(); sound.hush();
  open = sheet({
    title: 'Stop there', onClose: v => { open = null; if (v !== 'busy' && root && live()) { S.resume(live(), Date.now()); keep(); draw(); } },
    body: h`<p>Put the weight down gently. Where does the ${inText(id)} hurt?</p><div class="where">${AREAS.map(a => h`<button class="btn quiet" data-do="where" data-a="${a}">${areaName(a, app.state.settings)}</button>`)}<button class="btn quiet" data-do="where" data-a="other">Somewhere else</button></div>
      ${warnings()}<div class="stack"><button class="btn plain" data-do="close">I tapped this by mistake</button></div>`,
    actions: { where: (el, close) => { close('busy'); afterHurt(id, index, el.dataset.a); } }
  });
}

/*
  Leave the sore area, and the exercise that hurt, out of everything still to come.
  Returns a list of what was changed: [the old exercise, the new one or nothing].
*/
function easeOff(l, id, area, except) {
  const changed = [], ctx = contextFor(app.state, { kind: l.plan.kind, scores: l.plan.scores, now: l.plan.made }), warm = l.at.type === 'warm';
  Object.assign(ctx.scores, l.plan.live);
  const bad = it => it.id === id || (area !== 'other' && formFor(byId[it.id], ctx).areas[area] > 0);
  /* the band moves can be done kneeling or sitting instead of standing */
  const settle = it => { const f = formFor(byId[it.id], ctx); it.drawing = f.drawing; it.position = f.position; };
  l.plan.items.forEach((it, i) => {
    const toCome = warm || l.at.r + 1 < l.plan.rounds || i >= l.at.i;
    if (l.at.type === 'end' || i === except || it.skipped || !toCome) return;
    if (!bad(it)) return settle(it);
    const to = swapChoices(app.state, l.plan, i, { ignoreTime: true, avoid: area === 'other' ? null : area })[0];
    if (to) { S.replace(l, i, to, clockNow(l)); changed.push([nameOf(it.id), inText(to.id)]); }
    else { S.skipItem(l, i, clockNow(l)); changed.push([nameOf(it.id), '']); }
  });
  if (warm) {
    const done = l.plan.warm.slice(0, l.at.i + 1), later = l.plan.warm.slice(l.at.i + 1), other = warmUp(ctx).filter(m => ![...done, ...later].some(k => k.id === m.id));
    l.plan.warm = [...done, ...later.map(m => bad(m) ? other.shift() : m).filter(Boolean)];
    l.plan.warm.slice(l.at.i + 1).forEach(m => { settle(m); m.seconds = later[0].seconds; });
  }
  return changed;
}

function afterHurt(id, index, area) {
  const l = live(), removed = markHurt(app.state, id);
  l.hurt.push({ id, area }); l.ask = -1; message = null;
  if (area !== 'other') l.plan.live = { ...l.plan.live, [area]: 10 };
  l.plan.pressed = l.sets.some(s => byId[s.id].press);
  const changed = easeOff(l, id, area, index);
  const swaps = index < 0 ? [] : swapChoices(app.state, l.plan, index, { ignoreTime: true, avoid: area === 'other' ? null : area }).slice(0, 4);
  keep();
  const leave = () => {
    if (index >= 0) S.skipItem(l, index, clockNow(l));
  };
  const back = () => {
    sound.ready(app.state.settings); S.resume(l, Date.now());
    if (index < 0) l.until = Date.now();                         /* in the warm-up, go straight to the next move */
    keep(); draw(); beat();
  };
  open = sheet({
    title: swaps.length ? 'Swap it for something else' : 'Leave it out today', locked: true, onClose: () => { open = null; },
    body: h`${removed ? h`<p class="tag">You've flagged this one twice, so it stays out until you turn it back on in Exercises.</p>` : ''}
      ${area === 'other' ? '' : h`<p><b>${areaName(area, app.state.settings)}: left out for the rest of today.</b></p>`}
      ${changed.length ? h`<p>Also changed for today:</p><ul class="swaps">${changed.map(([was, now]) => h`<li>${was} ${now ? h`becomes <b>${now}</b>` : h`is <b>left out</b>`}</li>`)}</ul>` : ''}
      ${swaps.length ? h`<div class="picks">${swaps.map((o, n) => choiceRow(o, n))}</div>` : ''}${warnings()}
      <div class="stack"><button class="btn ${swaps.length ? 'quiet' : ''}" data-do="leave">Carry on without it</button><button class="btn plain" data-do="stop">End workout</button></div>`,
    actions: {
      pick: (el, close) => { close(); S.replace(l, index, swaps[+el.dataset.n], clockNow(l)); back(); },
      leave: (_, close) => { close(); leave(); back(); },
      stop: (_, close) => { close(); leave(); endEarly(); }
    }
  });
}

/* ---------- the other choices ---------- */

function more() {
  const l = live(), { type } = l.at, it = current(l), inSet = type === 'set' || idle(l), set = app.state.settings;
  open = sheet({
    title: 'More', onClose: () => { open = null; },
    body: h`<div class="stack">${inSet ? h`<button class="btn quiet" data-do="swap">${icon('swap')} Swap ${inText(it.id)}</button><button class="btn quiet" data-do="leave">Leave this exercise out</button>` : ''}
      <fieldset class="seg"><legend>Sound</legend>${[['beeps', 'Beeps'], ['voice', 'Voice'], ['quiet', 'Quiet']].map(([v, t]) => h`<button data-do="sound" data-v="${v}" aria-pressed="${set.sound === v ? 'true' : 'false'}">${t}</button>`)}</fieldset>
      <button class="btn plain danger-text" data-do="end">End workout</button></div>`,
    actions: {
      swap: (_, close) => { close(); const i = l.at.i; l.plan.pressed = l.sets.some(s => byId[s.id].press); swapSheet(app.state, l.plan, i, { live: true, onPick: (o, place) => { if (place) keepSwap(app.state, l.plan, place, o.id, Date.now()); S.replace(l, i, o, Date.now()); message = null; keep(); announce(true); draw(); } }); },
      leave: (_, close) => { close(); S.skipItem(l, l.at.i, Date.now()); keep(); announce(true); draw(); },
      sound: (el, close) => { set.sound = el.dataset.v; sound.ready(set); sound.setMode(set); save(); close(); toast({ beeps: 'Beeps on', voice: 'Beeps and spoken cues on', quiet: 'Quiet: the screen flashes instead' }[set.sound]); },
      end: (_, close) => { close(); endEarly(); }
    }
  });
}

/* ---------- taps ---------- */

const words = (c, s) => {
  if (!c) return '';
  const x = byId[s.id], load = loadWords(c.load), n = `${c.reps} ${x.hold ? 'seconds' : 'reps'}`;
  return { heavier: `Next round: ${load}, ${n}`, lighter: `Next round lighter: ${load}, ${n}`, more: `Next round: ${n}`, fewer: `Next round: ${n}` }[c.why] || 'Good. Same again next round';
};

const actions = {
  done() { const l = live(); if (l.at.type !== 'set') return; sound.ready(app.state.settings); const side = l.at.side; S.done(l, Date.now()); message = null; keep(); if (l.at.type === 'set' && side === 'L') sound.say(`Switch sides. ${sideWords(byId[current(l).id], 'R')}.`); else announce(true); draw(); },
  skip() { const l = live(); sound.ready(app.state.settings); S.skipAhead(l, Date.now()); message = null; keep(); announce(true); draw(); },
  longer() { S.addTime(live(), 30); keep(); clockText(); },
  answer(el) {
    const l = live(), s = l.sets[l.ask], c = S.answer(l, app.state, +el.dataset.v);
    message = s.r + 1 < l.plan.rounds ? words(c, s) : 'Thank you. That sets your next workout'; S.closeAsk(l); keep(); draw();
  },
  fewer(el) { const l = live(), s = l.sets[l.ask]; s.reps = Math.max(byId[s.id].hold ? 5 : 1, Math.min(99, s.reps + +el.dataset.by)); keep(); draw(); },
  undone() { S.dropSet(live()); message = 'Not counted'; keep(); draw(); },
  pause() { S.pause(live(), Date.now()); keep(); sound.hush(); showPaused(); },
  how() { const l = live(), it = current(l); guideSheet(byId[it.id], app.state.settings, l.at.type === 'warm' ? it.drawing : drawingOf(it)); },
  hurts, more,
  finish() { complete(Date.now()); }
};

/* ---------- showing and leaving the screen ---------- */

const seen = () => {
  const l = live();
  if (!l || !root) return;
  /* once paused, the time it was paused counts, however long the app stays open */
  if (document.visibilityState === 'hidden') { if (!l.paused) l.seen = Date.now(); saveNow(); return; }
  if (tooOld(l, Date.now())) { S.pause(l, l.seen); open?.close('busy'); saveNow(); return showPaused(); }
  if (S.comeBack(l, Date.now())) { saveNow(); showPaused(); } else beat();
};

export const workout = {
  title: 'Workout', bare: true, actions,
  view: () => h`<div class="wk"><header class="wk-top" data-part="top"></header><div data-part="ask"></div><main class="wk-main" data-part="main"></main><footer class="wk-foot" data-part="foot"></footer></div>`,
  mount(el) {
    if (!live()) return go('today', { replace: true });
    root = el; message = null; lastLeft = null; savedAt = 0;
    const l = live(), now = Date.now();
    /* after the app was closed it waits for a tap, which is also what lets the phone play sound again */
    if (!tapped || tooOld(l, now)) S.pause(l, Math.min(l.seen, now));
    draw();
    if (l.paused) { saveNow(); showPaused(); } else { sound.stayAwake(true); beat(); }
    tapped = false;
    timer = setInterval(beat, 200);
    document.addEventListener('visibilitychange', seen); window.addEventListener('pagehide', seen);
    if (!sound.canStayAwake()) toast(`This ${device} can't keep the screen on by itself. In the ${device}'s Settings, set Auto-Lock to 5 minutes while you train.`, { seconds: 9 });
  },
  leave() {
    const l = live(), was = open;
    clearInterval(timer); stopDrawing?.(); stopDrawing = null; root = null; open = null; was?.close('busy');
    document.removeEventListener('visibilitychange', seen); window.removeEventListener('pagehide', seen);
    if (l) { if (!l.paused) { l.seen = Date.now(); S.pause(l, l.seen); } saveNow(); }
    sound.stayAwake(false); sound.hush();
  }
};

/* called by the Resume button on the Today screen, inside the tap */
export function carryOn() {
  const l = live(), now = Date.now();
  if (!tooOld(l, now)) { sound.ready(app.state.settings); S.resume(l, now); l.seen = now; tapped = true; }
  go('workout');
}

/* called by the Start button, inside the tap, so that sound is allowed; or after the quote that the button showed first */
export function begin(plan, { replace = false } = {}) {
  sound.ready(app.state.settings);
  app.state.live = S.begin(plan, Date.now());
  app.draft = null; app.summary = null; tapped = true; keepDraft(); saveNow();
  sound.say(`Warm-up. ${nameOf(plan.warm[0].id)}.`);
  go('workout', { replace });
}
