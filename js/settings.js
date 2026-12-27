/* The Settings tab: kit, sounds, a few personal choices, backups and the app version. */
import { app, save, go, refresh, keepDraft } from './core.js';
import { LIBRARY, byId } from './library.js';
import { setOff } from './coach.js';
import { h, icon, sheet, ask, toast, toggle, lone, fullDate } from './ui.js';
import * as sound from './sound.js';
import { exportBackup, importBackup } from './backup.js';
import { VERSION } from './version.js';
import { science, safety } from './pages.js';
import { QUOTES, removed, bringBack } from './quote-screen.js';
import { isPad, device, silence } from './device.js';

const DAYS = [[1, 'Mon'], [2, 'Tue'], [3, 'Wed'], [4, 'Thu'], [5, 'Fri'], [6, 'Sat'], [0, 'Sun']];
/* anything about the kit changes today's suggestion straight away */
const done = () => { if (app.draft) { app.draft.plan = null; keepDraft(); } save(); refresh(); };
const link = (path, text) => h`<a class="row-link" href="#/settings/${path}"><b>${text}</b>${icon('next')}</a>`;
const pressed = (group, name, list, value) => h`<fieldset class="seg"><legend>${group}</legend>${list.map(([v, text]) => h`<button data-do="${name}" data-v="${v}" aria-pressed="${v === value ? 'true' : 'false'}">${text}</button>`)}</fieldset>`;

function view([page]) {
  if (page === 'science') return science();
  if (page === 'safety') return safety();
  const { kit: k, settings: s, ex, backup } = app.state, off = LIBRARY.filter(x => ex[x.id]?.off);
  const heavy = (part, name) => h`<div class="kit-row"><span><b>${name}</b><small>${k[part].kg} kg each</small></span><button class="link" data-do="weigh" data-k="${part}" aria-label="Change the weight of the ${name.toLowerCase()}">Edit</button>${lone(name, k[part].on, `data-change="part" data-k="${part}"`)}</div>`;
  return h`<header class="head"><h1>Settings</h1></header>
    <div class="cols settings"><div><section class="card"><h2>Kettlebells</h2><p class="soft">Only the ones switched on are used.</p>
      ${k.bells.map((b, i) => h`<div class="kit-row"><span><b>${b.kg} kg</b></span><button class="link" data-do="edit" data-i="${i}" aria-label="Edit the ${b.kg} kg kettlebell">Edit</button>${lone(`${b.kg} kg kettlebell`, b.on, `data-change="bell" data-i="${i}"`)}</div>`)}
      <button class="btn quiet" data-do="add">${icon('plus')} Add a kettlebell</button></section>
    <section class="card"><h2>Other kit</h2>${heavy('ankle', 'Ankle weights')}${heavy('dumbbell', 'Light dumbbells')}
      ${[['miniLight', 'Lighter mini band'], ['miniStrong', 'Stronger mini band'], ['long', 'Long band'], ['mat', 'Mat'], ['towel', 'Towel to roll up'], ['wall', 'Solid wall to lean on']].map(([key, name]) => toggle(name, k[key], `data-change="kit" data-k="${key}"`))}
      ${toggle('Solid band anchor', k.anchor, 'data-change="anchor"', 'Adds the long-band face pull. Never use the railing.')}</section></div>
    <div><section class="card"><h2>Sound</h2>${pressed('During a workout', 'sound', [['beeps', 'Beeps'], ['voice', 'Voice too'], ['quiet', 'Quiet']], s.sound)}
      <p class="soft">${{ beeps: 'Beeps for the last three seconds and the start of each set.', voice: 'Beeps, plus a voice that says what comes next.', quiet: 'No sound. The screen flashes instead.' }[s.sound]}</p>
      ${s.sound === 'quiet' ? '' : h`${toggle(`Ignore ${silence}`, s.overSilent, 'data-change="silent"', s.overSilent ? 'This may pause your music.' : `Music keeps playing, but ${silence} also silences the beeps.`)}<button class="btn quiet" data-do="test">Play a test</button>`}</section>
    ${quoteCard()}
    <section class="card"><h2>About you</h2>${pressed('Shoulder that needs extra care', 'side', [['left', 'Left'], ['right', 'Right'], ['', 'Neither']], s.side)}
      <fieldset class="chips days"><legend>Usual HIIT days (optional)</legend>${DAYS.map(([d, name]) => h`<button data-do="day" data-d="${d}" aria-pressed="${s.hiitDays.includes(d) ? 'true' : 'false'}">${name}</button>`)}</fieldset>
      ${s.hiitDays.length ? toggle('HIIT usually includes pressing', s.hiitPress, 'data-change="hiitPress"', 'If on, pressing is left out for the 48 hours before those days.') : h`<p class="soft">Pick your days to keep pressing 48 hours clear of them. You still log each HIIT session on Today.</p>`}</section>
    ${off.length ? h`<section class="card"><h2>Turned off</h2>${off.map(x => h`<div class="kit-row"><a href="#/exercises/${x.id}"><b>${x.name}</b></a><button class="link" data-do="on" data-id="${x.id}">Turn on</button></div>`)}</section>` : ''}
    <section class="card"><h2>Backup</h2><p>${backup.last ? `Last backup: ${fullDate(backup.last)}.` : 'No backup yet.'} Your history is only on this ${device}${isPad ? ', separate from your phone' : ''}, and deleting the app icon can delete it.</p>
      <div class="stack"><button class="btn" data-do="backup">${icon('save')} Back up now</button><label class="btn quiet file">Bring back a backup<input type="file" accept=".json,application/json,text/plain" data-change="restore"></label></div></section>
    <section class="card links">${link('science', 'Why this works')}${link('safety', 'Safety rules')}</section>
    <section class="card"><h2>App</h2><p>Version ${VERSION}. ${app.offline ? 'Ready to use without the internet.' : 'Not ready to use without the internet yet.'}</p><div class="stack"><button class="btn quiet" data-do="check">Check for an update</button></div><p class="soft">Updating never touches your history.</p></section></div></div>`;
}

