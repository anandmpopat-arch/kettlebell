/*
  One shared figure, drawn in 3D and flattened to SVG.
  Every exercise drawing uses this file, so limb lengths can never differ
  between drawings or change during a movement.

  Units are centimetres. x = forward, y = the figure's left, z = up.
  The top of the mat is z = 0.
*/

export const LIMBS = Object.freeze({
  thigh: 41.5, shank: 41, ankle: 7, heel: 6, toe: 19,
  trunk: 49, upperArm: 30, forearm: 25, grip: 7,
  hip: 8.5, shoulder: 17
});

export const BELL = Object.freeze({ ball: 9, handle: 15 });

/* ---------- small vector helpers ---------- */

const { cos, sin, acos, sqrt, PI, hypot } = Math;
export const rad = d => d * PI / 180;
export const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const len = a => hypot(a[0], a[1], a[2]);
export const unit = a => { const d = len(a) || 1; return [a[0] / d, a[1] / d, a[2] / d]; };
export const mix = (a, b, t) =>
  Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * t) : a + (b - a) * t;
export const swing = (a, b, t) => {
  a = unit(a); b = unit(b);
  const w = acos(Math.min(1, Math.max(-1, dot(a, b))));
  if (w < 1e-3) return unit(mix(a, b, t));
  return unit(add(mul(a, sin((1 - t) * w) / sin(w)), mul(b, sin(t * w) / sin(w))));
};

/* A frame says which way a body part faces: f = front, l = left, u = towards the head. */
export const UPRIGHT = Object.freeze({ f: [1, 0, 0], l: [0, 1, 0], u: [0, 0, 1] });
export const frameOf = (f, u) => ({ f: unit(f), u: unit(u), l: unit(cross(u, f)) });
export const tilt = (F, deg) => {
  const c = cos(rad(deg)), s = sin(rad(deg));
  return { l: F.l, u: add(mul(F.u, c), mul(F.f, s)), f: sub(mul(F.f, c), mul(F.u, s)) };
};
/* roll round the line of the spine: the front turns towards the left */
export const roll = (F, deg) => {
  const c = cos(rad(deg)), s = sin(rad(deg));
  return { u: F.u, f: add(mul(F.f, c), mul(F.l, s)), l: sub(mul(F.l, c), mul(F.f, s)) };
};
export const place = (o, F, v) =>
  add(o, add(add(mul(F.f, v[0]), mul(F.l, v[1])), mul(F.u, v[2])));

/* Two fixed-length bones reaching from a to c. "miss" is how far short they fall. */
export function reach(a, c, l1, l2, pole) {
  let v = sub(c, a), d = len(v), miss = 0;
  const most = l1 + l2 - 0.02;
  if (d > most) { miss = d - most; c = add(a, mul(v, most / d)); v = sub(c, a); d = most; }
  const n = mul(v, 1 / d);
  const k = Math.min(1, Math.max(-1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)));
  const p = unit(sub(pole, mul(n, dot(pole, n))));
  const mid = add(a, add(mul(n, l1 * k), mul(p, l1 * sqrt(1 - k * k))));
  return { mid, end: c, miss, pole: p };
}

/* ---------- the body ---------- */

function makeLeg(side, hip, F, s) {
  const out = side === 'R' ? -1 : 1;
  if (s.foot) {                                   /* foot flat on the mat */
    const y = rad((s.yaw ?? 10) * out);
    const toeDir = [cos(y), sin(y), 0];
    const ankle = [s.foot[0], s.foot[1], LIMBS.ankle];
    /* knees point the way the toes point, or straight up when lying down */
    const k = reach(hip, ankle, LIMBS.thigh, LIMBS.shank, s.pole || add(toeDir, [0, 0, 1]));
    return { hip, knee: k.mid, ankle: k.end, toeDir, dorsal: [0, 0, 1], flat: true, miss: k.miss };
  }
  let knee, ankle, front, miss = 0;
  if (s.ankle) {                                  /* ankle held at a point */
    const k = reach(hip, s.ankle, LIMBS.thigh, LIMBS.shank, s.pole);
    knee = k.mid; ankle = k.end; miss = k.miss;
    const sh = unit(sub(ankle, knee));
    front = unit(sub(s.pole, mul(sh, dot(s.pole, sh))));
  } else {                                        /* angles measured from the trunk */
    const a = rad(s.flex || 0), b = rad(s.out || 0), k = rad(s.knee || 0);
    let th = add(mul(F.u, -cos(a)), mul(F.f, sin(a)));
    const fr = add(mul(F.f, cos(a)), mul(F.u, sin(a)));
    th = unit(add(mul(th, cos(b)), mul(F.l, out * sin(b))));
    knee = add(hip, mul(th, LIMBS.thigh));
    ankle = add(knee, mul(add(mul(th, cos(k)), mul(fr, -sin(k))), LIMBS.shank));
    front = add(mul(fr, cos(k)), mul(th, sin(k)));
  }
  const sh = unit(sub(ankle, knee)), p = rad(s.plantar || 0);
  return {
    hip, knee, ankle, flat: false, miss,
    toeDir: add(mul(front, cos(p)), mul(sh, sin(p))),
    dorsal: add(mul(sh, -cos(p)), mul(front, sin(p)))
  };
}

