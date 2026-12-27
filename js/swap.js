/* Choosing a safe replacement for an exercise. */
import { byId } from './library.js';
import { swapChoices, planPlace } from './planner.js';
import { loadWords } from './training.js';
import { h, sheet, icon } from './ui.js';
import { thumb, nameOf, inText, amount } from './words.js';

/* one row with a small picture */
export const choiceRow = (it, n, extra = '') => h`<button class="pick" data-do="pick" data-n="${n}"><span class="pick-pic">${thumb(it)}</span><span class="pick-text"><b>${nameOf(it.id)}</b><small>${loadWords(it.load)} · ${amount(it)}</small>${extra}</span>${icon('next')}</button>`;

/*
  onPick(item, place) is called with the chosen exercise; place is set when it should stay for the rest of the plan.
  live = during a workout, when the time no longer has to match exactly
*/
export function swapSheet(state, w, index, { live = false, onPick }) {
  const old = w.items[index], options = swapChoices(state, w, index, { ignoreTime: live }).slice(0, 12), place = planPlace(state, w, index);
  let chosen = null;
  const listHtml = () => options.length
    ? h`<p>Every choice here is safe for you today and fits the workout.</p><div class="picks">${options.map((o, n) => choiceRow(o, n))}</div>`
    : h`<p>Nothing else fits this place safely today. You can leave this exercise out during the workout if you need to.</p><div class="stack"><button class="btn" data-do="close">OK</button></div>`;
  const s = sheet({
    title: `Swap ${inText(old.id)}`, body: listHtml(),
    actions: {
      pick: (el, close) => {
        chosen = options[+el.dataset.n];
        const same = place && byId[chosen.id].group === byId[old.id].group;
        if (!same) { close(); return onPick(chosen, ''); }
        s.set(h`<div class="picked"><span class="pick-pic">${thumb(chosen)}</span><b>${nameOf(chosen.id)}</b></div>
          <div class="stack"><button class="btn" data-do="today">Only today</button><button class="btn quiet" data-do="always">From now on in workout ${w.kind}</button><button class="btn plain" data-do="again">Choose another</button></div>`);
      },
      today: (_, close) => { close(); onPick(chosen, ''); },
      always: (_, close) => { close(); onPick(chosen, place); },
      again: () => s.set(listHtml())
    }
  });
}
