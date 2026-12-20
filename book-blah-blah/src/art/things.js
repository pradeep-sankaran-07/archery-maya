// Every thing in the library, drawn as colouring-book line art. Sizes are in
// page units (a page is 1000 wide; a child is about 380 tall), so things come
// out in a sensible size next to each other.
import { Art, rect, rr, ell, poly, smooth, blob, limb, rng } from './lineart.js';

export const THINGS = [];
const byId = new Map();
/** Register a thing. draw(a, w, h) adds pieces to the Art. */
function T(id, name, cat, tags, w, h, draw, o = {}) {
  const t = { id, name, cat, tags: tags || '', w, h, draw, ...o };
  THINGS.push(t); byId.set(id, t); return t;
}
export const thingById = (id) => byId.get(id);
const cache = new Map();
export function thingArt(id) {
  if (cache.has(id)) return cache.get(id);
  const t = byId.get(id); if (!t) return null;
  const a = new Art(t.w, t.h); t.draw(a, t.w, t.h); cache.set(id, a); return a;
}

// ── nature ─────────────────────────────────────────────────────
function treeTrunk(a, cx, top, bot, w0, w1) { return a.piece('trunk', `M${cx - w1} ${bot}C${cx - w1 * 0.7} ${(top + bot) / 2} ${cx - w0} ${top + 20} ${cx - w0} ${top}L${cx + w0} ${top}C${cx + w0} ${top + 20} ${cx + w1 * 0.7} ${(top + bot) / 2} ${cx + w1} ${bot}Z`).line(`M${cx - w0 * 0.3} ${top + 30}q-4 40 4 ${(bot - top) * 0.5}M${cx + w1 * 0.3} ${bot - 20}q4 -30 -2 -60`, 0.4); }
T('tree-oak', 'Oak tree', 'nature', 'tree forest park leaf garden', 300, 360, (a, w, h) => {
  treeTrunk(a, w / 2, h * 0.5, h - 4, 18, 30);
  a.piece('leaves', blob(w / 2, h * 0.36, w * 0.46, h * 0.32, 9, 0.16, 3)).line(`M${w * 0.3} ${h * 0.3}q20 -14 40 0M${w * 0.58} ${h * 0.44}q20 -14 40 0M${w * 0.45} ${h * 0.2}q16 -10 32 0`, 0.4);
});
T('tree-pine', 'Pine tree', 'nature', 'tree forest norway christmas fir gran', 220, 400, (a, w, h) => {
  a.piece('trunk', rect(w / 2 - 16, h - 60, 32, 56));
  for (let i = 0; i < 4; i++) { const y0 = h * 0.04 + i * h * 0.19; const y1 = y0 + h * 0.34; const hw = w * (0.18 + i * 0.1); a.piece('leaves', `M${w / 2} ${y0}L${w / 2 + hw} ${y1}Q${w / 2 + hw * 0.4} ${y1 - 10} ${w / 2} ${y1 - 4}Q${w / 2 - hw * 0.4} ${y1 - 10} ${w / 2 - hw} ${y1}Z`); }
});
T('tree-birch', 'Birch tree', 'nature', 'tree forest norway bjørk', 200, 380, (a, w, h) => {
  a.piece('trunk', `M${w / 2 - 12} ${h - 4}L${w / 2 - 9} ${h * 0.25}L${w / 2 + 9} ${h * 0.25}L${w / 2 + 12} ${h - 4}Z`).line(`M${w / 2 - 10} ${h * 0.5}h9M${w / 2 + 2} ${h * 0.62}h8M${w / 2 - 9} ${h * 0.75}h7M${w / 2 + 1} ${h * 0.38}h8M${w / 2 - 6} ${h * 0.86}h12`, 0.8);
  a.piece('leaves', blob(w / 2, h * 0.28, w * 0.42, h * 0.26, 10, 0.2, 7));
});
T('tree-palm', 'Palm tree', 'nature', 'tree beach palawan chennai agrabah island tropical', 280, 400, (a, w, h) => {
  a.piece('trunk', `M${w * 0.42} ${h - 4}Q${w * 0.48} ${h * 0.55} ${w * 0.56} ${h * 0.22}L${w * 0.62} ${h * 0.23}Q${w * 0.56} ${h * 0.56} ${w * 0.56} ${h - 4}Z`).line(`M${w * 0.45} ${h * 0.8}h18M${w * 0.47} ${h * 0.65}h18M${w * 0.5} ${h * 0.5}h16M${w * 0.53} ${h * 0.36}h14`, 0.5);
  const cx = w * 0.59; const cy = h * 0.2;
  [[-1, 0.35], [-0.6, -0.2], [0.1, -0.35], [0.7, -0.15], [1, 0.4]].forEach(([dx, dy]) => {
    const ex = cx + dx * w * 0.48; const ey = cy + dy * h * 0.2 + h * 0.06;
    a.piece('leaves', smooth([[cx, cy], [cx + (ex - cx) * 0.5, cy + (ey - cy) * 0.5 - 30], [ex, ey], [cx + (ex - cx) * 0.55, cy + (ey - cy) * 0.5 + 6]], true, 0.6)).line(`M${cx} ${cy}Q${cx + (ex - cx) * 0.5} ${cy + (ey - cy) * 0.5 - 14} ${ex} ${ey}`, 0.35);
  });
  a.piece('coconut', ell(cx - 12, cy + 14, 11)); a.piece('coconut', ell(cx + 10, cy + 16, 11));
});
T('tree-acacia', 'Acacia tree', 'nature', 'tree savanna africa lion king pride lands', 340, 300, (a, w, h) => {
  a.piece('trunk', `M${w * 0.47} ${h - 4}L${w * 0.49} ${h * 0.45}L${w * 0.3} ${h * 0.24}L${w * 0.33} ${h * 0.22}L${w * 0.5} ${h * 0.36}L${w * 0.66} ${h * 0.2}L${w * 0.69} ${h * 0.22}L${w * 0.53} ${h * 0.45}L${w * 0.55} ${h - 4}Z`);
  a.piece('leaves', smooth([[w * 0.04, h * 0.2], [w * 0.2, h * 0.04], [w * 0.5, h * 0.0 + 4], [w * 0.82, h * 0.04], [w * 0.97, h * 0.18], [w * 0.75, h * 0.26], [w * 0.5, h * 0.22], [w * 0.25, h * 0.27]], true, 0.6));
});
T('tree-baobab', 'Baobab tree', 'nature', 'tree savanna africa mufasa milele big', 300, 340, (a, w, h) => {
  a.piece('trunk', `M${w * 0.28} ${h - 4}C${w * 0.3} ${h * 0.6} ${w * 0.36} ${h * 0.4} ${w * 0.38} ${h * 0.24}L${w * 0.62} ${h * 0.24}C${w * 0.64} ${h * 0.4} ${w * 0.7} ${h * 0.6} ${w * 0.72} ${h - 4}Z`).line(`M${w * 0.42} ${h * 0.4}q-6 60 2 120M${w * 0.58} ${h * 0.5}q6 50 -2 100`, 0.4);
  [[0.22, 0.14], [0.4, 0.08], [0.6, 0.08], [0.78, 0.14]].forEach(([x, y], i) => a.piece('leaves', blob(w * x, h * y + 12, 48, 26, 7, 0.2, i + 2)));
});
T('tree-apple', 'Apple tree', 'nature', 'tree garden fruit apple farm', 300, 360, (a, w, h) => {
  treeTrunk(a, w / 2, h * 0.52, h - 4, 18, 28);
  a.piece('leaves', blob(w / 2, h * 0.36, w * 0.46, h * 0.32, 11, 0.12, 5));
  [[0.3, 0.3], [0.55, 0.22], [0.7, 0.4], [0.42, 0.48], [0.62, 0.55]].forEach(([x, y]) => a.piece('apples', ell(w * x, h * y, 13)));
});
T('bush', 'Bush', 'nature', 'bush hedge garden park plant', 220, 130, (a, w, h) => { a.piece('leaves', blob(w / 2, h * 0.58, w * 0.48, h * 0.44, 9, 0.18, 11)).line(`M${w * 0.3} ${h * 0.5}q14 -10 28 0M${w * 0.6} ${h * 0.6}q14 -10 28 0`, 0.4); });
T('flowers', 'Flowers', 'nature', 'flower garden tulip park spring', 180, 150, (a, w, h) => {
  [0.2, 0.5, 0.8].forEach((x, i) => {
    const cx = w * x; const top = h * (0.18 + (i % 2) * 0.1);
    a.piece('stems', `M${cx - 3} ${h - 2}L${cx - 2} ${top + 20}L${cx + 2} ${top + 20}L${cx + 3} ${h - 2}Z`);
    a.piece('stems', `M${cx} ${h * 0.75}q-26 -6 -30 -28q22 2 30 22Z`);
    a.piece('petals', `M${cx - 22} ${top}L${cx - 12} ${top + 28}L${cx + 12} ${top + 28}L${cx + 22} ${top}L${cx + 10} ${top + 10}L${cx} ${top - 6}L${cx - 10} ${top + 10}Z`);
  });
});
T('sunflower', 'Sunflower', 'nature', 'flower sun garden summer', 130, 300, (a, w, h) => {
  a.piece('stems', `M${w / 2 - 4} ${h - 2}L${w / 2 - 3} ${h * 0.3}L${w / 2 + 3} ${h * 0.3}L${w / 2 + 4} ${h - 2}Z`);
  a.piece('stems', `M${w / 2} ${h * 0.7}q30 -10 40 -40q-30 6 -40 30Z`);
  const cx = w / 2; const cy = h * 0.22; const pts = [];
  for (let i = 0; i < 28; i++) { const ang = (i / 28) * Math.PI * 2; const r = i % 2 ? 36 : 60; pts.push([cx + Math.cos(ang) * r, cy + Math.sin(ang) * r]); }
  a.piece('petals', smooth(pts, true, 0.4)); a.piece('middle', ell(cx, cy, 30)).dot(ell(cx - 8, cy - 6, 3)).dot(ell(cx + 8, cy + 4, 3)).dot(ell(cx, cy + 12, 3));
});
T('rock', 'Rock', 'nature', 'rock stone mountain', 160, 100, (a, w, h) => { a.piece('rock', smooth([[4, h - 2], [18, h * 0.4], [60, h * 0.08], [118, h * 0.18], [w - 6, h * 0.6], [w - 4, h - 2]], true, 0.45)).line(`M${w * 0.4} ${h * 0.3}l14 30l24 8`, 0.4); });
T('pride-rock', 'Big rock', 'nature', 'rock cliff pride lands lion king', 420, 300, (a, w, h) => { a.piece('rock', poly([[0, h], [30, h * 0.6], [90, h * 0.5], [140, h * 0.25], [w * 0.95, h * 0.12], [w, h * 0.22], [w * 0.62, h * 0.34], [w * 0.6, h], [0, h]])).line(`M90 ${h * 0.5}l40 30l-10 60M${w * 0.6} ${h * 0.34}l-40 40`, 0.4); });
T('mountain', 'Mountain', 'nature', 'mountain alps lofoten norway snow hill', 460, 300, (a, w, h) => { a.piece('rock', poly([[0, h], [w * 0.42, 0], [w, h]])); a.piece('snow', poly([[w * 0.42, 0], [w * 0.55, h * 0.3], [w * 0.47, h * 0.26], [w * 0.4, h * 0.33], [w * 0.33, h * 0.24], [w * 0.27, h * 0.3]])); });
T('mushroom', 'Mushroom', 'nature', 'mushroom forest toadstool adventure', 120, 120, (a, w, h) => { a.piece('stem', rr(w * 0.36, h * 0.45, w * 0.28, h * 0.53, 8)); a.piece('cap', `M6 ${h * 0.52}Q6 4 ${w / 2} 4Q${w - 6} 4 ${w - 6} ${h * 0.52}Z`).line(ell(w * 0.3, h * 0.25, 9, 7), 0.5).line(ell(w * 0.62, h * 0.18, 8, 6), 0.5).line(ell(w * 0.72, h * 0.38, 7, 5), 0.5); });
T('log', 'Log', 'nature', 'log wood forest camp', 220, 80, (a, w, h) => { a.piece('trunk', rr(10, 8, w - 40, h - 16, 30)).line(`M40 ${h * 0.4}h60M110 ${h * 0.62}h50`, 0.4); a.piece('rings', ell(w - 34, h / 2, 26, h / 2 - 8)).line(ell(w - 34, h / 2, 14, (h / 2 - 8) * 0.55), 0.4); });
T('cactus', 'Cactus', 'nature', 'cactus desert dry', 140, 220, (a, w, h) => { a.piece('cactus', `M${w * 0.4} ${h - 2}V${h * 0.12}Q${w * 0.5} 0 ${w * 0.6} ${h * 0.12}V${h - 2}Z`); a.piece('cactus', `M${w * 0.4} ${h * 0.55}H${w * 0.2}V${h * 0.3}Q${w * 0.14} ${h * 0.22} ${w * 0.08} ${h * 0.3}V${h * 0.66}H${w * 0.4}Z`); a.piece('cactus', `M${w * 0.6} ${h * 0.45}H${w * 0.82}V${h * 0.22}Q${w * 0.88} ${h * 0.14} ${w * 0.94} ${h * 0.22}V${h * 0.56}H${w * 0.6}Z`); });
T('grass', 'Grass', 'nature', 'grass garden park field', 160, 60, (a, w, h) => { const p = []; for (let i = 0; i <= 10; i++) p.push([i * w / 10, i % 2 ? 4 + (i % 3) * 6 : h * 0.55]); a.piece('grass', poly([[0, h], ...p, [w, h]])); });
T('seaweed', 'Seaweed', 'nature', 'seaweed sea underwater ocean', 90, 220, (a, w, h) => { a.piece('weed', smooth([[w * 0.3, h], [w * 0.15, h * 0.7], [w * 0.4, h * 0.45], [w * 0.2, h * 0.2], [w * 0.45, 4], [w * 0.55, h * 0.22], [w * 0.4, h * 0.45], [w * 0.62, h * 0.7], [w * 0.55, h]], true, 0.6)); a.piece('weed', smooth([[w * 0.6, h], [w * 0.7, h * 0.7], [w * 0.62, h * 0.5], [w * 0.85, h * 0.36], [w * 0.8, h * 0.6], [w * 0.85, h]], true, 0.6)); });
T('shell', 'Shell', 'nature', 'shell beach sea underwater', 90, 80, (a, w, h) => { a.piece('shell', `M${w / 2} ${h - 6}L6 ${h * 0.4}Q${w / 2} -10 ${w - 6} ${h * 0.4}Z`).line(`M${w / 2} ${h - 6}L${w * 0.25} ${h * 0.15}M${w / 2} ${h - 6}L${w / 2} 4M${w / 2} ${h - 6}L${w * 0.75} ${h * 0.15}`, 0.4); a.piece('shell', rr(w * 0.38, h - 14, w * 0.24, 12, 4)); });
T('waterfall', 'Waterfall', 'nature', 'waterfall river mufasa milele water', 300, 360, (a, w, h) => { a.piece('rock', poly([[0, h], [0, 30], [w * 0.3, 10], [w * 0.3, h]])); a.piece('rock', poly([[w, h], [w, 40], [w * 0.7, 14], [w * 0.7, h]])); a.piece('water', `M${w * 0.3} 14H${w * 0.7}V${h - 40}Q${w * 0.85} ${h - 20} ${w * 0.95} ${h}H${w * 0.05}Q${w * 0.15} ${h - 20} ${w * 0.3} ${h - 40}Z`).line(`M${w * 0.4} 30V${h * 0.7}M${w * 0.5} 40V${h * 0.8}M${w * 0.6} 30V${h * 0.6}`, 0.4); });
T('pond', 'Pond', 'nature', 'pond lake water duck frog', 300, 90, (a, w, h) => { a.piece('water', ell(w / 2, h / 2, w / 2 - 4, h / 2 - 4)).line(`M${w * 0.3} ${h * 0.45}q20 -8 40 0M${w * 0.55} ${h * 0.6}q20 -8 40 0`, 0.4); });