function makeArm(side, shoulder, C, s) {
  const out = side === 'R' ? -1 : 1;
  /* directions are given as [front, outwards, towards the head] */
  const dir = v => unit(add(add(mul(C.f, v[0]), mul(C.l, v[1] * out)), mul(C.u, v[2])));
  const palm = s.palm ? (s.palmWorld ? unit(s.palm) : dir(s.palm)) : null;
  if (s.grip) {                                   /* fist on a handle, wrist straight */
    const k = reach(shoulder, s.grip, LIMBS.upperArm, LIMBS.forearm + LIMBS.grip,
      s.poleWorld || dir(s.pole));
    const wrist = add(k.mid, mul(unit(sub(k.end, k.mid)), LIMBS.forearm));
    return { shoulder, elbow: k.mid, wrist, hand: k.end, fist: true, miss: k.miss };
  }
  if (s.wrist) {                                  /* flat hand on a surface */
    const k = reach(shoulder, s.wrist, LIMBS.upperArm, LIMBS.forearm, s.poleWorld || dir(s.pole));
    return { shoulder, elbow: k.mid, wrist: k.end, hand: add(k.end, mul(unit(s.fingers), LIMBS.grip)),
      tips: add(k.end, mul(unit(s.fingers), 15)), fist: false, miss: k.miss };
  }
  const elbow = add(shoulder, mul(dir(s.up), LIMBS.upperArm));
  const fd = dir(s.fore);
  const wrist = add(elbow, mul(fd, LIMBS.forearm));
  return { shoulder, elbow, wrist, hand: add(wrist, mul(fd, LIMBS.grip)),
    tips: s.fist ? null : add(wrist, mul(fd, 15)), fist: !!s.fist, miss: 0, palm };
}

/*
  p = { pelvis, frame, lean, twist, spine, head, girdle, legs:{R,L}, arms:{R,L} }
  lean  0 = upright, 90 = face down, -90 = face up
  twist turns the hips and legs while the chest stays where it is
*/
export function makeBody(p) {
  const T = tilt(p.frame || UPRIGHT, p.lean || 0);
  const F = p.twist ? roll(T, p.twist) : T;
  const C = tilt(T, p.spine || 0);
  const waist = add(p.pelvis, mul(F.u, LIMBS.trunk * 0.4));
  const top = add(waist, mul(C.u, LIMBS.trunk * 0.6));
  const g = p.girdle || {};
  const sh = side => place(top, C, [
    (g[side]?.[0] || 0),
    (side === 'R' ? -1 : 1) * (LIMBS.shoulder + (g[side]?.[1] || 0)),
    (g[side]?.[2] || 0)]);
  const hip = side => add(p.pelvis, mul(F.l, (side === 'R' ? -1 : 1) * LIMBS.hip));
  const H = tilt(C, p.head || 0);
  const neck = add(top, mul(C.u, 3));
  return {
    F, C, H, pelvis: p.pelvis, waist, top, neck,
    skull: add(neck, add(mul(H.u, 17.5), mul(H.f, 2.5))),
    legs: { R: makeLeg('R', hip('R'), F, p.legs.R), L: makeLeg('L', hip('L'), F, p.legs.L) },
    arms: { R: makeArm('R', sh('R'), C, p.arms.R), L: makeArm('L', sh('L'), C, p.arms.L) }
  };
}

