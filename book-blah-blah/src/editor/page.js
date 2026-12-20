// A page: panels, the things on it, pencil lines, free colouring and bubbles,
// and how all of that is drawn. Everything is in page units (1000 × 1500).
import { drawArt, drawStrokes, drawStroke, PAPER, INK, hctx, rng } from '../art/lineart.js';
import { thingArt, thingById } from '../art/things.js';
import { sceneArt } from '../art/scenes.js';
import { personArt, personBox, personById } from '../art/people.js';
import { uid } from '../db.js';
import { layoutBubble, drawBubble } from './bubbles.js';

export const PW = 1000; export const PH = 1500;
const NARR = { x: 50, y: 46, w: 900, h: 130 };
export const LAYOUTS = {
  one: [{ x: 50, y: 200, w: 900, h: 1250 }],
  two: [{ x: 50, y: 200, w: 900, h: 605 }, { x: 50, y: 845, w: 900, h: 605 }],
  three: [{ x: 50, y: 200, w: 900, h: 605 }, { x: 50, y: 845, w: 435, h: 605 }, { x: 515, y: 845, w: 435, h: 605 }],
  free: [{ x: 30, y: 30, w: 940, h: 1440, free: true }],
  cover: [{ x: 50, y: 330, w: 900, h: 1000 }],
  end: [{ x: 50, y: 330, w: 900, h: 1000 }],
};
export function panels(page) { return LAYOUTS[page.layout] || LAYOUTS.one; }
export const hasNarration = (page) => ['one', 'two', 'three'].includes(page.layout);
export function panelAt(page, x, y) { const ps = panels(page); const i = ps.findIndex((p) => x >= p.x && x <= p.x + p.w && y >= p.y && y <= p.y + p.h); return i; }

export function newPage(bookId, layout) {
  return { id: uid('p'), bookId, layout, objects: [], ink: [], paint: [], narration: { text: '', rec: null }, plan: null, done: false, stars: 0, ver: 0 };
}

