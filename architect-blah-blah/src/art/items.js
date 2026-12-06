// Things you can buy: furniture for the dollhouse view, and the materials and
// tools shown on shop cards and in the build tray. Everything is drawn in code.
import { rr, poly, shade as shade0, mix as mix0, rgba as rgba0, vgrad, hgrad, rng, TAU } from './util.js';
import { texCanvas, PPM, BRICK_COLORS, BOARD_COLORS } from './textures.js';

// ── shared little helpers ─────────────────────────────────────
// util's colour helpers return "rgb(r,g,b)" but only read hex; these accept both,
// so a shaded colour can be shaded again.
const norm = (c) => {
  if (typeof c === 'string' && c[0] === 'r') { const m = c.match(/[\d.]+/g); return (Math.round(m[0]) << 16) | (Math.round(m[1]) << 8) | Math.round(m[2]); }
  return c;
};
const shade = (c, t) => shade0(norm(c), t);
const mix = (a, b, t) => mix0(norm(a), norm(b), t);
const rgba = (c, a) => rgba0(norm(c), a);
function R(g, x, y, w, h, r, style) { rr(g, x, y, w, h, r); g.fillStyle = style; g.fill(); }
function P(g, pts, style) { poly(g, pts); g.fillStyle = style; g.fill(); }
function E(g, cx, cy, rx, ry, style, rot = 0) { g.beginPath(); g.ellipse(cx, cy, rx, ry, rot, 0, TAU); g.fillStyle = style; g.fill(); }
function L(g, x1, y1, x2, y2, style, lw, cap = 'round') {
  g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.strokeStyle = style; g.lineWidth = lw; g.lineCap = cap; g.stroke();
}
/** top-lit vertical gradient of one colour */
const vg = (g, y0, y1, c, a = 0.14, b = -0.2) => vgrad(g, y0, y1, [[0, shade(c, a)], [1, shade(c, b)]]);
/** cylinder-style horizontal gradient of one colour */
const cyl = (g, x0, x1, c) => hgrad(g, x0, x1, [[0, shade(c, -0.3)], [0.3, shade(c, 0.25)], [0.6, c], [1, shade(c, -0.38)]]);
/** a texture pattern scaled so that 1 metre of texture covers `unitsPerM` of the current units */
function texPat(g, kind, variant, unitsPerM, ox = 0, oy = 0) {
  const p = g.createPattern(texCanvas(kind, variant), 'repeat');
  p.setTransform(new DOMMatrix().translate(ox, oy).scale(unitsPerM / PPM, unitsPerM / PPM));
  return p;
}

const OAK = '#b08a5e';
const WALNUT = '#6e4f37';
const PINE = '#d6b684';
const STEEL = '#b4bac1';
const ENAMEL = '#f1efea';
const DARK = '#2c3036';

// ══════════════════════════════════════════════════════════════
// FURNITURE (metres; floor at y = 0, up is negative y)
// ══════════════════════════════════════════════════════════════

export const FURNITURE = [
  { id: 'bed', name: 'Bed', cat: 'bedroom', w: 2.0, h: 0.95, price: 40, mount: 'floor', colors: ['#5f7f9c', '#b0626a', '#7d9a78'], must: 'bed' },
  { id: 'bed2', name: 'Double bed', cat: 'bedroom', w: 2.2, h: 1.15, price: 65, mount: 'floor', colors: ['#8a8fa8', '#c2a36b', '#9c6a7c'], must: 'bed' },
  { id: 'wardrobe', name: 'Wardrobe', cat: 'bedroom', w: 1.2, h: 2.0, price: 50, mount: 'floor', colors: [ENAMEL, OAK, '#5d6f7d'] },
  { id: 'desk', name: 'Desk and chair', cat: 'bedroom', w: 1.5, h: 1.15, price: 35, mount: 'floor', colors: ['#3f6f8f', '#b5553a', '#4a4d52'] },
  { id: 'sofa', name: 'Sofa', cat: 'living', w: 2.0, h: 0.85, price: 40, mount: 'floor', colors: ['#6f7f8f', '#a8684d', '#5f8068'], must: 'sofa' },
  { id: 'armchair', name: 'Armchair', cat: 'living', w: 0.95, h: 0.9, price: 25, mount: 'floor', colors: ['#c2a15a', '#6f7f8f', '#9c5a5a'] },
  { id: 'tv', name: 'TV', cat: 'living', w: 1.4, h: 1.25, price: 60, mount: 'floor', colors: [OAK, ENAMEL, WALNUT] },
  { id: 'bookshelf', name: 'Bookshelf', cat: 'living', w: 1.0, h: 1.9, price: 40, mount: 'floor', colors: [OAK, ENAMEL, WALNUT] },
  { id: 'fireplace', name: 'Fireplace', cat: 'living', w: 1.3, h: 1.3, price: 70, mount: 'floor', colors: ['#a8523a', '#d9d5cc', '#6b6e73'] },
  { id: 'piano', name: 'Piano', cat: 'living', w: 1.5, h: 1.25, price: 90, mount: 'floor', colors: [WALNUT, '#26282c', ENAMEL] },
  { id: 'table', name: 'Table and chairs', cat: 'kitchen', w: 1.9, h: 0.95, price: 35, mount: 'floor', colors: [OAK, WALNUT, ENAMEL], must: 'table' },
  { id: 'kitchen', name: 'Kitchen', cat: 'kitchen', w: 2.4, h: 1.25, price: 50, mount: 'floor', colors: ['#e9e6de', '#5f7a86', '#6f8468'], must: 'kitchen' },
  { id: 'fridge', name: 'Fridge', cat: 'kitchen', w: 0.7, h: 1.8, price: 40, mount: 'floor', colors: ['#c9ced3', ENAMEL, '#b8d0c8'] },
  { id: 'bath', name: 'Bath and shower', cat: 'bathroom', w: 1.7, h: 1.95, price: 45, mount: 'floor', colors: ['#7fb0c2', '#e0b96a', '#c98a96'], must: 'bath' },
  { id: 'toilet', name: 'Toilet', cat: 'bathroom', w: 0.7, h: 0.82, price: 25, mount: 'floor', colors: [ENAMEL, '#b08a5e', '#5d6f7d'], must: 'bath' },
  { id: 'basin', name: 'Washbasin', cat: 'bathroom', w: 0.7, h: 1.75, price: 25, mount: 'floor', colors: [OAK, '#3a3d40', ENAMEL] },
  { id: 'lamp', name: 'Floor lamp', cat: 'decor', w: 0.5, h: 1.6, price: 20, mount: 'floor', colors: ['#e9dcc0', '#c9705a', '#6f8f9c'], must: 'lamp' },
  { id: 'pendant', name: 'Ceiling lamp', cat: 'decor', w: 0.6, h: 0.7, price: 15, mount: 'ceiling', colors: ['#c9a04a', '#e9e6de', '#3a3d40'], must: 'lamp' },
  { id: 'rug', name: 'Rug', cat: 'decor', w: 1.8, h: 0.24, price: 20, mount: 'rug', colors: ['#a8523a', '#4f6f8a', '#b59a5c'] },
  { id: 'plant', name: 'Plant', cat: 'decor', w: 0.6, h: 1.15, price: 15, mount: 'floor', colors: ['#b5653f', ENAMEL, '#5d6468'] },
  { id: 'picture', name: 'Picture', cat: 'decor', w: 0.8, h: 0.6, price: 15, mount: 'wall', colors: [OAK, '#26282c', '#c9a04a'] },
  { id: 'dogbed', name: 'Dog bed', cat: 'decor', w: 0.9, h: 0.32, price: 15, mount: 'floor', colors: ['#8a6f5a', '#5f7f9c', '#b0626a'] },
];
const FBY = new Map(FURNITURE.map((f) => [f.id, f]));
export const furnitureById = (id) => FBY.get(id);