/* Where the body's weight falls, using standard body-segment shares. */
export function centreOfWeight(b, loads = [], bodyKg = 70) {
  const items = [[mix(b.pelvis, b.top, 0.52), 0.497], [b.skull, 0.081]];
  for (const s of ['R', 'L']) {
    const l = b.legs[s], a = b.arms[s];
    items.push([mix(l.hip, l.knee, 0.433), 0.1], [mix(l.knee, l.ankle, 0.433), 0.0465],
      [add(l.ankle, mul(l.toeDir, 5)), 0.0145],
      [mix(a.shoulder, a.elbow, 0.436), 0.028], [mix(a.elbow, a.wrist, 0.43), 0.016],
      [a.hand, 0.006]);
  }
  let sum = [0, 0, 0], w = 0;
  for (const [p, k] of items) { sum = add(sum, mul(p, k * bodyKg)); w += k * bodyKg; }
  for (const { at, kg } of loads) { sum = add(sum, mul(at, kg)); w += kg; }
  return mul(sum, 1 / w);
}

/* ---------- colours ---------- */

export const INK = {
  line: '#1f2937', skin: '#cf9a76', skinFar: '#b27f5e', shirt: '#4a7fb5', shirtFar: '#3a6590',
  shorts: '#2b3648', shortsFar: '#222b3a', hair: '#33271f', shoe: '#ffffff', shoeFar: '#dfe4ea',
  sole: '#c6cdd6', bell: '#f2640c', bellLine: '#8a3300', handle: '#d95200',
  arrow: '#7a1fd1', weight: '#0f9d4f', mat: '#c4d9d6', matEdge: '#a3c0bb',
  wall: '#e3e7ee', wallFace: '#d3dae5', wallLine: '#b9c2ce', towel: '#efe3c2', towelLine: '#b7a36d', band: '#ffc42e', bandLine: '#7a5200'
};

/* ---------- flattening to 2D ---------- */

export function camera(az = 0, el = 8) {
  const a = rad(az), e = rad(el);
  const r = [cos(a), sin(a), 0], v = [-sin(a), cos(a), 0];
  return {
    az, el,
    to: p => {
      const d = dot(p, v);
      return [dot(p, r), -(p[2] * cos(e) + d * sin(e)), d * cos(e) - p[2] * sin(e)];
    }
  };
}

const n1 = v => (Math.round(v * 10) / 10).toString();

function outline(points) {
  const p = points.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const turn = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const half = list => {
    const h = [];
    for (const q of list) {
      while (h.length > 1 && turn(h[h.length - 2], h[h.length - 1], q) <= 0) h.pop();
      h.push(q);
    }
    h.pop();
    return h;
  };
  return half(p).concat(half(p.reverse()));
}

const pathOf = pts => 'M' + pts.map(q => n1(q[0]) + ' ' + n1(q[1])).join('L') + 'Z';

/* balls: [[centre, radius], ...] wrapped in one smooth outline */
function wrap(cam, balls, points = []) {
  const pts = points.map(p => cam.to(p));
  for (const [c, r] of balls) {
    const q = cam.to(c);
    const n = r > 7 ? 30 : 20;
    for (let i = 0; i < n; i++) {
      const a = 2 * PI * i / n;
      pts.push([q[0] + r * cos(a), q[1] + r * sin(a)]);
    }
  }
  return pathOf(outline(pts));
}

/* a flat-ended cuff round a limb */
function ring(cam, centre, axis, radius, width) {
  const n = unit(axis), a = unit(cross(n, Math.abs(n[2]) < 0.9 ? [0, 0, 1] : [0, 1, 0])), b = cross(n, a), pts = [];
  for (const k of [-0.5, 0.5]) {
    for (let i = 0; i < 20; i++) {
      const w = 2 * PI * i / 20;
      pts.push(add(centre, add(mul(n, k * width), add(mul(a, radius * cos(w)), mul(b, radius * sin(w))))));
    }
  }
  return wrap(cam, [], pts);
}

/* A group is a set of shapes that share one outer line. */
function group(depth, shapes, line = INK.line, w = 1.5) {
  const all = shapes.map(s => s.d).join('');
  return {
    depth,
    svg: `<path d="${all}" fill="${line}" stroke="${line}" stroke-width="${w}" stroke-linejoin="round"/>` +
      shapes.map(s => `<path d="${s.d}" fill="${s.fill}"/>`).join('')
  };
}

