/*
  Start and finish positions for every exercise.
  Each move gives a pose for any point t between 0 (start) and 1 (finish);
  hands and feet are placed first and the joints are solved to reach them,
  so feet stay planted and hands stay on the handle all the way through.
*/
import {
  LIMBS, add, sub, mul, unit, mix, swing, place, tilt, frameOf, UPRIGHT, rad, dot, len, reach,
  makeBody, camera, drawBody, stack, bellGroup, dumbbellGroup, bandGroup, thighBandGroups,
  rollGroup, padGroup, matSvg, wallSvg, backWallSvg, postSvg, weightPad, arrowSvg, angleSvg, guideSvg
} from './figure.js';
import { BOXES } from './boxes.js';

const { sin, cos, asin, PI } = Math;
const UP = [0, 0, 1];
const FLAT = { R: [-6, 7], L: [-6, 7] };
const HEEL = { R: [-6, 3], L: [-6, 3] };

/* kettlebell hanging straight down from a grip point */
const hang = (grip, s) => ({ c: add(grip, [0, 0, -15]), u: UP, s });

/* kettlebell hugged to the chest, hands on the sides of the handle */
function goblet(b0) {
  const c = place(b0.top, b0.C, [20.5, 0, -17]);
  const u = unit(add(mul(b0.C.u, 0.75), mul(UP, 0.5)));
  const at = k => add(c, add(mul(b0.C.l, 6.2 * k), mul(u, 10.6)));
  return { bell: { c, u, s: b0.C.l }, arms: { R: { grip: at(-1), pole: [0.1, 0.35, -1] }, L: { grip: at(1), pole: [0.1, 0.35, -1] } } };
}
const REST = { up: [0, 0.1, -1], fore: [0, 0.05, -1] };
const withGoblet = p => {
  const first = makeBody({ ...p, arms: { R: REST, L: REST } });
  const g = goblet(first);
  return { b: makeBody({ ...p, arms: g.arms }), bells: [g.bell], loads: [{ at: g.bell.c, kg: 12 }] };
};

/* straight arms hanging to a handle: x is how far forward the hands are, half is hand spacing */
const ARM = LIMBS.upperArm + LIMBS.forearm + LIMBS.grip - 0.4;
function dangle(b0, x, half) {
  const s = b0.arms.R.shoulder, dy = Math.abs(s[1]) - half, dx = s[0] - x;
  return s[2] - Math.sqrt(ARM * ARM - dx * dx - dy * dy);
}
const feet = (x, y, yaw) => ({ R: { foot: [x, -y], yaw }, L: { foot: [x, y], yaw } });

/* one kettlebell in both hands, or one in each hand, on straight arms */
function hinge(p, x, two) {
  const b0 = makeBody({ ...p, arms: { R: REST, L: REST } });
  const half = two ? 25 : 3.6, z = dangle(b0, x, half);
  const pole = [-0.6, 0.5, -0.2];
  const b = makeBody({ ...p, arms: { R: { grip: [x, -half, z], pole }, L: { grip: [x, half, z], pole } } });
  const bells = two ? [hang([x, -half, z], [1, 0, 0]), hang([x, half, z], [1, 0, 0])] : [hang([x, 0, z], [0, 1, 0])];
  return { b, bells, loads: bells.map(k => ({ at: k.c, kg: 12 })) };
}

/* lying face up: head to the left of the picture, knees to the right */
const BACK = { pelvis: [0, 0, 12], lean: -92.3 };
const FLOOR_ARM = { up: [-0.2, 0.36, -0.91], fore: [0.04, 0.12, -0.99] };

/* tall or leaning on the knees, tops of the feet flat on the mat */
const KNEE = 5.6;
const SHINS = {
  R: { ankle: [-41, -8.5, 5], pole: [1, 0, -1], plantar: 80 },
  L: { ankle: [-41, 8.5, 5], pole: [1, 0, -1], plantar: 80 }
};

const MOVES = {};

/* ---------- quads ---------- */

const squatPose = t => withGoblet({
  pelvis: mix([-1.5, 0, 88.2], [-21, 0, 55], t), lean: mix(2, 27, t), head: mix(0, -12, t),
  legs: feet(0, 14, 12)
});

MOVES['goblet-squat'] = {
  view: { az: 28, el: 9 }, mat: [-48, 48, -34, 34], pads: FLAT, foot: 'flat',
  pose: squatPose, arrows: [{ of: s => s.b.pelvis, shift: [-30, 0] }]
};

MOVES['goblet-squat-one-and-half'] = {
  ...MOVES['goblet-squat'],
  panels: [
    [0, '1. Stand'],
    [1, '2. Bottom', [{ of: s => s.b.pelvis, shift: [-30, 0], from: 0.96, to: 0.46 }]],
    [0.5, '3. Half-way, then down', [{ of: s => s.b.pelvis, shift: [-30, 0], from: 0.54, to: 1.04 }]]
  ],
  steps: [0, 1, 0.5, 1, 0]
};

MOVES['goblet-squat-staggered'] = {
  view: { az: 20, el: 9 }, mat: [-48, 48, -34, 34], pads: FLAT, foot: 'flat',
  pose: t => withGoblet({
    pelvis: mix([-1, 0, 87.6], [-22, 0, 58], t), lean: mix(2, 27, t), head: mix(0, -12, t),
    legs: { R: { foot: [8, -11], yaw: 8 }, L: { foot: [-7, 11], yaw: 8 } }
  }),
  arrows: [{ of: s => s.b.pelvis, shift: [-30, 0] }]
};

/* a wall on the far side of the figure */
const WALL_Y = 42.5;
const SIDE_WALL = { wall: [[-400, WALL_Y, 0], [400, WALL_Y, 0], [400, WALL_Y, 400], [-400, WALL_Y, 400]], edge: [[-400, WALL_Y, 0], [400, WALL_Y, 0]] };

MOVES['single-leg-squat-wall'] = {
  view: { az: 14, el: 8 }, mat: [-50, 50, -30, 40], back: SIDE_WALL,
  pads: { L: [-6, 7] }, foot: 'flat',
  pose: t => {
    const p = {
      pelvis: mix([-1, -4, 88.4], [-13, -4, 77], t), lean: mix(2, 18, t), head: mix(0, -8, t),
      legs: {
        L: { foot: [0, 3], yaw: 6 },
        R: { ankle: mix([15, -13, 21], [33, -13, 21], t), pole: [1, 0, 0.2], plantar: mix(-14, -4, t) }
      }
    };
    const b0 = makeBody({ ...p, arms: { R: REST, L: REST } }), s = b0.arms.R.shoulder;
    const g = [s[0] + 3, -26, 0]; g[2] = dangle(b0, g[0], 26);
    const b = makeBody({ ...p, arms: {
      R: { grip: g, pole: [-1, 0.2, 0] },
      L: { wrist: mix([24, 40, 106], [26, 40, 97], t), fingers: [0.55, 0.05, 0.8], pole: [-0.2, 0.5, -1] } } });
    const k = hang(g, [1, 0, 0]);
    return { b, bells: [k], loads: [{ at: k.c, kg: 6 }] };
  },
  arrows: [{ of: s => s.b.pelvis, shift: [-26, 0], from: -0.2, to: 1.2 }]
};

MOVES['wall-sit'] = {
  view: { az: 14, el: 8 }, mat: [-13, 74, -32, 32], pads: FLAT, foot: 'flat',
  back: { solid: [-13, -32, 32] },
  pose: t => {
    const p = { pelvis: mix([0, 0, 77.5], [0, 0, 57], t), lean: 0, head: 0, legs: feet(40, 11, 6) };
    const c = add(p.pelvis, [22, 0, 14.2]), u = unit([-0.18, 0, 1]);
    const at = k => add(c, add([0, 6.2 * k, 0], mul(u, 10.6)));
    const b = makeBody({ ...p, arms: { R: { grip: at(-1), pole: [-0.3, 0.45, -1] }, L: { grip: at(1), pole: [-0.3, 0.45, -1] } } });
    return { b, bells: [{ c, u, s: [0, 1, 0] }], loads: [] };
  },
  arrows: [{ of: s => s.b.top, shift: [52, 12], from: 0, to: 1.3 }]
};