// ── sky ────────────────────────────────────────────────────────
T('sun', 'Sun', 'sky', 'sun sky sunny summer day', 200, 200, (a, w, h) => { const pts = []; for (let i = 0; i < 24; i++) { const ang = (i / 24) * Math.PI * 2; const r = i % 2 ? 66 : 96; pts.push([w / 2 + Math.cos(ang) * r, h / 2 + Math.sin(ang) * r]); } a.piece('rays', poly(pts)); a.piece('sun', ell(w / 2, h / 2, 58)); });
T('moon', 'Moon', 'sky', 'moon night sky', 150, 160, (a, w, h) => { a.piece('moon', `M${w * 0.6} 6A${w * 0.48} ${h * 0.48} 0 1 0 ${w * 0.62} ${h - 6}A${w * 0.36} ${h * 0.4} 0 1 1 ${w * 0.6} 6Z`).line(ell(w * 0.3, h * 0.5, 8), 0.4).line(ell(w * 0.38, h * 0.72, 6), 0.4); });
T('star', 'Star', 'sky', 'star night sky space christmas jul', 120, 120, (a, w, h) => { const pts = []; for (let i = 0; i < 10; i++) { const ang = -Math.PI / 2 + (i / 10) * Math.PI * 2; const r = i % 2 ? 24 : 56; pts.push([w / 2 + Math.cos(ang) * r, h / 2 + 6 + Math.sin(ang) * r]); } a.piece('star', poly(pts)); });
T('cloud', 'Cloud', 'sky', 'cloud sky weather', 280, 140, (a, w, h) => { a.piece('cloud', smooth([[20, h - 16], [10, h * 0.6], [40, h * 0.4], [70, h * 0.25], [110, h * 0.12], [160, h * 0.15], [190, h * 0.32], [230, h * 0.3], [w - 12, h * 0.55], [w - 20, h - 16]], true, 0.7)); });
T('raincloud', 'Rain cloud', 'sky', 'rain cloud storm weather wet', 280, 230, (a, w, h) => { a.piece('cloud', smooth([[20, 120], [10, 80], [40, 60], [80, 30], [130, 18], [180, 26], [210, 50], [250, 52], [w - 10, 90], [w - 24, 122]], true, 0.7)); for (let i = 0; i < 6; i++) a.piece('rain', `M${50 + i * 36} ${150 + (i % 2) * 20}q-8 16 0 22q8 -6 0 -22Z`); });
T('rainbow', 'Rainbow', 'sky', 'rainbow sky colours weather', 420, 230, (a, w, h) => { for (let i = 0; i < 5; i++) { const R = w / 2 - 4 - i * 26; const r2 = R - 26; a.piece(`band${i + 1}`, `M${w / 2 - R} ${h}A${R} ${R} 0 0 1 ${w / 2 + R} ${h}H${w / 2 + r2}A${r2} ${r2} 0 0 0 ${w / 2 - r2} ${h}Z`); } });
T('lightning', 'Lightning', 'sky', 'lightning storm thunder bolt', 100, 200, (a, w, h) => { a.piece('bolt', poly([[w * 0.55, 4], [w * 0.1, h * 0.55], [w * 0.45, h * 0.55], [w * 0.3, h - 4], [w * 0.92, h * 0.4], [w * 0.55, h * 0.4], [w * 0.8, 4]])); });
T('snowflake', 'Snowflake', 'sky', 'snow winter cold ice christmas jul', 100, 100, (a, w, h) => { const c = w / 2; let d = ''; for (let i = 0; i < 6; i++) { const ang = (i / 6) * Math.PI * 2; const ex = c + Math.cos(ang) * 44; const ey = c + Math.sin(ang) * 44; d += `M${c} ${c}L${ex} ${ey}`; const mx = c + Math.cos(ang) * 28; const my = c + Math.sin(ang) * 28; d += `M${mx} ${my}L${mx + Math.cos(ang + 0.8) * 12} ${my + Math.sin(ang + 0.8) * 12}M${mx} ${my}L${mx + Math.cos(ang - 0.8) * 12} ${my + Math.sin(ang - 0.8) * 12}`; } a.piece('flake', ell(c, c, 10)); a.line(d, 1.1); });
T('birds', 'Birds flying', 'sky', 'bird birds sky flying', 200, 90, (a) => { a.line('M10 40q20 -24 40 0q20 -24 40 0M110 70q14 -18 28 0q14 -18 28 0M120 18q12 -14 24 0q12 -14 24 0', 1.1); });
T('balloon-air', 'Hot air balloon', 'sky', 'balloon hot air fly sky', 200, 280, (a, w, h) => { a.piece('balloon', smooth([[w / 2, 6], [w - 10, 70], [w * 0.75, 170], [w * 0.6, 196], [w * 0.4, 196], [w * 0.25, 170], [10, 70]], true, 0.6)).line(`M${w / 2} 6Q${w * 0.3} 100 ${w * 0.4} 196M${w / 2} 6Q${w * 0.7} 100 ${w * 0.6} 196M${w / 2} 6V196`, 0.4); a.line(`M${w * 0.4} 196L${w * 0.42} 230M${w * 0.6} 196L${w * 0.58} 230`, 0.5); a.piece('basket', rr(w * 0.38, 228, w * 0.24, 46, 6)).line(`M${w * 0.38} 246h${w * 0.24}`, 0.4); });

// ── animals ────────────────────────────────────────────────────
function quad(a, w, h, o = {}) {
  // a four-legged animal side-on: body, legs, head (facing right)
  const by = o.by || h * 0.42; const bh = o.bh || h * 0.32; const bx0 = o.bx0 || w * 0.12; const bx1 = o.bx1 || w * 0.72;
  const g = o.group || 'body'; const legW = o.legW || 9; const legTop = by + bh * 0.5;
  for (const x of [bx0 + 24, bx0 + 44]) a.piece(g, rr(x - legW, legTop, legW * 2, h - legTop - 2, legW));
  if (o.tail) o.tail();
  a.piece(g, smooth([[bx0, by + bh * 0.2], [bx0 + 20, by - bh * 0.25], [bx1 - 10, by - bh * 0.3], [bx1 + 6, by + bh * 0.1], [bx1, by + bh * 0.6], [bx0 + 10, by + bh * 0.65]], true, 0.6));
  for (const x of [bx1 - 30, bx1 - 12]) a.piece(g, rr(x - legW, legTop, legW * 2, h - legTop - 2, legW));
}
T('cat', 'Cat', 'animals', 'cat kitten pet katt', 160, 140, (a, w, h) => {
  a.piece('fur', limb([[30, 90], [10, 60], [16, 26]], [7, 6, 5]));
  a.piece('fur', smooth([[30, 136], [28, 90], [50, 66], [90, 64], [104, 96], [100, 136]], true, 0.6)).line('M44 136V110M86 136V110', 0.45);
  const hx = 104; const hy = 48;
  a.piece('fur', `M${hx - 30} ${hy - 6}L${hx - 26} ${hy - 40}L${hx - 8} ${hy - 22}L${hx + 8} ${hy - 22}L${hx + 26} ${hy - 40}L${hx + 30} ${hy - 6}Q${hx + 32} ${hy + 30} ${hx} ${hy + 32}Q${hx - 32} ${hy + 30} ${hx - 30} ${hy - 6}Z`)
    .dot(ell(hx - 11, hy, 3.5, 5)).dot(ell(hx + 11, hy, 3.5, 5)).dot(`M${hx - 5} ${hy + 10}h10l-5 6z`).line(`M${hx} ${hy + 16}q-6 6 -12 2M${hx} ${hy + 16}q6 6 12 2M${hx - 18} ${hy + 12}l-22 -4M${hx - 18} ${hy + 16}l-22 4M${hx + 18} ${hy + 12}l22 -4M${hx + 18} ${hy + 16}l22 4`, 0.4);
});
T('dog', 'Dog', 'animals', 'dog puppy pet hund', 200, 160, (a, w, h) => {
  a.piece('fur', limb([[40, 70], [20, 50], [18, 30]], [7, 6, 5]));
  quad(a, w, h, { group: 'fur', by: 76, bh: 42, bx0: 30, bx1: 140, legW: 9 });
  const hx = 150; const hy = 50;
  a.piece('fur', smooth([[hx - 22, hy - 14], [hx, hy - 26], [hx + 22, hy - 16], [hx + 44, hy], [hx + 40, hy + 14], [hx + 6, hy + 24], [hx - 18, hy + 14]], true, 0.6)).dot(ell(hx + 42, hy + 2, 5, 4)).dot(ell(hx + 10, hy - 6, 3.5, 4.2)).line(`M${hx + 40} ${hy + 10}q-8 10 -20 6`, 0.45);
  a.piece('ears', smooth([[hx - 14, hy - 20], [hx - 26, hy], [hx - 22, hy + 22], [hx - 10, hy + 4]], true, 0.6));
});
T('bird', 'Bird', 'animals', 'bird sparrow robin garden', 110, 90, (a, w, h) => {
  a.piece('body', smooth([[10, 50], [30, 26], [70, 22], [92, 30], [96, 50], [70, 76], [30, 72]], true, 0.6)).dot(ell(80, 36, 3.5));
  a.piece('beak', poly([[95, 34], [110, 40], [95, 46]])); a.piece('wing', smooth([[34, 44], [60, 36], [70, 56], [44, 62]], true, 0.6));
  a.line('M48 74l-4 14M62 74l2 14', 0.6);
});
T('horse', 'Horse', 'animals', 'horse pony farm ride hest', 280, 260, (a, w, h) => {
  a.piece('hair', smooth([[40, 100], [16, 130], [12, 180], [28, 150], [44, 120]], true, 0.6));
  quad(a, w, h, { by: 120, bh: 64, bx0: 34, bx1: 200, legW: 11 });
  a.piece('body', smooth([[180, 104], [206, 40], [230, 20], [262, 48], [260, 74], [236, 72], [212, 120]], true, 0.5)).dot(ell(236, 44, 4)).dot(ell(256, 64, 2.5));
  a.piece('hair', smooth([[204, 44], [220, 22], [236, 18], [210, 60], [196, 100], [188, 92]], true, 0.5));
  a.piece('body', poly([[226, 26], [232, 6], [240, 26]]));
});
T('cow', 'Cow', 'animals', 'cow farm milk alps ku', 280, 220, (a, w, h) => {
  quad(a, w, h, { by: 104, bh: 70, bx0: 30, bx1: 210, legW: 11, tail: () => a.piece('body', limb([[34, 90], [16, 120], [14, 150]], [4, 3, 3])) });
  const hx = 228; const hy = 84;
  a.piece('body', smooth([[hx - 22, hy - 24], [hx + 18, hy - 26], [hx + 34, hy + 10], [hx + 26, hy + 40], [hx - 8, hy + 40], [hx - 20, hy + 6]], true, 0.6)).dot(ell(hx + 10, hy - 8, 4));
  a.piece('nose', rr(hx - 2, hy + 18, 38, 26, 12)).dot(ell(hx + 10, hy + 30, 3)).dot(ell(hx + 24, hy + 30, 3));
  a.piece('horns', `M${hx - 14} ${hy - 22}q-10 -20 6 -28q-4 12 4 24Z`);
  a.piece('spots', blob(100, 104, 34, 22, 6, 0.25, 3)); a.piece('spots', blob(170, 120, 22, 18, 6, 0.25, 6));
  a.piece('bell', `M${hx - 10} ${hy + 46}h20l4 18h-28z`);
});
T('pig', 'Pig', 'animals', 'pig farm gris', 200, 150, (a, w, h) => { quad(a, w, h, { by: 74, bh: 56, bx0: 24, bx1: 150, legW: 9 }); a.piece('body', ell(160, 70, 34, 32)).dot(ell(166, 60, 3.5)); a.piece('nose', ell(190, 76, 12, 14)).dot(ell(187, 72, 2.5)).dot(ell(187, 82, 2.5)); a.piece('body', poly([[148, 44], [156, 24], [168, 42]])); a.line('M24 70q-14 -10 -8 -24q8 4 0 10', 0.6); });
T('sheep', 'Sheep', 'animals', 'sheep lamb wool farm sau', 210, 160, (a, w, h) => { for (const x of [50, 74, 132, 154]) a.piece('legs', rr(x - 7, 100, 14, 58, 7)); a.piece('wool', blob(100, 82, 82, 46, 12, 0.14, 4)); a.piece('legs', ell(174, 70, 24, 30)).dot(ell(182, 64, 3.5)); a.piece('legs', `M156 54q-20 -2 -22 14q16 4 24 -6Z`); });
T('chicken', 'Chicken', 'animals', 'chicken hen farm egg høne', 140, 150, (a, w, h) => { a.piece('body', smooth([[20, 60], [40, 92], [100, 104], [120, 76], [110, 40], [86, 20], [78, 60], [40, 58]], true, 0.6)); a.piece('comb', `M86 22q-2 -14 8 -16q2 -10 12 -4q10 -4 8 8q-10 0 -28 12Z`); a.piece('beak', poly([[112, 38], [130, 44], [112, 52]])); a.dot(ell(102, 38, 3.5)); a.line('M60 104l-4 40M80 104l4 40M50 144h14M80 144h14', 0.7); a.piece('wing', smooth([[44, 70], [74, 64], [88, 84], [56, 90]], true, 0.6)); });
T('rabbit', 'Rabbit', 'animals', 'rabbit bunny easter kanin', 130, 160, (a, w, h) => { a.piece('fur', ell(56, 112, 44, 40)); a.piece('fur', ell(18, 128, 12)); a.piece('fur', `M72 56Q60 4 72 4Q84 6 84 54Z`); a.piece('fur', `M92 58Q98 6 110 10Q118 20 100 62Z`); a.piece('fur', ell(90, 76, 30, 26)).dot(ell(98, 70, 3.5)).dot(ell(116, 80, 3)); a.piece('fur', ell(80, 150, 22, 8)); });
T('fish', 'Fish', 'animals', 'fish sea underwater ocean lofoten fisk', 150, 90, (a, w, h) => { a.piece('fins', poly([[30, 45], [4, 16], [10, 45], [4, 74]])); a.piece('body', smooth([[28, 45], [60, 14], [110, 14], [146, 45], [110, 76], [60, 76]], true, 0.6)).dot(ell(118, 38, 4.5)).line('M96 22q-14 23 0 46M60 30q8 15 0 30', 0.4); a.piece('fins', poly([[70, 16], [86, 2], [96, 16]])); });
T('duck', 'Duck', 'animals', 'duck pond ducks mighty and', 130, 110, (a, w, h) => { a.piece('body', smooth([[6, 60], [30, 52], [80, 56], [118, 70], [96, 104], [30, 104]], true, 0.6)); a.piece('body', ell(92, 38, 22)).dot(ell(98, 32, 3)); a.piece('beak', smooth([[110, 36], [128, 40], [112, 48]], true, 0.4)); a.piece('wing', smooth([[30, 70], [70, 64], [80, 84], [40, 90]], true, 0.6)); });
T('lion', 'Lion', 'animals', 'lion king pride lands africa savanna løve', 300, 240, (a, w, h) => {
  a.piece('fur', limb([[46, 120], [18, 96], [14, 70]], [6, 5, 4])); a.piece('mane', ell(14, 66, 10, 14));
  quad(a, w, h, { group: 'fur', by: 140, bh: 66, bx0: 40, bx1: 210, legW: 13 });
  a.piece('mane', blob(222, 96, 66, 66, 13, 0.16, 5));
  a.piece('fur', ell(226, 100, 40, 42)).dot(ell(212, 90, 4)).dot(ell(240, 90, 4)).dot(`M220 108h12l-6 8z`).line('M226 116q-10 10 -20 4M226 116q10 10 20 4', 0.45);
  a.piece('fur', ell(196, 62, 10)); a.piece('fur', ell(256, 62, 10));
});
T('elephant', 'Elephant', 'animals', 'elephant africa circus big', 320, 260, (a, w, h) => {
  quad(a, w, h, { by: 120, bh: 100, bx0: 40, bx1: 220, legW: 18 });
  a.piece('body', smooth([[200, 70], [260, 60], [290, 100], [296, 170], [310, 230], [292, 236], [278, 180], [262, 150], [230, 150]], true, 0.6)).dot(ell(258, 92, 5));
  a.piece('ears', smooth([[196, 84], [214, 60], [244, 80], [240, 140], [214, 150], [196, 120]], true, 0.6));
  a.piece('tusk', `M270 140q10 20 30 20q-18 -4 -24 -24Z`);
});
T('giraffe', 'Giraffe', 'animals', 'giraffe africa savanna tall', 240, 420, (a, w, h) => {
  quad(a, w, h, { by: 240, bh: 70, bx0: 30, bx1: 170, legW: 9 });
  a.piece('body', `M150 230L188 40L210 44L178 240Z`); a.piece('body', smooth([[180, 46], [196, 18], [232, 30], [236, 50], [204, 60]], true, 0.6)).dot(ell(206, 32, 3.5));
  a.piece('horns', `M196 22l-2 -16h6l2 14zM208 20l2 -16h6l-2 16z`);
  for (const [x, y] of [[70, 230], [110, 220], [140, 250], [90, 260], [180, 140], [192, 90], [172, 190]]) a.piece('spots', blob(x, y, 11, 9, 5, 0.25, x));
});
T('monkey', 'Monkey', 'animals', 'monkey jungle aladdin abu rafiki', 160, 190, (a, w, h) => {
  a.piece('fur', limb([[100, 150], [150, 140], [150, 100], [134, 94]], [5, 5, 5, 5]));
  a.piece('fur', smooth([[50, 180], [44, 110], [80, 92], [116, 110], [110, 180]], true, 0.6));
  a.piece('fur', limb([[54, 110], [26, 140], [36, 170]], [8, 7, 7])); a.piece('fur', limb([[108, 110], [130, 136], [118, 166]], [8, 7, 7]));
  a.piece('fur', ell(80, 62, 40, 38)); a.piece('fur', ell(36, 62, 12)); a.piece('fur', ell(124, 62, 12));
  a.piece('face', smooth([[54, 60], [66, 44], [80, 52], [94, 44], [106, 60], [104, 86], [80, 96], [56, 86]], true, 0.6)).dot(ell(68, 62, 3.5)).dot(ell(92, 62, 3.5)).line('M70 82q10 8 20 0', 0.5);
});
T('tiger', 'Tiger', 'animals', 'tiger jungle aladdin rajah stripes', 300, 200, (a, w, h) => {
  a.piece('fur', limb([[44, 100], [16, 70], [24, 44]], [6, 5, 5]));
  quad(a, w, h, { group: 'fur', by: 112, bh: 60, bx0: 40, bx1: 220, legW: 12 });
  for (let i = 0; i < 6; i++) a.line(`M${70 + i * 24} ${90}q6 18 0 34`, 0.7);
  a.piece('fur', ell(232, 84, 38, 36)).dot(ell(220, 78, 4)).dot(ell(246, 78, 4)).dot('M228 96h10l-5 7z').line('M216 60l8 12M246 58l-6 12M233 104q-8 8 -16 2M233 104q8 8 16 2', 0.5);
  a.piece('fur', ell(206, 54, 10)); a.piece('fur', ell(258, 54, 10));
});
T('camel', 'Camel', 'animals', 'camel desert agrabah aladdin', 300, 280, (a, w, h) => { quad(a, w, h, { by: 150, bh: 50, bx0: 50, bx1: 210, legW: 9 }); a.piece('body', smooth([[70, 130], [100, 60], [130, 120], [160, 70], [196, 130]], true, 0.5)); a.piece('body', smooth([[196, 150], [230, 70], [250, 44], [290, 56], [288, 76], [258, 76], [236, 150]], true, 0.5)).dot(ell(262, 56, 3.5)); });
T('parrot', 'Parrot', 'animals', 'parrot bird jungle aladdin iago pirate', 120, 190, (a, w, h) => { a.piece('tail', poly([[50, 130], [40, 186], [60, 186], [70, 130]])); a.piece('body', smooth([[40, 140], [30, 90], [50, 40], [80, 30], [98, 54], [90, 110], [70, 144]], true, 0.6)).dot(ell(76, 50, 4)); a.piece('beak', `M94 46q22 4 16 30q-6 -14 -18 -14Z`); a.piece('wing', smooth([[44, 80], [70, 74], [76, 120], [52, 130]], true, 0.6)); a.line('M50 144l-6 20M66 144l4 20', 0.6); });
T('penguin', 'Penguin', 'animals', 'penguin ice snow cold', 130, 180, (a, w, h) => { a.piece('back', ell(65, 96, 52, 76)); a.piece('belly', ell(68, 106, 36, 60)); a.dot(ell(52, 46, 4)).dot(ell(80, 46, 4)); a.piece('beak', poly([[58, 58], [74, 58], [66, 70]])); a.piece('feet', ell(46, 174, 16, 6)); a.piece('feet', ell(86, 174, 16, 6)); });
T('butterfly', 'Butterfly', 'animals', 'butterfly insect garden flower', 160, 120, (a, w, h) => { a.piece('wings', smooth([[78, 60], [30, 10], [8, 40], [30, 66], [12, 100], [50, 106], [78, 70]], true, 0.6)).line(ell(36, 44, 10), 0.4); a.piece('wings', smooth([[82, 60], [130, 10], [152, 40], [130, 66], [148, 100], [110, 106], [82, 70]], true, 0.6)).line(ell(124, 44, 10), 0.4); a.piece('body', rr(74, 30, 12, 78, 6)); a.line('M78 32q-10 -20 -20 -24M82 32q10 -20 20 -24', 0.5); });
T('owl', 'Owl', 'animals', 'owl night bird forest wizard magic post ugle', 130, 160, (a, w, h) => { a.piece('body', smooth([[20, 40], [36, 10], [64, 26], [94, 10], [110, 40], [116, 110], [90, 150], [40, 150], [14, 110]], true, 0.5)); a.piece('face', ell(44, 58, 22)).dot(ell(44, 58, 7)); a.piece('face', ell(86, 58, 22)).dot(ell(86, 58, 7)); a.piece('beak', poly([[58, 76], [72, 76], [65, 92]])); a.line('M40 110q10 8 20 0M70 110q10 8 20 0M54 128q10 8 20 0', 0.4); });
T('bear', 'Bear', 'animals', 'bear forest teddy brown', 220, 220, (a, w, h) => { a.piece('fur', smooth([[40, 216], [30, 130], [70, 86], [150, 86], [190, 130], [180, 216]], true, 0.6)); a.piece('fur', ell(110, 64, 52, 46)); a.piece('fur', ell(68, 26, 16)); a.piece('fur', ell(152, 26, 16)); a.piece('snout', ell(110, 80, 22, 16)).dot(ell(110, 72, 7, 5)); a.dot(ell(92, 56, 4)).dot(ell(128, 56, 4)); a.piece('belly', ell(110, 168, 40, 40)); });
T('frog', 'Frog', 'animals', 'frog pond green jump', 140, 110, (a, w, h) => { a.piece('skin', smooth([[10, 100], [20, 60], [70, 44], [120, 60], [130, 100]], true, 0.6)); a.piece('skin', ell(46, 40, 20)).dot(ell(46, 40, 7)); a.piece('skin', ell(94, 40, 20)).dot(ell(94, 40, 7)); a.line('M44 78q26 16 52 0', 0.6); });
T('octopus', 'Octopus', 'animals', 'octopus sea underwater ocean', 180, 170, (a, w, h) => { for (let i = 0; i < 6; i++) { const x = 30 + i * 24; a.piece('body', limb([[x + 10, 90], [x + (i % 2 ? 6 : -6), 130], [x + (i % 2 ? -8 : 8), 162]], [10, 8, 5])); } a.piece('body', smooth([[30, 100], [30, 40], [90, 6], [150, 40], [150, 100]], true, 0.6)).dot(ell(70, 60, 6)).dot(ell(110, 60, 6)).line('M78 82q12 10 24 0', 0.5); });
T('turtle', 'Turtle', 'animals', 'turtle sea beach palawan', 200, 120, (a, w, h) => { a.piece('skin', ell(176, 64, 22, 18)).dot(ell(182, 58, 3)); for (const x of [50, 140]) a.piece('skin', ell(x, 100, 18, 12)); a.piece('shell', `M20 86Q30 10 100 10Q170 10 180 86Z`).line('M60 86L72 40H128L140 86M72 40L100 14L128 40', 0.45); });
T('unicorn', 'Unicorn', 'animals', 'unicorn magic horse rainbow', 260, 260, (a, w, h) => { a.piece('hair', smooth([[40, 100], [16, 130], [12, 180], [28, 150], [44, 120]], true, 0.6)); quad(a, w, h, { by: 130, bh: 60, bx0: 34, bx1: 190, legW: 10 }); a.piece('body', smooth([[170, 114], [194, 50], [218, 30], [250, 58], [248, 84], [224, 82], [202, 130]], true, 0.5)).dot(ell(224, 54, 4)); a.piece('hair', smooth([[192, 54], [208, 32], [224, 28], [198, 70], [184, 110], [176, 102]], true, 0.5)); a.piece('horn', poly([[222, 34], [240, 2], [232, 38]])); });

