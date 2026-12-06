// The house: its measurements, the pieces it is built from, and how it is
// drawn at any moment of the build (outside view and see-inside view).
//
// Geometry is in metres with y UP (ground floor at y = 0). Drawing happens in
// "metre space": the caller scales the canvas so 1 unit = 1 metre with y DOWN,
// so every draw call here uses -y.
import { tex } from './textures.js';
import { poly, rr, shade, mix, rgba, clamp } from './util.js';

export const SH = 3; // storey height
export const DV = { x: 2.4, y: 1.2 }; // how the depth of the house shows on screen (right and up)
export const DEPTH = 6; // real depth of the house
export const GROUND = 0.2; // the ground is this far below the top of the foundation
export const DOOR = { w: 1.0, h: 2.1 };
export const WIN = { s: { w: 1.0, h: 1.2 }, l: { w: 1.8, h: 1.2 } };
export const SILL = 0.9;
export const PCOLS = 8; export const PROWS = 4; // paint cells per room wall

export const ROOF_KINDS = {
  clay: { name: 'Clay tiles', edge: '#8a3f2b' },
  slate: { name: 'Slate', edge: '#3c434c' },
  metal: { name: 'Metal sheets', edge: '#3e5649' },
};
export const DOOR_STYLES = ['panel', 'glass', 'plank', 'modern'];
export const DOOR_COLORS = ['#8e2f2a', '#27506e', '#2f5d44', '#d8b23a', '#3a3d42', '#ece8de', '#7a5230'];
export const WIN_STYLES = { white: { frame: '#f1efe9', name: 'White frames' }, black: { frame: '#2c2f33', name: 'Black frames' }, wood: { frame: '#a8773f', name: 'Wooden frames' } };
export const PAINTS = [
  { id: 'white', name: 'white', c: '#f1eee6' }, { id: 'cream', name: 'cream', c: '#ead9b4' },
  { id: 'yellow', name: 'yellow', c: '#e8c95a' }, { id: 'peach', name: 'peach', c: '#e9a988' },
  { id: 'pink', name: 'pink', c: '#dc8fa6' }, { id: 'red', name: 'red', c: '#b9483f' },
  { id: 'purple', name: 'purple', c: '#9a7fc0' }, { id: 'blue', name: 'blue', c: '#6f9fc8' },
  { id: 'teal', name: 'teal', c: '#58a39b' }, { id: 'green', name: 'green', c: '#86b06c' },
  { id: 'grey', name: 'grey', c: '#a9adb0' }, { id: 'navy', name: 'dark blue', c: '#3c5878' },
];
export const paintColor = (id) => (PAINTS.find((p) => p.id === id) || PAINTS[0]).c;

export function defaultHouse(over = {}) {
  return {
    bays: 4, floors: 1, apex: { x: 4, h: 2 }, door: { x: 1.4 },
    windows: [{ x: 2.6, floor: 0, size: 's' }, { x: 5.2, floor: 0, size: 'l' }],
    wall: 'brick', wallColor: 'red', roof: 'clay', doorStyle: 'panel', doorColor: DOOR_COLORS[0],
    winStyle: 'white', floorKind: 'wood', ...over,
  };
}

// ── geometry ──────────────────────────────────────────────────
export function geo(h) {
  const w = h.bays * 2; const top = h.floors * SH;
  const ax = h.apex ? h.apex.x : w / 2; const ah = h.apex ? h.apex.h : 2;
  const L = Math.hypot(w - ax, ah);
  return { w, top, ax, ah, px: w / 2, peak: top + ah, L, rows: clamp(Math.round(L / 1.3), 2, 4) };
}

export function rooms(h) {
  const g = geo(h);
  const mk = (id, floor, side, name, short, water) => ({
    id, floor, side, name, short, water,
    x0: side ? g.px + 0.08 : 0.25, x1: side ? g.w - 0.25 : g.px - 0.08,
    y0: floor * SH, y1: floor * SH + SH - 0.25,
  });
  if (h.floors === 1) {
    return [mk('r0', 0, 0, 'living room and kitchen', 'Living + kitchen', 'kitchen'), mk('r1', 0, 1, 'bedroom and bathroom', 'Bed + bath', 'bath')];
  }
  return [
    mk('r0', 0, 0, 'living room', 'Living room', null), mk('r1', 0, 1, 'kitchen', 'Kitchen', 'kitchen'),
    mk('r2', 1, 0, 'bedroom', 'Bedroom', null), mk('r3', 1, 1, 'bathroom', 'Bathroom', 'bath'),
  ];
}
export function roomAt(h, x, y) {
  const px = geo(h).px; // the dividing wall decides left or right, so edges never pick the room next door
  return rooms(h).find((r) => y >= r.y0 - 0.1 && y < r.y0 + SH && (r.side ? x >= px && x <= r.x1 + 0.3 : x >= r.x0 - 0.3 && x < px)) || null;
}
/** Which room a window or the door belongs to. */
export function roomOfOpening(h, o) {
  const g = geo(h);
  const cx = o.x + (o.size ? WIN[o.size].w : DOOR.w) / 2;
  return `r${(o.floor || 0) * 2 + (cx > g.px ? 1 : 0)}`;
}

const rectPts = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
const centre = (pts) => [pts.reduce((a, p) => a + p[0], 0) / pts.length, pts.reduce((a, p) => a + p[1], 0) / pts.length];
const unit = (id, pts, extra = {}) => ({ id, pts, c: centre(pts), ...extra });

