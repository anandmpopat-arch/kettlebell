/*
  The three main workouts (A, B, C) and the lighter one (D).
  A plan lasts four to six weeks, then the next one takes over; weights carry on from plan to plan.

  second   the second leg exercise: one for quads, one for hamstrings and glutes
  lead     which of those two is used when the week is evenly balanced
  push     the two pressing exercises take turns, because pressing is not allowed every time
*/
export const PLANS = [
  {
    push: ['floor-press', 'knee-push-up'],
    A: { quads: 'goblet-squat', pull: 'one-arm-row', hams: 'romanian-deadlift', second: { quads: 'straight-leg-raise', hams: 'leg-curl' }, lead: 'quads', last: 'face-down-squeeze' },
    B: { quads: 'goblet-squat-staggered', pull: 'two-hand-row', hams: 'deadlift', second: { quads: 'wall-sit', hams: 'glute-bridge' }, lead: 'hams', last: 'side-lying-external-rotation' },
    C: { quads: 'wall-squat', pull: 'half-kneeling-row', hams: 'romanian-deadlift-staggered', second: { quads: 'knee-extension-towel', hams: 'heel-bridge' }, lead: 'turns', last: 'dead-bug' },
    D: { quads: 'straight-leg-raise', pull: 'two-hand-row', hams: 'glute-bridge', shoulder: 'band-pull-apart', second: { quads: 'knee-extension-towel', hams: 'leg-curl' }, lead: 'hams', last: 'knee-plank' }
  },
  {
    push: ['two-hand-floor-press', 'knee-push-up'],
    A: { quads: 'goblet-squat-one-and-half', pull: 'half-kneeling-row', hams: 'deadlift', second: { quads: 'seated-leg-lift', hams: 'single-leg-bridge' }, lead: 'quads', last: 'band-external-rotation' },
    B: { quads: 'goblet-squat', pull: 'one-arm-row', hams: 'glute-bridge', second: { quads: 'straight-leg-raise', hams: 'leg-curl' }, lead: 'hams', last: 'face-down-squeeze' },
    C: { quads: 'goblet-squat-staggered', pull: 'seated-band-row', hams: 'romanian-deadlift', second: { quads: 'wall-squat', hams: 'clamshell' }, lead: 'turns', last: 'dead-bug' },
    D: { quads: 'knee-extension-towel', pull: 'seated-band-row', hams: 'heel-bridge', shoulder: 'face-down-squeeze', second: { quads: 'straight-leg-raise', hams: 'side-lying-leg-raise' }, lead: 'hams', last: 'dead-bug' }
  },
  {
    push: ['floor-press', 'band-floor-press'],
    A: { quads: 'goblet-squat', pull: 'one-arm-row', hams: 'romanian-deadlift-staggered', second: { quads: 'reverse-nordic', hams: 'heel-bridge' }, lead: 'quads', last: 'face-down-squeeze' },
    B: { quads: 'wall-squat', pull: 'two-hand-row', hams: 'deadlift', second: { quads: 'knee-extension-towel', hams: 'single-leg-bridge' }, lead: 'hams', last: 'side-lying-external-rotation' },
    C: { quads: 'goblet-squat-staggered', pull: 'half-kneeling-row', hams: 'romanian-deadlift', second: { quads: 'wall-sit', hams: 'side-lying-leg-raise' }, lead: 'turns', last: 'knee-plank' },
    D: { quads: 'straight-leg-raise', pull: 'half-kneeling-row', hams: 'glute-bridge', shoulder: 'band-external-rotation', second: { quads: 'knee-extension-towel', hams: 'leg-curl' }, lead: 'hams', last: 'knee-plank' }
  }
];

/* what to reach for first when an exercise has to be replaced */
export const FIRST_CHOICE = {
  quads: ['goblet-squat', 'wall-squat', 'goblet-squat-staggered', 'wall-sit', 'goblet-squat-one-and-half', 'reverse-nordic', 'knee-extension-towel', 'straight-leg-raise', 'seated-leg-lift', 'single-leg-squat-wall'],
  hams: ['romanian-deadlift', 'deadlift', 'glute-bridge', 'romanian-deadlift-staggered', 'single-leg-bridge', 'heel-bridge', 'leg-curl', 'side-lying-leg-raise', 'clamshell', 'single-leg-rdl-wall'],
  pull: ['one-arm-row', 'half-kneeling-row', 'two-hand-row', 'seated-band-row'],
  push: ['floor-press', 'two-hand-floor-press', 'knee-push-up', 'band-floor-press'],
  shoulder: ['band-face-pull', 'band-external-rotation', 'face-down-squeeze', 'band-pull-apart', 'side-lying-external-rotation'],
  core: ['dead-bug', 'knee-plank']
};

/* if a whole group is out, which group fills in, best first; shoulder health comes before core */
export const FILL_IN = {
  quads: ['hams', 'core'], hams: ['quads', 'core'], pull: ['shoulder', 'core', 'hams', 'quads'],
  push: ['shoulder', 'core', 'hams', 'quads'], shoulder: ['core', 'hams', 'quads'], core: ['shoulder', 'hams', 'quads']
};