// ── city and buildings ─────────────────────────────────────────
function house(a, w, h, o = {}) {
  const wallTop = h * (o.wallTop || 0.42); const roofOver = 16;
  const wall = a.piece('walls', rect(10, wallTop, w - 20, h - wallTop - 2));
  if (o.boards) for (let y = wallTop + 18; y < h - 4; y += 18) wall.line(`M10 ${y}H${w - 10}`, 0.3);
  if (o.bricks) for (let y = wallTop + 16, k = 0; y < h - 4; y += 16, k++) { wall.line(`M10 ${y}H${w - 10}`, 0.25); for (let x = 10 + (k % 2) * 18; x < w - 10; x += 36) wall.line(`M${x} ${y}v-16`, 0.25); }
  a.piece('roof', poly([[10 - roofOver, wallTop + 4], [w / 2, 6], [w - 10 + roofOver, wallTop + 4]])).line(`M${w * 0.3} ${wallTop * 0.6}H${w * 0.7}M${w * 0.18} ${wallTop * 0.85}H${w * 0.82}`, 0.3);
  if (o.chimney) a.piece('chimney', rect(w * 0.7, wallTop * 0.18, 26, wallTop * 0.4));
  const dw = w * 0.17; a.piece('door', rr(w / 2 - dw / 2, h - 2 - dw * 1.9, dw, dw * 1.9, 4)).dot(ell(w / 2 + dw * 0.28, h - dw, 3));
  for (const x of [w * 0.2, w * 0.68]) a.piece('windows', rect(x, wallTop + (h - wallTop) * 0.2, w * 0.14, w * 0.14)).line(`M${x + w * 0.07} ${wallTop + (h - wallTop) * 0.2}v${w * 0.14}M${x} ${wallTop + (h - wallTop) * 0.2 + w * 0.07}h${w * 0.14}`, 0.45);
}
T('house-wood', 'Wooden house', 'city', 'house home norway oslo wooden hus building', 360, 340, (a, w, h) => house(a, w, h, { boards: true, chimney: true }));
T('house-brick', 'Brick house', 'city', 'house home brick london building', 360, 340, (a, w, h) => house(a, w, h, { bricks: true, chimney: true }));
T('cottage', 'Cottage', 'city', 'house cottage small home village', 280, 260, (a, w, h) => house(a, w, h, { wallTop: 0.5 }));
T('rorbu', 'Fishing hut', 'city', 'lofoten fishing hut rorbu norway red house sea', 300, 280, (a, w, h) => { a.piece('posts', rect(30, h - 40, 20, 38)); a.piece('posts', rect(w - 50, h - 40, 20, 38)); const wall = a.piece('walls', rect(16, h * 0.42, w - 32, h * 0.44)); for (let x = 36; x < w - 16; x += 20) wall.line(`M${x} ${h * 0.42}V${h * 0.86}`, 0.3); a.piece('roof', poly([[0, h * 0.44], [w / 2, 10], [w, h * 0.44]])); a.piece('windows', rect(w * 0.6, h * 0.52, 44, 40)).line(`M${w * 0.6 + 22} ${h * 0.52}v40`, 0.4); a.piece('door', rect(w * 0.22, h * 0.52, 44, h * 0.34)); });
T('flats', 'Flats', 'city', 'flats apartment building city tall block', 300, 460, (a, w, h) => { a.piece('walls', rect(10, 10, w - 20, h - 12)); a.piece('roof', rect(4, 4, w - 8, 18)); for (let r2 = 0; r2 < 5; r2++) for (let c = 0; c < 3; c++) a.piece('windows', rect(34 + c * 86, 44 + r2 * 72, 60, 46)).line(`M${64 + c * 86} ${44 + r2 * 72}v46`, 0.4); a.piece('door', rect(w / 2 - 30, h - 70, 60, 68)); });
T('shop', 'Shop', 'city', 'shop store grocery market buy', 340, 320, (a, w, h) => { a.piece('walls', rect(10, 60, w - 20, h - 62)); a.piece('sign', rect(30, 72, w - 60, 44)); const aw = a.piece('awning', poly([[0, 130], [w, 130], [w - 10, 176], [10, 176]])); for (let x = 40; x < w; x += 40) aw.line(`M${x} 130l-4 46`, 0.4); a.piece('windows', rect(30, 196, 150, 100)); a.piece('door', rect(214, 196, 90, h - 198)).dot(ell(290, 260, 3.5)); a.piece('roof', rect(4, 50, w - 8, 14)); });
T('school', 'School', 'city', 'school skole building class teacher', 460, 360, (a, w, h) => { a.piece('walls', rect(10, 120, w - 20, h - 122)); a.piece('roof', poly([[-6, 126], [w / 2, 40], [w + 6, 126]])); a.piece('walls', rect(w / 2 - 50, 10, 100, 70)); a.piece('roof', poly([[w / 2 - 64, 14], [w / 2, -20 + 24], [w / 2 + 64, 14]])); a.piece('clock', ell(w / 2, 50, 22)).line(`M${w / 2} 50v-14M${w / 2} 50h10`, 0.5); for (const x of [40, 120, 300, 380]) a.piece('windows', rect(x, 170, 50, 60)).line(`M${x + 25} 170v60M${x} 200h50`, 0.4); a.piece('door', rect(w / 2 - 40, h - 110, 80, 108)).line(`M${w / 2} ${h - 110}v108`, 0.4); a.piece('sign', rect(w / 2 - 70, 136, 140, 26)); });
T('castle', 'Castle', 'city', 'castle princess king queen knight tower slott', 420, 420, (a, w, h) => {
  const crenel = (x, y, ww) => { const p = [[x, y + 30]]; for (let i = 0; i < 5; i++) { p.push([x + (ww / 5) * i, y]); p.push([x + (ww / 5) * i + ww / 10, y]); p.push([x + (ww / 5) * i + ww / 10, y + 14]); p.push([x + (ww / 5) * (i + 1), y + 14]); } p.push([x + ww, y + 30]); return p; };
  a.piece('walls', poly([...crenel(80, 150, 260), [340, h], [80, h]]));
  for (const x of [10, 330]) { a.piece('towers', rect(x, 90, 80, h - 90)); a.piece('roof', poly([[x - 8, 94], [x + 40, 10], [x + 88, 94]])); a.piece('windows', rr(x + 28, 150, 24, 40, 12)); }
  a.piece('door', `M170 ${h}V${h - 70}Q210 ${h - 120} 250 ${h - 70}V${h}Z`).line(`M190 ${h}V${h - 86}M210 ${h}V${h - 96}M230 ${h}V${h - 86}`, 0.4);
  a.piece('flags', poly([[50, 10], [50, -20 + 22], [80, 6], [50, 14]])); a.line('M50 10V-6', 0.6);
});
T('palace', 'Palace', 'city', 'palace agrabah aladdin dome sultan', 460, 380, (a, w, h) => { a.piece('walls', rect(60, 180, w - 120, h - 182)); a.piece('dome', `M150 184Q150 70 230 40Q310 70 310 184Z`).line('M230 40V10', 0.7); for (const x of [20, 380]) { a.piece('towers', rect(x, 120, 60, h - 122)); a.piece('dome', `M${x - 4} 124Q${x + 30} 60 ${x + 64} 124Z`); } a.piece('door', `M200 ${h}V${h - 80}Q230 ${h - 120} 260 ${h - 80}V${h}Z`); for (const x of [100, 330]) a.piece('windows', `M${x} 270V250Q${x + 15} 228 ${x + 30} 250V270Z`); });
T('circus-tent', 'Circus tent', 'city', 'circus big top tent showman greatest show', 420, 380, (a, w, h) => { const t = a.piece('tent', `M10 ${h}L40 160Q${w / 2} 150 ${w - 40} 160L${w - 10} ${h}Z`); for (let i = 1; i < 6; i++) t.line(`M${40 + i * (w - 80) / 6} 160L${10 + i * (w - 20) / 6} ${h}`, 0.4); a.piece('roof', `M30 166L${w / 2} 30L${w - 30} 166Q${w / 2} 140 30 166Z`).line(`M${w / 2} 30L${w * 0.3} 160M${w / 2} 30L${w * 0.7} 160M${w / 2} 30V150`, 0.4); a.piece('flags', poly([[w / 2, 30], [w / 2, 0], [w / 2 + 34, 10], [w / 2, 20]])); a.piece('door', `M${w / 2 - 50} ${h}Q${w / 2} 210 ${w / 2 + 50} ${h}Z`); });
T('clock-tower', 'Clock tower', 'city', 'london big ben clock tower', 160, 460, (a, w, h) => { a.piece('walls', rect(30, 120, 100, h - 122)); a.piece('walls', rect(20, 100, 120, 110)); a.piece('clock', ell(80, 155, 38)).line('M80 155V128M80 155l18 10', 0.6); a.piece('roof', poly([[20, 104], [80, 6], [140, 104]])); for (let y = 240; y < h - 20; y += 50) a.piece('windows', rr(64, y, 32, 36, 14)); });
T('lighthouse', 'Lighthouse', 'city', 'lighthouse sea coast lofoten boat', 160, 400, (a, w, h) => { a.piece('tower', poly([[40, h], [56, 110], [104, 110], [120, h]])).line(`M48 ${h * 0.5}H112M44 ${h * 0.75}H116`, 0.4); a.piece('lamp', rect(54, 60, 52, 50)); a.piece('roof', poly([[46, 64], [80, 10], [114, 64]])); a.piece('door', rr(68, h - 50, 24, 48, 10)); });
T('chalet', 'Mountain chalet', 'city', 'alps chalet mountain house switzerland ski', 360, 320, (a, w, h) => { house(a, w, h, { boards: true, wallTop: 0.48 }); a.piece('balcony', rect(40, h * 0.62, w - 80, 26)).line(`M60 ${h * 0.62}v26M100 ${h * 0.62}v26M140 ${h * 0.62}v26M180 ${h * 0.62}v26M220 ${h * 0.62}v26M260 ${h * 0.62}v26M300 ${h * 0.62}v26`, 0.4); });
T('beach-hut', 'Beach hut', 'city', 'beach hut palawan island nipa', 300, 280, (a, w, h) => { for (const x of [30, w - 50]) a.piece('posts', rect(x, h - 70, 20, 68)); const wall = a.piece('walls', rect(30, 130, w - 60, 82)); for (let x = 50; x < w - 30; x += 22) wall.line(`M${x} 130v82`, 0.3); const r2 = a.piece('roof', poly([[0, 140], [w / 2, 20], [w, 140]])); for (let i = 1; i < 6; i++) r2.line(`M${w / 2} 20L${i * w / 6} 140`, 0.3); a.piece('door', rect(w / 2 - 26, 150, 52, 62)); });
T('barn', 'Barn', 'city', 'barn farm hay animals', 380, 320, (a, w, h) => { a.piece('walls', poly([[20, h], [20, 120], [w / 2, 30], [w - 20, 120], [w - 20, h]])); a.piece('roof', poly([[0, 130], [w / 2, 14], [w, 130], [w - 20, 130], [w / 2, 40], [20, 130]])); a.piece('door', rect(w / 2 - 70, 170, 140, h - 172)).line(`M${w / 2 - 70} 170L${w / 2 + 70} ${h}M${w / 2 + 70} 170L${w / 2 - 70} ${h}M${w / 2} 170V${h}`, 0.45); a.piece('windows', rect(w / 2 - 26, 90, 52, 44)); });
T('bridge', 'Bridge', 'city', 'bridge river road', 460, 200, (a, w, h) => { a.piece('bridge', `M0 60H${w}V${h}H${w - 60}Q${w / 2} 40 60 ${h}H0Z`).line(`M0 60H${w}`, 0.4); a.piece('rails', rect(0, 30, w, 14)); for (let x = 20; x < w; x += 40) a.line(`M${x} 44V60`, 0.5); });
T('road', 'Road', 'city', 'road street car vei', 400, 120, (a, w, h) => { a.piece('road', rect(0, 10, w, h - 20)); for (let x = 20; x < w; x += 80) a.piece('lines', rect(x, h / 2 - 5, 44, 10)); }, { snap: 'road' });
T('road-corner', 'Road corner', 'city', 'road corner turn street', 300, 300, (a) => { a.piece('road', 'M0 100A100 100 0 0 0 100 0L200 0A200 200 0 0 1 0 200Z').line('M0 150A150 150 0 0 0 150 0', 0.5); }, { snap: 'road' });
T('crossing', 'Zebra crossing', 'city', 'crossing zebra road street walk', 400, 120, (a, w, h) => { a.piece('road', rect(0, 10, w, h - 20)); for (let x = w / 2 - 110; x < w / 2 + 110; x += 40) a.piece('stripes', rect(x, 18, 24, h - 36)); }, { snap: 'road' });
T('traffic-light', 'Traffic light', 'city', 'traffic light road car stop go', 80, 300, (a, w, h) => { a.piece('pole', rect(w / 2 - 6, 120, 12, h - 122)); a.piece('box', rr(10, 6, w - 20, 120, 10)); a.piece('red', ell(w / 2, 30, 14)); a.piece('amber', ell(w / 2, 66, 14)); a.piece('green', ell(w / 2, 102, 14)); });
T('lamp-post', 'Lamp post', 'city', 'lamp post street light park', 100, 340, (a, w, h) => { a.piece('pole', `M${w / 2 - 6} ${h - 2}V60H${w / 2 + 6}V${h - 2}Z`); a.piece('pole', rr(w / 2 - 20, h - 24, 40, 22, 6)); a.piece('lamp', poly([[w / 2 - 26, 60], [w / 2 - 18, 12], [w / 2 + 18, 12], [w / 2 + 26, 60]])); a.piece('pole', rect(w / 2 - 22, 4, 44, 10)); });
T('bench', 'Bench', 'city', 'bench park sit garden', 260, 130, (a, w, h) => { a.piece('wood', rect(10, 20, w - 20, 22)); a.piece('wood', rect(10, 48, w - 20, 22)); a.piece('wood', rect(0, 76, w, 16)); for (const x of [26, w - 40]) a.piece('legs', rect(x, 92, 14, h - 94)); });
T('fence', 'Fence', 'city', 'fence garden farm', 320, 130, (a, w, h) => { a.piece('wood', rect(0, 40, w, 16)); a.piece('wood', rect(0, 84, w, 16)); for (let x = 10; x < w; x += 46) a.piece('posts', poly([[x, h], [x, 16], [x + 13, 4], [x + 26, 16], [x + 26, h]])); });
T('tent', 'Tent', 'city', 'tent camp camping forest', 260, 180, (a, w, h) => { a.piece('tent', poly([[10, h - 4], [w / 2, 10], [w - 10, h - 4]])); a.piece('door', poly([[w / 2 - 34, h - 4], [w / 2, 50], [w / 2 + 34, h - 4]])); });
T('igloo', 'Igloo', 'city', 'igloo snow ice cold', 260, 160, (a, w, h) => { const ig = a.piece('ice', `M10 ${h}Q10 10 ${w / 2} 10Q${w - 10} 10 ${w - 10} ${h}Z`); ig.line(`M20 ${h * 0.7}H${w - 20}M40 ${h * 0.4}H${w - 40}M80 ${h * 0.4}v${h * 0.3}M160 ${h * 0.4}v${h * 0.3}M120 10v${h * 0.3}`, 0.35); a.piece('door', `M${w / 2 - 34} ${h}V${h - 30}Q${w / 2} ${h - 74} ${w / 2 + 34} ${h - 30}V${h}Z`); });
T('fountain', 'Fountain', 'city', 'fountain park water square', 240, 220, (a, w, h) => { a.piece('stone', `M10 ${h - 50}H${w - 10}L${w - 30} ${h}H30Z`); a.piece('water', rect(20, h - 60, w - 40, 12)); a.piece('stone', rect(w / 2 - 14, 80, 28, h - 140)); a.piece('stone', ell(w / 2, 80, 50, 14)); a.piece('water', `M${w / 2} 66Q${w / 2 - 30} 10 ${w / 2 - 70} 70Q${w / 2 - 34} 30 ${w / 2} 66Q${w / 2 + 34} 30 ${w / 2 + 70} 70Q${w / 2 + 30} 10 ${w / 2} 66Z`); });
T('playground', 'Slide', 'city', 'slide playground park play', 280, 240, (a, w, h) => { a.piece('frame', rect(30, 40, 14, h - 42)); a.piece('frame', rect(96, 40, 14, h - 42)); for (let y = 70; y < h; y += 40) a.piece('frame', rect(44, y, 52, 10)); a.piece('frame', rect(26, 30, 90, 16)); a.piece('slide', `M110 40Q200 60 ${w - 10} ${h - 20}L${w - 30} ${h - 4}Q190 90 110 70Z`); });
T('postbox', 'Post box', 'city', 'post box letter mail london', 100, 200, (a, w, h) => { a.piece('box', `M14 ${h}V50Q14 10 ${w / 2} 10Q${w - 14} 10 ${w - 14} 50V${h}Z`).line(`M14 50H${w - 14}`, 0.4); a.piece('slot', rect(26, 70, w - 52, 10)); });
T('phone-box', 'Phone box', 'city', 'phone box red london telephone', 130, 300, (a, w, h) => { a.piece('box', `M10 ${h}V40Q${w / 2} 0 ${w - 10} 40V${h}Z`); a.piece('sign', rect(20, 46, w - 40, 22)); for (let r2 = 0; r2 < 3; r2++) for (let c = 0; c < 3; c++) a.piece('windows', rect(26 + c * 27, 82 + r2 * 46, 22, 38)); });
T('market-stall', 'Market stall', 'city', 'market stall agrabah shop fruit', 320, 280, (a, w, h) => { for (const x of [20, w - 34]) a.piece('posts', rect(x, 60, 14, h - 62)); const aw = a.piece('awning', `M0 60Q${w / 2} 0 ${w} 60L${w - 10} 90H10Z`); for (let x = 50; x < w; x += 50) aw.line(`M${x} 30L${x - 4} 90`, 0.4); a.piece('table', rect(10, h - 100, w - 20, 30)); a.piece('table', rect(26, h - 70, w - 52, 68)); for (let i = 0; i < 5; i++) a.piece('fruit', ell(50 + i * 54, h - 110, 18)); });
T('crane', 'Crane', 'city', 'crane building site construction architect', 360, 460, (a, w, h) => { const m = a.piece('crane', rect(60, 60, 40, h - 62)); for (let y = 80; y < h; y += 40) m.line(`M60 ${y}l40 30`, 0.4); const j = a.piece('crane', rect(0, 40, w, 30)); for (let x = 20; x < w; x += 40) j.line(`M${x} 40l30 30`, 0.4); a.piece('cab', rect(60, 70, 60, 50)); a.line(`M${w - 60} 70V260`, 0.6); a.piece('hook', `M${w - 74} 260h28v20h-28z`); a.piece('base', rect(30, h - 30, 100, 28)); });
T('digger', 'Digger', 'vehicles', 'digger excavator building site construction', 340, 240, (a, w, h) => { a.piece('tracks', rr(20, h - 60, 220, 56, 28)).line(ell(50, h - 32, 18), 0.4).line(ell(210, h - 32, 18), 0.4); a.piece('body', rect(40, 110, 180, 74)); a.piece('cab', rect(60, 40, 90, 74)); a.piece('windows', rect(74, 52, 62, 46)); a.piece('arm', limb([[200, 130], [290, 60], [320, 150]], [14, 12, 10])); a.piece('bucket', poly([[296, 150], [340, 150], [330, 200], [300, 196]])); });
T('mixer', 'Cement mixer', 'city', 'cement mixer concrete building site', 200, 200, (a, w, h) => { a.piece('frame', rect(30, h - 40, 140, 20)); a.piece('wheel', ell(50, h - 18, 16)); a.piece('drum', smooth([[40, 110], [70, 40], [150, 30], [180, 80], [150, 140], [70, 140]], true, 0.6)).line('M80 48L120 136M110 38L150 130', 0.4); a.piece('frame', rect(96, 140, 12, 30)); });
T('bricks', 'Bricks', 'city', 'bricks building site wall', 160, 90, (a, w, h) => { for (let r2 = 0; r2 < 3; r2++) for (let c = 0; c < 3 - r2; c++) a.piece('bricks', rect(10 + r2 * 22 + c * 48, h - 28 - r2 * 28, 46, 26)); });
T('ladder', 'Ladder', 'city', 'ladder climb building', 100, 300, (a, w, h) => { a.piece('wood', rect(10, 4, 14, h - 6)); a.piece('wood', rect(w - 24, 4, 14, h - 6)); for (let y = 30; y < h; y += 44) a.piece('wood', rect(24, y, w - 48, 10)); });
T('stands', 'Stadium stands', 'city', 'stadium stands crowd football match', 460, 200, (a, w, h) => { for (let i = 0; i < 4; i++) a.piece('stands', rect(0, 20 + i * 44, w, 44)); for (let i = 0; i < 4; i++) for (let x = 20; x < w; x += 34) a.piece('crowd', ell(x + (i % 2) * 17, 16 + i * 44, 12)); });
T('stage', 'Stage', 'city', 'stage rock concert show theatre', 460, 200, (a, w, h) => { a.piece('stage', rect(0, h - 70, w, 68)); a.piece('stage', poly([[0, h - 70], [30, h - 100], [w - 30, h - 100], [w, h - 70]])); a.piece('curtain', `M0 0H120Q90 60 110 ${h - 110}H0Z`); a.piece('curtain', `M${w} 0H${w - 120}Q${w - 90} 60 ${w - 110} ${h - 110}H${w}Z`); a.piece('curtain', `M0 0H${w}V30Q${w / 2} 60 0 30Z`); });
T('goal', 'Football goal', 'sports', 'goal football net soccer match mål', 380, 200, (a, w, h) => { a.piece('net', rect(14, 14, w - 28, h - 16)).line(Array.from({ length: 9 }, (_, i) => `M${30 + i * 38} 14V${h - 2}`).join('') + Array.from({ length: 4 }, (_, i) => `M14 ${40 + i * 40}H${w - 14}`).join(''), 0.3); a.piece('posts', rect(4, 4, w - 8, 14)); a.piece('posts', rect(4, 4, 14, h - 6)); a.piece('posts', rect(w - 18, 4, 14, h - 6)); });

