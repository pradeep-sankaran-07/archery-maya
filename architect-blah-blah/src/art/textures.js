// Building materials drawn in code: every brick, board and tile is painted
// once into a small tile, then reused as a repeating pattern.
// Patterns are in WORLD units (metres): fill any shape drawn in metres and
// the bricks come out the right size.
import { rng, mix, shade, rgba } from './util.js';

export const PPM = 48; // texture pixels per metre
const cache = new Map();

function tile(wM, hM, paint) {
  const c = document.createElement('canvas');
  c.width = Math.round(wM * PPM); c.height = Math.round(hM * PPM);
  const g = c.getContext('2d');
  paint(g, c.width, c.height);
  return c;
}

function speckle(g, w, h, r, n, colors, size = 1.4) {
  for (let i = 0; i < n; i++) {
    g.fillStyle = colors[Math.floor(r() * colors.length)];
    const s = 0.5 + r() * size;
    g.fillRect(r() * w, r() * h, s, s);
  }
}

// ── painters ──────────────────────────────────────────────────
const BRICK = {
  red: { base: '#a8523a', mortar: '#cdbfae' },
  sand: { base: '#c9a36b', mortar: '#e4d8c2' },
  grey: { base: '#8d8f93', mortar: '#c9c9c6' },
  white: { base: '#e6e1d6', mortar: '#f4f1ea' },
};
function paintBrick(color) {
  const { base, mortar } = BRICK[color] || BRICK.red;
  return tile(2, 1, (g, w, h) => {
    const r = rng(11 + color.length * 7);
    g.fillStyle = mortar; g.fillRect(0, 0, w, h);
    const bw = PPM * 0.5; const bh = PPM * 0.25; const j = 1.6;
    for (let row = 0; row < 4; row++) {
      const off = row % 2 ? -bw / 2 : 0;
      for (let col = 0; col < 5; col++) {
        const x = off + col * bw; const y = row * bh;
        const t = (r() - 0.5) * 0.28;
        g.fillStyle = t > 0 ? mix(base, '#f1c9a0', t) : mix(base, '#3a1c14', -t);
        g.fillRect(x + j / 2, y + j / 2, bw - j, bh - j);
        // top light, bottom shadow: gives each brick a little depth
        g.fillStyle = 'rgba(255,255,255,0.10)'; g.fillRect(x + j / 2, y + j / 2, bw - j, 1.2);
        g.fillStyle = 'rgba(0,0,0,0.16)'; g.fillRect(x + j / 2, y + bh - j / 2 - 1.2, bw - j, 1.2);
      }
    }
    speckle(g, w, h, r, 260, ['rgba(0,0,0,0.07)', 'rgba(255,255,255,0.06)']);
  });
}

const BOARD = {
  red: '#9c3b2e', white: '#ece8de', natural: '#b98a55', blue: '#5b7689', yellow: '#d9b45a', green: '#6f8468', black: '#3a3d40',
};
function paintBoards(color) {
  const base = BOARD[color] || BOARD.natural;
  return tile(3, 1, (g, w, h) => {
    const r = rng(23 + color.length * 3);
    const bh = PPM * 0.25;
    for (let row = 0; row < 4; row++) {
      const y = row * bh;
      const t = (r() - 0.5) * 0.12;
      g.fillStyle = t > 0 ? shade(base, t) : shade(base, t);
      g.fillRect(0, y, w, bh);
      // grain
      for (let i = 0; i < 7; i++) {
        g.strokeStyle = rgba('#000000', 0.035 + r() * 0.04); g.lineWidth = 0.7;
        const gy = y + 2 + r() * (bh - 4);
        g.beginPath(); g.moveTo(0, gy);
        g.bezierCurveTo(w * 0.3, gy + (r() - 0.5) * 2, w * 0.6, gy + (r() - 0.5) * 2, w, gy);
        g.stroke();
      }
      // lap shadow under each board + highlight on its top edge
      g.fillStyle = 'rgba(0,0,0,0.30)'; g.fillRect(0, y + bh - 1.6, w, 1.6);
      g.fillStyle = 'rgba(255,255,255,0.16)'; g.fillRect(0, y, w, 1);
      // board ends
      const ex = r() * w;
      g.fillStyle = 'rgba(0,0,0,0.22)'; g.fillRect(ex, y, 1, bh - 1.6);
    }
  });
}

function paintConcrete(tone = 0) {
  return tile(2, 2, (g, w, h) => {
    const r = rng(41 + tone * 100);
    g.fillStyle = shade('#a9aaa6', tone); g.fillRect(0, 0, w, h);
    for (let i = 0; i < 26; i++) {
      g.fillStyle = rgba(r() > 0.5 ? '#ffffff' : '#000000', 0.03);
      g.beginPath(); g.ellipse(r() * w, r() * h, 6 + r() * 18, 3 + r() * 9, r() * 3, 0, 7); g.fill();
    }
    speckle(g, w, h, r, 900, ['rgba(0,0,0,0.10)', 'rgba(255,255,255,0.10)', 'rgba(90,80,70,0.12)']);
  });
}

