// Landscapes, trees and building-site props, all painted in code.
// Backdrops are pre-rendered into a few wide strips per place and only slid
// sideways each frame, so a phone can redraw them 60 times a second.
import { TAU, clamp, lerp, rng, hash, mix, shade, rgba, rr, poly } from './util.js';
import { tex, texCanvas, PPM } from './textures.js';

const REF = 240; // backdrop layers are painted in "ref units": the sky above the horizon is 240 tall
const pixelRatio = () => Math.min((typeof window !== 'undefined' && window.devicePixelRatio) || 1, 2);

// ── seamless noise ────────────────────────────────────────────
function pnoise(r, n, smooth = true) {
  const v = []; for (let i = 0; i < n; i++) v.push(r());
  return (u) => {
    const f = (((u % 1) + 1) % 1) * n;
    const i = Math.floor(f) % n; let t = f - Math.floor(f);
    if (smooth) t = t * t * (3 - 2 * t);
    return v[i] + (v[(i + 1) % n] - v[i]) * t;
  };
}
/** Wrap-around fractal noise in 0..1: the profile at u = 0 and u = 1 match, so strips tile. */
function fbm(r, n0, oct, smooth = true, gain = 0.5) {
  const ns = []; const amps = []; let amp = 1; let tot = 0;
  for (let o = 0; o < oct; o++) { ns.push(pnoise(r, n0 * (1 << o), smooth)); amps.push(amp); tot += amp; amp *= gain; }
  return (u) => { let s = 0; for (let o = 0; o < oct; o++) s += ns[o](u) * amps[o]; return s / tot; };
}

/** Draw something that may straddle the strip's seam: it is painted at x and one strip either side. */
function wrapDraw(g, TW, x, seed, draw) {
  for (const dx of [-TW, 0, TW]) {
    if (x + dx < -260 || x + dx > TW + 260) continue;
    g.save(); g.translate(x + dx, 0); draw(rng(seed)); g.restore();
  }
}

function ridge(g, TW, prof, fill, step = 2) {
  g.beginPath(); g.moveTo(0, 3);
  for (let x = 0; x <= TW; x += step) g.lineTo(x, -prof(x / TW));
  g.lineTo(TW, -prof(1)); g.lineTo(TW, 3); g.closePath();
  g.fillStyle = fill; g.fill();
}
const vg = (g, y0, y1, stops) => { const gr = g.createLinearGradient(0, y0, 0, y1); stops.forEach(([o, c]) => gr.addColorStop(o, c)); return gr; };

// ── painted pieces used by the backdrops (ref units, y = 0 is the horizon, up is negative) ──
function mountains(g, TW, prof, o) {
  // Everything is worked out on a strip that runs past both edges and repeats
  // exactly every TW, so faces and snow that cross the seam match up.
  const N = Math.round(TW / 3); const step = TW / N; const EXT = 130; const pts = [];
  for (let i = -EXT; i <= N + EXT; i++) pts.push([i * step, -prof(i / N)]);
  const top = Math.min(...pts.map((p) => p[1]));
  const seed = o.seed || 5;
  const each = (x, fn) => { for (const dx of [-TW, 0, TW]) fn(x + dx); };
  g.save();
  g.beginPath(); g.moveTo(pts[0][0], 3); pts.forEach((p) => g.lineTo(p[0], p[1])); g.lineTo(pts[pts.length - 1][0], 3); g.closePath(); g.clip();
  g.fillStyle = vg(g, top, 0, [[0, o.rock], [1, o.rockLow || o.rock]]); g.fillRect(0, top - 2, TW, 6 - top);
  const r = rng(seed);
  // rock strata: faint slanted streaks
  for (let i = 0; i < 700; i++) {
    const x0 = r() * TW; const y = top + r() * (-top); const l = 5 + r() * 22;
    g.strokeStyle = rgba(r() > 0.5 ? '#000000' : '#ffffff', 0.035 + r() * 0.045); g.lineWidth = 0.8 + r() * 1.6;
    each(x0, (x) => { g.beginPath(); g.moveTo(x, y); g.lineTo(x + l * 0.45, y + l); g.stroke(); });
  }
  if (o.snow) {
    const sn = fbm(rng(seed + 31), 34, 4, false, 0.6);
    g.beginPath(); g.moveTo(0, top - 5);
    g.lineTo(TW, top - 5);
    for (let x = TW; x >= 0; x -= 2) g.lineTo(x, -(o.snowline + (sn(x / TW) - 0.5) * o.snowJag));
    g.lineTo(0, -(o.snowline + (sn(0) - 0.5) * o.snowJag));
    g.closePath(); g.fillStyle = o.snow; g.fill();
    // long fingers of snow lying in the gullies below the snowline
    for (let i = 0; i < (o.fingers || 0); i++) {
      const x0 = r() * TW; const y0 = -(o.snowline + 6); const l = 10 + r() * 34; const a = 2 + r() * 3; const b = 2 + r() * 3;
      g.fillStyle = rgba(o.snow, 0.75);
      each(x0, (x) => { g.beginPath(); g.moveTo(x - a, y0); g.lineTo(x + b, y0); g.lineTo(x + l * 0.35 + 1, y0 + l); g.closePath(); g.fill(); });
    }
  }
  for (let i = 0; i < (o.outcrops || 0); i++) { // dark rock showing through the snow on steep ground
    const x0 = r() * TW; const y = top + r() * (-(o.snowline) - top) * 1.15; const l = 5 + r() * 16; const w = 1.5 + r() * 5;
    g.fillStyle = rgba(o.rock, 0.5 + r() * 0.35);
    each(x0, (x) => { g.beginPath(); g.moveTo(x, y); g.lineTo(x + w, y + l * 0.2); g.lineTo(x + w * 0.9 + l * 0.3, y + l); g.lineTo(x + l * 0.22, y + l * 0.8); g.closePath(); g.fill(); });
  }
  // light from the upper left: the right-hand face of every peak falls into shadow
  const win = 5;
  for (let i = win; i < pts.length - win; i++) {
    let peak = true;
    for (let k = 1; k <= win; k++) if (pts[i - k][1] < pts[i][1] || pts[i + k][1] <= pts[i][1]) { peak = false; break; }
    if (!peak || -pts[i][1] < (o.minPeak || 30)) continue;
    const q = rng(seed * 977 + ((((i - EXT) % N) + N) % N) * 13 + 1); // the same peak gets the same faces in every copy
    let j = i; while (j < pts.length - 1 && pts[j + 1][1] >= pts[j][1] - 0.6 && j - i < 60) j++;
    let k = i; while (k > 0 && pts[k - 1][1] >= pts[k][1] - 0.6 && i - k < 60) k--;
    const [px, py] = pts[i]; const hgt = -py;
    g.beginPath(); g.moveTo(px, py);
    for (let n = i + 1; n <= j; n++) g.lineTo(pts[n][0], pts[n][1]);
    g.lineTo(pts[j][0] + hgt * (0.18 + q() * 0.3), 3); // the shadow's far edge leans, like the slope it lies on
    let ex = px + (q() - 0.2) * hgt * 0.22;
    g.lineTo(ex, 3);
    for (let sI = 4; sI >= 1; sI--) { ex = px + (q() - 0.35) * hgt * 0.12 * sI; g.lineTo(ex, py + (hgt * sI) / 5.2); }
    g.closePath(); g.fillStyle = o.shadow || 'rgba(30,45,70,0.26)'; g.fill();
    g.beginPath(); g.moveTo(px, py);
    for (let n = i - 1; n >= k; n--) g.lineTo(pts[n][0], pts[n][1]);
    g.lineTo(px - hgt * 0.1, py + hgt * 0.5); g.closePath();
    g.fillStyle = o.light || 'rgba(255,250,235,0.10)'; g.fill();
    // smaller spurs running down from the peak break the big faces into ridges and gullies
    for (let sI = 0; sI < 4; sI++) {
      const dir = sI % 2 ? 1 : -1; const ang = (0.25 + q() * 0.75) * dir; const len = hgt * (0.35 + q() * 0.5);
      const ex2 = px + Math.sin(ang) * len; const ey2 = py + Math.cos(ang) * len; const wdt = len * (0.1 + q() * 0.14);
      g.beginPath(); g.moveTo(px + ang * 2, py + 2); g.lineTo(ex2, ey2); g.lineTo(ex2 + wdt, ey2 + wdt * 0.2); g.closePath();
      g.fillStyle = o.shadow || 'rgba(30,45,70,0.26)'; g.globalAlpha = 0.5; g.fill();
      g.beginPath(); g.moveTo(px + ang * 2, py + 2); g.lineTo(ex2, ey2); g.lineTo(ex2 - wdt * 0.8, ey2 + wdt * 0.1); g.closePath();
      g.globalAlpha = 0.45; g.fillStyle = o.light || 'rgba(255,250,235,0.10)'; g.fill(); g.globalAlpha = 1;
    }
  }
  if (o.haze) { g.fillStyle = vg(g, top * 0.55, 0, [[0, rgba(o.haze, 0)], [1, rgba(o.haze, o.hazeA ?? 0.6)]]); g.fillRect(0, top, TW, 4 - top); }
  g.restore();
}

function forestRidge(g, TW, prof, col, o = {}) {
  const r = rng(o.seed || 9);
  ridge(g, TW, prof, vg(g, -(o.h || 60), 0, [[0, col], [1, o.low || shade(col, -0.12)]]));
  const sp = o.spacing || 4;
  for (let x = 0; x < TW; x += sp * (0.6 + r() * 0.8)) {
    const y = -prof(x / TW); const s = (o.size || 4) * (0.7 + r() * 0.7);
    for (const dx of [-TW, 0, TW]) {
      g.fillStyle = shade(col, (r() - 0.5) * 0.12);
      g.beginPath();
      if (o.conifer) { g.moveTo(x + dx - s * 0.45, y + 1); g.lineTo(x + dx, y - s * 1.5); g.lineTo(x + dx + s * 0.45, y + 1); } else g.arc(x + dx, y, s * 0.7, 0, TAU);
      g.fill();
    }
  }
  g.save();
  g.beginPath(); g.moveTo(0, 3);
  for (let x = 0; x <= TW; x += 2) g.lineTo(x, -prof(x / TW) - 1);
  g.lineTo(TW, 3); g.closePath(); g.clip();
  for (let i = 0; i < (o.mottle || 260); i++) {
    const x = r() * TW; const y = -r() * (o.h || 60);
    g.fillStyle = rgba(r() > 0.5 ? (o.hi || '#ffffff') : '#000000', 0.05 + r() * 0.05);
    g.beginPath(); g.ellipse(x, y, 2 + r() * 6, 1.5 + r() * 3, 0, 0, TAU); g.fill();
  }
  g.restore();
}

function water(g, TW, yTop, stops, r, o = {}) {
  g.fillStyle = vg(g, yTop, 0, stops); g.fillRect(0, yTop, TW, 3 - yTop);
  for (let i = 0; i < (o.n || 90); i++) {
    const y = yTop + 1 + r() * (-yTop - 1); const k = (y - yTop) / -yTop;
    const l = (8 + r() * 60) * (0.4 + k); const x = r() * TW;
    g.strokeStyle = rgba(r() > 0.4 ? (o.light || '#ffffff') : (o.dark || '#1f3a4a'), (0.05 + r() * 0.14) * (o.a || 1));
    g.lineWidth = 0.35 + k * 0.7;
    for (const dx of [-TW, 0, TW]) { g.beginPath(); g.moveTo(x + dx, y); g.lineTo(x + dx + l, y); g.stroke(); }
  }
}

function mDeciduous(g, r, h, col, trunk = '#4a3b2e') {
  const lw = Math.max(0.5, h * 0.045);
  g.strokeStyle = trunk; g.lineWidth = lw; g.lineCap = 'round';
  g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo((r() - 0.5) * h * 0.1, -h * 0.3, (r() - 0.5) * h * 0.06, -h * 0.6); g.stroke();
  const n = 8 + Math.floor(h / 5); const bl = [];
  for (let i = 0; i < n; i++) { const a = r() * TAU; const d = Math.sqrt(r()); bl.push([Math.cos(a) * d * h * 0.27, -h * 0.64 + Math.sin(a) * d * h * 0.32, h * (0.1 + r() * 0.09)]); }
  g.fillStyle = shade(col, -0.3); bl.forEach(([x, y, q]) => { g.beginPath(); g.arc(x + q * 0.25, y + q * 0.3, q, 0, TAU); g.fill(); });
  g.fillStyle = col; bl.forEach(([x, y, q]) => { g.beginPath(); g.arc(x, y, q * 0.95, 0, TAU); g.fill(); });
  g.fillStyle = shade(col, 0.2); bl.forEach(([x, y, q]) => { g.beginPath(); g.arc(x - q * 0.32, y - q * 0.36, q * 0.55, 0, TAU); g.fill(); });
  for (let i = 0; i < n * 5; i++) {
    const b = bl[Math.floor(r() * n)]; const a = r() * TAU; const d = r() * b[2];
    g.fillStyle = rgba(r() > 0.5 ? '#fff6c0' : '#10200c', 0.14);
    g.fillRect(b[0] + Math.cos(a) * d, b[1] + Math.sin(a) * d, h * 0.02, h * 0.02);
  }
}
function mConifer(g, r, h, col, snow = 0) {
  g.fillStyle = '#3b2d22'; g.fillRect(-h * 0.02, -h * 0.14, h * 0.04, h * 0.14);
  const tiers = 6;
  for (let i = 0; i < tiers; i++) {
    const k = i / (tiers - 1); const y0 = -h * (0.1 + k * 0.72); const w = h * (0.22 - k * 0.16) * (0.9 + r() * 0.2);
    const top = y0 - h * 0.26;
    g.fillStyle = shade(col, -0.05 + k * 0.1);
    g.beginPath(); g.moveTo(0, top); g.lineTo(-w, y0 + h * 0.02); g.lineTo(-w * 0.5, y0 - h * 0.01); g.lineTo(0, y0 + h * 0.025); g.lineTo(w * 0.5, y0 - h * 0.01); g.lineTo(w, y0 + h * 0.02); g.closePath(); g.fill();
    g.fillStyle = 'rgba(0,0,0,0.22)';
    g.beginPath(); g.moveTo(0, top); g.lineTo(0, y0 + h * 0.025); g.lineTo(w * 0.5, y0 - h * 0.01); g.lineTo(w, y0 + h * 0.02); g.closePath(); g.fill();
    if (snow) {
      g.fillStyle = rgba('#f4f8fc', snow);
      g.beginPath(); g.moveTo(0, top); g.lineTo(-w * 0.95, y0 + h * 0.01); g.lineTo(-w * 0.55, y0 - h * 0.05); g.lineTo(-w * 0.1, y0 - h * 0.03); g.lineTo(w * 0.25, y0 - h * 0.1); g.closePath(); g.fill();
    }
  }
}
function mPalm(g, r, h, lean = 0.2, col = '#4b7a3a', haze = null, hz = 0) {
  const tx = lean * h * 0.35; const c = (v) => (haze ? mix(v, haze, hz) : v);
  g.lineCap = 'round';
  g.strokeStyle = c('#6f5a44'); g.lineWidth = Math.max(0.6, h * 0.045);
  g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(tx * 0.15, -h * 0.55, tx, -h); g.stroke();
  g.strokeStyle = c('#9a8463'); g.lineWidth = Math.max(0.25, h * 0.014);
  g.beginPath(); g.moveTo(-h * 0.012, 0); g.quadraticCurveTo(tx * 0.15 - h * 0.012, -h * 0.55, tx - h * 0.01, -h); g.stroke();
  const n = 10;
  for (let pass = 0; pass < 2; pass++) for (let i = 0; i < n; i++) {
    const a = -Math.PI * (0.02 + (i / (n - 1)) * 0.96) + (r() - 0.5) * 0.2;
    const L = h * (0.3 + r() * 0.1);
    const ex = tx + Math.cos(a) * L; const ey = -h + Math.sin(a) * L * 0.55 + L * 0.42;
    const cx = tx + Math.cos(a) * L * 0.55; const cy = -h + Math.sin(a) * L * 0.75 - L * 0.12;
    if (pass === 0) {
      // hanging leaflets
      g.strokeStyle = c(shade(col, -0.2)); g.lineWidth = Math.max(0.3, h * 0.012);
      for (let s = 2; s <= 9; s++) {
        const q = s / 9; const x = (1 - q) * (1 - q) * tx + 2 * (1 - q) * q * cx + q * q * ex; const y = (1 - q) * (1 - q) * -h + 2 * (1 - q) * q * cy + q * q * ey;
        g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * L * 0.05, y + L * 0.2 * (1 - q * 0.5)); g.stroke();
      }
    } else {
      g.strokeStyle = c(shade(col, i < n / 2 ? 0.12 : -0.02)); g.lineWidth = Math.max(0.5, h * 0.022);
      g.beginPath(); g.moveTo(tx, -h); g.quadraticCurveTo(cx, cy, ex, ey); g.stroke();
    }
  }
  g.fillStyle = c('#4a3524');
  g.beginPath(); g.arc(tx - h * 0.015, -h + h * 0.035, h * 0.022, 0, TAU); g.arc(tx + h * 0.02, -h + h * 0.04, h * 0.022, 0, TAU); g.fill();
}