// ── vehicles ───────────────────────────────────────────────────
function wheels(a, xs, y, r) { for (const x of xs) a.piece('wheels', ell(x, y, r)).line(ell(x, y, r * 0.45), 0.4); }
T('car', 'Car', 'vehicles', 'car drive road bil', 300, 150, (a, w, h) => { a.piece('body', `M10 ${h - 30}V${h - 70}Q12 ${h - 84} 40 ${h - 86}L80 ${h - 90}L110 ${h - 140}H210L250 ${h - 92}Q290 ${h - 88} 292 ${h - 60}V${h - 30}Z`); a.piece('windows', poly([[120, h - 128], [158, h - 128], [158, h - 92], [98, h - 92]])); a.piece('windows', poly([[168, h - 128], [204, h - 128], [234, h - 92], [168, h - 92]])); a.piece('lights', rr(272, h - 78, 18, 14, 4)); wheels(a, [76, 230], h - 28, 26); });
T('bus', 'Bus', 'vehicles', 'bus city london double ride buss', 420, 220, (a, w, h) => { a.piece('body', rr(6, 10, w - 12, h - 40, 16)); for (let x = 30; x < w - 60; x += 70) a.piece('windows', rect(x, 30, 56, 50)); a.piece('windows', rect(w - 60, 30, 40, 80)); a.piece('door', rect(w - 120, 96, 50, h - 128)); wheels(a, [80, w - 80], h - 28, 26); });
T('bus-double', 'Double-decker bus', 'vehicles', 'bus double decker london red', 380, 300, (a, w, h) => { a.piece('body', rr(6, 10, w - 12, h - 40, 14)); for (const y of [30, 130]) for (let x = 30; x < w - 30; x += 66) a.piece('windows', rect(x, y, 50, 56)); a.piece('sign', rect(w / 2 - 70, 100, 140, 20)); wheels(a, [76, w - 76], h - 28, 26); });
T('school-bus', 'School bus', 'vehicles', 'school bus yellow kids ride', 420, 220, (a, w, h) => { a.piece('body', `M6 ${h - 40}V30Q6 10 26 10H${w - 90}Q${w - 70} 10 ${w - 66} 40L${w - 60} 90H${w - 10}V${h - 40}Z`); for (let x = 30; x < w - 120; x += 60) a.piece('windows', rect(x, 30, 46, 46)); a.piece('stripe', rect(6, 100, w - 16, 14)); a.piece('sign', rect(60, 126, 200, 26)); wheels(a, [80, w - 90], h - 28, 26); });
T('bike', 'Bike', 'vehicles', 'bike bicycle ride sykkel', 260, 160, (a, w, h) => { wheels(a, [56, 204], h - 50, 46); a.piece('frame', limb([[56, h - 50], [110, 60], [180, 60], [204, h - 50]], [5, 5, 5, 5])); a.piece('frame', limb([[110, 60], [130, h - 50], [180, 60]], [5, 5, 5])); a.piece('seat', rr(92, 36, 44, 14, 7)); a.line('M180 60l12 -30l20 0', 0.8); });
T('scooter', 'Scooter', 'vehicles', 'scooter kick ride sparkesykkel', 200, 200, (a, w, h) => { wheels(a, [30, 170], h - 18, 16); a.piece('board', rr(20, h - 44, 150, 16, 8)); a.piece('pole', limb([[170, h - 30], [150, 30]], [6, 6])); a.piece('pole', rr(120, 18, 64, 14, 7)); });
T('train', 'Train', 'vehicles', 'train engine railway tog steam', 400, 260, (a, w, h) => { a.piece('body', rect(20, 100, 260, 110)); a.piece('cab', rect(240, 40, 140, 170)); a.piece('windows', rect(270, 70, 80, 60)); a.piece('chimney', poly([[60, 100], [50, 40], [110, 40], [100, 100]])); a.piece('front', rr(0, 180, 60, 30, 6)); wheels(a, [80, 180, 300], h - 30, 30); });
T('sailboat', 'Sailboat', 'vehicles', 'boat sail sea fjord båt', 280, 300, (a, w, h) => { a.piece('hull', `M10 ${h - 60}H${w - 10}L${w - 50} ${h - 6}H50Z`); a.piece('mast', rect(136, 20, 10, h - 82)); a.piece('sail', poly([[146, 24], [146, h - 90], [w - 30, h - 90]])); a.piece('sail', poly([[136, 50], [136, h - 90], [40, h - 90]])); });
T('ship', 'Big ship', 'vehicles', 'ship ferry boat sea hurtigruten pirate', 440, 280, (a, w, h) => { a.piece('hull', `M0 ${h - 90}H${w}L${w - 50} ${h - 6}H40Z`); a.piece('cabin', rect(80, 110, 260, 80)); a.piece('cabin', rect(130, 50, 160, 60)); for (let x = 100; x < 330; x += 50) a.piece('windows', ell(x + 14, 150, 13)); a.piece('chimney', rect(240, 6, 40, 46)); });
T('plane', 'Plane', 'vehicles', 'plane aeroplane fly travel fly sky', 380, 200, (a, w, h) => { a.piece('wings', poly([[150, 100], [210, 100], [130, 196], [96, 196]])); a.piece('body', `M10 90Q10 70 40 70H330Q376 76 376 100Q376 124 330 128H40Q10 128 10 108Z`); for (let x = 90; x < 300; x += 40) a.piece('windows', ell(x, 96, 10)); a.piece('wings', poly([[150, 90], [210, 90], [130, 4], [96, 4]])); a.piece('tail', poly([[20, 74], [10, 20], [50, 20], [80, 74]])); });
T('rocket', 'Rocket', 'vehicles', 'rocket space astronaut moon star', 180, 400, (a, w, h) => { a.piece('fins', poly([[40, h - 140], [4, h - 40], [50, h - 70]])); a.piece('fins', poly([[w - 40, h - 140], [w - 4, h - 40], [w - 50, h - 70]])); a.piece('body', `M40 ${h - 60}V150Q40 50 ${w / 2} 6Q${w - 40} 50 ${w - 40} 150V${h - 60}Z`); a.piece('windows', ell(w / 2, 170, 30)); a.piece('flame', `M60 ${h - 60}Q${w / 2} ${h + 10} ${w - 60} ${h - 60}Z`); });
T('truck', 'Lorry', 'vehicles', 'lorry truck delivery road', 400, 220, (a, w, h) => { a.piece('box', rect(10, 20, 250, 150)); a.piece('cab', `M262 70H340L380 120V170H262Z`); a.piece('windows', poly([[280, 84], [334, 84], [362, 120], [280, 120]])); wheels(a, [70, 200, 330], h - 30, 28); });
T('helicopter', 'Helicopter', 'vehicles', 'helicopter fly sky rescue', 360, 220, (a, w, h) => { a.piece('body', ell(220, 120, 90, 60)); a.piece('windows', `M240 80Q300 84 304 120H240Z`); a.piece('tail', poly([[134, 110], [20, 100], [20, 124], [140, 140]])); a.piece('blades', rect(80, 30, 280, 12)); a.piece('blades', rect(214, 40, 12, 24)); a.line('M180 180v24M260 180v24M150 204h150', 0.8); });
T('tractor', 'Tractor', 'vehicles', 'tractor farm field', 320, 240, (a, w, h) => { a.piece('body', rect(110, 110, 190, 70)); a.piece('cab', rect(30, 40, 120, 140)); a.piece('windows', rect(50, 56, 80, 60)); a.piece('chimney', rect(240, 60, 14, 50)); wheels(a, [80], h - 62, 58); wheels(a, [260], h - 34, 32); });
T('rickshaw', 'Auto rickshaw', 'vehicles', 'rickshaw auto chennai india tuk tuk', 300, 240, (a, w, h) => { a.piece('roof', `M30 40Q150 10 270 40V60H30Z`); a.piece('body', `M30 60H200L270 110V190H30Z`); a.piece('windows', poly([[210, 70], [260, 110], [210, 110]])); a.piece('seat', rect(50, 110, 120, 30)); wheels(a, [70, 230], h - 30, 26); });
T('carpet', 'Flying carpet', 'vehicles', 'carpet flying magic aladdin agrabah', 320, 120, (a, w, h) => { const c = a.piece('carpet', `M10 70Q80 40 160 60Q240 80 310 50L300 90Q230 120 160 100Q80 80 20 110Z`); c.line('M30 80Q90 56 160 74Q236 92 296 66', 0.4); for (const x of [10, 20]) a.line(`M${x} ${x === 10 ? 70 : 110}l-10 10`, 0.5); });
T('submarine', 'Submarine', 'vehicles', 'submarine underwater sea ocean', 320, 180, (a, w, h) => { a.piece('body', `M30 110Q30 60 120 60H240Q300 60 300 110Q300 160 240 160H120Q30 160 30 110Z`); a.piece('tower', rect(140, 20, 80, 44)); for (const x of [120, 180, 240]) a.piece('windows', ell(x, 110, 16)); a.piece('fins', poly([[30, 110], [4, 80], [4, 140]])); });