function leg(g, x, y0, w, c) { R(g, x, y0, w, -y0, 0.01, hgrad(g, x, x + w, [[0, shade(c, 0.1)], [1, shade(c, -0.3)]])); }
function floorShadow(g, x, w) {
  const gr = g.createLinearGradient(0, -0.03, 0, 0.02);
  gr.addColorStop(0, 'rgba(0,0,0,0.22)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.fillRect(x, -0.03, w, 0.05);
}
function cushion(g, x, y, w, h, c, r = 0.07) {
  R(g, x, y, w, h, r, vg(g, y, y + h, c, 0.16, -0.16));
  g.strokeStyle = rgba('#000', 0.12); g.lineWidth = 0.012; rr(g, x, y, w, h, r); g.stroke();
}
function glow(g, cx, cy, r, a = 0.55) {
  const gr = g.createRadialGradient(cx, cy, 0, cx, cy, r);
  gr.addColorStop(0, `rgba(255,236,170,${a})`); gr.addColorStop(0.4, `rgba(255,226,150,${a * 0.35})`); gr.addColorStop(1, 'rgba(255,226,150,0)');
  g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.fill();
}
function woodPanel(g, x, y, w, h, c, r = 0.02) {
  R(g, x, y, w, h, r, vg(g, y, y + h, c, 0.1, -0.14));
  g.save(); rr(g, x, y, w, h, r); g.clip();
  const rnd = rng(Math.round((x + 3) * 97 + (y + 5) * 31 + w * 13));
  g.strokeStyle = rgba('#000', 0.05); g.lineWidth = 0.008;
  const n = Math.max(2, Math.round(h * 9));
  for (let i = 0; i < n; i++) {
    const yy = y + rnd() * h;
    g.beginPath(); g.moveTo(x, yy); g.bezierCurveTo(x + w * 0.3, yy + (rnd() - 0.5) * 0.04, x + w * 0.7, yy + (rnd() - 0.5) * 0.04, x + w, yy); g.stroke();
  }
  g.restore();
}
function chairSide(g, x, dir, c, wood) {
  // a dining chair seen from the side; `dir` 1 = faces right
  g.save(); g.translate(x, 0); g.scale(dir, 1);
  leg(g, 0, -0.92, 0.045, wood); leg(g, 0.38, -0.45, 0.045, wood);
  R(g, 0.0, -0.92, 0.05, 0.5, 0.02, wood);
  R(g, -0.005, -0.9, 0.06, 0.3, 0.025, vg(g, -0.9, -0.6, c));
  R(g, 0, -0.5, 0.44, 0.07, 0.025, vg(g, -0.5, -0.43, c));
  g.restore();
}

const DRAW_F = {
  bed(g, c) {
    floorShadow(g, 0.02, 1.96);
    leg(g, 0.03, -0.3, 0.07, WALNUT); leg(g, 1.9, -0.3, 0.07, WALNUT);
    woodPanel(g, 0, -0.95, 0.1, 0.8, OAK, 0.03);
    woodPanel(g, 1.91, -0.55, 0.09, 0.42, OAK, 0.03);
    woodPanel(g, 0.08, -0.34, 1.85, 0.14, OAK, 0.01);
    R(g, 0.1, -0.52, 1.82, 0.2, 0.05, vg(g, -0.52, -0.32, '#f2f0ea', 0.05, -0.12));
    // duvet hanging over the side
    g.beginPath(); g.moveTo(0.62, -0.6); g.quadraticCurveTo(1.3, -0.66, 1.9, -0.58);
    g.lineTo(1.9, -0.26); g.quadraticCurveTo(1.25, -0.2, 0.62, -0.25); g.closePath();
    g.fillStyle = vg(g, -0.62, -0.22, c, 0.2, -0.2); g.fill();
    g.strokeStyle = rgba('#000', 0.1); g.lineWidth = 0.012;
    for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(0.9 + i * 0.32, -0.61); g.quadraticCurveTo(0.93 + i * 0.32, -0.42, 0.9 + i * 0.32, -0.23); g.stroke(); }
    R(g, 0.58, -0.62, 0.1, 0.38, 0.04, shade(c, 0.3));
    cushion(g, 0.13, -0.68, 0.42, 0.19, '#f6f4ee', 0.08);
  },
  bed2(g, c) {
    floorShadow(g, 0.02, 2.16);
    leg(g, 0.05, -0.28, 0.08, WALNUT); leg(g, 2.07, -0.28, 0.08, WALNUT);
    // tall padded headboard
    R(g, 0, -1.15, 0.14, 1.0, 0.05, vg(g, -1.15, -0.15, shade(c, -0.15)));
    for (let i = 0; i < 3; i++) R(g, 0.02, -1.1 + i * 0.3, 0.1, 0.27, 0.03, rgba('#fff', 0.07));
    woodPanel(g, 0.1, -0.32, 2.08, 0.14, WALNUT, 0.01);
    R(g, 0.12, -0.56, 2.02, 0.26, 0.06, vg(g, -0.56, -0.3, '#f2f0ea', 0.05, -0.12));
    g.beginPath(); g.moveTo(0.78, -0.64); g.quadraticCurveTo(1.5, -0.7, 2.16, -0.62);
    g.lineTo(2.16, -0.2); g.quadraticCurveTo(1.45, -0.14, 0.78, -0.2); g.closePath();
    g.fillStyle = vg(g, -0.66, -0.16, c, 0.22, -0.2); g.fill();
    // folded throw at the foot
    g.beginPath(); g.moveTo(1.7, -0.665); g.lineTo(2.16, -0.625); g.lineTo(2.16, -0.2); g.lineTo(1.7, -0.165); g.closePath();
    g.fillStyle = vg(g, -0.66, -0.16, shade(c, -0.32)); g.fill();
    R(g, 0.74, -0.66, 0.1, 0.46, 0.04, '#f6f4ee');
    cushion(g, 0.2, -0.82, 0.5, 0.22, '#f6f4ee', 0.09);
    cushion(g, 0.16, -0.74, 0.5, 0.22, '#fbfaf6', 0.09);
    cushion(g, 0.52, -0.7, 0.26, 0.17, shade(c, -0.25), 0.06);
  },
  wardrobe(g, c) {
    floorShadow(g, 0, 1.2);
    R(g, 0.04, -0.08, 1.12, 0.08, 0, shade(c, -0.45));
    R(g, 0, -2.0, 1.2, 1.93, 0.02, vg(g, -2, 0, c, 0.08, -0.16));
    R(g, -0.02, -2.0, 1.24, 0.07, 0.015, shade(c, 0.12));
    for (let i = 0; i < 2; i++) {
      const x = 0.05 + i * 0.56;
      R(g, x, -1.88, 0.54, 1.76, 0.015, vg(g, -1.9, -0.1, shade(c, 0.05), 0.06, -0.1));
      g.strokeStyle = rgba('#000', 0.16); g.lineWidth = 0.012; rr(g, x, -1.88, 0.54, 1.76, 0.015); g.stroke();
      g.strokeStyle = rgba('#000', 0.07); rr(g, x + 0.07, -1.8, 0.4, 1.6, 0.01); g.stroke();
      R(g, i ? x + 0.05 : x + 0.46, -1.12, 0.03, 0.26, 0.015, cyl(g, x, x + 0.03, STEEL));
    }
  },
  desk(g, c) {
    floorShadow(g, 0, 1.5);
    // office chair on the left, facing the desk
    L(g, 0.3, -0.42, 0.3, -0.12, '#5b6066', 0.05, 'butt');
    L(g, 0.08, -0.06, 0.52, -0.06, '#3a3d40', 0.05);
    E(g, 0.1, -0.035, 0.035, 0.035, DARK); E(g, 0.5, -0.035, 0.035, 0.035, DARK);
    R(g, 0.06, -0.52, 0.5, 0.11, 0.05, vg(g, -0.52, -0.41, c));
    R(g, 0.04, -1.05, 0.1, 0.56, 0.05, vg(g, -1.05, -0.5, c, 0.18, -0.2));
    // desk
    woodPanel(g, 0.55, -0.76, 0.95, 0.05, OAK, 0.01);
    leg(g, 0.6, -0.72, 0.05, shade(OAK, -0.1));
    woodPanel(g, 1.08, -0.71, 0.38, 0.71, shade(OAK, -0.06), 0.01);
    for (let i = 0; i < 3; i++) {
      g.strokeStyle = rgba('#000', 0.2); g.lineWidth = 0.01; g.strokeRect(1.11, -0.68 + i * 0.22, 0.32, 0.2);
      R(g, 1.22, -0.6 + i * 0.22, 0.1, 0.02, 0.01, STEEL);
    }
    // laptop
    P(g, [[0.78, -0.77], [1.14, -0.77], [1.16, -0.755], [0.76, -0.755]], '#8d9299');
    P(g, [[0.8, -0.77], [1.12, -0.77], [1.17, -1.0], [0.85, -1.0]], '#3a3d42');
    P(g, [[0.83, -0.79], [1.11, -0.79], [1.15, -0.98], [0.87, -0.98]], vgrad(g, -0.98, -0.79, [[0, '#8fb3cf'], [1, '#4f7797']]));
    // desk lamp
    L(g, 1.36, -0.77, 1.36, -0.98, '#3a3d40', 0.02); L(g, 1.36, -0.98, 1.26, -1.1, '#3a3d40', 0.02);
    P(g, [[1.2, -1.15], [1.32, -1.1], [1.26, -1.02], [1.14, -1.07]], c);
    R(g, 1.3, -0.785, 0.12, 0.02, 0.01, '#3a3d40');
  },
  sofa(g, c) {
    floorShadow(g, 0, 2.0);
    leg(g, 0.1, -0.1, 0.06, WALNUT); leg(g, 1.84, -0.1, 0.06, WALNUT);
    R(g, 0.14, -0.85, 1.72, 0.55, 0.12, vg(g, -0.85, -0.3, shade(c, -0.08), 0.18, -0.15));
    R(g, 0.06, -0.4, 1.88, 0.32, 0.06, vg(g, -0.4, -0.08, shade(c, -0.14), 0.05, -0.2));
    cushion(g, 0.22, -0.52, 0.78, 0.17, shade(c, 0.06), 0.06);
    cushion(g, 1.0, -0.52, 0.78, 0.17, shade(c, 0.06), 0.06);
    L(g, 1.0, -0.82, 1.0, -0.52, rgba('#000', 0.14), 0.014);
    R(g, 0, -0.64, 0.24, 0.56, 0.1, vg(g, -0.64, -0.08, c, 0.2, -0.22));
    R(g, 1.76, -0.64, 0.24, 0.56, 0.1, vg(g, -0.64, -0.08, c, 0.2, -0.22));
    g.save(); g.translate(0.44, -0.62); g.rotate(-0.2); cushion(g, -0.17, -0.15, 0.34, 0.3, mix(c, '#f1e3c4', 0.75), 0.06); g.restore();
    g.save(); g.translate(1.58, -0.62); g.rotate(0.18); cushion(g, -0.16, -0.14, 0.32, 0.28, mix(c, '#3a3d40', 0.5), 0.06); g.restore();
  },
  armchair(g, c) {
    floorShadow(g, 0, 0.95);
    leg(g, 0.1, -0.12, 0.05, WALNUT); leg(g, 0.8, -0.12, 0.05, WALNUT);
    R(g, 0.14, -0.9, 0.67, 0.6, 0.14, vg(g, -0.9, -0.3, shade(c, -0.08), 0.18, -0.15));
    R(g, 0.06, -0.4, 0.83, 0.3, 0.06, vg(g, -0.4, -0.1, shade(c, -0.14), 0.05, -0.2));
    cushion(g, 0.2, -0.52, 0.55, 0.17, shade(c, 0.06), 0.06);
    R(g, 0, -0.62, 0.22, 0.52, 0.1, vg(g, -0.62, -0.1, c, 0.2, -0.22));
    R(g, 0.73, -0.62, 0.22, 0.52, 0.1, vg(g, -0.62, -0.1, c, 0.2, -0.22));
  },
  tv(g, c) {
    floorShadow(g, 0, 1.4);
    leg(g, 0.08, -0.1, 0.05, shade(c, -0.4)); leg(g, 1.27, -0.1, 0.05, shade(c, -0.4));
    woodPanel(g, 0, -0.48, 1.4, 0.4, c, 0.02);
    g.strokeStyle = rgba('#000', 0.18); g.lineWidth = 0.01;
    g.strokeRect(0.04, -0.44, 0.44, 0.32); g.strokeRect(0.92, -0.44, 0.44, 0.32);
    R(g, 0.5, -0.44, 0.4, 0.32, 0.01, rgba('#000', 0.35));
    R(g, 0.54, -0.3, 0.32, 0.06, 0.01, '#4a4d52'); E(g, 0.82, -0.27, 0.01, 0.01, '#7fd08a');
    R(g, 0.24, -0.3, 0.05, 0.02, 0.01, STEEL); R(g, 1.11, -0.3, 0.05, 0.02, 0.01, STEEL);
    // screen
    R(g, 0.62, -0.56, 0.16, 0.09, 0.01, '#33363b'); R(g, 0.5, -0.5, 0.4, 0.025, 0.01, '#3d4046');
    R(g, 0.12, -1.25, 1.16, 0.7, 0.025, '#1b1d20');
    R(g, 0.145, -1.225, 1.11, 0.64, 0.01, vgrad(g, -1.225, -0.585, [[0, '#2d3a48'], [1, '#131a22']]));
    P(g, [[0.5, -1.225], [0.85, -1.225], [0.5, -0.585], [0.15, -0.585]], rgba('#fff', 0.05));
  },
  bookshelf(g, c) {
    floorShadow(g, 0, 1.0);
    R(g, 0, -1.9, 1.0, 1.9, 0.02, vg(g, -1.9, 0, c, 0.08, -0.16));
    const rnd = rng(77);
    const pal = ['#8a4a3c', '#3f5f7a', '#c9a04a', '#5f7d5a', '#d8d2c2', '#6a4a6e', '#b96f4a', '#2f3a48'];
    for (let s = 0; s < 5; s++) {
      const y1 = -0.1 - s * 0.36; const y0 = y1 - 0.31;
      R(g, 0.05, y0, 0.9, 0.31, 0, vgrad(g, y0, y1, [[0, shade(c, -0.6)], [1, shade(c, -0.38)]]));
      let x = 0.07;
      const lean = s === 1 || s === 3;
      while (x < 0.86 - (lean ? 0.22 : 0)) {
        const bw = 0.035 + rnd() * 0.045; const bh = 0.2 + rnd() * 0.09; const col = pal[Math.floor(rnd() * pal.length)];
        if (x + bw > 0.93) break;
        R(g, x, y1 - bh, bw, bh, 0.004, hgrad(g, x, x + bw, [[0, shade(col, 0.15)], [1, shade(col, -0.25)]]));
        R(g, x, y1 - bh * 0.8, bw, 0.012, 0, rgba('#fff', 0.3));
        x += bw + 0.004;
      }
      if (s === 1) { E(g, 0.82, y1 - 0.09, 0.07, 0.09, '#c9c4b6'); E(g, 0.82, y1 - 0.19, 0.045, 0.02, '#a9a492'); }
      if (s === 3) { R(g, 0.72, y1 - 0.2, 0.17, 0.2, 0.01, '#d9c9a0'); R(g, 0.745, y1 - 0.175, 0.12, 0.15, 0, '#7f9fb0'); }
    }
    R(g, -0.015, -1.9, 1.03, 0.045, 0.01, shade(c, 0.12));
  },
  fireplace(g, c) {
    floorShadow(g, 0, 1.3);
    const isBrick = c === '#a8523a';
    R(g, 0.05, -1.14, 1.2, 1.14, 0.01, isBrick ? texPat(g, 'brick', 'red', 0.55) : vg(g, -1.14, 0, c, 0.1, -0.14));
    R(g, 0.05, -1.14, 1.2, 1.14, 0.01, vgrad(g, -1.14, 0, [[0, 'rgba(255,255,255,0.06)'], [1, 'rgba(0,0,0,0.14)']]));
    // firebox with an arched top
    g.beginPath(); g.moveTo(0.33, 0); g.lineTo(0.33, -0.55); g.quadraticCurveTo(0.65, -0.86, 0.97, -0.55); g.lineTo(0.97, 0); g.closePath();
    g.fillStyle = '#17110e'; g.fill();
    glow(g, 0.65, -0.2, 0.42, 0.5);
    L(g, 0.42, -0.07, 0.86, -0.1, '#5a3d28', 0.09); L(g, 0.46, -0.13, 0.84, -0.05, '#6e4a30', 0.08);
    const flame = (x, w, h, col) => {
      g.beginPath(); g.moveTo(x - w, -0.1);
      g.bezierCurveTo(x - w * 1.1, -0.1 - h * 0.5, x - w * 0.2, -0.1 - h * 0.6, x, -0.1 - h);
      g.bezierCurveTo(x + w * 0.3, -0.1 - h * 0.55, x + w * 1.1, -0.1 - h * 0.45, x + w, -0.1);
      g.closePath(); g.fillStyle = col; g.fill();
    };
    flame(0.56, 0.12, 0.36, '#e2622a'); flame(0.72, 0.13, 0.44, '#e87a2c'); flame(0.64, 0.09, 0.3, '#f6b83c'); flame(0.7, 0.05, 0.2, '#fde9a0');
    R(g, 0, -1.22, 1.3, 0.1, 0.015, vg(g, -1.22, -1.12, isBrick ? '#6a5240' : shade(c, 0.1)));
    R(g, 0.02, -1.3, 1.26, 0.08, 0.01, vg(g, -1.3, -1.22, isBrick ? '#7d6350' : shade(c, 0.18)));
    R(g, 0, -0.05, 1.3, 0.05, 0.005, shade(isBrick ? '#6b6e73' : c, -0.25));
  },
  piano(g, c) {
    floorShadow(g, 0, 1.5);
    const dk = shade(c, -0.25);
    R(g, 0.03, -0.12, 0.1, 0.12, 0.01, dk); R(g, 1.37, -0.12, 0.1, 0.12, 0.01, dk);
    R(g, 0, -1.25, 1.5, 1.15, 0.025, vg(g, -1.25, -0.1, c, 0.16, -0.12));
    R(g, 0.07, -1.17, 1.36, 0.42, 0.01, vgrad(g, -1.17, -0.75, [[0, shade(c, 0.1)], [0.5, shade(c, -0.06)], [1, shade(c, 0.04)]]));
    P(g, [[0.25, -1.17], [0.55, -1.17], [0.35, -0.75], [0.05 + 0.02, -0.75]], rgba('#fff', 0.07));
    R(g, 0.45, -1.02, 0.6, 0.24, 0.01, shade(c, -0.18));
    R(g, 0.5, -0.99, 0.5, 0.18, 0, '#f3efe2');
    g.strokeStyle = rgba('#000', 0.45); g.lineWidth = 0.008;
    for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(0.54, -0.95 + i * 0.04); g.lineTo(0.96, -0.95 + i * 0.04); g.stroke(); }
    // keyboard shelf
    R(g, -0.02, -0.74, 1.54, 0.07, 0.012, vg(g, -0.74, -0.67, c, 0.22, -0.1));
    R(g, 0.08, -0.72, 1.34, 0.085, 0.004, '#f7f5ee');
    g.strokeStyle = rgba('#000', 0.3); g.lineWidth = 0.005;
    for (let i = 1; i < 30; i++) { const x = 0.08 + i * (1.34 / 30); g.beginPath(); g.moveTo(x, -0.72); g.lineTo(x, -0.635); g.stroke(); }
    for (let i = 0; i < 29; i++) { if ([0, 1, 3, 4, 5].includes(i % 7)) R(g, 0.08 + (i + 1) * (1.34 / 30) - 0.013, -0.72, 0.026, 0.052, 0.002, '#191a1c'); }
    R(g, -0.02, -0.64, 1.54, 0.05, 0.01, dk);
    R(g, 0.02, -0.6, 0.1, 0.5, 0.01, vg(g, -0.6, -0.1, dk)); R(g, 1.38, -0.6, 0.1, 0.5, 0.01, vg(g, -0.6, -0.1, dk));
    R(g, 0.66, -0.12, 0.05, 0.03, 0.01, '#c9a04a'); R(g, 0.79, -0.12, 0.05, 0.03, 0.01, '#c9a04a');
  },
  table(g, c) {
    floorShadow(g, 0, 1.9);
    const seat = c === ENAMEL ? '#7f9aa8' : mix(c, '#e9dcc0', 0.75);
    chairSide(g, 0.03, 1, seat, shade(c, -0.12));
    chairSide(g, 1.87, -1, seat, shade(c, -0.12));
    leg(g, 0.5, -0.74, 0.07, shade(c, -0.08)); leg(g, 1.33, -0.74, 0.07, shade(c, -0.08));
    woodPanel(g, 0.47, -0.71, 0.96, 0.07, shade(c, -0.1), 0.005);
    woodPanel(g, 0.38, -0.78, 1.14, 0.06, c, 0.015);
    // fruit bowl
    g.beginPath(); g.moveTo(0.82, -0.86); g.quadraticCurveTo(0.95, -0.74, 1.08, -0.86); g.closePath(); g.fillStyle = '#e9e6de'; g.fill();
    E(g, 0.9, -0.88, 0.045, 0.045, '#c4543c'); E(g, 0.98, -0.89, 0.045, 0.045, '#d9a43c'); E(g, 1.03, -0.87, 0.04, 0.04, '#7f9a4c');
  },
  kitchen(g, c) {
    floorShadow(g, 0, 2.4);
    R(g, 0.03, -0.1, 2.34, 0.1, 0, '#3a3d40');
    R(g, 0, -0.9, 2.4, 0.81, 0.005, vg(g, -0.9, -0.09, c, 0.06, -0.12));
    const door = (x, y, w, h, handle = 'top') => {
      R(g, x, y, w, h, 0.012, vg(g, y, y + h, shade(c, 0.05), 0.07, -0.08));
      g.strokeStyle = rgba('#000', 0.2); g.lineWidth = 0.01; rr(g, x, y, w, h, 0.012); g.stroke();
      if (handle === 'top') R(g, x + w / 2 - 0.09, y + 0.05, 0.18, 0.022, 0.01, cyl(g, 0, 1, STEEL));
      else R(g, handle === 'l' ? x + 0.04 : x + w - 0.062, y + 0.06, 0.022, 0.18, 0.01, STEEL);
    };
    // drawers
    for (let i = 0; i < 3; i++) door(0.02, -0.87 + i * 0.26, 0.56, 0.24);
    // oven
    R(g, 0.61, -0.87, 0.58, 0.76, 0.012, '#2a2d31');
    R(g, 0.66, -0.66, 0.48, 0.44, 0.02, vgrad(g, -0.66, -0.22, [[0, '#4a4f56'], [1, '#17191c']]));
    P(g, [[0.78, -0.66], [0.95, -0.66], [0.8, -0.22], [0.66, -0.22], [0.66, -0.4]], rgba('#fff', 0.06));
    R(g, 0.67, -0.73, 0.46, 0.028, 0.012, cyl(g, 0, 1, STEEL));
    for (let i = 0; i < 4; i++) E(g, 0.7 + i * 0.13, -0.81, 0.026, 0.026, '#c9ced3');
    // sink cupboards
    door(1.22, -0.87, 0.57, 0.76, 'r'); door(1.81, -0.87, 0.57, 0.76, 'l');
    // worktop
    R(g, -0.02, -0.95, 2.44, 0.055, 0.01, vg(g, -0.95, -0.895, '#4a4741', 0.25, -0.1));
    // hob with a pan
    R(g, 0.66, -0.965, 0.48, 0.018, 0.005, '#17191c');
    R(g, 0.72, -1.07, 0.26, 0.105, 0.015, cyl(g, 0.72, 0.98, '#8d949c'));
    R(g, 0.7, -1.085, 0.3, 0.022, 0.01, '#6d737a');
    L(g, 0.98, -1.04, 1.12, -1.05, '#2a2d31', 0.025); E(g, 0.85, -1.1, 0.025, 0.015, '#2a2d31');
    // sink and tap
    R(g, 1.34, -0.962, 0.74, 0.02, 0.008, cyl(g, 0, 1, '#c9ced3'));
    g.beginPath(); g.moveTo(1.9, -0.96); g.lineTo(1.9, -1.19); g.quadraticCurveTo(1.9, -1.25, 1.84, -1.25); g.lineTo(1.74, -1.25); g.quadraticCurveTo(1.69, -1.25, 1.69, -1.2);
    g.strokeStyle = '#aab0b7'; g.lineWidth = 0.035; g.lineCap = 'round'; g.stroke();
    g.strokeStyle = rgba('#fff', 0.5); g.lineWidth = 0.01; g.stroke();
    L(g, 1.9, -1.02, 1.97, -1.05, '#aab0b7', 0.025);
    // a chopping board and a jar
    R(g, 0.14, -1.2, 0.2, 0.25, 0.02, OAK); R(g, 0.4, -1.1, 0.1, 0.15, 0.02, rgba('#d9e6ea', 0.9)); R(g, 0.395, -1.115, 0.11, 0.03, 0.01, WALNUT);
    R(g, 2.18, -1.13, 0.12, 0.18, 0.03, '#f1efea'); E(g, 2.24, -1.16, 0.09, 0.06, '#6f9a4a'); E(g, 2.2, -1.2, 0.05, 0.06, '#5a8540');
  },
  fridge(g, c) {
    floorShadow(g, 0, 0.7);
    R(g, 0.03, -0.04, 0.64, 0.04, 0, '#3a3d40');
    R(g, 0, -1.8, 0.7, 1.77, 0.03, hgrad(g, 0, 0.7, [[0, shade(c, 0.12)], [0.2, shade(c, 0.22)], [0.75, c], [1, shade(c, -0.22)]]));
    L(g, 0.01, -1.22, 0.69, -1.22, rgba('#000', 0.3), 0.014, 'butt');
    L(g, 0.01, -1.205, 0.69, -1.205, rgba('#fff', 0.3), 0.008, 'butt');
    R(g, 0.07, -1.62, 0.03, 0.32, 0.015, cyl(g, 0.07, 0.1, '#8d949c'));
    R(g, 0.07, -1.12, 0.03, 0.5, 0.015, cyl(g, 0.07, 0.1, '#8d949c'));
    R(g, 0.44, -1.68, 0.16, 0.05, 0.01, rgba('#000', 0.25)); R(g, 0.46, -1.668, 0.05, 0.026, 0.005, '#8fd0e0');
  },
  bath(g, c) {
    floorShadow(g, 0, 1.7);
    // shower riser, rail and head
    L(g, 0.12, -0.6, 0.12, -1.86, '#aab0b7', 0.03, 'butt');
    L(g, 0.04, -1.9, 1.68, -1.9, '#aab0b7', 0.03);
    g.beginPath(); g.moveTo(0.12, -1.7); g.quadraticCurveTo(0.14, -1.82, 0.34, -1.78); g.strokeStyle = '#aab0b7'; g.lineWidth = 0.028; g.stroke();
    P(g, [[0.28, -1.8], [0.46, -1.74], [0.4, -1.66], [0.26, -1.74]], '#c9ced3');
    // curtain, pulled half open
    g.beginPath(); g.moveTo(0.95, -1.88);
    for (let i = 0; i <= 6; i++) { const x = 0.95 + i * 0.12; g.lineTo(x, -1.88); }
    g.lineTo(1.67, -0.5);
    for (let i = 6; i >= 0; i--) { const x = 0.95 + i * 0.12; g.quadraticCurveTo(x + 0.06, -0.44, x, -0.5); }
    g.closePath(); g.fillStyle = c; g.fill();
    for (let i = 0; i < 6; i++) {
      const x = 0.95 + i * 0.12;
      g.fillStyle = hgrad(g, x, x + 0.12, [[0, rgba('#000', 0.2)], [0.45, rgba('#fff', 0.2)], [1, rgba('#000', 0.14)]]);
      g.fillRect(x, -1.88, 0.12, 1.4);
      E(g, x + 0.06, -1.9, 0.022, 0.03, '#8d949c');
    }
    // tub
    leg(g, 0.14, -0.1, 0.07, '#8d949c'); leg(g, 1.49, -0.1, 0.07, '#8d949c');
    g.beginPath(); g.moveTo(0.02, -0.6); g.lineTo(1.68, -0.6); g.quadraticCurveTo(1.66, -0.08, 1.4, -0.07); g.lineTo(0.3, -0.07); g.quadraticCurveTo(0.04, -0.08, 0.02, -0.6); g.closePath();
    g.fillStyle = vgrad(g, -0.6, -0.07, [[0, '#fbfaf7'], [0.6, '#eceae4'], [1, '#c9c6be']]); g.fill();
    R(g, -0.01, -0.65, 1.72, 0.07, 0.035, vg(g, -0.65, -0.58, '#fbfaf7', 0.02, -0.1));
    g.beginPath(); g.moveTo(0.3, -0.5); g.quadraticCurveTo(0.2, -0.3, 0.38, -0.16); g.strokeStyle = rgba('#fff', 0.8); g.lineWidth = 0.03; g.lineCap = 'round'; g.stroke();
    // tap
    L(g, 0.26, -0.66, 0.26, -0.8, '#aab0b7', 0.035, 'butt'); L(g, 0.26, -0.8, 0.4, -0.8, '#aab0b7', 0.035); L(g, 0.4, -0.8, 0.4, -0.75, '#aab0b7', 0.03, 'butt');
    E(g, 0.26, -0.84, 0.045, 0.03, '#c9ced3');
  },
  toilet(g, c) {
    floorShadow(g, 0, 0.7);
    R(g, 0.02, -0.82, 0.24, 0.42, 0.03, vgrad(g, -0.82, -0.4, [[0, '#fbfaf7'], [1, '#dcd9d1']]));
    R(g, 0, -0.86, 0.28, 0.06, 0.02, '#f6f4ee');
    R(g, 0.1, -0.895, 0.08, 0.04, 0.012, STEEL);
    g.beginPath(); g.moveTo(0.12, -0.42); g.lineTo(0.68, -0.42); g.quadraticCurveTo(0.66, -0.2, 0.44, -0.18); g.lineTo(0.42, 0); g.lineTo(0.14, 0); g.lineTo(0.18, -0.2); g.closePath();
    g.fillStyle = hgrad(g, 0.12, 0.68, [[0, '#dcd9d1'], [0.4, '#fbfaf7'], [1, '#cfccc4']]); g.fill();
    R(g, 0.12, -0.47, 0.57, 0.055, 0.025, vg(g, -0.47, -0.415, c, 0.2, -0.15));
    R(g, 0.13, -0.5, 0.55, 0.035, 0.017, vg(g, -0.5, -0.465, c, 0.3, -0.05));
    R(g, 0.12, -0.03, 0.32, 0.03, 0.01, '#cfccc4');
  },
  basin(g, c) {
    floorShadow(g, 0.1, 0.5);
    // mirror
    R(g, 0.1, -1.75, 0.5, 0.6, 0.03, vg(g, -1.75, -1.15, c, 0.15, -0.2));
    R(g, 0.135, -1.715, 0.43, 0.53, 0.015, vgrad(g, -1.715, -1.185, [[0, '#dfeaf0'], [1, '#a9bec9']]));
    P(g, [[0.25, -1.715], [0.4, -1.715], [0.25, -1.185], [0.135, -1.185], [0.135, -1.45]], rgba('#fff', 0.35));
    // pedestal and bowl
    P(g, [[0.27, -0.7], [0.43, -0.7], [0.46, 0], [0.24, 0]], hgrad(g, 0.24, 0.46, [[0, '#d5d2ca'], [0.4, '#fbfaf7'], [1, '#c9c6be']]));
    g.beginPath(); g.moveTo(0.02, -0.88); g.lineTo(0.68, -0.88); g.quadraticCurveTo(0.66, -0.66, 0.44, -0.64); g.lineTo(0.26, -0.64); g.quadraticCurveTo(0.04, -0.66, 0.02, -0.88); g.closePath();
    g.fillStyle = vgrad(g, -0.88, -0.64, [[0, '#fbfaf7'], [1, '#cfccc4']]); g.fill();
    R(g, 0, -0.92, 0.7, 0.05, 0.025, '#fbfaf7');
    L(g, 0.35, -0.92, 0.35, -1.04, '#aab0b7', 0.03, 'butt'); L(g, 0.35, -1.04, 0.44, -1.04, '#aab0b7', 0.03);
    E(g, 0.28, -0.945, 0.03, 0.02, '#c9ced3');
    R(g, 0.55, -1.02, 0.07, 0.1, 0.015, rgba(c === ENAMEL ? '#7fb0c2' : c, 0.9)); R(g, 0.57, -1.06, 0.03, 0.04, 0.005, '#3a3d40');
  },
  lamp(g, c, o) {
    if (o.lit) glow(g, 0.25, -1.36, 1.1, 0.5);
    floorShadow(g, 0.08, 0.34);
    E(g, 0.25, -0.02, 0.17, 0.03, '#3a3d40');
    L(g, 0.25, -0.03, 0.25, -1.2, '#4a4d52', 0.025, 'butt'); L(g, 0.245, -0.03, 0.245, -1.2, rgba('#fff', 0.25), 0.006, 'butt');
    P(g, [[0.1, -1.6], [0.4, -1.6], [0.5, -1.18], [0, -1.18]], hgrad(g, 0, 0.5, [[0, shade(c, -0.18)], [0.4, shade(c, o.lit ? 0.45 : 0.2)], [1, shade(c, -0.25)]]));
    if (o.lit) P(g, [[0.1, -1.6], [0.4, -1.6], [0.5, -1.18], [0, -1.18]], 'rgba(255,240,190,0.35)');
    L(g, 0.0, -1.18, 0.5, -1.18, rgba('#000', 0.2), 0.012);
  },
  pendant(g, c, o) {
    if (o.lit) glow(g, 0.3, 0.66, 1.2, 0.55);
    L(g, 0.3, 0, 0.3, 0.38, '#2a2d31', 0.015, 'butt');
    R(g, 0.24, 0, 0.12, 0.035, 0.012, '#4a4d52');
    E(g, 0.3, 0.66, 0.07, 0.06, o.lit ? '#fff3c4' : '#eae6d6');
    g.beginPath(); g.moveTo(0.02, 0.66); g.quadraticCurveTo(0.04, 0.36, 0.3, 0.36); g.quadraticCurveTo(0.56, 0.36, 0.58, 0.66); g.closePath();
    g.fillStyle = hgrad(g, 0.02, 0.58, [[0, shade(c, -0.2)], [0.35, shade(c, 0.25)], [1, shade(c, -0.3)]]); g.fill();
    E(g, 0.3, 0.66, 0.28, 0.03, shade(c, -0.4));
    if (o.lit) E(g, 0.3, 0.66, 0.24, 0.022, '#fff3c4');
  },
  rug(g, c) {
    const top = -0.24;
    P(g, [[0, 0], [1.8, 0], [1.62, top], [0.18, top]], vg(g, top, 0, c, -0.05, 0.1));
    P(g, [[0.1, -0.03], [1.7, -0.03], [1.56, top + 0.03], [0.24, top + 0.03]], rgba('#f1e3c4', 0.5));
    P(g, [[0.2, -0.06], [1.6, -0.06], [1.49, top + 0.06], [0.31, top + 0.06]], shade(c, -0.12));
    for (let i = 0; i < 5; i++) {
      const x = 0.5 + i * 0.2;
      P(g, [[x, -0.09], [x + 0.08, -0.12], [x, -0.15], [x - 0.08, -0.12]], rgba('#f1e3c4', 0.75));
    }
    g.strokeStyle = rgba('#f1e3c4', 0.8); g.lineWidth = 0.012;
    for (let i = 0; i <= 12; i++) { const x = i * 0.15; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 0.025); g.stroke(); }
  },
  plant(g, c) {
    floorShadow(g, 0.14, 0.32);
    const leaf = (x, y, len, ang, col) => {
      g.save(); g.translate(x, y); g.rotate(ang);
      g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(len * 0.3, -len * 0.3, len * 0.8, -len * 0.22, len, 0); g.bezierCurveTo(len * 0.8, len * 0.22, len * 0.3, len * 0.3, 0, 0);
      g.fillStyle = col; g.fill();
      g.strokeStyle = rgba('#fff', 0.18); g.lineWidth = 0.008; g.beginPath(); g.moveTo(0, 0); g.lineTo(len * 0.9, 0); g.stroke();
      g.restore();
    };
    const greens = ['#3f6b3a', '#4f8046', '#5f9550', '#2f5a34'];
    const L0 = [[-2.5, 0.42], [-2.1, 0.5], [-1.75, 0.58], [-1.57, 0.66], [-1.3, 0.56], [-1.0, 0.5], [-0.6, 0.42], [-1.9, 0.36], [-1.2, 0.36]];
    L0.forEach(([a, len], i) => {
      g.strokeStyle = '#3f6b3a'; g.lineWidth = 0.014;
      const sx = 0.3 + Math.cos(a) * 0.2; const sy = -0.4 + Math.sin(a) * 0.2;
      g.beginPath(); g.moveTo(0.3, -0.36); g.lineTo(sx, sy); g.stroke();
      leaf(sx, sy, len * 0.75, a, greens[i % 4]);
    });
    P(g, [[0.13, -0.4], [0.47, -0.4], [0.42, 0], [0.18, 0]], hgrad(g, 0.13, 0.47, [[0, shade(c, -0.15)], [0.35, shade(c, 0.2)], [1, shade(c, -0.3)]]));
    R(g, 0.11, -0.43, 0.38, 0.06, 0.015, hgrad(g, 0.11, 0.49, [[0, shade(c, -0.1)], [0.35, shade(c, 0.28)], [1, shade(c, -0.25)]]));
  },
  picture(g, c) {
    R(g, 0.015, -0.585, 0.8, 0.6, 0.01, rgba('#000', 0.14));
    R(g, 0, -0.6, 0.8, 0.6, 0.012, vg(g, -0.6, 0, c, 0.2, -0.2));
    R(g, 0.05, -0.55, 0.7, 0.5, 0, '#f4f1e8');
    g.save(); g.beginPath(); g.rect(0.1, -0.5, 0.6, 0.4); g.clip();
    g.fillStyle = vgrad(g, -0.5, -0.1, [[0, '#a9c9dc'], [0.6, '#e9dcc4'], [1, '#e9dcc4']]); g.fillRect(0.1, -0.5, 0.6, 0.4);
    E(g, 0.56, -0.4, 0.04, 0.04, '#f6e3a0');
    P(g, [[0.1, -0.2], [0.28, -0.38], [0.4, -0.26], [0.5, -0.34], [0.7, -0.18], [0.7, -0.1], [0.1, -0.1]], '#7f93a3');
    P(g, [[0.1, -0.16], [0.3, -0.24], [0.5, -0.17], [0.7, -0.23], [0.7, -0.1], [0.1, -0.1]], '#6f8f68');
    g.restore();
    g.strokeStyle = rgba('#000', 0.15); g.lineWidth = 0.008; g.strokeRect(0.05, -0.55, 0.7, 0.5);
  },
  dogbed(g, c) {
    floorShadow(g, 0.02, 0.86);
    R(g, 0, -0.26, 0.9, 0.26, 0.11, vg(g, -0.26, 0, c, 0.15, -0.25));
    E(g, 0.45, -0.2, 0.34, 0.07, mix(c, '#f1e3c4', 0.7));
    R(g, 0.02, -0.32, 0.86, 0.15, 0.075, vg(g, -0.32, -0.17, shade(c, 0.08), 0.2, -0.12));
    E(g, 0.45, -0.21, 0.33, 0.055, mix(c, '#f6ecd8', 0.8));
    // a chew bone
    g.save(); g.translate(0.5, -0.23); g.rotate(-0.15);
    R(g, -0.08, -0.016, 0.16, 0.032, 0.012, '#fbfaf3');
    [[-0.085, -0.02], [-0.085, 0.02], [0.085, -0.02], [0.085, 0.02]].forEach(([x, y]) => E(g, x, y, 0.024, 0.022, '#fbfaf3'));
    g.restore();
  },
};

