// The smart crayon. A stroke colours the part under the finger where it
// started (hair, shirt, sky), stays inside that part and behind anything in
// front of it, and gets wider on big areas. When about 70% of a part is
// coloured mostly in one colour, the rest is filled in and the edges cleaned.
import { groupAt, hctx } from '../art/lineart.js';
import { artOf, matrixOf, toLocal, isPage, panels, panelAt, regionMask, boxOf, PW, PH } from './page.js';

const PAPER_RGB = [255, 253, 248];
/** What a colouring stroke starting at page point (x, y) should colour. */
export function targetAt(page, book, x, y) {
  const pi = panelAt(page, x, y); if (pi < 0) return null;
  const panel = panels(page)[pi];
  // 1. inside a shape drawn with the pencil
  if (page.ink.some((s) => s.panel === pi || s.panel == null)) {
    const r = regionMask(page, book, x, y, 'pencil');
    if (r && r.area < panel.w * panel.h * 0.8) return { kind: 'region', seed: [x, y], mode: 'pencil', region: r, panel: pi };
  }
  // 2. a thing or a person (front-most), then 3. the backdrop
  const objs = page.objects;
  const order = [...objs.filter(isPage).filter((o) => o.panel === pi).reverse(), ...objs.filter((o) => o.t === 'scene' && o.panel === pi)];
  for (const o of order) {
    const a = artOf(o, page); const [lx, ly] = toLocal(o, page, x, y);
    if (lx < -20 || ly < -20 || lx > a.w + 20 || ly > a.h + 20) continue;
    const tol = o.t === 'scene' ? 6 : 9 / Math.max(0.2, o.s || 1);
    let g = groupAt(a, lx, ly, 0);
    if (!g && isPage(o)) { const inside = a.pieces.some((p) => !p.noFill && hctx().isPointInStroke(p.path, lx, ly)); if (inside) g = groupAt(a, lx, ly, tol); }
    if (g) return { kind: 'group', obj: o, group: g, panel: pi };
  }
  // 4. blank paper between things
  const r = regionMask(page, book, x, y, 'all');
  if (r) return { kind: 'region', seed: [x, y], mode: 'all', region: r, panel: pi };
  return null;
}

/** Draw the visible area of a target (white on transparent) with transform `m` (page → canvas). */
export function paintMask(ctx, t, page, m, { outlines = true } = {}) {
  ctx.save();
  if (t.kind === 'region') { ctx.setTransform(m); ctx.drawImage(t.region.canvas, 0, 0, PW, PH); ctx.restore(); return; }
  const o = t.obj; const a = artOf(o, page); const om = m.multiply(matrixOf(o, page));
  ctx.setTransform(om); ctx.fillStyle = '#fff';
  for (const p of a.pieces) { if (p.noFill) continue; ctx.globalCompositeOperation = p.group === t.group ? 'source-over' : 'destination-out'; ctx.fill(p.path); }
  // things standing in front hide it
  ctx.globalCompositeOperation = 'destination-out';
  const idx = page.objects.indexOf(o);
  for (const q of page.objects) {
    if (!isPage(q) || q.panel !== o.panel || q === o) continue;
    if (o.t !== 'scene' && page.objects.indexOf(q) < idx) continue;
    const qa = artOf(q, page); ctx.setTransform(m.multiply(matrixOf(q, page))); for (const p of qa.pieces) if (!p.noFill) ctx.fill(p.path);
  }
  if (outlines) { ctx.setTransform(om); ctx.strokeStyle = '#000'; ctx.lineWidth = (o.t === 'scene' ? 2.3 : 3.2 / o.s) * 0.9; for (const p of a.pieces) if (!p.noFill && !p.noLine) ctx.stroke(p.path); }
  // only inside its panel
  ctx.globalCompositeOperation = 'destination-in'; ctx.setTransform(m); const P = panels(page)[o.panel] || panels(page)[0]; ctx.fillRect(P.x, P.y, P.w, P.h);
  ctx.restore();
}

/** A small picture of the target for measuring (area, coverage). */
function smallMask(t, page) {
  const b = t.kind === 'region' ? t.region.box : clipBox(boxOf(t.obj, page), panels(page)[t.obj.panel] || panels(page)[0]);
  const bw = Math.max(1, b.x1 - b.x0); const bh = Math.max(1, b.y1 - b.y0); const k = Math.min(1, 150 / Math.max(bw, bh));
  const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(bw * k)); c.height = Math.max(1, Math.ceil(bh * k));
  const m = new DOMMatrix().scale(k, k).translate(-b.x0, -b.y0);
  paintMask(c.getContext('2d'), t, page, m, { outlines: false });
  const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 128) n++;
  return { c, m, k, n, data: d };
}
function clipBox(b, p) { return { x0: Math.max(b.x0, p.x), y0: Math.max(b.y0, p.y), x1: Math.min(b.x1, p.x + p.w), y1: Math.min(b.y1, p.y + p.h) }; }