// ── home and school ────────────────────────────────────────────
T('table', 'Table', 'home', 'table kitchen eat dinner bord', 260, 150, (a, w, h) => { a.piece('wood', rect(0, 20, w, 20)); for (const x of [16, w - 32]) a.piece('wood', rect(x, 40, 16, h - 42)); });
T('chair', 'Chair', 'home', 'chair sit kitchen stol', 120, 200, (a, w, h) => { a.piece('wood', rect(14, 4, 14, h * 0.55)); a.piece('wood', rect(14, 10, w - 40, 50)); a.piece('wood', rect(10, h * 0.52, w - 20, 16)); for (const x of [14, w - 28]) a.piece('wood', rect(x, h * 0.52 + 16, 14, h * 0.48 - 18)); });
T('bed', 'Bed', 'home', 'bed sleep bedroom night seng', 340, 200, (a, w, h) => { a.piece('wood', rect(0, 20, 30, h - 22)); a.piece('wood', rect(w - 24, 80, 24, h - 82)); a.piece('mattress', rect(20, 100, w - 40, 50)); a.piece('pillow', rr(36, 70, 90, 40, 18)); a.piece('blanket', `M120 96H${w - 26}V160H120Q110 130 120 96Z`).line(`M140 120H${w - 40}`, 0.3); });
T('sofa', 'Sofa', 'home', 'sofa couch living room sit', 340, 180, (a, w, h) => { a.piece('sofa', rr(20, 20, w - 40, 100, 20)); a.piece('sofa', rr(0, 70, 50, 90, 16)); a.piece('sofa', rr(w - 50, 70, 50, 90, 16)); a.piece('cushions', rect(48, 100, (w - 96) / 2, 50)); a.piece('cushions', rect(w / 2, 100, (w - 96) / 2, 50)); for (const x of [20, w - 36]) a.piece('legs', rect(x, 160, 16, 18)); });
T('lamp', 'Lamp', 'home', 'lamp light living room', 120, 260, (a, w, h) => { a.piece('shade', poly([[20, 100], [36, 10], [84, 10], [100, 100]])); a.piece('pole', rect(54, 100, 12, h - 120)); a.piece('pole', ell(60, h - 12, 40, 10)); });
T('tv', 'TV', 'home', 'tv television watch film living room', 280, 220, (a, w, h) => { a.piece('frame', rr(10, 10, w - 20, 160, 10)); a.piece('screen', rect(26, 26, w - 52, 128)); a.piece('stand', poly([[w / 2 - 20, 170], [w / 2 + 20, 170], [w / 2 + 50, h - 4], [w / 2 - 50, h - 4]])); });
T('bookshelf', 'Bookshelf', 'home', 'books bookshelf library read reading shelf', 240, 300, (a, w, h) => { a.piece('wood', rect(0, 0, w, h)); const r2 = rng(5); for (let s = 0; s < 3; s++) { const y = 14 + s * 96; a.piece('back', rect(14, y, w - 28, 80)); let x = 18; while (x < w - 40) { const bw = 14 + Math.floor(r2() * 14); const bh = 50 + Math.floor(r2() * 26); a.piece(`books${(s + Math.floor(x)) % 3 + 1}`, rect(x, y + 80 - bh, bw, bh)); x += bw + 2; } } });
T('desk', 'Desk', 'home', 'desk school homework write', 300, 180, (a, w, h) => { a.piece('wood', rect(0, 30, w, 20)); a.piece('wood', rect(10, 50, 90, h - 52)); a.piece('drawer', rect(20, 64, 70, 40)).line('M48 84h14', 0.6); a.piece('wood', rect(w - 26, 50, 16, h - 52)); });
T('blackboard', 'Blackboard', 'home', 'board blackboard school class teacher tavle', 360, 240, (a, w, h) => { a.piece('frame', rect(0, 0, w, h - 30)); a.piece('board', rect(16, 16, w - 32, h - 62)); a.piece('frame', rect(20, h - 34, w - 40, 14)); a.line(`M50 60h80M50 100h120M200 70l20 20l20 -20`, 0.5); });
T('backpack', 'Backpack', 'home', 'backpack bag school sekk', 140, 180, (a, w, h) => { a.line('M40 40Q70 0 100 40', 1.2); a.piece('bag', rr(14, 30, w - 28, h - 34, 26)); a.piece('pocket', rr(30, 100, w - 60, 60, 12)).line(`M30 120h${w - 60}`, 0.4); });
T('book', 'Book', 'home', 'book read story diary notebook bok', 160, 120, (a, w, h) => { a.piece('cover', `M${w / 2} 20Q40 4 6 16V${h - 6}Q40 ${h - 16} ${w / 2} ${h - 2}Q${w - 40} ${h - 16} ${w - 6} ${h - 6}V16Q${w - 40} 4 ${w / 2} 20Z`).line(`M${w / 2} 20V${h - 2}M20 40Q40 34 64 40M20 60Q40 54 64 60M96 40Q120 34 140 40M96 60Q120 54 140 60`, 0.4); });
T('notebook', 'Diary notebook', 'home', 'diary notebook wimpy greg gregory journal write', 140, 180, (a, w, h) => { const c = a.piece('cover', rr(10, 6, w - 20, h - 12, 6)); for (let y = 40; y < h - 20; y += 22) c.line(`M30 ${y}H${w - 26}`, 0.35); a.piece('spine', rect(10, 6, 20, h - 12)); a.piece('label', rr(44, 24, w - 70, 30, 4)); });
T('pencil', 'Pencil', 'home', 'pencil draw write school', 240, 50, (a, w, h) => { a.piece('wood', poly([[40, 10], [w - 40, 10], [w - 40, h - 10], [40, h - 10]])); a.piece('tip', poly([[40, 10], [4, h / 2], [40, h - 10]])); a.piece('rubber', rr(w - 40, 10, 34, h - 20, 6)); });
T('clock', 'Clock', 'home', 'clock time wall', 140, 140, (a, w, h) => { a.piece('frame', ell(w / 2, h / 2, 64)); a.piece('face', ell(w / 2, h / 2, 50)).line(`M${w / 2} ${h / 2}V${h / 2 - 34}M${w / 2} ${h / 2}h24`, 0.8); });
T('plant-pot', 'Plant', 'home', 'plant pot flower house', 140, 200, (a, w, h) => { a.piece('leaves', `M70 120Q20 100 30 40Q60 70 70 120Z`); a.piece('leaves', `M70 120Q120 100 116 30Q80 70 70 120Z`); a.piece('leaves', `M70 120Q60 60 74 10Q90 60 70 120Z`); a.piece('pot', poly([[24, 116], [116, 116], [100, h - 2], [40, h - 2]])); a.piece('pot', rect(18, 110, 104, 20)); });
T('teddy', 'Teddy bear', 'home', 'teddy bear toy gift shop present', 150, 170, (a, w, h) => { a.piece('fur', ell(w / 2, 116, 46, 50)); for (const x of [26, w - 26]) a.piece('fur', ell(x, 104, 16, 22)); for (const x of [44, w - 44]) a.piece('fur', ell(x, 158, 20, 12)); a.piece('fur', ell(w / 2, 52, 38, 36)); for (const x of [44, w - 44]) a.piece('fur', ell(x, 22, 13)); a.piece('belly', ell(w / 2, 120, 26, 30)); a.dot(ell(62, 46, 3.5)).dot(ell(88, 46, 3.5)).dot(ell(75, 60, 5, 4)); });
T('lamp-magic', 'Magic lamp', 'home', 'lamp magic genie aladdin wish agrabah', 220, 130, (a, w, h) => { a.piece('lamp', `M20 50Q40 30 60 60Q100 110 150 80L210 40Q190 70 170 100Q130 126 80 120Q40 116 30 90Z`); a.piece('lamp', ell(110, 66, 30, 14)); a.piece('lid', `M90 56Q110 20 130 56Z`); a.piece('handle', `M30 90Q0 80 6 60Q12 46 30 60`); });
T('trophy', 'Trophy cup', 'sports', 'trophy cup win champion football prize', 160, 200, (a, w, h) => { a.piece('cup', `M30 10H130V60Q130 120 80 124Q30 120 30 60Z`); a.piece('handles', `M30 30Q0 30 6 60Q14 84 36 84V72Q20 70 18 58Q18 44 30 44Z`); a.piece('handles', `M130 30Q160 30 154 60Q146 84 124 84V72Q140 70 142 58Q142 44 130 44Z`); a.piece('stem', rect(68, 124, 24, 34)); a.piece('base', rr(36, 156, 88, 36, 6)); });
T('present', 'Present', 'food', 'present gift birthday party box christmas jul gave', 150, 150, (a, w, h) => { a.piece('box', rect(14, 50, w - 28, h - 52)); a.piece('ribbon', rect(w / 2 - 12, 50, 24, h - 52)); a.piece('lid', rect(6, 36, w - 12, 26)); a.piece('ribbon', `M${w / 2} 36Q30 0 40 30Q50 40 ${w / 2} 36Q${w - 30} 0 ${w - 40} 30Q${w - 50} 40 ${w / 2} 36Z`); });