function paintRoof(kind) {
  if (kind === 'slate') {
    return tile(2, 1, (g, w, h) => {
      const r = rng(61);
      const tw = PPM * 0.4; const th = PPM * 0.5;
      for (let row = 0; row < 2; row++) {
        for (let col = -1; col < 6; col++) {
          const x = col * tw + (row % 2 ? tw / 2 : 0); const y = row * th;
          g.fillStyle = shade('#4a525c', (r() - 0.5) * 0.22);
          g.fillRect(x, y, tw - 0.8, th);
          g.fillStyle = 'rgba(255,255,255,0.10)'; g.fillRect(x, y, tw - 0.8, 1.2);
          g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(x, y + th - 2, tw - 0.8, 2);
        }
      }
      speckle(g, w, h, r, 200, ['rgba(255,255,255,0.05)', 'rgba(0,0,0,0.08)']);
    });
  }
  if (kind === 'metal') {
    return tile(1, 1, (g, w, h) => {
      g.fillStyle = '#4d6b5c'; g.fillRect(0, 0, w, h);
      const sw = PPM * 0.5;
      for (let i = 0; i < 2; i++) {
        const x = i * sw;
        const gr = g.createLinearGradient(x, 0, x + sw, 0);
        gr.addColorStop(0, 'rgba(255,255,255,0.20)'); gr.addColorStop(0.12, 'rgba(255,255,255,0.03)');
        gr.addColorStop(0.9, 'rgba(0,0,0,0.05)'); gr.addColorStop(1, 'rgba(0,0,0,0.38)');
        g.fillStyle = gr; g.fillRect(x, 0, sw, h);
      }
    });
  }
  // clay pantiles: rows of rounded tiles that overlap downwards
  return tile(2, 1, (g, w, h) => {
    const r = rng(53);
    const tw = PPM * 0.33; const th = PPM * 0.5;
    g.fillStyle = '#8a3d28'; g.fillRect(0, 0, w, h);
    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 7; col++) {
        const x = col * tw; const y = row * th;
        const base = shade('#c2603f', (r() - 0.5) * 0.22);
        const gr = g.createLinearGradient(x, 0, x + tw, 0);
        gr.addColorStop(0, shade(base, -0.28)); gr.addColorStop(0.35, shade(base, 0.14));
        gr.addColorStop(0.75, base); gr.addColorStop(1, shade(base, -0.4));
        g.fillStyle = gr; g.fillRect(x, y, tw, th);
        g.fillStyle = 'rgba(0,0,0,0.34)'; g.fillRect(x, y + th - 2.2, tw, 2.2);
        g.fillStyle = 'rgba(255,255,255,0.10)'; g.fillRect(x, y, tw, 1);
      }
    }
  });
}

function paintWoodFloor() {
  return tile(3, 0.6, (g, w, h) => {
    const r = rng(71);
    const bh = h / 3;
    for (let row = 0; row < 3; row++) {
      g.fillStyle = shade('#b8875a', (r() - 0.5) * 0.2); g.fillRect(0, row * bh, w, bh);
      g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(0, row * bh, w, 0.8);
      g.fillRect(r() * w, row * bh, 0.8, bh);
    }
    speckle(g, w, h, r, 90, ['rgba(0,0,0,0.06)']);
  });
}
function paintTileFloor() {
  return tile(1, 0.6, (g, w, h) => {
    g.fillStyle = '#d9d5cc'; g.fillRect(0, 0, w, h);
    const s = w / 2;
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
      g.fillStyle = (i + j) % 2 ? '#c9c4ba' : '#e7e3da';
      g.fillRect(i * s + 0.6, j * (h / 2) + 0.6, s - 1.2, h / 2 - 1.2);
    }
  });
}
function paintCarpet() {
  return tile(1, 1, (g, w, h) => {
    const r = rng(83);
    g.fillStyle = '#8d8fa3'; g.fillRect(0, 0, w, h);
    speckle(g, w, h, r, 900, ['rgba(255,255,255,0.10)', 'rgba(0,0,0,0.10)'], 1);
  });
}

