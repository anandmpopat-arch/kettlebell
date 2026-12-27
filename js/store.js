/*
  Everything the app remembers. It stays on this phone.
  The history lives apart from the app's own files, so updating the app can never touch it.

  There are three copies: the main one, the last good one from when the app was opened before,
  and one in the phone's database. If one is damaged or missing, the next is used.
*/
import { byId } from './library.js';
import { AREAS } from './rules.js';

export const DATA_VERSION = 1;
/* these names must never change, or old history would no longer be found */
export const KEY = 'kettlebell-app.data', KEY_BEFORE = 'kettlebell-app.data.before', KEY_DAMAGED = 'kettlebell-app.data.damaged';
const DB = 'kettlebell-app', TABLE = 'copies';
const MARK = 'kettlebell-app';

export const freshState = () => ({
  v: DATA_VERSION,
  kit: {
    bells: [{ kg: 4, on: true }, { kg: 6, on: true }, { kg: 8, on: true }, { kg: 12, on: true }, { kg: 15, on: false }],
    ankle: { kg: 1, on: true }, dumbbell: { kg: 1.5, on: true },
    miniLight: true, miniStrong: true, long: true, mat: true, towel: true, wall: true, anchor: false
  },
  settings: { minutes: 20, sound: 'beeps', overSilent: true, side: '', hiitDays: [], hiitPress: true },
  ex: {}, log: [], hiit: [], hold: {},
  block: { n: 0, start: 0, swaps: {} },
  breakAfter: 0, live: null, backup: { last: 0 }, welcomed: false, saved: 0,
  quotes: { on: true, seen: [], off: [] }
});

/* ---------- checking what is read back ---------- */

const isObj = v => !!v && typeof v === 'object' && !Array.isArray(v);
const list = v => Array.isArray(v) ? v : [];
const num = (v, lo, hi, other) => typeof v === 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : other;
const int = (v, lo, hi, other) => Math.round(num(v, lo, hi, other));
const flag = (v, other) => typeof v === 'boolean' ? v : other;
const kilos = (v, other) => +num(v, 0.25, 80, other).toFixed(2);
const oneOf = (v, set, other) => set.includes(v) ? v : other;
const NAME = /^[a-z0-9-]{1,50}$/, LOAD = /^$|^[abdlm0-9.+&]{1,40}$/, STEPS = ['', 'slow', 'pause', 'half', 'longer', 'single'];
const LAST_DAY = 4102444800000;                              /* the year 2100 */
const time = (v, other = 0) => num(v, 0, LAST_DAY, other);
const texts = v => [...new Set(list(v).filter(t => typeof t === 'string' && t.length <= 600))].slice(-600);

function cleanWorkout(w) {
  if (!isObj(w) || !time(w.end) || !['A', 'B', 'C', 'D'].includes(w.kind)) return null;
  const scores = Object.fromEntries(AREAS.map(a => [a, int(w.scores?.[a], 0, 10, 0)]));
  const items = list(w.items).filter(i => isObj(i) && NAME.test(i.id)).map(i => ({
    id: i.id, slot: NAME.test(i.slot) ? i.slot : 'last', ...(i.light ? { light: true } : {}), ...(typeof i.hurt === 'string' && NAME.test(i.hurt) ? { hurt: i.hurt } : {}),
    sets: list(i.sets).filter(isObj).slice(0, 12).map(s => ({
      load: typeof s.load === 'string' && LOAD.test(s.load) ? s.load : '', step: oneOf(s.step, STEPS, ''),
      reps: int(s.reps, 0, 999, 0), left: oneOf(s.left, [0, 1, 4], null)
    }))
  })).filter(i => i.sets.length);
  return {
    id: time(w.id) || w.end, kind: w.kind, block: int(w.block, 0, 9999, 0), minutes: oneOf(w.minutes, [20, 25, 30], 20),
    start: time(w.start) || w.end, end: w.end, scores, held: AREAS.filter(a => list(w.held).includes(a)),
    full: flag(w.full, true), planned: int(w.planned, 0, 99, 0),
    /* the pressing rule depends on this, so it is worked out again from the sets */
    press: w.press === true || items.some(i => byId[i.id]?.press),
    items, ...(isObj(w.checked) ? { checked: { at: time(w.checked.at), worse: AREAS.filter(a => list(w.checked.worse).includes(a)) } } : {})
  };
}