// ── objects ───────────────────────────────────────────────────
const personCache = new Map();
function personArtCached(o) {
  const k = `${o.who}|${o.pose}|${o.face}|${o.outfit || ''}`;
  let a = personCache.get(k); if (!a) { a = personArt({ id: o.who, pose: o.pose, face: o.face, outfit: o.outfit }); personCache.set(k, a); if (personCache.size > 160) personCache.delete(personCache.keys().next().value); }
  return a;
}
/** The Art for an object (null for bubbles and stickers). */
export function artOf(o, page) {
  if (o.t === 'scene') { const p = panels(page)[o.panel] || panels(page)[0]; return sceneArt(o.scene, p.w, p.h); }
  if (o.t === 'thing') return thingArt(o.item);
  if (o.t === 'person') return personArtCached(o);
  return null;
}
/** Page → object space matrix. Things and people stand on their anchor (bottom middle). */
export function matrixOf(o, page) {
  if (o.t === 'scene') { const p = panels(page)[o.panel] || panels(page)[0]; return new DOMMatrix().translate(p.x, p.y); }
  const a = artOf(o, page); const m = new DOMMatrix().translate(o.x, o.y);
  if (o.rot) m.rotateSelf(o.rot);
  m.scaleSelf(o.s * (o.flip ? -1 : 1), o.s); m.translateSelf(-a.w / 2, -a.h);
  return m;
}
export function toLocal(o, page, x, y) { const p = matrixOf(o, page).inverse().transformPoint(new DOMPoint(x, y)); return [p.x, p.y]; }
export function fillsOf(o, book) {
  if (o.t === 'person') return { ...(book.cast && book.cast[o.who] || {}), ...(o.fills || {}) };
  return o.fills || {};
}
/** Where a person's mouth is on the page (for bubble tails). */
export function mouthOf(o, page) {
  if (!o) return null;
  if (o.t !== 'person') { const a = artOf(o, page); if (!a) return [o.x, o.y]; const p = matrixOf(o, page).transformPoint(new DOMPoint(a.w / 2, a.h * 0.25)); return [p.x, p.y]; }
  const art = artOf(o, page); if (art && art.mouth) { const p = matrixOf(o, page).transformPoint(new DOMPoint(art.mouth[0], art.mouth[1])); return [p.x, p.y]; }
  const P = personById(o.who); const b = personBox(P.body);
  const local = P.body === 'dog' ? [b.w * 0.86, b.h * (o.pose === 'sit' ? 0.32 : 0.42)] : [b.w / 2, b.h * (P.body === 'kid' ? 0.26 : P.body === 'baby' ? 0.3 : 0.18)];
  const p = matrixOf(o, page).transformPoint(new DOMPoint(local[0], local[1])); return [p.x, p.y];
}
/** Top of a thing's box on the page (for placing bubbles above heads). */
export function topOf(o, page) { const a = artOf(o, page); if (!a) return o.y; const m = matrixOf(o, page); return Math.min(...[[0, 0], [a.w, 0], [0, a.h], [a.w, a.h]].map(([x, y]) => m.transformPoint(new DOMPoint(x, y)).y)); }
/** The object's box on the page: {x0,y0,x1,y1}. */
export function boxOf(o, page) {
  if (o.t === 'bubble') { const L = layoutBubble(o); return { x0: o.x - L.w / 2, y0: o.y - L.h / 2, x1: o.x + L.w / 2, y1: o.y + L.h / 2 }; }
  if (o.t === 'sticker') { const r = 50 * o.s; return { x0: o.x - r, y0: o.y - r, x1: o.x + r, y1: o.y + r }; }
  const a = artOf(o, page); const m = matrixOf(o, page);
  const pts = [[0, 0], [a.w, 0], [0, a.h], [a.w, a.h]].map(([x, y]) => m.transformPoint(new DOMPoint(x, y)));
  return { x0: Math.min(...pts.map((p) => p.x)), y0: Math.min(...pts.map((p) => p.y)), x1: Math.max(...pts.map((p) => p.x)), y1: Math.max(...pts.map((p) => p.y)) };
}
/** The front-most object under a point (people and things; scenes last). */
export function objectAt(page, x, y, { scenes = true, bubbles = true } = {}) {
  const c = hctx(); const objs = page.objects;
  for (let i = objs.length - 1; i >= 0; i--) {
    const o = objs[i]; if (o.t === 'scene') continue;
    if (o.t === 'bubble' || o.t === 'sticker') { if (!bubbles && o.t === 'bubble') continue; const b = boxOf(o, page); if (x >= b.x0 && x <= b.x1 && y >= b.y0 && y <= b.y1) return o; continue; }
    const a = artOf(o, page); const [lx, ly] = toLocal(o, page, x, y);
    if (lx < -10 || ly < -10 || lx > a.w + 10 || ly > a.h + 10) continue;
    if (a.pieces.some((p) => !p.noFill && c.isPointInPath(p.path, lx, ly))) return o;
  }
  if (scenes) { const pi = panelAt(page, x, y); return objs.find((o) => o.t === 'scene' && o.panel === pi) || null; }
  return null;
}
export const isPage = (o) => o && (o.t === 'thing' || o.t === 'person');
export function makeThing(item, x, y, s, panel, book) {
  const o = { id: uid('o'), t: 'thing', item, x, y, s, rot: 0, flip: false, panel, fills: {}, strokes: [] };
  const remembered = book && book.thingColours && book.thingColours[item]; if (remembered) o.fills = { ...remembered };
  return o;
}
export function makePerson(who, x, y, s, panel, o2 = {}) { return { id: uid('o'), t: 'person', who, pose: o2.pose || 'stand', face: o2.face || 'happy', outfit: o2.outfit || 'none', x, y, s, rot: 0, flip: !!o2.flip, panel, fills: {}, strokes: [] }; }
export function makeScene(scene, panel) { return { id: uid('o'), t: 'scene', scene, panel, fills: {}, strokes: [] }; }
/** A sensible size for things in a panel (a child is about 40% of the panel height). */
export function sizeFor(page, panel, kind = 'person') {
  const p = panels(page)[panel] || panels(page)[0];
  if (kind === 'person') return Math.max(0.5, Math.min(2.2, (p.h * (page.layout === 'free' ? 0.4 : 0.52)) / 380));
  return Math.max(0.42, Math.min(1.5, p.h / (page.layout === 'free' ? 1150 : 900)));
}