/** A little building seen from far off. Origin at its base centre. */
function mHouse(g, r, w, h, wall, roofCol, o = {}) {
  const gr = g.createLinearGradient(-w / 2, 0, w / 2, 0);
  gr.addColorStop(0, shade(wall, 0.08)); gr.addColorStop(1, shade(wall, -0.14));
  g.fillStyle = gr; g.fillRect(-w / 2, -h, w, h);
  const rh = o.rh ?? h * 0.42;
  if (o.flat) {
    g.fillStyle = shade(wall, -0.2); g.fillRect(-w / 2 - 0.5, -h - 1.2, w + 1, 1.4);
  } else if (o.gable) {
    g.fillStyle = gr; poly(g, [[-w / 2, -h], [0, -h - rh], [w / 2, -h]]); g.fill();
    g.strokeStyle = roofCol; g.lineWidth = Math.max(0.8, w * 0.045); g.lineJoin = 'miter';
    g.beginPath(); g.moveTo(-w / 2 - 1, -h + 0.4); g.lineTo(0, -h - rh); g.lineTo(w / 2 + 1, -h + 0.4); g.stroke();
  } else {
    g.fillStyle = vg(g, -h - rh, -h, [[0, shade(roofCol, 0.12)], [1, shade(roofCol, -0.1)]]);
    poly(g, [[-w / 2 - 1, -h], [w / 2 + 1, -h], [w / 2 - rh * 0.25, -h - rh], [-w / 2 + rh * 0.25, -h - rh]]); g.fill();
    if (o.snow) { g.fillStyle = '#f2f6fa'; poly(g, [[-w / 2 - 1.2, -h + 0.3], [w / 2 + 1.2, -h + 0.3], [w / 2 - rh * 0.25, -h - rh - 1], [-w / 2 + rh * 0.25, -h - rh - 1]]); g.fill(); }
  }
  if (o.chimney) { g.fillStyle = shade(wall, -0.25); g.fillRect(w * 0.18, -h - rh * (o.flat ? 0.2 : 1.05) - 2, w * 0.09, rh * 0.5 + 2); }
  // eaves shadow
  g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(-w / 2, -h, w, Math.max(0.5, h * 0.05));
  const rows = o.rows || Math.max(1, Math.round(h / 7)); const cols = o.cols || Math.max(2, Math.round(w / 6));
  const ww = (w / cols) * 0.36; const wh = (h / rows) * 0.42;
  for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) {
    const x = -w / 2 + (j + 0.5) * (w / cols) - ww / 2; const y = -h + (i + 0.3) * (h / rows);
    if (o.door && i === rows - 1 && j === o.door - 1) { g.fillStyle = shade(wall, -0.5); g.fillRect(x, y - wh * 0.1, ww, h / rows - (y + h - i * (h / rows)) + wh * 0.1); continue; }
    g.fillStyle = o.trim || 'rgba(255,255,255,0.75)'; g.fillRect(x - 0.3, y - 0.3, ww + 0.6, wh + 0.6);
    g.fillStyle = o.glass || '#3b4a5c'; g.fillRect(x, y, ww, wh);
    g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(x, y, ww * 0.5, wh * 0.5);
  }
}

function cloud(g, r, w, h, lit, shadeCol, a) {
  // a flat-based heap of soft puffs, tallest in the middle, lit from the upper left
  const n = Math.round(6 + w / 24); const puffs = [];
  for (let i = 0; i < n; i++) {
    const u = ((i + 0.5) / n) * 2 - 1 + (r() - 0.5) * 0.2; const bell = Math.max(0, 1 - u * u);
    const q = h * (0.42 + 0.7 * bell * (0.55 + r() * 0.45));
    puffs.push([u * w * 0.5, -q * 0.5, q]);
  }
  for (let i = 0; i < n * 0.6; i++) {
    const u = (r() - 0.5) * 1.1; const bell = Math.max(0, 1 - u * u);
    puffs.push([u * w * 0.5, -h * (0.35 + r() * 0.75) * bell, h * (0.32 + r() * 0.36)]);
  }
  const blob = (x, y, q, col, al, sx) => {
    g.save(); g.translate(x, y); g.scale(sx, 1);
    const gr = g.createRadialGradient(0, 0, 0, 0, 0, q);
    gr.addColorStop(0, rgba(col, al)); gr.addColorStop(0.4, rgba(col, al * 0.78)); gr.addColorStop(1, rgba(col, 0));
    g.fillStyle = gr; g.beginPath(); g.arc(0, 0, q, 0, TAU); g.fill(); g.restore();
  };
  puffs.forEach(([x, y, q]) => blob(x + q * 0.08, y + q * 0.34, q * 1.12, shadeCol, a * 0.42, 1.7));
  puffs.forEach(([x, y, q]) => blob(x - q * 0.1, y - q * 0.16, q, lit, a * 0.8, 1.5));
}

// ── the six places ────────────────────────────────────────────
const FAR_W = 1400; const MID_W = 1800; const MID_K = 1.6; const CLOUD_W = 1600;