function cleanProgress(st) {
  if (!isObj(st)) return null;
  const kept = { hurt: int(st.hurt, 0, 99, 0), off: st.off === true };
  if (!st.mode) return kept.hurt || kept.off ? kept : null;
  return {
    load: typeof st.load === 'string' && LOAD.test(st.load) ? st.load : '', step: oneOf(st.step, STEPS, ''), reps: int(st.reps, 1, 99, 8),
    hits: int(st.hits, 0, 9, 0), low: int(st.low, 0, 9, 0), mode: oneOf(st.mode, ['find', 'set'], 'find'), wide: st.wide === true, last: time(st.last), ...kept
  };
}

/* a workout in progress is kept only if every part of it can still be shown */
function cleanLive(l) {
  const known = i => isObj(i) && byId[i.id] && Number.isFinite(i.reps);
  const good = isObj(l) && isObj(l.plan) && isObj(l.at) && time(l.id) && time(l.start) && Array.isArray(l.sets) && Array.isArray(l.gone) && Array.isArray(l.hurt)
    && Array.isArray(l.plan.items) && l.plan.items.length > 0 && l.plan.items.every(known) && l.gone.every(known) && Array.isArray(l.plan.warm) && l.plan.warm.every(i => isObj(i) && byId[i.id])
    && ['warm', 'change', 'set', 'rest', 'end'].includes(l.at.type) && (l.at.type === 'end' || (l.at.type === 'warm' ? l.plan.warm : l.plan.items)[l.at.i]);
  return good ? l : null;
}

/* turns anything into a complete, valid state; whatever is missing or odd gets the normal value */
export function clean(raw, { keepLive = true } = {}) {
  const s = freshState(), r = isObj(raw) ? raw : {}, k = isObj(r.kit) ? r.kit : {}, set = isObj(r.settings) ? r.settings : {};
  if (Array.isArray(k.bells)) s.kit.bells = k.bells.filter(b => isObj(b) && num(b.kg, 0.25, 80, 0)).slice(0, 24).map(b => ({ kg: kilos(b.kg), on: b.on === true })).sort((a, b) => a.kg - b.kg);
  for (const part of ['ankle', 'dumbbell']) if (isObj(k[part])) s.kit[part] = { kg: kilos(k[part].kg, s.kit[part].kg), on: flag(k[part].on, true) };
  for (const part of ['miniLight', 'miniStrong', 'long', 'mat', 'towel', 'wall', 'anchor']) s.kit[part] = flag(k[part], s.kit[part]);
  s.settings = {
    minutes: oneOf(set.minutes, [20, 25, 30], 20), sound: oneOf(set.sound, ['beeps', 'voice', 'quiet'], 'beeps'), overSilent: flag(set.overSilent, true),
    side: oneOf(set.side, ['', 'left', 'right'], ''), hiitDays: [...new Set(list(set.hiitDays).filter(d => Number.isInteger(d) && d >= 0 && d <= 6))].sort(), hiitPress: flag(set.hiitPress, true)
  };
  if (isObj(r.ex)) for (const [id, st] of Object.entries(r.ex)) { const c = NAME.test(id) && cleanProgress(st); if (c) s.ex[id] = c; }
  const seen = new Set();
  s.log = list(r.log).map(cleanWorkout).filter(w => w && !seen.has(w.id) && seen.add(w.id)).sort((a, b) => a.end - b.end);
  s.hiit = list(r.hiit).filter(h => isObj(h) && time(h.at)).map(h => ({ id: time(h.id) || h.at, at: h.at, legs: flag(h.legs, true), press: flag(h.press, true) })).sort((a, b) => a.at - b.at);
  if (isObj(r.hold)) for (const a of AREAS) if (r.hold[a]) s.hold[a] = time(r.hold[a], 1) || 1;
  if (isObj(r.block)) {
    s.block = { n: int(r.block.n, 0, 9999, 0), start: time(r.block.start), swaps: {} };
    if (isObj(r.block.swaps)) for (const kind of ['A', 'B', 'C', 'D']) if (isObj(r.block.swaps[kind])) {
      const good = Object.entries(r.block.swaps[kind]).filter(([slot, id]) => NAME.test(slot) && byId[id]);
      if (good.length) s.block.swaps[kind] = Object.fromEntries(good);
    }
  }
  s.breakAfter = time(r.breakAfter); s.backup = { last: time(r.backup?.last) }; s.welcomed = r.welcomed === true; s.saved = time(r.saved);
  s.quotes = { on: flag(r.quotes?.on, true), seen: texts(r.quotes?.seen), off: texts(r.quotes?.off) };
  s.live = keepLive ? cleanLive(r.live) : null;
  return s;
}

