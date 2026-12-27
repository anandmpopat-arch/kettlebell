/* Which device this is. It changes a few words, and makes room for an iPad's window buttons. */
const me = globalThis.navigator?.userAgent || '';
/* an iPad introduces itself as a Mac, but a Mac has no touch screen */
export const isPad = /iPad/.test(me) || /Macintosh/.test(me) && navigator.maxTouchPoints > 1;
export const isApple = isPad || /iPhone|iPod/.test(me);
/* for the middle of a sentence */
export const device = isPad ? 'iPad' : 'phone';
export const silence = isPad ? 'Silent Mode' : 'the silent switch';

export const installed = () => navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;

/*
  In a window, or next to another app, an iPad puts its own buttons over the top left corner of the page.
  The page then starts a little lower (css/pad.css). When it fills the whole screen there is nothing in the way.
*/
function corner() {
  const [short, long] = [screen.width, screen.height].sort((a, b) => a - b), same = (a, b) => Math.abs(a - b) < 3;
  const whole = same(innerWidth, short) && innerHeight > long - 90 || same(innerWidth, long) && innerHeight > short - 90;
  document.documentElement.classList.toggle('in-window', !whole);
}
if (isPad && installed()) { corner(); addEventListener('resize', corner); }