/** Draw one piece in metres (see FURNITURE for its box). */
export function drawFurniture(ctx, id, color, o = {}) {
  const f = FBY.get(id);
  const fn = DRAW_F[id];
  ctx.save();
  ctx.lineJoin = 'round';
  if (!fn || !f) {
    R(ctx, 0, -0.6, 0.6, 0.6, 0.02, vg(ctx, -0.6, 0, '#b89a6c'));
  } else {
    fn(ctx, color || f.colors[0], o);
  }
  ctx.restore();
}

const urlCache = new Map();
function canvas2x(px) {
  const c = document.createElement('canvas');
  c.width = px * 2; c.height = px * 2;
  const g = c.getContext('2d'); g.scale(2, 2);
  return { c, g };
}

/** A square PNG of a furniture piece for catalogue cards. */
export function furnitureURL(id, color, px = 96) {
  const f = FBY.get(id);
  const col = color || (f ? f.colors[0] : '');
  const key = `F:${id}:${col}:${px}`;
  if (urlCache.has(key)) return urlCache.get(key);
  const { c, g } = canvas2x(px);
  const w = f ? f.w : 0.6; const h = f ? f.h : 0.6;
  const padH = f && f.mount === 'rug' ? 0.05 : 0;
  const s = Math.min((px * 0.9) / w, (px * 0.9) / (h + padH));
  g.translate(px / 2 - (w * s) / 2, f && f.mount === 'ceiling' ? px / 2 - (h * s) / 2 : px / 2 + ((h - padH) * s) / 2);
  g.scale(s, s);
  drawFurniture(g, id, col, { lit: false });
  const url = c.toDataURL('image/png');
  urlCache.set(key, url);
  return url;
}