/* ---------- reading ---------- */

const read = text => { try { const o = JSON.parse(text); return isObj(o) && Number.isFinite(o.v) ? o : null; } catch { return null; } };
export const newer = raw => raw.v > DATA_VERSION;

/*
  Returns { state, from, locked }.
  locked means the history was written by a newer version of the app: it is shown but never written over.
*/
export function load(storage) {
  const get = key => { try { return storage.getItem(key); } catch { return null; } };
  const text = get(KEY), main = text && read(text);
  if (main) {
    try { storage.setItem(KEY_BEFORE, text); } catch { /* the main copy is what matters */ }
    return { state: clean(main), from: 'main', locked: newer(main) };
  }
  if (text) try { storage.setItem(KEY_DAMAGED, text); } catch { /* nothing more can be done */ }
  const before = read(get(KEY_BEFORE) || '');
  if (before) return { state: clean(before), from: 'before', locked: newer(before) };
  return { state: freshState(), from: 'none', locked: false };
}

/* false if the phone refused, for example because it is full */
export function save(state, storage, now = Date.now()) {
  state.saved = now;
  try { storage.setItem(KEY, JSON.stringify(state)); return true; } catch { return false; }
}

/* ---------- the copy in the phone's database ---------- */

const open = () => new Promise((ok, no) => {
  const q = indexedDB.open(DB, 1);
  q.onupgradeneeded = () => q.result.createObjectStore(TABLE);
  q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); q.onblocked = () => no(Error('busy'));
});
const inTable = async (mode, work) => {
  const db = await open();
  try {
    return await new Promise((ok, no) => { const t = db.transaction(TABLE, mode), q = work(t.objectStore(TABLE)); t.oncomplete = () => ok(q.result); t.onerror = t.onabort = () => no(t.error); });
  } finally { db.close(); }
};
export async function mirror(state) { try { await inTable('readwrite', t => t.put(JSON.stringify(state), 'latest')); return true; } catch { return false; } }
export async function fromMirror() {
  try { const raw = read(await inTable('readonly', t => t.get('latest')) || ''); return raw ? { state: clean(raw), from: 'mirror', locked: newer(raw) } : null; } catch { return null; }
}

/* ---------- backups ---------- */

export const exportText = (state, now) => JSON.stringify({ app: MARK, v: DATA_VERSION, exported: new Date(now).toISOString(), data: { ...state, live: null } }, null, 1);
export const exportName = now => { const d = new Date(now), two = n => String(n).padStart(2, '0'); return `kettlebell-backup-${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}.json`; };

/* returns { ok: true, state, workouts, hiit, first, last, exported } or { ok: false, why } */
export function importText(text) {
  let o;
  try { o = JSON.parse(text); } catch { return { ok: false, why: 'This file is not a backup from this app.' }; }
  if (!isObj(o) || o.app !== MARK || !isObj(o.data) || !Number.isFinite(o.v)) return { ok: false, why: 'This file is not a backup from this app.' };
  if (o.v > DATA_VERSION) return { ok: false, why: 'This backup was made by a newer version of the app. Update the app first, then try again.' };
  const state = clean(o.data, { keepLive: false });
  return { ok: true, state, workouts: state.log.length, hiit: state.hiit.length, first: state.log[0]?.end || 0, last: state.log[state.log.length - 1]?.end || 0, exported: Date.parse(o.exported) || 0 };
}