function quoteCard() {
  const gone = removed(app.state), row = q => h`<div class="kit-row quote-row"><span><b>${q.quote}</b><small>${q.name}</small></span><button class="link" data-do="unhide" data-q="${QUOTES.indexOf(q)}" aria-label="Bring back: ${q.quote}">Bring back</button></div>`;
  return h`<section class="card"><h2>Quotes</h2>${toggle('Quote before each workout', app.state.quotes.on, 'data-change="quotes"')}
      ${gone.length ? h`<h3>Removed</h3>${gone.map(row)}${gone.length > 1 ? h`<button class="btn quiet" data-do="unhide">Bring back all ${gone.length}</button>` : ''}` : ''}
      ${gone.length === QUOTES.length ? h`<p class="soft">${gone.length ? "You've removed every quote, so none will show." : 'The list of quotes is empty or has a mistake in it, so none will show.'}</p>` : ''}</section>`;
}

/* ---------- entering a weight ---------- */

function weightSheet({ title, kg, step, remove, onSave }) {
  let v = kg;
  const s = sheet({
    title, body: h`<div class="stepper"><button class="round big" data-do="less" aria-label="Less">${icon('minus')}</button><label><input type="number" inputmode="decimal" min="0.25" max="80" step="0.25" value="${kg}" data-input="type" aria-label="Weight in kilograms"> kg</label><button class="round big" data-do="extra" aria-label="More">${icon('plus')}</button></div>
      <div class="stack"><button class="btn" data-do="save">Save</button>${remove ? h`<button class="btn plain danger-text" data-do="remove">Remove this kettlebell</button>` : ''}</div>`,
    actions: {
      less: () => set(v - step), extra: () => set(v + step), type: el => { v = parseFloat(el.value.replace(',', '.')); },
      save: (_, close) => { if (!(v >= 0.25 && v <= 80)) return toast('Please enter a weight between 0.25 and 80 kg.'); close(); onSave(+v.toFixed(2)); },
      remove: (_, close) => { close(); remove(); }
    }
  });
  const input = s.el.querySelector('input'), set = n => { v = Math.min(80, Math.max(step, +(Number.isFinite(n) ? n : kg).toFixed(2))); input.value = v; };
}