/* ---------- drawing the body ---------- */

function footShapes(cam, leg, far) {
  const f = leg.toeDir, u = leg.dorsal, l = unit(cross(u, f));
  const at = (x, y, z) => add(leg.ankle, add(add(mul(f, x), mul(l, y)), mul(u, z)));
  const rim = [[-6, 0], [-5.2, 2.8], [-2, 3.7], [5, 3.4], [11, 4.4], [15.6, 4], [18.2, 2], [19, 0],
    [18.2, -2], [15.6, -4], [11, -4.4], [5, -3.4], [-2, -3.7], [-5.2, -2.8]];
  const sole = rim.flatMap(([x, y]) => [at(x, y, -7), at(x * 0.99, y, -5)]);
  return [
    { d: wrap(cam, [[at(-2.2, 0, -2.4), 3.5], [at(0, 0, 0.8), 4], [at(6.5, 0, -2), 3.2],
      [at(13.4, 1.3, -3.2), 2.7], [at(13.4, -1.3, -3.2), 2.7]]), fill: far ? INK.shoeFar : INK.shoe },
    { d: wrap(cam, [], sole), fill: INK.sole }
  ];
}

function legGroup(cam, leg, far, cuff, bias = 0) {
  const { hip, knee, ankle } = leg;
  const skin = far ? INK.skinFar : INK.skin, cloth = far ? INK.shortsFar : INK.shorts;
  const sh = unit(sub(ankle, knee)), th = unit(sub(knee, hip));
  /* calf sits on the back of the lower leg */
  let back = sub(th, mul(sh, dot(th, sh)));
  back = len(back) > 0.05 ? unit(back) : [0, 0, 0];
  if (leg.flat || len(back) === 0) back = unit(mul(sub(leg.toeDir, mul(sh, dot(leg.toeDir, sh))), -1));
  const calf = add(mix(knee, ankle, 0.3), mul(back, 1.1));
  const hem = mix(hip, knee, 0.56);
  const shapes = [
    ...footShapes(cam, leg, far),
    { d: wrap(cam, [[knee, 5.3], [calf, 5.5], [mix(knee, ankle, 0.62), 4.4], [ankle, 3.4]]), fill: skin },
    { d: wrap(cam, [[hip, 8.6], [mix(hip, knee, 0.5), 7.6], [knee, 5.5]]), fill: skin },
    { d: wrap(cam, [[hip, 8.9], [mix(hip, knee, 0.3), 8.5], [hem, 7.8]]), fill: cloth }
  ];
  const mid = cam.to(mix(hip, ankle, 0.45))[2];
  const g = group(mid + bias, shapes);
  if (cuff) {
    const at = mix(knee, ankle, 0.83);
    g.svg += `<path d="${ring(cam, at, sh, 5.7, 10)}" fill="${INK.bell}" stroke="${INK.bellLine}" stroke-width="1.5" stroke-linejoin="round"/>` +
      `<path d="${ring(cam, at, sh, 5.7, 1.2)}" fill="${INK.bellLine}"/>`;
  }
  return g;
}

function armGroups(cam, arm, far, bias = 0) {
  const { shoulder, elbow, wrist, hand, tips } = arm;
  const skin = far ? INK.skinFar : INK.skin, cloth = far ? INK.shirtFar : INK.shirt;
  const shapes = [
    { d: wrap(cam, [[elbow, 3.7], [mix(elbow, wrist, 0.28), 4], [wrist, 2.7]]), fill: skin },
    { d: wrap(cam, [[shoulder, 5.2], [mix(shoulder, elbow, 0.45), 4.8], [elbow, 3.8]]), fill: skin },
    { d: wrap(cam, [[shoulder, 5.9], [mix(shoulder, elbow, 0.5), 5.4]]), fill: cloth }
  ];
  const depth = cam.to(mix(shoulder, wrist, 0.55))[2] + bias;
  const out = [];
  if (arm.fist) {
    const a = add(hand, mul(unit(sub(hand, wrist)), 0.6));
    out.push(group(cam.to(hand)[2] - 3 + bias, [{ d: wrap(cam, [[a, 3.8], [mix(wrist, hand, 0.5), 3.1]]), fill: skin }]));
  } else if (tips) {
    shapes.push({ d: wrap(cam, [[wrist, 2.8], [mix(wrist, tips, 0.5), 3.1], [tips, 1.7]]), fill: skin });
  }
  out.push(group(depth, shapes));
  return out;
}