/* with no kettlebell the hands rest on the thighs */
MOVES['wall-sit'].bare = t => {
  const p = { pelvis: mix([0, 0, 77.5], [0, 0, 57], t), lean: 0, head: 0, legs: feet(40, 11, 6) };
  const l = makeBody({ ...p, arms: { R: REST, L: REST } }).legs;
  const rest = k => {
    const { hip, knee } = l[k], th = unit(sub(knee, hip)), up = unit([-th[2], 0, th[0]]);
    return { wrist: add(mix(hip, knee, 0.52), mul(up, 9.4)), fingers: th, pole: [-0.5, 0.5, -0.6] };
  };
  return { b: makeBody({ ...p, arms: { R: rest('R'), L: rest('L') } }) };
};

MOVES['wall-squat'] = {
  view: { az: 16, el: 8 }, mat: [-13, 74, -32, 32], pads: FLAT, foot: 'flat', back: { solid: [-13, -32, 32] },
  pose: t => withGoblet({ pelvis: mix([0, 0, 77.5], [0, 0, 58], t), lean: 0, head: 0, legs: feet(40, 11, 6) }),
  arrows: [{ of: s => s.b.top, shift: [50, -2], from: 0, to: 1.5 }]
};

MOVES['reverse-nordic'] = {
  line: 'always',
  view: { az: 16, el: 9 }, mat: [-72, 34, -30, 30], foot: 'laces',
  pose: t => {
    const a = mix(0, 32, t), r = rad(a);
    const p = { pelvis: [-LIMBS.thigh * sin(r), 0, KNEE + LIMBS.thigh * cos(r)], lean: -a, head: mix(0, 8, t), legs: SHINS };
    const b0 = makeBody({ ...p, arms: { R: REST, L: REST } });
    const on = v => place(b0.top, b0.C, v);
    return { b: makeBody({ ...p, arms: {
      R: { wrist: on([15, 2, -20]), fingers: mul(b0.C.l, 1), pole: [0, 0.7, -1] },
      L: { wrist: on([19, -1, -23]), fingers: mul(b0.C.l, -1), pole: [0, 0.7, -1] } } }) };
  },
  arrows: [{ of: s => s.b.top, shift: [-16, -14] }]
};

const BENT_LEG = { foot: [38, 9], yaw: 4 };

MOVES['straight-leg-raise'] = {
  view: { az: 12, el: 12 }, mat: [-86, 98, -30, 30], foot: 'none', cuffs: { R: true },
  pose: t => ({ b: makeBody({ ...BACK, head: 0,
    legs: { R: { flex: mix(-6.4, 42, t), out: 2, knee: 0, plantar: 0 }, L: BENT_LEG },
    arms: { R: FLOOR_ARM, L: FLOOR_ARM } }) }),
  arrows: [{ of: s => s.b.legs.R.ankle, shift: [22, 0] }]
};

MOVES['knee-extension-towel'] = {
  view: { az: 12, el: 12 }, mat: [-86, 98, -30, 30], foot: 'none', cuffs: { R: true },
  pose: t => ({ b: makeBody({ ...BACK, head: 0,
    legs: { R: { flex: 12.2, out: 0, knee: mix(38, 1, t), plantar: 0 }, L: BENT_LEG },
    arms: { R: FLOOR_ARM, L: FLOOR_ARM } }),
    rolls: [{ c: [40.5, -8.5, 8.5], r: 8.5, half: 12, bias: 3 }] }),
  arrows: [{ of: s => s.b.legs.R.ankle, shift: [22, 0] }]
};

MOVES['seated-leg-lift'] = {
  view: { az: 14, el: 10 }, mat: [-12, 104, -32, 32], foot: 'none', cuffs: { R: true }, back: { solid: [-12, -32, 32] },
  pose: t => {
    const hand = k => ({ wrist: [6, 25 * k, 3.4], fingers: [1, 0, -0.05], pole: [-1, 0.3, 0] });
    return { b: makeBody({ pelvis: [0, 0, 10], lean: 0, head: 0, girdle: { R: [0, 0, -2], L: [0, 0, -2] },
      legs: { R: { flex: mix(87.4, 102, t), out: 1, knee: 0, plantar: 0 }, L: { foot: [37, 9], yaw: 4 } },
      arms: { R: hand(-1), L: hand(1) } }) };
  },
  arrows: [{ of: s => s.b.legs.R.ankle, shift: [20, 0], from: 0, to: 1.25 }]
};

/* one kettlebell at one side, like a suitcase; the other arm is free */
function suitcase(p, x, y, free) {
  const b0 = makeBody({ ...p, arms: { R: REST, L: REST } }), g = [x, -y, dangle(b0, x, y)];
  const b = makeBody({ ...p, arms: { R: { grip: g, pole: [-1, 0.2, 0] }, L: free(b0, g) } }), k = hang(g, [1, 0, 0]);
  return { b, bells: [k], loads: [{ at: k.c, kg: 12 }] };
}

MOVES['suitcase-squat'] = {
  view: { az: 28, el: 9 }, mat: [-48, 48, -42, 34], pads: FLAT, foot: 'flat',
  pose: t => suitcase({
    pelvis: mix([-1, 0, 88.2], [-20, 0, 56], t), lean: mix(1, 31, t), head: mix(0, -14, t), legs: feet(0, 13, 12)
  }, mix(1.5, 7, t), 28, () => ({ up: swing([0.08, 0.16, -1], [0.66, 0.26, -0.72], t), fore: swing([0.14, 0.1, -1], [0.9, 0.1, -0.42], t) })),
  arrows: [{ of: s => s.b.pelvis, shift: [-30, 0] }]
};

/* lying on the back with the band round the middle of one foot */
MOVES['band-leg-press'] = {
  view: { az: 14, el: 13 }, mat: [-86, 98, -34, 34], foot: 'arch-one',
  pose: t => {
    const ankle = mix([34, -8.5, 47], [64, -8.5, 61.5], t);
    const arm = { up: [-0.16, 0.36, -0.92], fore: [0.92, -0.02, -0.4], fist: true };
    const b = makeBody({ ...BACK, head: 0, legs: { R: { ankle, pole: [-0.5, 0, 1], plantar: 0 }, L: BENT_LEG }, arms: { R: arm, L: arm } });
    const f = b.legs.R, edge = k => add(f.ankle, add(add(mul(f.toeDir, 3.5), mul(f.dorsal, -7.6)), [0, 4.2 * k, 0]));
    return { b, bands: [
      { points: [b.arms.R.hand, edge(-1)], width: 3, bias: -12 },
      { points: [b.arms.L.hand, edge(1)], width: 3, bias: 14 },
      { points: [edge(-1), edge(1)], width: 5, bias: -6 }] };
  },
  arrows: [{ of: s => s.b.legs.R.ankle, shift: [4, -26], from: 0, to: 1.1, straight: true }]
};

/* ---------- hamstrings and glutes ---------- */

const deadliftPose = two => t => hinge({
  pelvis: mix([-25, 0, two ? 59.6 : 58.2], [-1, 0, 88.4], t), lean: mix(60, 0, t), head: mix(-32, 0, t),
  legs: two ? feet(0, 10, 8) : feet(0, 14, 12)
}, two ? mix(4, 3, t) : mix(4, 13, t), two);

