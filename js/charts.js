/*
  Draws the charts on the Progress tab. Each one is drawn at the real width of the screen, so
  lines and letters stay sharp, and it is drawn again when a point is tapped.
*/
import { esc } from './ui.js';

const TEXT = '#17212b', SOFT = '#55616e', GRID = '#e3e8ed', BASE = '#b4bec8', PICKED = '#e8eff6';
export const COLOR = { main: '#1b64be', light: '#84b9f3', hiit: '#00b894', none: '#edf0f3' };

const n1 = v => +v.toFixed(1);
const text = (x, y, s, { size = 13, weight = 400, fill = SOFT, at = 'start' } = {}) => `<text x="${n1(x)}" y="${n1(y)}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${at}">${esc(s)}</text>`;
const line = (x1, y1, x2, y2, c, w = 1, extra = '') => `<line x1="${n1(x1)}" y1="${n1(y1)}" x2="${n1(x2)}" y2="${n1(y2)}" stroke="${c}" stroke-width="${w}" ${extra}/>`;
const box = (x, y, w, h, fill, r = 0) => `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}" fill="${fill}" rx="${r}"/>`;
/* rounded at the top, square where it stands on the line */
const column = (x, base, w, h, fill) => { const r = Math.min(4, w / 2, h); return `<path d="M${n1(x)} ${n1(base)}v${n1(-(h - r))}q0 ${n1(-r)} ${n1(r)} ${n1(-r)}h${n1(w - 2 * r)}q${n1(r)} 0 ${n1(r)} ${n1(r)}v${n1(h - r)}z" fill="${fill}"/>`; };
/* a label that never runs past the edges */
const inside = (x, W, wide) => x < wide / 2 ? [0, 'start'] : x > W - wide / 2 ? [W, 'end'] : [x, 'middle'];

/* ---------- a number for each week, one row for each muscle group ---------- */

/* rows = [{ name, values, goal }]; here = the current week's place; returns { svg, height, find } */
export function weekColumns(W, { rows, labels, here, sel }) {
  const n = labels.length, side = 50, plot = W - side, band = plot / n, col = Math.max(1.5, Math.min(18, band * 0.72, band - 2));
  const ROW = 66, TALL = 36, top = Math.max(12, ...rows.flatMap(r => r.values)), y = v => v / top * TALL, foot = rows.length * ROW, x = i => (i + 0.5) * band;
  let s = box(x(sel) - Math.max(band, 6) / 2, 0, Math.max(band, 6), foot, PICKED, 5);
  rows.forEach((row, k) => {
    const y0 = k * ROW, base = y0 + ROW - 6;
    s += line(0, base, plot, base, BASE);
    row.values.forEach((v, i) => { if (v && i <= here) s += column(x(i) - col / 2, base, col, y(v), COLOR.main); });
    if (row.goal) s += line(0, base - y(row.goal), plot + 2, base - y(row.goal), SOFT, 1.5, 'stroke-dasharray="6 4"') + text(W, base - y(row.goal) + 4.5, 'goal ' + row.goal, { at: 'end' });
    s += text(0, y0 + 16, row.name, { size: 15, weight: 600, fill: TEXT }) + text(plot, y0 + 16, sel <= here ? row.values[sel] : '', { size: 17, weight: 700, fill: TEXT, at: 'end' });
  });
  const first = labels[0], [hx, ha] = inside(x(here), plot, 62);
  s += text(hx, foot + 14, 'This week', { at: ha });
  if (x(here) > 100) s += text(0, foot + 14, first);
  return { svg: s, height: foot + 20, find: px => Math.max(0, Math.min(here, Math.floor(px / band))) };
}

/* ---------- lines, one panel under another, all with the same dates ---------- */

const ticksFor = top => { const by = [1, 2, 5, 10, 20, 50, 100].find(s => top / s <= 3.2) || 200, out = []; for (let v = 0; v <= top + 1e-9; v += by) out.push(v); return out; };

/*
  panels = [{ name, shown, values, tall, top, ticks, step, zones, flags }]
  at = place of each point from 0 to 1; shown = the words for the picked point; step = flat until the next change
*/
export function linePanels(W, { panels, at, sel, from, to }) {
  const left = 26, right = 9, x = i => left + 7 + at[i] * (W - left - right - 14), many = at.length > 26;
  let s = '', y0 = 0;
  for (const p of panels) {
    const base = y0 + 28 + p.tall, y = v => base - v / p.top * p.tall;
    for (const z of p.zones || []) s += box(left, y(Math.min(p.top, z.to)), W - left - right, y(z.from) - y(Math.min(p.top, z.to)), z.fill);
    for (const t of p.ticks) s += line(left, y(t), W - right, y(t), t ? GRID : BASE) + text(left - 6, y(t) + 4.5, t, { at: 'end' });
    s += line(x(sel), y0 + 26, x(sel), base, SOFT);
    const pts = p.values.map((v, i) => [x(i), y(v)]);
    const d = pts.map(([a, b], i) => i ? (p.step ? `H${n1(a)}V${n1(b)}` : `L${n1(a)} ${n1(b)}`) : `M${n1(a)} ${n1(b)}`).join('');
    s += `<path d="${d}" fill="none" stroke="${COLOR.main}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`;
    pts.forEach(([a, b], i) => { if (!many || i === sel) s += `<circle cx="${n1(a)}" cy="${n1(b)}" r="${i === sel ? 8 : 6}" fill="#fff"/><circle cx="${n1(a)}" cy="${n1(b)}" r="${i === sel ? 6 : 4}" fill="${COLOR.main}"/>`; });
    for (const i of p.flags || []) s += `<path d="M${n1(x(i))} ${n1(y0 + 28)}l5 9h-10z" fill="#a8201a" stroke="#fff" stroke-width="1.5"/>`;
    s += text(0, y0 + 16, p.name, { size: 15, weight: 600, fill: TEXT }) + text(W - right, y0 + 17, p.shown, { size: 17, weight: 700, fill: TEXT, at: 'end' });
    y0 = base + 12;
  }
  s += text(left, y0 + 8, from) + (to !== from ? text(W - right, y0 + 8, to, { at: 'end' }) : '');
  return { svg: s, height: y0 + 14, find: px => at.reduce((best, _, i) => Math.abs(x(i) - px) < Math.abs(x(best) - px) ? i : best, 0) };
}
export { ticksFor };