function torsoGroup(cam, b, bias = 0) {
  const { F, C, pelvis: P, top: S } = b;
  const at = (o, G, x, y, z) => place(o, G, [x, y, z]);
  const shoulders = ['R', 'L'].map(s => b.arms[s].shoulder);
  const belly = [[at(P, F, 0.6, 4.6, 17), 9.2], [at(P, F, 0.6, -4.6, 17), 9.2]];
  const shapes = [
    { d: wrap(cam, [[at(S, C, 0, 0, -1), 5.4], [add(b.neck, mul(b.H.u, 8)), 4.9]]), fill: INK.skin },
    { d: wrap(cam, [...belly,
      [at(S, C, 0.8, 7, -13), 10.6], [at(S, C, 0.8, -7, -13), 10.6],
      [at(S, C, -0.6, 8, -5), 8.4], [at(S, C, -0.6, -8, -5), 8.4],
      [mix(S, shoulders[0], 0.93), 5.6], [mix(S, shoulders[1], 0.93), 5.6]]), fill: INK.shirt },
    { d: wrap(cam, [[at(P, F, 0, 7.2, 0), 9.4], [at(P, F, 0, -7.2, 0), 9.4],
      [at(P, F, -3.6, 5.4, -3), 8.6], [at(P, F, -3.6, -5.4, -3), 8.6],
      [at(P, F, 0.4, 5, 8), 9], [at(P, F, 0.4, -5, 8), 9]]), fill: INK.shorts }
  ];
  return group(cam.to(mix(P, S, 0.5))[2] + bias, shapes);
}

function headGroups(cam, b) {
  const at = (x, y, z) => place(b.skull, b.H, [x, y, z]);
  const hair = group(cam.to(at(-3, 0, 2))[2] + 0.4,
    [{ d: wrap(cam, [[at(-2.4, 0, 2.2), 9.2], [at(1.4, 0, 3.4), 8.4], [at(-4.4, 0, -2.4), 6.6]]), fill: INK.hair }]);
  const face = [{ d: wrap(cam, [[at(2.6, 0, 0.6), 7.4], [at(3.4, 0, -6), 4.9], [at(-0.6, 0, -2.6), 6.6]]), fill: INK.skin },
    { d: wrap(cam, [[at(9.6, 0, 1), 0.7], [at(10.7, 0, -2), 1.2], [at(9.2, 0, -2.6), 1.2]]), fill: INK.skin }];
  const f = group(cam.to(at(3.4, 0, -1))[2], face);
  for (const y of [3, -3]) {
    const e = at(9, y, 1.4), q = cam.to(e);
    if (q[2] < cam.to(at(2.6, y * 0.2, 0.6))[2] - 1.5) {
      f.svg += `<circle cx="${n1(q[0])}" cy="${n1(q[1])}" r="0.95" fill="${INK.line}"/>`;
    }
  }
  for (const y of [7.6, -7.6]) {
    const e = at(-1.4, y, -0.8), q = cam.to(e);
    if (q[2] < cam.to(b.skull)[2] - 3) {
      f.svg += `<ellipse cx="${n1(q[0])}" cy="${n1(q[1])}" rx="1.7" ry="2.4" fill="${INK.skin}" stroke="${INK.line}" stroke-width="0.7"/>`;
    }
  }
  return [hair, f];
}

/* ---------- drawing the kit ---------- */