function paintGrass() {
  return tile(4, 2, (g, w, h) => {
    const r = rng(97);
    g.fillStyle = '#6f9a4a'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 60; i++) {
      g.fillStyle = rgba(r() > 0.5 ? '#89b25a' : '#557d3a', 0.25);
      g.beginPath(); g.ellipse(r() * w, r() * h, 10 + r() * 22, 3 + r() * 6, 0, 0, 7); g.fill();
    }
    for (let i = 0; i < 700; i++) {
      g.strokeStyle = rgba(r() > 0.5 ? '#a4c672' : '#44682f', 0.5); g.lineWidth = 0.8;
      const x = r() * w; const y = r() * h;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 2, y - 2 - r() * 3); g.stroke();
    }
  });
}
function paintDirt() {
  return tile(3, 2, (g, w, h) => {
    const r = rng(101);
    g.fillStyle = '#8a6a4c'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) {
      g.fillStyle = rgba(r() > 0.5 ? '#a38260' : '#6b4f37', 0.3);
      g.beginPath(); g.ellipse(r() * w, r() * h, 8 + r() * 16, 3 + r() * 6, r(), 0, 7); g.fill();
    }
    speckle(g, w, h, r, 700, ['rgba(0,0,0,0.14)', 'rgba(255,240,210,0.14)', 'rgba(60,40,25,0.2)'], 1.8);
  });
}
function paintGravel() {
  return tile(2, 2, (g, w, h) => {
    const r = rng(107);
    g.fillStyle = '#9a9a98'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 520; i++) {
      g.fillStyle = shade('#9a9a98', (r() - 0.5) * 0.5);
      g.beginPath(); g.ellipse(r() * w, r() * h, 1 + r() * 2.2, 0.8 + r() * 1.6, r() * 3, 0, 7); g.fill();
    }
  });
}
function paintInsulation() {
  return tile(1, 1, (g, w, h) => {
    const r = rng(113);
    g.fillStyle = '#e3c865'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) {
      g.strokeStyle = rgba(r() > 0.5 ? '#f3e19a' : '#c2a23e', 0.6); g.lineWidth = 1.4;
      const x = r() * w; const y = r() * h;
      g.beginPath(); g.arc(x, y, 2 + r() * 5, r() * 6, r() * 6 + 3); g.stroke();
    }
  });
}
function paintPlasterboard() {
  return tile(1.2, 3, (g, w, h) => {
    g.fillStyle = '#d8d6cf'; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(0,0,0,0.10)'; g.fillRect(0, 0, 1.2, h);
    g.fillStyle = 'rgba(255,255,255,0.5)'; g.fillRect(1.2, 0, 3, h);
    g.fillStyle = 'rgba(0,0,0,0.25)';
    for (let y = 10; y < h; y += 22) { g.fillRect(5, y, 1.6, 1.6); g.fillRect(w - 6, y, 1.6, 1.6); g.fillRect(w / 2, y, 1.6, 1.6); }
  });
}
function paintBlockInner() {
  // the rough inside face of a wall before it is boarded
  return tile(2, 1, (g, w, h) => {
    const r = rng(127);
    g.fillStyle = '#b5ada2'; g.fillRect(0, 0, w, h);
    const bw = PPM; const bh = PPM * 0.5;
    for (let row = 0; row < 2; row++) for (let col = 0; col < 3; col++) {
      const x = col * bw + (row % 2 ? -bw / 2 : 0);
      g.fillStyle = shade('#a39b90', (r() - 0.5) * 0.14);
      g.fillRect(x + 1, row * bh + 1, bw - 2, bh - 2);
    }
    speckle(g, w, h, r, 300, ['rgba(0,0,0,0.08)', 'rgba(255,255,255,0.08)']);
  });
}
function paintStudsInner() {
  return tile(0.6, 3, (g, w, h) => {
    g.fillStyle = '#5b4a3a'; g.fillRect(0, 0, w, h); // dark cavity
    const gr = g.createLinearGradient(0, 0, 7, 0);
    gr.addColorStop(0, '#d9b98a'); gr.addColorStop(1, '#b7935f');
    g.fillStyle = gr; g.fillRect(0, 0, 7, h);
    g.fillStyle = '#c9a674'; g.fillRect(0, 0, w, 6); g.fillRect(0, h - 6, w, 6);
  });
}

const PAINTERS = {
  brick: paintBrick, boards: paintBoards, concrete: paintConcrete, roof: paintRoof,
  woodfloor: paintWoodFloor, tilefloor: paintTileFloor, carpet: paintCarpet,
  grass: paintGrass, dirt: paintDirt, gravel: paintGravel,
  insulation: paintInsulation, plasterboard: paintPlasterboard,
  blockinner: paintBlockInner, studsinner: paintStudsInner,
};

/** The raw tile canvas for a material, e.g. texCanvas('brick', 'red'). */
export function texCanvas(kind, variant = '') {
  const key = `${kind}:${variant}`;
  if (!cache.has(key)) cache.set(key, PAINTERS[kind](variant));
  return cache.get(key);
}

/**
 * A fill style for `ctx` whose bricks/boards are sized in metres.
 * Works with any transform on ctx (scale, shear): the pattern follows it.
 * `ox, oy` shift the pattern so it lines up with a wall's corner.
 */
export function tex(ctx, kind, variant = '', ox = 0, oy = 0, sx = 1) {
  const p = ctx.createPattern(texCanvas(kind, variant), 'repeat');
  const m = new DOMMatrix().translate(ox, oy).scale(sx / PPM, 1 / PPM);
  p.setTransform(m);
  return p;
}

export const BRICK_COLORS = BRICK;
export const BOARD_COLORS = BOARD;
