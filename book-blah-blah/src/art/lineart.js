// The line-art engine. Every picture in the game is an Art: a stack of closed
// pieces (back to front), each belonging to a colour group ("hair", "shirt",
// "sky"), plus detail lines. Pieces are filled with paper white, so a thing in
// front hides what is behind it, exactly like a colouring book. The crayon
// colours a whole group, clipped to that group's pieces.

export const INK = '#1d1c21';
export const PAPER = '#fffdf8';

/** A drawing in its own box (w × h units, origin top left). */
export class Art {
  constructor(w, h) { this.w = w; this.h = h; this.pieces = []; this.top = []; }
  /** Add a closed piece. `d` is SVG path data. Returns the piece so details can be added. */
  piece(group, d, o = {}) {
    const p = { group, d, path: new Path2D(d), details: [], weight: o.weight || 1, open: !!o.open, noFill: !!o.noFill, noLine: !!o.noLine };
    this.pieces.push(p);
    const api = {
      line: (dd, w = 0.6) => { p.details.push({ path: new Path2D(dd), w }); return api; },
      dot: (dd) => { p.details.push({ path: new Path2D(dd), fill: true }); return api; },
      piece: p,
    };
    return api;
  }
  /** A line drawn on top of everything (not hidden by later pieces). */
  line(d, w = 0.6) { this.top.push({ path: new Path2D(d), w }); return this; }
  dot(d) { this.top.push({ path: new Path2D(d), fill: true }); return this; }
  groups() { return [...new Set(this.pieces.filter((p) => !p.noFill && p.group).map((p) => p.group))]; }
}