export function bayUnits(h, prefix) { // trench / foundation sections
  return Array.from({ length: h.bays }, (_, i) => unit(`${prefix}${i}`, rectPts(i * 2, -GROUND - 0.5, i * 2 + 2, 0.12), { bay: i }));
}
export function wallUnits(h) {
  const g = geo(h); const out = [];
  for (let f = 0; f < h.floors; f++) for (let r = 0; r < 2; r++) for (let b = 0; b < h.bays; b++) {
    const y0 = f * SH + r * 1.5;
    out.push(unit(`w${f}_${r}_${b}`, rectPts(b * 2, y0, b * 2 + 2, y0 + 1.5), { floor: f, row: r, bay: b, below: r || f ? `w${r ? f : f - 1}_${r ? 0 : 1}_${b}` : null, high: y0 >= 2.9 }));
  }
  out.push(unit('gable', [[0, g.top], [g.w, g.top], [g.ax, g.peak]], { gable: true, high: true, floor: h.floors, needsAll: true }));
  return out;
}
export function frameUnits(h) {
  const g = geo(h); const out = [];
  for (let f = 0; f < h.floors; f++) for (let b = 0; b < h.bays; b++) {
    out.push(unit(`f${f}_${b}`, rectPts(b * 2, f * SH, b * 2 + 2, f * SH + SH), { floor: f, bay: b, high: f > 0 }));
  }
  out.push(unit('fgable', [[0, g.top], [g.w, g.top], [g.ax, g.peak]], { gable: true, high: true, floor: h.floors }));
  return out;
}
export function joistUnits(h) {
  if (h.floors < 2) return [];
  return Array.from({ length: h.bays }, (_, b) => unit(`j${b}`, rectPts(b * 2, SH - 0.3, b * 2 + 2, SH + 0.05), { bay: b }));
}

function plane(g, side) {
  const A = [g.ax, g.peak]; const E = side === 'r' ? [g.w, g.top] : [0, g.top];
  const L = Math.hypot(E[0] - A[0], E[1] - A[1]) || 0.001;
  const Y = [(E[0] - A[0]) / L, (E[1] - A[1]) / L]; // down the slope
  const X = [DV.x / DEPTH, DV.y / DEPTH]; // into the depth
  return { A, L, X, Y, at: (u, v) => [A[0] + u * X[0] + v * Y[0], A[1] + u * X[1] + v * Y[1]] };
}
const OV = 0.45; // eave overhang

export function beamUnits(h) {
  const g = geo(h); const out = [];
  const strip = (a, b, t) => {
    const dx = b[0] - a[0]; const dy = b[1] - a[1]; const l = Math.hypot(dx, dy) || 1;
    const nx = (-dy / l) * t; const ny = (dx / l) * t;
    return [[a[0] - nx, a[1] - ny], [b[0] - nx, b[1] - ny], [b[0] + nx, b[1] + ny], [a[0] + nx, a[1] + ny]];
  };
  out.push(unit('tie', strip([0, g.top + 0.1], [g.w, g.top + 0.1], 0.14)));
  out.push(unit('rl', strip([0, g.top], [g.ax, g.peak], 0.14)));
  out.push(unit('rr', strip([g.w, g.top], [g.ax, g.peak], 0.14)));
  if (g.ah >= 2) out.push(unit('post', strip([g.ax, g.top], [g.ax, g.peak], 0.12)));
  const P = plane(g, 'r');
  for (let r = 0; r < g.rows; r++) {
    const v = P.L + OV - (r + 0.5) * ((P.L + OV) / g.rows);
    out.push(unit(`b${r}`, [P.at(0, v - 0.12), P.at(DEPTH, v - 0.12), P.at(DEPTH, v + 0.12), P.at(0, v + 0.12)], { row: r, needs: ['rl', 'rr'] }));
  }
  out.forEach((u) => { u.high = true; });
  return out;
}
export function coverUnits(h) {
  const g = geo(h); const P = plane(g, 'r'); const out = [];
  const rh = (P.L + OV) / g.rows;
  for (let r = 0; r < g.rows; r++) for (let k = 0; k < 2; k++) {
    const v1 = P.L + OV - r * rh; const v0 = v1 - rh;
    const u0 = k * (DEPTH / 2); const u1 = u0 + DEPTH / 2;
    out.push(unit(`t${r}_${k}`, [P.at(u0, v0), P.at(u1, v0), P.at(u1, v1), P.at(u0, v1)], { row: r, half: k, below: r ? `t${r - 1}_${k}` : null, high: true }));
  }
  return out;
}
export function openingUnits(h) {
  const out = [unit('door', rectPts(h.door.x, 0, h.door.x + DOOR.w, DOOR.h), { kind: 'door' })];
  h.windows.forEach((wn, i) => {
    const s = WIN[wn.size]; const y0 = wn.floor * SH + SILL;
    out.push(unit(`win${i}`, rectPts(wn.x, y0, wn.x + s.w, y0 + s.h), { kind: 'window', size: wn.size, high: wn.floor > 0 }));
  });
  return out;
}

/** Where pipes and cables run on the inside walls (y up). */
export function serviceRoutes(h) {
  const g = geo(h); const rs = rooms(h); const out = [];
  const main = [0.7, 0.35];
  rs.filter((r) => r.water).forEach((r) => {
    const tx = r.x1 - 0.9; const ty = r.y0 + 1.0;
    out.push({ id: `pipe_${r.id}`, kind: 'pipe', room: r.id, from: main, to: [tx, ty], path: [main, [tx, 0.35], [tx, ty]], label: r.water === 'kitchen' ? 'kitchen tap' : 'bath tap' });
  });
  const fuse = [0.75, 1.7];
  rs.forEach((r) => {
    const lx = (r.x0 + r.x1) / 2; const ly = r.y1 - 0.05;
    const up = r.y1 - 0.3;
    out.push({ id: `wire_${r.id}`, kind: 'wire', room: r.id, from: fuse, to: [lx, ly], path: [fuse, [0.75, up], [lx, up], [lx, ly]], label: 'lamp' });
  });
  void g;
  return out;
}

/** A finished house: everything built. */
export function fullProgress(h, over = {}) {
  const p = { trench: {}, found: {}, cured: true, frame: {}, wall: {}, joist: {}, beams: {}, cover: {}, wins: {}, door: true, pipes: {}, wires: {}, ins: {}, brd: {}, paint: {}, flr: {}, lights: false, scaffold: false, furniture: [] };
  bayUnits(h, 't').forEach((u) => { p.trench[u.id] = 1; p.found[u.id.replace('t', 'c')] = 1; });
  frameUnits(h).forEach((u) => { p.frame[u.id] = 1; });
  wallUnits(h).forEach((u) => { p.wall[u.id] = 1; });
  joistUnits(h).forEach((u) => { p.joist[u.id] = 1; });
  beamUnits(h).forEach((u) => { p.beams[u.id] = 1; });
  coverUnits(h).forEach((u) => { p.cover[u.id] = 1; });
  h.windows.forEach((_, i) => { p.wins[`win${i}`] = 1; });
  serviceRoutes(h).forEach((s) => { (s.kind === 'pipe' ? p.pipes : p.wires)[s.id] = 1; });
  rooms(h).forEach((r) => { p.ins[r.id] = 1; p.brd[r.id] = 1; p.flr[r.id] = 1; p.paint[r.id] = { color: 'cream', done: true }; });
  return { ...p, ...over };
}
export const emptyProgress = () => ({ trench: {}, found: {}, cured: false, frame: {}, wall: {}, joist: {}, beams: {}, cover: {}, wins: {}, door: false, pipes: {}, wires: {}, ins: {}, brd: {}, paint: {}, flr: {}, lights: false, scaffold: false, furniture: [] });