// ── paper ─────────────────────────────────────────────────────
let grain = null;
function paperGrain(ctx) {
  if (!grain) { const c = document.createElement('canvas'); c.width = c.height = 160; const x = c.getContext('2d'); const r = rng(9); const img = x.createImageData(160, 160); for (let i = 0; i < img.data.length; i += 4) { const v = 236 + r() * 19; img.data[i] = v; img.data[i + 1] = v - 3; img.data[i + 2] = v - 10; img.data[i + 3] = 26; } x.putImageData(img, 0, 0); grain = c; }
  return ctx.createPattern(grain, 'repeat');
}
export const PAPERS = {
  plain: { name: 'Plain paper' },
  diary: { name: 'Diary lines' },
  squared: { name: 'Squared paper', locked: 'squared' },
  map: { name: 'Old map', locked: 'map' },
};
function drawPaper(ctx, book, page) {
  const style = book.paper || 'plain';
  ctx.fillStyle = style === 'map' ? '#f3e2bd' : PAPER; ctx.fillRect(0, 0, PW, PH);
  ctx.fillStyle = paperGrain(ctx); ctx.fillRect(0, 0, PW, PH);
  if (style === 'diary') { ctx.strokeStyle = 'rgba(70,120,200,.35)'; ctx.lineWidth = 2; for (let y = 60; y < PH; y += 46) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(PW, y); ctx.stroke(); } ctx.strokeStyle = 'rgba(220,70,70,.45)'; ctx.beginPath(); ctx.moveTo(40, 0); ctx.lineTo(40, PH); ctx.stroke(); }
  if (style === 'squared') { ctx.strokeStyle = 'rgba(70,120,200,.22)'; ctx.lineWidth = 1.5; for (let v = 0; v < PW; v += 40) { ctx.beginPath(); ctx.moveTo(v, 0); ctx.lineTo(v, PH); ctx.stroke(); } for (let v = 0; v < PH; v += 40) { ctx.beginPath(); ctx.moveTo(0, v); ctx.lineTo(PW, v); ctx.stroke(); } }
  if (style === 'map') { const g = ctx.createRadialGradient(PW / 2, PH / 2, PH * 0.3, PW / 2, PH / 2, PH * 0.75); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(120,70,20,.28)'); ctx.fillStyle = g; ctx.fillRect(0, 0, PW, PH); }
}

