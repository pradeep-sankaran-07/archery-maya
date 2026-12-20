// Backdrops: a bit of a scene that fills a whole panel, drawn to fit any panel
// shape. Each part (sky, ground, sea, wall...) is its own colouring area.
import { Art, rect, rr, ell, poly, smooth, blob, rng } from './lineart.js';

export const SCENES = [];
function S(id, name, tags, draw) { SCENES.push({ id, name, tags, draw }); }
export const sceneById = (id) => SCENES.find((s) => s.id === id);
const cache = new Map();
export function sceneArt(id, w, h) {
  const k = `${id}|${Math.round(w)}|${Math.round(h)}`;
  if (cache.has(k)) return cache.get(k);
  const s = sceneById(id); if (!s) return null;
  const a = new Art(w, h); s.draw(a, w, h); cache.set(k, a);
  if (cache.size > 80) cache.delete(cache.keys().next().value);
  return a;
}

const sky = (a, w, h) => a.piece('sky', rect(0, 0, w, h), { weight: 0.01 });
function hills(a, w, y, amp, seed, group = 'hills', n = 5) {
  const r = rng(seed); const pts = [[0, y + amp]];
  for (let i = 0; i <= n; i++) pts.push([(i / n) * w, y + (i % 2 ? -amp * (0.4 + r() * 0.6) : amp * 0.2 * r())]);
  return smooth([[-20, y + amp * 4], ...pts, [w + 20, y + amp * 4]], true, 0.5);
}
function treeLine(a, w, y, seed, group = 'trees', size = 60) {
  const r = rng(seed); let x = -size * 0.5; const pts = [[-10, y + size]];
  while (x < w + size) { pts.push([x, y - size * (0.5 + r() * 0.6)]); x += size * (0.5 + r() * 0.5); pts.push([x, y - size * (0.2 + r() * 0.3)]); x += size * 0.35; }
  pts.push([w + 10, y + size]);
  return a.piece(group, smooth(pts, true, 0.8));
}
function pines(a, w, y, seed, size = 90) {
  const r = rng(seed); const pts = [[-10, y + 40]]; let x = -20;
  while (x < w + 20) { const s = size * (0.6 + r() * 0.6); pts.push([x, y]); pts.push([x + s * 0.3, y - s]); x += s * 0.6; }
  pts.push([w + 10, y], [w + 10, y + 40]);
  return a.piece('trees', poly(pts));
}