// ══════════════════════════════════════════════════════════════
// ICONS (drawn in a 100 x 100 box)
// ══════════════════════════════════════════════════════════════

function ground(g, cx = 50, y = 88, rx = 36, ry = 5.5) {
  g.save(); g.translate(cx, y); g.scale(1, ry / rx);
  const gr = g.createRadialGradient(0, 0, 0, 0, 0, rx);
  gr.addColorStop(0, 'rgba(0,0,0,0.34)'); gr.addColorStop(0.6, 'rgba(0,0,0,0.16)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.beginPath(); g.arc(0, 0, rx, 0, TAU); g.fill(); g.restore();
}
/** oblique box: front face x,y,w,h; the top and right side go back by (dx, -dy) */
function obox(g, x, y, w, h, dx, dy, front, top, side) {
  P(g, [[x, y], [x + w, y], [x + w + dx, y - dy], [x + dx, y - dy]], top);
  P(g, [[x + w, y], [x + w + dx, y - dy], [x + w + dx, y + h - dy], [x + w, y + h]], side);
  g.fillStyle = front; g.fillRect(x, y, w, h);
}
/** run `fn` in the space of an oblique top face (u across 0..w, v back 0..d) */
function onTop(g, x, y, dx, dy, d, fn) { g.save(); g.transform(1, 0, dx / d, -dy / d, x, y); fn(); g.restore(); }
function onSide(g, x, y, dx, dy, d, fn) { g.save(); g.transform(dx / d, -dy / d, 0, 1, x, y); fn(); g.restore(); }
function pallet(g, x, y, w, dx, dy) {
  const c = '#b49466';
  obox(g, x, y, w, 2.2, dx, dy, shade(c, -0.05), shade(c, 0.1), shade(c, -0.3));
  for (let i = 0; i < 3; i++) {
    const bx = x + i * (w - 7) / 2;
    g.fillStyle = shade(c, -0.22); g.fillRect(bx, y + 2.2, 7, 4);
  }
  g.fillStyle = shade(c, -0.4); g.fillRect(x + w, y + 2.2, 2, 4);
  g.fillStyle = shade(c, -0.1); g.fillRect(x, y + 6.2, w, 1.8);
}
function label(g, text, x, y, size, color = '#fff', align = 'center', weight = 700) {
  g.font = `${weight} ${size}px "Barlow Condensed", "Arial Narrow", Arial, sans-serif`;
  g.textAlign = align; g.textBaseline = 'middle'; g.fillStyle = color; g.fillText(text, x, y);
}
function woodLen(g, x1, y1, x2, y2, th, c = PINE) {
  // a length of timber from (x1,y1) to (x2,y2), thickness th
  const a = Math.atan2(y2 - y1, x2 - x1); const len = Math.hypot(x2 - x1, y2 - y1);
  g.save(); g.translate(x1, y1); g.rotate(a);
  g.fillStyle = vgrad(g, -th / 2, th / 2, [[0, shade(c, 0.18)], [0.5, c], [1, shade(c, -0.25)]]);
  g.fillRect(0, -th / 2, len, th);
  g.strokeStyle = rgba('#5a3d20', 0.18); g.lineWidth = 0.4;
  g.beginPath(); g.moveTo(1, -th * 0.15); g.lineTo(len - 1, -th * 0.1); g.moveTo(2, th * 0.2); g.lineTo(len - 2, th * 0.22); g.stroke();
  g.restore();
}
function endGrain(g, x, y, w, h, c = PINE) {
  g.fillStyle = shade(c, 0.12); g.fillRect(x, y, w, h);
  g.strokeStyle = rgba('#7a5a30', 0.35); g.lineWidth = 0.5;
  g.beginPath(); g.ellipse(x + w * 0.45, y + h * 0.55, w * 0.18, h * 0.16, 0, 0, TAU); g.stroke();
  g.beginPath(); g.ellipse(x + w * 0.45, y + h * 0.55, w * 0.34, h * 0.32, 0, 0, TAU); g.stroke();
  g.strokeStyle = rgba('#5a3d20', 0.5); g.lineWidth = 0.6; g.strokeRect(x, y, w, h);
}
function strap(g, x, y0, y1, dx, dy) {
  g.strokeStyle = '#23262a'; g.lineWidth = 1.3; g.lineCap = 'butt';
  g.beginPath(); g.moveTo(x, y1); g.lineTo(x, y0); g.lineTo(x + dx, y0 - dy); g.stroke();
}
function steelGrad(g, x0, x1) { return hgrad(g, x0, x1, [[0, '#8d949c'], [0.35, '#e3e7ea'], [0.6, '#b4bac1'], [1, '#7a8088']]); }
function handleWood(g, x1, y1, x2, y2, th) {
  const a = Math.atan2(y2 - y1, x2 - x1); const len = Math.hypot(x2 - x1, y2 - y1);
  g.save(); g.translate(x1, y1); g.rotate(a);
  rr(g, 0, -th / 2, len, th, th / 2);
  g.fillStyle = vgrad(g, -th / 2, th / 2, [[0, '#d9b47c'], [0.5, '#b98a50'], [1, '#7d5a30']]); g.fill();
  g.restore();
}
function roofStack(g, kind) {
  const col = { tiles_clay: '#b5553a', tiles_slate: '#4a525c', tiles_metal: '#4d6b5c' }[kind];
  const tk = kind.replace('tiles_', '');
  ground(g, 52, 88, 40, 5);
  pallet(g, 12, 78, 62, 14, 8);
  const x = 14; const y = 52; const w = 58; const h = 26; const dx = 14; const dy = 22;
  // front: edges of stacked tiles
  g.fillStyle = shade(col, -0.2); g.fillRect(x, y, w, h);
  const layers = kind === 'tiles_metal' ? 9 : 6;
  for (let i = 0; i < layers; i++) {
    const yy = y + (i * h) / layers; const lh = h / layers;
    g.fillStyle = vgrad(g, yy, yy + lh, [[0, shade(col, 0.12)], [1, shade(col, -0.35)]]);
    if (kind === 'tiles_clay') {
      for (let k = 0; k < 8; k++) { g.beginPath(); g.ellipse(x + (k + 0.5) * (w / 8), yy + lh, w / 16, lh * 0.9, 0, Math.PI, 0); g.fill(); }
    } else if (kind === 'tiles_metal') {
      g.beginPath(); g.moveTo(x, yy + lh);
      for (let k = 0; k < 12; k++) { const xx = x + k * (w / 12); g.lineTo(xx + w / 48, yy + lh * 0.2); g.lineTo(xx + w / 16, yy + lh * 0.2); g.lineTo(xx + w / 12, yy + lh); }
      g.closePath(); g.fill();
    } else g.fillRect(x, yy + 0.6, w, lh - 0.9);
  }
  // side
  P(g, [[x + w, y], [x + w + dx, y - dy], [x + w + dx, y + h - dy], [x + w, y + h]], shade(col, -0.45));
  for (let i = 1; i < layers; i++) { const yy = y + (i * h) / layers; L(g, x + w, yy, x + w + dx, yy - dy, rgba('#000', 0.3), 0.6, 'butt'); }
  // top: the real roof texture
  onTop(g, x, y, dx, dy, 22, () => {
    g.fillStyle = texPat(g, 'roof', tk, kind === 'tiles_metal' ? 30 : 26); g.fillRect(0, 0, w, 22);
    g.fillStyle = vgrad(g, 0, 22, [[0, 'rgba(0,0,0,0.12)'], [1, 'rgba(255,255,255,0.08)']]); g.fillRect(0, 0, w, 22);
  });
  strap(g, x + 16, y, y + h, dx, dy); strap(g, x + 42, y, y + h, dx, dy);
}
function tinBody(g, x, y, w, h, c) {
  g.fillStyle = cyl(g, x, x + w, c);
  g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + h); g.ellipse(x + w / 2, y + h, w / 2, w * 0.14, 0, Math.PI, 0, true); g.lineTo(x + w, y); g.closePath(); g.fill();
}
function rollEnd(g, cx, cy, rx, ry, c, turns = 4) {
  E(g, cx, cy, rx, ry, shade(c, 0.1));
  g.strokeStyle = rgba('#000', 0.25); g.lineWidth = 0.7;
  g.beginPath();
  for (let a = 0; a < turns * TAU; a += 0.15) {
    const k = 1 - a / (turns * TAU) * 0.85;
    const px = cx + Math.cos(a) * rx * k; const py = cy + Math.sin(a) * ry * k;
    if (a === 0) g.moveTo(px, py); else g.lineTo(px, py);
  }
  g.stroke();
}

