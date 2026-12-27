/* One quote, full screen, between the Start button and the warm-up. The quotes themselves are in quotes.js. */
import { app, save, saveNow, go, keepDraft } from './core.js';
import * as S from './session.js';
import * as sound from './sound.js';
import { begin } from './workout.js';
import { h, toast } from './ui.js';

/* how long a quote stays, and for how long after a change of screen a tap is ignored */
const STAYS = 6000, SETTLE = 400;

/* the list is loaded on its own: a slip while editing it may cost the quotes, but never stops the app from opening */
export let QUOTES = [];
export const loaded = import('./quotes.js').then(m => { QUOTES = m.QUOTES.filter(q => q?.quote); }).catch(() => {});

/* ---------- choosing ---------- */

/*
  A random quote that has not been seen yet. Once all have been seen it starts again, but not with the last one.
  state.quotes = { on, seen: the words of the quotes seen this time round, in order, off: the words of the removed ones }
*/
export function pick(state, random = Math.random) {
  const mine = state.quotes, all = QUOTES.filter(q => !mine.off.includes(q.quote));
  if (!mine.on || !all.length) return null;
  let left = all.filter(q => !mine.seen.includes(q.quote));
  if (!left.length) {
    const last = mine.seen[mine.seen.length - 1];
    left = all.length > 1 ? all.filter(q => q.quote !== last) : all;
    mine.seen = [];
  }
  const one = left[Math.floor(random() * left.length)];
  mine.seen.push(one.quote);
  return one;
}

export const removed = state => QUOTES.filter(q => state.quotes.off.includes(q.quote));
export const bringBack = (state, words) => { state.quotes.off = state.quotes.off.filter(w => w !== words); };

/* ---------- showing ---------- */

let quote = null, since = 0, timer = 0;

/* the second half of a double tap, or a tap just as the screen changes, must not press anything on the new screen */
function settle() {
  const end = Date.now() + SETTLE, stop = e => { if (Date.now() < end) { e.stopPropagation(); e.preventDefault(); } else removeEventListener('click', stop, true); };
  addEventListener('click', stop, true);
}

/* Called by the Start button, inside the tap. Returns false if there is no quote to show. */
export function showQuote(plan) {
  quote = pick(app.state);
  if (!quote) return false;
  sound.ready(app.state.settings);                             /* sound is only allowed after a tap, and there may be no other before the warm-up */
  /* the workout already exists and waits at the warm-up, so if the app is closed now it can be resumed, without another quote */
  const l = app.state.live = S.begin(plan, Date.now());
  S.pause(l, l.start);
  app.draft = null; app.summary = null; keepDraft(); saveNow();
  settle(); go('quote');
  return true;
}

/* the warm-up starts now, with all of its time */
function onward() {
  if (!quote) return;
  const l = app.state.live, now = Date.now();
  quote = null; settle();
  /* the phone was put away for a long time meanwhile: the workout waits to be resumed */
  if (now - l.start > S.AWAY) go('workout', { replace: true }); else begin(l.plan, { replace: true });
}

const look = () => { if (document.visibilityState === 'visible' && Date.now() - since >= STAYS) onward(); };

/* the largest letters with which everything fits the screen and no word is broken; an iPad has room for larger ones */
function fit() {
  const el = document.querySelector('.quote'), words = el.querySelector('blockquote'), n = quote.quote.length, by = matchMedia('(min-width: 700px) and (min-height: 521px)').matches ? 1.6 : 1;
  for (let size = Math.round((n < 60 ? 44 : n < 110 ? 38 : 34) * by); size > 12; size--) {
    words.style.fontSize = size + 'px';
    if (el.scrollHeight <= el.clientHeight && words.scrollWidth <= words.clientWidth) return;
  }
}

export const quoteScreen = {
  title: 'Quote', tab: 'today', bare: true,
  view: () => quote ? h`<div class="quote" data-do="tap"><figure><blockquote>"${quote.quote}"</blockquote>${quote.meaning ? h`<p>${quote.meaning}</p>` : ''}<figcaption>${quote.name}</figcaption></figure>
    <button data-do="never">Don't show this again</button></div>` : '',
  actions: {
    tap: onward,
    never() {
      const { quote: words } = quote;
      app.state.quotes.off.push(words); onward();
      toast("You won't see that quote again.", { seconds: 8, undo: () => { bringBack(app.state, words); save(); } });
    }
  },
  mount() {
    /* only after Start: opened in any other way, there is nothing to show */
    if (!quote) return go(app.state.live ? 'workout' : 'today', { replace: true });
    since = Date.now(); fit();
    timer = setInterval(look, 100);
    document.addEventListener('visibilitychange', look); addEventListener('resize', fit);
  },
  leave() {
    clearInterval(timer); quote = null;
    document.removeEventListener('visibilitychange', look); removeEventListener('resize', fit);
  }
};