const PLACES = {
  oslo: {
    sky: [[0, '#5d8fc4'], [0.55, '#a7c6e0'], [0.86, '#dfe3dc'], [1, '#ecdcc2']],
    sun: { x: 0.2, y: 0.3, r: 9, col: '#fff3d0', glow: 0.5 }, haze: '#dbe2e2',
    clouds: { n: 6, y: [50, 170], w: [110, 230], h: [20, 34], lit: '#ffffff', shade: '#9fb2c8', a: 0.8 },
    ground: 'grass', gstops: [[0, '#a4ad76'], [0.3, '#7f9e52'], [1, '#5c8a3e']],
    far(g, TW, r) {
      const hz = this.haze;
      forestRidge(g, TW, ((f) => (u) => 74 + f(u) * 50)(fbm(r, 4, 3)), mix('#46667a', hz, 0.55), { h: 125, seed: 3, conifer: true, size: 2, spacing: 3, mottle: 1 });
      forestRidge(g, TW, ((f) => (u) => 50 + f(u) * 44)(fbm(r, 5, 3)), mix('#3a5a44', hz, 0.26), { h: 96, seed: 4, conifer: true, size: 2.8, spacing: 3, hi: '#e2c060', low: mix('#4f6b3f', hz, 0.2) });
      // autumn patches on the nearer hill
      const hill = fbm(rng(77), 5, 3);
      for (let i = 0; i < 150; i++) {
        const x = r() * TW; const y = -(38 + r() * 26);
        g.fillStyle = rgba(['#c9a23a', '#b9862e', '#d1b458'][i % 3], 0.3);
        g.beginPath(); g.ellipse(x, y, 3 + r() * 7, 2 + r() * 3, 0, 0, TAU); g.fill();
      }
      void hill;
      water(g, TW, -38, [[0, '#b9ccd8'], [0.5, '#8fafc6'], [1, '#6f93b0']], r, { n: 150, dark: '#3f5f66' });
      g.fillStyle = vg(g, -38, -20, [[0, 'rgba(46,78,60,0.5)'], [1, 'rgba(46,78,60,0)']]); g.fillRect(0, -38, TW, 18);
      // the town on the far shore
      const town = (x0, n, seed) => { const q = rng(seed); for (let i = 0; i < n; i++) { const x = x0 + (q() - 0.5) * 150; const w = 6 + q() * 9; const h = 4 + q() * 6;
        wrapDraw(g, TW, x, seed * 31 + i, (s) => mHouse(g, s, w, h, mix(['#e9e3d2', '#b65a44', '#d9b56a', '#c9cfd2'][i % 4], hz, 0.42), mix('#3c3f46', hz, 0.4), { rows: 1, cols: 2, glass: mix('#3b4a5c', hz, 0.4) })); g.translate(0, 0); } };
      g.save(); g.translate(0, -38); town(360, 16, 12); town(1010, 12, 13);
      wrapDraw(g, TW, 420, 99, () => { // church
        const c = mix('#efe9dc', hz, 0.35); const rc = mix('#3f5a52', hz, 0.35);
        g.fillStyle = c; g.fillRect(-4, -18, 8, 18); g.fillRect(4, -9, 20, 9);
        g.fillStyle = rc; poly(g, [[-5, -18], [0, -40], [5, -18]]); g.fill(); poly(g, [[4, -9], [8, -15], [24, -15], [25, -9]]); g.fill();
        g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(0, -18, 4, 18);
      });
      [[220, 1], [760, 0.8], [1180, 1.1]].forEach(([x, s], i) => wrapDraw(g, TW, x, 200 + i, () => { // sailing boats
        g.translate(0, 9 + i * 3); g.scale(s, s);
        g.fillStyle = '#f4f2ea'; poly(g, [[0, -1], [0, -9], [5, -1]]); g.fill();
        g.fillStyle = '#dcd8cc'; poly(g, [[-0.6, -1.5], [-0.6, -8], [-3.6, -1.5]]); g.fill();
        g.fillStyle = '#2f3d4a'; g.fillRect(-4, -1, 9, 1.1);
      }));
      g.restore();
    },
    mid(g, TW, r) {
      const bank = ((f) => (u) => 2 + f(u) * 4)(fbm(r, 6, 2));
      const items = [];
      for (let i = 0; i < 58; i++) items.push({ x: r() * TW, k: r() > 0.3 ? 'b' : 's', h: 24 + r() * 20, c: ['#d7a531', '#e0bb4e', '#c88a2c', '#b5bd58', '#dd9a3a', '#93ad55'][Math.floor(r() * 6)], seed: 300 + i });
      [180, 520, 860, 1160, 1500].forEach((x, i) => items.push({ x, k: 'h', seed: 400 + i, i: i % 4 }));
      items.sort((a, b) => (a.k === 'h') - (b.k === 'h') || a.h - b.h);
      ridge(g, TW, (u) => bank(u) + 2, '#6d8448');
      items.forEach((it) => wrapDraw(g, TW, it.x, it.seed, (s) => {
        g.translate(0, -bank(it.x / TW) + 1);
        if (it.k === 'h') mHouse(g, s, 30 + s() * 10, 15 + s() * 3, ['#9c3b2e', '#d2a650', '#e9e4d8', '#6f8791'][it.i], '#3a3d42', { cols: 3, rows: 1, chimney: true, rh: 9, door: 2, gable: it.i % 2 === 1 });
        else if (it.k === 'b') mDeciduous(g, s, it.h, it.c, '#e6e2d6');
        else mConifer(g, s, it.h * 1.25, '#2d4a37');
      }));
      ridge(g, TW, (u) => bank(u) * 0.5 + 1.5, vg(g, -10, 0, [[0, '#8b9a5c'], [1, '#a4ad76']]));
    },
  },

  lofoten: {
    sky: [[0, '#6f93b5'], [0.5, '#a9c0d2'], [0.85, '#dbe3e6'], [1, '#e8e6dc']],
    sun: { x: 0.16, y: 0.36, r: 0, col: '#fffbe8', glow: 0.55 }, haze: '#cfd9de',
    clouds: { n: 9, y: [70, 200], w: [150, 320], h: [22, 40], lit: '#fbfcfd', shade: '#7f8c9e', a: 0.85 },
    ground: 'grass', gstops: [[0, '#9ca98a'], [0.3, '#75915a'], [1, '#587a44']],
    far(g, TW, r) {
      const hz = this.haze;
      const a = fbm(r, 7, 4, false, 0.55); const b = fbm(r, 5, 4, false, 0.5); const env = fbm(r, 3, 1);
      mountains(g, TW, (u) => 52 + Math.pow(a(u), 1.4) * 150, { rock: mix('#5b6672', hz, 0.6), rockLow: mix('#5f6f66', hz, 0.7), snow: mix('#ffffff', hz, 0.25), snowline: 108, snowJag: 60, seed: 21, haze: hz, hazeA: 0.75, minPeak: 70, shadow: 'rgba(40,55,80,0.16)' });
      mountains(g, TW, (u) => 30 + Math.pow(b(u), 1.25) * (70 + env(u) * 125), { rock: '#59616a', rockLow: '#56664f', snow: '#f6f9fb', snowline: 96, snowJag: 70, fingers: 60, seed: 22, haze: hz, hazeA: 0.35, minPeak: 40, shadow: 'rgba(22,32,52,0.34)' });
      water(g, TW, -36, [[0, '#7d9aa6'], [0.4, '#5d808f'], [1, '#456a7b']], r, { n: 160, dark: '#20343f', light: '#e6f0f2' });
      g.fillStyle = vg(g, -36, -14, [[0, 'rgba(38,48,56,0.55)'], [1, 'rgba(38,48,56,0)']]); g.fillRect(0, -36, TW, 22);
    },
    mid(g, TW, r) {
      const rock = ((f) => (u) => 2 + Math.pow(f(u), 1.6) * 11)(fbm(r, 9, 3, false));
      ridge(g, TW, rock, vg(g, -13, 0, [[0, '#6b6e6c'], [0.5, '#4d5253'], [1, '#5a6a4c']]), 2);
      g.save(); g.beginPath(); g.moveTo(0, 3); for (let x = 0; x <= TW; x += 2) g.lineTo(x, -rock(x / TW)); g.lineTo(TW, 3); g.closePath(); g.clip();
      for (let i = 0; i < 300; i++) { const x = r() * TW; const y = -r() * 13; g.fillStyle = rgba(r() > 0.5 ? '#ffffff' : '#000000', 0.07); g.beginPath(); g.moveTo(x, y); g.lineTo(x + 3 + r() * 6, y + 1 + r() * 2); g.lineTo(x + 1, y + 3 + r() * 3); g.closePath(); g.fill(); }
      for (let i = 0; i < 90; i++) { const x = r() * TW; g.fillStyle = rgba('#7d9655', 0.5); g.beginPath(); g.ellipse(x, -rock(x / TW) + 1.5, 4 + r() * 8, 1.6, 0, 0, TAU); g.fill(); }
      g.restore();
      const cabins = [90, 150, 215, 520, 590, 930, 985, 1045, 1390, 1650];
      cabins.forEach((x, i) => wrapDraw(g, TW, x, 500 + i, (s) => {
        const w = 15 + s() * 5; const h = 8 + s() * 2; const lift = 5 + s() * 3;
        g.translate(0, -Math.max(2, rock(x / TW) * 0.5));
        g.strokeStyle = '#3a2f27'; g.lineWidth = 0.7;
        for (let k = 0; k <= 4; k++) { const px = -w / 2 + 1 + (k * (w - 2)) / 4; g.beginPath(); g.moveTo(px, -lift); g.lineTo(px, 3); g.stroke(); }
        g.fillStyle = '#4a3b30'; g.fillRect(-w / 2 - 3, -lift - 0.8, w + 6, 1);
        g.translate(0, -lift);
        mHouse(g, s, w, h, i % 5 === 3 ? '#d6a94a' : '#a5352a', '#3b3f44', { rows: 1, cols: 3, rh: 5.5, gable: i % 3 === 0, trim: '#f2efe6', glass: '#2b3644', door: 1 });
      }));
      wrapDraw(g, TW, 760, 77, () => { // racks for drying fish
        g.strokeStyle = '#6b5a48'; g.lineWidth = 0.7; g.translate(0, -8);
        for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(k * 7 - 3, 0); g.lineTo(k * 7, -13); g.lineTo(k * 7 + 3, 0); g.stroke(); }
        for (let y = -12; y < -3; y += 3) { g.beginPath(); g.moveTo(-1, y); g.lineTo(36, y); g.stroke(); }
      });
      ridge(g, TW, (u) => 1.5 + rock(u) * 0.12, vg(g, -6, 0, [[0, '#8a9b70'], [1, '#9ca98a']]));
    },
  },

  chennai: {
    sky: [[0, '#6aa3cf'], [0.45, '#a9cbdc'], [0.8, '#ecdcb6'], [1, '#f3d2a2']],
    sun: { x: 0.22, y: 0.42, r: 13, col: '#fff0c2', glow: 0.85 }, haze: '#ecd9b8',
    clouds: { n: 5, y: [60, 180], w: [160, 300], h: [10, 16], lit: '#fff8ea', shade: '#d9c2a6', a: 0.5 },
    ground: 'sand', gstops: [[0, '#dccaa2'], [0.3, '#cfb488'], [1, '#bd9c6c']], sand: 'warm',
    far(g, TW, r) {
      const hz = this.haze;
      water(g, TW, -24, [[0, '#a7c0c2'], [1, '#74a3ac']], r, { n: 90, a: 0.7 });
      g.save(); g.translate(0, -23);
      const land = (u) => { const x = u * TW; const k = clamp(Math.min(x - 60, 760 - x) / 60, 0, 1) + clamp(Math.min(x - 980, TW - 30 - x) / 60, 0, 1); return k; };
      ridge(g, TW, (u) => land(u) * 4.5 - 1, mix('#8f8a6a', hz, 0.55));
      const q = rng(55);
      for (let i = 0; i < 90; i++) {
        const x = q() * TW; const k = land(x / TW); if (k < 0.9) continue;
        const w = 7 + q() * 15; const h = 5 + q() * 17;
        const c = mix(['#e9dcc6', '#e3b9a6', '#c9d4d6', '#e6d39a', '#d7c1b2'][i % 5], hz, 0.5 + q() * 0.15);
        wrapDraw(g, TW, x, 700 + i, (s) => { mHouse(g, s, w, h, c, c, { flat: true, glass: mix('#6b6a66', hz, 0.55), trim: 'rgba(0,0,0,0)' });
          if (s() > 0.6) { g.fillStyle = mix('#3c3a38', hz, 0.5); g.fillRect(-w * 0.2, -h - 3.6, 3, 2.6); } });
      }
      for (let i = 0; i < 26; i++) { const x = q() * TW; if (land(x / TW) < 0.9) continue; wrapDraw(g, TW, x, 800 + i, (s) => mPalm(g, s, 16 + s() * 12, (s() - 0.5) * 0.8, '#5c7a48', hz, 0.5)); }
      wrapDraw(g, TW, 470, 9, () => { // temple tower
        const c1 = mix('#b98e6a', hz, 0.42); const c2 = mix('#8d6a52', hz, 0.42);
        g.fillStyle = c2; g.fillRect(-14, -9, 28, 9);
        const tiers = 9;
        for (let i = 0; i < tiers; i++) { const w = 12.5 - i * 1.05; const y = -9 - i * 4.6;
          g.fillStyle = i % 2 ? c2 : c1; poly(g, [[-w, y], [w, y], [w - 0.9, y - 4.6], [-w + 0.9, y - 4.6]]); g.fill();
          g.fillStyle = 'rgba(0,0,0,0.13)'; poly(g, [[w * 0.2, y], [w, y], [w - 0.9, y - 4.6], [w * 0.2, y - 4.6]]); g.fill();
          g.fillStyle = mix('#5a4636', hz, 0.4); g.fillRect(-0.9, y - 3.4, 1.8, 2.6); }
        const ty = -9 - tiers * 4.6;
        g.fillStyle = c1; g.beginPath(); g.ellipse(0, ty, 4.6, 3.4, 0, Math.PI, TAU); g.fill();
        g.fillStyle = mix('#d7b65a', hz, 0.3); for (let i = -1; i <= 1; i++) g.fillRect(i * 2.4 - 0.3, ty - 5.6, 0.6, 2.6);
      });
      g.restore();
      g.fillStyle = vg(g, -70, 0, [[0, rgba(hz, 0)], [1, rgba(hz, 0.35)]]); g.fillRect(0, -70, TW, 70);
    },
    mid(g, TW, r) {
      ridge(g, TW, () => 3.4, '#c8ae82');
      const cols = ['#e2a59d', '#e6c66c', '#7fc0b8', '#f1ebdc', '#c98c5e', '#9fb7d6', '#e9b77c'];
      const items = [];
      [60, 140, 235, 400, 480, 570, 760, 900, 990, 1090, 1260, 1400, 1490, 1690].forEach((x, i) => items.push({ x, k: 'h', i, z: 1 }));
      for (let i = 0; i < 30; i++) items.push({ x: r() * TW, k: 'p', z: r() > 0.5 ? 0 : 2, i });
      for (let i = 0; i < 13; i++) items.push({ x: r() * TW, k: 't', z: 0, i });
      items.sort((a, b) => a.z - b.z);
      items.forEach((it, n) => wrapDraw(g, TW, it.x, 900 + n, (s) => {
        g.translate(0, -2);
        if (it.k === 'p') mPalm(g, s, 44 + s() * 26, (s() - 0.5) * 1.1, '#4d7a3c');
        else if (it.k === 't') mDeciduous(g, s, 26 + s() * 12, '#4f7440');
        else {
          const w = 34 + s() * 26; const fl = 1 + Math.floor(s() * 2.4); const h = 13 * fl + 2; const c = cols[it.i % cols.length];
          mHouse(g, s, w, h, c, c, { flat: true, rows: fl, cols: Math.round(w / 11), glass: '#4a4038', trim: shade(c, 0.25), door: 2 });
          g.fillStyle = shade(c, -0.12); for (let f = 1; f < fl; f++) g.fillRect(-w / 2 - 1.5, -f * 13 - 1, w + 3, 1.3); // balcony slabs
          g.fillStyle = shade(c, 0.12); g.fillRect(-w / 2 - 0.5, -h - 2.4, w + 1, 2.4); // parapet
          g.fillStyle = '#2f2f31'; rr(g, w * 0.18, -h - 8.5, 6, 6, 1.2); g.fill(); g.fillStyle = '#55504a'; g.fillRect(w * 0.18 + 0.8, -h - 2.6, 0.7, 0.4); g.fillRect(w * 0.18 + 4.4, -h - 2.6, 0.7, 0.4);
          if (s() > 0.4) { g.fillStyle = ['#c9503c', '#3f7fb0', '#e0b33c'][it.i % 3]; poly(g, [[-w / 2, -9], [-w / 2 + w * 0.42, -9], [-w / 2 + w * 0.42 + 2, -6.6], [-w / 2 - 2, -6.6]]); g.fill(); } // shop awning
        }
      }));
      ridge(g, TW, () => 2, vg(g, -3, 0, [[0, '#cdb58a'], [1, '#dccaa2']]));
    },
  },

  palawan: {
    sky: [[0, '#2f84cc'], [0.5, '#6fb4e2'], [0.84, '#bfe2ee'], [1, '#dff0ee']],
    sun: { x: 0.18, y: 0.24, r: 10, col: '#fffbe6', glow: 0.6 }, haze: '#cfe6ec',
    clouds: { n: 7, y: [70, 160], w: [110, 240], h: [30, 56], lit: '#ffffff', shade: '#9db8d2', a: 0.95 },
    ground: 'sand', gstops: [[0, '#f3ead0'], [0.3, '#ead9b0'], [1, '#dcc796']], sand: 'pale',
    far(g, TW, r) {
      const hz = this.haze;
      water(g, TW, -50, [[0, '#3a86b4'], [0.35, '#39a5bd'], [0.75, '#56c6c2'], [1, '#a9e4d2']], r, { n: 150, light: '#eaffff', dark: '#1f6f8a', a: 0.8 });
      const island = (x, base, w, h, seed, hzA) => wrapDraw(g, TW, x, seed, (s) => {
        g.translate(0, base);
        const top = fbm(s, 6, 3); const n = 40; const pts = [];
        for (let i = 0; i <= n; i++) { const u = i / n; const side = Math.pow(Math.sin(u * Math.PI), 0.32); pts.push([(u - 0.5) * w * (0.92 + 0.08 * Math.sin(u * 9)), -h * side * (0.62 + top(u * 0.999) * 0.5)]); }
        const path = () => { g.beginPath(); g.moveTo(-w * 0.5 + 2.5, 0); g.lineTo(-w * 0.5 - 0.5, -3.5); pts.forEach((p) => g.lineTo(p[0], Math.min(p[1], -3.5))); g.lineTo(w * 0.5 + 0.5, -3.5); g.lineTo(w * 0.5 - 2.5, 0); g.closePath(); };
        const rock = g.createLinearGradient(-w / 2, 0, w / 2, 0);
        rock.addColorStop(0, mix('#b9bdbb', hz, hzA)); rock.addColorStop(0.5, mix('#8f9598', hz, hzA)); rock.addColorStop(1, mix('#5f676d', hz, hzA));
        path(); g.fillStyle = rock; g.fill();
        g.save(); path(); g.clip();
        for (let i = 0; i < w * 0.9; i++) { const sx = (s() - 0.5) * w; g.strokeStyle = rgba(s() > 0.55 ? '#2a3238' : '#ffffff', 0.10); g.lineWidth = 0.5 + s(); g.beginPath(); g.moveTo(sx, -s() * h); g.lineTo(sx + (s() - 0.5) * 2, -s() * h * 0.3); g.stroke(); }
        const veg = mix('#3f7a45', hz, hzA);
        for (let pass = 0; pass < 3; pass++) for (let i = 0; i <= n; i++) {
          const [px, py] = pts[i]; const reps = 3;
          for (let k = 0; k < reps; k++) { const q = 2 + s() * (h * 0.09 + 2); const dy = s() * h * 0.42 * Math.pow(s(), 0.8);
            g.fillStyle = pass === 0 ? shade(veg, -0.28) : pass === 1 ? veg : shade(veg, 0.22);
            const off = pass === 0 ? 0.3 : pass === 2 ? -0.3 : 0; const rad = pass === 2 ? q * 0.5 : q;
            g.beginPath(); g.arc(px + (s() - 0.5) * 5 + off * q, py + dy + off * q, rad, 0, TAU); g.fill(); }
        }
        g.fillStyle = 'rgba(20,40,50,0.32)'; g.fillRect(-w, -4.4, w * 2, 1.4); // tide notch
        g.restore();
        g.fillStyle = vg(g, 0, 8, [[0, rgba('#1f4f5a', 0.34 * (1 - hzA))], [1, rgba('#1f4f5a', 0)]]); g.fillRect(-w * 0.5, 0, w, 8);
        g.fillStyle = 'rgba(255,255,255,0.5)'; g.fillRect(-w * 0.5, -0.3, w, 0.5);
      });
      island(300, -46, 150, 62, 61, 0.55); island(1150, -45, 110, 46, 62, 0.6); island(820, -44, 60, 34, 66, 0.5);
      island(640, -36, 130, 118, 63, 0.2); island(1330, -30, 90, 86, 64, 0.12); island(90, -27, 54, 54, 65, 0.08);
      [[480, -14, 1], [1010, -20, 0.8]].forEach(([x, y, sc], i) => wrapDraw(g, TW, x, 70 + i, () => { // outrigger boats
        g.translate(0, y); g.scale(sc, sc);
        g.strokeStyle = '#5b4632'; g.lineWidth = 0.5; g.beginPath(); g.moveTo(-9, -2.6); g.lineTo(9, -2.6); g.moveTo(-6, -2.6); g.lineTo(-6, 1.2); g.moveTo(6, -2.6); g.lineTo(6, 1.2); g.stroke();
        g.fillStyle = '#f5f3ea'; g.beginPath(); g.moveTo(-10, -2.6); g.quadraticCurveTo(0, 2.2, 10, -2.6); g.lineTo(11.5, -3.6); g.lineTo(-11.5, -3.6); g.closePath(); g.fill();
        g.fillStyle = '#2f7fb4'; g.fillRect(-9, -3.2, 18, 0.7);
        g.fillStyle = 'rgba(20,60,70,0.25)'; g.fillRect(-11, 0.6, 22, 0.8);
      }));
    },
    mid(g, TW, r) {
      const dune = ((f) => (u) => 3 + f(u) * 6)(fbm(r, 5, 2));
      ridge(g, TW, (u) => dune(u) + 2, '#e3d3a8');
      for (let i = 0; i < 26; i++) { const x = r() * TW; wrapDraw(g, TW, x, 600 + i, (s) => { g.translate(0, -dune(x / TW)); mPalm(g, s, 46 + s() * 28, (s() - 0.35) * 1.6, '#3f7d3c'); }); }
      for (let i = 0; i < 12; i++) { const x = r() * TW; wrapDraw(g, TW, x, 650 + i, (s) => { g.translate(0, -dune(x / TW) + 1); const c = '#4f8a46'; for (let k = 0; k < 6; k++) { g.fillStyle = shade(c, (s() - 0.6) * 0.3); g.beginPath(); g.arc((s() - 0.5) * 16, -2 - s() * 5, 3 + s() * 3, 0, TAU); g.fill(); } }); }
      wrapDraw(g, TW, 1240, 71, (s) => { // thatched beach hut on posts
        g.translate(0, -dune(1240 / TW));
        g.strokeStyle = '#5d4630'; g.lineWidth = 1; [-9, -3, 3, 9].forEach((x) => { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, -8); g.stroke(); });
        g.fillStyle = '#b9925c'; g.fillRect(-11, -18, 22, 10); g.fillStyle = '#3b2c20'; g.fillRect(-2, -16, 5, 8);
        g.fillStyle = '#a58a55'; poly(g, [[-15, -17], [0, -31], [15, -17]]); g.fill();
        g.strokeStyle = 'rgba(70,50,25,0.4)'; g.lineWidth = 0.5; for (let i = 0; i < 14; i++) { const x = -13 + i * 2; g.beginPath(); g.moveTo(x * 0.1, -30); g.lineTo(x, -17); g.stroke(); }
        void s;
      });
      ridge(g, TW, (u) => dune(u) * 0.5 + 1, vg(g, -7, 0, [[0, '#ecdfba'], [1, '#f3ead0']]));
    },
  },

  alps: {
    sky: [[0, '#2f6fbb'], [0.5, '#6fa3d8'], [0.85, '#c3dbee'], [1, '#e3edf4']],
    sun: { x: 0.17, y: 0.22, r: 9, col: '#ffffff', glow: 0.5 }, haze: '#d5e2ee',
    clouds: { n: 4, y: [60, 170], w: [110, 220], h: [16, 28], lit: '#ffffff', shade: '#a9bdd6', a: 0.8 },
    ground: 'snow', gstops: [[0, '#f1f5f9'], [0.3, '#e6edf4'], [1, '#d2deea']],
    far(g, TW, r) {
      const hz = this.haze;
      const a = fbm(r, 6, 4, false, 0.55); const b = fbm(r, 5, 4, false, 0.52);
      mountains(g, TW, (u) => 78 + Math.pow(a(u), 1.3) * 132, { rock: mix('#6f7c8c', hz, 0.45), snow: mix('#ffffff', hz, 0.14), snowline: 96, snowJag: 60, fingers: 70, outcrops: 90, seed: 31, haze: hz, hazeA: 0.6, minPeak: 90, shadow: 'rgba(70,95,140,0.22)', light: 'rgba(255,255,255,0.2)' });
      mountains(g, TW, (u) => 50 + Math.pow(b(u), 1.2) * 128, { rock: '#66717e', rockLow: '#4f5b66', snow: '#fbfdff', snowline: 92, snowJag: 76, fingers: 90, outcrops: 120, seed: 32, haze: hz, hazeA: 0.3, minPeak: 60, shadow: 'rgba(44,64,108,0.30)', light: 'rgba(255,255,255,0.22)' });
      forestRidge(g, TW, ((f) => (u) => 30 + f(u) * 30)(fbm(r, 5, 3)), mix('#2c4638', hz, 0.4), { h: 55, seed: 33, conifer: true, size: 3, spacing: 2.6, hi: '#eef4fa', mottle: 200 });
    },
    mid(g, TW, r) {
      const hill = ((f) => (u) => 5 + f(u) * 10)(fbm(r, 5, 3));
      forestRidge(g, TW, (u) => hill(u) + 8, '#24392d', { h: 30, seed: 41, conifer: true, size: 6, spacing: 4, hi: '#e8f0f6', mottle: 160 });
      ridge(g, TW, hill, vg(g, -16, 0, [[0, '#e4ebf2'], [1, '#f1f5f9']]));
      const items = [];
      for (let i = 0; i < 30; i++) items.push({ x: r() * TW, k: 'p', h: 26 + r() * 28 });
      [330, 1190].forEach((x, i) => items.push({ x, k: 'h', h: 100, i }));
      items.sort((p, q) => p.h - q.h);
      items.forEach((it, n) => wrapDraw(g, TW, it.x, 1100 + n, (s) => {
        g.translate(0, -hill(it.x / TW) + 2);
        if (it.k === 'p') mConifer(g, s, it.h, '#26402f', 0.75);
        else {
          const w = 44;
          g.fillStyle = '#9a958c'; g.fillRect(-w / 2, -7, w, 7);
          mHouse(g, s, w, 20, '#5d4332', '#4a3a30', { rows: 2, cols: 4, gable: true, rh: 13, trim: '#e8dcc2', glass: '#2c2f38' });
          g.fillStyle = '#f4f8fb'; poly(g, [[-w / 2 - 4, -19], [0, -36], [w / 2 + 4, -19], [w / 2 + 3.4, -21.6], [0, -39], [-w / 2 - 3.4, -21.6]]); g.fill();
          g.fillStyle = '#6b4c38'; g.fillRect(-w / 2 - 1.5, -11.5, w + 3, 1.6);
        }
      }));
      ridge(g, TW, (u) => hill(u) * 0.3 + 1.5, '#f1f5f9');
    },
  },

  london: {
    sky: [[0, '#aeb9c4'], [0.5, '#cdd4d9'], [0.85, '#e6e8e6'], [1, '#ecebe4']],
    sun: { x: 0.24, y: 0.3, r: 0, col: '#ffffff', glow: 0.7 }, haze: '#dcdfde',
    clouds: { n: 14, y: [20, 215], w: [240, 460], h: [18, 30], lit: '#f7f8f8', shade: '#8f99a5', a: 0.55 },
    ground: 'grass', gstops: [[0, '#a3b184'], [0.3, '#7c9a56'], [1, '#5f8743']],
    far(g, TW, r) {
      const hz = this.haze;
      const sky = (seed, base, hmax, c, n) => { const q = rng(seed); g.fillStyle = c;
        for (let i = 0; i < n; i++) { const x = q() * TW; const w = 10 + q() * 26; const h = base + Math.pow(q(), 2.2) * hmax;
          for (const dx of [-TW, 0, TW]) { g.fillRect(x + dx, -h, w, h + 2); if (h > base + hmax * 0.5) g.fillRect(x + dx + w * 0.35, -h - 5, w * 0.12, 5); } } };
      const c1 = mix('#58636f', hz, 0.72); const c2 = mix('#4f5661', hz, 0.5);
      sky(81, 14, 78, c1, 60);
      wrapDraw(g, TW, 890, 82, () => { // dome
        g.fillStyle = c1; g.fillRect(-20, -34, 40, 34); g.fillRect(-11, -46, 22, 12);
        g.beginPath(); g.ellipse(0, -46, 12, 15, 0, Math.PI, TAU); g.fill(); g.fillRect(-1.6, -70, 3.2, 10); g.fillRect(-0.4, -76, 0.8, 6);
      });
      [[250, 96], [1240, 80]].forEach(([x, h], i) => wrapDraw(g, TW, x, 83 + i, () => { // cranes
        g.strokeStyle = c1; g.lineWidth = 1.3; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -h); g.moveTo(-16, -h + 4); g.lineTo(52, -h + 4); g.moveTo(0, -h - 7); g.lineTo(52, -h + 4); g.moveTo(0, -h - 7); g.lineTo(-16, -h + 4); g.stroke();
        g.lineWidth = 0.5; g.beginPath(); g.moveTo(34, -h + 4); g.lineTo(34, -h + 26); g.stroke(); g.fillStyle = c1; g.fillRect(-15, -h + 4, 7, 5);
      }));
      sky(86, 10, 30, c2, 70);
      wrapDraw(g, TW, 560, 87, () => { // clock tower
        g.fillStyle = c2; g.fillRect(-6.5, -78, 13, 78); g.fillRect(-8, -98, 16, 20);
        poly(g, [[-8, -98], [0, -128], [8, -98]]); g.fill(); g.fillRect(-0.5, -136, 1, 9);
        g.fillStyle = mix('#f1ead6', hz, 0.25); g.beginPath(); g.arc(0, -88, 5.4, 0, TAU); g.fill();
        g.strokeStyle = c2; g.lineWidth = 0.8; g.beginPath(); g.moveTo(0, -88); g.lineTo(0, -92.4); g.moveTo(0, -88); g.lineTo(2.8, -87); g.stroke();
        g.fillStyle = 'rgba(0,0,0,0.10)'; g.fillRect(1, -78, 5.5, 78);
      });
      g.fillStyle = vg(g, -60, 0, [[0, rgba(hz, 0)], [1, rgba(hz, 0.55)]]); g.fillRect(0, -60, TW, 62);
    },
    mid(g, TW, r) {
      ridge(g, TW, () => 4, '#6f8a4e');
      const bricks = ['#8a5a44', '#a5805a', '#7d4f3e', '#96684e', '#b39468'];
      const rows = [[40, 10], [420, 8], [830, 11], [1270, 9], [1570, 8]];
      const trees = [300, 372, 640, 780, 1110, 1215, 1500, 1775];
      trees.forEach((x, i) => { if (i % 2 === 0) wrapDraw(g, TW, x, 1300 + i, (s) => { g.translate(0, -3); mDeciduous(g, s, 46 + s() * 12, '#6f8448', '#6a6253'); }); });
      rows.forEach(([x0, n], ri) => {
        const hw = 23; const w = n * hw;
        wrapDraw(g, TW, x0 + w / 2, 1200 + ri, (s) => {
          g.translate(-w / 2, -3);
          const H = 40;
          // slate roof and chimney stacks
          g.fillStyle = vg(g, -H - 12, -H, [[0, '#59606a'], [1, '#444a53']]); poly(g, [[-1, -H], [w + 1, -H], [w - 3, -H - 12], [3, -H - 12]]); g.fill();
          for (let i = 0; i <= n; i++) { const cx = i * hw; g.fillStyle = '#74503f'; g.fillRect(cx - 3, -H - 19, 6, 12); g.fillStyle = '#b08a6a'; for (let k = -1; k <= 1; k++) g.fillRect(cx + k * 1.8 - 0.6, -H - 21.4, 1.2, 2.6); g.fillStyle = 'rgba(0,0,0,0.2)'; g.fillRect(cx, -H - 19, 3, 12); }
          for (let i = 0; i < n; i++) {
            const c = bricks[Math.floor(s() * bricks.length)]; const bx = i * hw;
            const gr = g.createLinearGradient(bx, 0, bx + hw, 0); gr.addColorStop(0, shade(c, 0.06)); gr.addColorStop(1, shade(c, -0.08));
            g.fillStyle = gr; g.fillRect(bx, -H, hw, H);
            g.fillStyle = 'rgba(0,0,0,0.06)'; for (let y = -H; y < 0; y += 1.6) g.fillRect(bx, y, hw, 0.35); // brick courses
            g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(bx + hw - 0.4, -H, 0.5, H);
            g.fillStyle = '#ebe7dc'; g.fillRect(bx, -H, hw, 1.8); g.fillRect(bx, -13.4, hw, 0.9);
            for (let f = 0; f < 3; f++) for (let k = 0; k < 2; k++) {
              if (f === 2 && k === 0) { // front door with a fanlight
                g.fillStyle = '#ebe7dc'; g.fillRect(bx + 2.6, -12.6, 7, 12.6); g.beginPath(); g.arc(bx + 6.1, -12.6, 3.5, Math.PI, TAU); g.fill();
                g.fillStyle = ['#1f3a5c', '#7a1f24', '#1f4a3a', '#22242a', '#c9a23a'][Math.floor(s() * 5)]; g.fillRect(bx + 3.7, -10.6, 4.8, 10.6);
                g.fillStyle = '#39485a'; g.beginPath(); g.arc(bx + 6.1, -12, 2.5, Math.PI, TAU); g.fill();
                continue;
              }
              const wx = bx + 3.2 + k * 10.4; const wy = -H + 5 + f * 12.4; const wh = f === 2 ? 9.4 : 8.6;
              g.fillStyle = '#ebe7dc'; g.fillRect(wx - 0.7, wy - 0.7, 7.4, wh + 1.6);
              g.fillStyle = '#39485a'; g.fillRect(wx, wy, 6, wh);
              g.fillStyle = 'rgba(214,224,232,0.35)'; g.fillRect(wx, wy, 6, wh * 0.36);
              g.fillStyle = '#ebe7dc'; g.fillRect(wx, wy + wh / 2 - 0.3, 6, 0.6); g.fillRect(wx + 2.75, wy, 0.5, wh);
            }
          }
          g.strokeStyle = '#1e2024'; g.lineWidth = 0.45; g.beginPath(); // iron railings
          for (let x = 0; x <= w; x += 1.5) { g.moveTo(x, 1); g.lineTo(x, -4.4); } g.moveTo(0, -4); g.lineTo(w, -4); g.stroke();
        });
      });
      trees.forEach((x, i) => { if (i % 2 === 1) wrapDraw(g, TW, x, 1300 + i, (s) => { g.translate(0, -2); mDeciduous(g, s, 50 + s() * 12, '#78904e', '#6a6253'); }); });
      ridge(g, TW, () => 2.2, vg(g, -3, 0, [[0, '#8a9e62'], [1, '#a3b184']]));
    },
  },
};

