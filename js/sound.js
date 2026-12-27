/*
  Beeps, spoken cues and keeping the screen on.
  Phones only allow sound after a tap, so ready() is called from the buttons that start or resume a workout.
*/
let audio = null, mode = 'beeps', overSilent = true;

const session = type => { try { if (navigator.audioSession) navigator.audioSession.type = type; } catch { /* older phones do not have this */ } };

/* call this inside a tap */
export function ready(settings) {
  hold();                                                    /* in case the phone said no to keeping the screen on before */
  mode = settings.sound; overSilent = settings.overSilent;
  if (mode === 'quiet') return;
  /* "playback" is heard with the silent switch on, but pauses music; "transient" plays on top of music and obeys the switch */
  session(overSilent ? 'playback' : 'transient');
  try {
    audio ||= new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state !== 'running') audio.resume();
    /* a silent moment wakes the sound up so the first real beep is not lost */
    const s = audio.createBufferSource(); s.buffer = audio.createBuffer(1, 1, 22050); s.connect(audio.destination); s.start();
  } catch { audio = null; }
  if (mode === 'voice' && 'speechSynthesis' in window) { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); }
}
export const setMode = settings => { mode = settings.sound; overSilent = settings.overSilent; if (mode !== 'voice') hush(); };

function tone(freq, seconds, at = 0, loud = 0.5) {
  const go = () => {
    const t = audio.currentTime + at + 0.01, o = audio.createOscillator(), g = audio.createGain();
    o.type = 'triangle'; o.frequency.value = freq;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(loud, t + 0.012); g.gain.setValueAtTime(loud, t + seconds - 0.05); g.gain.linearRampToValueAtTime(0, t + seconds);
    o.connect(g).connect(audio.destination); o.start(t); o.stop(t + seconds + 0.02);
  };
  if (!audio || mode === 'quiet') return;
  if (audio.state === 'running') go(); else audio.resume().then(go).catch(() => {});
}

/* 3, 2, 1 */
export const tick = () => tone(660, 0.13);
/* time to start */
export const start = () => tone(1046, 0.5, 0, 0.6);
/* a timer has finished and the next one has begun */
export const change = () => { tone(880, 0.16); tone(660, 0.26, 0.2); };
/* the whole workout is done */
export const finished = () => { tone(784, 0.18); tone(988, 0.18, 0.2); tone(1318, 0.45, 0.4); };

export const hush = () => { try { speechSynthesis.cancel(); } catch { /* no voice on this phone */ } };
export function say(text) {
  if (mode !== 'voice' || !('speechSynthesis' in window)) return;
  hush();
  const u = new SpeechSynthesisUtterance(text.replace(/(\d)\s?kg\b/g, '$1 kilos').replace(/\+/g, 'and'));
  u.lang = 'en-GB'; u.rate = 1;
  speechSynthesis.speak(u);
}

/* give the sound back to other apps, such as music */
export function done() { hush(); session('auto'); if (audio) { audio.close().catch(() => {}); audio = null; } }

/* ---------- keeping the screen on ---------- */

let lock = null, wanted = false;
export const canStayAwake = () => 'wakeLock' in navigator;
async function hold() {
  if (!wanted || lock || document.visibilityState !== 'visible' || !canStayAwake()) return;
  try { lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => { lock = null; }); if (!wanted) letGo(); } catch { lock = null; }
}
const letGo = () => { const l = lock; lock = null; l?.release().catch(() => {}); };
/* the phone drops this whenever the app is hidden, so it is asked for again each time it comes back and on every tap */
export function stayAwake(on) { wanted = on; if (on) hold(); else letGo(); }
export const isAwake = () => !!lock;
if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { hold(); if (wanted && audio && audio.state !== 'running') audio.resume().catch(() => {}); } });