/* c = centre of the ball, u = towards the handle, s = along the handle bar */
export function bellGroup(cam, { c, u, s, label, bias = 0 }) {
  u = unit(u); s = unit(sub(s, mul(u, dot(s, u))));
  const q = cam.to(c), r = BELL.ball;
  const at = (x, h) => add(c, add(mul(s, x), mul(u, h)));
  const loop = [at(-5.4, 6.4), at(-6.4, 10.4), at(-5.6, 13.8), at(-3.4, 15), at(3.4, 15), at(5.6, 13.8), at(6.4, 10.4), at(5.4, 6.4)]
    .map(p => cam.to(p));
  const d = 'M' + loop.map(p => n1(p[0]) + ' ' + n1(p[1])).join('L');
  const handle = `<path d="${d}" fill="none" stroke="${INK.bellLine}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>` +
    `<path d="${d}" fill="none" stroke="${INK.handle}" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/>`;
  const ball = `<circle cx="${n1(q[0])}" cy="${n1(q[1])}" r="${r}" fill="${INK.bell}" stroke="${INK.bellLine}" stroke-width="1.5"/>` +
    `<path d="M${n1(q[0] - 5.4)} ${n1(q[1] - 2.6)}A6.2 6.2 0 0 1 ${n1(q[0] - 1.6)} ${n1(q[1] - 6)}" fill="none" stroke="#ffd2b0" stroke-width="1.7" stroke-linecap="round"/>` +
    (label ? `<text x="${n1(q[0])}" y="${n1(q[1] + 3.6)}" text-anchor="middle" font-family="system-ui,sans-serif" font-size="${String(label).length > 2 ? 7 : 10}" font-weight="800" fill="#fff" data-flip="1">${label}</text>` : '');
  const top = cam.to(at(0, 11))[2];
  /* the handle is drawn first unless it is nearer than the ball */
  const svg = top < q[2] - 2 ? ball + handle : handle + ball;
  return { depth: q[2] + bias, svg };
}

export function dumbbellGroup(cam, { c, s, bias = 0 }) {
  s = unit(s);
  const end = k => [[add(c, mul(s, k * 5)), 3.4], [add(c, mul(s, k * 8)), 3.4]];
  const bar = [cam.to(add(c, mul(s, -6))), cam.to(add(c, mul(s, 6)))];
  return {
    depth: cam.to(c)[2] + bias,
    svg: `<path d="M${bar.map(p => n1(p[0]) + ' ' + n1(p[1])).join('L')}" stroke="${INK.bellLine}" stroke-width="3" stroke-linecap="round"/>` +
      [-1, 1].map(k => `<path d="${wrap(cam, end(k))}" fill="${INK.bell}" stroke="${INK.bellLine}" stroke-width="1.3"/>`).join('')
  };
}

/* a stretched band through a list of points */
export function bandGroup(cam, points, { bias = 0, width = 2.6, depth } = {}) {
  const q = points.map(p => cam.to(p));
  const d = 'M' + q.map(p => n1(p[0]) + ' ' + n1(p[1])).join('L');
  return {
    depth: (depth ?? q.reduce((s, p) => s + p[2], 0) / q.length) + bias,
    svg: `<path d="${d}" fill="none" stroke="${INK.bandLine}" stroke-width="${width + 1.6}" stroke-linejoin="round" stroke-linecap="round"/>` +
      `<path d="${d}" fill="none" stroke="${INK.band}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"/>`
  };
}

/* mini band round both thighs, just above the knees */
export function thighBandGroups(cam, b) {
  const deep = k => cam.to(mix(b.legs[k].hip, b.legs[k].ankle, 0.45))[2];
  const one = k => {
    const { hip, knee } = b.legs[k], at = mix(hip, knee, 0.82);
    return { depth: deep(k) - 0.2, svg: `<path d="${ring(cam, at, sub(knee, hip), 7, 5)}" fill="${INK.band}" stroke="${INK.bandLine}" stroke-width="1.4" stroke-linejoin="round"/>` };
  };
  const edge = k => {
    const { hip, knee, ankle } = b.legs[k], ax = unit(sub(knee, hip)), at = mix(hip, knee, 0.82);
    const top = unit(sub(sub(knee, ankle), mul(ax, dot(sub(knee, ankle), ax))));
    return [-2.5, 2.5].map(w => add(at, add(mul(ax, w), mul(top, 6.6))));
  };
  return [one('R'), one('L'), {
    depth: Math.min(deep('R'), deep('L')) + 0.5,
    svg: `<path d="${wrap(cam, [], [...edge('R'), ...edge('L')])}" fill="${INK.band}" stroke="${INK.bandLine}" stroke-width="1.4" stroke-linejoin="round"/>`
  }];
}

/* rolled towel lying across the mat */
export function rollGroup(cam, { c, r = 7, half = 17, bias = 0 }) {
  const a = add(c, [0, -half, 0]), z = add(c, [0, half, 0]), q = cam.to(a);
  return {
    depth: cam.to(c)[2] + bias,
    svg: `<path d="${wrap(cam, [[a, r], [z, r]])}" fill="${INK.towel}" stroke="${INK.towelLine}" stroke-width="1.3"/>` +
      `<circle cx="${n1(q[0])}" cy="${n1(q[1])}" r="${n1(r * 0.55)}" fill="none" stroke="${INK.towelLine}" stroke-width="1"/>`
  };
}