// ── food and party ─────────────────────────────────────────────
T('cake', 'Birthday cake', 'food', 'cake birthday party candles kake', 220, 200, (a, w, h) => { a.piece('plate', ell(w / 2, h - 12, w / 2 - 4, 12)); a.piece('cake', rect(20, 100, w - 40, h - 114)); a.piece('icing', `M20 100Q20 80 ${w / 2} 80Q${w - 20} 80 ${w - 20} 100Q${w - 40} 130 ${w - 60} 106Q${w / 2} 136 80 106Q50 130 20 100Z`); for (const x of [60, 110, 160]) { a.piece('candles', rect(x - 6, 40, 12, 46)); a.piece('flames', `M${x} 18Q${x + 12} 32 ${x} 40Q${x - 12} 32 ${x} 18Z`); } });
T('cupcake', 'Cupcake', 'food', 'cupcake cake party sweet', 110, 130, (a, w, h) => { a.piece('case', poly([[12, 64], [98, 64], [86, h - 2], [24, h - 2]])).line('M34 64l4 64M55 64v64M76 64l-4 64', 0.4); a.piece('icing', blob(55, 48, 46, 30, 7, 0.15, 3)); a.piece('cherry', ell(55, 16, 12)); });
T('icecream', 'Ice cream', 'food', 'ice cream cone summer sweet is', 100, 200, (a, w, h) => { a.piece('cone', poly([[14, 84], [86, 84], [50, h - 2]])).line('M24 100l40 40M40 90l40 40M76 100l-40 40M60 90l-34 34', 0.35); a.piece('scoop1', blob(50, 70, 40, 28, 7, 0.12, 2)); a.piece('scoop2', blob(50, 32, 32, 26, 7, 0.12, 6)); });
T('pizza', 'Pizza', 'food', 'pizza food dinner slice', 200, 200, (a, w, h) => { a.piece('crust', ell(w / 2, h / 2, 94)); a.piece('cheese', ell(w / 2, h / 2, 78)).line(`M${w / 2} 22V${h - 22}M22 ${h / 2}H${w - 22}M44 44L156 156M156 44L44 156`, 0.4); for (const [x, y] of [[70, 70], [130, 80], [80, 130], [130, 136], [100, 104]]) a.piece('toppings', ell(x, y, 11)); });
T('apple', 'Apple', 'food', 'apple fruit eple', 90, 100, (a, w, h) => { a.piece('apple', `M45 24Q10 10 8 50Q8 96 45 96Q82 96 82 50Q80 10 45 24Z`); a.piece('leaf', `M46 22Q50 4 70 6Q64 20 46 22Z`); a.line('M45 24V8', 0.8); });
T('banana', 'Banana', 'food', 'banana fruit', 140, 80, (a, w, h) => { a.piece('banana', `M10 20Q30 70 90 66Q120 62 134 40L128 34Q110 50 86 50Q40 48 22 12Z`); });
T('watermelon', 'Watermelon', 'food', 'watermelon fruit summer slice', 160, 100, (a, w, h) => { a.piece('rind', `M4 10H156Q150 96 80 96Q10 96 4 10Z`); a.piece('flesh', `M18 10H142Q136 80 80 80Q24 80 18 10Z`); for (const [x, y] of [[50, 30], [80, 46], [110, 30], [66, 60], [96, 62]]) a.dot(ell(x, y, 3, 5)); });
T('sandwich', 'Sandwich', 'food', 'sandwich lunch bread food', 160, 110, (a, w, h) => { a.piece('bread', rr(6, 60, w - 12, 36, 10)); a.piece('filling', `M10 56Q40 46 80 58Q120 46 150 56V68H10Z`); a.piece('bread', rr(6, 20, w - 12, 40, 14)); });
T('balloons', 'Balloons', 'food', 'balloons party birthday celebrate', 200, 300, (a, w, h) => { a.line('M70 140Q90 220 100 296M130 120Q110 220 100 296M100 80V296', 0.6); a.piece('balloon1', ell(66, 100, 46, 56)); a.piece('balloon2', ell(140, 80, 46, 56)); a.piece('balloon3', ell(100, 60, 46, 56)); });
T('party-hat', 'Party hat', 'food', 'party hat birthday celebrate', 110, 130, (a, w, h) => { a.piece('hat', poly([[10, h - 10], [w / 2, 20], [w - 10, h - 10]])).line(`M30 ${h - 40}L${w - 26} ${h - 20}M44 ${h - 76}L${w - 40} ${h - 56}`, 0.4); a.piece('pompom', blob(w / 2, 16, 16, 14, 7, 0.25, 2)); });
T('popcorn', 'Popcorn', 'food', 'popcorn circus cinema film snack', 120, 160, (a, w, h) => { a.piece('popcorn', blob(60, 44, 54, 34, 9, 0.22, 3)); const b = a.piece('box', poly([[10, 50], [110, 50], [96, h - 2], [24, h - 2]])); b.line('M40 50l4 108M60 50v108M80 50l-4 108', 0.4); });
T('candy', 'Lollipop', 'food', 'lollipop candy sweet circus', 100, 220, (a, w, h) => { a.piece('stick', rect(w / 2 - 4, 90, 8, h - 92)); a.piece('candy', ell(w / 2, 52, 46)).line(`M${w / 2} 52m-30 0a30 30 0 1 1 30 30a18 18 0 1 1 -14 -20`, 0.5); });
T('fruit-basket', 'Fruit basket', 'food', 'fruit basket grocery shop market', 200, 150, (a, w, h) => { for (const [x, y, g] of [[50, 50, 'apples'], [100, 40, 'oranges'], [150, 52, 'apples']]) a.piece(g, ell(x, y, 26)); const b = a.piece('basket', `M10 70H${w - 10}L${w - 30} ${h - 2}H30Z`); b.line(`M20 96H${w - 20}M26 120H${w - 26}`, 0.4); });

// ── sports and music ───────────────────────────────────────────
T('football', 'Football', 'sports', 'football ball soccer kick fotball', 100, 100, (a, w, h) => { a.piece('ball', ell(50, 50, 44)); a.piece('patches', poly([[50, 32], [66, 44], [60, 62], [40, 62], [34, 44]])); for (const [x, y] of [[50, 8], [90, 40], [76, 86], [24, 86], [10, 40]]) a.line(`M${50 + (x - 50) * 0.42} ${50 + (y - 50) * 0.42}L${50 + (x - 50) * 0.92} ${50 + (y - 50) * 0.92}`, 0.5); });
T('bow', 'Bow and arrow', 'sports', 'bow arrow archery maya target', 140, 280, (a, w, h) => { a.piece('bow', `M40 10Q140 140 40 270L52 266Q124 140 52 14Z`); a.line('M44 12V268', 0.5); a.piece('arrow', rect(20, 136, 120, 8)); a.piece('feathers', poly([[20, 132], [0, 124], [8, 140], [0, 156], [20, 148]])); a.piece('tip', poly([[134, 128], [140, 128], [156, 140], [140, 152], [134, 152]])); });
T('target', 'Archery target', 'sports', 'target archery bow arrow bullseye', 240, 280, (a, w, h) => { a.line(`M60 120L20 ${h}M180 120L220 ${h}M120 200V${h}`, 1.2); for (let i = 0; i < 5; i++) a.piece(`ring${i + 1}`, ell(120, 110, 104 - i * 20)); });
T('hockey-stick', 'Hockey stick', 'sports', 'hockey stick ice ducks puck', 120, 300, (a, w, h) => { a.piece('stick', `M80 4H96L64 ${h - 50}L110 ${h - 40}V${h - 6}L30 ${h - 14}L50 ${h - 60}Z`); a.piece('tape', poly([[80, 20], [96, 20], [92, 60], [76, 60]])); a.piece('puck', ell(24, h - 14, 22, 8)); });
T('skates', 'Ice skates', 'sports', 'skates ice skating rink hockey', 160, 140, (a, w, h) => { a.piece('boot', `M30 10H80V70Q130 72 136 100V110H24Z`).line('M40 30h30M40 46h30', 0.4); a.piece('blade', rect(14, 112, 132, 10)); a.line('M30 112v-4M130 112v-4', 0.8); });
T('medal', 'Medal', 'sports', 'medal gold winner prize champion', 110, 180, (a, w, h) => { a.piece('ribbon', poly([[20, 0], [50, 0], [64, 90], [44, 100]])); a.piece('ribbon', poly([[90, 0], [60, 0], [46, 90], [66, 100]])); a.piece('medal', ell(55, 130, 40)).line(ell(55, 130, 28), 0.4); });
T('guitar', 'Guitar', 'sports', 'guitar music rock band school of rock', 140, 320, (a, w, h) => { a.piece('neck', rect(62, 10, 16, 190)); a.piece('head', rr(54, 0, 32, 40, 6)); a.piece('body', `M70 180Q30 170 20 210Q14 240 30 260Q10 300 70 314Q130 300 110 260Q126 240 120 210Q110 170 70 180Z`); a.piece('hole', ell(70, 246, 18)); a.line('M66 40V290M70 40V290M74 40V290', 0.3); });
T('drums', 'Drums', 'sports', 'drums music rock band', 260, 220, (a, w, h) => { a.piece('drum', `M60 100H200V190Q130 210 60 190Z`); a.piece('top', ell(130, 100, 70, 16)); a.piece('cymbal', ell(40, 50, 40, 8)); a.line('M40 58V200', 0.7); a.piece('drum', rr(190, 60, 60, 60, 10)); a.line('M90 60l40 30M170 60l-40 30', 1); });
T('microphone', 'Microphone', 'sports', 'microphone sing music rock star karaoke', 80, 260, (a, w, h) => { a.piece('mic', ell(40, 34, 26, 30)).line('M18 30h44M20 44h40', 0.4); a.piece('handle', poly([[28, 60], [52, 60], [46, 140], [34, 140]])); a.line('M40 140V250M14 250h52', 1); });
T('piano', 'Keyboard', 'sports', 'piano keyboard music keys', 300, 120, (a, w, h) => { a.piece('frame', rect(0, 0, w, h)); a.piece('keys', rect(10, 30, w - 20, 80)); for (let x = 10 + 28; x < w - 10; x += 28) a.line(`M${x} 30V110`, 0.4); for (let x = 30; x < w - 20; x += 28) if ((x / 28 | 0) % 7 !== 2) a.dot(rect(x, 30, 14, 46)); });
T('speaker', 'Big speaker', 'sports', 'speaker loud music rock concert', 160, 220, (a, w, h) => { a.piece('box', rr(10, 4, w - 20, h - 8, 10)); a.piece('cone', ell(80, 150, 48)).line(ell(80, 150, 22), 0.4); a.piece('cone', ell(80, 56, 26)); });
T('spotlight', 'Spotlight', 'sports', 'spotlight light stage show circus', 160, 160, (a, w, h) => { a.piece('light', poly([[20, 20], [100, 20], [120, 90], [0, 90]])); a.piece('beam', poly([[0, 90], [120, 90], [160, 160], [-30 + 30, 160]])); });
T('ticket', 'Golden ticket', 'sports', 'ticket circus show cinema golden', 200, 100, (a, w, h) => { a.piece('ticket', `M10 10H190V36A14 14 0 0 0 190 64V90H10V64A14 14 0 0 0 10 36Z`).line('M150 10V90', 0.4).line('M40 40h80M40 60h60', 0.5); });
T('trapeze', 'Trapeze', 'sports', 'trapeze circus swing acrobat', 160, 300, (a, w, h) => { a.line('M30 0L40 270M130 0L120 270', 1); a.piece('bar', rr(30, 266, 100, 14, 7)); });
T('flag', 'Flag', 'sports', 'flag norway adventure finish castle pole', 160, 300, (a, w, h) => { a.piece('pole', rect(10, 10, 12, h - 12)); a.piece('pole', ell(16, 10, 10)); a.piece('flag', `M22 24Q70 4 150 34L148 120Q70 96 22 116Z`); });
T('skis', 'Skis', 'sports', 'skis ski snow alps norway winter', 120, 300, (a, w, h) => { a.piece('skis', `M20 ${h}V40Q20 4 36 6V${h}Z`); a.piece('skis', `M70 ${h}V40Q70 4 86 6V${h}Z`); a.line('M100 20V290M100 270l-8 20M110 20V290', 0.8); });
T('sandcastle', 'Sandcastle', 'sports', 'sandcastle beach sand bucket summer', 220, 180, (a, w, h) => { a.piece('sand', poly([[10, h], [30, 90], [190, 90], [210, h]])); for (const x of [34, 154]) a.piece('sand', poly([[x, 96], [x, 40], [x + 8, 40], [x + 8, 50], [x + 15, 50], [x + 15, 40], [x + 23, 40], [x + 23, 50], [x + 32, 50], [x + 32, 40], [x + 32, 96]])); a.piece('flag', poly([[110, 30], [140, 40], [110, 50]])); a.line('M110 30V90', 0.7); });
T('umbrella', 'Beach umbrella', 'sports', 'umbrella beach sun summer parasol', 260, 300, (a, w, h) => { a.piece('pole', rect(w / 2 - 5, 80, 10, h - 82)); const u = a.piece('umbrella', `M6 100Q${w / 2} -40 ${w - 6} 100Q${w * 0.84} 84 ${w * 0.67} 100Q${w / 2} 84 ${w * 0.33} 100Q${w * 0.16} 84 6 100Z`); u.line(`M${w / 2} 30L${w * 0.33} 100M${w / 2} 30L${w * 0.67} 100M${w / 2} 30V100`, 0.4); });
T('bucket', 'Bucket and spade', 'sports', 'bucket spade beach sand', 160, 140, (a, w, h) => { a.piece('bucket', poly([[10, 40], [100, 40], [90, h - 2], [20, h - 2]])); a.line('M10 40Q55 0 100 40', 0.8); a.piece('spade', `M120 10h10V80h12L136 130H112L106 80h14Z`); });