// ── drawing: parts ────────────────────────────────────────────
const pathPts = (ctx, pts) => { ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], -p[1]) : ctx.moveTo(p[0], -p[1]))); ctx.closePath(); };
const TIMBER = '#c9a26b';

export function wallFill(ctx, h) {
  return h.wall === 'timber' ? tex(ctx, 'boards', h.wallColor || 'red') : tex(ctx, 'brick', h.wallColor || 'red');
}

/** A window in a wall. (x, y) is its bottom-left in metres, y up. */
export function drawWindow(ctx, x, y, w, hgt, style = 'white', o = {}) {
  const fr = (WIN_STYLES[style] || WIN_STYLES.white).frame;
  const yt = -(y + hgt);
  // reveal
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(x - 0.03, yt - 0.03, w + 0.06, hgt + 0.06);
  // glass
  const gl = ctx.createLinearGradient(x, yt, x + w, yt + hgt);
  if (o.lit) { gl.addColorStop(0, '#ffe7a3'); gl.addColorStop(1, '#f2b95a'); } else if (o.inside) { gl.addColorStop(0, '#cfe6f5'); gl.addColorStop(1, '#a9d0ea'); } else { gl.addColorStop(0, '#9fc3d8'); gl.addColorStop(0.5, '#5f8196'); gl.addColorStop(1, '#3d5567'); }
  ctx.fillStyle = gl; ctx.fillRect(x, yt, w, hgt);
  if (!o.lit && !o.inside) { // sky reflection
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.beginPath(); ctx.moveTo(x, yt); ctx.lineTo(x + w * 0.55, yt); ctx.lineTo(x + w * 0.2, yt + hgt); ctx.lineTo(x, yt + hgt); ctx.fill();
  }
  // frame and bars
  const t = 0.07;
  ctx.fillStyle = fr;
  ctx.fillRect(x, yt, w, t); ctx.fillRect(x, yt + hgt - t, w, t); ctx.fillRect(x, yt, t, hgt); ctx.fillRect(x + w - t, yt, t, hgt);
  const bars = w > 1.4 ? 2 : 1;
  for (let i = 1; i <= bars; i++) ctx.fillRect(x + (w * i) / (bars + 1) - t / 2, yt, t, hgt);
  if (style !== 'black') ctx.fillRect(x, yt + hgt * 0.42, w, t * 0.8);
  ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(x + t, yt + t, w - 2 * t, 0.03);
  // sill
  if (!o.noSill) {
    ctx.fillStyle = shade(fr, style === 'black' ? 0.25 : -0.08); ctx.fillRect(x - 0.08, yt + hgt, w + 0.16, 0.08);
    ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.fillRect(x - 0.05, yt + hgt + 0.08, w + 0.1, 0.05);
  }
}