// ── free colouring regions (flood fill on the page's lines) ───
const R = 0.5; const RW = PW * R; const RH = PH * R;
const maskCache = new Map();
let paintC = null; const paintScratch = () => { if (!paintC) { paintC = document.createElement('canvas'); paintC.width = RW * 2; paintC.height = RH * 2; } return paintC; };
/** Lines that bound a free-colouring region. mode 'pencil': pencil lines only; 'all': also every thing on the page. */
function wallsRaster(page, book, mode) {
  const c = document.createElement('canvas'); c.width = RW; c.height = RH; const x = c.getContext('2d');
  x.scale(R, R); x.fillStyle = '#000';
  // outside the panels is wall
  x.fillRect(0, 0, PW, PH); x.globalCompositeOperation = 'destination-out'; for (const p of panels(page)) x.fillRect(p.x + 3, p.y + 3, p.w - 6, p.h - 6); x.globalCompositeOperation = 'source-over';
  x.strokeStyle = '#000'; x.lineCap = 'round'; x.lineJoin = 'round';
  for (const s of page.ink) { if (s.erased) continue; x.lineWidth = (s.w || 4) + 9; const path = new Path2D(); path.moveTo(s.pts[0], s.pts[1]); for (let i = 2; i < s.pts.length; i += 2) path.lineTo(s.pts[i], s.pts[i + 1]); x.stroke(path); }
  if (mode === 'all') for (const o of page.objects) { if (!isPage(o)) continue; const a = artOf(o, page); x.save(); x.setTransform(new DOMMatrix().scale(R, R).multiply(matrixOf(o, page))); for (const p of a.pieces) if (!p.noFill) x.fill(p.path); x.restore(); }
  const data = x.getImageData(0, 0, RW, RH); c.width = 0; return data;
}
export function regionKey(page, mode) { return `${page.id}|${mode}|${page.inkVer || 0}|${mode === 'all' ? page.objVer || 0 : ''}|${page.layout}`; }
/** A mask canvas (RW × RH) of the free region around (x, y), or null if (x, y) is on a line. */
export function regionMask(page, book, x, y, mode) {
  const key = `${regionKey(page, mode)}|${Math.round(x)}|${Math.round(y)}`;
  if (maskCache.has(key)) return maskCache.get(key);
  const W = wallsRaster(page, book, mode); const d = W.data;
  const sx = Math.round(x * R); const sy = Math.round(y * R);
  if (sx < 0 || sy < 0 || sx >= RW || sy >= RH || d[(sy * RW + sx) * 4 + 3] > 40) { maskCache.set(key, null); return null; }
  const seen = new Uint8Array(RW * RH); const stack = [sx, sy]; let area = 0; let minx = sx; let maxx = sx; let miny = sy; let maxy = sy;
  while (stack.length) {
    const py = stack.pop(); let px = stack.pop(); let i = py * RW + px;
    while (px >= 0 && !seen[i] && d[i * 4 + 3] <= 40) { px--; i--; }
    px++; i++; let up = false; let dn = false;
    while (px < RW && !seen[i] && d[i * 4 + 3] <= 40) {
      seen[i] = 1; area++; if (px < minx) minx = px; if (px > maxx) maxx = px; if (py < miny) miny = py; if (py > maxy) maxy = py;
      if (py > 0) { const j = i - RW; if (!seen[j] && d[j * 4 + 3] <= 40) { if (!up) { stack.push(px, py - 1); up = true; } } else up = false; }
      if (py < RH - 1) { const j = i + RW; if (!seen[j] && d[j * 4 + 3] <= 40) { if (!dn) { stack.push(px, py + 1); dn = true; } } else dn = false; }
      px++; i++;
    }
  }
  const c = document.createElement('canvas'); c.width = RW; c.height = RH; const xx = c.getContext('2d'); const img = xx.createImageData(RW, RH);
  for (let k = 0; k < seen.length; k++) if (seen[k]) { img.data[k * 4] = 255; img.data[k * 4 + 1] = 255; img.data[k * 4 + 2] = 255; img.data[k * 4 + 3] = 255; }
  xx.putImageData(img, 0, 0);
  // grow a little, so colour reaches under the lines (no white halo)
  const g = document.createElement('canvas'); g.width = RW; g.height = RH; const gx = g.getContext('2d');
  for (const [dx, dy] of [[0, 0], [3, 0], [-3, 0], [0, 3], [0, -3], [2, 2], [-2, 2], [2, -2], [-2, -2]]) gx.drawImage(c, dx, dy);
  c.width = 0;
  const res = { canvas: g, area: area / (R * R), box: { x0: minx / R, y0: miny / R, x1: (maxx + 1) / R, y1: (maxy + 1) / R } };
  maskCache.set(key, res); if (maskCache.size > 18) { const k0 = maskCache.keys().next().value; const old = maskCache.get(k0); if (old && old.canvas) old.canvas.width = 0; maskCache.delete(k0); }
  return res;
}