/* ---------- a calendar: a column for each week, Monday at the top ---------- */

/* marks(day) gives { letter, kind: 'main' | 'light' | '', hiit } or null; first = the first Monday, as a day number */
export function calendar(W, { weeks, first, today, sel, marks, months }) {
  const left = 24, band = (W - left) / weeks, small = band < 17, wide = small ? Math.max(2, band - 1.5) : Math.min(24, band - 4), tall = small ? 11 : 19, row = tall + (small ? 2 : 4), top = 20;
  let s = '';
  /* a month's name goes over its first week, unless there is no room for it */
  let end = -9;
  months.forEach(([week, name], i) => {
    const x = left + week * band + (band - wide) / 2, next = months[i + 1];
    if (x < end || (!i && next && (next[0] - week) * band < 30)) return;
    s += x > W - 26 ? text(W, 12, name, { at: 'end' }) : text(x, 12, name); end = x + 32;
  });
  ['M', 'T', 'W', 'T', 'F', 'S', 'S'].forEach((d, i) => { if (!small || i % 2 === 0) s += text(0, top + i * row + tall / 2 + 4.5, d); });
  for (let i = 0; i < weeks * 7; i++) {
    const day = first + i, x = left + Math.floor(i / 7) * band + (band - wide) / 2, y = top + (i % 7) * row, m = day <= today ? marks(day) : null, mid = [x + wide / 2, y + tall / 2];
    if (day > today) { s += box(x, y, wide, tall, '#f8fafb', small ? 1.5 : 5); continue; }
    s += box(x, y, wide, tall, m?.kind ? COLOR[m.kind] : COLOR.none, small ? 1.5 : 5);
    if (m?.kind && !small) s += text(mid[0] - (m.hiit ? 3 : 0), mid[1] + 4.6, m.letter, { size: 13, weight: 700, fill: m.kind === 'main' ? '#fff' : '#0b1a2a', at: 'middle' });
    if (m?.hiit) s += small ? box(x, m.kind ? y + tall / 2 : y, wide, m.kind ? tall / 2 : tall, COLOR.hiit, 1.5)
      : m.kind ? `<circle cx="${n1(x + wide - 3)}" cy="${n1(y + 4)}" r="6.5" fill="#fff"/><circle cx="${n1(x + wide - 3)}" cy="${n1(y + 4)}" r="4.8" fill="${COLOR.hiit}"/>`
      : `<circle cx="${n1(mid[0])}" cy="${n1(mid[1])}" r="${tall / 2}" fill="${COLOR.hiit}"/>` + text(mid[0], mid[1] + 4.6, 'H', { size: 13, weight: 700, fill: '#0b1a2a', at: 'middle' });
    if (i === sel || (day === today && sel < 0)) s += `<rect x="${n1(x - 2)}" y="${n1(y - 2)}" width="${n1(wide + 4)}" height="${n1(tall + 4)}" rx="${small ? 2.5 : 7}" fill="none" stroke="${TEXT}" stroke-width="1.8"/>`;
  }
  return { svg: s, height: top + 7 * row, find: (px, py) => Math.min(today - first, Math.max(0, Math.min(weeks - 1, Math.floor((px - left) / band))) * 7 + Math.max(0, Math.min(6, Math.floor((py - top) / row)))) };
}

/* ---------- tapping, sliding a finger, or the arrow keys ---------- */

/*
  Keeps one chart up to date. make(width, picked) returns { svg, height, find };
  up and across say how far the arrow keys move; picked(i) is told about each new choice.
*/
export function live(svg, { make, start, last, across = 1, up = 0, picked }) {
  let sel = start, now, wide = 0;
  const draw = () => {
    wide = Math.round(svg.getBoundingClientRect().width) || 320;
    now = make(wide, sel); svg.setAttribute('viewBox', `0 0 ${wide} ${now.height}`); svg.style.height = now.height + 'px'; svg.innerHTML = now.svg;
  };
  const choose = i => { i = Math.max(0, Math.min(last, i)); if (i === sel) return; sel = i; draw(); picked(i); };
  const point = e => { const b = svg.getBoundingClientRect(); choose(now.find(e.clientX - b.left, e.clientY - b.top)); };
  svg.addEventListener('pointerdown', point);
  svg.addEventListener('pointermove', e => { if (e.buttons || e.pointerType === 'mouse') point(e); });
  svg.addEventListener('keydown', e => { const by = { ArrowLeft: -across, ArrowRight: across, ArrowUp: -up, ArrowDown: up }[e.key]; if (by) { e.preventDefault(); choose((sel < 0 ? last : sel) + by); } });
  draw();
  const watch = new ResizeObserver(() => { if (!svg.isConnected) watch.disconnect(); else if (Math.abs(svg.getBoundingClientRect().width - wide) > 1) draw(); });
  watch.observe(svg);
}