const sortBells = () => app.state.kit.bells.sort((a, b) => a.kg - b.kg);

const actions = {
  /* switches */
  bell(el) { app.state.kit.bells[+el.dataset.i].on = el.checked; done(); },
  part(el) { app.state.kit[el.dataset.k].on = el.checked; done(); },
  kit(el) { app.state.kit[el.dataset.k] = el.checked; done(); },
  silent(el) { app.state.settings.overSilent = el.checked; done(); },
  hiitPress(el) { app.state.settings.hiitPress = el.checked; done(); },
  quotes(el) { app.state.quotes.on = el.checked; save(); refresh(); },
  /* one removed quote, or all of them */
  unhide(el) { if (el.dataset.q) bringBack(app.state, QUOTES[+el.dataset.q].quote); else app.state.quotes.off = []; save(); refresh(); },
  async anchor(el) {
    if (!el.checked) { app.state.kit.anchor = false; return done(); }
    el.checked = false;
    const yes = await ask({ title: 'Is your anchor really solid?', text: ['It must not be able to move or give way when you pull hard, for example a door anchor in a closed, locked door, or a hook fixed into a wall.', 'Never use the balcony railing.'], yes: "Yes, it's solid, and it isn't the railing", no: 'Not yet' });
    app.state.kit.anchor = yes; done();
  },
  /* weights */
  add() { weightSheet({ title: 'Add a kettlebell', kg: 16, step: 1, onSave: kg => { app.state.kit.bells.push({ kg, on: true }); sortBells(); done(); toast(`${kg} kg kettlebell added.`); } }); },
  edit(el) {
    const b = app.state.kit.bells[+el.dataset.i];
    weightSheet({ title: `${b.kg} kg kettlebell`, kg: b.kg, step: 1, onSave: kg => { b.kg = kg; sortBells(); done(); },
      remove: () => { app.state.kit.bells = app.state.kit.bells.filter(k => k !== b); done(); toast(`${b.kg} kg kettlebell removed.`, { undo: () => { app.state.kit.bells.push(b); sortBells(); done(); } }); } });
  },
  weigh(el) { const p = app.state.kit[el.dataset.k]; weightSheet({ title: el.dataset.k === 'ankle' ? 'Ankle weights, each' : 'Light dumbbells, each', kg: p.kg, step: 0.5, onSave: kg => { p.kg = kg; p.on = true; done(); } }); },
  /* choices */
  sound(el) { app.state.settings.sound = el.dataset.v; sound.setMode(app.state.settings); done(); },
  test() { sound.ready(app.state.settings); sound.tick(); setTimeout(sound.tick, 500); setTimeout(sound.start, 1000); setTimeout(() => sound.say('Next: goblet squat. 8 kg. 10 reps.'), 1700); setTimeout(() => { if (!app.state.live) sound.done(); }, 7000); },
  side(el) { app.state.settings.side = el.dataset.v; done(); },
  day(el) { const d = +el.dataset.d, s = app.state.settings; s.hiitDays = s.hiitDays.includes(d) ? s.hiitDays.filter(k => k !== d) : [...s.hiitDays, d].sort(); done(); },
  on(el) { setOff(app.state, el.dataset.id, false); done(); toast(`${byId[el.dataset.id].name} is back on.`); },
  /* backup and version */
  backup: exportBackup,
  restore(el) { const f = el.files[0]; el.value = ''; if (f) importBackup(f); },
  async check() { const r = await app.checkUpdate?.(); if (r === 'ready') app.update(); else toast(r === 'offline' ? "Can't check without the internet." : 'You have the latest version.'); },
  back() { go('settings'); }
};

export const settings = { title: 'Settings', tab: 'settings', view, actions };