/** A door. (x, y) is its bottom-left in metres, y up. */
export function drawDoor(ctx, x, y, style = 'panel', color = DOOR_COLORS[0], o = {}) {
  const w = DOOR.w; const hh = DOOR.h; const yt = -(y + hh);
  ctx.fillStyle = '#efece5'; ctx.fillRect(x - 0.07, yt - 0.07, w + 0.14, hh + 0.07); // frame
  const gr = ctx.createLinearGradient(x, 0, x + w, 0);
  gr.addColorStop(0, shade(color, 0.1)); gr.addColorStop(1, shade(color, -0.14));
  ctx.fillStyle = gr; ctx.fillRect(x, yt, w, hh);
  const inset = (ix, iy, iw, ih, glass) => {
    ctx.fillStyle = glass ? (o.lit ? '#ffe2a0' : '#7fa2b6') : shade(color, -0.2); ctx.fillRect(x + ix, yt + iy, iw, ih);
    ctx.fillStyle = glass ? 'rgba(255,255,255,0.25)' : shade(color, 0.08); ctx.fillRect(x + ix + 0.025, yt + iy + 0.025, iw - 0.05, ih - 0.05);
    if (glass) { ctx.fillStyle = o.lit ? '#ffe2a0' : '#6b8ea3'; ctx.fillRect(x + ix + 0.04, yt + iy + 0.04, iw - 0.08, ih - 0.08); }
  };
  if (style === 'panel') { inset(0.12, 0.14, 0.32, 0.75); inset(0.56, 0.14, 0.32, 0.75); inset(0.12, 1.05, 0.32, 0.85); inset(0.56, 1.05, 0.32, 0.85); }
  else if (style === 'glass') { inset(0.14, 0.14, 0.72, 0.9, true); inset(0.14, 1.2, 0.72, 0.72); }
  else if (style === 'plank') {
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    for (let i = 1; i < 5; i++) ctx.fillRect(x + i * 0.2 - 0.01, yt, 0.02, hh);
    ctx.fillStyle = shade(color, -0.25); ctx.fillRect(x, yt + 0.3, w, 0.1); ctx.fillRect(x, yt + 1.6, w, 0.1);
  } else { inset(0.68, 0.18, 0.16, 1.7, true); }
  // handle
  ctx.fillStyle = '#d9c27a'; ctx.beginPath(); ctx.arc(x + (style === 'modern' ? 0.16 : w - 0.13), yt + hh * 0.52, 0.045, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(x, yt, w, 0.04);
  // step
  if (!o.noStep) {
    ctx.fillStyle = '#b3b2ad'; ctx.fillRect(x - 0.25, -y, w + 0.5, GROUND * 0.55);
    ctx.fillStyle = '#9c9b96'; ctx.fillRect(x - 0.4, -y + GROUND * 0.55, w + 0.8, GROUND * 0.45);
  }
}

function drawStuds(ctx, x0, y0, x1, y1, holes, brace) {
  const t = 0.09;
  ctx.fillStyle = TIMBER;
  ctx.fillRect(x0, -y0 - t, x1 - x0, t); ctx.fillRect(x0, -y1, x1 - x0, t);
  for (let x = x0; x <= x1 + 0.001; x += 0.5) {
    const sx = Math.min(x, x1 - t);
    let segs = [[y0, y1]];
    holes.forEach((hh) => {
      if (sx + t > hh.x0 && sx < hh.x1) segs = segs.flatMap(([a, b]) => [[a, Math.min(b, hh.y0)], [Math.max(a, hh.y1), b]]).filter(([a, b]) => b - a > 0.05);
    });
    segs.forEach(([a, b]) => { ctx.fillStyle = TIMBER; ctx.fillRect(sx, -b, t, b - a); ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(sx + t - 0.02, -b, 0.02, b - a); });
  }
  holes.forEach((hh) => {
    if (hh.x1 > x0 && hh.x0 < x1) {
      const a = Math.max(x0, hh.x0 - t); const b = Math.min(x1, hh.x1 + t);
      ctx.fillStyle = shade(TIMBER, -0.08);
      ctx.fillRect(a, -hh.y1 - t * 1.4, b - a, t * 1.4);
      if (hh.y0 > y0 + 0.2) ctx.fillRect(a, -hh.y0, b - a, t);
    }
  });
  if (brace) {
    ctx.strokeStyle = shade(TIMBER, -0.12); ctx.lineWidth = 0.07;
    ctx.beginPath(); ctx.moveTo(x0 + 0.05, -y0 - 0.05); ctx.lineTo(x1 - 0.05, -y1 + 0.05); ctx.stroke();
  }
}

function holesOf(h) {
  const out = [{ x0: h.door.x, x1: h.door.x + DOOR.w, y0: 0, y1: DOOR.h, floor: 0, door: true }];
  h.windows.forEach((wn, i) => { const s = WIN[wn.size]; const y0 = wn.floor * SH + SILL; out.push({ x0: wn.x, x1: wn.x + s.w, y0, y1: y0 + s.h, floor: wn.floor, i }); });
  return out;
}

function drawRoofPlane(ctx, h, g, p, side) {
  const P = plane(g, side);
  if (P.L < 0.2) return;
  const beams = p.beams; const cover = p.cover;
  const haveRafters = side === 'r' ? beams.rr : beams.rl;
  const anyCover = Object.keys(cover).length;
  if (!haveRafters && !anyCover) return;
  ctx.save();
  ctx.transform(P.X[0], -P.X[1], P.Y[0], -P.Y[1], P.A[0], -P.A[1]);
  const Lv = P.L + OV;
  if (haveRafters) { // rafters going back, battens across
    ctx.fillStyle = shade(TIMBER, side === 'r' ? -0.05 : -0.25);
    for (let u = 0; u <= DEPTH + 0.01; u += 1.2) ctx.fillRect(u - 0.12, 0, 0.24, Lv);
    for (let r = 0; r < g.rows; r++) {
      if (side === 'r' ? beams[`b${r}`] : beams[`b${r}`]) {
        const v = Lv - (r + 0.5) * (Lv / g.rows);
        ctx.fillStyle = shade(TIMBER, -0.16); ctx.fillRect(-0.1, v - 0.07, DEPTH + 0.2, 0.14);
      }
    }
  }
  if (anyCover) {
    const rh = Lv / g.rows;
    ctx.beginPath();
    for (let r = 0; r < g.rows; r++) for (let k = 0; k < 2; k++) {
      if (cover[`t${r}_${k}`]) ctx.rect(k * (DEPTH / 2) - (k ? 0 : 0.35), Lv - (r + 1) * rh - 0.01, DEPTH / 2 + 0.36, rh + 0.02);
    }
    ctx.save(); ctx.clip();
    ctx.fillStyle = tex(ctx, 'roof', h.roof, 0, 0, 2.2); ctx.fillRect(-0.5, 0, DEPTH + 1, Lv);
    const sh = ctx.createLinearGradient(0, 0, 0, Lv);
    if (side === 'r') { sh.addColorStop(0, 'rgba(255,255,255,0.10)'); sh.addColorStop(1, 'rgba(0,0,0,0.16)'); } else { sh.addColorStop(0, 'rgba(0,0,0,0.30)'); sh.addColorStop(1, 'rgba(0,0,0,0.42)'); }
    ctx.fillStyle = sh; ctx.fillRect(-0.5, 0, DEPTH + 1, Lv);
    ctx.restore();
    if (Object.keys(cover).length >= g.rows * 2) { // gutter + ridge
      ctx.fillStyle = '#5a5f66'; ctx.fillRect(-0.4, Lv - 0.02, DEPTH + 0.8, 0.14);
      ctx.fillStyle = shade(ROOF_KINDS[h.roof].edge, -0.15); ctx.fillRect(-0.4, -0.1, DEPTH + 0.8, 0.22);
    }
  }
  ctx.restore();
}

/**
 * The outside of the house as built so far.
 * ctx is in metre space with the origin at the house's bottom-left corner
 * (top of the foundation).
 */
export function drawExterior(ctx, h, p, o = {}) {
  const g = geo(h); const { w, top } = g;
  const holes = holesOf(h);
  const wallU = wallUnits(h); const placed = wallU.filter((u) => p.wall[u.id]);
  const rowsDone = (() => { // complete rows from the bottom, for the side wall
    let n = 0;
    for (let f = 0; f < h.floors; f++) for (let r = 0; r < 2; r++) {
      if (wallU.filter((u) => u.floor === f && u.row === r).every((u) => p.wall[u.id])) n++; else return n;
    }
    return n;
  })();
  const sideH = rowsDone * 1.5;
  const k = DV.y / DV.x;

  // ── trench and foundation ──
  const tr = bayUnits(h, 't');
  tr.forEach((u, i) => {
    const x0 = i * 2 - (i === 0 ? 0.25 : 0); const x1 = i * 2 + 2 + (i === h.bays - 1 ? 0.25 : 0);
    if (p.trench[`t${i}`] && !p.found[`c${i}`]) {
      ctx.fillStyle = '#3f2e20'; ctx.fillRect(x0, GROUND - 0.02, x1 - x0, 0.55);
      ctx.fillStyle = tex(ctx, 'dirt'); ctx.globalAlpha = 0.5; ctx.fillRect(x0, GROUND + 0.3, x1 - x0, 0.25); ctx.globalAlpha = 1;
      ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(x0, GROUND - 0.02, x1 - x0, 0.12);
    }
    if (p.found[`c${i}`]) {
      ctx.fillStyle = tex(ctx, 'concrete', p.cured ? 0.12 : -0.22);
      ctx.fillRect(x0, 0, x1 - x0, GROUND + 0.5);
      ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(x0, 0, x1 - x0, 0.04);
      ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.fillRect(x0, GROUND - 0.03, x1 - x0, 0.06);
    }
  });
  const foundAll = tr.every((u, i) => p.found[`c${i}`]);
  if (foundAll) { // the slab going back
    ctx.save(); ctx.transform(DV.x / DEPTH, -k * (DV.x / DEPTH), 0, 1, w + 0.25, 0);
    ctx.fillStyle = tex(ctx, 'concrete', p.cured ? 0.0 : -0.3); ctx.fillRect(0, 0, DEPTH, GROUND);
    ctx.restore();
    if (!placed.length && !Object.keys(p.frame).length) { // top of the slab while nothing stands on it
      ctx.fillStyle = tex(ctx, 'concrete', p.cured ? 0.2 : -0.15);
      poly(ctx, [[-0.25, 0], [w + 0.25, 0], [w + 0.25 + DV.x, -DV.y], [-0.25 + DV.x, -DV.y]]); ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.15)'; ctx.lineWidth = 0.03; ctx.stroke();
    }
  }

  // ── ground shadow ──
  const shH = Math.max(sideH, Object.keys(p.frame).length ? 1 : 0);
  if (shH > 0 && !o.noShadow) {
    ctx.fillStyle = 'rgba(20,25,30,0.20)';
    poly(ctx, [[w, GROUND], [w + DV.x, GROUND - DV.y], [w + DV.x + shH * 0.55, GROUND - DV.y + 0.12], [w + shH * 0.5, GROUND + 0.25]]); ctx.fill();
  }

  // ── side wall ──
  const drawSide = (fn) => { ctx.save(); ctx.transform(DV.x / DEPTH, -k * (DV.x / DEPTH), 0, 1, w, 0); fn(); ctx.restore(); };
  if (h.wall === 'timber') {
    const fDone = (f) => frameUnits(h).filter((u) => u.floor === f).every((u) => p.frame[u.id]);
    for (let f = 0; f < h.floors; f++) {
      if (fDone(f) && sideH < (f + 1) * SH) drawSide(() => drawStuds(ctx, 0, Math.max(f * SH, sideH), DEPTH, (f + 1) * SH, [], false));
    }
  }
  if (sideH > 0) {
    drawSide(() => {
      ctx.fillStyle = wallFill(ctx, h); ctx.fillRect(0, -sideH, DEPTH, sideH);
      ctx.fillStyle = 'rgba(15,20,30,0.30)'; ctx.fillRect(0, -sideH, DEPTH, sideH);
      for (let f = 0; f < h.floors; f++) { // one window per floor on the side
        if (sideH >= f * SH + 2.4) {
          const all = h.windows.length && h.windows.every((_, i) => p.wins[`win${i}`]);
          if (all) drawWindow(ctx, 2.1, f * SH + SILL, 1.8, 1.2, h.winStyle, { lit: p.lights && o.night });
          else { ctx.fillStyle = '#22262b'; ctx.fillRect(2.1, -(f * SH + SILL + 1.2), 1.8, 1.2); }
        }
      }
    });
  }
  // side gable does not exist: the roof comes down to the side wall

  // ── roof planes ──
  drawRoofPlane(ctx, h, g, p, 'l');
  drawRoofPlane(ctx, h, g, p, 'r');

  // ── floor beams between the storeys ──
  joistUnits(h).forEach((u) => {
    if (!p.joist[u.id]) return;
    ctx.fillStyle = shade(TIMBER, -0.1); ctx.fillRect(u.bay * 2, -SH - 0.02, 2, 0.3);
    ctx.fillStyle = shade(TIMBER, -0.3);
    for (let x = u.bay * 2 + 0.2; x < u.bay * 2 + 2; x += 0.4) ctx.fillRect(x, -SH + 0.02, 0.12, 0.22);
  });

  // ── timber frame on the front ──
  if (h.wall === 'timber') {
    frameUnits(h).forEach((u) => {
      if (!p.frame[u.id]) return;
      if (u.gable) {
        if (p.wall.gable) return;
        ctx.save(); pathPts(ctx, u.pts); ctx.clip();
        drawStuds(ctx, 0, g.top, w, g.peak, [], false);
        ctx.restore();
        return;
      }
      const covered = [0, 1].every((r) => p.wall[`w${u.floor}_${r}_${u.bay}`]);
      if (!covered) drawStuds(ctx, u.bay * 2, u.floor * SH, u.bay * 2 + 2, u.floor * SH + SH, holes.filter((x) => x.floor === u.floor), true);
    });
  }

  // ── front wall: the placed sections ──
  if (placed.length) {
    ctx.save();
    ctx.beginPath();
    placed.forEach((u) => {
      if (u.gable) { ctx.moveTo(0, -g.top); ctx.lineTo(w, -g.top); ctx.lineTo(g.ax, -g.peak); ctx.closePath(); } else ctx.rect(u.pts[0][0], -u.pts[2][1], 2, 1.5);
    });
    ctx.clip();
    ctx.fillStyle = wallFill(ctx, h); ctx.fillRect(0, -g.peak, w, g.peak);
    // light from the upper left, shade under the eaves
    const lg = ctx.createLinearGradient(0, -g.peak, w, 0);
    lg.addColorStop(0, 'rgba(255,245,220,0.10)'); lg.addColorStop(1, 'rgba(0,0,20,0.10)');
    ctx.fillStyle = lg; ctx.fillRect(0, -g.peak, w, g.peak);
    // corner boards on a timber house
    if (h.wall === 'timber') { ctx.fillStyle = '#efece5'; ctx.fillRect(0, -top, 0.14, top); ctx.fillRect(w - 0.14, -top, 0.14, top); }
    // openings
    holes.forEach((hh) => {
      ctx.fillStyle = '#1e2226'; ctx.fillRect(hh.x0, -hh.y1, hh.x1 - hh.x0, hh.y1 - hh.y0);
      ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.fillRect(hh.x0, -hh.y1, 0.1, hh.y1 - hh.y0);
      // lintel above, the beam that carries the wall over the opening
      if (h.wall === 'brick') { ctx.fillStyle = tex(ctx, 'concrete', 0.15); ctx.fillRect(hh.x0 - 0.2, -hh.y1 - 0.2, hh.x1 - hh.x0 + 0.4, 0.2); ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.fillRect(hh.x0 - 0.2, -hh.y1 - 0.02, hh.x1 - hh.x0 + 0.4, 0.02); } else { ctx.fillStyle = '#efece5'; ctx.fillRect(hh.x0 - 0.12, -hh.y1 - 0.14, hh.x1 - hh.x0 + 0.24, 0.14); ctx.fillRect(hh.x0 - 0.12, -hh.y1, 0.12, hh.y1 - hh.y0); ctx.fillRect(hh.x1, -hh.y1, 0.12, hh.y1 - hh.y0); }
    });
    ctx.restore();
  }

  // ── roof truss on the front, then the roof edge ──
  const b = p.beams;
  const stripe = (a, c, t, col) => { ctx.strokeStyle = col; ctx.lineWidth = t; ctx.lineCap = 'butt'; ctx.beginPath(); ctx.moveTo(a[0], -a[1]); ctx.lineTo(c[0], -c[1]); ctx.stroke(); };
  if (!p.wall.gable) {
    if (b.tie) stripe([0, top + 0.1], [w, top + 0.1], 0.2, shade(TIMBER, -0.05));
    if (b.post) stripe([g.ax, top + 0.2], [g.ax, g.peak - 0.1], 0.18, shade(TIMBER, -0.1));
  }
  const coverN = Object.keys(p.cover).length; const coverAll = coverN >= g.rows * 2;
  const Pl = plane(g, 'l'); const Pr = plane(g, 'r');
  const edgeCol = coverAll ? '#efece5' : TIMBER;
  if (b.rl) stripe(Pl.at(0, Pl.L + OV), Pl.at(0, -0.05), 0.24, edgeCol);
  if (b.rr) stripe(Pr.at(0, Pr.L + OV), Pr.at(0, -0.05), 0.24, edgeCol);
  if (coverAll) {
    const off = 0.14;
    const up = (P, v) => { const q = P.at(0, v); const nx = -P.Y[1]; const ny = P.Y[0]; const s = ny > 0 ? 1 : -1; return [q[0] + nx * off * s, q[1] + ny * off * s]; };
    stripe(up(Pl, Pl.L + OV), up(Pl, -0.1), 0.1, ROOF_KINDS[h.roof].edge);
    stripe(up(Pr, Pr.L + OV), up(Pr, -0.1), 0.1, ROOF_KINDS[h.roof].edge);
  }

  // ── windows and door ──
  h.windows.forEach((wn, i) => {
    if (!p.wins[`win${i}`]) return;
    const s = WIN[wn.size];
    drawWindow(ctx, wn.x, wn.floor * SH + SILL, s.w, s.h, h.winStyle, { lit: p.lights && o.night });
  });
  if (p.door) drawDoor(ctx, h.door.x, 0, h.doorStyle, h.doorColor, { lit: p.lights && o.night });
}