// ── worlds: extra themed pieces ───────────────────────────────
T('crowd', 'Crowd', 'people', 'crowd people fans audience many', 420, 160, (a, w, h) => { for (let row = 0; row < 2; row++) for (let i = 0; i < 6; i++) { const x = 34 + i * 70 + row * 34; const y = 50 + row * 50; a.piece('people', `M${x - 30} ${h}V${y + 50}Q${x - 30} ${y + 26} ${x} ${y + 26}Q${x + 30} ${y + 26} ${x + 30} ${y + 50}V${h}Z`); a.piece('heads', ell(x, y + 6, 19)); } });
T('cage', 'Lion cage', 'city', 'cage circus lion animals', 260, 220, (a, w, h) => { a.piece('cage', rect(10, 30, w - 20, h - 70)).line(Array.from({ length: 8 }, (_, i) => `M${36 + i * 28} 30V${h - 40}`).join(''), 0.8); a.piece('roof', poly([[0, 34], [w / 2, 4], [w, 34]])); wheels(a, [50, w - 50], h - 20, 20); });
T('podium', 'Circus drum', 'city', 'circus drum podium stand show', 180, 130, (a, w, h) => { a.piece('drum', `M20 30V110Q90 130 160 110V30Z`).line('M20 30L60 112M60 30L100 120M100 30L140 116M140 30L160 70', 0.4); a.piece('top', ell(90, 30, 70, 18)); });
T('vase', 'Big vase', 'home', 'vase pot agrabah market jar', 120, 180, (a, w, h) => { a.piece('vase', `M40 10H80V30Q116 60 110 110Q104 166 60 172Q16 166 10 110Q4 60 40 30Z`).line('M20 90Q60 104 100 90M24 120Q60 134 96 120', 0.4); });
T('rink-boards', 'Rink boards', 'city', 'rink ice hockey boards ducks', 460, 110, (a, w, h) => { a.piece('boards', rect(0, 30, w, h - 30)); a.piece('glass', rect(0, 0, w, 30)).line(`M115 0V30M230 0V30M345 0V30`, 0.4); a.piece('stripe', rect(0, h - 22, w, 12)); });
T('net-hockey', 'Hockey goal', 'sports', 'hockey goal net ice rink', 240, 160, (a, w, h) => { a.piece('net', `M20 ${h}V40Q120 0 220 40V${h}Z`).line(Array.from({ length: 7 }, (_, i) => `M${40 + i * 28} 30V${h}`).join('') + 'M20 80H220M20 120H220', 0.3); a.piece('posts', `M14 ${h}V36Q120 -6 226 36V${h}H214V44Q120 8 26 44V${h}Z`); });
T('coin-chest', 'Treasure chest', 'home', 'treasure chest gold coins pirate hunt', 220, 180, (a, w, h) => { a.piece('chest', rect(14, 80, w - 28, h - 82)).line(`M14 110H${w - 14}`, 0.4); a.piece('lid', `M14 84V60Q14 20 ${w / 2} 20Q${w - 14} 20 ${w - 14} 60V84Z`); a.piece('lock', rr(w / 2 - 16, 90, 32, 30, 6)); for (const [x, y] of [[60, 74], [90, 66], [130, 70], [160, 76]]) a.piece('coins', ell(x, y, 14, 7)); });
T('map', 'Treasure map', 'home', 'map treasure hunt pirate x', 220, 160, (a, w, h) => { a.piece('paper', `M10 20Q40 6 70 20Q110 6 150 20Q190 6 210 20V140Q180 154 150 140Q110 154 70 140Q40 154 10 140Z`); a.line('M40 110Q70 60 110 90T180 50', 0.5).line('M170 40l20 20M190 40l-20 20', 0.8); });
T('key', 'Key', 'home', 'key door lock treasure', 160, 80, (a, w, h) => { a.piece('key', `M10 40A30 30 0 1 0 70 40A30 30 0 1 0 10 40ZM70 34H150V46H136V60H120V46H70Z`).line(ell(40, 40, 12), 0.5); });
T('magnifier', 'Magnifying glass', 'home', 'magnifying glass clue detective search', 160, 160, (a, w, h) => { a.piece('handle', limb([[100, 100], [150, 150]], [10, 10])); a.piece('frame', ell(64, 64, 56)); a.piece('glass', ell(64, 64, 42)); });
T('planet', 'Planet', 'sky', 'planet space saturn ring star', 220, 160, (a, w, h) => { a.piece('ring', `M10 96Q${w / 2} 30 ${w - 10} 70Q${w / 2} 140 10 96Z`); a.piece('planet', ell(w / 2, 80, 56)).line(`M${w / 2 - 50} 64Q${w / 2} 74 ${w / 2 + 52} 62M${w / 2 - 54} 90Q${w / 2} 100 ${w / 2 + 54} 88`, 0.4); a.piece('ring', `M${w / 2 - 70} 92Q${w / 2} 122 ${w / 2 + 80} 76L${w / 2 + 90} 74Q${w / 2} 132 ${w / 2 - 80} 96Z`); });

// ── Christmas ──────────────────────────────────────────────────
T('xmas-tree', 'Christmas tree', 'christmas', 'christmas tree juletre jul fir decorations star baubles', 280, 420, (a, w, h) => {
  a.piece('pot', poly([[w / 2 - 44, h - 70], [w / 2 + 44, h - 70], [w / 2 + 34, h - 2], [w / 2 - 34, h - 2]]));
  a.piece('trunk', rect(w / 2 - 14, h - 90, 28, 24));
  for (let i = 0; i < 4; i++) { const y0 = 46 + i * 70; const y1 = y0 + 120; const hw = w * (0.16 + i * 0.1); a.piece('leaves', `M${w / 2} ${y0}L${w / 2 + hw} ${y1}Q${w / 2 + hw * 0.4} ${y1 - 12} ${w / 2} ${y1 - 4}Q${w / 2 - hw * 0.4} ${y1 - 12} ${w / 2 - hw} ${y1}Z`); }
  a.piece('lights', `M${w * 0.32} 150Q${w / 2} 175 ${w * 0.66} 140L${w * 0.68} 146Q${w / 2} 184 ${w * 0.3} 157ZM${w * 0.22} 238Q${w / 2} 268 ${w * 0.76} 226L${w * 0.78} 232Q${w / 2} 276 ${w * 0.2} 245Z`);
  [[0.4, 130], [0.6, 170], [0.3, 210], [0.7, 250], [0.45, 280], [0.25, 300], [0.8, 310], [0.58, 230]].forEach(([x, y], i) => a.piece(`baubles${i % 3 + 1}`, ell(w * x, y, 13)));
  const st = []; for (let i = 0; i < 10; i++) { const ang = -Math.PI / 2 + (i / 10) * Math.PI * 2; const r = i % 2 ? 13 : 30; st.push([w / 2 + Math.cos(ang) * r, 36 + Math.sin(ang) * r]); } a.piece('star', poly(st));
});
T('snowman', 'Snowman', 'christmas', 'snowman snømann snow winter christmas jul', 200, 300, (a, w, h) => {
  a.piece('snow', ell(w / 2, h - 70, 72, 66)); a.piece('snow', ell(w / 2, h - 170, 54, 50)).dot(ell(w / 2, h - 185, 5)).dot(ell(w / 2, h - 160, 5));
  a.piece('scarf', `M${w / 2 - 50} ${h - 215}Q${w / 2} ${h - 200} ${w / 2 + 50} ${h - 215}L${w / 2 + 48} ${h - 198}Q${w / 2} ${h - 184} ${w / 2 - 48} ${h - 198}Z`); a.piece('scarf', rect(w / 2 + 18, h - 205, 18, 52));
  a.piece('snow', ell(w / 2, h - 248, 40, 38)).dot(ell(w / 2 - 13, h - 256, 4.5)).dot(ell(w / 2 + 13, h - 256, 4.5)).line(`M${w / 2 - 14} ${h - 236}q14 10 28 0`, 0.5);
  a.piece('nose', poly([[w / 2, h - 250], [w / 2 + 34, h - 244], [w / 2, h - 240]]));
  a.piece('hat', rect(w / 2 - 28, h - 320 + 20, 56, 26)); a.piece('hat', rect(w / 2 - 42, h - 280, 84, 10));
  a.line(`M${w / 2 - 54} ${h - 170}L${w / 2 - 96} ${h - 206}M${w / 2 - 80} ${h - 192}l-8 -18M${w / 2 + 54} ${h - 170}L${w / 2 + 96} ${h - 206}M${w / 2 + 80} ${h - 192}l10 -16`, 1);
});
T('reindeer', 'Reindeer', 'christmas', 'reindeer reinsdyr rudolph santa sleigh christmas jul', 280, 280, (a, w, h) => {
  const by = 160; for (const x of [70, 96]) a.piece('fur', rr(x - 10, by + 20, 20, h - by - 22, 10));
  a.piece('fur', smooth([[50, by + 10], [70, by - 24], [180, by - 26], [208, by], [200, by + 34], [70, by + 36]], true, 0.6)); a.line('M48 150q-16 -6 -14 -20', 0.8);
  for (const x of [168, 190]) a.piece('fur', rr(x - 10, by + 20, 20, h - by - 22, 10));
  a.piece('fur', smooth([[190, by - 10], [210, 70], [238, 58], [266, 80], [262, 98], [232, 100], [214, by]], true, 0.5)).dot(ell(236, 76, 4));
  a.piece('nose', ell(266, 92, 9));
  a.piece('antlers', `M222 62L214 30L204 14L212 12L220 26L222 8L230 8L228 30L236 18L242 22L232 40L234 62Z`); a.piece('antlers', `M244 64L252 34L262 22L268 28L258 40L270 34L272 42L258 50L252 68Z`);
  a.piece('collar', `M196 104Q214 116 236 108L238 120Q214 130 194 116Z`).dot(ell(214, 126, 5));
});
T('sleigh', 'Santa\'s sleigh', 'christmas', 'sleigh santa presents christmas jul slede', 380, 220, (a, w, h) => {
  a.line(`M20 ${h - 14}H${w - 40}Q${w - 6} ${h - 14} ${w - 10} ${h - 50}`, 1.4); a.line(`M80 ${h - 50}V${h - 14}M${w - 110} ${h - 50}V${h - 14}`, 1);
  a.piece('sacks', blob(130, 70, 70, 50, 7, 0.15, 3)); a.piece('present', rect(60, 70, 60, 50)); a.piece('ribbon', rect(84, 70, 12, 50));
  a.piece('sleigh', `M30 ${h - 50}Q10 ${h - 140} 50 ${h - 150}L60 ${h - 110}H${w - 120}Q${w - 60} ${h - 110} ${w - 50} ${h - 170}Q${w - 20} ${h - 150} ${w - 40} ${h - 80}Q${w - 60} ${h - 50} ${w - 110} ${h - 50}Z`).line(`M70 ${h - 90}H${w - 90}`, 0.5);
});
T('present-pile', 'Pile of presents', 'christmas', 'presents gifts julegaver christmas jul birthday', 280, 200, (a, w, h) => {
  for (const [x, y, ww, hh, i] of [[20, 70, 110, 128, 1], [120, 110, 90, 88, 2], [180, 40, 90, 158, 3]]) { a.piece(`box${i}`, rect(x, y, ww, hh)); a.piece('ribbon', rect(x + ww / 2 - 8, y, 16, hh)); a.piece('ribbon', rect(x, y + hh * 0.35, ww, 14)); a.piece('ribbon', `M${x + ww / 2} ${y}Q${x + ww / 2 - 30} ${y - 26} ${x + ww / 2 - 20} ${y - 2}ZM${x + ww / 2} ${y}Q${x + ww / 2 + 30} ${y - 26} ${x + ww / 2 + 20} ${y - 2}Z`); }
});
T('stocking', 'Stocking', 'christmas', 'stocking sock christmas jul fireplace', 120, 180, (a, w, h) => { a.piece('sock', `M24 30H86V110Q86 120 96 128Q112 142 104 160Q94 176 70 168L30 150Q14 140 24 120Z`); a.piece('trim', rr(16, 8, 80, 30, 8)); a.line('M30 110q20 6 40 0', 0.4); });
T('candy-cane', 'Candy cane', 'christmas', 'candy cane sweet christmas jul', 90, 200, (a, w, h) => { a.piece('cane', `M30 ${h - 4}V60Q30 14 60 14Q86 14 86 46V58H70V46Q70 30 60 30Q46 30 46 60V${h - 4}Z`); for (let y = 70; y < h; y += 26) a.line(`M30 ${y}L46 ${y - 14}`, 0.8); a.line('M36 26l12 10M60 16v16M78 22l-8 12', 0.8); });
T('gingerbread', 'Gingerbread man', 'christmas', 'gingerbread pepperkake biscuit cookie christmas jul', 140, 170, (a, w, h) => { a.piece('ginger', `M70 6A26 26 0 0 1 92 46L128 58Q138 72 124 80L96 76L106 150Q104 166 88 162L70 120L52 162Q36 166 34 150L44 76L16 80Q2 72 12 58L48 46A26 26 0 0 1 70 6Z`).dot(ell(60, 28, 3.5)).dot(ell(80, 28, 3.5)).line('M58 42q12 8 24 0M28 66q6 6 12 0M100 66q6 6 12 0M60 132q-4 6 -10 8M80 132q4 6 10 8', 0.6); a.piece('buttons', ell(70, 72, 7)); a.piece('buttons', ell(70, 96, 7)); });
T('wreath', 'Wreath', 'christmas', 'wreath door christmas jul krans', 180, 190, (a, w, h) => { const c = [w / 2, 96]; a.piece('leaves', blob(c[0], c[1], 84, 84, 14, 0.12, 4) + `M${c[0] - 42} ${c[1]}A42 42 0 1 1 ${c[0] + 42} ${c[1]}A42 42 0 1 1 ${c[0] - 42} ${c[1]}Z`); for (const [x, y] of [[-50, -40], [40, -56], [60, 30], [-30, 60], [-66, 10]]) a.piece('berries', ell(c[0] + x, c[1] + y, 8)); a.piece('bow', `M${c[0]} ${c[1] + 80}L${c[0] - 36} ${c[1] + 62}L${c[0] - 32} ${c[1] + 98}ZM${c[0]} ${c[1] + 80}L${c[0] + 36} ${c[1] + 62}L${c[0] + 32} ${c[1] + 98}Z`); });
T('bauble', 'Bauble', 'christmas', 'bauble ornament decoration christmas jul julekule', 110, 140, (a, w, h) => { a.line('M55 2V24', 0.8); a.piece('cap', rect(42, 22, 26, 18)); a.piece('ball', ell(55, 88, 48)).line('M10 80Q55 100 100 80M12 104Q55 122 98 104', 0.5); });
T('bells', 'Bells', 'christmas', 'bells jingle christmas jul bjeller', 170, 160, (a, w, h) => { for (const [x, r] of [[56, -12], [114, 12]]) { a.piece('bell', `M${x - 34} ${h - 30}Q${x - 30} ${h - 110} ${x} ${h - 116}Q${x + 30} ${h - 110} ${x + 34} ${h - 30}Z`).line(`M${x - 34} ${h - 40}H${x + 34}`, 0.4); a.piece('clapper', ell(x, h - 22, 10)); void r; } a.piece('bow', `M85 36L50 14L54 52ZM85 36L120 14L116 52Z`); a.piece('bow', ell(85, 36, 10)); });
T('xmas-lights', 'Christmas lights', 'christmas', 'lights fairy lights decoration christmas jul lys', 400, 110, (a, w, h) => { a.line(`M0 20Q${w / 4} 70 ${w / 2} 20Q${w * 0.75} 70 ${w} 20`, 0.9); for (let i = 0; i < 9; i++) { const t = (i + 0.5) / 9; const x = t * w; const y = 20 + Math.sin(t * Math.PI * 2 - Math.PI / 2) * -25 + 25 - 5; a.piece(`bulb${i % 4 + 1}`, `M${x - 9} ${y + 6}Q${x - 12} ${y + 34} ${x} ${y + 40}Q${x + 12} ${y + 34} ${x + 9} ${y + 6}Z`); } });
T('fireplace', 'Fireplace', 'christmas', 'fireplace fire stockings chimney christmas jul peis', 360, 300, (a, w, h) => { const br = a.piece('bricks', rect(20, 40, w - 40, h - 42)); for (let y = 60; y < h; y += 26) br.line(`M20 ${y}H${w - 20}`, 0.3); a.piece('mantle', rect(0, 26, w, 26)); a.piece('fire', rr(w / 2 - 90, h - 150, 180, 148, 12)); a.piece('flames', `M${w / 2 - 50} ${h - 6}Q${w / 2 - 60} ${h - 70} ${w / 2 - 20} ${h - 110}Q${w / 2 - 20} ${h - 70} ${w / 2} ${h - 60}Q${w / 2 + 10} ${h - 120} ${w / 2 + 40} ${h - 90}Q${w / 2 + 60} ${h - 50} ${w / 2 + 50} ${h - 6}Z`); a.piece('logs', rr(w / 2 - 70, h - 22, 140, 18, 9)); for (const x of [60, w - 100]) { a.piece('sock', `M${x} 52H${x + 36}V96Q${x + 40} 104 ${x + 48} 108Q${x + 56} 122 ${x + 44} 128L${x + 12} 120Q${x} 112 ${x} 98Z`); } });
T('holly', 'Holly', 'christmas', 'holly leaves berries christmas jul kristtorn', 160, 110, (a, w, h) => { const leaf = (cx, cy, ang) => { const pts = []; for (let i = 0; i <= 8; i++) { const t = i / 8; const r = i % 2 ? 26 : 16; pts.push([t * 70, (i % 2 ? -1 : 1) * (r * Math.sin(t * Math.PI))]); } const tr = (p) => [cx + p[0] * Math.cos(ang) - p[1] * Math.sin(ang), cy + p[0] * Math.sin(ang) + p[1] * Math.cos(ang)]; return poly([...pts.map(tr), ...pts.slice(1, -1).reverse().map((p) => tr([p[0], -p[1] * 0.6]))]); }; a.piece('leaves', leaf(80, 66, Math.PI + 0.3)); a.piece('leaves', leaf(80, 66, -0.3)); for (const [x, y] of [[72, 58], [88, 58], [80, 72]]) a.piece('berries', ell(x, y, 10)); });
T('cookies-milk', 'Milk and cookies', 'christmas', 'milk cookies santa snack christmas jul', 200, 150, (a, w, h) => { a.piece('plate', ell(120, h - 16, 74, 14)); for (const [x, y] of [[96, h - 30], [140, h - 34], [118, h - 44]]) a.piece('cookies', ell(x, y, 24, 10)).dot(ell(x - 6, y - 2, 2.5)).dot(ell(x + 6, y + 1, 2.5)); a.piece('glass', poly([[16, 20], [64, 20], [58, h - 6], [22, h - 6]])); a.piece('milk', poly([[19, 50], [61, 50], [58, h - 6], [22, h - 6]])); });