MOVES['deadlift'] = {
  view: { az: 42, el: 11 }, mat: [-52, 48, -36, 36], pads: FLAT, foot: 'flat',
  pose: deadliftPose(false), arrows: [{ of: s => s.b.pelvis, shift: [-26, 0] }]
};
MOVES['deadlift-two'] = { ...MOVES['deadlift'], variantOf: 'deadlift', view: { az: 42, el: 11 }, pose: deadliftPose(true) };

const rdlPose = two => t => hinge({
  pelvis: mix([-1, 0, 88.6], [-23, 0, 83.4], t), lean: mix(0, 68, t), head: mix(0, -28, t),
  legs: feet(0, 10, 7)
}, two ? mix(3, 14, t) : mix(13, 15.5, t), two);

MOVES['romanian-deadlift'] = {
  view: { az: 20, el: 8 }, mat: [-52, 48, -34, 34], pads: FLAT, foot: 'flat',
  pose: rdlPose(false), arrows: [{ of: s => s.b.pelvis, shift: [-20, 4], from: 0, to: 1.1 }]
};
MOVES['romanian-deadlift-two'] = { ...MOVES['romanian-deadlift'], variantOf: 'romanian-deadlift', view: { az: 34, el: 10 }, pose: rdlPose(true) };

MOVES['romanian-deadlift-staggered'] = {
  view: { az: 20, el: 8 }, mat: [-54, 50, -34, 34], pads: FLAT, foot: 'flat',
  pose: t => hinge({
    pelvis: mix([1, 0, 87.6], [-17, 0, 83], t), lean: mix(0, 66, t), head: mix(0, -28, t),
    legs: { R: { foot: [8, -10], yaw: 7 }, L: { foot: [-7, 10], yaw: 7 } }
  }, mix(18, 23.5, t), false),
  arrows: [{ of: s => s.b.pelvis, shift: [-22, 4], from: 0, to: 1.15 }]
};

MOVES['suitcase-deadlift'] = {
  view: { az: 42, el: 11 }, mat: [-52, 48, -42, 36], pads: FLAT, foot: 'flat',
  pose: t => suitcase({
    pelvis: mix([-25, 0, 59.6], [-1, 0, 88.4], t), lean: mix(60, 0, t), head: mix(-32, 0, t), legs: feet(0, 10, 8)
  }, mix(4, 3, t), 25, (b0, g) => ({ wrist: [g[0], 24, g[2] + 7.6], fingers: [0.05, 0, -1], pole: [-0.6, 0.5, -0.2] })),
  arrows: [{ of: s => s.b.pelvis, shift: [-26, 0] }]
};

/* hips move back over the shins, knees and tops of the feet stay on the mat */
MOVES['kneeling-hip-hinge'] = {
  view: { az: 16, el: 9 }, mat: [-72, 42, -30, 30], foot: 'laces',
  pose: t => {
    const a = rad(mix(0, 50, t));
    return withGoblet({ pelvis: [-LIMBS.thigh * sin(a), 0, KNEE + LIMBS.thigh * cos(a)], lean: mix(0, 44, t), head: mix(0, -22, t), legs: SHINS });
  },
  arrows: [{ of: s => s.b.pelvis, shift: [-24, -6], from: 0.05, to: 1 }]
};

MOVES['single-leg-rdl-wall'] = {
  view: { az: 10, el: 8 }, mat: [-60, 56, -30, 40], back: SIDE_WALL,
  pads: { L: [-6, 7] }, foot: 'flat',
  pose: t => {
    const p = {
      pelvis: mix([-1, -4, 88.6], [-18, -4, 84.4], t), lean: mix(3, 62, t), head: mix(0, -26, t),
      legs: { L: { foot: [0, 3], yaw: 5 }, R: { flex: mix(21, 5, t), out: 2, knee: mix(52, 9, t), plantar: mix(-24, 0, t) } }
    };
    const b0 = makeBody({ ...p, arms: { R: REST, L: REST } });
    const x = mix(3, 17, t), y = mix(30, 17, t), g = [x, -y, 0];
    const s = b0.arms.R.shoulder;
    g[2] = s[2] - Math.sqrt(ARM * ARM - (s[0] - x) ** 2 - (s[1] + y) ** 2);
    const b = makeBody({ ...p, arms: {
      R: { grip: g, pole: [-1, 0.2, 0] },
      L: { wrist: mix([24, 40, 106], [44, 40, 86], t), fingers: [0.75, 0.05, 0.6], pole: [-0.3, 0.6, -1] } } });
    const k = hang(g, [1, 0.25, 0]);
    return { b, bells: [k], loads: [{ at: k.c, kg: 8 }] };
  },
  arrows: [{ of: s => s.b.legs.R.ankle, shift: [-16, -4], from: 0.12, to: 0.94 }]
};

/* hips lift while the shoulders stay put */
const bridgeBody = (t, extra) => {
  const a = mix(2.3, 24.6, t), r = rad(a);
  return { pelvis: [-49 + LIMBS.trunk * cos(r), 0, 10 + LIMBS.trunk * sin(r)], lean: -90 - a, head: a - 2.3, ...extra };
};

MOVES['glute-bridge'] = {
  line: 'end',
  view: { az: 14, el: 11 }, mat: [-86, 66, -32, 32], pads: HEEL, foot: 'heel',
  pose: t => {
    const p = bridgeBody(t, { legs: feet(34, 9.5, 4) });
    const b0 = makeBody({ ...p, arms: { R: REST, L: REST } });
    const c = place(b0.pelvis, b0.F, [18.4, 0, 8]), u = unit(add(mul(b0.F.u, 0.95), mul(b0.F.f, 0.3)));
    const at = k => add(c, add([0, 6.2 * k, 0], mul(u, 10.6)));
    const pole = [-0.8, 0.8, 0];
    return { b: makeBody({ ...p, arms: { R: { grip: at(-1), pole }, L: { grip: at(1), pole } } }),
      bells: [{ c, u, s: [0, 1, 0] }], thighBand: true };
  },
  arrows: [{ of: s => s.b.pelvis, shift: [-2, -44], from: 0, to: 1.05 }]
};

/* with no kettlebell the arms rest on the mat */
MOVES['glute-bridge'].bare = t => {
  const hand = k => ({ wrist: [3.5, 25 * k, 3], fingers: [1, 0, 0], pole: [-0.6, 0.8, 0] });
  return { b: makeBody(bridgeBody(t, { legs: feet(34, 9.5, 4), arms: { R: hand(-1), L: hand(1) } })), thighBand: true };
};

MOVES['single-leg-bridge'] = {
  line: 'end',
  view: { az: 14, el: 11 }, mat: [-86, 80, -32, 32], pads: { R: [-6, 3] }, foot: 'heel',
  pose: t => {
    const flat = k => ({ wrist: [3.5, 25 * k, 3], fingers: [1, 0, 0], pole: [-0.6, 0.8, 0] });
    const p = bridgeBody(t, { arms: { R: flat(-1), L: flat(1) } });
    const near = { foot: [34, -8], yaw: 2 };
    const b0 = makeBody({ ...p, legs: { R: near, L: { flex: 40 } } }), l = b0.legs.R;
    const d = unit(sub(l.knee, l.hip));
    const far = { ankle: add(b0.legs.L.hip, mul([d[0], 0.02, d[2]], LIMBS.thigh + LIMBS.shank - 0.3)), pole: [-d[2], 0, d[0]], plantar: 0 };
    return { b: makeBody({ ...p, legs: { R: near, L: far } }) };
  },
  arrows: [{ of: s => s.b.pelvis, shift: [-19, -24], from: 0, to: 1.05 }]
};

