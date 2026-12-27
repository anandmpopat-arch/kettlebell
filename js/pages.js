/* The two reading pages: "Why this works" and the safety rules. */
import { app } from './core.js';
import { h, icon } from './ui.js';
import { areaName } from './words.js';
import { warnings } from './workout.js';

const top = title => h`<header class="nav"><button class="round" data-do="back" aria-label="Back to Settings">${icon('back')}</button><h1>${title}</h1></header>`;
const paper = (who, url) => h`<p class="cite"><a href="${url}" target="_blank" rel="noopener noreferrer">${who}</a></p>`;

export const science = () => h`${top('Why this works')}
  <p class="lead">Two published reviews, each combining many smaller studies, support how these workouts are built.</p>
  <section class="card read"><h2>Moving from one exercise to the next builds strength</h2>
    <p>One review combined 45 studies of circuit training. Over about 10 weeks, people's leg strength went up by about 23% on average, their bench press by about 20%, and their fitness by about 6%. They gained a little muscle, about 2%, and lost about 4% of their body fat.</p>
    <p>Muscle gains were best with three sessions a week and more than 20 sessions in total.</p>
    <p><b>In this app:</b> three main workouts a week, and plans that stay the same for at least four weeks so you can build up.</p>
    <p class="soft"><b>Keep in mind:</b> only people new to training clearly gained muscle. The studies varied a lot and most were short, and the authors say the evidence has a high risk of bias. The review didn't look at kettlebells or home workouts on their own.</p>
    ${paper('Ramos-Campo and others, 2021, Biology', 'https://doi.org/10.3390/biology10050377')}</section>
  <section class="card read"><h2>A good rest helps, but it needn't be long</h2>
    <p>Another review combined 9 studies of how long to rest between sets. Resting for more than a minute built slightly more muscle than shorter rests. Beyond about 90 seconds, there was little sign of any extra gain.</p>
    <p><b>In this app:</b> each muscle rests while the others work, and you get two minutes between rounds. So every muscle rests for well over 90 seconds, and the workout still stays short.</p>
    <p class="soft"><b>Keep in mind:</b> most of the people studied were young and new to training, and the studies lasted 5 to 10 weeks.</p>
    ${paper('Singer and others, 2024, Frontiers in Sports and Active Living', 'https://doi.org/10.3389/fspor.2024.1429789')}</section>
  <section class="card read"><h2>What these papers don't cover</h2>
    <p>The rep ranges, the goal of 10 sets a week, the steps for getting stronger, the 48 hours between pressing days and the safety rules were chosen for this app. They don't come from these two papers.</p>
    <p>The ACSM 2026 guidelines aren't used here, because their page couldn't be opened when this was written.</p></section>`;

export const safety = () => {
  const s = app.state.settings, rule = (title, ...lines) => h`<h3>${title}</h3><ul>${lines.map(t => h`<li>${t}</li>`)}</ul>`;
  return h`${top('Safety rules')}
  <p class="lead">These are built into every workout and every swap. Nothing in Settings turns them off.</p>
  <section class="card read"><h2>Stop signs</h2>${warnings()}</section>
  <section class="card read"><h2>Always</h2>
    ${rule('Feet', 'Weight stays on your heels and mid-foot, and your heels never lift.', 'No jumping, running, lunges, calf raises, or planks and push-ups on your toes.', 'When you kneel, the tops of your feet are down.')}
    ${rule('Shoulders', 'Nothing overhead, however light, and no loaded elbow above shoulder height.', 'On presses, elbows stay about 45 degrees from your body. On rows, pull your elbow towards your hip without shrugging.', 'At least 48 hours between pressing days, and no more than two in any seven days. HIIT counts too.')}
    ${rule('Knees', 'Squat only as low as feels fine, and use the same depth every time.', 'Knees follow your second and third toes, with your feet only slightly turned out.')}
    ${rule('Balcony', 'Use a mat and flat, cushioned shoes, and keep the floor dry.', 'Stay clear of the railing. Never lean on it or fix a band to it.', 'Put the kettlebell down quietly.')}</section>
  <section class="card read"><h2>What your scores do</h2><ul>
    <li><b>0 to 2:</b> a normal workout.</li>
    <li><b>3 or 4:</b> lying, sitting or kneeling moves, and a lighter weight for that area.</li>
    <li><b>5 or more:</b> that area is left out today.</li>
    <li><b>Worse the next day:</b> it is left out of the next workout, then comes back one level easier.</li></ul>
    <p class="soft">The three areas are ${areaName('feet', s).toLowerCase()}, ${areaName('shoulders', s).toLowerCase()} and ${areaName('knees', s).toLowerCase()}.</p></section>`;
};