// ── magic school (wizard look-alike things; no film characters) ──
const starPts = (cx, cy, R, r, n = 5) => { const p = []; for (let i = 0; i < n * 2; i++) { const g = -Math.PI / 2 + (i / (n * 2)) * Math.PI * 2; const k = i % 2 ? r : R; p.push([cx + Math.cos(g) * k, cy + Math.sin(g) * k]); } return poly(p); };
T('wand', 'Magic wand', 'magic', 'wand magic wizard witch spell tryllestav', 200, 80, (a) => {
  a.piece('wand', poly([[22, 54], [30, 64], [158, 24], [152, 14]])); a.piece('handle', poly([[8, 50], [24, 72], [70, 56], [58, 38]])).line('M30 46l12 16M44 42l10 14', 0.5);
  a.piece('sparkle', starPts(176, 16, 15, 6)); a.line('M184 40l8 6M160 4l-4 -2M196 22h4', 0.6);
});
T('broom', 'Broomstick', 'magic', 'broom broomstick fly flying witch wizard magic match kost', 320, 130, (a) => {
  a.piece('stick', poly([[8, 28], [214, 66], [212, 78], [6, 40]])); a.piece('bristles', poly([[204, 58], [300, 22], [316, 70], [304, 122], [204, 86]])).line('M214 66L306 40M214 72L312 70M214 78L306 102', 0.45);
  a.piece('band', poly([[194, 56], [212, 60], [210, 88], [192, 84]]));
});
T('cauldron', 'Cauldron', 'magic', 'cauldron pot potion witch wizard magic brew bubble', 220, 210, (a, w, h) => {
  a.piece('pot', `M${w / 2 - 96} ${h - 140}Q${w / 2 - 116} ${h - 8} ${w / 2} ${h - 12}Q${w / 2 + 116} ${h - 8} ${w / 2 + 96} ${h - 140}Z`).line(`M${w / 2 - 70} ${h - 40}q20 10 40 6`, 0.4);
  a.piece('rim', rr(w / 2 - 106, h - 162, 212, 22, 11)); a.piece('potion', ell(w / 2, h - 151, 90, 8));
  for (const [x, y, r] of [[-30, -182, 13], [18, -196, 9], [8, -172, 7], [44, -178, 6]]) a.piece('bubbles', ell(w / 2 + x, h + y, r));
});
T('potions', 'Potions', 'magic', 'potion potions bottle magic wizard witch flask', 200, 170, (a) => {
  a.piece('glass', rect(30, 40, 24, 32)); a.piece('glass', ell(42, 122, 40)); a.piece('potion1', `M6 124A36 36 0 0 0 78 124Z`); a.piece('cork', rr(32, 24, 20, 18, 4));
  a.piece('glass', rr(92, 34, 30, 132, 8)); a.piece('potion2', rr(96, 84, 22, 78, 6)); a.piece('cork', rr(97, 18, 20, 18, 4));
  a.piece('glass', rect(152, 54, 24, 22)); a.piece('glass', rr(136, 72, 56, 94, 8)); a.piece('potion3', rr(141, 104, 46, 58, 6)); a.piece('cork', rr(154, 40, 20, 16, 4)); a.piece('label', rr(146, 80, 36, 18, 3));
});
T('spellbook', 'Spell book', 'magic', 'spell book spells magic wizard witch old book', 200, 160, (a) => {
  a.piece('pages', rr(26, 16, 164, 128, 8)).line('M40 140H184M40 134H184', 0.35); a.piece('cover', rr(12, 10, 160, 132, 10)).line('M30 10V142', 0.6);
  a.piece('gem', starPts(100, 72, 30, 13)); a.piece('clasp', rr(160, 60, 30, 26, 5));
});
T('wizard-hat', 'Wizard hat', 'magic', 'wizard hat witch hat pointy magic sorting hat', 220, 220, (a, w, h) => {
  a.piece('brim', ell(w / 2, h - 36, 104, 28)); a.piece('hat', `M${w / 2 - 66} ${h - 46}Q${w / 2 - 20} ${h - 120} ${w / 2 + 6} ${h - 200}Q${w / 2 + 40} ${h - 214} ${w / 2 + 58} ${h - 190}Q${w / 2 + 24} ${h - 180} ${w / 2 + 30} ${h - 120}Q${w / 2 + 40} ${h - 80} ${w / 2 + 66} ${h - 46}Z`);
  a.piece('band', `M${w / 2 - 66} ${h - 46}Q${w / 2} ${h - 34} ${w / 2 + 66} ${h - 46}L${w / 2 + 58} ${h - 70}Q${w / 2} ${h - 58} ${w / 2 - 58} ${h - 70}Z`);
  a.piece('stars', starPts(w / 2 - 6, h - 110, 13, 6)); a.piece('stars', starPts(w / 2 + 18, h - 150, 9, 4));
});
T('magic-castle', 'Wizard castle', 'magic', 'castle wizard school magic towers hogwarts slott', 440, 440, (a, w, h) => {
  const towers = [[30, 56, 210], [104, 50, 150], [176, 78, 110], [276, 52, 160], [350, 62, 220]];
  for (const [x, tw, top] of towers) {
    a.piece('walls', rect(x, top, tw, h - top - 4)); a.piece('roofs', poly([[x - 10, top + 2], [x + tw / 2, top - tw * 1.25], [x + tw + 10, top + 2]]));
    for (let y = top + 26; y < h - 210; y += 60) a.piece('windows', `M${x + tw / 2 - 9} ${y + 28}V${y + 8}A9 9 0 0 1 ${x + tw / 2 + 9} ${y + 8}V${y + 28}Z`);
  }
  a.piece('walls', rect(14, h - 190, w - 28, 186)).line(Array.from({ length: 12 }, (_, i) => `M${14 + i * (w - 28) / 12} ${h - 190}v-14h${(w - 28) / 24}v14`).join(''), 0.5);
  a.piece('door', `M${w / 2 - 34} ${h - 4}V${h - 70}A34 34 0 0 1 ${w / 2 + 34} ${h - 70}V${h - 4}Z`);
  for (const x of [70, 150, 290, 370]) a.piece('windows', `M${x - 11} ${h - 100}V${h - 130}A11 11 0 0 1 ${x + 11} ${h - 130}V${h - 100}Z`);
});
T('steam-train', 'Steam express', 'vehicles', 'steam train express wizard school magic railway tog red engine', 460, 230, (a) => {
  a.piece('smoke', blob(150, 30, 46, 26, 8, 0.2, 3)); a.piece('smoke', blob(80, 20, 34, 18, 8, 0.2, 5));
  a.piece('chimney', poly([[146, 100], [184, 100], [194, 52], [136, 52]])); a.piece('engine', rr(96, 96, 220, 86, 34)).line('M150 98v82M210 98v82', 0.4);
  a.piece('engine', poly([[100, 150], [100, 186], [58, 196]])); a.piece('lamp', ell(110, 120, 12));
  a.piece('roof', rr(290, 36, 134, 18, 6)); a.piece('cab', rect(300, 52, 114, 132)); a.piece('window', rr(320, 70, 72, 52, 6));
  a.piece('frame', rect(70, 180, 360, 14)); a.piece('dome', `M220 98A22 22 0 0 1 264 98Z`);
  for (const [x, r] of [[150, 30], [232, 30], [334, 24], [392, 24]]) a.piece('wheels', ell(x, 196, r)).dot(ell(x, 196, 5)).line(`M${x - r * 0.7} 196H${x + r * 0.7}`, 0.4);
});
T('owl-letter', 'Owl post letter', 'magic', 'letter envelope post mail owl wizard school brev', 190, 130, (a) => {
  a.piece('envelope', rect(8, 18, 174, 104)).line('M8 122L80 70M182 122L110 70', 0.4); a.piece('flap', poly([[8, 18], [182, 18], [95, 80]])); a.piece('seal', ell(95, 80, 16)).line('M88 74l14 12M102 74l-14 12', 0.4);
});
T('candles', 'Floating candles', 'magic', 'candles candle floating magic wizard hall light', 230, 170, (a) => {
  for (const [x, y, hh] of [[34, 80, 80], [112, 44, 96], [190, 94, 66]]) { a.piece('candles', rr(x - 14, y, 28, hh, 4)).line(`M${x - 6} ${y + 2}q2 10 -2 16`, 0.4); a.piece('flames', `M${x} ${y - 4}Q${x - 10} ${y - 14} ${x} ${y - 34}Q${x + 10} ${y - 14} ${x} ${y - 4}Z`); }
});
T('crystal-ball', 'Crystal ball', 'magic', 'crystal ball magic fortune wizard witch', 160, 190, (a, w, h) => {
  a.piece('stand', poly([[w / 2 - 54, h - 4], [w / 2 + 54, h - 4], [w / 2 + 36, h - 46], [w / 2 - 36, h - 46]])); a.piece('ball', ell(w / 2, h - 106, 66)).line(`M${w / 2 - 40} ${h - 130}Q${w / 2 - 34} ${h - 150} ${w / 2 - 14} ${h - 156}`, 0.6);
  a.piece('stars', starPts(w / 2 + 14, h - 96, 12, 5));
});
T('dragon', 'Dragon', 'magic', 'dragon fire wings magic castle drage', 380, 290, (a) => {
  a.piece('wings', poly([[140, 170], [92, 40], [160, 92], [200, 30], [236, 168]])).line('M140 168L160 92M190 168L200 30', 0.4);
  a.piece('body', `M96 214Q40 226 18 188L6 196Q24 252 104 246Z`); a.piece('spikes', poly([[10, 192], [2, 170], [26, 184]]));
  a.piece('body', poly([[214, 186], [252, 194], [306, 104], [274, 90]]));
  a.piece('body', ell(168, 206, 94, 56)); a.piece('belly', ell(178, 222, 62, 30)).line('M130 214h96M136 228h84', 0.3);
  for (const [x, y] of [[104, 166], [136, 152], [172, 148], [208, 154]]) a.piece('spikes', poly([[x - 12, y + 8], [x, y - 16], [x + 12, y + 8]]));
  a.piece('body', rr(112, 236, 36, 50, 12)); a.piece('body', rr(206, 236, 36, 50, 12));
  a.piece('horns', poly([[286, 54], [278, 22], [298, 50]])); a.piece('horns', poly([[314, 50], [322, 20], [328, 54]]));
  a.piece('head', ell(306, 80, 44, 32)).dot(ell(306, 68, 5)); a.piece('head', ell(346, 94, 28, 20)).dot(ell(358, 88, 3)).line('M328 106q16 6 34 -2', 0.5);
});
T('winged-ball', 'Golden wing ball', 'magic', 'golden ball wings flying match catch magic snitch wizard', 220, 110, (a) => {
  a.piece('wings', `M86 52Q40 6 6 22Q30 38 22 50Q44 48 86 62Z`).line('M80 54Q46 30 16 26M80 58Q50 44 26 46', 0.35);
  a.piece('wings', `M134 52Q180 6 214 22Q190 38 198 50Q176 48 134 62Z`).line('M140 54Q174 30 204 26M140 58Q170 44 194 46', 0.35);
  a.piece('ball', ell(110, 60, 28)).line('M84 54Q110 66 136 54M110 32V88', 0.45);
});
T('trunk', 'School trunk', 'magic', 'trunk suitcase case school travel wizard koffert', 230, 160, (a) => {
  a.piece('trunk', rr(10, 40, 210, 114, 10)).line('M10 70H220', 0.6); a.piece('straps', rect(52, 40, 18, 114)); a.piece('straps', rect(160, 40, 18, 114)); a.piece('clasp', rr(102, 58, 26, 26, 4)); a.piece('handle', `M95 40V24Q115 10 135 24V40H127V28Q115 20 103 28V40Z`);
});

T('hedwig', 'Hedwig', 'magic', 'hedwig owl white snowy owl harry potter post', 130, 160, (a, w, h) => thingById('owl').draw(a, w, h));

// ── for the Lion King story ──
T('cave', 'Cave', 'nature', 'cave rock hole tunnel dark mountain hule grotte', 420, 300, (a, w, h) => {
  a.piece('rock', `M10 ${h - 4}Q20 120 120 60Q210 10 300 50Q400 100 410 ${h - 4}Z`).line('M90 110l30 20M300 90l-24 26M350 180l-30 10M60 200l26 -8', 0.4);
  a.piece('dark', `M130 ${h - 4}V180Q130 110 210 110Q290 110 290 180V${h - 4}Z`);
  for (const [x, y, r] of [[40, h - 20, 22], [380, h - 16, 18], [110, h - 10, 14]]) a.piece('stones', ell(x, y, r * 1.3, r));
});
T('phone-watch', 'Phone watch', 'home', 'watch phone smartwatch telefonklokke klokke call ring', 140, 200, (a, w, h) => {
  a.piece('strap', rr(44, 4, 52, 192, 18)); a.piece('case', rr(16, 46, 108, 108, 26)); a.piece('screen', rr(30, 60, 80, 80, 14));
  a.piece('button', rr(122, 84, 12, 30, 5)); a.line('M58 112q12 -16 24 0M62 96a10 10 0 1 1 16 0', 0.5);
});
T('lizard', 'Lizard', 'animals', 'lizard gecko wall reptile øgle firfisle', 240, 110, (a, w, h) => {
  a.piece('lizard', `M16 64Q40 40 90 46Q130 50 160 44Q200 36 226 50Q236 60 222 70Q190 80 160 74Q120 70 90 76Q50 84 16 64Z`).dot(ell(206, 52, 4));
  for (const [x, d] of [[120, -1], [170, -1], [120, 1], [170, 1]]) a.piece('lizard', limb([[x, 60], [x - 14, 60 + d * 26], [x - 4, 60 + d * 40]], [6, 5, 4]));
  a.piece('lizard', limb([[20, 64], [4, 80], [10, 100]], [6, 4, 3]));
});