MOVES['heel-bridge'] = {
  line: 'end',
  view: { az: 14, el: 11 }, mat: [-86, 98, -32, 32], pads: { R: [-6, 3], L: [-6, 3] }, foot: 'heel', toesUp: true,
  pose: t => {
    const a = mix(2.3, 16, t), r = rad(a), hand = k => ({ wrist: [3.5, 25 * k, 3], fingers: [1, 0, 0], pole: [-0.6, 0.8, 0] });
    const leg = k => ({ ankle: [70, 9 * k, 9], pole: [0, 0, 1], plantar: 0 });
    return { b: makeBody({ pelvis: [-49 + LIMBS.trunk * cos(r), 0, 10 + LIMBS.trunk * sin(r)], lean: -90 - a, head: a - 2.3,
      legs: { R: leg(-1), L: leg(1) }, arms: { R: hand(-1), L: hand(1) } }) };
  },
  arrows: [{ of: s => s.b.pelvis, shift: [-14, -22], from: 0, to: 1.5 }]
};

const FACE_DOWN = { pelvis: [0, 0, 9.6], lean: 87.9 };
const SIDE_ARM_DOWN = { up: [0.24, 0.26, -0.93], fore: [0.02, 0.06, -1] };

MOVES['leg-curl'] = {
  view: { az: 12, el: 12 }, mat: [-100, 88, -30, 30], foot: 'laces', cuffs: { R: true },
  pose: t => ({ b: makeBody({ ...FACE_DOWN, head: -14,
    legs: { R: { flex: 3.6, knee: mix(5, 98, t), plantar: mix(76, 20, t) }, L: { flex: 3.6, knee: 5, plantar: 76 } },
    arms: { R: SIDE_ARM_DOWN, L: SIDE_ARM_DOWN } }),
    padsUnder: [{ c: [77, 0, 2.4], size: [8, 11, 2.4], bias: 6 }] }),
  arrows: [{ of: s => s.b.legs.R.ankle, shift: [-10, -10] }]
};

MOVES['face-down-leg-lift'] = {
  view: { az: 12, el: 12 }, mat: [-100, 88, -30, 30], foot: 'laces', cuffs: { R: true },
  pose: t => ({ b: makeBody({ ...FACE_DOWN, head: -14,
    legs: { R: { flex: mix(3.6, -14, t), knee: mix(5, 1, t), plantar: mix(76, 52, t) }, L: { flex: 3.6, knee: 5, plantar: 76 } },
    arms: { R: SIDE_ARM_DOWN, L: SIDE_ARM_DOWN } }),
    padsUnder: [{ c: [77, 0, 2.4], size: [8, 11, 2.4], bias: 6 }] }),
  arrows: [{ of: s => s.b.legs.R.ankle, shift: [-20, 0], from: 0, to: 1.05 }]
};

/* lying on one side, facing the reader */
const onSide = headRight => frameOf([0, -1, 0], [headRight ? 1 : -1, 0, 0]);
/* lower hand tucked under the cheek, not stretched past the head */
const LOWER_ARM = { up: [1, 0.04, -0.12], fore: [-0.62, -0.1, 0.78] };

MOVES['side-lying-leg-raise'] = {
  view: { az: -16, el: 21 }, mat: [-88, 96, -50, 28], foot: 'none', cuffs: { L: true },
  pose: t => ({ b: makeBody({ frame: onSide(false), pelvis: [0, 0, 16.6], lean: 0, head: 0,
    girdle: { R: [7, -7.5, 0] },
    legs: { L: { flex: -2, out: mix(-7, 30, t), knee: 0, plantar: 0 }, R: { flex: 44, out: 3, knee: 88, plantar: 10 } },
    arms: { R: LOWER_ARM, L: { wrist: [-27, -25, 3], fingers: [-0.6, -0.8, 0], poleWorld: [0.7, 0.2, 1] } } }),
    padsUnder: [{ c: [-70, 0, 4.6], size: [11, 11, 4.6], bias: 8 }] }),
  arrows: [{ of: s => s.b.legs.L.ankle, shift: [20, 0] }]
};

MOVES['clamshell'] = {
  view: { az: -14, el: 20 }, mat: [-88, 84, -52, 30], foot: 'none',
  pose: t => {
    const w = rad(mix(-4, 52, t));
    return { b: makeBody({ frame: onSide(false), pelvis: [0, 0, 16.6], lean: 0, head: 0,
      girdle: { R: [7, -7.5, 0] },
      legs: { R: { flex: 46, out: 3, knee: 92, plantar: 0 }, L: { ankle: [58, -2, 15.4], pole: [0, -cos(w), sin(w)], plantar: 0 } },
      arms: { R: LOWER_ARM, L: { wrist: [-27, -25, 3], fingers: [-0.6, -0.8, 0], poleWorld: [0.7, 0.2, 1] } } }),
      thighBand: true, padsUnder: [{ c: [-70, 0, 4.6], size: [11, 11, 4.6], bias: 8 }] };
  },
  arrows: [{ of: s => s.b.legs.L.knee, shift: [-4, -14], from: 0, to: 1.05 }]
};

/* ---------- pull ---------- */

MOVES['one-arm-row'] = {
  view: { az: 16, el: 8 }, mat: [-48, 54, -34, 34], pads: FLAT, foot: 'flat',
  pose: t => {
    const p = { pelvis: [-17, 0, 78], lean: 52, head: -22, legs: { R: { foot: [-12, -10], yaw: 8 }, L: { foot: [16, 9], yaw: 6 } } };
    const b0 = makeBody({ ...p, arms: { R: REST, L: REST } }), l = b0.legs.L;
    const th = unit(sub(l.knee, l.hip)), n = unit([-th[2], 0, th[0]]);
    const on = add(mix(l.hip, l.knee, 0.66), mul(n, 8.6));
    const x0 = 20, g0 = [x0, -19, dangle(b0, x0, 19)], g1 = [-3.5, -26.5, 67];
    const g = add(mix(g0, g1, t), mul([3.5, -6, 0], sin(PI * t)));
    const b = makeBody({ ...p, arms: {
      R: { grip: g, pole: [-1, 0.12, -0.1] },
      L: { wrist: on, fingers: th, pole: [-0.5, 0.9, 0] } } });
    const k = hang(g, [1, 0.15, 0]);
    return { b, bells: [k], loads: [{ at: k.c, kg: 12 }] };
  },
  arrows: [{ of: s => s.b.arms.R.elbow, shift: [-22, -27], from: 0.05, to: 1 }]
};

MOVES['two-hand-row'] = {
  view: { az: 18, el: 8 }, mat: [-50, 50, -34, 34], pads: FLAT, foot: 'flat',
  pose: t => {
    const p = { pelvis: [-22, 0, 81.4], lean: 57, head: -24, legs: feet(0, 10, 8) };
    const b0 = makeBody({ ...p, arms: { R: REST, L: REST } });
    const g0 = [17, 0, dangle(b0, 17, 4.2)], g = mix(g0, [6.5, 0, 74], t), pole = [-1, 0.25, -0.1];
    const b = makeBody({ ...p, arms: { R: { grip: add(g, [0, -4.2, 0]), pole }, L: { grip: add(g, [0, 4.2, 0]), pole } } });
    const k = hang(g, [0, 1, 0]);
    return { b, bells: [k], loads: [{ at: k.c, kg: 12 }] };
  },
  arrows: [{ of: s => s.b.arms.R.elbow, shift: [-22, -27], from: 0.05, to: 1 }]
};

/* one knee down with the top of that foot flat, the other foot flat in front */
MOVES['half-kneeling-row'] = {
  view: { az: 16, el: 9 }, mat: [-66, 62, -36, 34], pads: { L: [-6, 7] }, foot: 'half',
  pose: t => {
    const a = rad(12);
    const p = { pelvis: [-LIMBS.thigh * sin(a), 0, KNEE + LIMBS.thigh * cos(a)], lean: 36, head: -16,
      legs: { R: SHINS.R, L: { foot: [33, 10], yaw: 5 } } };
    const b0 = makeBody({ ...p, arms: { R: REST, L: REST } }), l = b0.legs.L;
    const th = unit(sub(l.knee, l.hip)), n = unit([-th[2], 0, th[0]]);
    const on = add(mix(l.hip, l.knee, 0.72), mul(n, 8.4));
    const g0 = [21, -19, dangle(b0, 21, 19)], g1 = [-3, -26.5, 45], g = add(mix(g0, g1, t), mul([2, -3, 0], sin(PI * t)));
    const b = makeBody({ ...p, arms: { R: { grip: g, pole: [-1, 0.12, -0.1] }, L: { wrist: on, fingers: th, pole: [-0.6, 0.8, 0] } } });
    return { b, bells: [hang(g, [1, 0.15, 0])] };
  },
  arrows: [{ of: s => s.b.arms.R.elbow, shift: [-21, -20], from: 0.05, to: 1 }]
};