// ── ground patterns ───────────────────────────────────────────
const tileCache = new Map();
function groundTile(kind, variant = '') {
  const key = `${kind}:${variant}`;
  if (tileCache.has(key)) return tileCache.get(key);
  let c;
  if (kind === 'grass') c = texCanvas('grass');
  else {
    c = document.createElement('canvas'); c.width = 4 * PPM; c.height = 2 * PPM;
    const g = c.getContext('2d'); const r = rng(kind === 'sand' ? 131 : 137); const w = c.width; const h = c.height;
    if (kind === 'sand') {
      const base = variant === 'pale' ? '#e9dab2' : '#cfb688';
      g.fillStyle = base; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 46; i++) { g.fillStyle = rgba(r() > 0.5 ? '#fff6dc' : '#8a6c40', 0.05); g.beginPath(); g.ellipse(r() * w, r() * h, 10 + r() * 26, 3 + r() * 6, 0, 0, TAU); g.fill(); }
      for (let i = 0; i < 26; i++) { // wind ripples
        const y = r() * h; const x = r() * w; const l = 20 + r() * 50;
        g.strokeStyle = rgba('#7d6238', 0.07); g.lineWidth = 0.8; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y - 2, x + l, y); g.stroke();
        g.strokeStyle = rgba('#fffbe8', 0.10); g.beginPath(); g.moveTo(x, y + 1.2); g.quadraticCurveTo(x + l / 2, y - 0.8, x + l, y + 1.2); g.stroke();
      }
      for (let i = 0; i < 1500; i++) { g.fillStyle = rgba(['#ffffff', '#6b5230', '#a98a58'][i % 3], 0.16); const s = 0.6 + r(); g.fillRect(r() * w, r() * h, s, s); }
    } else { // snow
      g.fillStyle = '#eaf0f6'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 40; i++) { g.fillStyle = rgba(r() > 0.5 ? '#ffffff' : '#9fb6d2', r() > 0.5 ? 0.22 : 0.045); g.beginPath(); g.ellipse(r() * w, r() * h, 12 + r() * 30, 3 + r() * 7, 0, 0, TAU); g.fill(); }
      for (let i = 0; i < 500; i++) { g.fillStyle = rgba(i % 4 ? '#ffffff' : '#8fa8c8', i % 4 ? 0.8 : 0.12); const s = 0.5 + r() * 0.9; g.fillRect(r() * w, r() * h, s, s); }
    }
  }
  tileCache.set(key, c);
  return c;
}

export const GROUND = { oslo: 'grass', lofoten: 'grass', chennai: 'sand', palawan: 'sand', alps: 'snow', london: 'grass' };

/** A fill style in METRE space for the natural ground of a place. */
export function groundFill(ctx, placeId) {
  const P = PLACES[placeId] || PLACES.oslo;
  if (P.ground === 'grass') return tex(ctx, 'grass');
  const p = ctx.createPattern(groundTile(P.ground, P.sand || ''), 'repeat');
  p.setTransform(new DOMMatrix().scale(1 / PPM, 1 / PPM));
  return p;
}

// ── backdrop ──────────────────────────────────────────────────
const backdropCache = new Map();
const GROUND_PX = 26; // px per metre of the base ground texture

/** First row of a strip that has anything painted on it, so the empty sky above is never blitted. */
function contentTop(c) {
  const g = c.getContext('2d'); const strip = 8;
  for (let y = 0; y < c.height; y += strip) {
    const d = g.getImageData(0, y, c.width, Math.min(strip, c.height - y)).data;
    for (let i = 3; i < d.length; i += 16) if (d[i] > 4) return Math.max(0, y - 1);
  }
  return Math.max(0, c.height - 1);
}

/**
 * Paint one repeating strip. It is kept at exactly screen resolution while that
 * fits the pixel budget (a 1:1 copy is the cheapest thing a canvas can do),
 * and at a lower resolution on big screens, where the graphics chip scales it.
 */
