/* Saving a copy of the history outside the app, and bringing one back. */
import { app, save, saveNow, refresh, replaceState } from './core.js';
import { exportText, exportName, importText } from './store.js';
import { h, sheet, toast, plural, fullDate } from './ui.js';
import { device } from './device.js';

const REPLACED = 'kettlebell-app.data.replaced';

/* call inside a tap; opens the phone's share panel, or downloads the file where there is none */
export async function exportBackup() {
  const now = Date.now(), name = exportName(now), text = exportText(app.state, now), file = new File([text], name, { type: 'application/json' });
  let shared = false;
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file] }); shared = true; } catch (e) { if (e.name === 'AbortError') return false; }
  }
  if (!shared) {
    const a = document.createElement('a'), url = URL.createObjectURL(file);
    a.href = url; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000);
  }
  app.state.backup.last = now; save(); refresh();
  toast('Backup saved. You will be reminded again in two weeks.');
  return true;
}

export async function importBackup(file) {
  const got = file.size > 2e7 ? { ok: false, why: 'This file is too big to be a backup from this app.' } : importText(await file.text());
  if (!got.ok) return sheet({ title: "That didn't work", body: h`<p>${got.why}</p><p>Nothing on this ${device} has changed.</p><div class="stack"><button class="btn" data-do="close">OK</button></div>` });
  const mine = app.state.log.length;
  /* the file itself is a backup, so the next reminder counts from the day it was made */
  got.state.backup.last = Math.min(Date.now(), Math.max(got.state.backup.last, got.exported));
  sheet({
    title: 'Bring back this backup?',
    body: h`<p>It holds ${plural(got.workouts, 'workout')} and ${plural(got.hiit, 'HIIT day')}${got.workouts ? h`, from ${fullDate(got.first)} to ${fullDate(got.last)}` : ''}${got.exported ? h`. It was made on ${fullDate(got.exported)}` : ''}.</p>
      <p><b>It replaces what is on this ${device} now</b> (${plural(mine, 'workout')}), including your settings and kit.</p>
      <div class="stack"><button class="btn" data-do="yes">Replace with the backup</button><button class="btn quiet" data-do="close">Cancel</button></div>`,
    actions: {
      yes: (_, close) => {
        const before = app.state;
        /* what was here is kept too, in case the wrong file was chosen */
        try { localStorage.setItem(REPLACED, JSON.stringify(before)); } catch { /* the undo button still works */ }
        close(); replaceState(got.state); refresh();
        toast(`Backup brought back: ${plural(got.workouts, 'workout')}.`, { seconds: 15, undo: () => { replaceState(before); saveNow(); refresh(); toast('Undone. Your earlier history is back.'); } });
      }
    }
  });
}
