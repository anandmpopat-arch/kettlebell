/*
  Keeps a full copy of the app on the phone or iPad, so it opens and works without the internet.
  To put a new version online: change VERSION here and in js/version.js, and keep FILES complete.
  Workout history is never stored here, so replacing these files cannot touch it.
*/
const VERSION = '1.3.0';
const MINE = 'kettlebell-app-', NAME = MINE + VERSION;
const FILES = [
  './',
  'manifest.webmanifest',
  'css/app.css',
  'css/pad.css',
  'icons/icon-180.png',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-512.png',
  'js/animate.js',
  'js/app.js',
  'js/backup.js',
  'js/boxes.js',
  'js/charts.js',
  'js/coach.js',
  'js/core.js',
  'js/device.js',
  'js/exercises.js',
  'js/figure.js',
  'js/guide.js',
  'js/history.js',
  'js/library.js',
  'js/moves.js',
  'js/pages.js',
  'js/planner.js',
  'js/plans.js',
  'js/progress.js',
  'js/quote-screen.js',
  'js/quotes.js',
  'js/rules.js',
  'js/session.js',
  'js/settings.js',
  'js/sound.js',
  'js/store.js',
  'js/swap.js',
  'js/today.js',
  'js/training.js',
  'js/ui.js',
  'js/version.js',
  'js/words.js',
  'js/workout.js'
];

const home = new URL('./', self.location).href;

/* a fresh copy straight from the website: the version in the address avoids older copies kept along the way */
async function fetchNew(file) {
  const url = new URL(file, home), asked = new URL(url);
  asked.searchParams.set('v', VERSION);
  const r = await fetch(asked, { cache: 'reload' });
  if (!r.ok) throw Error(`${file} could not be loaded (${r.status})`);
  return [url.href, new Response(await r.blob(), { headers: { 'Content-Type': r.headers.get('Content-Type') || '' } })];
}

async function install() {
  const got = await Promise.all(FILES.map(fetchNew));
  /* all files must belong to this version: just after an update some may still be the old ones, and then it tries again later */
  const [, version] = got[FILES.indexOf('js/version.js')];
  if (!(await version.clone().text()).includes(`'${VERSION}'`)) throw Error('The new version is not fully online yet');
  const cache = await caches.open(NAME);
  await Promise.all(got.map(([url, r]) => cache.put(url, r)));
}

self.addEventListener('install', e => e.waitUntil(install()));

/* the new version waits until the app asks for it, so nothing changes in the middle of a workout */
self.addEventListener('message', e => { if (e.data === 'use-now') self.skipWaiting(); });

self.addEventListener('activate', e => e.waitUntil((async () => {
  /* only this app's own old copies are removed */
  for (const name of await caches.keys()) if (name.startsWith(MINE) && name !== NAME) await caches.delete(name);
  await self.clients.claim();
})()));

async function answer(request) {
  const url = new URL(request.url), page = request.mode === 'navigate';
  const cache = await caches.open(NAME), kept = await cache.match(page ? home : url.origin + url.pathname);
  if (kept) return kept;
  /* the copy is gone, for example because the phone needed the space: use the website and keep it again */
  const r = await fetch(request), file = page ? './' : url.href.slice(home.length);
  if (r.ok && FILES.includes(file)) try { const [at, copy] = await fetchNew(file); await cache.put(at, copy); } catch { /* next time */ }
  return r;
}

self.addEventListener('fetch', e => {
  if (e.request.method === 'GET' && e.request.url.startsWith(home)) e.respondWith(answer(e.request));
});