/** Start colouring: works out the crayon width for this part. */
export function beginColour(t, page) {
  const sm = smallMask(t, page); const area = sm.n / (sm.k * sm.k);
  const width = Math.max(12, Math.min(90, Math.sqrt(area) * 0.2));
  return { t, small: sm, area, width };
}

function hexToRgb(c) { const m = /#?([0-9a-f]{6})/i.exec(c || ''); if (!m) return [0, 0, 0]; const n = parseInt(m[1], 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
const baseColour = (c) => (c === 'eraser' ? '#fffdf8' : c.includes(':') ? c.split(':')[1] : c);
/** The strokes that belong to a target. */
export function strokesOf(t, page) {
  if (t.kind === 'region') return page.paint.filter((s) => !s.fill && s.mode === t.mode && sameRegion(s, t, page));
  return (t.obj.strokes || []).filter((s) => s.group === t.group);
}
function sameRegion(s, t, page) { if (Math.round(s.seed[0]) === Math.round(t.seed[0]) && Math.round(s.seed[1]) === Math.round(t.seed[1])) return true; const r = t.region; const sx = Math.round(s.seed[0] * 0.5); const sy = Math.round(s.seed[1] * 0.5); const d = r.canvas.getContext('2d').getImageData(sx, sy, 1, 1).data; return d[3] > 128; }

/** How much of the target is coloured, and in which colour mostly. */
export function measure(session, page) {
  const { t, small } = session; const ss = strokesOf(t, page);
  if (!ss.length || !small.n) return { cov: 0, share: 0, colour: null };
  const c = document.createElement('canvas'); c.width = small.c.width; c.height = small.c.height; const x = c.getContext('2d');
  const m = t.kind === 'region' ? small.m : small.m.multiply(matrixOf(t.obj, page));
  x.setTransform(m); x.lineCap = 'round'; x.lineJoin = 'round';
  const cols = [...new Set(ss.map((s) => s.c))];
  for (const s of ss) { const p = new Path2D(); p.moveTo(s.pts[0], s.pts[1]); for (let i = 2; i < s.pts.length; i += 2) p.lineTo(s.pts[i], s.pts[i + 1]); if (s.pts.length === 2) p.lineTo(s.pts[0] + 0.1, s.pts[1]); x.strokeStyle = baseColour(s.c); x.lineWidth = s.w * 0.9; x.stroke(p); }
  const d = x.getImageData(0, 0, c.width, c.height).data; const md = small.data;
  const rgb = cols.map((cc) => (cc === 'eraser' ? PAPER_RGB : hexToRgb(baseColour(cc)))); const tally = new Array(cols.length).fill(0); let cov = 0;
  for (let i = 0; i < d.length; i += 4) {
    if (md[i + 3] <= 128 || d[i + 3] <= 40) continue; cov++;
    let bi = 0; let bd = 1e9; for (let k = 0; k < rgb.length; k++) { const dd = (d[i] - rgb[k][0]) ** 2 + (d[i + 1] - rgb[k][1]) ** 2 + (d[i + 2] - rgb[k][2]) ** 2; if (dd < bd) { bd = dd; bi = k; } }
    tally[bi]++;
  }
  let best = 0; for (let k = 1; k < tally.length; k++) if (tally[k] > tally[best]) best = k;
  return { cov: cov / small.n, share: cov ? tally[best] / cov : 0, colour: cols[best] };
}

/** Fill the rest of the part if it is mostly done. Returns the colour used, or null. */
export function tidy(session, page, book, { threshold = 0.68 } = {}) {
  const r = measure(session, page); if (r.cov < threshold || r.share < 0.7 || !r.colour) return null;
  applyFill(session.t, page, book, r.colour);
  return r.colour;
}
export function applyFill(t, page, book, colour) {
  if (t.kind === 'region') {
    const keep = page.paint.filter((s) => !(s.mode === t.mode && sameRegion(s, t, page) && (s.fill || s.c === colour || colour === 'eraser')));
    page.paint = keep; if (colour !== 'eraser') page.paint.unshift({ fill: true, c: colour, seed: t.seed, mode: t.mode });
    return;
  }
  const o = t.obj; const g = t.group;
  o.strokes = (o.strokes || []).filter((s) => !(s.group === g && (s.c === colour || colour === 'eraser')));
  if (o.t === 'person') {
    book.cast = book.cast || {}; const cc = (book.cast[o.who] = book.cast[o.who] || {});
    if (colour === 'eraser') delete cc[g]; else cc[g] = colour;
    if (o.fills) delete o.fills[g];
  } else {
    o.fills = o.fills || {}; if (colour === 'eraser') delete o.fills[g]; else o.fills[g] = colour;
    if (o.t === 'thing') { book.thingColours = book.thingColours || {}; book.thingColours[o.item] = { ...o.fills }; }
  }
}
/** Is anything on this part coloured at all? */
export function hasColour(t, page, book) {
  if (t.kind === 'region') return page.paint.some((s) => s.mode === t.mode && sameRegion(s, t, page));
  const f = t.obj.t === 'person' ? (book.cast && book.cast[t.obj.who]) || {} : t.obj.fills || {};
  return !!f[t.group] || strokesOf(t, page).length > 0;
}