function buildLayer(TW, top, u, painter, seed, budgetMP = 1.8) {
  const dpr = pixelRatio();
  const wDev = Math.max(2, Math.round(TW * u * dpr)); const hDev = Math.max(2, Math.ceil(top * u * dpr));
  let k = Math.min(1, Math.sqrt((budgetMP * 1e6) / (wDev * hDev)), 8000 / wDev);
  if (k > 0.97) k = 1;
  const c = document.createElement('canvas');
  c.width = Math.max(2, Math.round(wDev * k)); c.height = Math.max(2, Math.round(hDev * k));
  const g = c.getContext('2d');
  g.scale(c.width / TW, c.height / top); g.translate(0, top);
  painter(g, TW, rng(seed));
  const cut = contentTop(c);
  return { c, w: wDev / dpr, h: hDev / dpr, cut, cutCss: (cut / c.height) * (hDev / dpr) };
}

function buildBackdrop(placeId, W, H, horizon) {
  const P = PLACES[placeId]; const u = horizon / REF; const seed = hash(placeId);
  const dpr = pixelRatio();
  // sky
  const sk = W * (horizon + 2) * dpr * dpr <= 3e6 ? dpr : 1;
  const sky = document.createElement('canvas'); sky.width = Math.ceil(W * sk); sky.height = Math.ceil((horizon + 2) * sk);
  const s = sky.getContext('2d'); s.scale(sk, sk);
  s.fillStyle = vg(s, 0, horizon, P.sky); s.fillRect(0, 0, W, horizon + 2);
  const sx = P.sun.x * W; const sy = P.sun.y * horizon; const R = Math.max(W, horizon) * 0.75;
  const glow = s.createRadialGradient(sx, sy, 0, sx, sy, R);
  glow.addColorStop(0, rgba(P.sun.col, P.sun.glow)); glow.addColorStop(0.18, rgba(P.sun.col, P.sun.glow * 0.42)); glow.addColorStop(0.5, rgba(P.sun.col, P.sun.glow * 0.12)); glow.addColorStop(1, rgba(P.sun.col, 0));
  s.fillStyle = glow; s.fillRect(0, 0, W, horizon + 2);
  if (P.sun.r) { const q = P.sun.r * u; const d = s.createRadialGradient(sx, sy, q * 0.5, sx, sy, q * 1.5); d.addColorStop(0, rgba('#ffffff', 0.98)); d.addColorStop(0.55, rgba(P.sun.col, 0.85)); d.addColorStop(1, rgba(P.sun.col, 0)); s.fillStyle = d; s.beginPath(); s.arc(sx, sy, q * 1.5, 0, TAU); s.fill(); }

  const C = P.clouds;
  const clouds = buildLayer(CLOUD_W, REF, u, (g, TW, r) => {
    for (let i = 0; i < C.n; i++) {
      const x = (i + r()) * (TW / C.n); const y = -lerp(C.y[0], C.y[1], r()); const w = lerp(C.w[0], C.w[1], r()); const h = lerp(C.h[0], C.h[1], r());
      const far = clamp((-y - C.y[0]) / (C.y[1] - C.y[0] + 1), 0, 1); // lower in the sky = further away = smaller and paler
      wrapDraw(g, TW, x, seed + i * 17, (q) => { g.translate(0, y); cloud(g, q, w * (1.15 - 0.5 * (1 - far)), h * (1.1 - 0.45 * (1 - far)), C.lit, C.shade, C.a * (0.55 + 0.45 * far)); });
    }
  }, seed + 1, 1.0);
  const far = buildLayer(FAR_W, 215, u, (g, TW, r) => P.far(g, TW, r), seed + 2, 1.6);
  const mid = buildLayer(MID_W * MID_K, 152, u, (g, TW, r) => { g.scale(MID_K, MID_K); P.mid(g, MID_W, r); }, seed + 3, 2.0);

  // ground: pattern + depth gradient; wide enough to slide by one pattern repeat
  const tile = groundTile(P.ground, P.sand || '');
  const period = Math.round((tile.width / PPM) * GROUND_PX * dpr) / dpr;
  const gh = Math.max(1, H - horizon);
  const ground = document.createElement('canvas');
  const grs = (W + period) * gh * dpr * dpr <= 3e6 ? dpr : Math.min(dpr, 2200 / (W + period));
  ground.width = Math.ceil((W + period) * grs); ground.height = Math.ceil(gh * grs);
  const gg = ground.getContext('2d'); gg.scale(ground.width / (W + period), ground.height / gh);
  const pat = gg.createPattern(tile, 'repeat'); pat.setTransform(new DOMMatrix().scale(period / tile.width, period / tile.width));
  gg.fillStyle = pat; gg.fillRect(0, 0, W + period, gh);
  const gs = P.gstops; const gr = gg.createLinearGradient(0, 0, 0, Math.max(gh, 60));
  gr.addColorStop(0, rgba(gs[0][1], 1)); gr.addColorStop(Math.min(0.12, 8 / Math.max(gh, 60) + 0.04), rgba(gs[0][1], 0.82)); gr.addColorStop(0.45, rgba(gs[1][1], 0.35)); gr.addColorStop(1, rgba(gs[2][1], 0.12));
  gg.fillStyle = gr; gg.fillRect(0, 0, W + period, gh);
  gg.fillStyle = vg(gg, gh * 0.5, gh, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.10)']]); gg.fillRect(0, 0, W + period, gh);
  return { sky, clouds, far, mid, ground, period, gh };
}

function slide(ctx, L, W, horizon, offset, px) {
  let x = -((((offset % L.w) + L.w) % L.w));
  x = Math.round(x * px) / px;
  for (; x < W; x += L.w) ctx.drawImage(L.c, 0, L.cut, L.c.width, L.c.height - L.cut, x, horizon - L.h + L.cutCss, L.w, L.h - L.cutCss);
}

/**
 * Paint a whole backdrop in CSS pixels: sky, drifting clouds, far and middle
 * distance on the horizon line, then the bare ground down to H.
 */
export function drawBackdrop(ctx, placeId, W, H, horizon, scroll = 0, t = 0) {
  if (!PLACES[placeId]) placeId = 'oslo';
  W = Math.max(1, Math.round(W)); H = Math.max(1, Math.round(H)); horizon = clamp(Math.round(horizon), 20, H);
  const key = `${placeId}|${W}|${H}|${horizon}`;
  let B = backdropCache.get(key);
  if (!B) {
    if (backdropCache.size >= 2) { // drop the oldest set and hand its memory straight back
      const old = backdropCache.keys().next().value; const O = backdropCache.get(old);
      [O.sky, O.clouds.c, O.far.c, O.mid.c, O.ground].forEach((c) => { c.width = 0; c.height = 0; });
      backdropCache.delete(old);
    }
    B = buildBackdrop(placeId, W, H, horizon); backdropCache.set(key, B);
  }
  const m = ctx.getTransform(); const px = Math.hypot(m.a, m.b) || 1;
  ctx.drawImage(B.sky, 0, 0, W, horizon + 2);
  const u = horizon / REF;
  slide(ctx, B.clouds, W, horizon, scroll * 0.03 + t * 3.2 * u, px);
  slide(ctx, B.far, W, horizon, scroll * 0.08, px);
  slide(ctx, B.mid, W, horizon, scroll * 0.25, px);
  if (H > horizon) {
    const off = Math.round(((((scroll % B.period) + B.period) % B.period)) * px) / px;
    ctx.drawImage(B.ground, -off, horizon, W + B.period, B.gh);
  }
}

// ── trees (metre space, origin at the trunk base, up is negative y) ──
function leafMass(g, r, blobs, col, speck = 5) {
  const light = (x, y, q, k) => [x - q * 0.3 * k, y - q * 0.36 * k];
  g.fillStyle = shade(col, -0.34); blobs.forEach(([x, y, q]) => { g.beginPath(); g.arc(x + q * 0.2, y + q * 0.28, q, 0, TAU); g.fill(); });
  g.fillStyle = shade(col, -0.1); blobs.forEach(([x, y, q]) => { g.beginPath(); g.arc(x, y, q * 0.94, 0, TAU); g.fill(); });
  g.fillStyle = shade(col, 0.1); blobs.forEach(([x, y, q]) => { const [a, b] = light(x, y, q, 0.7); g.beginPath(); g.arc(a, b, q * 0.68, 0, TAU); g.fill(); });
  g.fillStyle = shade(col, 0.26); blobs.forEach(([x, y, q]) => { const [a, b] = light(x, y, q, 1.3); g.beginPath(); g.arc(a, b, q * 0.36, 0, TAU); g.fill(); });
  blobs.forEach(([x, y, q]) => { // leaf texture: flecks of light and dark
    for (let i = 0; i < speck * 6; i++) { const a = r() * TAU; const d = Math.sqrt(r()) * q; const lx = x + Math.cos(a) * d; const ly = y + Math.sin(a) * d;
      const lit = (-(lx - x) * 0.6 - (ly - y) * 0.8) / q; g.fillStyle = lit + (r() - 0.5) > 0 ? rgba(shade(col, 0.4), 0.5) : rgba(shade(col, -0.5), 0.4);
      g.beginPath(); g.ellipse(lx, ly, 0.035 + r() * 0.03, 0.02 + r() * 0.02, r() * 3, 0, TAU); g.fill(); }
  });
}
function groundShadow(g, w, x = 0.4) {
  const gr = g.createRadialGradient(0, 0, 0, 0, 0, 1); gr.addColorStop(0, 'rgba(0,0,0,0.30)'); gr.addColorStop(0.6, 'rgba(0,0,0,0.16)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.save(); g.translate(x, 0.06); g.scale(w, w * 0.16); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 1, 0, TAU); g.fill(); g.restore();
}
function taperTrunk(g, pts, w0, w1, colL, colR) {
  // pts: centre line from base to top
  const L = []; const R = [];
  pts.forEach(([x, y], i) => { const k = i / (pts.length - 1); const w = lerp(w0, w1, k) / 2; L.push([x - w, y]); R.unshift([x + w, y]); });
  const gr = g.createLinearGradient(pts[0][0] - w0 / 2, 0, pts[0][0] + w0 / 2, 0); gr.addColorStop(0, colL); gr.addColorStop(1, colR);
  poly(g, L.concat(R)); g.fillStyle = gr; g.fill();
}

const TREES = {
  birch(g, r) {
    groundShadow(g, 1.9, 0.5);
    const bend = (r() - 0.5) * 0.5; const trunk = [];
    for (let i = 0; i <= 10; i++) { const k = i / 10; trunk.push([bend * Math.sin(k * 2.2) * 0.5, -k * 5.3]); }
    const clumps = [];
    for (let i = 0; i < 17; i++) { const a = r() * TAU; const d = Math.sqrt(r()); clumps.push([Math.cos(a) * d * 1.45 + bend * 0.3, -3.9 + Math.sin(a) * d * 1.75, 0.34 + r() * 0.3]); }
    const cols = ['#a9b445', '#c4c352', '#d3bf48', '#93a53d', '#dcc85a'];
    const leaves = (list, dark) => list.forEach(([cx, cy, q], n) => {
      const col = cols[n % cols.length];
      for (let i = 0; i < 46; i++) { const a = r() * TAU; const d = Math.sqrt(r()) * q * 1.25; const x = cx + Math.cos(a) * d; const y = cy + Math.sin(a) * d * 0.9 + r() * r() * 0.6;
        const lit = (-(x - cx) * 0.6 - (y - cy) * 0.8) / q;
        g.fillStyle = shade(col, clamp(lit * 0.28 + (r() - 0.5) * 0.2 - dark, -0.5, 0.4));
        g.beginPath(); g.ellipse(x, y, 0.07 + r() * 0.05, 0.05 + r() * 0.03, r() * 3, 0, TAU); g.fill(); }
    });
    leaves(clumps.slice(0, 7), 0.22);
    taperTrunk(g, trunk, 0.2, 0.05, '#f1eee6', '#b9b6ad');
    g.strokeStyle = '#3a342e'; g.lineCap = 'round';
    for (let i = 0; i < 6; i++) { const k = 0.42 + i * 0.09; const [x, y] = trunk[Math.round(k * 10)]; const dir = i % 2 ? 1 : -1; g.lineWidth = 0.035;
      g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + dir * 0.3, y - 0.45, x + dir * (0.55 + r() * 0.35), y - 0.6 - r() * 0.3); g.stroke(); }
    g.fillStyle = '#2b2623';
    for (let i = 0; i < 20; i++) { const k = r(); const [x, y] = trunk[Math.round(k * 10)]; const w = lerp(0.2, 0.05, k); g.fillRect(x - w / 2 + r() * w * 0.5, y + r() * 0.3, w * (0.2 + r() * 0.4), 0.022); }
    leaves(clumps.slice(7), 0);
  },
  oak(g, r) {
    groundShadow(g, 2.9, 0.6);
    taperTrunk(g, [[0, 0], [0.04, -1], [0, -2.1]], 0.62, 0.36, '#7a6048', '#3f3024');
    g.lineCap = 'round';
    [[-1.2, -3.6, 0.2], [0.1, -4.1, 0.24], [1.25, -3.5, 0.2]].forEach(([x, y, w]) => { g.strokeStyle = '#4b3a2c'; g.lineWidth = w; g.beginPath(); g.moveTo(0, -1.9); g.quadraticCurveTo(x * 0.4, -2.6, x, y); g.stroke(); });
    g.fillStyle = 'rgba(0,0,0,0.25)'; for (let i = 0; i < 12; i++) g.fillRect(-0.24 + r() * 0.42, -r() * 2, 0.02, 0.2 + r() * 0.4);
    const bl = [];
    for (let i = 0; i < 26; i++) { const a = r() * TAU; const d = Math.sqrt(r()); bl.push([Math.cos(a) * d * 2.1, -4.15 + Math.sin(a) * d * 1.55, 0.6 + r() * 0.42]); }
    bl.sort((a, b) => a[1] - b[1]);
    leafMass(g, r, bl, '#567a3a', 6);
  },
  pine(g, r) {
    groundShadow(g, 1.9, 0.5);
    taperTrunk(g, [[0, 0], [0, -6.6]], 0.26, 0.05, '#7a5a40', '#3f2c20');
    const col = '#2f4f3a'; const tiers = 9;
    for (let i = 0; i < tiers; i++) {
      const k = i / (tiers - 1); const y = -1.3 - k * 4.9; const w = (1.55 - k * 1.25) * (0.9 + r() * 0.2); const th = 1.05 - k * 0.35;
      const tip = y - th * 1.25;
      const edge = (side) => { const pts = []; const n = 6; for (let q = 0; q <= n; q++) { const u = q / n; pts.push([side * w * u, y + 0.1 * Math.sin(u * 3) + (q % 2 ? 0.16 : -0.02) + u * 0.22]); } return pts; };
      const Ledge = edge(-1); const Redge = edge(1);
      g.fillStyle = shade(col, -0.3 + k * 0.05); poly(g, [[0, tip], ...Ledge.slice().reverse().map(([x, yy]) => [x, yy + 0.12]), ...Redge.slice(1).map(([x, yy]) => [x, yy + 0.12])]); g.fill();
      g.fillStyle = shade(col, k * 0.08); poly(g, [[0, tip], ...Ledge.slice().reverse(), ...Redge.slice(1)]); g.fill();
      g.fillStyle = 'rgba(0,0,0,0.26)'; poly(g, [[0, tip], [0.08, y + 0.05], ...Redge.slice(1)]); g.fill();
      g.strokeStyle = rgba('#a9c48a', 0.34); g.lineWidth = 0.03; // needles catching the light
      for (let q = 0; q < 16; q++) { const u = r(); const x = -w * u * 0.95; const yy = lerp(tip, y, u) + r() * 0.2; g.beginPath(); g.moveTo(x, yy); g.lineTo(x - 0.16, yy + 0.13); g.stroke(); }
      g.strokeStyle = rgba('#0f1f16', 0.3);
      for (let q = 0; q < 12; q++) { const u = r(); const x = w * u * 0.9; const yy = lerp(tip, y, u) + r() * 0.2; g.beginPath(); g.moveTo(x, yy); g.lineTo(x + 0.14, yy + 0.14); g.stroke(); }
    }
  },
  palm(g, r) {
    groundShadow(g, 1.7, 0.9);
    const lean = 0.35 + r() * 0.7; const trunk = [];
    for (let i = 0; i <= 14; i++) { const k = i / 14; trunk.push([lean * k * k * 1.1, -k * 5.3]); }
    taperTrunk(g, trunk, 0.36, 0.2, '#a08a68', '#5d4c3a');
    g.strokeStyle = 'rgba(50,36,24,0.45)'; g.lineWidth = 0.025;
    for (let i = 1; i < 34; i++) { const k = i / 34; const j = Math.min(13, Math.floor(k * 14)); const f = k * 14 - j; const x = lerp(trunk[j][0], trunk[j + 1][0], f); const y = lerp(trunk[j][1], trunk[j + 1][1], f); const w = lerp(0.36, 0.2, k) / 2;
      g.beginPath(); g.moveTo(x - w, y); g.quadraticCurveTo(x, y + 0.05, x + w, y); g.stroke(); }
    const [tx, ty] = trunk[14];
    const frond = (a, L, col, droop) => {
      const ex = tx + Math.cos(a) * L; const ey = ty + Math.sin(a) * L * 0.6 + L * droop; const cx = tx + Math.cos(a) * L * 0.55; const cy = ty + Math.sin(a) * L * 0.85 - L * 0.18;
      const n = 18; const up = []; const dn = [];
      for (let i = 0; i <= n; i++) { const q = i / n; const x = (1 - q) * (1 - q) * tx + 2 * (1 - q) * q * cx + q * q * ex; const y = (1 - q) * (1 - q) * ty + 2 * (1 - q) * q * cy + q * q * ey;
        const len = Math.sin(Math.min(1, q * 1.15 + 0.08) * Math.PI) * L * 0.3;
        up.push([x, y]); dn.push([x + Math.cos(a) * len * 0.25, y + len, x, y]); }
      dn.forEach(([lx, ly, x, y], i) => { if (!i) return; g.strokeStyle = shade(col, -0.18 + (i % 2) * 0.1); g.lineWidth = 0.05; g.beginPath(); g.moveTo(x, y); g.lineTo(lx, ly); g.stroke(); });
      g.strokeStyle = shade(col, 0.2); g.lineWidth = 0.06; g.beginPath(); up.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();
    };
    g.lineCap = 'round';
    const n = 12; const order = [];
    for (let i = 0; i < n; i++) order.push(-Math.PI * (-0.06 + (i / (n - 1)) * 1.12) + (r() - 0.5) * 0.16);
    order.sort((a, b) => Math.abs(Math.sin(a)) - Math.abs(Math.sin(b)));
    order.forEach((a, i) => frond(a, 2.2 + r() * 0.6, i < 5 ? '#3f6c34' : '#53853f', 0.42 - Math.abs(Math.sin(a)) * 0.2));
    g.fillStyle = '#4a3423'; [[-0.12, 0.14], [0.1, 0.18], [0, 0.26]].forEach(([x, y]) => { g.beginPath(); g.arc(tx + x, ty + y, 0.11, 0, TAU); g.fill(); });
    g.fillStyle = 'rgba(255,255,255,0.18)'; g.beginPath(); g.arc(tx - 0.15, ty + 0.11, 0.035, 0, TAU); g.fill();
  },
  bush(g, r) {
    groundShadow(g, 0.9, 0.2);
    const bl = [];
    for (let i = 0; i < 11; i++) { const u = r() * 2 - 1; bl.push([u * 0.6, -0.3 - r() * 0.42 * (1 - u * u), 0.2 + r() * 0.16]); }
    leafMass(g, r, bl, '#4f7a3c', 3);
  },
};
const TREE_BOX = { x0: -4.6, x1: 4.6, y0: -8.3, y1: 0.7 };
const SWAY = { birch: 1.3, oak: 0.6, pine: 0.5, palm: 1.6, bush: 0.4 };
const treeCache = new Map();