/* sitting tall with the band round the middle of both feet */
MOVES['seated-band-row'] = {
  view: { az: 20, el: 13 }, mat: [-34, 102, -36, 36], foot: 'arch',
  pose: t => {
    const leg = k => ({ ankle: [73, 9 * k, 9], pole: [0, 0, 1], plantar: 0 });
    const g = k => mix([56.5, 10.5 * k, 37], [15, 19.5 * k, 33], t);
    const b = makeBody({ pelvis: [0, 0, 10], lean: 0, head: 0, legs: { R: leg(-1), L: leg(1) },
      arms: { R: { grip: g(-1), pole: [-1, 0.15, -0.6] }, L: { grip: g(1), pole: [-1, 0.15, -0.6] } } });
    const edge = k => { const f = b.legs[k < 0 ? 'R' : 'L']; return add(f.ankle, add(add(mul(f.toeDir, 3.5), mul(f.dorsal, -7.6)), [0, 4.2 * k, 0])); };
    return { b, bands: [
      { points: [b.arms.R.hand, edge(-1)], width: 3, bias: -30 },
      { points: [b.arms.L.hand, edge(1)], width: 3, bias: 12 },
      { points: [edge(-1), edge(1)], width: 5, bias: 14 }] };
  },
  arrows: [{ of: s => s.b.arms.R.hand, shift: [6, -25], from: 0, to: 0.66, straight: true }]
};

/* the same place and band, one arm at a time, while the chest stays square */
MOVES['one-arm-band-row'] = {
  view: { az: 20, el: 13 }, mat: [-34, 102, -36, 36], foot: 'arch',
  pose: t => {
    const leg = k => ({ ankle: [73, 9 * k, 9], pole: [0, 0, 1], plantar: 0 }), p = { pelvis: [0, 0, 10], lean: 0, head: 0, legs: { R: leg(-1), L: leg(1) } };
    const l = makeBody({ ...p, arms: { R: REST, L: REST } }).legs.L, th = unit(sub(l.knee, l.hip)), n = unit([-th[2], 0, th[0]]);
    const b = makeBody({ ...p, arms: {
      R: { grip: mix([56.5, -8, 37], [15, -19.5, 33], t), pole: [-1, 0.15, -0.6] },
      L: { wrist: add(mix(l.hip, l.knee, 0.72), mul(n, 8.2)), fingers: th, pole: [-0.5, 0.7, -0.6] } } });
    const edge = k => { const f = b.legs[k < 0 ? 'R' : 'L']; return add(f.ankle, add(add(mul(f.toeDir, 3.5), mul(f.dorsal, -7.6)), [0, 4.2 * k, 0])); };
    return { b, bands: [
      { points: [b.arms.R.hand, edge(-1)], width: 3, bias: -30 },
      { points: [b.arms.R.hand, edge(1)], width: 3, bias: 12 },
      { points: [edge(-1), edge(1)], width: 5, bias: 14 }] };
  },
  arrows: [{ of: s => s.b.arms.R.hand, shift: [6, -25], from: 0, to: 0.66, straight: true }]
};

/* ---------- push ---------- */

MOVES['floor-press'] = {
  view: { az: 22, el: 38 }, mat: [-86, 66, -52, 34], foot: 'none',
  above: { t: 0, view: { az: 0, el: 88 }, angle: s => ({ at: s.b.arms.R.shoulder, a: [1, 0, 0], b: sub(s.b.arms.R.elbow, s.b.arms.R.shoulder), text: '45°' }) },
  pose: t => {
    const s = [-49, -17, 10];
    const elbow0 = add(s, mul(unit([0.69, -0.69, -0.2]), LIMBS.upperArm));
    const g = mix(add(elbow0, [0, 0, 32]), [-47.5, -18, 71.4], t);
    const b = makeBody({ ...BACK, head: 0, legs: feet(38, 11, 6),
      arms: { R: { grip: g, pole: [-0.2, 0.7, -0.7] }, L: FLOOR_ARM } });
    const a = b.arms.R, d = unit(sub(a.hand, a.elbow)), q0 = [-0.72, -0.7, 0];
    const q = unit(sub(q0, mul(d, dot(q0, d))));
    const c = add(g, add(mul(q, 10.3), mul(d, -10.9)));
    return { b, bells: [{ c, u: sub(g, c), s: [d[1] * q[2] - d[2] * q[1], d[2] * q[0] - d[0] * q[2], d[0] * q[1] - d[1] * q[0]] }] };
  },
  arrows: [{ of: s => s.b.arms.R.hand, shift: [19, -2], from: 0.5, to: 1.15 }]
};

const PRESS_45 = { view: { az: 0, el: 88 }, angle: s => ({ at: s.b.arms.R.shoulder, a: [1, 0, 0], b: sub(s.b.arms.R.elbow, s.b.arms.R.shoulder), text: '45°' }) };

MOVES['two-hand-floor-press'] = {
  view: { az: 20, el: 30 }, mat: [-86, 66, -44, 40], foot: 'none', above: { t: 0, ...PRESS_45 },
  pose: t => {
    const c = mix([-38, 0, 31.2], [-47, 0, 59.6], t);
    const arm = k => ({ grip: add(c, [0, 6.2 * k, 10.6]), poleWorld: [0.42, 0.91 * k, 0] });
    return { b: makeBody({ ...BACK, head: 0, legs: feet(38, 11, 6), arms: { R: arm(-1), L: arm(1) } }), bells: [{ c, u: UP, s: [0, 1, 0] }] };
  },
  arrows: [{ of: s => s.bells[0].c, shift: [23, -4], from: 0.1, to: 1.05 }]
};

MOVES['band-floor-press'] = {
  view: { az: 22, el: 32 }, mat: [-86, 66, -48, 48], foot: 'none', above: { t: 0, ...PRESS_45 },
  pose: t => {
    const arm = k => {
      const e = add([-49, 17 * k, 10], mul(unit([0.69, 0.69 * k, -0.2]), LIMBS.upperArm));
      return { grip: mix(add(e, [0, 0, 32]), [-47.5, 15 * k, 71.3], t), pole: [-0.2, 0.7, -0.7] };
    };
    const b = makeBody({ ...BACK, head: 0, legs: feet(38, 11, 6), arms: { R: arm(-1), L: arm(1) } });
    const side = k => [-38, 18 * k, 1.4];
    return { b, bands: [
      { points: [b.arms.R.hand, side(-1)], width: 3, bias: -2 },
      { points: [b.arms.L.hand, side(1)], width: 3, bias: 4 },
      { points: [side(-1), side(1)], width: 5, bias: 30 }] };
  },
  arrows: [{ of: s => s.b.arms.R.hand, shift: [17, 2], from: 0.35, to: 1.1 }]
};

