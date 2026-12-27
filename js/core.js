/* What every screen shares: the saved state, saving it, and moving between screens. */
import { load, save as write, mirror, fromMirror, freshState } from './store.js';

export const app = {
  state: null,        /* everything that is saved */
  from: '',           /* which copy it was read from */
  locked: false,      /* saved by a newer version: look, but do not write */
  full: false,        /* the phone refused to save */
  draft: null,        /* today's choices and workout, before it starts */
  summary: null,      /* what changed in the workout that has just finished */
  offline: false,     /* a full copy is on the phone */
  update: null        /* a new version that is ready to switch to */
};

/* a phone can be set to keep nothing at all; then the app still opens, and says that it cannot save */
const box = (() => { try { return localStorage; } catch { return null; } })();
/* the question to the phone's database, if there was one */
let asked = Promise.resolve();

export async function start() {
  let found = load(box);
  /* only if both normal copies are gone is the database copy used. It may not hold up the app: after two seconds the app opens without it. */
  if (found.from === 'none') {
    let late = false; asked = fromMirror();
    found = await Promise.race([asked, new Promise(ok => setTimeout(ok, 2000)).then(() => { late = true; })]) || found;
    if (late) asked.then(foundLater);
  }
  Object.assign(app, found);
  app.draft = readDraft();
  keepSafe();
}

/* the database copy came after the app had opened: use it, unless a workout has been saved meanwhile */
function foundLater(found) {
  if (!found || app.state.log.length) return;
  const { live } = app.state;
  Object.assign(app, found); if (live) app.state.live = live;
  save(); refresh();
}

/* ask the phone not to clear the history to make room */
async function keepSafe() {
  try { if (app.state.log.length && !(await navigator.storage.persisted())) await navigator.storage.persist(); } catch { /* not every phone can */ }
}

/* the database copy is never written over before it has been read */
const copy = () => asked.then(() => mirror(app.state));

let timer = 0;
export function save() {
  if (app.locked) return false;
  app.full = !write(app.state, box);
  clearTimeout(timer); timer = setTimeout(copy, 800);
  return !app.full;
}
/* the same, without waiting: used when the app is being closed */
export function saveNow() { if (save()) { clearTimeout(timer); copy(); } }

export function replaceState(state) { app.state = state; app.locked = false; app.draft = null; keepDraft(); saveNow(); }
export const emptyState = freshState;

/* ---------- today's workout before it starts, in case the phone closes the app meanwhile ---------- */

const DRAFT = 'kettlebell-app.draft', FRESH = 2 * 36e5;
export function keepDraft() { try { if (app.draft?.plan) localStorage.setItem(DRAFT, JSON.stringify(app.draft)); else localStorage.removeItem(DRAFT); } catch { /* only a convenience */ } }
function readDraft() {
  try { const d = JSON.parse(localStorage.getItem(DRAFT)); return d?.plan && Date.now() - d.plan.made < FRESH && Date.now() >= d.plan.made ? d : null; } catch { return null; }
}

/* ---------- moving between screens ---------- */

let draw = () => {};
export const onDraw = f => { draw = f; };
/* draw the current screen again after something has changed */
export const refresh = () => draw({ same: true });
export function go(path, { replace = false } = {}) {
  const to = '#/' + path;
  if (location.hash === to) return draw({ same: false });
  if (replace) { history.replaceState(null, '', to); draw({ same: false }); } else location.hash = to;
}