S('park', 'Park', 'park garden outside grass hills green everyday home friends', (a, w, h) => {
  sky(a, w, h); const gy = h * 0.62;
  a.piece('hills', hills(a, w, gy - h * 0.12, h * 0.08, 3));
  treeLine(a, w, gy - h * 0.02, 5, 'trees', h * 0.08);
  a.piece('ground', rect(0, gy, w, h - gy));
  a.piece('path', `M${w * 0.42} ${h}Q${w * 0.5} ${gy + (h - gy) * 0.5} ${w * 0.62} ${gy}L${w * 0.68} ${gy}Q${w * 0.62} ${gy + (h - gy) * 0.5} ${w * 0.66} ${h}Z`);
});
S('forest', 'Forest', 'forest woods trees norway skog outside adventure', (a, w, h) => {
  sky(a, w, h); const gy = h * 0.66;
  pines(a, w, gy - h * 0.05, 7, h * 0.22);
  treeLine(a, w, gy, 9, 'bushes', h * 0.07);
  a.piece('ground', rect(0, gy, w, h - gy)).line(`M${w * 0.1} ${gy + 30}h40M${w * 0.6} ${gy + 60}h50M${w * 0.3} ${h - 40}h40`, 0.4);
  for (const x of [0.12, 0.85]) a.piece('trunks', rect(w * x - 20, h * 0.1, 40, gy - h * 0.1 + 20));
});
S('city', 'City', 'city town street buildings road everyday', (a, w, h) => {
  sky(a, w, h); const gy = h * 0.68; const r = rng(4);
  let x = 0; while (x < w) { const bw = w * (0.12 + r() * 0.1); const bh = h * (0.25 + r() * 0.3); const b = a.piece('buildings', rect(x, gy - bh, bw - 6, bh)); for (let yy = gy - bh + 20; yy < gy - 30; yy += 34) for (let xx = x + 12; xx < x + bw - 26; xx += 26) b.line(rect(xx, yy, 12, 16), 0.4); x += bw; }
  a.piece('pavement', rect(0, gy, w, h * 0.08)).line(Array.from({ length: 12 }, (_, i) => `M${i * w / 12} ${gy}v${h * 0.08}`).join(''), 0.3);
  a.piece('road', rect(0, gy + h * 0.08, w, h - gy - h * 0.08));
  for (let i = 0; i < 6; i++) a.piece('lines', rect(i * w / 6 + 20, gy + h * 0.08 + (h - gy - h * 0.08) / 2 - 5, w / 12, 10));
});
S('street', 'Village street', 'street village houses norway oslo town', (a, w, h) => {
  sky(a, w, h); const gy = h * 0.66; const n = Math.max(3, Math.round(w / 220));
  for (let i = 0; i < n; i++) { const x = (i / n) * w; const bw = w / n; const top = gy - h * (0.26 + (i % 2) * 0.06); const f = a.piece(`house${(i % 3) + 1}`, poly([[x + 6, gy], [x + 6, top], [x + bw / 2, top - h * 0.1], [x + bw - 6, top], [x + bw - 6, gy]])); for (let y = top + 16; y < gy; y += 16) f.line(`M${x + 6} ${y}H${x + bw - 6}`, 0.25); a.piece('windows', rect(x + bw * 0.2, top + 20, bw * 0.22, bw * 0.2)); a.piece('windows', rect(x + bw * 0.58, top + 20, bw * 0.22, bw * 0.2)); a.piece('doors', rect(x + bw * 0.38, gy - h * 0.1, bw * 0.24, h * 0.1)); }
  a.piece('ground', rect(0, gy, w, h - gy)).line(Array.from({ length: 10 }, (_, i) => `M${i * w / 10} ${gy}l${-40} ${h - gy}`).join(''), 0.3);
});
S('beach', 'Beach', 'beach sea sand summer palawan chennai holiday ocean', (a, w, h) => {
  sky(a, w, h); const sy = h * 0.5; const gy = h * 0.66;
  a.piece('sea', rect(0, sy, w, gy - sy + 20)).line(Array.from({ length: 5 }, (_, i) => `M${(i + 0.3) * w / 5} ${sy + 20 + (i % 2) * 24}q20 -10 40 0`).join(''), 0.4);
  a.piece('sand', `M0 ${gy}Q${w * 0.3} ${gy - 20} ${w * 0.6} ${gy}T${w} ${gy - 6}V${h}H0Z`);
});
S('bedroom', 'Bedroom', 'room bedroom home inside house sleep', (a, w, h) => {
  const fy = h * 0.7; a.piece('wall', rect(0, 0, w, fy));
  a.piece('window', rect(w * 0.6, h * 0.12, w * 0.26, h * 0.28)).line(`M${w * 0.73} ${h * 0.12}v${h * 0.28}M${w * 0.6} ${h * 0.26}h${w * 0.26}`, 0.5);
  a.piece('curtains', rect(w * 0.56, h * 0.08, w * 0.06, h * 0.36)); a.piece('curtains', rect(w * 0.84, h * 0.08, w * 0.06, h * 0.36));
  a.piece('picture', rect(w * 0.12, h * 0.16, w * 0.16, h * 0.13)).line(`M${w * 0.13} ${h * 0.27}l${w * 0.05} ${-h * 0.06}l${w * 0.04} ${h * 0.04}l${w * 0.03} ${-h * 0.03}l${w * 0.03} ${h * 0.05}`, 0.4);
  a.piece('skirting', rect(0, fy - 18, w, 18));
  const fl = a.piece('floor', rect(0, fy, w, h - fy)); for (let y = fy + 30; y < h; y += 30) fl.line(`M0 ${y}H${w}`, 0.3);
});
S('kitchen', 'Kitchen', 'kitchen home cook inside house food', (a, w, h) => {
  const fy = h * 0.72; a.piece('wall', rect(0, 0, w, fy));
  const t = a.piece('tiles', rect(0, h * 0.34, w, h * 0.16)); for (let x = 0; x < w; x += 30) t.line(`M${x} ${h * 0.34}v${h * 0.16}`, 0.25); t.line(`M0 ${h * 0.42}H${w}`, 0.25);
  a.piece('cupboards', rect(w * 0.04, h * 0.06, w * 0.4, h * 0.24)).line(`M${w * 0.24} ${h * 0.06}v${h * 0.24}`, 0.4);
  a.piece('counter', rect(0, h * 0.5, w, h * 0.05)); a.piece('cupboards', rect(0, h * 0.55, w, fy - h * 0.55)).line(`M${w * 0.25} ${h * 0.55}V${fy}M${w * 0.5} ${h * 0.55}V${fy}M${w * 0.75} ${h * 0.55}V${fy}`, 0.4);
  a.piece('window', rect(w * 0.56, h * 0.08, w * 0.3, h * 0.22)).line(`M${w * 0.71} ${h * 0.08}v${h * 0.22}`, 0.5);
  a.piece('floor', rect(0, fy, w, h - fy)).line(Array.from({ length: 8 }, (_, i) => `M${i * w / 8} ${fy}V${h}`).join(''), 0.3);
});
S('classroom', 'Classroom', 'school class classroom teacher skole learn', (a, w, h) => {
  const fy = h * 0.7; a.piece('wall', rect(0, 0, w, fy));
  a.piece('frame', rect(w * 0.08, h * 0.1, w * 0.5, h * 0.3)); a.piece('board', rect(w * 0.1, h * 0.12, w * 0.46, h * 0.26)).line(`M${w * 0.14} ${h * 0.18}h${w * 0.12}M${w * 0.14} ${h * 0.24}h${w * 0.2}M${w * 0.14} ${h * 0.3}h${w * 0.08}`, 0.5);
  a.piece('window', rect(w * 0.68, h * 0.1, w * 0.24, h * 0.3)).line(`M${w * 0.8} ${h * 0.1}v${h * 0.3}M${w * 0.68} ${h * 0.25}h${w * 0.24}`, 0.5);
  a.piece('clock', ell(w * 0.62, h * 0.08, Math.min(w, h) * 0.035)).line(`M${w * 0.62} ${h * 0.08}v-10M${w * 0.62} ${h * 0.08}h8`, 0.4);
  a.piece('floor', rect(0, fy, w, h - fy)).line(Array.from({ length: 10 }, (_, i) => `M${i * w / 10} ${fy}l${(i - 5) * 30} ${h - fy}`).join(''), 0.3);
});
S('stadium', 'Football stadium', 'stadium football match pitch goal crowd sport cup', (a, w, h) => {
  sky(a, w, h * 0.3); const sy = h * 0.18; const py = h * 0.5;
  a.piece('stands', rect(0, sy, w, py - sy)); for (let row = 0; row < 3; row++) for (let x = 14; x < w; x += 26) a.piece('crowd', ell(x + (row % 2) * 13, sy + 22 + row * ((py - sy) / 3.2), 10));
  a.piece('boards', rect(0, py - 22, w, 22));
  a.piece('pitch', rect(0, py, w, h - py)).line(`M0 ${py + (h - py) * 0.35}H${w}M${w / 2} ${py}V${h}`, 0.6).line(ell(w / 2, py + (h - py) * 0.62, w * 0.12, (h - py) * 0.2), 0.6);
});
S('concert', 'Rock stage', 'stage rock concert band music school of rock show', (a, w, h) => {
  const fy = h * 0.72; a.piece('wall', rect(0, 0, w, fy));
  for (const x of [0.25, 0.5, 0.75]) a.piece('beams', poly([[w * x - 14, 0], [w * x + 14, 0], [w * x + w * 0.12, fy], [w * x - w * 0.12, fy]]));
  a.piece('curtains', `M0 0H${w * 0.16}Q${w * 0.1} ${h * 0.3} ${w * 0.14} ${fy}H0Z`); a.piece('curtains', `M${w} 0H${w * 0.84}Q${w * 0.9} ${h * 0.3} ${w * 0.86} ${fy}H${w}Z`);
  a.piece('stage', rect(0, fy, w, h - fy)).line(Array.from({ length: 8 }, (_, i) => `M${i * w / 8} ${fy}V${h}`).join(''), 0.3);
});
S('circus', 'Inside the big top', 'circus big top tent showman greatest show ring', (a, w, h) => {
  const fy = h * 0.6; const t = a.piece('tent', rect(0, 0, w, fy)); for (let i = 0; i < 10; i++) t.line(`M${w / 2} 0L${i * w / 9} ${fy}`, 0.4);
  a.piece('seats', rect(0, fy - h * 0.12, w, h * 0.12)); for (let x = 14; x < w; x += 28) a.piece('crowd', ell(x, fy - h * 0.12 + 10, 10));
  a.piece('floor', rect(0, fy, w, h - fy)); a.piece('ring', ell(w / 2, fy + (h - fy) * 0.55, w * 0.42, (h - fy) * 0.36)); a.piece('ringsand', ell(w / 2, fy + (h - fy) * 0.55, w * 0.38, (h - fy) * 0.3));
});
S('mountains', 'Mountains', 'mountains alps snow hills switzerland hiking outside', (a, w, h) => {
  sky(a, w, h); const gy = h * 0.66;
  const peaks = [[0.0, 0.42], [0.22, 0.2], [0.42, 0.36], [0.62, 0.14], [0.85, 0.3], [1.0, 0.24]];
  a.piece('mountains', poly([[0, gy], ...peaks.map(([x, y]) => [x * w, y * h]), [w, gy]]));
  for (const [x, y] of peaks.slice(1, 5)) a.piece('snow', poly([[x * w, y * h], [x * w + w * 0.06, y * h + h * 0.08], [x * w + w * 0.02, y * h + h * 0.07], [x * w - w * 0.02, y * h + h * 0.09], [x * w - w * 0.06, y * h + h * 0.07]]));
  a.piece('ground', hills(a, w, gy, h * 0.04, 8));
});
S('fjord', 'Fjord', 'fjord norway lofoten sea water mountains boat oslo', (a, w, h) => {
  sky(a, w, h); const wy = h * 0.55;
  a.piece('mountains', poly([[0, wy + 4], [0, h * 0.15], [w * 0.18, h * 0.08], [w * 0.36, wy + 4]]));
  a.piece('mountains', poly([[w, wy + 4], [w, h * 0.2], [w * 0.8, h * 0.12], [w * 0.62, h * 0.3], [w * 0.5, wy + 4]]));
  a.piece('water', rect(0, wy, w, h * 0.25)).line(Array.from({ length: 6 }, (_, i) => `M${(i + 0.2) * w / 6} ${wy + 20 + (i % 3) * 18}h40`).join(''), 0.4);
  a.piece('ground', `M0 ${h * 0.78}Q${w * 0.5} ${h * 0.74} ${w} ${h * 0.8}V${h}H0Z`);
});
S('desert', 'Desert city', 'desert agrabah aladdin sand dunes palace hot', (a, w, h) => {
  sky(a, w, h); const gy = h * 0.6;
  const p = a.piece('palace', poly([[w * 0.55, gy], [w * 0.55, gy - h * 0.14], [w * 0.92, gy - h * 0.14], [w * 0.92, gy]]));
  a.piece('domes', `M${w * 0.62} ${gy - h * 0.14}Q${w * 0.635} ${gy - h * 0.3} ${w * 0.735} ${gy - h * 0.34}Q${w * 0.835} ${gy - h * 0.3} ${w * 0.85} ${gy - h * 0.14}Z`); void p;
  a.piece('dunes', `M0 ${gy}Q${w * 0.25} ${gy - h * 0.1} ${w * 0.5} ${gy - h * 0.02}T${w} ${gy - h * 0.06}V${h}H0Z`);
  a.piece('sand', `M0 ${h * 0.78}Q${w * 0.3} ${h * 0.72} ${w * 0.6} ${h * 0.78}T${w} ${h * 0.76}V${h}H0Z`);
});
S('savanna', 'Pride Lands', 'savanna africa lion king pride lands grass plains', (a, w, h) => {
  sky(a, w, h); const gy = h * 0.62;
  a.piece('rock', poly([[w * 0.62, gy], [w * 0.66, gy - h * 0.18], [w * 0.98, gy - h * 0.26], [w, gy - h * 0.22], [w, gy]]));
  a.piece('trees', `M${w * 0.18} ${gy}L${w * 0.19} ${gy - h * 0.1}L${w * 0.12} ${gy - h * 0.14}H${w * 0.3}L${w * 0.21} ${gy - h * 0.1}L${w * 0.22} ${gy}Z`);
  a.piece('grass', rect(0, gy, w, h - gy)).line(Array.from({ length: 12 }, (_, i) => `M${(i + 0.5) * w / 12} ${gy + 20 + (i % 3) * 30}l-6 -14M${(i + 0.5) * w / 12 + 6} ${gy + 20 + (i % 3) * 30}l4 -16`).join(''), 0.4);
});
S('underwater', 'Under the sea', 'underwater sea ocean fish water swim adventure', (a, w, h) => {
  const wtr = a.piece('water', rect(0, 0, w, h)); wtr.line(Array.from({ length: 6 }, (_, i) => ell((i + 0.5) * w / 6, h * (0.2 + (i % 3) * 0.12), 8)).join(''), 0.4);
  a.piece('seabed', `M0 ${h * 0.78}Q${w * 0.25} ${h * 0.72} ${w * 0.5} ${h * 0.8}T${w} ${h * 0.76}V${h}H0Z`);
  a.piece('rocks', blob(w * 0.82, h * 0.8, w * 0.1, h * 0.07, 6, 0.2, 2)); a.piece('rocks', blob(w * 0.15, h * 0.84, w * 0.07, h * 0.05, 6, 0.2, 7));
});
S('space', 'Space', 'space stars planet moon rocket astronaut night', (a, w, h) => {
  const sp = a.piece('space', rect(0, 0, w, h)); const r = rng(11); for (let i = 0; i < 26; i++) sp.dot(ell(r() * w, r() * h * 0.7, 2 + r() * 2));
  a.piece('planet', ell(w * 0.78, h * 0.22, Math.min(w, h) * 0.1)); a.piece('ring', `M${w * 0.62} ${h * 0.25}Q${w * 0.78} ${h * 0.17} ${w * 0.94} ${h * 0.2}Q${w * 0.78} ${h * 0.3} ${w * 0.62} ${h * 0.25}Z`);
  const g = a.piece('moonground', `M0 ${h * 0.75}Q${w * 0.5} ${h * 0.68} ${w} ${h * 0.76}V${h}H0Z`); g.line(ell(w * 0.3, h * 0.86, 30, 10), 0.4).line(ell(w * 0.7, h * 0.9, 22, 8), 0.4);
});
S('snow', 'Snowy day', 'snow winter cold ice norway christmas', (a, w, h) => {
  sky(a, w, h); const gy = h * 0.62;
  a.piece('hills', hills(a, w, gy - h * 0.08, h * 0.08, 5)); pines(a, w, gy, 21, h * 0.12);
  a.piece('snow', `M0 ${gy}Q${w * 0.4} ${gy - h * 0.04} ${w} ${gy + h * 0.02}V${h}H0Z`);
});
S('farm', 'Farm', 'farm field barn tractor animals countryside', (a, w, h) => {
  sky(a, w, h); const gy = h * 0.58;
  a.piece('barn', poly([[w * 0.68, gy], [w * 0.68, gy - h * 0.12], [w * 0.76, gy - h * 0.2], [w * 0.84, gy - h * 0.12], [w * 0.84, gy]]));
  a.piece('fields', hills(a, w, gy - h * 0.02, h * 0.03, 12)).line(Array.from({ length: 8 }, (_, i) => `M${i * w / 8} ${gy + 10}L${i * w / 8 - 60} ${h}`).join(''), 0.3);
  a.piece('grass', rect(0, h * 0.78, w, h * 0.22));
});
S('icerink', 'Ice rink', 'ice rink hockey skating ducks winter', (a, w, h) => {
  const by = h * 0.45; a.piece('wall', rect(0, 0, w, by)); for (let x = 14; x < w; x += 26) a.piece('crowd', ell(x, by - h * 0.12, 10));
  a.piece('boards', rect(0, by, w, h * 0.1));
  a.piece('ice', rect(0, by + h * 0.1, w, h - by - h * 0.1)).line(`M${w / 2} ${by + h * 0.1}V${h}`, 0.8).line(ell(w / 2, by + h * 0.32, w * 0.1, h * 0.08), 0.6);
});
S('range', 'Archery range', 'archery range target bow maya field', (a, w, h) => {
  sky(a, w, h); const gy = h * 0.6;
  treeLine(a, w, gy - h * 0.02, 13, 'hedge', h * 0.07);
  a.piece('grass', rect(0, gy, w, h - gy)).line(Array.from({ length: 5 }, (_, i) => `M${(i + 0.5) * w / 5} ${gy}L${(i + 0.5) * w / 5 + (i - 2) * 80} ${h}`).join(''), 0.4);
});
S('site', 'Building site', 'building site construction architect crane dirt', (a, w, h) => {
  sky(a, w, h); const gy = h * 0.62;
  a.piece('crane', `M${w * 0.8} ${gy}V${h * 0.12}H${w * 0.82}V${gy}Z M${w * 0.6} ${h * 0.12}H${w * 0.98}V${h * 0.15}H${w * 0.6}Z`);
  const f = a.piece('fence', rect(0, gy - h * 0.1, w, h * 0.1)); for (let x = 0; x < w; x += w / 8) f.line(`M${x} ${gy - h * 0.1}v${h * 0.1}`, 0.4);
  a.piece('ground', rect(0, gy, w, h - gy)).line(`M${w * 0.1} ${gy + 40}q30 -10 60 0M${w * 0.5} ${gy + 90}q30 -10 60 0`, 0.4);
});
S('jungle', 'Jungle river', 'jungle river waterfall mufasa milele green', (a, w, h) => {
  sky(a, w, h); const gy = h * 0.6;
  treeLine(a, w, gy - h * 0.06, 17, 'jungle', h * 0.14);
  a.piece('river', `M0 ${gy}H${w}V${h * 0.74}Q${w * 0.5} ${h * 0.7} 0 ${h * 0.76}Z`).line(`M${w * 0.2} ${gy + 20}h40M${w * 0.6} ${gy + 30}h50`, 0.4);
  a.piece('ground', `M0 ${h * 0.76}Q${w * 0.5} ${h * 0.7} ${w} ${h * 0.74}V${h}H0Z`);
});
S('shopinside', 'Inside a shop', 'shop grocery store market inside buy gift', (a, w, h) => {
  const fy = h * 0.72; a.piece('wall', rect(0, 0, w, fy));
  for (let row = 0; row < 3; row++) { const y = h * 0.1 + row * h * 0.18; a.piece('shelves', rect(w * 0.05, y + h * 0.12, w * 0.9, 12)); for (let x = w * 0.08; x < w * 0.92; x += 46) a.piece(`goods${(row + Math.floor(x / 46)) % 3 + 1}`, rr(x, y + h * 0.02, 34, h * 0.1, 6)); }
  a.piece('floor', rect(0, fy, w, h - fy)).line(Array.from({ length: 8 }, (_, i) => `M${i * w / 8} ${fy}V${h}`).join('') + `M0 ${fy + (h - fy) / 2}H${w}`, 0.3);
});
S('night', 'Night town', 'night town stars moon dark sleep', (a, w, h) => {
  const sk = a.piece('sky', rect(0, 0, w, h), { weight: 0.01 }); const r = rng(3); for (let i = 0; i < 16; i++) sk.dot(ell(r() * w, r() * h * 0.4, 2 + r() * 1.5));
  const gy = h * 0.7; let x = 0; let i = 0;
  while (x < w) { const bw = w * 0.16; const top = gy - h * (0.18 + (i % 3) * 0.06); a.piece('houses', poly([[x, gy], [x, top], [x + bw / 2, top - h * 0.08], [x + bw, top], [x + bw, gy]])); a.piece('lights', rect(x + bw * 0.35, top + 14, bw * 0.3, bw * 0.24)); x += bw; i++; }
  a.piece('ground', rect(0, gy, w, h - gy));
});