// ── drawing: see-inside view ──────────────────────────────────
const FLOOR_TEX = { wood: 'woodfloor', tile: 'tilefloor', carpet: 'carpet' };
export const FLOOR_D = 0.5; // how much floor you see in front of the back wall

function polyline(ctx, pts, k = 1) {
  // draw the first fraction k of a path
  let total = 0; const segs = [];
  for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); segs.push(l); total += l; }
  let left = total * k;
  ctx.beginPath(); ctx.moveTo(pts[0][0], -pts[0][1]);
  for (let i = 1; i < pts.length && left > 0; i++) {
    const l = segs[i - 1]; const f = Math.min(1, left / l);
    ctx.lineTo(pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f, -(pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f));
    left -= l;
  }
  ctx.stroke();
}

/**
 * The house with the front wall taken away, like a dollhouse.
 * o.hot = room id to highlight, o.partial = { [routeId]: 0..1 } for a pipe or cable being pulled.
 */
export function drawInterior(ctx, h, p, o = {}) {
  const g = geo(h); const { w, top } = g; const rs = rooms(h);
  const sect = h.wall === 'timber' ? tex(ctx, 'boards', h.wallColor) : tex(ctx, 'brick', h.wallColor);

  // roof space
  ctx.fillStyle = '#2b2622'; pathPts(ctx, [[0, top], [w, top], [g.ax, g.peak]]); ctx.fill();
  ctx.save(); pathPts(ctx, [[0, top], [w, top], [g.ax, g.peak]]); ctx.clip();
  ctx.strokeStyle = shade(TIMBER, -0.25); ctx.lineWidth = 0.14;
  ctx.beginPath(); ctx.moveTo(g.ax, -top); ctx.lineTo(g.ax, -g.peak);
  ctx.moveTo(g.ax, -top); ctx.lineTo(g.ax / 2, -(top + g.ah / 2)); ctx.moveTo(g.ax, -top); ctx.lineTo((g.ax + w) / 2, -(top + g.ah / 2)); ctx.stroke();
  ctx.fillStyle = tex(ctx, 'insulation'); ctx.globalAlpha = 0.85; ctx.fillRect(0, -top - 0.3, w, 0.3); ctx.globalAlpha = 1;
  ctx.restore();
  // roof covering seen from the end
  const edge = (a, c) => { ctx.lineCap = 'round'; ctx.strokeStyle = ROOF_KINDS[h.roof].edge; ctx.lineWidth = 0.3; ctx.beginPath(); ctx.moveTo(a[0], -a[1]); ctx.lineTo(c[0], -c[1]); ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 0.06; ctx.stroke(); ctx.lineCap = 'butt'; };
  const Pl = plane(g, 'l'); const Pr = plane(g, 'r');
  edge(Pl.at(0, Pl.L + OV), [g.ax, g.peak]); edge(Pr.at(0, Pr.L + OV), [g.ax, g.peak]);

  // foundation
  ctx.fillStyle = tex(ctx, 'concrete', 0.05); ctx.fillRect(-0.25, 0, w + 0.5, GROUND + 0.5);
  ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(-0.25, GROUND, w + 0.5, 0.5);

  rs.forEach((r) => {
    const rw = r.x1 - r.x0; const rh = r.y1 - r.y0;
    const wy = r.y0 + FLOOR_D; // bottom of the back wall
    ctx.save();
    ctx.beginPath(); ctx.rect(r.x0, -r.y1, rw, rh); ctx.clip();
    // back wall, layer by layer
    ctx.fillStyle = h.wall === 'timber' ? tex(ctx, 'studsinner') : tex(ctx, 'blockinner'); ctx.fillRect(r.x0, -r.y1, rw, rh);
    if (p.ins[r.id]) { ctx.fillStyle = tex(ctx, 'insulation'); ctx.fillRect(r.x0, -r.y1, rw, rh); }
    if (p.brd[r.id]) { ctx.fillStyle = tex(ctx, 'plasterboard', '', r.x0, 0); ctx.fillRect(r.x0, -r.y1, rw, rh); }
    const pt = p.paint[r.id];
    if (pt) {
      ctx.fillStyle = paintColor(pt.color);
      if (pt.done) ctx.fillRect(r.x0, -r.y1, rw, rh);
      else if (pt.cells) {
        const cw = rw / PCOLS; const ch = (rh - FLOOR_D) / PROWS;
        pt.cells.forEach((v, i) => { if (v) ctx.fillRect(r.x0 + (i % PCOLS) * cw - 0.02, -r.y1 + Math.floor(i / PCOLS) * ch - 0.02, cw + 0.04, ch + 0.04); });
      }
      if (pt.done) { // skirting board
        ctx.fillStyle = '#f3f1ec'; ctx.fillRect(r.x0, -wy - 0.12, rw, 0.12);
      }
    }
    // soft room shading: darker in the corners and under the ceiling
    const sg = ctx.createLinearGradient(0, -r.y1, 0, -wy);
    sg.addColorStop(0, 'rgba(0,0,0,0.22)'); sg.addColorStop(0.25, 'rgba(0,0,0,0.04)'); sg.addColorStop(1, 'rgba(0,0,0,0.10)');
    ctx.fillStyle = sg; ctx.fillRect(r.x0, -r.y1, rw, rh);
    const hg = ctx.createLinearGradient(r.x0, 0, r.x1, 0);
    hg.addColorStop(0, 'rgba(0,0,0,0.16)'); hg.addColorStop(0.12, 'rgba(0,0,0,0)'); hg.addColorStop(0.88, 'rgba(0,0,0,0)'); hg.addColorStop(1, 'rgba(0,0,0,0.16)');
    ctx.fillStyle = hg; ctx.fillRect(r.x0, -r.y1, rw, rh);

    // window in the back wall
    if (!o.noBackWindows) {
      const ww = Math.min(1.6, rw * 0.4); const wx = r.x0 + rw * 0.5 - ww / 2 + (r.side ? -rw * 0.12 : rw * 0.12);
      drawWindow(ctx, wx, r.y0 + 1.25, ww, 1.05, h.winStyle, { inside: true, noSill: false });
    }

    // floor
    ctx.fillStyle = p.flr[r.id] ? tex(ctx, FLOOR_TEX[h.floorKind] || 'woodfloor', '', r.x0, -r.y0) : (r.floor ? shade(TIMBER, -0.18) : tex(ctx, 'concrete', -0.05));
    ctx.fillRect(r.x0, -wy, rw, FLOOR_D);
    if (!p.flr[r.id] && r.floor) { ctx.fillStyle = 'rgba(0,0,0,0.2)'; for (let x = r.x0; x < r.x1; x += 0.6) ctx.fillRect(x, -wy, 0.03, FLOOR_D); }
    const fg = ctx.createLinearGradient(0, -wy, 0, -r.y0);
    fg.addColorStop(0, 'rgba(0,0,0,0.28)'); fg.addColorStop(0.35, 'rgba(0,0,0,0.02)'); fg.addColorStop(1, 'rgba(255,255,255,0.06)');
    ctx.fillStyle = fg; ctx.fillRect(r.x0, -wy, rw, FLOOR_D);
    ctx.restore();
  });

  // stairs for a two-floor house (in the first room, along the back wall)
  if (h.floors === 2) {
    const r = rs[0]; const n = 10; const sx = r.x1 - 0.15; const base = r.y0 + FLOOR_D;
    const run = Math.min(0.28, (r.x1 - r.x0 - 0.8) / n); const rise = (SH - FLOOR_D + 0.2) / n;
    for (let i = 0; i < n; i++) {
      const x = sx - (i + 1) * run; const hgt = (i + 1) * rise;
      ctx.fillStyle = shade('#b99262', -0.04 * (i % 2) - 0.08); ctx.fillRect(x, -(base + hgt), run + 0.01, hgt);
      ctx.fillStyle = '#d9b98a'; ctx.fillRect(x - 0.02, -(base + hgt), run + 0.03, 0.05);
    }
    ctx.strokeStyle = '#5f4a30'; ctx.lineWidth = 0.06; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(sx - run * 0.5, -(base + rise + 0.9)); ctx.lineTo(sx - (n - 0.5) * run, -(base + n * rise + 0.9)); ctx.stroke();
    for (let i = 0; i < n; i += 3) { const x = sx - (i + 0.5) * run; ctx.beginPath(); ctx.moveTo(x, -(base + (i + 1) * rise)); ctx.lineTo(x, -(base + (i + 1) * rise + 0.9)); ctx.stroke(); }
    ctx.lineCap = 'butt';
  }

  // pipes and cables (hidden once the boards are on)
  serviceRoutes(h).forEach((s) => {
    const done = (s.kind === 'pipe' ? p.pipes : p.wires)[s.id];
    const part = o.partial && o.partial[s.id];
    const boarded = p.brd[s.room];
    if ((done || part) && !boarded) {
      ctx.lineJoin = 'round'; ctx.lineCap = 'round';
      if (s.kind === 'pipe') { ctx.strokeStyle = '#2f6fb5'; ctx.lineWidth = 0.11; polyline(ctx, s.path, done ? 1 : part); ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 0.03; polyline(ctx, s.path, done ? 1 : part); } else { ctx.strokeStyle = '#e0b021'; ctx.lineWidth = 0.06; polyline(ctx, s.path, done ? 1 : part); }
      ctx.lineCap = 'butt';
    }
    if (done) {
      const [tx, ty] = s.to;
      if (s.kind === 'pipe') { // tap
        ctx.fillStyle = '#c9ced3'; ctx.fillRect(tx - 0.05, -ty - 0.02, 0.1, 0.16); ctx.fillRect(tx - 0.05, -ty - 0.08, 0.26, 0.07);
        ctx.fillRect(tx + 0.16, -ty - 0.08, 0.06, 0.14);
        if (o.water) { ctx.strokeStyle = 'rgba(120,180,235,0.85)'; ctx.lineWidth = 0.04; ctx.beginPath(); ctx.moveTo(tx + 0.19, -ty + 0.06); ctx.lineTo(tx + 0.19, -ty + 0.45 + Math.sin((o.t || 0) * 20) * 0.03); ctx.stroke(); }
      } else { // ceiling lamp
        ctx.strokeStyle = '#2b2b2b'; ctx.lineWidth = 0.03; ctx.beginPath(); ctx.moveTo(tx, -ty); ctx.lineTo(tx, -ty + 0.3); ctx.stroke();
        ctx.fillStyle = p.lights ? '#fff3c4' : '#e8e4da'; ctx.beginPath(); ctx.arc(tx, -ty + 0.38, 0.11, 0, 7); ctx.fill();
        if (p.lights) {
          const r = rs.find((x) => x.id === s.room);
          const lg = ctx.createRadialGradient(tx, -ty + 0.4, 0.05, tx, -ty + 0.4, 3.2);
          lg.addColorStop(0, 'rgba(255,236,170,0.55)'); lg.addColorStop(0.3, 'rgba(255,230,160,0.16)'); lg.addColorStop(1, 'rgba(255,230,160,0)');
          ctx.save(); ctx.beginPath(); ctx.rect(r.x0, -r.y1, r.x1 - r.x0, r.y1 - r.y0); ctx.clip();
          ctx.fillStyle = lg; ctx.fillRect(r.x0, -r.y1, r.x1 - r.x0, r.y1 - r.y0); ctx.restore();
        }
      }
    }
  });
  // water main and fuse box
  if (!rs.every((r) => p.brd[r.id]) || o.showMains) {
    ctx.fillStyle = '#2f6fb5'; rr(ctx, 0.5, -0.55, 0.4, 0.4, 0.08); ctx.fill();
    ctx.fillStyle = '#d7dde2'; ctx.beginPath(); ctx.arc(0.7, -0.35, 0.1, 0, 7); ctx.fill();
    ctx.fillStyle = '#6d7379'; rr(ctx, 0.5, -2.0, 0.5, 0.6, 0.05); ctx.fill();
    ctx.fillStyle = '#e0b021'; ctx.fillRect(0.58, -1.9, 0.34, 0.08); ctx.fillStyle = '#30353a'; for (let i = 0; i < 4; i++) ctx.fillRect(0.58 + i * 0.09, -1.75, 0.06, 0.2);
  }

  // the cut walls, floors and partition in front
  ctx.fillStyle = sect; ctx.fillRect(0, -top, 0.25, top); ctx.fillRect(w - 0.25, -top, 0.25, top);
  ctx.fillStyle = 'rgba(20,24,30,0.45)'; ctx.fillRect(0, -top, 0.25, top); ctx.fillRect(w - 0.25, -top, 0.25, top);
  ctx.fillStyle = '#d9d6cf'; ctx.fillRect(g.px - 0.08, -top, 0.16, top);
  ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.fillRect(g.px + 0.03, -top, 0.05, top);
  for (let f = 1; f <= h.floors; f++) {
    ctx.fillStyle = f === h.floors ? '#cfccc5' : shade(TIMBER, -0.12); ctx.fillRect(0.25, -(f * SH), w - 0.5, 0.25);
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(0.25, -(f * SH) + 0.2, w - 0.5, 0.05);
  }
  // doorways in the partition
  rs.filter((r) => r.side === 0).forEach((r) => {
    ctx.fillStyle = '#3a3531'; ctx.fillRect(g.px - 0.08, -(r.y0 + FLOOR_D + 2.0), 0.16, 2.0 + FLOOR_D * 0.0);
    ctx.fillStyle = '#efece5'; ctx.fillRect(g.px - 0.1, -(r.y0 + FLOOR_D + 2.05), 0.2, 0.06);
  });

  if (o.hot) {
    const r = rs.find((x) => x.id === o.hot);
    if (r) { ctx.strokeStyle = 'rgba(255,214,64,0.95)'; ctx.lineWidth = 0.08; ctx.setLineDash([0.3, 0.2]); ctx.strokeRect(r.x0 + 0.05, -r.y1 + 0.05, r.x1 - r.x0 - 0.1, r.y1 - r.y0 - 0.1); ctx.setLineDash([]); }
  }
}

