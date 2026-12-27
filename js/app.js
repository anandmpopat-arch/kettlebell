/* Starts the app, shows the right screen, and handles updates. */
import { app, start, save, onDraw, refresh, go } from './core.js';
import * as coach from './coach.js';
import { h, icon, listen, clearToast } from './ui.js';
import { today, plan, summary } from './today.js';
import { workout } from './workout.js';
import { quoteScreen, loaded } from './quote-screen.js';
import { exercises } from './exercises.js';
import { progress } from './progress.js';
import { settings } from './settings.js';
import { exportBackup } from './backup.js';
import { device } from './device.js';

const SCREENS = { today, plan, quote: quoteScreen, summary, workout, exercises, progress, settings };
const TABS = [['today', 'Today'], ['exercises', 'Exercises'], ['progress', 'Progress'], ['settings', 'Settings']];

/* ---------- showing a screen ---------- */

const main = document.getElementById('screen'), bar = document.getElementById('tabs');
const places = new Map();
let shown = null, stop = () => {}, hash = '';

/* finds the same button again after the screen has been drawn afresh, so keyboard and VoiceOver users keep their place */
const mark = el => el && main.contains(el) ? [...el.attributes].filter(a => a.name.startsWith('data-')).map(a => `[${a.name}="${CSS.escape(a.value)}"]`).join('') : '';

const trouble = { title: 'Problem', view: () => h`<header class="head"><h1>Something went wrong</h1></header><section class="card main"><p>Your history is still on this ${device}. Please close the app fully and open it again.</p><div class="stack"><button class="btn" data-do="again">Try again</button><button class="btn quiet" data-do="backup">Back up my history</button></div></section>`, actions: { again() { location.replace('./'); }, backup: exportBackup } };

function draw({ same } = {}) {
  const [name, ...params] = location.hash.replace(/^#\/?/, '').split('/'), screen = SCREENS[name] || today;
  if (same && shown?.screen === screen) {
    if (screen.bare) return;
    const focus = mark(document.activeElement), y = scrollY;
    fill(screen, params); scrollTo(0, y);
    if (focus) main.querySelector(focus)?.focus({ preventScroll: true });
    return;
  }
  const from = hash;
  if (shown) { places.set(from, scrollY); shown.screen.leave?.(); }
  hash = location.hash; clearToast();
  document.querySelectorAll('dialog.sheet').forEach(d => d.remove());        /* for example after swiping back */
  shown = { screen };
  document.body.classList.toggle('bare', !!screen.bare);
  document.title = screen.title;
  bar.innerHTML = String(h`${TABS.map(([id, text]) => h`<a href="#/${id}" ${screen.tab === id ? h`aria-current="page"` : ''}>${icon(id)}<span>${text}</span></a>`)}`);
  stop(); stop = listen(main, new Proxy({}, { get: (_, k) => shown.screen.actions?.[k] }));
  fill(screen, params);
  /* going back to a list returns to the same place in it */
  scrollTo(0, from.startsWith(hash + '/') ? places.get(hash) || 0 : 0);
  if (from) main.focus({ preventScroll: true });
}

function fill(screen, params) {
  try { main.innerHTML = String(screen.view(params)); screen.mount?.(main, params); }
  catch (e) { console.error(e); shown = { screen: trouble }; document.body.classList.remove('bare'); main.innerHTML = String(trouble.view()); }
}

onDraw(draw);
/* without this an iPhone does not show that a button is being pressed */
addEventListener('touchstart', () => {}, { passive: true });
addEventListener('hashchange', () => draw());

/* ---------- a new day, or coming back after a while ---------- */

function wake() {
  if (coach.backFromBreak(app.state, Date.now())) save();
  if (shown && !shown.screen.bare) refresh();
  lookForUpdate();
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') wake(); });

/* ---------- working offline, and updates ---------- */

let worker = null, looked = 0, switching = false;

const ready = w => { app.update = () => { switching = true; save(); w.postMessage('use-now'); }; if (shown && !shown.screen.bare) refresh(); };
function watch(w) { if (w) w.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) ready(w); }); }

function lookForUpdate() {
  if (!worker || Date.now() - looked < 36e5 || !navigator.onLine) return;
  looked = Date.now(); worker.update().catch(() => {});
}

/* used by the button in Settings */
app.checkUpdate = async () => {
  if (app.update) return 'ready';
  if (!worker || !navigator.onLine) return 'offline';
  try { await worker.update(); } catch { return 'offline'; }
  const w = worker.installing;
  if (w) await new Promise(ok => { w.addEventListener('statechange', () => { if (w.state !== 'installing') ok(); }); setTimeout(ok, 30000); });
  return worker.waiting ? (ready(worker.waiting), 'ready') : 'latest';
};

async function offline() {
  if (!('serviceWorker' in navigator)) return;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (switching) { switching = false; location.reload(); } });
  try {
    worker = await navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' });
    looked = Date.now();
    /* everything is on the phone once a copy is in use */
    navigator.serviceWorker.ready.then(() => { app.offline = true; if (location.hash === '#/settings') refresh(); });
    if (worker.waiting && navigator.serviceWorker.controller) ready(worker.waiting);
    watch(worker.installing); worker.addEventListener('updatefound', () => watch(worker.installing));
  } catch (e) { console.warn('Offline use is not available here', e); }
}

/* ---------- go ---------- */

await Promise.all([start(), loaded]);
if (coach.backFromBreak(app.state, Date.now())) save();
if (app.state.live && !location.hash.startsWith('#/workout')) go('workout', { replace: true }); else draw();
offline();