/* sitting tall, the band flat across the back and under the arms */
MOVES['seated-band-press'] = {
  view: { az: 26, el: 12 }, mat: [-34, 106, -40, 40], foot: 'none',
  above: { t: 0, caption: 'From the front', view: { az: 66, el: 13 }, angle: s => ({ at: s.b.arms.R.shoulder, a: [0, 0, -1], b: sub(s.b.arms.R.elbow, s.b.arms.R.shoulder), text: '45°' }) },
  pose: t => {
    const top = add(SEATED.pelvis, [0, 0, LIMBS.trunk]);
    const arm = k => {
      const s = add(top, [0, LIMBS.shoulder * k, 0]), e = add(s, mul(unit([-0.24, 0.69 * k, -0.69]), LIMBS.upperArm));
      return { grip: mix(add(e, [31.8, -2.5 * k, 2]), add(s, [60.4, -6 * k, -7]), t), pole: [-0.3, 0.7, -0.7] };
    };
    const b = makeBody({ ...SEATED, arms: { R: arm(-1), L: arm(1) } });
    const on = (x, y) => place(b.top, b.C, [x, y, -15]);
    return { b, bands: [
      { points: [b.arms.R.hand, on(4, -18.6), on(-6, -16), on(-10.2, -8)], width: 3.4, bias: -9 },
      { points: [b.arms.L.hand, on(4, 18.6), on(-6, 16), on(-10.2, 8), on(-10.2, -8)], width: 3.4, bias: 22 }] };
  },
  arrows: [{ of: s => s.b.arms.R.hand, shift: [2, -15], from: 0, to: 1, straight: true }]
};

MOVES['knee-push-up'] = {
  line: 'always',
  view: { az: 18, el: 13 }, mat: [-70, 128, -36, 36], foot: 'laces',
  above: { t: 1, view: { az: 0, el: 88 }, angle: s => ({ at: s.b.arms.R.shoulder, a: [-1, 0, 0], b: sub(s.b.arms.R.elbow, s.b.arms.R.shoulder), text: '45°' }) },
  pose: t => {
    const a = mix(34, 9.6, t), r = rad(a);
    const b = makeBody({ pelvis: [LIMBS.thigh * cos(r), 0, KNEE + LIMBS.thigh * sin(r)], lean: 90 - a, head: -12, legs: SHINS,
      arms: { R: { wrist: [80, -26, 3.4], fingers: [1, 0, -0.1], pole: [-0.15, 0.72, -0.7] },
        L: { wrist: [80, 26, 3.4], fingers: [1, 0, -0.1], pole: [-0.15, 0.72, -0.7] } } });
    return { b };
  },
  arrows: [{ of: s => s.b.top, shift: [38, -10], from: 0, to: 1 }]
};

/* ---------- core ---------- */

MOVES['dead-bug'] = {
  view: { az: 12, el: 12 }, mat: [-86, 98, -30, 30], foot: 'none',
  pose: t => ({ b: makeBody({ ...BACK, head: 0,
    legs: { R: { flex: mix(92, 11, t), out: 0, knee: mix(90, 4, t), plantar: 0 }, L: { flex: 92, out: 0, knee: 90, plantar: 0 } },
    arms: { R: { up: [1, 0, 0], fore: [1, 0, 0] }, L: { up: [1, 0, 0], fore: [1, 0, 0] } } }) }),
  arrows: [{ of: s => s.b.legs.R.ankle, shift: [10, -12], from: 0.05, to: 0.95 }]
};

MOVES['knee-plank'] = {
  line: 'end',
  view: { az: 14, el: 11 }, mat: [-70, 132, -32, 32], foot: 'laces',
  pose: t => {
    const g = rad(mix(8.2, 18.3, t)), hip = [LIMBS.thigh * cos(g), 0, KNEE + LIMBS.thigh * sin(g)];
    const beta = asin((34 - hip[2]) / LIMBS.trunk), sx = hip[0] + LIMBS.trunk * cos(beta);
    const arm = k => ({ wrist: [sx + 25, 15.5 * k, 3.6], fingers: [1, -0.1 * k, 0], poleWorld: [-1, 0.1 * k, -1] });
    return { b: makeBody({ pelvis: hip, lean: 90 - beta * 180 / PI, head: -4, legs: SHINS, arms: { R: arm(-1), L: arm(1) } }) };
  },
  arrows: [{ of: s => s.b.pelvis, shift: [-2, -26], from: -0.5, to: 1.9 }]
};

/*
  On one side, propped on the forearm. The lower knee and the elbow stay where they are; the thighs lift,
  and the trunk turns until the shoulder is an upper arm's length from the elbow.
*/
MOVES['side-plank-lift'] = {
  line: 'end', along: b => [b.top, b.pelvis, mix(b.legs.R.knee, b.legs.L.knee, 0.5)],
  view: { az: 26, el: 18 }, mat: [-88, 62, -44, 58], foot: 'none',
  pose: t => {
    const K = [41, 0, 5.2], E = [-45.3, 0, 3.7], a = rad(mix(6, 24, t)), H = [K[0] - LIMBS.thigh * cos(a), 0, K[2] + LIMBS.thigh * sin(a)];
    const S = reach(H, E, Math.hypot(LIMBS.trunk, LIMBS.shoulder - LIMBS.hip), LIMBS.upperArm, UP).mid, d = sub(S, H);
    const w = Math.atan2(d[2], -d[0]) + Math.atan2(LIMBS.shoulder - LIMBS.hip, LIMBS.trunk), F = frameOf([0, -1, 0], [-cos(w), 0, sin(w)]);
    const leg = (z, hip) => { const foot = [K[0], 40.8, 4.4 + z]; return { ankle: foot, pole: sub(add(K, [0, 0, z]), mix(hip, foot, 0.5)), plantar: 30 }; };
    const pelvis = add(H, mul(F.l, LIMBS.hip));
    return { b: makeBody({ frame: F, pelvis, lean: 0, head: 0,
      legs: { R: leg(0, H), L: leg(10.6, add(H, mul(F.l, 2 * LIMBS.hip))) },
      arms: { R: { wrist: add(E, [-13, -21.2, 0]), fingers: [-0.52, -0.85, 0], poleWorld: [0, 1, -1] },
        L: { wrist: add(pelvis, add(mul(F.l, 17), mul(F.u, 3))), fingers: add(mul(F.u, -1), mul(F.f, 0.35)), pole: [0.5, 1, 0] } } }) };
  },
  arrows: [{ of: s => s.b.pelvis, shift: [0, -30], from: 0, to: 1.4, straight: true }]
};

/* on the back with hips and knees bent to 90 degrees; the hips roll and the knees go with them, one side and then the other */
MOVES['knee-drops'] = {
  view: { az: 100, el: 56 }, mat: [-88, 34, -58, 58], foot: 'none', steps: [0, 1, 0, -1, 0], even: true,
  panels: [[0, 'Start'], [1, 'One side'], [-1, 'Other side']],
  pose: t => {
    const arm = { up: [-0.21, 0.68, -0.7], fore: [-0.03, 0.72, -0.69] }, leg = { flex: 92, out: 0, knee: 90, plantar: 0 }, rise = 1.6 * Math.abs(t);
    return { b: makeBody({ ...BACK, pelvis: [0, 0, BACK.pelvis[2] + rise], lean: BACK.lean - asin(rise / LIMBS.trunk) * 180 / PI, twist: -34 * t, head: 0, legs: { R: leg, L: leg }, arms: { R: arm, L: arm } }) };
  },
  arrows: [{ of: s => mix(s.b.legs.R.knee, s.b.legs.L.knee, 0.5), shift: [0, -16], from: 0, to: 1.1 }]
};

/* ---------- shoulder health ---------- */

const apart = t => ({ up: swing([0.93, 0.1, -0.36], [0.1, 0.93, -0.34], t), fore: swing([0.97, 0, -0.22], [0.24, 0.95, -0.2], t), fist: true });
const chestBand = b => {
  const on = y => place(b.top, b.C, [12.8, y, -15]);
  const r = b.arms.R.hand, l = b.arms.L.hand, front = Math.max(0, 1 - Math.max(0, dot(sub(r, b.top), b.C.f) - 12.8) / 20);
  const bend = (h, y) => mix(mix(r, l, y < 0 ? 0.36 : 0.64), on(y), front);
  return { points: [r, bend(r, -9), bend(l, 9), l], width: 3 };
};