/** A few ready-made houses for the neighbours on the street. */
export function neighbourHouse(seed, style = {}) {
  const pick = (arr, k) => arr[(seed * 7 + k * 13) % arr.length];
  const bays = 3 + (seed % 3); const floors = 1 + ((seed >> 1) % 2); const w = bays * 2;
  const wall = style.wall || pick(['brick', 'timber'], 1);
  const colors = wall === 'brick' ? (style.brick || ['red', 'sand', 'grey']) : (style.boards || ['red', 'white', 'yellow', 'blue']);
  const windows = [];
  for (let f = 0; f < floors; f++) {
    windows.push({ x: f ? 0.8 : 2.4, floor: f, size: 's' });
    windows.push({ x: w - 2.6, floor: f, size: bays > 3 ? 'l' : 's' });
  }
  return defaultHouse({
    bays, floors, apex: { x: w / 2 + ((seed % 2) ? 0 : -1), h: 2 + (seed % 2) }, door: { x: 0.8 }, windows,
    wall, wallColor: pick(colors, 2), roof: style.roof || pick(['clay', 'slate', 'metal'], 3), doorStyle: pick(DOOR_STYLES, 4), doorColor: pick(DOOR_COLORS, 5), winStyle: pick(['white', 'white', 'black', 'wood'], 6),
  });
}

export { mix, rgba };