// ── path helpers (all return SVG path data) ─────────────────────
const f = (n) => Math.round(n * 10) / 10;
export const rect = (x, y, w, h) => `M${f(x)} ${f(y)}h${f(w)}v${f(h)}h${f(-w)}Z`;
export function rr(x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  return `M${f(x + r)} ${f(y)}H${f(x + w - r)}Q${f(x + w)} ${f(y)} ${f(x + w)} ${f(y + r)}V${f(y + h - r)}Q${f(x + w)} ${f(y + h)} ${f(x + w - r)} ${f(y + h)}H${f(x + r)}Q${f(x)} ${f(y + h)} ${f(x)} ${f(y + h - r)}V${f(y + r)}Q${f(x)} ${f(y)} ${f(x + r)} ${f(y)}Z`;
}
export const ell = (cx, cy, rx, ry = rx) => `M${f(cx - rx)} ${f(cy)}A${f(rx)} ${f(ry)} 0 1 0 ${f(cx + rx)} ${f(cy)}A${f(rx)} ${f(ry)} 0 1 0 ${f(cx - rx)} ${f(cy)}Z`;
export const poly = (pts, close = true) => pts.map((p, i) => `${i ? 'L' : 'M'}${f(p[0])} ${f(p[1])}`).join('') + (close ? 'Z' : '');
/** A smooth closed (or open) curve through points (Catmull-Rom → Bézier). */
export function smooth(pts, close = true, k = 0.5) {
  const n = pts.length; if (n < 3) return poly(pts, close);
  const P = (i) => (close ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  const last = close ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const p0 = P(i - 1); const p1 = P(i); const p2 = P(i + 1); const p3 = P(i + 2);
    const c1 = [p1[0] + (p2[0] - p0[0]) * k / 3, p1[1] + (p2[1] - p0[1]) * k / 3];
    const c2 = [p2[0] - (p3[0] - p1[0]) * k / 3, p2[1] - (p3[1] - p1[1]) * k / 3];
    d += `C${f(c1[0])} ${f(c1[1])} ${f(c2[0])} ${f(c2[1])} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d + (close ? 'Z' : '');
}
/** A wobbly blob around a centre: clouds, bushes, tree crowns. */
export function blob(cx, cy, rx, ry, bumps = 7, depth = 0.18, seed = 1, rot = 0) {
  const r = rng(seed); const pts = [];
  for (let i = 0; i < bumps; i++) {
    const a0 = rot + (i / bumps) * Math.PI * 2; const a1 = rot + ((i + 0.5) / bumps) * Math.PI * 2;
    const k = 1 - depth * (0.6 + r() * 0.8);
    pts.push([cx + Math.cos(a0) * rx * k, cy + Math.sin(a0) * ry * k]);
    pts.push([cx + Math.cos(a1) * rx * (1 + depth * 0.25), cy + Math.sin(a1) * ry * (1 + depth * 0.25)]);
  }
  return smooth(pts, true, 0.9);
}
/** Outline of a limb through points with a radius at each point (no seams at joints). */
export function limb(pts, radii, { capStart = 'round', capEnd = 'round' } = {}) {
  const n = pts.length; const L = []; const R = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)]; const b = pts[Math.min(n - 1, i + 1)];
    let dx = b[0] - a[0]; let dy = b[1] - a[1]; const len = Math.hypot(dx, dy) || 1; dx /= len; dy /= len;
    let nx = -dy; let ny = dx; let scale = 1;
    if (i > 0 && i < n - 1) {
      const d1 = norm(sub(pts[i], pts[i - 1])); const d2 = norm(sub(pts[i + 1], pts[i]));
      const cos = Math.max(0.35, (1 + d1[0] * d2[0] + d1[1] * d2[1]) / 2); scale = 1 / Math.sqrt(cos);
      nx = -(d1[1] + d2[1]) / 2; ny = (d1[0] + d2[0]) / 2; const l2 = Math.hypot(nx, ny) || 1; nx /= l2; ny /= l2;
    }
    const r = radii[i] * Math.min(scale, 1.6);
    L.push([pts[i][0] + nx * r, pts[i][1] + ny * r]); R.push([pts[i][0] - nx * r, pts[i][1] - ny * r]);
  }
  const rE = radii[n - 1]; const rS = radii[0];
  let d = `M${f(L[0][0])} ${f(L[0][1])}`;
  d += smoothThrough(L);
  d += capEnd === 'round' ? `A${f(rE)} ${f(rE)} 0 0 1 ${f(R[n - 1][0])} ${f(R[n - 1][1])}` : `L${f(R[n - 1][0])} ${f(R[n - 1][1])}`;
  d += smoothThrough([...R].reverse());
  d += capStart === 'round' ? `A${f(rS)} ${f(rS)} 0 0 1 ${f(L[0][0])} ${f(L[0][1])}` : `L${f(L[0][0])} ${f(L[0][1])}`;
  return d + 'Z';
}
function smoothThrough(pts) {
  if (pts.length === 2) return `L${f(pts[1][0])} ${f(pts[1][1])}`;
  let d = '';
  for (let i = 1; i < pts.length; i++) {
    const p0 = pts[Math.max(0, i - 2)]; const p1 = pts[i - 1]; const p2 = pts[i]; const p3 = pts[Math.min(pts.length - 1, i + 1)];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${f(c1[0])} ${f(c1[1])} ${f(c2[0])} ${f(c2[1])} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d;
}
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
const norm = (v) => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };
export function rng(seed) { let s = (seed * 2654435761) >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
export function hash(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

// ── crayon textures ───────────────────────────────────────────
const patCache = new Map();
/** A tile of waxy crayon in a colour. `kind`: crayon, marker, glitter, gold, silver, rainbow, neon. */
function tile(colour, kind) {
  const key = `${colour}|${kind}`;
  if (patCache.has(key)) return patCache.get(key);
  const S = 128; const c = document.createElement('canvas'); c.width = S; c.height = S; const x = c.getContext('2d');
  const r = rng(hash(key));
  if (kind === 'rainbow') {
    const g = x.createLinearGradient(0, 0, S, S);
    ['#ff4d4d', '#ff9f1a', '#ffe14d', '#4cd964', '#3fa9f5', '#9b59ff', '#ff4d4d'].forEach((col, i, a) => g.addColorStop(i / (a.length - 1), col));
    x.fillStyle = g; x.fillRect(0, 0, S, S);
  } else if (kind === 'gold' || kind === 'silver') {
    const g = x.createLinearGradient(0, 0, S, S * 0.6);
    const st = kind === 'gold' ? ['#a87a14', '#f6d66b', '#c79a2a', '#fff1b0', '#b5861d'] : ['#8d949c', '#eef2f5', '#a7aeb6', '#ffffff', '#9aa1a9'];
    st.forEach((col, i, a) => g.addColorStop(i / (a.length - 1), col)); x.fillStyle = g; x.fillRect(0, 0, S, S);
  } else { x.fillStyle = colour; x.fillRect(0, 0, S, S); }
  if (kind !== 'marker') {
    // wax grain: tiny paper-white specks and slightly darker flecks
    const img = x.getImageData(0, 0, S, S); const d = img.data;
    for (let i = 0; i < d.length; i += 4) {
      const v = r();
      if (v < 0.11) d[i + 3] = 70 + r() * 90; // paper showing through
      else if (v < 0.2) { d[i] *= 0.9; d[i + 1] *= 0.9; d[i + 2] *= 0.9; }
    }
    // fine diagonal streaks like a crayon dragged across paper
    for (let k = 0; k < 900; k++) {
      const px = Math.floor(r() * S); const py = Math.floor(r() * S); const len = 2 + Math.floor(r() * 5);
      for (let j = 0; j < len; j++) { const ix = ((px + j) % S + ((py + j) % S) * S) * 4; d[ix + 3] = Math.min(d[ix + 3], 150 + r() * 60); }
    }
    x.putImageData(img, 0, 0);
  }
  if (kind === 'glitter') {
    for (let k = 0; k < 70; k++) { x.fillStyle = r() < 0.5 ? '#ffffff' : 'rgba(255,255,255,.6)'; const s = 1 + r() * 2.2; x.fillRect(r() * S, r() * S, s, s); }
  }
  patCache.set(key, c);
  return c;
}
const ctxPats = new WeakMap();
/** A crayon pattern whose grain stays the same size on screen whatever the zoom. */
export function crayonPattern(ctx, colour, kind = 'crayon') {
  let m = ctxPats.get(ctx); if (!m) { m = new Map(); ctxPats.set(ctx, m); }
  const key = `${colour}|${kind}`;
  let p = m.get(key); if (!p) { p = ctx.createPattern(tile(colour, kind), 'repeat'); m.set(key, p); }
  const t = ctx.getTransform(); const sc = Math.hypot(t.a, t.b) || 1;
  if (p.setTransform) p.setTransform(new DOMMatrix().scale(1 / sc));
  return p;
}
export const SPECIAL = { glitter: 'glitter', gold: 'gold', silver: 'silver', rainbow: 'rainbow', neon: 'neon' };
/** Colour value → texture kind. Special crayons are stored as 'glitter:#hex' etc. */
export function parseColour(c) { const i = c.indexOf(':'); return i > 0 ? { kind: c.slice(0, i), colour: c.slice(i + 1) } : { kind: 'crayon', colour: c }; }

/** Draw a list of crayon/marker strokes (in the current space). */
export function drawStrokes(ctx, strokes) {
  for (const s of strokes) drawStroke(ctx, s);
}
export function drawStroke(ctx, s) {
  const pts = s.pts; if (!pts || pts.length < 2) return;
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const path = strokePath(pts);
  if (s.c === 'eraser') { ctx.strokeStyle = PAPER; ctx.lineWidth = s.w; ctx.stroke(path); ctx.restore(); return; }
  const { kind, colour } = parseColour(s.c);
  if (s.tool === 'marker') {
    ctx.strokeStyle = colour; ctx.globalAlpha = 0.92; ctx.lineWidth = s.w; ctx.stroke(path);
  } else {
    const k = kind === 'crayon' ? 'crayon' : kind;
    if (kind === 'neon') { ctx.shadowColor = colour; ctx.shadowBlur = s.w * 0.6; }
    ctx.strokeStyle = crayonPattern(ctx, colour, k === 'neon' ? 'crayon' : k);
    ctx.globalAlpha = 0.88; ctx.lineWidth = s.w; ctx.stroke(path);
    ctx.shadowBlur = 0;
  }
  ctx.restore();
}
/** Smooth path through stroke points (flat array x,y,x,y...). */
export function strokePath(pts) {
  const p = new Path2D(); p.moveTo(pts[0], pts[1]);
  if (pts.length === 2) { p.lineTo(pts[0] + 0.1, pts[1]); return p; }
  for (let i = 2; i < pts.length - 2; i += 2) {
    const mx = (pts[i] + pts[i + 2]) / 2; const my = (pts[i + 1] + pts[i + 3]) / 2;
    p.quadraticCurveTo(pts[i], pts[i + 1], mx, my);
  }
  p.lineTo(pts[pts.length - 2], pts[pts.length - 1]);
  return p;
}
/** Fill a path with finished crayon colour (what tidy-up leaves behind). */
export function fillColour(ctx, path, c) {
  const { kind, colour } = parseColour(c);
  ctx.save();
  if (kind === 'neon') { ctx.shadowColor = colour; ctx.shadowBlur = 8; }
  ctx.globalAlpha = 0.35; ctx.fillStyle = kind === 'crayon' || kind === 'neon' || kind === 'glitter' ? colour : crayonPattern(ctx, colour, kind); ctx.fill(path);
  ctx.shadowBlur = 0;
  ctx.globalAlpha = 0.9; ctx.fillStyle = crayonPattern(ctx, colour, kind === 'neon' ? 'crayon' : kind); ctx.fill(path);
  ctx.restore();
}

/**
 * Draw an Art. o.fills: {group: colour}; o.strokes: [{group, c, w, pts, tool}]
 * o.ink: outline width in the art's units (so lines look the same at any size).
 * o.paper: false for no white fill (thumbnails on coloured backgrounds).
 */
export function drawArt(ctx, art, o = {}) {
  const ink = o.ink || 3; const fills = o.fills || {}; const strokes = o.strokes || [];
  const byGroup = {};
  for (const s of strokes) (byGroup[s.group] = byGroup[s.group] || []).push(s);
  ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  for (const p of art.pieces) {
    if (!p.noFill) {
      if (o.paper !== false) { ctx.fillStyle = o.paperColour || PAPER; ctx.fill(p.path); }
      const c = fills[p.group]; if (c) fillColour(ctx, p.path, c);
      const ss = byGroup[p.group]; if (ss) { ctx.save(); ctx.clip(p.path); drawStrokes(ctx, ss); ctx.restore(); }
      if (o.highlight && o.highlight === p.group) { ctx.save(); ctx.fillStyle = 'rgba(255,200,40,.28)'; ctx.fill(p.path); ctx.restore(); }
    }
    ctx.strokeStyle = o.inkColour || INK;
    if (!p.noLine) { ctx.lineWidth = ink * p.weight; ctx.stroke(p.path); }
    for (const dl of p.details) {
      if (dl.fill) { ctx.fillStyle = o.inkColour || INK; ctx.fill(dl.path); } else { ctx.lineWidth = ink * dl.w; ctx.stroke(dl.path); }
    }
  }
  for (const dl of art.top) {
    if (dl.fill) { ctx.fillStyle = o.inkColour || INK; ctx.fill(dl.path); } else { ctx.strokeStyle = o.inkColour || INK; ctx.lineWidth = ink * dl.w; ctx.stroke(dl.path); }
  }
  ctx.restore();
}

// one scratch context for hit tests
let hitCtx = null;
export function hctx() { if (!hitCtx) hitCtx = document.createElement('canvas').getContext('2d'); return hitCtx; }
/** Which colour group of an Art is at (x, y) in its own units (front-most wins), or null. */
export function groupAt(art, x, y, tol = 0) {
  const c = hctx();
  for (let i = art.pieces.length - 1; i >= 0; i--) {
    const p = art.pieces[i];
    if (p.noFill) continue;
    if (c.isPointInPath(p.path, x, y)) return p.group;
  }
  if (tol > 0) {
    // started on a line: take the part most of the points around the finger fall in
    const votes = {};
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2;
      for (const rr2 of [tol * 0.6, tol]) {
        const g = groupAt(art, x + Math.cos(a) * rr2, y + Math.sin(a) * rr2, 0);
        if (g) votes[g] = (votes[g] || 0) + 1;
      }
    }
    let best = null; let bv = 0; for (const [g, v] of Object.entries(votes)) if (v > bv) { best = g; bv = v; }
    return best;
  }
  return null;
}
/** True if (x, y) is inside any piece of the Art (its silhouette). */
export function insideArt(art, x, y) { const c = hctx(); return art.pieces.some((p) => !p.noFill && c.isPointInPath(p.path, x, y)); }

/** A small picture of an Art for buttons (data URL, cached). */
const thumbCache = new Map();
export function thumbURL(key, art, size = 96, o = {}) {
  const k = `${key}|${size}|${o.fills ? JSON.stringify(o.fills) : ''}|${o.crop ? 'c' : ''}`;
  if (thumbCache.has(k)) return thumbCache.get(k);
  const c = document.createElement('canvas'); const dpr = Math.min(2, window.devicePixelRatio || 1);
  c.width = Math.round(size * dpr); c.height = Math.round(size * dpr);
  const x = c.getContext('2d'); x.scale(dpr, dpr);
  const cr = o.crop || { x: 0, y: 0, w: art.w, h: art.h };
  const pad = size * 0.06; const s = Math.min((size - pad * 2) / cr.w, (size - pad * 2) / cr.h);
  x.translate((size - cr.w * s) / 2 - cr.x * s, (size - cr.h * s) / 2 - cr.y * s); x.scale(s, s);
  drawArt(x, art, { ink: Math.max(1.6, 1.5 / s) * (o.inkScale || 1), fills: o.fills });
  const url = c.toDataURL('image/png'); thumbCache.set(k, url); return url;
}