MOVES['band-pull-apart'] = {
  view: { az: 60, el: 11 }, mat: [-36, 40, -40, 40], pads: FLAT, foot: 'flat',
  pose: t => {
    const b = makeBody({ pelvis: [-1, 0, 88.8], lean: 0, head: 0, legs: feet(0, 9, 7), arms: { R: apart(t), L: apart(t) } });
    return { b, bands: [chestBand(b)] };
  },
  arrows: [{ of: s => s.b.arms.L.hand, shift: [10, 13], from: 0.05, to: 0.62, straight: true }, { of: s => s.b.arms.R.hand, shift: [-6, 13], from: 0.42, to: 0.98, straight: true }]
};
MOVES['band-pull-apart-kneeling'] = {
  ...MOVES['band-pull-apart'], variantOf: 'band-pull-apart', pads: null, foot: 'laces', mat: [-70, 34, -40, 40],
  pose: t => {
    const b = makeBody({ pelvis: [0, 0, KNEE + LIMBS.thigh], lean: 0, head: 0, legs: SHINS, arms: { R: apart(t), L: apart(t) } });
    return { b, bands: [chestBand(b)] };
  }
};

MOVES['band-external-rotation'] = {
  view: { az: 58, el: 24 }, mat: [-36, 40, -36, 36], pads: FLAT, foot: 'flat',
  pose: t => {
    const arm = { up: [0.04, 0.06, -1], fore: swing([1, -0.1, 0.02], [0.62, 0.78, 0.02], t), fist: true };
    const b = makeBody({ pelvis: [-1, 0, 88.8], lean: 0, head: 0, legs: feet(0, 9, 7), arms: { R: arm, L: arm } });
    return { b, bands: [{ points: [b.arms.R.hand, b.arms.L.hand], width: 3 }] };
  },
  arrows: [{ of: s => s.b.arms.L.hand, shift: [12, 8], from: 0, to: 1.05, straight: true }, { of: s => s.b.arms.R.hand, shift: [-17, 12], from: 0.1, to: 1.15, straight: true }]
};
MOVES['band-external-rotation-kneeling'] = {
  ...MOVES['band-external-rotation'], variantOf: 'band-external-rotation', pads: null, foot: 'laces', mat: [-70, 34, -36, 36],
  pose: t => {
    const arm = { up: [0.04, 0.06, -1], fore: swing([1, -0.1, 0.02], [0.62, 0.78, 0.02], t), fist: true };
    const b = makeBody({ pelvis: [0, 0, KNEE + LIMBS.thigh], lean: 0, head: 0, legs: SHINS, arms: { R: arm, L: arm } });
    return { b, bands: [{ points: [b.arms.R.hand, b.arms.L.hand], width: 3 }] };
  }
};

/* sitting tall with the legs out in front, low enough to stay clear of the band */
const outInFront = k => ({ ankle: [79, 9 * k, 9], pole: [0, 0, 1], plantar: 0 });
const SEATED = { pelvis: [0, 0, 10], lean: 0, head: 0, legs: { R: outInFront(-1), L: outInFront(1) } };
MOVES['band-pull-apart-sitting'] = {
  ...MOVES['band-pull-apart'], variantOf: 'band-pull-apart', pads: null, foot: 'none', mat: [-34, 106, -40, 40],
  pose: t => {
    const b = makeBody({ ...SEATED, arms: { R: apart(t), L: apart(t) } });
    return { b, bands: [chestBand(b)] };
  }
};
MOVES['band-external-rotation-sitting'] = {
  ...MOVES['band-external-rotation'], variantOf: 'band-external-rotation', pads: null, foot: 'none', mat: [-34, 106, -40, 40],
  pose: t => {
    const arm = { up: [0.04, 0.06, -1], fore: swing([1, -0.1, 0.02], [0.62, 0.78, 0.02], t), fist: true };
    const b = makeBody({ ...SEATED, arms: { R: arm, L: arm } });
    return { b, bands: [{ points: [b.arms.R.hand, b.arms.L.hand], width: 3 }] };
  }
};

MOVES['side-lying-external-rotation'] = {
  view: { az: -24, el: 17 }, mat: [-70, 92, -48, 26], foot: 'none',
  pose: t => {
    const a = rad(mix(-50, 48, t));
    const b = makeBody({ frame: onSide(true), pelvis: [0, 0, 16.6], lean: 0, head: 0,
      girdle: { L: [7, -7.5, 0] },
      legs: { R: { flex: 42, out: -2, knee: 74, plantar: 10 }, L: { flex: 42, out: 3, knee: 74, plantar: 10 } },
      arms: { L: LOWER_ARM, R: { up: [0.03, 0, -1], fore: [cos(a), sin(a), 0], fist: true } } });
    const e = b.arms.R.elbow;
    return { b, dumbbells: [{ c: b.arms.R.hand, s: [1, 0, 0], bias: -2 }],
      padsUnder: [{ c: [70, 0, 4.6], size: [11, 11, 4.6], bias: 8 }],
      rolls: [{ c: [e[0] + 3, 0, e[2] - 7.6], r: 4.4, half: 9, bias: -2 }] };
  },
  arrows: [{ of: s => s.b.arms.R.hand, shift: [15, 0], from: 0, to: 1 }]
};

/* the top arm goes from in front of the chest to pointing at the ceiling, always a little below the shoulder line */
MOVES['side-lying-reverse-fly'] = {
  view: { az: -24, el: 17 }, mat: [-70, 92, -72, 26], foot: 'none',
  pose: t => {
    const b = makeBody({ frame: onSide(true), pelvis: [0, 0, 16.6], lean: 0, head: 0,
      girdle: { L: [7, -7.5, 0] },
      legs: { R: { flex: 42, out: -2, knee: 74, plantar: 10 }, L: { flex: 42, out: 3, knee: 74, plantar: 10 } },
      arms: { L: LOWER_ARM, R: { up: swing([0.93, -0.28, -0.24], [0.06, 0.96, -0.26], t), fore: swing([0.93, -0.32, -0.2], [0.26, 0.94, -0.22], t), fist: true } } });
    return { b, dumbbells: [{ c: b.arms.R.hand, s: [1, 0, 0], bias: -2 }],
      padsUnder: [{ c: [70, 0, 4.6], size: [11, 11, 4.6], bias: 8 }] };
  },
  arrows: [{ of: s => s.b.arms.R.hand, shift: [-17, 0], from: 0.32, to: 1 }]
};

MOVES['face-down-squeeze'] = {
  view: { az: 14, el: 14 }, mat: [-100, 88, -34, 34], foot: 'laces',
  pose: t => {
    const arm = { up: mix([0.24, 0.3, -0.92], [-0.24, 0.34, -0.9], t), fore: mix([0.02, 0.06, -1], [-0.2, 0.04, -0.97], t) };
    const g = mix([0, 0, 0], [-4.5, -2, -2.5], t);
    return { b: makeBody({ ...FACE_DOWN, spine: mix(0, -13, t), head: mix(-14, -4, t),
      girdle: { R: g, L: g },
      legs: { R: { flex: 3.6, knee: 5, plantar: 76 }, L: { flex: 3.6, knee: 5, plantar: 76 } }, arms: { R: arm, L: arm } }),
      padsUnder: [{ c: [77, 0, 2.4], size: [8, 11, 2.4], bias: 6 }] };
  },
  arrows: [{ of: s => s.b.arms.R.hand, shift: [-15, -6], from: 0, to: 1.2, straight: true }, { of: s => s.b.top, shift: [-6, -15], from: 0, to: 2, straight: true }]
};