// ── drawing a page ────────────────────────────────────────────
function inkWidth(o) { return o.t === 'scene' ? 2.3 : 3.2 / Math.max(0.05, o.s || 1); }
export function drawObject(ctx, o, page, book, opts = {}) {
  const a = artOf(o, page); if (!a) return;
  ctx.save(); ctx.transform(...['a', 'b', 'c', 'd', 'e', 'f'].map((k) => matrixOf(o, page)[k]));
  drawArt(ctx, a, { ink: inkWidth(o), fills: fillsOf(o, book), strokes: o.strokes, highlight: opts.highlight && opts.highlight.id === o.id ? opts.highlight.group : null });
  ctx.restore();
}
/** Free colouring strokes, each clipped to its region. */
function drawPaint(ctx, page, book) {
  if (!page.paint.length) return;
  const groups = new Map();
  for (const s of page.paint) { const k = `${s.mode}|${Math.round(s.seed[0])}|${Math.round(s.seed[1])}`; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(s); }
  for (const list of groups.values()) {
    const s0 = list[0]; const m = regionMask(page, book, s0.seed[0], s0.seed[1], s0.mode); if (!m) continue;
    const c = paintScratch(); const x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, c.width, c.height); x.scale(R * 2, R * 2);
    for (const s of list) { if (s.fill) { const bp = new Path2D(); bp.rect(m.box.x0 - 4, m.box.y0 - 4, m.box.x1 - m.box.x0 + 8, m.box.y1 - m.box.y0 + 8); LA.fillColour(x, bp, s.c); } else drawStroke(x, s); }
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'destination-in'; x.imageSmoothingEnabled = true; x.drawImage(m.canvas, 0, 0, c.width, c.height);
    ctx.drawImage(c, 0, 0, PW, PH);
  }
}
import * as LA from '../art/lineart.js';
import { tr } from '../i18n/index.js';
export function drawInk(ctx, page) {
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const s of page.ink) {
    const path = new Path2D(); path.moveTo(s.pts[0], s.pts[1]);
    if (s.ruler) path.lineTo(s.pts[2], s.pts[3]); else for (let i = 2; i < s.pts.length - 2; i += 2) path.quadraticCurveTo(s.pts[i], s.pts[i + 1], (s.pts[i] + s.pts[i + 2]) / 2, (s.pts[i + 1] + s.pts[i + 3]) / 2);
    if (!s.ruler && s.pts.length > 2) path.lineTo(s.pts[s.pts.length - 2], s.pts[s.pts.length - 1]);
    ctx.strokeStyle = s.c || '#2b2a2e'; ctx.globalAlpha = 0.92; ctx.lineWidth = s.w || 4; ctx.stroke(path);
  }
  ctx.restore();
}
function drawSticker(ctx, o) {
  ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(((o.rot || 0) * Math.PI) / 180); ctx.scale(o.s, o.s);
  ctx.font = '84px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(0,0,0,.25)'; ctx.shadowBlur = 6; ctx.shadowOffsetY = 3;
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, 0, 52, 0, Math.PI * 2); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.12)'; ctx.stroke();
  ctx.fillText(o.emoji, 0, 6); ctx.restore();
}
function drawTitle(ctx, page, book) {
  const t = page.title || { text: book.title || 'My book', colour: '#ffc94a' };
  const text = (t.text || '').toUpperCase(); let size = 130; ctx.font = `${size}px Bangers, Impact, sans-serif`;
  while (ctx.measureText(text).width > 860 && size > 46) { size -= 4; ctx.font = `${size}px Bangers, Impact, sans-serif`; }
  const lines = []; if (ctx.measureText(text).width > 860) { const words = text.split(' '); const half = Math.ceil(words.length / 2); lines.push(words.slice(0, half).join(' '), words.slice(half).join(' ')); } else lines.push(text);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  lines.forEach((ln, i) => {
    const y = lines.length === 1 ? 190 : 140 + i * (size * 0.95);
    ctx.lineWidth = size * 0.16; ctx.strokeStyle = INK; ctx.strokeText(ln, PW / 2, y);
    if (t.colour === 'gold') { const g = ctx.createLinearGradient(0, y - size / 2, 0, y + size / 2); g.addColorStop(0, '#fff1b0'); g.addColorStop(0.45, '#e7b93a'); g.addColorStop(0.55, '#b5861d'); g.addColorStop(1, '#f6d66b'); ctx.fillStyle = g; } else ctx.fillStyle = t.colour || PAPER;
    ctx.fillText(ln, PW / 2, y);
  });
  ctx.font = '46px "Patrick Hand", "Comic Neue", sans-serif'; ctx.fillStyle = INK; ctx.fillText(tr(`by ${book.authorName || 'me'}`), PW / 2, 1400);
}
function drawNarration(ctx, page, book) {
  const text = page.narration && page.narration.text; const diary = book.paper === 'diary';
  if (!text) return;
  ctx.save(); const r = NARR;
  if (!diary) { ctx.fillStyle = '#fff6c9'; ctx.strokeStyle = INK; ctx.lineWidth = 3.5; ctx.fillRect(r.x, r.y, r.w, r.h); ctx.strokeRect(r.x, r.y, r.w, r.h); }
  let size = 46; const font = (s) => (diary ? `${s + 6}px "Patrick Hand", sans-serif` : `700 ${s}px "Comic Neue", "Comic Sans MS", sans-serif`);
  ctx.font = font(size); let lines = wrap(ctx, text, r.w - 50);
  while (lines.length > 2 && size > 26) { size -= 3; ctx.font = font(size); lines = wrap(ctx, text, r.w - 50); }
  ctx.fillStyle = INK; ctx.textAlign = diary ? 'left' : 'center'; ctx.textBaseline = 'middle';
  lines.slice(0, 3).forEach((ln, i) => ctx.fillText(ln, diary ? r.x + 30 : r.x + r.w / 2, r.y + r.h / 2 + (i - (Math.min(3, lines.length) - 1) / 2) * size * 1.12));
  ctx.restore();
}
export function wrap(ctx, text, maxW) {
  const words = String(text).split(/\s+/); const lines = []; let line = '';
  for (const w of words) { const t = line ? `${line} ${w}` : w; if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; }
  if (line) lines.push(line); return lines;
}

