/* Small shared helpers for building the screens. */

/* ---------- safe HTML: every value is escaped unless it was made here ---------- */

class Safe { constructor(s) { this.s = s; } toString() { return this.s; } }
const SPECIAL = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = v => String(v).replace(/[&<>"']/g, c => SPECIAL[c]);
export const raw = s => new Safe(s);
const out = v => v === null || v === undefined || v === false || v === true ? '' : v instanceof Safe ? v.s : Array.isArray(v) ? v.map(out).join('') : esc(v);
export const h = (parts, ...values) => new Safe(parts.reduce((a, part, i) => a + out(values[i - 1]) + part));

/* ---------- icons, drawn on a 24 x 24 grid ---------- */

const PATHS = {
  today: '<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4M8.5 15l2.4 2.3 4.6-4.6"/>',
  exercises: '<path d="M8.4 10.2C7.5 6.3 8.6 3.5 12 3.5s4.5 2.8 3.6 6.7"/><circle cx="12" cy="14.7" r="6"/>',
  progress: '<path d="M4 20.5h16M6.5 17v-5M12 17V7.5M17.5 17V4"/>',
  settings: '<path d="M4 7h9M18.5 7H20M4 17h1.5M11 17h9"/><circle cx="15.8" cy="7" r="2.6"/><circle cx="8.3" cy="17" r="2.6"/>',
  back: '<path d="M14.5 5l-7 7 7 7"/>', next: '<path d="M9.5 5l7 7-7 7"/>', close: '<path d="M6 6l12 12M18 6L6 18"/>',
  pause: '<path d="M8.5 5v14M15.5 5v14"/>', play: '<path d="M8 5l11 7-11 7z"/>', swap: '<path d="M4 8.5h14M14 4.5l4 4-4 4M20 15.5H6M10 11.5l-4 4 4 4"/>',
  sound: '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>',
  mute: '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM16 9.5l5 5M21 9.5l-5 5"/>',
  voice: '<path d="M4.5 5.5h15v10h-8l-4 3.5v-3.5h-3z"/><path d="M8.5 9h7M8.5 12h4.5"/>',
  alert: '<path d="M12 4L2.8 19.5h18.4z"/><path d="M12 10v4.5M12 17v.1"/>', book: '<path d="M12 6.5C9.5 4.8 6.5 4.5 3.5 5v13.5c3-.5 6-.2 8.5 1.5 2.5-1.7 5.5-2 8.5-1.5V5c-3-.5-6-.2-8.5 1.5zM12 6.5V20"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7"/>', video: '<rect x="3" y="5.5" width="18" height="13" rx="3.5"/><path d="M10.2 9.3l5 2.7-5 2.7z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>', up: '<path d="M12 19V5M6 11l6-6 6 6"/>', down: '<path d="M6 9.5l6 6 6-6"/>', save: '<path d="M12 4v11M7.5 10.5L12 15l4.5-4.5M4.5 19.5h15"/>', trash: '<path d="M5 7h14M10 7V4.5h4V7M7 7l1 12.5h8L17 7"/>'
};
export const icon = (name, label) => raw(`<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ${label ? `role="img" aria-label="${esc(label)}"` : 'aria-hidden="true"'}>${PATHS[name]}</svg>`);

/* ---------- taps: an element with data-do="name" runs the action of that name ---------- */

export function listen(root, actions) {
  const run = (attr, e) => { const el = e.target.closest?.(`[data-${attr}]`); if (el && root.contains(el) && !el.disabled) actions[el.dataset[attr]]?.(el, e); };
  const click = e => run('do', e), input = e => run('input', e), change = e => run('change', e);
  root.addEventListener('click', click); root.addEventListener('input', input); root.addEventListener('change', change);
  return () => { root.removeEventListener('click', click); root.removeEventListener('input', input); root.removeEventListener('change', change); };
}

/* ---------- panels that slide up from the bottom ---------- */

/* body is safe HTML; actions get (element, close); returns { el, close, set } */
export function sheet({ title, body, actions = {}, onClose, locked = false, kind = '' }) {
  const el = document.createElement('dialog'), from = document.activeElement;
  el.className = 'sheet ' + kind; el.setAttribute('aria-label', title);
  const fill = b => { el.innerHTML = String(h`<div class="sheet-box"><div class="sheet-top"><h2 tabindex="-1" autofocus>${title}</h2>${locked ? '' : h`<button class="round" data-do="close" aria-label="Close">${icon('close')}</button>`}</div><div class="sheet-body">${b}</div></div>`); };
  let shut = false;
  const close = value => {
    if (shut) return;
    shut = true; stop(); el.close(); el.remove(); from?.isConnected && from.focus?.({ preventScroll: true }); onClose?.(value);
  };
  fill(body);
  const stop = listen(el, { close: () => close(), ...Object.fromEntries(Object.entries(actions).map(([k, f]) => [k, (e, ev) => f(e, close, ev)])) });
  el.addEventListener('cancel', e => { e.preventDefault(); if (!locked) close(); });
  el.addEventListener('click', e => { if (e.target === el && !locked) close(); });
  document.body.append(el); el.showModal();
  return { el, close, set: b => fill(b) };
}

/* asks a yes or no question; resolves to true or false */
export const ask = ({ title, text, yes = 'Yes', no = 'Cancel', danger = false }) => new Promise(done => sheet({
  title, onClose: v => done(v === true),
  body: h`${[].concat(text).map(t => h`<p>${t}</p>`)}<div class="stack"><button class="btn ${danger ? 'danger' : ''}" data-do="yes">${yes}</button><button class="btn quiet" data-do="no">${no}</button></div>`,
  actions: { yes: (_, close) => close(true), no: (_, close) => close(false) }
}));

let toastTimer = 0, toastAt = 0;
/* a message at the bottom; it goes away by itself, with a tap, or when another screen is opened */
/*
  Lets a tap or a slide anywhere on a slider's bar move it. An iPhone by itself only reacts when the finger lands on
  the round knob. Scrolling the page with a finger that happens to start on the bar changes nothing.
*/
export function wholeBar(input, knob = 34) {
  let down = null;
  const set = e => {
    const b = input.getBoundingClientRect(), min = +input.min, max = +input.max;
    input.value = Math.round(min + (max - min) * Math.max(0, Math.min(1, (e.clientX - b.left - knob / 2) / (b.width - knob))));
    input.dispatchEvent(new Event('input', { bubbles: true }));
  };
  input.addEventListener('pointerdown', e => { down = { id: e.pointerId, x: e.clientX, y: e.clientY, slides: false }; });
  input.addEventListener('pointermove', e => {
    if (e.pointerId !== down?.id) return;
    if (Math.abs(e.clientX - down.x) > 6) down.slides = true;
    if (down.slides) set(e);
  });
  input.addEventListener('pointerup', e => { if (e.pointerId === down?.id && (down.slides || Math.abs(e.clientY - down.y) < 12)) set(e); down = null; });
  input.addEventListener('pointercancel', () => { down = null; });
}

export function toast(text, { undo, seconds = 5 } = {}) {
  document.querySelector('.toast')?.remove(); clearTimeout(toastTimer); toastAt = Date.now();
  const el = document.createElement('div');
  el.className = 'toast'; el.setAttribute('role', 'status');
  el.innerHTML = String(h`<span>${text}</span>${undo ? h`<button data-do="undo">Undo</button>` : ''}`);
  el.addEventListener('click', e => { el.remove(); if (e.target.closest('[data-do="undo"]')) undo(); });
  document.body.append(el); toastTimer = setTimeout(() => el.remove(), seconds * 1000);
}
/* a message that belongs to the screen being opened right now stays */
export const clearToast = () => { if (Date.now() - toastAt > 400) document.querySelector('.toast')?.remove(); };

/* ---------- dates ---------- */

const D = (opts, ts) => new Intl.DateTimeFormat('en-GB', opts).format(new Date(ts));
export const longDate = ts => D({ weekday: 'long', day: 'numeric', month: 'long' }, ts);
export const shortDate = ts => D({ day: 'numeric', month: 'short' }, ts);
export const monthAndYear = ts => D({ day: 'numeric', month: 'short', year: '2-digit' }, ts);
export const fullDate = ts => D({ day: 'numeric', month: 'long', year: 'numeric' }, ts);
export const dayName = ts => D({ weekday: 'long' }, ts);
export const clock = ts => D({ hour: 'numeric', minute: '2-digit' }, ts);
/* "Fri 25 Dec", with the year once it is not this year */
export const dayAndDate = ts => D({ weekday: 'short', day: 'numeric', month: 'short', ...(new Date(ts).getFullYear() === new Date(Date.now()).getFullYear() ? {} : { year: 'numeric' }) }, ts).replace(',', '');
export const minutesOf = w => Math.max(1, Math.round((w.end - w.start) / 6e4));
export const minSec = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
export const plural = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;
export const listWords = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];

/* a switch that reads properly to a screen reader */
export const toggle = (label, on, attrs, note) => h`<label class="row-switch"><span><b>${label}</b>${note ? h`<small>${note}</small>` : ''}</span><input type="checkbox" role="switch" ${raw(on ? 'checked' : '')} ${raw(attrs)}><i aria-hidden="true"></i></label>`;
/* the same switch on its own, for a row that also has a button; label is only read aloud */
export const lone = (label, on, attrs) => h`<label class="row-switch lone"><span class="hide">${label}</span><input type="checkbox" role="switch" ${raw(on ? 'checked' : '')} ${raw(attrs)}><i aria-hidden="true"></i></label>`;