const ICONS = {
  cement(g) {
    ground(g, 50, 89, 30, 5);
    const paper = '#c9b89a';
    g.beginPath(); g.moveTo(27, 16); g.quadraticCurveTo(50, 12, 73, 16); g.quadraticCurveTo(79, 50, 75, 88); g.quadraticCurveTo(50, 92, 25, 88); g.quadraticCurveTo(21, 50, 27, 16); g.closePath();
    g.fillStyle = hgrad(g, 22, 78, [[0, shade(paper, -0.25)], [0.25, shade(paper, 0.15)], [0.7, paper], [1, shade(paper, -0.32)]]); g.fill();
    g.save(); g.clip();
    g.fillStyle = '#3f5f7a'; g.fillRect(18, 34, 64, 34);
    g.fillStyle = hgrad(g, 22, 78, [[0, 'rgba(0,0,0,0.25)'], [0.25, 'rgba(255,255,255,0.12)'], [0.7, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.3)']]); g.fillRect(18, 34, 64, 34);
    g.fillStyle = rgba('#000', 0.1); g.fillRect(18, 18, 64, 5); g.fillRect(18, 82, 64, 3);
    g.strokeStyle = rgba('#000', 0.12); g.lineWidth = 0.6;
    g.beginPath(); g.moveTo(32, 24); g.quadraticCurveTo(38, 30, 34, 34); g.moveTo(64, 70); g.quadraticCurveTo(60, 78, 66, 84); g.stroke();
    g.restore();
    label(g, 'CEMENT', 50, 48, 15.5); label(g, '25 kg', 50, 61, 8.5, 'rgba(255,255,255,0.85)', 'center', 600);
    L(g, 30, 19, 70, 19, rgba('#000', 0.25), 0.7, 'butt');
  },
  gravel(g) {
    ground(g, 50, 88, 38, 6);
    const bag = '#e9e6dc';
    // loops
    g.strokeStyle = '#3f6f9c'; g.lineWidth = 3; g.lineCap = 'round';
    g.beginPath(); g.moveTo(22, 40); g.quadraticCurveTo(16, 22, 28, 28); g.stroke();
    g.beginPath(); g.moveTo(78, 34); g.quadraticCurveTo(88, 16, 90, 30); g.stroke();
    obox(g, 16, 40, 56, 46, 16, 10, hgrad(g, 16, 72, [[0, shade(bag, -0.14)], [0.3, bag], [1, shade(bag, -0.1)]]), '#b9a47c', shade(bag, -0.3));
    // heap of sand and stones on top
    g.beginPath(); g.moveTo(17, 40); g.quadraticCurveTo(40, 14, 62, 26); g.quadraticCurveTo(80, 22, 87, 31); g.lineTo(72, 40); g.closePath();
    g.fillStyle = vgrad(g, 18, 40, [[0, '#d9c08c'], [1, '#a98f62']]); g.fill();
    g.save(); g.clip();
    const r = rng(5);
    for (let i = 0; i < 46; i++) E(g, 18 + r() * 68, 20 + r() * 20, 1 + r() * 2.2, 0.8 + r() * 1.6, shade(['#8d8f93', '#b9b4a8', '#6f6a62', '#d9d2c2'][i % 4], (r() - 0.5) * 0.2), r() * 3);
    g.restore();
    // weave + label
    g.strokeStyle = rgba('#000', 0.05); g.lineWidth = 0.5;
    for (let i = 1; i < 12; i++) { g.beginPath(); g.moveTo(16, 40 + i * 3.8); g.lineTo(72, 40 + i * 3.8); g.stroke(); }
    g.fillStyle = '#3f6f9c'; g.fillRect(22, 54, 44, 18);
    label(g, 'SAND +', 44, 59.5, 8); label(g, 'GRAVEL', 44, 67, 8);
    L(g, 16, 40, 72, 40, rgba('#000', 0.25), 0.8, 'butt');
  },
  bricks(g, o) {
    const col = BRICK_COLORS[o.color] ? o.color : 'red';
    const base = BRICK_COLORS[col].base;
    ground(g, 52, 88, 40, 5);
    pallet(g, 12, 78, 62, 14, 8);
    const x = 14; const y = 34; const w = 58; const h = 44; const dx = 14; const dy = 8;
    g.fillStyle = texPat(g, 'brick', col, 22, x, y); g.fillRect(x, y, w, h);
    onSide(g, x + w, y, dx, dy, 14, () => {
      g.fillStyle = texPat(g, 'brick', col, 22); g.fillRect(0, 0, 14, h);
      g.fillStyle = 'rgba(0,0,0,0.36)'; g.fillRect(0, 0, 14, h);
    });
    onTop(g, x, y, dx, dy, 14, () => {
      g.fillStyle = texPat(g, 'brick', col, 22); g.fillRect(0, 0, w, 14);
      g.fillStyle = rgba(shade(base, 0.5), 0.3); g.fillRect(0, 0, w, 14);
    });
    g.fillStyle = hgrad(g, x, x + w, [[0, 'rgba(255,255,255,0.08)'], [1, 'rgba(0,0,0,0.12)']]); g.fillRect(x, y, w, h);
    strap(g, x + 15, y, y + h, dx, dy); strap(g, x + 43, y, y + h, dx, dy);
  },
  mortar(g) {
    ground(g, 50, 88, 38, 5);
    // trowel standing in the tub
    handleWood(g, 76, 12, 66, 28, 6);
    L(g, 66, 28, 62, 36, '#8d949c', 2.2, 'butt');
    P(g, [[50, 30], [72, 40], [58, 62]], hgrad(g, 50, 72, [[0, '#e3e7ea'], [1, '#8d949c']]));
    // mortar heap
    g.beginPath(); g.moveTo(18, 54); g.quadraticCurveTo(34, 34, 52, 44); g.quadraticCurveTo(70, 38, 82, 54); g.closePath();
    g.fillStyle = vgrad(g, 38, 56, [[0, '#b9b6ae'], [1, '#8d8a82']]); g.fill();
    g.save(); g.clip(); const r = rng(9);
    for (let i = 0; i < 70; i++) { g.fillStyle = rgba(r() > 0.5 ? '#fff' : '#000', 0.12); g.fillRect(18 + r() * 64, 38 + r() * 18, 1, 1); }
    g.restore();
    // tub
    P(g, [[12, 52], [88, 52], [80, 86], [20, 86]], hgrad(g, 12, 88, [[0, '#17191c'], [0.3, '#3d4147'], [0.7, '#2a2d31'], [1, '#101113']]));
    R(g, 9, 49, 82, 6.5, 3, hgrad(g, 9, 91, [[0, '#23262a'], [0.3, '#52575e'], [1, '#1b1d20']]));
    label(g, 'MORTAR', 50, 70, 10.5, 'rgba(255,255,255,0.8)');
  },
  studs(g) {
    ground(g, 50, 88, 40, 5);
    const x = 10; const y = 50; const s = 11; const dx = 46; const dy = 30;
    // long bodies going back
    P(g, [[x, y], [x + 3 * s, y], [x + 3 * s + dx, y - dy], [x + dx, y - dy]], shade(PINE, 0.12));
    P(g, [[x + 3 * s, y], [x + 3 * s + dx, y - dy], [x + 3 * s + dx, y + 3 * s - dy], [x + 3 * s, y + 3 * s]], shade(PINE, -0.22));
    for (let i = 1; i < 3; i++) {
      L(g, x + i * s, y, x + i * s + dx, y - dy, rgba('#5a3d20', 0.35), 0.6, 'butt');
      L(g, x + 3 * s, y + i * s, x + 3 * s + dx, y + i * s - dy, rgba('#3a2510', 0.4), 0.6, 'butt');
    }
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) endGrain(g, x + i * s, y + j * s, s, s);
    // straps round the bundle
    [0.3, 0.72].forEach((t) => {
      const sx = x + dx * t; const sy = y - dy * t;
      g.strokeStyle = '#23262a'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + 3 * s, sy); g.lineTo(sx + 3 * s, sy + 3 * s); g.stroke();
    });
  },
  frame(g) {
    ground(g, 50, 89, 38, 4);
    const c = PINE;
    for (let i = 0; i < 5; i++) { const x = 14 + i * 16.5; woodLen(g, x + 3, 86, x + 3, 16, 6, c); }
    woodLen(g, 17, 52, 83, 52, 5, shade(c, -0.06));
    woodLen(g, 12, 15, 88, 15, 6.5, shade(c, 0.05)); woodLen(g, 12, 85, 88, 85, 6.5, shade(c, -0.05));
    woodLen(g, 20, 82, 47, 20, 4.5, shade(c, -0.1));
    g.fillStyle = '#6d737a';
    for (let i = 0; i < 5; i++) { const x = 17 + i * 16.5; E(g, x, 15, 0.9, 0.9, '#5b6066'); E(g, x, 85, 0.9, 0.9, '#5b6066'); }
  },
  cladding(g, o) {
    const base = BOARD_COLORS[o.color] || BOARD_COLORS.natural;
    ground(g, 50, 88, 42, 5);
    const x = 8; const y = 56; const w = 56; const h = 26; const dx = 30; const dy = 26;
    // top: long boards running back
    P(g, [[x, y], [x + w, y], [x + w + dx, y - dy], [x + dx, y - dy]], shade(base, 0.1));
    for (let i = 0; i <= 5; i++) {
      const bx = x + (i * w) / 5;
      if (i < 5) P(g, [[bx, y], [bx + w / 5, y], [bx + w / 5 + dx, y - dy], [bx + dx, y - dy]], shade(base, [0.1, 0.02, 0.14, 0.05, 0.1][i]));
      L(g, bx, y, bx + dx, y - dy, rgba('#000', 0.28), 0.6, 'butt');
    }
    P(g, [[x + w, y], [x + w + dx, y - dy], [x + w + dx, y + h - dy], [x + w, y + h]], shade(base, -0.35));
    for (let j = 1; j < 4; j++) L(g, x + w, y + (j * h) / 4, x + w + dx, y + (j * h) / 4 - dy, rgba('#000', 0.3), 0.6, 'butt');
    // front: board ends (bare timber where they were cut)
    for (let j = 0; j < 4; j++) for (let i = 0; i < 5; i++) {
      const bx = x + (i * w) / 5; const by = y + (j * h) / 4;
      g.fillStyle = shade(PINE, 0.05 - j * 0.03); g.fillRect(bx, by, w / 5, h / 4);
      g.fillStyle = base; g.fillRect(bx, by, w / 5, 1.6);
      g.strokeStyle = rgba('#5a3d20', 0.45); g.lineWidth = 0.5; g.strokeRect(bx, by, w / 5, h / 4);
    }
    g.fillStyle = '#b49466'; g.fillRect(x + 6, y + h, 8, 4); g.fillRect(x + w - 14, y + h, 8, 4);
  },
  nails(g) {
    ground(g, 50, 88, 38, 5);
    const c = '#b8935c';
    obox(g, 14, 50, 44, 34, 14, 9, hgrad(g, 14, 58, [[0, shade(c, 0.05)], [1, shade(c, -0.1)]]), shade(c, -0.45), shade(c, -0.3));
    // open top with nails inside
    P(g, [[17, 49], [57, 49], [69, 42], [29, 42]], '#3a3026');
    for (let i = 0; i < 9; i++) L(g, 22 + i * 4.4, 47.5, 31 + i * 4.2, 43, '#c9ced3', 1.1);
    g.fillStyle = '#f1efe6'; g.fillRect(18, 58, 36, 18);
    label(g, 'NAILS', 36, 64.5, 10, '#2c3036');
    L(g, 24, 71.5, 46, 71.5, '#6d737a', 1.4); L(g, 24, 69.6, 24, 73.4, '#6d737a', 1.6, 'butt');
    // hammer leaning on the box
    handleWood(g, 84, 86, 70, 34, 5.5);
    g.save(); g.translate(69, 30); g.rotate(-0.26);
    R(g, -13, -6, 23, 11, 2, vgrad(g, -6, 5, [[0, '#9aa0a8'], [0.4, '#5b6066'], [1, '#2a2d31']]));
    R(g, 8, -7.5, 6, 14, 1.5, vgrad(g, -7, 7, [[0, '#b4bac1'], [1, '#3a3d40']]));
    g.beginPath(); g.moveTo(-12, -6); g.quadraticCurveTo(-22, -6, -24, 3); g.quadraticCurveTo(-18, -1, -12, 2); g.closePath(); g.fillStyle = '#4a4f56'; g.fill();
    g.restore();
  },
  joists(g) {
    // three long, heavy beams stacked side-on
    ground(g, 50, 88, 46, 5);
    const x = 5; const w = 72; const bh = 13; const dx = 16; const dy = 9;
    for (let j = 2; j >= 0; j--) {
      const y = 36 + j * bh; const t = [0.06, -0.02, 0.03][j];
      if (j === 0) P(g, [[x, y], [x + w, y], [x + w + dx, y - dy], [x + dx, y - dy]], shade(PINE, 0.2));
      g.fillStyle = vgrad(g, y, y + bh, [[0, shade(PINE, 0.1 + t)], [1, shade(PINE, -0.16 + t)]]); g.fillRect(x, y, w, bh);
      const r = rng(31 + j);
      g.strokeStyle = rgba('#5a3d20', 0.2); g.lineWidth = 0.5;
      for (let i = 0; i < 3; i++) { const yy = y + 2.5 + i * 3.6; g.beginPath(); g.moveTo(x + 1, yy); g.bezierCurveTo(x + w * 0.3, yy + (r() - 0.5) * 2.4, x + w * 0.7, yy + (r() - 0.5) * 2.4, x + w - 1, yy); g.stroke(); }
      E(g, x + 14 + r() * 40, y + bh * 0.5, 2.2, 1.3, rgba('#5a3d20', 0.35));
      g.strokeStyle = rgba('#3a2510', 0.45); g.lineWidth = 0.7; g.strokeRect(x, y, w, bh);
      onSide(g, x + w, y, dx, dy, 16, () => { endGrain(g, 0, 0, 16, bh); g.fillStyle = 'rgba(0,0,0,0.16)'; g.fillRect(0, 0, 16, bh); });
    }
    g.fillStyle = '#8d7350'; g.fillRect(x + 8, 75, 9, 5); g.fillRect(x + w - 17, 75, 9, 5);
  },
  roofbeams(g) {
    ground(g, 50, 88, 42, 4);
    const c = PINE;
    woodLen(g, 50, 30, 50, 76, 4.5, shade(c, -0.08));
    woodLen(g, 50, 74, 31, 52, 4, shade(c, -0.12)); woodLen(g, 50, 74, 69, 52, 4, shade(c, -0.12));
    woodLen(g, 8, 80, 92, 80, 7, c);
    woodLen(g, 9, 79, 51, 24, 6.5, shade(c, 0.06));
    woodLen(g, 91, 79, 49, 24, 6.5, shade(c, -0.04));
    // nail plates
    [[50, 27], [13, 78], [87, 78], [50, 77], [31, 52], [69, 52]].forEach(([x, y]) => { R(g, x - 3.2, y - 2.6, 6.4, 5.2, 0.8, '#aab0b7'); E(g, x - 1.5, y, 0.5, 0.5, '#5b6066'); E(g, x + 1.5, y, 0.5, 0.5, '#5b6066'); });
  },
  tiles_clay(g) { roofStack(g, 'tiles_clay'); },
  tiles_slate(g) { roofStack(g, 'tiles_slate'); },
  tiles_metal(g) { roofStack(g, 'tiles_metal'); },
  pipes(g) {
    ground(g, 50, 88, 40, 5);
    const pipe = (x1, y1, x2, y2, th, c) => {
      const a = Math.atan2(y2 - y1, x2 - x1); const len = Math.hypot(x2 - x1, y2 - y1);
      g.save(); g.translate(x1, y1); g.rotate(a);
      g.fillStyle = vgrad(g, -th / 2, th / 2, [[0, shade(c, -0.25)], [0.3, shade(c, 0.4)], [0.6, c], [1, shade(c, -0.4)]]);
      g.fillRect(0, -th / 2, len, th);
      E(g, len, 0, th * 0.22, th / 2, shade(c, -0.5)); E(g, len, 0, th * 0.12, th * 0.32, '#17191c');
      g.restore();
    };
    pipe(10, 78, 80, 30, 8, '#c77f4a');
    pipe(14, 62, 78, 18, 7, '#c77f4a');
    pipe(8, 86, 88, 60, 10, '#4f86c2');
    // elbow fitting
    g.save(); g.translate(64, 76);
    g.strokeStyle = cyl(g, -14, 14, '#d0935c'); g.lineWidth = 11; g.lineCap = 'butt';
    g.beginPath(); g.moveTo(-12, 8); g.lineTo(2, 8); g.quadraticCurveTo(12, 8, 12, -2); g.lineTo(12, -14); g.strokeStyle = '#b9703c'; g.stroke();
    g.lineWidth = 4; g.strokeStyle = rgba('#fff', 0.3); g.beginPath(); g.moveTo(-12, 5.5); g.lineTo(2, 5.5); g.quadraticCurveTo(9.5, 5.5, 9.5, -2); g.lineTo(9.5, -14); g.stroke();
    R(g, -15, 1, 5, 14, 1, '#8d5a30'); R(g, 5, -17, 14, 5, 1, '#8d5a30');
    g.restore();
  },
  cables(g) {
    ground(g, 50, 89, 36, 5);
    const flange = '#b08a5e';
    // back flange
    E(g, 60, 48, 24, 36, shade(flange, -0.3));
    // wound cable
    g.fillStyle = '#e0b030';
    g.beginPath(); g.ellipse(58, 48, 17, 27, 0, -Math.PI / 2, Math.PI / 2); g.lineTo(42, 75); g.ellipse(42, 48, 17, 27, 0, Math.PI / 2, -Math.PI / 2, true); g.closePath(); g.fill();
    g.fillStyle = vgrad(g, 21, 75, [[0, 'rgba(255,255,255,0.3)'], [0.4, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.35)']]); g.fill();
    g.strokeStyle = rgba('#7a5a00', 0.5); g.lineWidth = 0.7;
    for (let i = 0; i < 8; i++) { const x = 43 + i * 2.1; g.beginPath(); g.ellipse(x, 48, 17, 27, 0, -Math.PI / 2, Math.PI / 2); g.stroke(); }
    // front flange
    E(g, 40, 48, 25, 38, hgrad(g, 15, 65, [[0, shade(flange, 0.15)], [1, shade(flange, -0.15)]]));
    g.strokeStyle = rgba('#5a3d20', 0.4); g.lineWidth = 0.8; g.beginPath(); g.ellipse(40, 48, 25, 38, 0, 0, TAU); g.stroke();
    E(g, 40, 48, 8, 12, shade(flange, -0.3)); E(g, 40, 48, 3.4, 5, '#23262a');
    [0, 1, 2, 3].forEach((i) => { const a = i * (TAU / 4) + 0.6; E(g, 40 + Math.cos(a) * 15, 48 + Math.sin(a) * 23, 1.6, 2.2, '#5b6066'); });
    // loose end
    g.beginPath(); g.moveTo(58, 75); g.bezierCurveTo(70, 84, 78, 70, 88, 80); g.strokeStyle = '#e0b030'; g.lineWidth = 3.4; g.lineCap = 'round'; g.stroke();
    L(g, 88, 80, 92, 82, '#c77f4a', 1.6);
  },
  insulation(g) {
    ground(g, 50, 89, 34, 5);
    const c = '#e3c865';
    g.fillStyle = texPat(g, 'insulation', '', 40);
    g.beginPath(); g.moveTo(22, 26); g.lineTo(22, 78); g.ellipse(50, 78, 28, 9, 0, Math.PI, 0, true); g.lineTo(78, 26); g.closePath(); g.fill();
    g.fillStyle = hgrad(g, 22, 78, [[0, 'rgba(0,0,0,0.3)'], [0.3, 'rgba(255,255,255,0.18)'], [0.65, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.38)']]); g.fill();
    // wrapper band
    g.beginPath(); g.moveTo(22, 46); g.ellipse(50, 46, 28, 9, 0, Math.PI, 0, true); g.lineTo(78, 64); g.ellipse(50, 64, 28, 9, 0, 0, Math.PI); g.closePath();
    g.fillStyle = hgrad(g, 22, 78, [[0, '#a13a34'], [0.3, '#d9564c'], [1, '#8a2c28']]); g.fill();
    label(g, 'WARM', 50, 62, 11);
    rollEnd(g, 50, 26, 28, 9, c, 4);
  },
  boards(g) {
    ground(g, 50, 88, 44, 5);
    const x = 6; const y = 58; const w = 60; const h = 20; const dx = 28; const dy = 30;
    P(g, [[x + w, y], [x + w + dx, y - dy], [x + w + dx, y + h - dy], [x + w, y + h]], '#a9a79f');
    for (let j = 0; j < 5; j++) {
      const by = y + (j * h) / 5;
      g.fillStyle = j % 2 ? '#e6e4dc' : '#d8d6cf'; g.fillRect(x, by, w, h / 5);
      g.fillStyle = '#5f86a8'; g.fillRect(x, by + h / 10 - 0.5, w, 1);
      L(g, x + w, by, x + w + dx, by - dy, rgba('#000', 0.22), 0.5, 'butt');
    }
    onTop(g, x, y, dx, dy, 30, () => {
      g.fillStyle = vgrad(g, 0, 30, [[0, '#dddbd3'], [1, '#f1efe8']]); g.fillRect(0, 0, w, 30);
      g.fillStyle = rgba('#5f86a8', 0.8); g.fillRect(0, 0, w, 1.6);
      g.fillStyle = rgba('#000', 0.3); for (let i = 0; i < 6; i++) { g.fillRect(4 + i * 10.4, 8, 0.9, 0.9); g.fillRect(4 + i * 10.4, 22, 0.9, 0.9); }
    });
    g.strokeStyle = rgba('#000', 0.25); g.lineWidth = 0.6; g.strokeRect(x, y, w, h);
    g.fillStyle = '#b49466'; g.fillRect(x + 6, y + h, 8, 4); g.fillRect(x + w - 14, y + h, 8, 4);
    label(g, 'WALL BOARD', x + w / 2 - 2, y - 13, 6.5, 'rgba(60,80,100,0.55)');
  },
  paint(g, o) {
    ground(g, 50, 89, 32, 5);
    // handle
    g.beginPath(); g.ellipse(50, 40, 31, 30, 0, Math.PI * 1.02, Math.PI * 1.98); g.strokeStyle = '#7a8088'; g.lineWidth = 1.8; g.stroke();
    tinBody(g, 22, 34, 56, 46, '#e6e8ea');
    // label
    g.save();
    g.beginPath(); g.moveTo(22, 44); g.ellipse(50, 44, 28, 7.8, 0, Math.PI, 0, true); g.lineTo(78, 70); g.ellipse(50, 70, 28, 7.8, 0, 0, Math.PI); g.closePath(); g.clip();
    g.fillStyle = hgrad(g, 22, 78, [[0, '#d5d7d9'], [0.3, '#ffffff'], [0.7, '#f1f1ee'], [1, '#bfc2c5']]); g.fillRect(20, 40, 60, 42);
    if (o.color) { g.fillStyle = o.color; g.fillRect(20, 67, 60, 14); g.fillStyle = hgrad(g, 22, 78, [[0, 'rgba(0,0,0,0.25)'], [0.3, 'rgba(255,255,255,0.2)'], [1, 'rgba(0,0,0,0.3)']]); g.fillRect(20, 67, 60, 14); }
    g.restore();
    label(g, 'PAINT', 50, 60, 13, '#2c3036');
    // lid and rim
    E(g, 50, 34, 28, 7.8, '#9aa0a8'); E(g, 50, 33.4, 25, 6.6, hgrad(g, 25, 75, [[0, '#c9ced3'], [0.4, '#f1f3f4'], [1, '#aab0b7']]));
    g.strokeStyle = rgba('#000', 0.15); g.lineWidth = 0.6; g.beginPath(); g.ellipse(50, 33.4, 19, 4.8, 0, 0, TAU); g.stroke();
    E(g, 22.5, 42, 2, 2.4, '#5b6066'); E(g, 77.5, 42, 2, 2.4, '#5b6066');
    if (o.color) {
      // a drip of the chosen colour running down from the lid
      g.fillStyle = o.color;
      g.beginPath(); g.moveTo(30, 38); g.quadraticCurveTo(38, 41.5, 47, 41.6); g.lineTo(47, 48); g.quadraticCurveTo(44.5, 52, 42, 48); g.lineTo(42, 45); g.quadraticCurveTo(39.5, 44, 38, 47); g.lineTo(38, 58); g.quadraticCurveTo(35.5, 63, 33, 58); g.lineTo(33, 44); g.quadraticCurveTo(31, 42, 30, 38); g.closePath(); g.fill();
      E(g, 34.6, 50, 0.7, 4, rgba('#fff', 0.35));
    }
  },
  floor_wood(g) {
    ground(g, 50, 88, 42, 5);
    const x = 8; const y = 62; const w = 52; const h = 18; const dx = 34; const dy = 30;
    P(g, [[x + w, y], [x + w + dx, y - dy], [x + w + dx, y + h - dy], [x + w, y + h]], shade('#b8875a', -0.4));
    for (let j = 0; j < 4; j++) { g.fillStyle = shade('#c99a68', -j * 0.05); g.fillRect(x, y + (j * h) / 4, w, h / 4); L(g, x, y + (j * h) / 4, x + w, y + (j * h) / 4, rgba('#000', 0.3), 0.5, 'butt'); }
    for (let i = 0; i < 4; i++) {
      const bx = x + (i * w) / 4;
      P(g, [[bx, y], [bx + w / 4, y], [bx + w / 4 + dx, y - dy], [bx + dx, y - dy]], shade('#b8875a', [0.08, -0.06, 0.14, 0][i]));
      L(g, bx, y, bx + dx, y - dy, rgba('#3a2510', 0.4), 0.6, 'butt');
      L(g, bx + 5, y - 2, bx + dx - 2, y - dy + 6, rgba('#3a2510', 0.1), 0.5, 'butt');
    }
    // clear wrapper band
    P(g, [[x + 12, y - 10.6], [x + w + 12, y - 10.6], [x + w + 20, y - 17.6], [x + 20, y - 17.6]], rgba('#fff', 0.35));
    P(g, [[x + w + 12, y - 10.6], [x + w + 20, y - 17.6], [x + w + 20, y + h - 17.6], [x + w + 12, y + h - 10.6]], rgba('#fff', 0.14));
    label(g, 'OAK', x + w / 2 + 16, y - 14, 5.5, 'rgba(60,40,20,0.7)');
  },
  floor_tile(g) {
    ground(g, 50, 88, 42, 5);
    // stack
    const x = 10; const y = 64; const w = 44; const h = 18; const dx = 22; const dy = 16;
    obox(g, x, y, w, h, dx, dy, '#d9d5cc', '#e7e3da', '#a9a59c');
    for (let j = 1; j < 6; j++) { L(g, x, y + j * 3, x + w, y + j * 3, rgba('#000', 0.22), 0.5, 'butt'); L(g, x + w, y + j * 3, x + w + dx, y + j * 3 - dy, rgba('#000', 0.25), 0.5, 'butt'); }
    // one tile standing up, showing the pattern
    g.save(); g.transform(1, -0.12, 0.16, 1, 40, 22);
    R(g, 0, 0, 42, 42, 1, '#a9a59c');
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? '#c4beb2' : '#efece4'; g.fillRect(1 + i * 20, 1 + j * 20, 19.4, 19.4); }
    g.fillStyle = hgrad(g, 0, 42, [[0, 'rgba(255,255,255,0.25)'], [0.5, 'rgba(255,255,255,0)'], [1, 'rgba(0,0,0,0.1)']]); g.fillRect(0, 0, 42, 42);
    g.restore();
  },
  floor_carpet(g) {
    ground(g, 50, 88, 42, 5);
    const c = '#8d8fa3';
    // roll lying down, end facing front-left
    g.save(); g.translate(50, 54); g.rotate(-0.32);
    g.fillStyle = vgrad(g, -17, 17, [[0, shade(c, 0.22)], [0.45, c], [1, shade(c, -0.4)]]);
    g.beginPath(); g.moveTo(-28, -17); g.lineTo(34, -17); g.ellipse(34, 0, 7, 17, 0, -Math.PI / 2, Math.PI / 2); g.lineTo(-28, 17); g.closePath(); g.fill();
    g.fillStyle = texPat(g, 'carpet', '', 30); g.globalAlpha = 0.35; g.fill(); g.globalAlpha = 1;
    R(g, 6, -17.5, 6, 35, 1, rgba('#f1efe6', 0.85));
    rollEnd(g, -28, 0, 8, 17, shade(c, -0.1), 4);
    // loose flap unrolling onto the floor
    g.restore();
    P(g, [[14, 78], [52, 66], [70, 74], [30, 88]], shade(c, -0.05));
    P(g, [[14, 78], [30, 88], [30, 90], [14, 80]], shade(c, -0.4));
  },
  concrete(g) {
    ground(g, 50, 89, 42, 5);
    // wheel
    E(g, 24, 76, 12, 12, '#1b1d20'); E(g, 24, 76, 6.5, 6.5, '#aab0b7'); E(g, 24, 76, 2, 2, '#3a3d40');
    // legs and handles
    L(g, 66, 62, 70, 87, '#3a3d40', 2.6); L(g, 60, 87, 74, 87, '#3a3d40', 2.4);
    L(g, 40, 62, 94, 48, '#3a3d40', 3); L(g, 84, 50.6, 95, 47.8, '#23262a', 4.6);
    L(g, 24, 76, 42, 64, '#3a3d40', 2.6);
    // wet concrete mound
    g.beginPath(); g.moveTo(14, 38); g.quadraticCurveTo(28, 20, 46, 26); g.quadraticCurveTo(66, 16, 84, 38); g.closePath();
    g.fillStyle = vgrad(g, 20, 40, [[0, '#b9b8b2'], [1, '#85847e']]); g.fill();
    g.save(); g.clip(); const r = rng(3);
    for (let i = 0; i < 60; i++) E(g, 14 + r() * 70, 22 + r() * 18, 0.6 + r() * 1.4, 0.5 + r(), rgba(r() > 0.5 ? '#fff' : '#3a3a36', 0.25));
    g.restore();
    g.beginPath(); g.moveTo(30, 28); g.quadraticCurveTo(40, 24, 50, 27); g.strokeStyle = rgba('#fff', 0.45); g.lineWidth = 1.6; g.lineCap = 'round'; g.stroke();
    // tray
    const green = '#3f7a5a';
    P(g, [[8, 36], [90, 36], [72, 64], [26, 64]], hgrad(g, 8, 90, [[0, shade(green, -0.25)], [0.3, shade(green, 0.18)], [0.7, green], [1, shade(green, -0.35)]]));
    R(g, 6, 33.5, 86, 5, 2.5, hgrad(g, 6, 92, [[0, shade(green, -0.1)], [0.3, shade(green, 0.35)], [1, shade(green, -0.2)]]));
    // drip
    g.beginPath(); g.moveTo(74, 37); g.quadraticCurveTo(77, 46, 74.5, 50); g.quadraticCurveTo(72, 46, 72, 37); g.closePath(); g.fillStyle = '#9a9993'; g.fill();
  },
  shovel(g) {
    ground(g, 46, 90, 30, 4);
    g.save(); g.translate(50, 50); g.rotate(0.62);
    handleWood(g, 0, -34, 0, 16, 5);
    // D handle
    g.strokeStyle = '#2c3036'; g.lineWidth = 4; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(0, -34); g.lineTo(-8, -40); g.lineTo(-8, -46); g.lineTo(8, -46); g.lineTo(8, -40); g.closePath(); g.stroke();
    // socket and blade
    R(g, -3.6, 12, 7.2, 12, 2, steelGrad(g, -3.6, 3.6));
    g.beginPath(); g.moveTo(-13, 22); g.lineTo(13, 22); g.lineTo(13, 40); g.quadraticCurveTo(10, 50, 0, 54); g.quadraticCurveTo(-10, 50, -13, 40); g.closePath();
    g.fillStyle = hgrad(g, -13, 13, [[0, '#6d737a'], [0.3, '#d5d9dd'], [0.55, '#9aa0a8'], [1, '#5b6066']]); g.fill();
    L(g, 0, 24, 0, 46, rgba('#000', 0.18), 1.2);
    R(g, -14, 20, 28, 3.4, 1.2, '#8d949c');
    g.restore();
  },
  roller(g, o) {
    const c = o.color || '#f1efea';
    ground(g, 50, 90, 30, 4);
    g.save(); g.translate(50, 50); g.rotate(-0.5);
    // wire frame
    g.strokeStyle = steelGrad(g, -30, 30); g.lineWidth = 3; g.lineJoin = 'round'; g.lineCap = 'round';
    g.beginPath(); g.moveTo(0, 14); g.lineTo(0, -2); g.lineTo(31, -2); g.lineTo(31, -24); g.lineTo(26, -24); g.strokeStyle = '#9aa0a8'; g.stroke();
    // handle
    R(g, -4.5, 12, 9, 30, 4, hgrad(g, -4.5, 4.5, [[0, '#2f6f9c'], [0.35, '#6fa8cf'], [1, '#1f4f74']]));
    R(g, -3.6, 12, 7.2, 4, 1.5, '#23262a');
    // sleeve
    R(g, -30, -33, 56, 18, 8, vgrad(g, -33, -15, [[0, shade(c, 0.3)], [0.45, c], [1, shade(c, -0.35)]]));
    g.save(); rr(g, -30, -33, 56, 18, 8); g.clip(); const r = rng(13);
    for (let i = 0; i < 160; i++) { g.fillStyle = rgba(r() > 0.5 ? '#fff' : '#000', 0.08); g.fillRect(-30 + r() * 56, -33 + r() * 18, 1.4, 0.8); }
    g.restore();
    E(g, 25.5, -24, 2.6, 8.6, shade(c, -0.45));
    g.restore();
    if (o.color) { // a drip of paint falling from the sleeve
      g.fillStyle = c;
      g.beginPath(); g.moveTo(26, 70); g.quadraticCurveTo(30, 78, 26, 81); g.quadraticCurveTo(22, 78, 26, 70); g.fill();
    }
  },
  ladder(g) {
    ground(g, 50, 90, 26, 4);
    const rail = (x0, x1) => {
      g.beginPath(); g.moveTo(x0, 88); g.lineTo(x1, 10); g.strokeStyle = '#8d949c'; g.lineWidth = 5.5; g.lineCap = 'round'; g.stroke();
      g.beginPath(); g.moveTo(x0 - 0.8, 86); g.lineTo(x1 - 0.8, 12); g.strokeStyle = '#e3e7ea'; g.lineWidth = 1.6; g.stroke();
    };
    for (let i = 0; i < 7; i++) {
      const t = (i + 0.6) / 7.4; const y = 88 - t * 78; const xl = 30 + t * 8; const xr = 70 - t * 8;
      L(g, xl, y, xr, y, '#6d737a', 3.6, 'butt'); L(g, xl, y - 1, xr, y - 1, '#d5d9dd', 1.2, 'butt');
    }
    rail(30, 38); rail(70, 62);
    R(g, 26, 86, 9, 4, 1.5, '#23262a'); R(g, 65, 86, 9, 4, 1.5, '#23262a');
  },
  trowel(g) {
    ground(g, 50, 88, 34, 4);
    g.save(); g.translate(50, 50); g.rotate(-0.6);
    // blade (pointing left)
    g.beginPath(); g.moveTo(-44, 6); g.lineTo(-2, -12); g.quadraticCurveTo(4, -6, 6, 4); g.lineTo(4, 18); g.closePath();
    g.fillStyle = vgrad(g, -12, 18, [[0, '#eef1f3'], [0.5, '#aab0b7'], [1, '#6d737a']]); g.fill();
    L(g, -40, 6.4, 2, -9, rgba('#fff', 0.6), 1);
    // neck
    g.beginPath(); g.moveTo(2, 4); g.lineTo(10, 4); g.quadraticCurveTo(16, 4, 16, -4); g.lineTo(22, -4); g.strokeStyle = '#7a8088'; g.lineWidth = 3.6; g.lineJoin = 'round'; g.lineCap = 'butt'; g.stroke();
    handleWood(g, 20, -4, 46, -4, 8.5);
    R(g, 19, -5.4, 4.5, 10.8, 1, '#c9a04a');
    g.restore();
  },
  hammer(g) {
    ground(g, 50, 88, 32, 4);
    g.save(); g.translate(50, 52); g.rotate(0.7);
    handleWood(g, 0, -22, 0, 40, 7);
    R(g, -4, 18, 8, 22, 3.5, hgrad(g, -4, 4, [[0, '#3a3d40'], [0.4, '#6d737a'], [1, '#17191c']]));
    // head
    R(g, -16, -34, 30, 13, 2, vgrad(g, -34, -21, [[0, '#c9ced3'], [0.4, '#7a8088'], [1, '#3a3d40']]));
    R(g, 12, -36, 8, 17, 2, vgrad(g, -36, -19, [[0, '#d5d9dd'], [1, '#4a4f56']]));
    g.beginPath(); g.moveTo(-15, -34); g.quadraticCurveTo(-28, -34, -31, -20); g.quadraticCurveTo(-23, -27, -15, -23); g.closePath();
    g.fillStyle = vgrad(g, -34, -20, [[0, '#aab0b7'], [1, '#3a3d40']]); g.fill();
    g.restore();
  },
  van(g) {
    ground(g, 50, 82, 46, 5);
    const body = '#eef0f1';
    g.beginPath(); g.moveTo(6, 30); g.quadraticCurveTo(6, 26, 10, 26); g.lineTo(66, 26); g.quadraticCurveTo(76, 26, 80, 36); g.lineTo(86, 48); g.quadraticCurveTo(95, 50, 95, 58); g.lineTo(95, 72); g.lineTo(6, 72); g.closePath();
    g.fillStyle = vgrad(g, 26, 72, [[0, '#ffffff'], [0.6, body], [1, '#c2c6ca']]); g.fill();
    // cab window
    g.beginPath(); g.moveTo(64, 31); g.lineTo(70, 31); g.quadraticCurveTo(75, 31, 77.5, 37); g.lineTo(82, 47); g.lineTo(64, 47); g.closePath();
    g.fillStyle = vgrad(g, 31, 47, [[0, '#9fc0d4'], [1, '#4f7797']]); g.fill();
    P(g, [[66, 31], [70, 31], [66, 47], [64, 47], [64, 36]], rgba('#fff', 0.3));
    // door lines, stripe
    g.strokeStyle = rgba('#000', 0.18); g.lineWidth = 0.7;
    g.beginPath(); g.moveTo(61, 28); g.lineTo(61, 70); g.moveTo(84, 48); g.lineTo(84, 70); g.moveTo(34, 28); g.lineTo(34, 70); g.stroke();
    g.fillStyle = '#f2b824'; g.fillRect(6, 55, 89, 5.5);
    label(g, 'DELIVERY', 33, 44, 7.5, '#3a4750');
    R(g, 75, 52, 5, 1.6, 0.8, '#5b6066');
    R(g, 90, 60.5, 5, 4, 1, '#f6e3a0'); R(g, 6, 60.5, 2.4, 5, 0.6, '#c4443c');
    R(g, 4, 70, 92, 4.5, 2, '#3a3d40');
    [24, 76].forEach((x) => { E(g, x, 73, 10.5, 10.5, '#eef0f1'); E(g, x, 74, 9, 9, '#1b1d20'); E(g, x, 74, 4.6, 4.6, '#aab0b7'); E(g, x, 74, 1.6, 1.6, '#5b6066'); });
  },
  key(g) {
    ground(g, 50, 88, 30, 4);
    const brass = '#c9a04a';
    // tag shaped like a house
    g.save(); g.translate(66, 62); g.rotate(0.35);
    P(g, [[-13, -4], [0, -16], [13, -4], [13, 16], [-13, 16]], vg(g, -16, 16, '#b5553a', 0.2, -0.2));
    R(g, -4, 4, 8, 12, 0.5, rgba('#fff', 0.85)); E(g, 0, -8, 2.2, 2.2, '#f4f1e8');
    g.restore();
    // ring
    g.beginPath(); g.arc(50, 40, 13, 0, TAU); g.strokeStyle = '#8d949c'; g.lineWidth = 2.6; g.stroke();
    g.beginPath(); g.arc(49.5, 39.5, 13, 3.4, 4.9); g.strokeStyle = '#eef1f3'; g.lineWidth = 1; g.stroke();
    // key
    g.save(); g.translate(40, 44); g.rotate(2.2);
    g.fillStyle = hgrad(g, -9, 9, [[0, shade(brass, -0.2)], [0.35, shade(brass, 0.4)], [1, shade(brass, -0.3)]]);
    g.beginPath(); g.arc(0, 0, 11, 0, TAU); g.fill();
    g.fillRect(-3.4, 8, 6.8, 36);
    g.fillRect(3, 30, 6, 4); g.fillRect(3, 37, 8, 4.5);
    g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(0, -3.5, 3.4, 0, TAU); g.fill(); g.globalCompositeOperation = 'source-over';
    L(g, 0, 12, 0, 42, rgba('#5a3d00', 0.3), 1, 'butt');
    g.restore();
  },
  deed(g) {
    ground(g, 50, 88, 34, 4);
    g.save(); g.translate(50, 50); g.rotate(-0.07);
    R(g, -27, -37, 58, 76, 2, rgba('#000', 0.18));
    R(g, -30, -40, 58, 76, 2, vgrad(g, -40, 36, [[0, '#fbf7ea'], [1, '#e6dcc0']]));
    // a little house plan
    g.strokeStyle = '#2f5f8f'; g.lineWidth = 1.5; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(-14, -6); g.lineTo(-14, -20); g.lineTo(-1, -31); g.lineTo(12, -20); g.lineTo(12, -6); g.closePath(); g.stroke();
    g.strokeRect(-4, -14, 6, 8);
    g.strokeStyle = rgba('#3a4750', 0.45); g.lineWidth = 1.3;
    for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-22, 2 + i * 6); g.lineTo(i === 3 ? 0 : 20, 2 + i * 6); g.stroke(); }
    // ribbon and wax seal
    P(g, [[10, 24], [16, 40], [19, 34], [23, 39], [20, 22]], '#8a2c28');
    E(g, 15, 22, 9, 9, '#b83a34'); E(g, 15, 22, 6, 6, '#9c2f2a');
    g.beginPath(); g.arc(14, 21, 7.4, 3.6, 5.2); g.strokeStyle = rgba('#fff', 0.35); g.lineWidth = 1; g.stroke();
    // curled corner
    P(g, [[28, -40], [28, -28], [16, -40]], '#d5c9a8');
    g.restore();
  },
};

const REGISTERED = new Map();
/** Add or replace an icon: painter(ctx, size, o) draws into a size x size box. */
export function registerIcon(id, painter) {
  REGISTERED.set(id, painter);
  for (const k of [...urlCache.keys()]) if (k.startsWith(`I:${id}:`)) urlCache.delete(k);
}

function fallbackBox(g) {
  ground(g, 50, 88, 36, 5);
  const c = '#b8935c';
  obox(g, 18, 40, 48, 44, 16, 12, hgrad(g, 18, 66, [[0, shade(c, 0.06)], [1, shade(c, -0.1)]]), shade(c, 0.2), shade(c, -0.3));
  P(g, [[39, 40], [46, 40], [62, 28], [55, 28]], '#d9c39a'); g.fillStyle = '#d9c39a'; g.fillRect(39, 40, 7, 16);
  g.strokeStyle = rgba('#000', 0.15); g.lineWidth = 0.6; g.strokeRect(18, 40, 48, 44);
}

/** Draw a material or tool icon into a size x size box at the origin. */
export function drawIcon(ctx, id, size, o = {}) {
  o = o || {};
  ctx.save();
  try {
    if (REGISTERED.has(id)) {
      REGISTERED.get(id)(ctx, size, o);
    } else {
      ctx.scale(size / 100, size / 100);
      ctx.lineJoin = 'round';
      (ICONS[id] || fallbackBox)(ctx, o);
    }
  } catch (e) {
    // an icon must never break a screen
    console.warn('icon failed', id, e);
  }
  ctx.restore();
}

/** A PNG of an icon for <img> tags. */
export function iconURL(id, size = 96, o = {}) {
  const key = `I:${id}:${size}:${JSON.stringify(o || {})}`;
  if (urlCache.has(key)) return urlCache.get(key);
  const { c, g } = canvas2x(size);
  drawIcon(g, id, size, o);
  const url = c.toDataURL('image/png');
  urlCache.set(key, url);
  return url;
}

export const ICON_IDS = Object.keys(ICONS);