const POST = 100;
MOVES['band-face-pull'] = {
  view: { az: 26, el: 9 }, mat: [-44, 44, -36, 36], pads: FLAT, foot: 'flat',
  pose: t => {
    const arm = {
      up: swing([0.96, 0.02, -0.28], [-0.12, 0.9, -0.42], t),
      fore: swing([0.98, -0.1, -0.1], [0.56, -0.56, 0.6], t), fist: true };
    const b = makeBody({ pelvis: [-1, 0, 88], lean: 0, head: 0,
      legs: { R: { foot: [-8, -9], yaw: 7 }, L: { foot: [8, 9], yaw: 7 } }, arms: { R: arm, L: arm } });
    const hook = [POST - 4, 0, 124];
    return { b, bands: [{ points: [b.arms.R.hand, hook], width: 2.8 }, { points: [b.arms.L.hand, hook], width: 2.8 }] };
  },
  back: { hook: [POST - 4, 0, 124], post: [[POST - 4, -5, 0], [POST + 6, -5, 0], [POST + 6, 5, 0], [POST - 4, 5, 0], [POST - 4, -5, 152], [POST + 6, -5, 152], [POST + 6, 5, 152], [POST - 4, 5, 152]] },
  arrows: [{ of: s => s.b.arms.L.hand, shift: [5, -17], from: 0, to: 0.62, straight: true }]
};

/* the side that is working in the drawing; the picture is mirrored for the other side */
for (const id of ['single-leg-squat-wall', 'single-leg-rdl-wall', 'side-lying-leg-raise', 'clamshell']) MOVES[id].works = 'L';

export { MOVES };

/* ---------- drawing a move ---------- */


export function scene(id, t) {
  const m = MOVES[id], s = m.pose(t);
  return { ...s, m };
}

/* kit = { bells: [kg, ...], ankle, dumbbell, band } leaves out anything that is not being used and writes the weight on each ball */
const bareHanded = kit => kit && !kit.bells?.length;
function groupsFor(id, t, cam, kit) {
  const m = MOVES[id], s = (bareHanded(kit) && m.bare || m.pose)(t);
  const g = drawBody(cam, s.b, { cuffs: kit && !kit.ankle ? {} : s.cuffs || m.cuffs, bias: s.bias || m.bias, even: m.even });
  if (!bareHanded(kit)) (s.bells || []).forEach((k, i) => g.push(bellGroup(cam, kit ? { ...k, label: kit.bells[i] ?? kit.bells[0] } : k)));
  if (!(kit && !kit.dumbbell)) for (const k of s.dumbbells || []) g.push(dumbbellGroup(cam, k));
  for (const k of s.bands || []) g.push(bandGroup(cam, k.points, k));
  if (s.thighBand && !(kit && !kit.band)) g.push(...thighBandGroups(cam, s.b));
  for (const k of s.rolls || []) g.push(rollGroup(cam, k));
  for (const k of s.padsUnder || []) g.push(padGroup(cam, k));
  if (m.pads) for (const side of ['R', 'L']) if (m.pads[side]) g.push(weightPad(cam, s.b.legs[side], ...m.pads[side]));
  return { s, g };
}

/* the path a hand, hip or foot really takes, moved clear of the body */
function arrowPaths(id, cam, list) {
  const m = MOVES[id];
  return (list || m.arrows || []).map(({ of, shift = [0, 0], from = 0.06, to = 0.94, straight }) => {
    const pts = [];
    for (let i = 0; i <= 14; i++) {
      const q = cam.to(of(m.pose(from + (to - from) * i / 14)));
      pts.push([q[0] + shift[0], q[1] + shift[1]]);
    }
    return straight ? pts.map((_, i) => mix(pts[0], pts[14], i / 14)) : pts;
  });
}

const backdrop = (m, cam) => {
  const k = m.back;
  if (!k) return '';
  if (k.solid) return backWallSvg(cam, ...k.solid);
  return k.post ? postSvg(cam, k.post, k.hook) : wallSvg(cam, k.wall, k.edge);
};

/* One frame that fits the whole movement, so start and finish line up.
   Measuring takes a while, so the frames of the usual views are kept in boxes.js. */
const FRAMES = new Map();
export function frameFor(id, view) {
  if (!view && BOXES[id]) return BOXES[id];
  const v = view || MOVES[id].view, key = `${id}/${v.az}/${v.el}`;
  if (!FRAMES.has(key)) FRAMES.set(key, measureFrame(id, view));
  return FRAMES.get(key);
}

export function measureFrame(id, view) {
  const m = MOVES[id], v = view || m.view, cam = camera(v.az, v.el);
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  const eat = (x, y) => { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); };
  for (const t of new Set([0, 0.25, 0.5, 0.75, 1, ...(m.steps || [])])) {
    const { g } = groupsFor(id, t, cam);
    for (const k of g) {
      for (const d of k.svg.matchAll(/ d="([^"]+)"/g)) {
        const n = d[1].match(/-?\d+(\.\d+)?/g).map(Number);
        if (/A/.test(d[1])) continue;
        for (let i = 0; i + 1 < n.length; i += 2) eat(n[i], n[i + 1]);
      }
      for (const c of k.svg.matchAll(/cx="([-\d.]+)" cy="([-\d.]+)" r="([\d.]+)"/g)) {
        const [x, y, r] = c.slice(1).map(Number); eat(x - r, y - r); eat(x + r, y + r);
      }
    }
  }
  if (!view) for (const set of [null, ...(m.panels || []).map(k => k[2]).filter(Boolean)]) {
    for (const path of arrowPaths(id, cam, set)) for (const [x, y] of path) { eat(x - 6, y - 6); eat(x + 6, y + 6); }
  }
  if (m.back?.post) for (const p of m.back.post) { const q = cam.to(p); eat(q[0], q[1]); }
  const [a, z, c, d] = m.mat;
  for (const p of [[a, c, 0], [z, c, 0], [a, d, 0], [z, d, 0]]) { const q = cam.to(p); eat(q[0], q[1]); }
  return [x0 - 5, y0 - 5, x1 - x0 + 10, y1 - y0 + 11];
}

/* shoulder, hip and knee in one line */
const lineOf = (b, k) => [b.arms[k].shoulder, b.legs[k].hip, b.legs[k].knee];

/* turn a picture over for the other side, keeping any writing the right way round */
function mirrored(svg, box) {
  const mid = 2 * box[0] + box[2];
  const back = svg.replace(/<text x="([-\d.]+)"([^>]*)data-flip="1"/g, (_, x, rest) => `<text x="${x}"${rest}transform="translate(${(2 * x).toFixed(1)} 0) scale(-1 1)"`);
  return `<g transform="translate(${mid.toFixed(1)} 0) scale(-1 1)">${back}</g>`;
}

export function drawInner(id, t, { arrow = false, view, angle, kit, flip = false } = {}) {
  const m = MOVES[id], v = view || m.view, cam = camera(v.az, v.el);
  const { s, g } = groupsFor(id, t, cam, kit);
  const arr = arrow ? arrowPaths(id, cam, Array.isArray(arrow) ? arrow : null).map(p => arrowSvg(p)).join('') : '';
  const line = m.line && !view && (m.line === 'always' || t > 0.93) ? guideSvg(cam, m.along ? m.along(s.b) : lineOf(s.b, m.lineSide || 'R')) : '';
  const svg = backdrop(m, cam) + matSvg(cam, m.mat) + stack(g) + line + arr + (angle ? angleSvg(cam, angle(s)) : '');
  return flip ? mirrored(svg, frameFor(id, view)) : svg;
}

/* should the picture be turned over to show this side working? */
export const flipFor = (id, side) => !!side && side !== (MOVES[id].works || 'R');

export function drawMove(id, t, opts = {}) {
  const box = frameFor(id, opts.view);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box.map(v => v.toFixed(1)).join(' ')}" role="img" aria-label="${opts.label || ''}">${drawInner(id, t, opts)}</svg>`;
}