S('xmas-room', 'Christmas living room', 'christmas jul living room home fireplace window snow cosy', (a, w, h) => {
  const fy = h * 0.72; a.piece('wall', rect(0, 0, w, fy));
  a.piece('window', rect(w * 0.6, h * 0.1, w * 0.3, h * 0.3)); a.piece('snowsky', rect(w * 0.62, h * 0.115, w * 0.26, h * 0.27)).line(`M${w * 0.75} ${h * 0.115}v${h * 0.27}M${w * 0.62} ${h * 0.25}h${w * 0.26}`, 0.5).dot(ell(w * 0.66, h * 0.15, 4)).dot(ell(w * 0.72, h * 0.2, 3)).dot(ell(w * 0.83, h * 0.14, 4)).dot(ell(w * 0.86, h * 0.31, 3)).dot(ell(w * 0.69, h * 0.33, 3));
  a.piece('garland', `M0 ${h * 0.06}Q${w * 0.15} ${h * 0.12} ${w * 0.3} ${h * 0.06}Q${w * 0.45} ${h * 0.12} ${w * 0.55} ${h * 0.06}L${w * 0.55} ${h * 0.08}Q${w * 0.45} ${h * 0.14} ${w * 0.3} ${h * 0.08}Q${w * 0.15} ${h * 0.14} 0 ${h * 0.08}Z`);
  a.piece('skirting', rect(0, fy - 18, w, 18));
  const fl = a.piece('floor', rect(0, fy, w, h - fy)); for (let y = fy + 30; y < h; y += 30) fl.line(`M0 ${y}H${w}`, 0.3);
  a.piece('rug', ell(w * 0.45, fy + (h - fy) * 0.55, w * 0.3, (h - fy) * 0.3));
});
S('xmas-night', 'Christmas night', 'christmas jul night snow village stars santa sleigh', (a, w, h) => {
  const sk = a.piece('sky', rect(0, 0, w, h), { weight: 0.01 }); const r = rng(7); for (let i = 0; i < 20; i++) sk.dot(ell(r() * w, r() * h * 0.45, 2 + r() * 1.5));
  a.piece('moon', ell(w * 0.82, h * 0.14, Math.min(w, h) * 0.06));
  const gy = h * 0.68; let x = 0; let i = 0;
  while (x < w) { const bw = w * 0.17; const top = gy - h * (0.16 + (i % 3) * 0.05); a.piece('houses', poly([[x, gy], [x, top], [x + bw / 2, top - h * 0.08], [x + bw, top], [x + bw, gy]])); a.piece('roofsnow', poly([[x - 4, top + 2], [x + bw / 2, top - h * 0.08 - 4], [x + bw + 4, top + 2], [x + bw, top + 10], [x + bw / 2, top - h * 0.08 + 8], [x, top + 10]])); a.piece('lights', rect(x + bw * 0.35, top + 16, bw * 0.3, bw * 0.24)); x += bw; i++; }
  a.piece('snow', `M0 ${gy}Q${w * 0.4} ${gy - h * 0.03} ${w} ${gy + h * 0.01}V${h}H0Z`);
});
S('library', 'Library', 'library books reading read shelves school quiet', (a, w, h) => {
  const fy = h * 0.72; a.piece('wall', rect(0, 0, w, fy));
  const r = rng(5);
  for (const [x0, x1] of [[0.03, 0.47], [0.53, 0.97]]) {
    a.piece('shelves', rect(w * x0, h * 0.06, w * (x1 - x0), fy - h * 0.06 - 4));
    for (let s = 0; s < 4; s++) {
      const y = h * 0.09 + s * ((fy - h * 0.12) / 4); const sh = (fy - h * 0.12) / 4 - 10; let x = w * x0 + 10;
      while (x < w * x1 - 26) { const bw = 12 + Math.floor(r() * 12); const bh = sh * (0.65 + r() * 0.3); a.piece(`books${(s + Math.floor(x)) % 3 + 1}`, rect(x, y + sh - bh, bw, bh)); x += bw + 2; }
      a.piece('shelves', rect(w * x0, y + sh, w * (x1 - x0), 8));
    }
  }
  a.piece('floor', rect(0, fy, w, h - fy)).line(Array.from({ length: 8 }, (_, i) => `M${i * w / 8} ${fy}V${h}`).join(''), 0.3);
  a.piece('rug', ell(w * 0.5, fy + (h - fy) * 0.55, w * 0.32, (h - fy) * 0.28));
});
S('great-hall', 'Great hall', 'wizard magic school hall castle feast candles dinner', (a, w, h) => {
  const cy = h * 0.3; const fy = h * 0.66;
  const sk = a.piece('ceiling', rect(0, 0, w, cy), { weight: 0.01 }); const r = rng(9); for (let i = 0; i < 22; i++) sk.dot(ell(r() * w, r() * cy * 0.9, 1.8 + r() * 1.4));
  a.piece('wall', rect(0, cy, w, fy - cy)).line(Array.from({ length: 6 }, (_, i) => `M0 ${cy + (i + 1) * (fy - cy) / 7}H${w}`).join(''), 0.2);
  for (const x of [0.16, 0.5, 0.84]) a.piece('windows', `M${w * x - w * 0.06} ${fy - 30}V${cy + 50}A${w * 0.06} ${w * 0.06} 0 0 1 ${w * x + w * 0.06} ${cy + 50}V${fy - 30}Z`).line(`M${w * x} ${cy + 10}V${fy - 30}M${w * x - w * 0.06} ${(cy + fy) / 2}H${w * x + w * 0.06}`, 0.4);
  [0.33, 0.67].forEach((x, i) => a.piece(`banner${i + 1}`, poly([[w * x - w * 0.045, cy + 6], [w * x + w * 0.045, cy + 6], [w * x + w * 0.045, cy + (fy - cy) * 0.55], [w * x, cy + (fy - cy) * 0.66], [w * x - w * 0.045, cy + (fy - cy) * 0.55]])));
  a.piece('floor', rect(0, fy, w, h - fy));
  for (const [x0, x1] of [[0.06, 0.4], [0.6, 0.94]]) { a.piece('tables', poly([[w * x0 + 20, fy + 10], [w * x1 - 20, fy + 10], [w * x1, h], [w * x0, h]])).line(`M${w * (x0 + x1) / 2} ${fy + 16}V${h - 4}`, 0.3); }
  for (let i = 0; i < 7; i++) { const x = w * (0.08 + i * 0.14); const y = cy * (0.4 + (i % 3) * 0.18); a.piece('candles', rr(x - 6, y, 12, 30, 3)); a.piece('flames', `M${x} ${y - 2}Q${x - 6} ${y - 8} ${x} ${y - 20}Q${x + 6} ${y - 8} ${x} ${y - 2}Z`); }
});
S('castle-night', 'Wizard school', 'wizard magic school castle night lake mountains hogwarts', (a, w, h) => {
  const sk = a.piece('sky', rect(0, 0, w, h), { weight: 0.01 }); const r = rng(11); for (let i = 0; i < 18; i++) sk.dot(ell(r() * w, r() * h * 0.4, 2 + r() * 1.5));
  a.piece('moon', ell(w * 0.15, h * 0.13, Math.min(w, h) * 0.06));
  a.piece('mountains', `M0 ${h * 0.6}L${w * 0.2} ${h * 0.38}L${w * 0.38} ${h * 0.56}L${w * 0.62} ${h * 0.34}L${w * 0.84} ${h * 0.52}L${w} ${h * 0.42}V${h * 0.7}H0Z`);
  const base = h * 0.58; const cx = w * 0.56;
  a.piece('cliff', `M${cx - w * 0.36} ${h * 0.72}Q${cx - w * 0.3} ${base} ${cx - w * 0.2} ${base - 6}H${cx + w * 0.22}Q${cx + w * 0.32} ${base} ${cx + w * 0.38} ${h * 0.72}Z`);
  for (const [dx, tw, th] of [[-0.18, 0.06, 0.2], [-0.1, 0.07, 0.3], [0, 0.09, 0.4], [0.1, 0.06, 0.26], [0.17, 0.06, 0.18]]) {
    const x = cx + w * dx; const top = base - h * th; a.piece('castle', rect(x - w * tw / 2, top, w * tw, base - top));
    a.piece('roofs', poly([[x - w * tw / 2 - 4, top + 2], [x, top - w * tw * 1.3], [x + w * tw / 2 + 4, top + 2]]));
    a.piece('windows', rr(x - 4, top + 12, 8, 14, 4));
  }
  a.piece('castle', rect(cx - w * 0.2, base - h * 0.1, w * 0.4, h * 0.1));
  a.piece('lake', `M0 ${h * 0.7}Q${w * 0.5} ${h * 0.68} ${w} ${h * 0.7}V${h}H0Z`).line(`M${w * 0.1} ${h * 0.8}h${w * 0.12}M${w * 0.5} ${h * 0.86}h${w * 0.16}M${w * 0.3} ${h * 0.93}h${w * 0.1}`, 0.4);
});
S('cave', 'Inside a cave', 'cave tunnel dark rock inside hule grotte', (a, w, h) => {
  a.piece('light', rect(0, 0, w, h), { weight: 0.01 });
  a.piece('rock', `M0 0H${w}V${h}H0Z M${w * 0.5 + w * 0.22} ${h * 0.86}V${h * 0.42}Q${w * 0.5} ${h * 0.12} ${w * 0.5 - w * 0.22} ${h * 0.42}V${h * 0.86}Z`);
  const r = rng(3); const sp = a.piece('rock2', `M0 ${h}V${h * 0.84}Q${w * 0.3} ${h * 0.8} ${w * 0.5} ${h * 0.86}Q${w * 0.7} ${h * 0.8} ${w} ${h * 0.84}V${h}Z`);
  for (let i = 0; i < 9; i++) sp.dot(ell(r() * w, h * (0.88 + r() * 0.1), 3 + r() * 4, 2 + r() * 2));
  for (const x of [0.12, 0.24, 0.8, 0.9]) a.piece('rock2', poly([[w * x - 16, 0], [w * x + 16, 0], [w * x, h * (0.1 + (x * 7 % 0.08))]]));
  a.piece('ground', `M${w * 0.28} ${h * 0.86}L${w * 0.72} ${h * 0.86}L${w * 0.6} ${h * 0.6}L${w * 0.4} ${h * 0.6}Z`);
});
S('pride-rock', 'Pride Rock', 'pride rock pride lands lion king savanna africa', (a, w, h) => {
  const gy = h * 0.74; a.piece('sky', rect(0, 0, w, gy), { weight: 0.01 });
  a.piece('sun', ell(w * 0.2, h * 0.2, Math.min(w, h) * 0.08));
  a.piece('hills', `M0 ${gy}Q${w * 0.25} ${gy - h * 0.12} ${w * 0.5} ${gy - h * 0.04}Q${w * 0.7} ${gy - h * 0.1} ${w} ${gy - h * 0.02}V${gy}Z`);
  a.piece('rock', `M${w * 0.52} ${gy}L${w * 0.56} ${h * 0.4}L${w * 0.66} ${h * 0.3}L${w * 1.0} ${h * 0.26}V${gy}Z`).line(`M${w * 0.62} ${h * 0.5}l${w * 0.08} ${h * 0.06}M${w * 0.8} ${h * 0.4}l${w * 0.06} ${h * 0.1}`, 0.4);
  a.piece('ledge', `M${w * 0.5} ${h * 0.3}L${w * 0.86} ${h * 0.27}L${w * 0.88} ${h * 0.32}L${w * 0.54} ${h * 0.35}Z`);
  a.piece('ground', rect(0, gy, w, h - gy)).line(Array.from({ length: 10 }, (_, i) => `M${(i + 0.3) * w / 10} ${gy + 20 + (i % 3) * 30}l8 -14l8 14`).join(''), 0.35);
});