/**
 * Draw a whole page in page units.
 * opts: { edit: pencil-grey panel borders while working, highlight, hideIds, noBubbles }
 */
export function drawPage(ctx, page, book, opts = {}) {
  drawPaper(ctx, book, page);
  if (page.layout === 'cover') drawTitle(ctx, page, book);
  if (hasNarration(page)) drawNarration(ctx, page, book);
  const ps = panels(page);
  ps.forEach((p, pi) => {
    ctx.save(); ctx.beginPath(); ctx.rect(p.x, p.y, p.w, p.h); ctx.clip();
    if (!p.free) { ctx.fillStyle = PAPER; ctx.fillRect(p.x, p.y, p.w, p.h); }
    for (const o of page.objects) if (o.panel === pi && o.t === 'scene' && !(opts.hideIds && opts.hideIds.has(o.id))) drawObject(ctx, o, page, book, opts);
    for (const o of page.objects) if (o.panel === pi && isPage(o) && !(opts.hideIds && opts.hideIds.has(o.id))) drawObject(ctx, o, page, book, opts);
    ctx.restore();
  });
  drawPaint(ctx, page, book);
  drawInk(ctx, page);
  if (page.layout === 'end') { ctx.save(); ctx.font = '150px Bangers, Impact, sans-serif'; ctx.textAlign = 'center'; ctx.lineJoin = 'round'; ctx.lineWidth = 22; ctx.strokeStyle = INK; ctx.strokeText(tr('THE END'), PW / 2, 220); ctx.fillStyle = '#ffc94a'; ctx.fillText(tr('THE END'), PW / 2, 220); ctx.restore(); }
  // panel borders: pencil grey while working, inked when the page is done
  for (const p of ps) {
    if (p.free) continue;
    ctx.save(); ctx.strokeStyle = opts.edit && !page.done ? 'rgba(60,60,70,.55)' : INK; ctx.lineWidth = opts.edit && !page.done ? 6 : 12; if (opts.edit && !page.done) ctx.setLineDash([2, 0]);
    ctx.strokeRect(p.x, p.y, p.w, p.h); ctx.restore();
  }
  if (!opts.noBubbles) for (const o of page.objects) { if (opts.hideIds && opts.hideIds.has(o.id)) continue; if (o.t === 'bubble') { const sp = page.objects.find((x) => x.id === o.speaker); drawBubble(ctx, o, sp ? mouthOf(sp, page) : null, { glow: opts.glowBubble === o.id }); } else if (o.t === 'sticker') drawSticker(ctx, o); }
  if (page.layout !== 'free' && page.layout !== 'cover' && opts.number) { ctx.save(); ctx.font = '34px "Patrick Hand", sans-serif'; ctx.fillStyle = '#555'; ctx.textAlign = 'center'; ctx.fillText(String(opts.number), PW / 2, PH - 14); ctx.restore(); }
}
/** Render a page to a canvas of width w (for the reader, thumbnails, sharing). */
export function pageImage(page, book, w = 500, opts = {}) {
  const c = document.createElement('canvas'); c.width = Math.round(w); c.height = Math.round((w * PH) / PW); const x = c.getContext('2d');
  x.scale(w / PW, w / PW); drawPage(x, page, book, opts); return c;
}
export { thingById };