/* folded towel under the head */
export function padGroup(cam, { c, size = [11, 9, 5], bias = 0 }) {
  const [x, y, z] = size, pts = [];
  for (const i of [-1, 1]) for (const j of [-1, 1]) for (const k of [-1, 1]) pts.push([add(c, [i * x, j * y, k * (z - 2)]), 2]);
  return { depth: cam.to(c)[2] + bias, svg: `<path d="${wrap(cam, pts)}" fill="${INK.towel}" stroke="${INK.towelLine}" stroke-width="1.3"/>` };
}

export function matSvg(cam, [x0, x1, y0, y1]) {
  const top = wrap(cam, [], [[x0, y0, 0], [x1, y0, 0], [x1, y1, 0], [x0, y1, 0]]);
  const side = wrap(cam, [], [[x0, y0, 0], [x1, y0, 0], [x1, y1, 0], [x0, y1, 0], [x0, y0, -1.8], [x1, y0, -1.8], [x1, y1, -1.8], [x0, y1, -1.8]]);
  return `<path d="${side}" fill="${INK.matEdge}"/><path d="${top}" fill="${INK.mat}"/>`;
}

/* a wall as a plain backdrop; edge = the two points where it meets the floor */
export function wallSvg(cam, pts, edge) {
  const line = edge ? edge.map(p => cam.to(p)) : null;
  return `<path d="${wrap(cam, [], pts)}" fill="${INK.wall}"/>` +
    (line ? `<path d="M${line.map(q => n1(q[0]) + ' ' + n1(q[1])).join('L')}" stroke="${INK.wallLine}" stroke-width="1.6"/>` : '');
}

/* a solid wall to lean back on: x = its surface, y0..y1 = the part that shows */
export function backWallSvg(cam, x, y0, y1) {
  const line = (a, b) => { const p = cam.to(a), q = cam.to(b); return `M${n1(p[0])} ${n1(p[1])}L${n1(q[0])} ${n1(q[1])}`; };
  return `<path d="${wrap(cam, [], [[x, y0, 0], [x, y1, 0], [x, y1, 400], [x, y0, 400]])}" fill="${INK.wallFace}"/>` +
    `<path d="${wrap(cam, [], [[x, y0, -90], [x, y0, 400], [x - 400, y0, 400], [x - 400, y0, -90]])}" fill="${INK.wall}"/>` +
    `<path d="${line([x, y0, -90], [x, y0, 400])}${line([x, y0, 0], [x, y1, 0])}" fill="none" stroke="${INK.wallLine}" stroke-width="1.6"/>`;
}

export function postSvg(cam, pts, hook) {
  const q = cam.to(hook);
  return `<path d="${wrap(cam, [], pts)}" fill="${INK.wall}" stroke="${INK.wallLine}" stroke-width="1.6" stroke-linejoin="round"/>` +
    `<circle cx="${n1(q[0])}" cy="${n1(q[1])}" r="3.4" fill="#fff" stroke="${INK.line}" stroke-width="1.6"/>`;
}

/* green pad under the part of the foot that carries the weight */
export function weightPad(cam, leg, from = -6, to = 7) {
  const f = leg.toeDir, u = leg.dorsal, l = unit(cross(u, f));
  const pts = [];
  if (!leg.flat) {                                /* toes up: only the back of the heel touches */
    const h = add(leg.ankle, add(mul(f, -5.4), mul(u, -6.6)));
    for (const x of [-5.5, 5]) for (const y of [-5, 5]) for (const z of [0.2, -4.4]) pts.push([h[0] + x, h[1] + y, z]);
    return { depth: cam.to(leg.ankle)[2] + 6, svg: `<path d="${wrap(cam, [], pts)}" fill="${INK.weight}" stroke="#fff" stroke-width="0.9" stroke-linejoin="round"/>` };
  }
  for (const x of [from - 0.8, to]) for (const y of [-5, 5]) for (const z of [-6.8, -11.4]) {
    pts.push(add(leg.ankle, add(add(mul(f, x), mul(l, y)), mul(u, z))));
  }
  return { depth: cam.to(leg.ankle)[2] - 1, svg: `<path d="${wrap(cam, [], pts)}" fill="${INK.weight}" stroke="#fff" stroke-width="0.9" stroke-linejoin="round"/>` };
}