/** A tree in metre space. Painted once per size, then swayed as a picture, so it is cheap every frame. */
export function drawTree(ctx, kind, seed = 1, t = 0) {
  if (!TREES[kind]) kind = 'oak';
  const m = ctx.getTransform(); const sc = Math.hypot(m.a, m.b) || 1;
  const res = clamp(Math.ceil(sc / 10) * 10, 10, 150);
  const key = `${kind}|${seed}|${res}`;
  let c = treeCache.get(key);
  if (!c) {
    if (treeCache.size > 70) treeCache.clear();
    c = document.createElement('canvas');
    c.width = Math.ceil((TREE_BOX.x1 - TREE_BOX.x0) * res); c.height = Math.ceil((TREE_BOX.y1 - TREE_BOX.y0) * res);
    const g = c.getContext('2d'); g.scale(res, res); g.translate(-TREE_BOX.x0, -TREE_BOX.y0);
    TREES[kind](g, rng(hash(kind) + seed * 7919));
    treeCache.set(key, c);
  }
  const k = (Math.sin(t * 0.9 + seed * 1.7) * 0.012 + Math.sin(t * 2.3 + seed) * 0.004) * SWAY[kind];
  ctx.save(); ctx.transform(1, 0, k, 1, 0, 0);
  ctx.drawImage(c, TREE_BOX.x0, TREE_BOX.y0, TREE_BOX.x1 - TREE_BOX.x0, TREE_BOX.y1 - TREE_BOX.y0);
  ctx.restore();
}

const TREES_FOR = { oslo: ['birch', 'pine', 'bush'], lofoten: ['birch', 'bush'], chennai: ['palm', 'oak', 'bush'], palawan: ['palm', 'bush'], alps: ['pine'], london: ['oak', 'birch', 'bush'] };
export const treeFor = (placeId) => TREES_FOR[placeId] || TREES_FOR.oslo;

// ── props (metre space, origin at the base centre, ground at y = 0) ──
const STEEL = '#9aa1a8';
function shadow(ctx, w, x = 0.15) {
  ctx.save(); ctx.translate(x, 0.03); ctx.scale(w, Math.max(0.05, w * 0.12));
  const gr = ctx.createRadialGradient(0, 0, 0, 0, 0, 1); gr.addColorStop(0, 'rgba(0,0,0,0.32)'); gr.addColorStop(0.7, 'rgba(0,0,0,0.14)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(0, 0, 1, 0, TAU); ctx.fill(); ctx.restore();
}
function tube(ctx, x1, y1, x2, y2, w = 0.05, col = STEEL) {
  ctx.lineCap = 'round';
  ctx.strokeStyle = shade(col, -0.3); ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  ctx.strokeStyle = shade(col, 0.25); ctx.lineWidth = w * 0.45;
  const dx = x2 - x1; const dy = y2 - y1; const l = Math.hypot(dx, dy) || 1; const nx = (dy / l) * w * 0.14; const ny = (-dx / l) * w * 0.14;
  const s = nx + ny > 0 ? -1 : 1; // keep the highlight on the upper-left side
  ctx.beginPath(); ctx.moveTo(x1 + nx * s, y1 + ny * s); ctx.lineTo(x2 + nx * s, y2 + ny * s); ctx.stroke();
}
function wheel(ctx, x, y, r, a = 0, hub = '#c9ced3') {
  ctx.fillStyle = '#1d1f22'; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  ctx.fillStyle = '#2f3237'; ctx.beginPath(); ctx.arc(x, y, r * 0.82, 0, TAU); ctx.fill();
  ctx.fillStyle = hub; ctx.beginPath(); ctx.arc(x, y, r * 0.52, 0, TAU); ctx.fill();
  ctx.fillStyle = shade(hub, -0.45);
  for (let i = 0; i < 5; i++) { const q = a + (i * TAU) / 5; ctx.beginPath(); ctx.arc(x + Math.cos(q) * r * 0.32, y + Math.sin(q) * r * 0.32, r * 0.08, 0, TAU); ctx.fill(); }
  ctx.beginPath(); ctx.arc(x, y, r * 0.12, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.10)'; ctx.beginPath(); ctx.arc(x, y, r, Math.PI * 1.05, Math.PI * 1.6); ctx.arc(x, y, r * 0.84, Math.PI * 1.6, Math.PI * 1.05, true); ctx.fill();
}
function text(ctx, str, x, y, sizeM, color, maxW, weight = 700) {
  const k = 100;
  ctx.save(); ctx.scale(1 / k, 1 / k);
  ctx.font = `${weight} ${Math.round(sizeM * k)}px "Barlow Condensed", "Barlow", "Arial Narrow", Arial, sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = color;
  ctx.fillText(str, x * k, y * k, maxW ? maxW * k : undefined);
  ctx.restore();
}

function palletStack(ctx, kind = 'bricks', fill = 1, strap = true) {
  // the wooden pallet itself
  const pw = 1.2;
  ctx.fillStyle = '#b08a56'; ctx.fillRect(-pw / 2, -0.14, pw, 0.035); ctx.fillRect(-pw / 2, -0.03, pw, 0.03);
  ctx.fillStyle = '#8f6c40'; [-0.55, -0.06, 0.43].forEach((x) => ctx.fillRect(x, -0.105, 0.12, 0.075));
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(-pw / 2, -0.105, pw, 0.012);
  fill = clamp(fill, 0, 1); if (fill <= 0) return;
  const r = rng(hash(kind) + 3); const base = -0.14;
  if (kind === 'bricks') {
    const max = 7; const n = Math.max(1, Math.round(fill * max)); const bw = 0.26; const bh = 0.095;
    for (let row = 0; row < max; row++) for (let i = 0; i < 4; i++) {
      const t = (r() - 0.5) * 0.24; if (row >= n) continue;
      const x = -0.52 + i * bw + (row % 2 ? 0 : 0.0); const y = base - (row + 1) * bh;
      ctx.fillStyle = t > 0 ? mix('#a8523a', '#e6b48c', t) : mix('#a8523a', '#3a1c14', -t);
      ctx.fillRect(x + (row % 2 ? 0.012 : 0), y, bw - 0.014, bh - 0.012);
      ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(x, y, bw - 0.014, 0.012);
    }
    if (strap && n >= 3) { ctx.fillStyle = 'rgba(240,240,236,0.85)'; ctx.fillRect(-0.3, base - n * bh, 0.03, n * bh); ctx.fillRect(0.26, base - n * bh, 0.03, n * bh); }
    ctx.fillStyle = 'rgba(0,0,0,0.14)'; ctx.fillRect(0.3, base - n * bh, 0.22, n * bh);
  } else if (kind === 'timber') {
    const max = 8; const n = Math.max(1, Math.round(fill * max)); const bh = 0.075;
    for (let row = 0; row < n; row++) {
      const y = base - (row + 1) * bh - Math.floor(row / 3) * 0.03;
      ctx.fillStyle = shade('#d6b680', (r() - 0.5) * 0.16); ctx.fillRect(-0.56, y, 1.12, bh - 0.01);
      ctx.fillStyle = 'rgba(120,80,30,0.25)'; ctx.fillRect(-0.56, y + bh * 0.45, 1.12, 0.008);
      ctx.fillStyle = 'rgba(255,255,255,0.2)'; ctx.fillRect(-0.56, y, 1.12, 0.01);
      ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.fillRect(-0.56, y + bh - 0.018, 1.12, 0.008);
      if (row % 3 === 2 && row < n - 1) { ctx.fillStyle = '#8a6a40'; [-0.4, 0, 0.4].forEach((x) => ctx.fillRect(x - 0.03, y - 0.03, 0.06, 0.03)); }
    }
  } else if (kind === 'bags') {
    const max = 5; const n = Math.max(1, Math.round(fill * max)); const bh = 0.15;
    for (let row = 0; row < n; row++) for (let i = 0; i < 2; i++) {
      const x = -0.56 + i * 0.56 + (row % 2 ? 0.02 : -0.01); const y = base - (row + 1) * bh;
      const gr = ctx.createLinearGradient(0, y, 0, y + bh); gr.addColorStop(0, '#e2dccb'); gr.addColorStop(1, '#b3ab97');
      ctx.fillStyle = gr; rr(ctx, x, y + 0.005, 0.54, bh - 0.008, 0.055); ctx.fill();
      ctx.fillStyle = '#3f6f9a'; ctx.fillRect(x + 0.17, y + 0.02, 0.2, bh - 0.04);
      ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.fillRect(x + 0.2, y + bh * 0.42, 0.14, 0.02);
    }
  } else { // roof tiles stood on edge in strapped bundles
    const max = 2; const n = Math.max(1, Math.round(fill * max)); const bh = 0.36;
    for (let row = 0; row < n; row++) for (let i = 0; i < 3; i++) {
      const x = -0.55 + i * 0.37; const y = base - (row + 1) * bh;
      for (let k = 0; k < 11; k++) { ctx.fillStyle = shade('#b5553a', (r() - 0.5) * 0.25); ctx.fillRect(x + k * 0.031, y + 0.01, 0.027, bh - 0.02); }
      ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.fillRect(x, y + bh - 0.03, 0.34, 0.02);
      ctx.fillStyle = 'rgba(245,245,240,0.8)'; ctx.fillRect(x, y + bh * 0.3, 0.34, 0.022);
    }
  }
}

const PROPS = {
  mixer(ctx, o) {
    const t = o.t || 0;
    shadow(ctx, 0.85);
    tube(ctx, -0.45, -0.2, 0.42, -0.52, 0.06, '#3f4a55'); tube(ctx, 0.42, -0.52, 0.48, 0, 0.06, '#3f4a55'); tube(ctx, 0.1, -0.42, -0.02, -0.86, 0.07, '#3f4a55');
    wheel(ctx, -0.45, -0.2, 0.2, t * 0.2, '#b9bec4');
    ctx.fillStyle = '#39424c'; rr(ctx, 0.22, -0.74, 0.3, 0.3, 0.04); ctx.fill(); // motor
    ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(0.25, -0.71, 0.24, 0.03);
    ctx.save(); ctx.translate(-0.02, -0.92); ctx.rotate(-0.62);
    const body = () => { ctx.beginPath(); ctx.moveTo(-0.3, 0.36); ctx.bezierCurveTo(-0.46, 0.2, -0.44, -0.2, -0.22, -0.46); ctx.lineTo(0.22, -0.46); ctx.bezierCurveTo(0.44, -0.2, 0.46, 0.2, 0.3, 0.36); ctx.quadraticCurveTo(0, 0.5, -0.3, 0.36); ctx.closePath(); };
    const gr = ctx.createLinearGradient(-0.42, 0, 0.42, 0); gr.addColorStop(0, '#f09a3c'); gr.addColorStop(0.35, '#e07b1f'); gr.addColorStop(1, '#9a4d10');
    body(); ctx.fillStyle = gr; ctx.fill();
    ctx.save(); body(); ctx.clip();
    for (let i = 0; i < 4; i++) { // ribs sliding across as the drum turns
      const ph = ((t * 0.35 + i / 4) % 1 + 1) % 1; const x = -Math.cos(ph * Math.PI) * 0.42;
      ctx.strokeStyle = `rgba(90,40,5,${0.5 * Math.sin(ph * Math.PI)})`; ctx.lineWidth = 0.035;
      ctx.beginPath(); ctx.moveTo(x * 0.55, -0.46); ctx.quadraticCurveTo(x * 1.15, 0, x * 0.7, 0.42); ctx.stroke();
    }
    ctx.fillStyle = '#5a5f66'; ctx.fillRect(-0.5, 0.05, 1, 0.07); ctx.fillStyle = 'rgba(255,255,255,0.2)'; ctx.fillRect(-0.5, 0.05, 1, 0.02);
    ctx.restore();
    ctx.fillStyle = '#2a2420'; ctx.beginPath(); ctx.ellipse(0, -0.46, 0.22, 0.07, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#f2b46a'; ctx.lineWidth = 0.025; ctx.beginPath(); ctx.ellipse(0, -0.46, 0.22, 0.07, 0, 0, TAU); ctx.stroke();
    ctx.fillStyle = '#8f9092'; ctx.beginPath(); ctx.ellipse(0.02, -0.45, 0.14, 0.035, 0, 0, TAU); ctx.fill();
    ctx.restore();
  },
  pallet(ctx, o) { shadow(ctx, 0.8); palletStack(ctx, o.kind || 'bricks', o.fill ?? 1); },
  fence(ctx) {
    const w = 2.4; const h = 1.85;
    [0.12, w - 0.12].forEach((x) => { ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.fillRect(x - 0.22, -0.02, 0.5, 0.05); const gr = ctx.createLinearGradient(0, -0.13, 0, 0); gr.addColorStop(0, '#c2c2be'); gr.addColorStop(1, '#8d8d89'); ctx.fillStyle = gr; rr(ctx, x - 0.24, -0.13, 0.48, 0.13, 0.03); ctx.fill(); });
    ctx.strokeStyle = 'rgba(120,128,136,0.75)'; ctx.lineWidth = 0.012; ctx.beginPath();
    for (let x = 0.2; x < w - 0.15; x += 0.1) { ctx.moveTo(x, -0.18); ctx.lineTo(x, -h + 0.03); }
    for (let y = -0.3; y > -h; y -= 0.22) { ctx.moveTo(0.12, y); ctx.lineTo(w - 0.12, y); }
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.14)'; ctx.lineWidth = 0.008; ctx.beginPath(); for (let x = 0.25; x < w - 0.15; x += 0.2) { ctx.moveTo(x - 0.012, -0.18); ctx.lineTo(x - 0.012, -h + 0.03); } ctx.stroke();
    tube(ctx, 0.12, -0.1, 0.12, -h, 0.045); tube(ctx, w - 0.12, -0.1, w - 0.12, -h, 0.045);
    tube(ctx, 0.12, -h, w - 0.12, -h, 0.04); tube(ctx, 0.12, -0.18, w - 0.12, -0.18, 0.04);
  },
  sign(ctx, o) {
    const lines = (o.lines || ['FOR SALE']).slice(0, 3); const col = o.color || '#f3efe4'; const tc = o.textColor || '#1f2a38';
    shadow(ctx, 0.8);
    [-0.62, 0.62].forEach((x) => { const gr = ctx.createLinearGradient(x - 0.045, 0, x + 0.045, 0); gr.addColorStop(0, '#a98a62'); gr.addColorStop(1, '#6b5238'); ctx.fillStyle = gr; ctx.fillRect(x - 0.045, -2.02, 0.09, 2.02); });
    const bw = 1.7; const bh = 0.98; const by = -2.08;
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(-bw / 2 + 0.03, by + 0.04, bw, bh);
    const gr = ctx.createLinearGradient(0, by, 0, by + bh); gr.addColorStop(0, shade(col, 0.06)); gr.addColorStop(1, shade(col, -0.08));
    ctx.fillStyle = gr; rr(ctx, -bw / 2, by, bw, bh, 0.03); ctx.fill();
    ctx.strokeStyle = rgba(tc, 0.85); ctx.lineWidth = 0.025; rr(ctx, -bw / 2 + 0.06, by + 0.06, bw - 0.12, bh - 0.12, 0.02); ctx.stroke();
    ctx.fillStyle = '#8d9197'; [[-0.62, by + 0.12], [0.62, by + 0.12], [-0.62, by + bh - 0.12], [0.62, by + bh - 0.12]].forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x, y, 0.022, 0, TAU); ctx.fill(); });
    const n = lines.length; const size = n === 1 ? 0.42 : n === 2 ? 0.32 : 0.24; const gap = size * 1.08;
    lines.forEach((s, i) => text(ctx, String(s), 0, by + bh / 2 + (i - (n - 1) / 2) * gap + 0.01, i === 0 ? size : size * 0.82, tc, bw - 0.36, i === 0 ? 700 : 600));
  },
  wheelbarrow(ctx, o) {
    shadow(ctx, 0.75);
    tube(ctx, -0.82, -0.55, 0.42, -0.24, 0.045, '#5a646e'); tube(ctx, -0.32, -0.36, -0.36, 0, 0.04, '#5a646e');
    wheel(ctx, 0.46, -0.2, 0.2, (o.t || 0) * 2, '#c9a23a');
    if (o.load) {
      const c = o.load === 'concrete' ? '#9d9e9a' : o.load === 'bricks' ? '#a8523a' : '#7d5f44';
      ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(-0.52, -0.62); ctx.quadraticCurveTo(-0.05, -0.92, 0.5, -0.62); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.14)'; ctx.beginPath(); ctx.ellipse(-0.14, -0.72, 0.2, 0.04, -0.15, 0, TAU); ctx.fill();
    }
    const gr = ctx.createLinearGradient(0, -0.66, 0, -0.26); gr.addColorStop(0, '#4d7a58'); gr.addColorStop(1, '#2c4a36');
    ctx.fillStyle = gr; poly(ctx, [[-0.62, -0.64], [0.62, -0.64], [0.36, -0.3], [-0.34, -0.3]]); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fillRect(-0.62, -0.66, 1.24, 0.035);
    ctx.fillStyle = '#1e1e20'; rr(ctx, -0.96, -0.6, 0.2, 0.07, 0.03); ctx.fill();
  },
  ladder(ctx, o) {
    const h = o.h || 3; const lean = h * 0.12; const w = 0.2;
    ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.beginPath(); ctx.ellipse(0.1, 0.02, 0.4, 0.05, 0, 0, TAU); ctx.fill();
    const n = Math.floor(h / 0.3);
    for (let i = 1; i <= n; i++) { const k = (i * 0.3) / h; if (k > 0.985) break; const x = lean * k; const y = -h * k; tube(ctx, x - w, y, x + w, y, 0.035, '#b6bcc2'); }
    tube(ctx, -w, 0, -w + lean, -h, 0.055, '#c9ced3'); tube(ctx, w, 0, w + lean, -h, 0.055, '#c9ced3');
    ctx.fillStyle = '#26282b'; ctx.fillRect(-w - 0.05, -0.05, 0.1, 0.05); ctx.fillRect(w - 0.05, -0.05, 0.1, 0.05);
  },
  scaffold(ctx, o) {
    const w = o.w || 4; const h = o.h || 4; const bays = Math.max(1, Math.round(w / 2)); const bw = w / bays; const levels = Math.max(1, Math.floor(h / 2));
    for (let i = 0; i <= bays; i++) { ctx.fillStyle = '#5b6066'; ctx.fillRect(i * bw - 0.12, -0.04, 0.24, 0.04); }
    for (let k = 0; k < levels; k++) for (let i = 0; i < bays; i++) { // braces behind
      if ((i + k) % 2) continue; const y0 = -k * 2; const y1 = -(k + 1) * 2 + 0.12;
      tube(ctx, i * bw, y0 - 0.1, (i + 1) * bw, y1, 0.035, '#868d94');
    }
    for (let k = 1; k <= levels; k++) {
      const y = -k * 2;
      tube(ctx, 0, y + 0.1, w, y + 0.1, 0.045);
      const gr = ctx.createLinearGradient(0, y - 0.07, 0, y + 0.03); gr.addColorStop(0, '#dcbd86'); gr.addColorStop(1, '#a9834c');
      ctx.fillStyle = gr; ctx.fillRect(-0.12, y - 0.04, w + 0.24, 0.085);
      ctx.fillStyle = 'rgba(70,45,15,0.4)'; for (let x = 0.5; x < w; x += 1.1) ctx.fillRect(x, y - 0.04, 0.012, 0.085);
      ctx.fillStyle = '#c29a5e'; ctx.fillRect(-0.12, y - 0.19, w + 0.24, 0.15); ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(-0.12, y - 0.05, w + 0.24, 0.012); // toe board
      if (y - 1 >= -h - 0.01 || k === levels) { tube(ctx, 0, y - 1.0, w, y - 1.0, 0.04); tube(ctx, 0, y - 0.55, w, y - 0.55, 0.035); }
    }
    const topY = -Math.max(h, levels * 2 + 1.1);
    for (let i = 0; i <= bays; i++) tube(ctx, i * bw, -0.04, i * bw, topY, 0.06);
    ctx.fillStyle = '#4a4f55';
    for (let i = 0; i <= bays; i++) for (let k = 1; k <= levels; k++) { ctx.fillRect(i * bw - 0.05, -k * 2 + 0.06, 0.1, 0.08); ctx.fillRect(i * bw - 0.045, -k * 2 - 1.035, 0.09, 0.07); }
  },
  truck(ctx, o) {
    const t = o.t || 0; const cab = o.color || '#2d5d8a';
    shadow(ctx, 3.2, 0.2);
    ctx.fillStyle = '#23262a'; ctx.fillRect(-2.85, -0.8, 5.4, 0.2); // chassis
    ctx.fillStyle = '#34383d'; rr(ctx, -0.6, -0.72, 0.9, 0.34, 0.05); ctx.fill(); // fuel tank
    ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(-0.55, -0.69, 0.8, 0.04);
    ctx.fillStyle = '#17191b'; [[-1.5, 0.95], [2.1, 0.56]].forEach(([x, w]) => { ctx.beginPath(); ctx.ellipse(x, -0.52, w, 0.5, 0, Math.PI, TAU); ctx.fill(); }); // arches
    [-1.95, -1.03, 2.1].forEach((x) => wheel(ctx, x, -0.42, 0.42, t * 4));
    // flatbed
    const deck = -1.02;
    if (o.load) {
      ctx.save();
      const put = (x, kind, fill = 1) => { ctx.save(); ctx.translate(x, deck); palletStack(ctx, kind, fill); ctx.restore(); };
      if (o.load === 'bricks') { put(-2.2, 'bricks'); put(-0.9, 'bricks'); put(0.35, 'bricks', 0.7); }
      else if (o.load === 'timber') {
        const r = rng(7);
        for (let row = 0; row < 7; row++) { const y = deck - (row + 1) * 0.085 - Math.floor(row / 3) * 0.03; ctx.fillStyle = shade('#d6b680', (r() - 0.5) * 0.16); ctx.fillRect(-2.75, y, 3.6, 0.075); ctx.fillStyle = 'rgba(255,255,255,0.2)'; ctx.fillRect(-2.75, y, 3.6, 0.012); ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.fillRect(-2.75, y + 0.063, 3.6, 0.012); }
        ctx.fillStyle = '#e07b1f'; [-2.2, -0.9, 0.3].forEach((x) => ctx.fillRect(x, deck - 0.7, 0.05, 0.7));
      } else { put(-2.2, 'bricks'); put(-0.9, 'bags', 0.8); put(0.35, 'timber', 0.75); }
      ctx.restore();
    }
    const dg = ctx.createLinearGradient(0, deck, 0, deck + 0.2); dg.addColorStop(0, '#6d747c'); dg.addColorStop(1, '#3d4248');
    ctx.fillStyle = dg; ctx.fillRect(-2.9, deck, 3.95, 0.2);
    ctx.fillStyle = 'rgba(255,255,255,0.2)'; ctx.fillRect(-2.9, deck, 3.95, 0.03);
    ctx.fillStyle = '#c0392b'; ctx.fillRect(-2.9, deck + 0.06, 0.07, 0.1); // tail light
    ctx.fillStyle = '#4b5158'; ctx.fillRect(0.95, -2.1, 0.1, 1.1); ctx.fillRect(0.95, -2.1, 0.1, 0.05);
    ctx.fillStyle = 'rgba(130,138,146,0.5)'; for (let y = -2.0; y < -1.1; y += 0.14) ctx.fillRect(0.97, y, 0.06, 0.02);
    // cab
    const cg = ctx.createLinearGradient(0, -2.45, 0, -0.6); cg.addColorStop(0, shade(cab, 0.18)); cg.addColorStop(0.5, cab); cg.addColorStop(1, shade(cab, -0.28));
    ctx.fillStyle = cg; ctx.beginPath(); ctx.moveTo(1.15, -0.62); ctx.lineTo(1.15, -2.36); ctx.quadraticCurveTo(1.15, -2.46, 1.26, -2.46); ctx.lineTo(2.3, -2.46); ctx.quadraticCurveTo(2.5, -2.44, 2.62, -2.2); ctx.lineTo(2.9, -1.52); ctx.quadraticCurveTo(2.95, -1.4, 2.95, -1.25); ctx.lineTo(2.95, -0.62); ctx.closePath(); ctx.fill();
    const wg = ctx.createLinearGradient(1.6, -2.3, 2.8, -1.5); wg.addColorStop(0, '#9fc0d6'); wg.addColorStop(0.5, '#4f6a80'); wg.addColorStop(1, '#2a3948');
    ctx.fillStyle = wg; poly(ctx, [[1.62, -2.3], [2.34, -2.3], [2.74, -1.5], [1.62, -1.5]]); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.25)'; poly(ctx, [[1.7, -2.3], [1.95, -2.3], [1.75, -1.5], [1.62, -1.5], [1.62, -2.1]]); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 0.02; ctx.beginPath(); ctx.moveTo(1.56, -2.36); ctx.lineTo(1.56, -0.86); ctx.lineTo(2.5, -0.86); ctx.stroke();
    ctx.fillStyle = '#1b1d20'; ctx.fillRect(1.66, -1.36, 0.16, 0.035); ctx.fillRect(2.62, -1.95, 0.05, 0.38); // handle, mirror
    ctx.fillStyle = '#2b2e33'; rr(ctx, 2.6, -0.82, 0.42, 0.26, 0.05); ctx.fill(); // bumper
    ctx.fillStyle = '#ffe9a6'; rr(ctx, 2.82, -1.16, 0.12, 0.2, 0.03); ctx.fill();
    ctx.fillStyle = '#e59a2a'; ctx.fillRect(2.84, -0.94, 0.09, 0.06);
    if (o.text) text(ctx, o.text, 0.2, -0.9, 0.16, '#e9edf0', 1.4);
  },
  van(ctx, o) {
    const t = o.t || 0; const col = o.color || '#f1f1ed';
    shadow(ctx, 2.5, 0.15);
    const body = ctx.createLinearGradient(0, -2.05, 0, -0.35); body.addColorStop(0, shade(col, 0.1)); body.addColorStop(0.55, col); body.addColorStop(1, shade(col, -0.24));
    ctx.fillStyle = body; ctx.beginPath(); ctx.moveTo(-2.2, -0.42); ctx.lineTo(-2.2, -1.92); ctx.quadraticCurveTo(-2.2, -2.06, -2.05, -2.06); ctx.lineTo(1.0, -2.06); ctx.quadraticCurveTo(1.25, -2.04, 1.4, -1.8); ctx.lineTo(1.78, -1.22); ctx.lineTo(2.14, -1.08); ctx.quadraticCurveTo(2.25, -1.02, 2.25, -0.88); ctx.lineTo(2.25, -0.42); ctx.closePath(); ctx.fill();
    const wg = ctx.createLinearGradient(0.7, -1.9, 1.7, -1.2); wg.addColorStop(0, '#a9c6d8'); wg.addColorStop(0.55, '#506a7e'); wg.addColorStop(1, '#2b3a48');
    ctx.fillStyle = wg; poly(ctx, [[0.72, -1.88], [1.08, -1.88], [1.6, -1.2], [0.72, -1.2]]); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.28)'; poly(ctx, [[0.72, -1.88], [0.9, -1.88], [0.8, -1.2], [0.72, -1.2]]); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.22)'; ctx.lineWidth = 0.018; ctx.beginPath(); ctx.moveTo(0.62, -1.98); ctx.lineTo(0.62, -0.5); ctx.moveTo(-0.6, -1.98); ctx.lineTo(-0.6, -0.5); ctx.moveTo(-2.18, -1.1); ctx.lineTo(0.6, -1.1); ctx.stroke();
    ctx.fillStyle = '#1b1d20'; ctx.fillRect(0.46, -1.12, 0.12, 0.03); ctx.fillRect(-0.5, -1.12, 0.12, 0.03); ctx.fillRect(1.52, -1.5, 0.05, 0.28);
    ctx.fillStyle = '#2b2e33'; ctx.fillRect(-2.24, -0.56, 4.52, 0.16);
    ctx.fillStyle = '#ffe9a6'; rr(ctx, 2.06, -1.0, 0.16, 0.14, 0.03); ctx.fill(); ctx.fillStyle = '#c0392b'; ctx.fillRect(-2.2, -1.2, 0.05, 0.3);
    ctx.fillStyle = '#17191b'; [-1.35, 1.4].forEach((x) => { ctx.beginPath(); ctx.ellipse(x, -0.44, 0.46, 0.42, 0, Math.PI, TAU); ctx.fill(); });
    wheel(ctx, -1.35, -0.34, 0.34, t * 4); wheel(ctx, 1.4, -0.34, 0.34, t * 4);
    if (o.text) text(ctx, o.text, -1.4, -1.55, 0.26, o.textColor || '#2d5d8a', 1.5);
  },
  cone(ctx) {
    shadow(ctx, 0.28, 0.05);
    ctx.fillStyle = '#1f2023'; rr(ctx, -0.2, -0.045, 0.4, 0.045, 0.015); ctx.fill();
    const gr = ctx.createLinearGradient(-0.14, 0, 0.14, 0); gr.addColorStop(0, '#ff8a3c'); gr.addColorStop(0.4, '#f26a1b'); gr.addColorStop(1, '#b84a0c');
    ctx.fillStyle = gr; poly(ctx, [[-0.15, -0.045], [0.15, -0.045], [0.035, -0.5], [-0.035, -0.5]]); ctx.fill();
    ctx.fillStyle = '#f4f2ec'; poly(ctx, [[-0.107, -0.2], [0.107, -0.2], [0.081, -0.3], [-0.081, -0.3]]); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.14)'; poly(ctx, [[0.03, -0.2], [0.107, -0.2], [0.081, -0.3], [0.02, -0.3]]); ctx.fill();
  },
  dirtpile(ctx, o) {
    const w = o.w || 1.6; const h = w * 0.36; const r = rng(Math.round(w * 100) + 5);
    shadow(ctx, w * 0.62, w * 0.08);
    const path = () => { ctx.beginPath(); ctx.moveTo(-w / 2, 0); ctx.bezierCurveTo(-w * 0.32, -h * 0.25, -w * 0.2, -h * 1.05, -w * 0.02, -h); ctx.bezierCurveTo(w * 0.14, -h * 0.98, w * 0.3, -h * 0.3, w / 2, 0); ctx.closePath(); };
    path(); ctx.fillStyle = tex(ctx, 'dirt'); ctx.fill();
    ctx.save(); path(); ctx.clip();
    const gr = ctx.createLinearGradient(-w / 2, -h, w / 2, 0); gr.addColorStop(0, 'rgba(255,235,200,0.22)'); gr.addColorStop(0.45, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.38)');
    ctx.fillStyle = gr; ctx.fillRect(-w / 2, -h * 1.1, w, h * 1.2);
    for (let i = 0; i < w * 14; i++) { const x = (r() - 0.5) * w; const y = -r() * h; const s = 0.02 + r() * 0.05; ctx.fillStyle = r() > 0.5 ? 'rgba(60,40,25,0.5)' : 'rgba(190,160,120,0.4)'; ctx.beginPath(); ctx.ellipse(x, y, s, s * 0.7, r() * 3, 0, TAU); ctx.fill(); }
    ctx.restore();
  },
  digger(ctx, o) {
    const t = o.t || 0; const Y = '#e2b12b';
    shadow(ctx, 1.9, 0.5);
    // tracks
    ctx.fillStyle = '#1b1c1e'; rr(ctx, -1.15, -0.44, 1.9, 0.44, 0.22); ctx.fill();
    ctx.fillStyle = '#2e3033'; rr(ctx, -1.08, -0.38, 1.76, 0.32, 0.16); ctx.fill();
    [-0.92, -0.5, -0.2, 0.1, 0.52].forEach((x, i) => wheel(ctx, x, i === 0 || i === 4 ? -0.22 : -0.14, i === 0 || i === 4 ? 0.15 : 0.09, t * 2, '#6b6f75'));
    ctx.fillStyle = 'rgba(255,255,255,0.08)'; for (let x = -1.05; x < 0.7; x += 0.12) ctx.fillRect(x, -0.44, 0.05, 0.035);
    ctx.fillStyle = '#3a3d41'; ctx.fillRect(-0.45, -0.56, 0.5, 0.13); // slew ring
    // boom, stick and bucket (drawn first so the body overlaps the pivot)
    const a1 = -0.95 + Math.sin(t * 1.2) * 0.16; const a2 = 1.05 + Math.sin(t * 1.2 + 0.9) * 0.38; const a3 = 2.2 + Math.sin(t * 1.2 + 1.8) * 0.5;
    const p0 = [0.38, -1.02]; const p1 = [p0[0] + Math.cos(a1) * 1.55, p0[1] + Math.sin(a1) * 1.55]; const p2 = [p1[0] + Math.cos(a2) * 1.15, p1[1] + Math.sin(a2) * 1.15];
    const arm = (A, B, w0, w1, col) => { const dx = B[0] - A[0]; const dy = B[1] - A[1]; const l = Math.hypot(dx, dy); const nx = -dy / l; const ny = dx / l;
      const gr = ctx.createLinearGradient(A[0] + nx * w0, A[1] + ny * w0, A[0] - nx * w0, A[1] - ny * w0); gr.addColorStop(0, shade(col, -0.25)); gr.addColorStop(1, shade(col, 0.15));
      ctx.fillStyle = gr; poly(ctx, [[A[0] + nx * w0, A[1] + ny * w0], [B[0] + nx * w1, B[1] + ny * w1], [B[0] - nx * w1, B[1] - ny * w1], [A[0] - nx * w0, A[1] - ny * w0]]); ctx.fill(); };
    tube(ctx, 0.62, -0.92, lerp(p0[0], p1[0], 0.55), lerp(p0[1], p1[1], 0.55) + 0.12, 0.07, '#c9ced3'); // lift ram
    arm(p0, p1, 0.13, 0.09, Y);
    tube(ctx, lerp(p0[0], p1[0], 0.6), lerp(p0[1], p1[1], 0.6) - 0.14, lerp(p1[0], p2[0], 0.12), lerp(p1[1], p2[1], 0.12) - 0.06, 0.06, '#c9ced3');
    arm(p1, p2, 0.09, 0.06, Y);
    ctx.fillStyle = '#3a3d41'; [p0, p1, p2].forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x, y, 0.07, 0, TAU); ctx.fill(); });
    ctx.save(); ctx.translate(p2[0], p2[1]); ctx.rotate(a3 - Math.PI / 2);
    ctx.fillStyle = '#4a4d52'; ctx.beginPath(); ctx.moveTo(-0.16, 0); ctx.lineTo(0.2, 0); ctx.quadraticCurveTo(0.34, 0.3, 0.1, 0.44); ctx.lineTo(-0.2, 0.36); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#9da2a8'; for (let i = 0; i < 3; i++) poly(ctx, [[-0.2 + i * 0.1, 0.36 + i * 0.027], [-0.12 + i * 0.1, 0.38 + i * 0.027], [-0.18 + i * 0.1, 0.48 + i * 0.027]]), ctx.fill();
    ctx.restore();
    // house: engine cover, counterweight and cab
    const bg = ctx.createLinearGradient(0, -1.2, 0, -0.55); bg.addColorStop(0, shade(Y, 0.15)); bg.addColorStop(1, shade(Y, -0.25));
    ctx.fillStyle = bg; rr(ctx, -1.05, -1.2, 1.5, 0.64, 0.1); ctx.fill();
    ctx.fillStyle = '#2c2f33'; rr(ctx, -1.12, -1.0, 0.3, 0.44, 0.1); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; for (let x = -0.72; x < -0.3; x += 0.07) ctx.fillRect(x, -1.05, 0.03, 0.26);
    ctx.fillStyle = '#26292d'; rr(ctx, -0.36, -2.16, 0.86, 1.02, 0.08); ctx.fill();
    const wg = ctx.createLinearGradient(-0.3, -2.1, 0.45, -1.25); wg.addColorStop(0, '#a9c6d8'); wg.addColorStop(0.5, '#587186'); wg.addColorStop(1, '#2c3b49');
    ctx.fillStyle = wg; rr(ctx, -0.29, -2.09, 0.72, 0.8, 0.05); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.25)'; poly(ctx, [[-0.22, -2.09], [0.0, -2.09], [-0.2, -1.29], [-0.29, -1.29], [-0.29, -1.95]]); ctx.fill();
    ctx.fillStyle = '#26292d'; ctx.fillRect(0.02, -2.09, 0.035, 0.8);
    ctx.fillStyle = Y; rr(ctx, -0.4, -2.22, 0.94, 0.09, 0.03); ctx.fill();
    ctx.fillStyle = '#f08a1e'; ctx.fillRect(-0.02, -2.31, 0.12, 0.09);
  },
};

/** A site prop in metre space. Origin at the base centre (fence and scaffold: bottom-left), ground at y = 0. */
export function drawProp(ctx, kind, o = {}) {
  const fn = PROPS[kind]; if (!fn) return;
  ctx.save(); fn(ctx, o); ctx.restore();
}
export const PROP_KINDS = Object.keys(PROPS);

// ── weather and time ──────────────────────────────────────────
let rainSeeds = null;
/** Slanting rain over the whole picture (CSS pixels). amount 0..1.5. */
export function drawRain(ctx, W, H, t, amount = 1) {
  if (amount <= 0) return;
  if (!rainSeeds) { const r = rng(4242); rainSeeds = Array.from({ length: 700 }, () => [r(), r(), r()]); }
  ctx.save();
  ctx.fillStyle = `rgba(70,84,104,${0.16 * Math.min(1, amount)})`; ctx.fillRect(0, 0, W, H);
  const n = Math.min(rainSeeds.length, Math.round(((W * H) / 800) * amount));
  ctx.lineCap = 'round';
  for (let layer = 0; layer < 2; layer++) {
    const len = layer ? 22 : 13; const speed = layer ? 980 : 640; const slant = -0.22;
    ctx.strokeStyle = layer ? 'rgba(226,236,246,0.42)' : 'rgba(210,224,238,0.26)'; ctx.lineWidth = layer ? 1.3 : 0.9;
    ctx.beginPath();
    for (let i = layer; i < n; i += 2) {
      const [a, b, c] = rainSeeds[i]; const span = H + len * 2;
      const y = ((b * span + t * speed * (0.8 + c * 0.4)) % span) - len;
      const x = ((a * (W + 200) + y * slant) % (W + 200) + (W + 200)) % (W + 200) - 60;
      ctx.moveTo(x, y); ctx.lineTo(x + slant * len, y + len);
    }
    ctx.stroke();
  }
  ctx.restore();
}

let starSeeds = null;
/** 0 = full day, 1 = deepest night, for a time-lapse position k in 0..1. */
export const nightAmount = (k) => Math.pow(Math.sin(clamp(k, 0, 1) * Math.PI), 1.3);

/**
 * A day-to-night-to-morning time-lapse laid over the backdrop (CSS pixels).
 * k = 0 day, 0.5 night with moon and stars, 1 the next morning.
 */
export function drawSunArc(ctx, W, H, horizon, k) {
  k = clamp(k, 0, 1); const d = nightAmount(k);
  if (d <= 0.001) return;
  ctx.save();
  // dusk and dawn: a warm band low in the sky
  const warm = Math.max(0, Math.sin(k * TAU)) * 0.55 + Math.max(0, -Math.sin(k * TAU)) * 0.5;
  // darkness
  const dark = ctx.createLinearGradient(0, 0, 0, H);
  dark.addColorStop(0, `rgba(6,10,36,${0.95 * d})`); dark.addColorStop(clamp(horizon / H, 0.05, 0.95), `rgba(20,28,64,${0.74 * d})`); dark.addColorStop(1, `rgba(10,16,40,${0.62 * d})`);
  ctx.fillStyle = dark; ctx.fillRect(0, 0, W, H);
  if (warm > 0.01) {
    const g = ctx.createLinearGradient(0, horizon * 0.35, 0, horizon);
    const c = k < 0.5 ? '255,138,72' : '255,176,120';
    g.addColorStop(0, `rgba(${c},0)`); g.addColorStop(1, `rgba(${c},${warm * 0.6})`);
    ctx.fillStyle = g; ctx.fillRect(0, horizon * 0.35, W, horizon * 0.65);
  }
  const sa = clamp((d - 0.45) / 0.4, 0, 1);
  if (sa > 0) {
    if (!starSeeds) { const r = rng(777); starSeeds = Array.from({ length: 150 }, () => [r(), r(), r(), r()]); }
    const n = Math.min(starSeeds.length, Math.round((W * horizon) / 2600) + 20);
    for (let i = 0; i < n; i++) {
      const [a, b, c, e] = starSeeds[i]; const tw = 0.6 + 0.4 * Math.sin(k * 60 + e * 30);
      ctx.fillStyle = `rgba(255,255,${Math.round(225 + c * 30)},${sa * (0.35 + c * 0.65) * tw})`;
      const s = 0.6 + c * 1.3; ctx.beginPath(); ctx.arc(a * W, b * b * horizon * 0.92, s, 0, TAU); ctx.fill();
    }
    // the moon crosses from right to left while it is dark
    const mk = clamp((k - 0.28) / 0.44, 0, 1); const mx = W * lerp(0.82, 0.2, mk); const my = horizon * (0.52 - Math.sin(mk * Math.PI) * 0.3);
    const R = Math.max(9, horizon * 0.055);
    const mg = ctx.createRadialGradient(mx, my, R * 0.6, mx, my, R * 4.5); mg.addColorStop(0, `rgba(214,226,255,${0.34 * sa})`); mg.addColorStop(1, 'rgba(214,226,255,0)');
    ctx.fillStyle = mg; ctx.fillRect(mx - R * 5, my - R * 5, R * 10, R * 10);
    ctx.fillStyle = `rgba(244,246,236,${sa})`; ctx.beginPath(); ctx.arc(mx, my, R, 0, TAU); ctx.fill();
    ctx.fillStyle = `rgba(190,198,205,${sa * 0.5})`; [[-0.3, -0.2, 0.22], [0.25, 0.25, 0.16], [0.1, -0.4, 0.12]].forEach(([x, y, q]) => { ctx.beginPath(); ctx.arc(mx + x * R, my + y * R, q * R, 0, TAU); ctx.fill(); });
  }
  ctx.restore();
}