/* ---------- arrows ---------- */

export function arrowSvg(pts, { color = INK.arrow, both = false, width = 3.6 } = {}) {
  if (pts.length < 2) return '';
  const head = (tip, from) => {
    const a = Math.atan2(tip[1] - from[1], tip[0] - from[0]);
    const w = r => [tip[0] + r[0] * cos(a) - r[1] * sin(a), tip[1] + r[0] * sin(a) + r[1] * cos(a)];
    return pathOf([w([7.5, 0]), w([-3, 6]), w([-1, 0]), w([-3, -6])]);
  };
  const d = 'M' + pts.map(p => n1(p[0]) + ' ' + n1(p[1])).join('L');
  const n = pts.length;
  const heads = head(pts[n - 1], pts[Math.max(0, n - 3)]) + (both ? head(pts[0], pts[Math.min(n - 1, 2)]) : '');
  return `<g stroke-linejoin="round" stroke-linecap="round">` +
    `<path d="${d}" fill="none" stroke="#fff" stroke-width="${width + 3.4}"/><path d="${heads}" fill="#fff" stroke="#fff" stroke-width="3.4"/>` +
    `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}"/><path d="${heads}" fill="${color}"/></g>`;
}

/* a dashed line that shows which parts should line up */
export function guideSvg(cam, pts) {
  const d = 'M' + pts.map(p => cam.to(p)).map(q => n1(q[0]) + ' ' + n1(q[1])).join('L');
  return `<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${d}" stroke="#fff" stroke-width="4.6"/>` +
    `<path d="${d}" stroke="${INK.arrow}" stroke-width="2.2" stroke-dasharray="5 4.5"/></g>`;
}

/* a small angle marker between two directions from one point */
export function angleSvg(cam, { at, a, b, size = 26, text }) {
  const pts = [];
  for (let i = 0; i <= 12; i++) pts.push(cam.to(add(at, mul(swing(a, b, i / 12), size))));
  const o = cam.to(at), m = cam.to(add(at, mul(swing(a, b, 0.5), size + 11)));
  const ends = [a, b].map(v => cam.to(add(at, mul(unit(v), size + 12))));
  const line = q => `M${n1(o[0])} ${n1(o[1])}L${n1(q[0])} ${n1(q[1])}`;
  const arc = 'M' + pts.map(p => n1(p[0]) + ' ' + n1(p[1])).join('L');
  return `<g fill="none" stroke-linecap="round"><path d="${ends.map(line).join('')}${arc}" stroke="#fff" stroke-width="5"/>` +
    `<path d="${ends.map(line).join('')}" stroke="${INK.arrow}" stroke-width="2" stroke-dasharray="4 4"/><path d="${arc}" stroke="${INK.arrow}" stroke-width="2.6"/></g>` +
    `<text x="${n1(m[0])}" y="${n1(m[1] + 4)}" text-anchor="middle" font-family="system-ui,sans-serif" font-size="13" font-weight="800" fill="${INK.arrow}" stroke="#fff" stroke-width="4" paint-order="stroke" data-flip="1">${text}</text>`;
}

/* ---------- putting a scene together ---------- */

/* the side that is further away is drawn a little darker, unless even is set */
export function drawBody(cam, b, { cuffs = {}, bias = {}, even = false } = {}) {
  const other = { R: 'L', L: 'R' };
  const isFar = (part, joint, s) => !even && cam.to(b[part][s][joint])[2] - cam.to(b[part][other[s]][joint])[2] > 5;
  const out = [torsoGroup(cam, b, bias.torso || 0), ...headGroups(cam, b)];
  for (const s of ['R', 'L']) {
    out.push(legGroup(cam, b.legs[s], isFar('legs', 'hip', s), cuffs[s], bias['leg' + s] || 0));
    out.push(...armGroups(cam, b.arms[s], isFar('arms', 'shoulder', s), bias['arm' + s] || 0));
  }
  return out;
}

export const stack = groups => groups.slice().sort((a, b) => b.depth - a.depth).map(g => g.svg).join('');
