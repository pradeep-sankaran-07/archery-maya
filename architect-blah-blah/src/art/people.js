// The cast as builders: scale figures with real proportions (drawn in metres,
// feet at the origin, +y down) and head-and-shoulders portraits for the panels.
// Look rules match the other games: one warm skin tone, kids have
// shoulder-length hair with a fringe, grown-ups short hair, grandparents
// white hair (a bun for Paati and Lola, glasses for Thatha and Lolo),
// and Benji is a dog.
import { TAU, clamp, mute } from './util.js';

// ── colour (accepts 0xRRGGBB, '#hex', 'rgb(...)' or [r,g,b]) ──────
function C(c) {
  if (Array.isArray(c)) return c;
  if (typeof c === 'number') return [(c >> 16) & 255, (c >> 8) & 255, c & 255];
  if (c[0] === '#') {
    let h = c.slice(1);
    if (h.length === 3) h = h.split('').map((x) => x + x).join('');
    const n = parseInt(h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  return c.match(/[\d.]+/g).slice(0, 3).map(Number);
}
const S = (c, a = 1) => {
  const [r, g, b] = C(c).map((v) => Math.round(clamp(v, 0, 255)));
  return a >= 1 ? `rgb(${r},${g},${b})` : `rgba(${r},${g},${b},${a})`;
};
const mx = (a, b, t) => { const A = C(a); const B = C(b); return A.map((v, i) => v + (B[i] - v) * t); };
const sh = (c, t) => (t >= 0 ? mx(c, [255, 255, 255], t) : mx(c, [0, 0, 0], -t));

const SKIN = '#dcab82';
const TROUSERS = '#414b5a';
const BOOT = '#3d2e22';
const VEST = '#d3dc3f';
const HAT = '#efc12f';
const WOOD = '#c39a62';

const hairOf = (char) => (char.isElder ? '#e4e2dc' : S(sh(char.hair, 0.06)));
const shirtOf = (char) => {
  const c = C(mute(char.body, 0.3)); const k = C(SKIN);
  const d = Math.abs(c[0] - k[0]) + Math.abs(c[1] - k[1]) + Math.abs(c[2] - k[2]);
  return d < 90 ? mx(c, C(mute(char.accent, 0.2)), 0.5) : c; // never looks like bare skin
};
const isGranny = (char) => char.id === 'paati' || char.id === 'lola';
const isGrandpa = (char) => char.id === 'thatha' || char.id === 'lolo';

export function personHeight(char) {
  if (char.isPet) return 0.75;
  if (char.isElder) return 1.65;
  return char.isAdult ? 1.75 : 1.3;
}

// ── tiny geometry kit ─────────────────────────────────────────
/** A limb: a capsule that tapers from radius ra at A to rb at B. */
function taper(ctx, ax, ay, bx, by, ra, rb, fill) {
  const dx = bx - ax; const dy = by - ay;
  const len = Math.hypot(dx, dy) || 1e-6;
  const nx = -dy / len; const ny = dx / len;
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(ax + nx * ra, ay + ny * ra);
  ctx.lineTo(bx + nx * rb, by + ny * rb);
  ctx.lineTo(bx - nx * rb, by - ny * rb);
  ctx.lineTo(ax - nx * ra, ay - ny * ra);
  ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.arc(ax, ay, ra, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.arc(bx, by, rb, 0, TAU); ctx.fill();
}
function dot(ctx, x, y, r, fill) { ctx.fillStyle = fill; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); }
function oval(ctx, x, y, rx, ry, rot, fill) {
  ctx.fillStyle = fill; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, TAU); ctx.fill();
}
/** Two-bone reach from (sx,sy) to (tx,ty). `pref` scores a joint position; the higher one wins. */
function reach(sx, sy, tx, ty, l1, l2, pref) {
  let dx = tx - sx; let dy = ty - sy;
  let d = Math.hypot(dx, dy) || 1e-6;
  const dc = clamp(d, Math.abs(l1 - l2) + 1e-4, l1 + l2 - 1e-4);
  dx *= dc / d; dy *= dc / d; d = dc;
  const base = Math.atan2(dy, dx);
  const a = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1));
  const j1 = [sx + Math.cos(base + a) * l1, sy + Math.sin(base + a) * l1];
  const j2 = [sx + Math.cos(base - a) * l1, sy + Math.sin(base - a) * l1];
  const j = pref(j1) >= pref(j2) ? j1 : j2;
  return { j, e: [sx + dx, sy + dy] };
}
const elbowPref = (p) => p[1] - 0.35 * p[0]; // elbows hang low and back
const kneePref = (p) => p[0]; // knees point forward

// ── poses ─────────────────────────────────────────────────────
const DEFAULT_TOOL = { hammer: 'hammer', paint: 'roller', dig: 'shovel' };

function getPose(name, t, o) {
  // legs: {th, kn} swing angles, or {fx, fy} a planted foot. arms: {a, b} angles from
  // straight down (forward positive), or {rx, ry} hand relative to the shoulder, or {x, y} absolute.
  const breathe = Math.sin(t * 2) * 0.004;
  const P = {
    lean: 0.02, lift: breathe, crouch: 0, hx: 0, head: 0, shadow: true,
    legs: [{ fx: 0.07, fy: 0 }, { fx: -0.09, fy: 0 }],
    arms: [{ a: 0.08, b: 0.2 }, { a: -0.05, b: 0.16 }],
  };
  const walkLegs = (p, amp) => {
    P.legs = [0, Math.PI].map((ph) => ({
      th: amp * Math.sin(p + ph) + 0.04,
      kn: 0.1 + amp * 2.0 * Math.max(0, Math.cos(p + ph)),
    }));
    P.lift = 0;
  };
  switch (name) {
    case 'walk': {
      const p = t * 6.6;
      walkLegs(p, 0.4);
      P.lean = 0.07;
      P.arms = [{ a: -0.38 * Math.sin(p), b: 0.3 - 0.1 * Math.sin(p) }, { a: 0.38 * Math.sin(p), b: 0.3 + 0.1 * Math.sin(p) }];
      break;
    }
    case 'carry': {
      walkLegs(t * 6.0, 0.33);
      P.lean = 0.03;
      break;
    }
    case 'work': {
      const s = Math.sin(t * 5); const c = Math.cos(t * 5);
      if (o.high) {
        P.lean = 0.2; P.crouch = 0.03;
        P.legs = [{ fx: 0.12, fy: 0 }, { fx: -0.16, fy: 0 }];
        P.arms = [{ rx: 0.34 + 0.05 * s, ry: 0.1 + 0.07 * c }, { rx: 0.37 - 0.05 * s, ry: 0.16 - 0.06 * c }];
      } else {
        P.lean = 0.92 + 0.04 * s; P.crouch = 0.2; P.hx = -0.14; P.head = -0.3;
        P.legs = [{ fx: 0.13, fy: 0 }, { fx: -0.2, fy: 0 }];
        P.arms = [{ rx: 0.2 + 0.07 * s, ry: 0.5 + 0.05 * c }, { rx: 0.3 - 0.07 * s, ry: 0.47 - 0.05 * c }];
      }
      P.lift = 0;
      break;
    }
    case 'hammer': {
      const ph = (t * 2.3) % 1;
      const c = ph < 0.68 ? Math.sin((ph / 0.68) * Math.PI / 2) : 1 - (ph - 0.68) / 0.32; // slow back, fast hit
      P.lean = 0.14 - 0.05 * c; P.crouch = 0.02;
      P.legs = [{ fx: 0.13, fy: 0 }, { fx: -0.15, fy: 0 }];
      P.arms = [{ a: 0.75 + 0.55 * c, b: 0.55 + 1.3 * c }, { rx: 0.37, ry: 0.08 }];
      P.lift = 0;
      break;
    }
    case 'paint': {
      const s = 0.5 + 0.5 * Math.sin(t * 3.2);
      P.lean = 0.03 + 0.06 * s; P.crouch = 0.02 + 0.07 * (1 - s); P.head = -0.25 * s;
      P.legs = [{ fx: 0.1, fy: 0 }, { fx: -0.15, fy: 0 }];
      P.arms = [{ rx: 0.4 - 0.06 * s, ry: 0.24 - 0.56 * s }, { a: -0.08, b: 0.25 }];
      P.lift = 0;
      break;
    }
    case 'dig': {
      const ph = (t * 0.95) % 1;
      // l: how far the shovel is lifted. Push in, lift, toss, come back.
      const l = ph < 0.35 ? 0 : ph < 0.6 ? (ph - 0.35) / 0.25 : ph < 0.75 ? 1 : 1 - (ph - 0.75) / 0.25;
      const push = ph < 0.35 ? Math.sin((ph / 0.35) * Math.PI) : 0;
      P.dig = { l, push };
      P.lean = 0.62 - 0.34 * l + 0.06 * push; P.crouch = 0.1 - 0.05 * l + 0.04 * push; P.hx = -0.1; P.head = -0.15;
      P.legs = [{ fx: 0.2, fy: push > 0.5 ? 0 : 0 }, { fx: -0.2, fy: 0 }];
      P.lift = 0;
      break;
    }
    case 'cheer': {
      const j = Math.abs(Math.sin(t * 5.2));
      P.lift = j * 0.11; P.crouch = (1 - j) * 0.05; P.lean = -0.04; P.head = -0.1;
      P.legs = [{ fx: 0.1, fy: 0 }, { fx: -0.1, fy: 0 }];
      P.arms = [{ a: 2.45 + 0.18 * Math.sin(t * 10.4), b: 0.3 }, { a: 3.55 - 0.18 * Math.sin(t * 10.4), b: 0.25 }];
      P.airborne = true;
      break;
    }
    case 'ask': {
      P.head = -0.12;
      P.arms = [{ a: 2.55, b: 0.3 + 0.38 * Math.sin(t * 7) }, { a: -0.06, b: 0.2 }];
      break;
    }
    case 'point': {
      P.lean = 0.05;
      P.arms = [{ a: 1.72, b: 0.05 }, { a: -0.1, b: 0.22 }];
      break;
    }
    case 'climb': {
      const p = t * 4; const s = Math.sin(p);
      P.lean = 0.12; P.head = -0.25; P.shadow = false; P.lift = 0;
      P.legs = [{ th: 0.6 + 0.45 * s, kn: 0.95 + 0.6 * s }, { th: 0.6 - 0.45 * s, kn: 0.95 - 0.6 * s }];
      P.arms = [{ rx: 0.33, ry: -0.2 - 0.17 * s }, { rx: 0.33, ry: -0.2 + 0.17 * s }];
      break;
    }
    default: break; // idle
  }
  // Carrying changes the arms whatever the legs are doing.
  const carry = o.carry || (name === 'carry' ? 'box' : null);
  if (carry && (name === 'carry' || name === 'walk' || name === 'idle' || !name)) {
    const bob = name === 'idle' || !name ? 0 : Math.sin(t * 12) * 0.008;
    if (carry === 'box') {
      P.arms = [{ rx: 0.29, ry: 0.33 + bob }, { rx: 0.33, ry: 0.32 + bob }];
      P.lean -= 0.05;
    } else if (carry === 'plank') {
      P.arms[0] = { rx: 0.24, ry: -0.07 + bob };
    } else if (carry === 'bucket') {
      P.arms[0] = { a: 0.04, b: 0.06 };
    }
    P.carry = carry;
  }
  return P;
}

// ── a person ──────────────────────────────────────────────────
export function drawPerson(ctx, char, o = {}) {
  if (char.isPet) { drawDog(ctx, char, o); return; }
  const pose = o.pose || 'idle';
  const t = o.t || 0;
  const dir = o.dir === -1 ? -1 : 1;
  const hat = o.hat !== false;
  const vest = o.vest !== false;
  const tool = o.tool !== undefined ? o.tool : (DEFAULT_TOOL[pose] || null);

  const H = personHeight(char);
  const kid = !char.isAdult;
  const k = H / 1.75;
  const head = kid ? 0.212 : 0.235 * k;
  const neck = 0.05 * k;
  const hipH = H * (kid ? 0.47 : 0.5);
  const ankleH = 0.07 * k;
  const thigh = (hipH - ankleH) * 0.5; const shin = thigh;
  const torso = H - head - neck - hipH;
  const upper = 0.3 * k; const fore = 0.27 * k;

  const P = getPose(pose, t, o);
  if (char.isElder) P.lean += 0.06;

  // legs → hip height
  const fk = P.legs[0].th !== undefined;
  let hip; const legs = [];
  if (fk) {
    const rel = P.legs.map((L) => {
      const kx = Math.sin(L.th) * thigh; const ky = Math.cos(L.th) * thigh;
      const sa = L.th - L.kn;
      return { kx, ky, ax: kx + Math.sin(sa) * shin, ay: ky + Math.cos(sa) * shin };
    });
    const low = Math.max(rel[0].ay, rel[1].ay);
    hip = [0, -(low + ankleH) - P.lift];
    rel.forEach((r) => legs.push({ knee: [hip[0] + r.kx, hip[1] + r.ky], ankle: [hip[0] + r.ax, hip[1] + r.ay] }));
  } else {
    hip = [P.hx * k, -(hipH - P.crouch * k) - P.lift];
    P.legs.forEach((L) => {
      const ax = L.fx * k; const ay = -ankleH - (L.fy || 0) * k - (P.airborne ? P.lift : 0);
      const r = reach(hip[0], hip[1], ax, ay, thigh, shin, kneePref);
      legs.push({ knee: r.j, ankle: r.e });
    });
  }
  const sx = hip[0] + Math.sin(P.lean) * torso * 0.94;
  const sy = hip[1] - Math.cos(P.lean) * torso * 0.94;
  const headAng = P.lean * 0.55 + P.head;
  const hx = hip[0] + Math.sin(P.lean) * torso + Math.sin(headAng) * (neck + head * 0.5);
  const hy = hip[1] - Math.cos(P.lean) * torso - Math.cos(headAng) * (neck + head * 0.5);

  // the shovel drives both hands when digging
  let shovel = null;
  if (P.dig) {
    const { l, push } = P.dig;
    const bx = (0.62 + 0.05 * push - 0.1 * l) * k; const by = -(0.02 + 0.42 * l - 0.06 * push) * k;
    const phi = 0.5 + 0.45 * l;
    const ux = -Math.sin(phi); const uy = -Math.cos(phi);
    const L = 1.2 * k;
    shovel = { bx, by, tx: bx + ux * L, ty: by + uy * L, ux, uy, l };
    P.arms = [{ x: bx + ux * L * 0.93, y: by + uy * L * 0.93, abs: true }, { x: bx + ux * L * 0.5, y: by + uy * L * 0.5, abs: true }];
  }
  const arms = P.arms.map((A) => {
    if (A.a !== undefined) {
      const ex = sx + Math.sin(A.a) * upper; const ey = sy + Math.cos(A.a) * upper;
      const fa = A.a + A.b;
      return { elbow: [ex, ey], hand: [ex + Math.sin(fa) * fore, ey + Math.cos(fa) * fore] };
    }
    const tx = A.abs ? A.x : sx + A.rx * k; const ty = A.abs ? A.y : sy + A.ry * k;
    const r = reach(sx, sy, tx, ty, upper, fore, A.hip ? (p) => -p[0] : elbowPref);
    return { elbow: r.j, hand: r.e };
  });

  const shirt = shirtOf(char);
  const shirtFar = S(sh(shirt, -0.22));
  const trFar = S(sh(TROUSERS, -0.22));

  ctx.save();
  ctx.scale(dir, 1);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';

  if (P.shadow && o.shadow !== false) {
    const sq = 1 - clamp(P.lift * 2, 0, 0.5);
    ctx.fillStyle = 'rgba(0,0,0,0.20)';
    ctx.beginPath(); ctx.ellipse(hip[0] * 0.5, 0.01, 0.34 * k * sq, 0.055 * k * sq, 0, 0, TAU); ctx.fill();
  }

  const drawLeg = (L, far) => {
    const col = far ? trFar : TROUSERS;
    taper(ctx, hip[0], hip[1], L.knee[0], L.knee[1], 0.078 * k, 0.058 * k, col);
    taper(ctx, L.knee[0], L.knee[1], L.ankle[0], L.ankle[1], 0.056 * k, 0.044 * k, col);
    const up = clamp((-L.ankle[1] - ankleH) / (0.2 * k), 0, 1); // lifted feet point down a little
    const bc = far ? S(sh(BOOT, -0.2)) : BOOT;
    taper(ctx, L.ankle[0] - 0.01 * k, L.ankle[1] + 0.012 * k, L.ankle[0] + 0.14 * k, L.ankle[1] + (0.03 + 0.05 * up) * k, 0.052 * k, 0.038 * k, bc);
  };
  const drawArm = (A, far) => {
    const col = far ? shirtFar : S(shirt);
    taper(ctx, sx, sy, A.elbow[0], A.elbow[1], 0.052 * k, 0.042 * k, col);
    taper(ctx, A.elbow[0], A.elbow[1], A.hand[0], A.hand[1], 0.041 * k, 0.033 * k, col);
    dot(ctx, A.hand[0], A.hand[1], 0.04 * k, far ? S(sh(SKIN, -0.16)) : SKIN);
  };

  // far side first
  if (P.carry === 'plank') drawPlank(ctx, sx, sy, k);
  drawArm(arms[1], true);
  drawLeg(legs[1], true);
  drawLeg(legs[0], false);

  // torso
  ctx.save();
  ctx.translate(hip[0], hip[1]);
  dot(ctx, 0, 0, 0.105 * k, TROUSERS);
  ctx.rotate(P.lean);
  const body = () => {
    ctx.beginPath();
    ctx.moveTo(-0.115 * k, 0.02 * k);
    ctx.bezierCurveTo(-0.15 * k, -torso * 0.4, -0.15 * k, -torso * 0.85, -0.09 * k, -torso * 1.0);
    ctx.quadraticCurveTo(0, -torso * 1.06, 0.08 * k, -torso * 0.98);
    ctx.bezierCurveTo(0.16 * k, -torso * 0.8, 0.13 * k, -torso * 0.3, 0.11 * k, 0.02 * k);
    ctx.closePath();
  };
  const g = ctx.createLinearGradient(-0.15 * k, 0, 0.15 * k, 0);
  g.addColorStop(0, S(sh(shirt, -0.2))); g.addColorStop(0.55, S(shirt)); g.addColorStop(1, S(sh(shirt, 0.12)));
  ctx.fillStyle = g; body(); ctx.fill();
  if (vest) {
    ctx.save(); body(); ctx.clip();
    const vg = ctx.createLinearGradient(-0.15 * k, 0, 0.15 * k, 0);
    vg.addColorStop(0, S(sh(VEST, -0.22))); vg.addColorStop(0.6, VEST); vg.addColorStop(1, S(sh(VEST, 0.15)));
    ctx.fillStyle = vg; ctx.fillRect(-0.2 * k, -torso * 0.97, 0.4 * k, torso * 0.77);
    ctx.fillStyle = '#e6e8e6';
    ctx.fillRect(-0.2 * k, -torso * 0.5, 0.4 * k, torso * 0.075);
    ctx.fillRect(-0.2 * k, -torso * 0.33, 0.4 * k, torso * 0.075);
    ctx.fillStyle = S(sh(VEST, -0.35), 0.5); ctx.fillRect(-0.2 * k, -torso * 0.205, 0.4 * k, torso * 0.02);
    ctx.restore();
  } else {
    ctx.fillStyle = S(sh(TROUSERS, -0.3)); ctx.fillRect(-0.12 * k, -0.02 * k, 0.235 * k, 0.035 * k); // belt
  }
  ctx.restore();

  if (P.carry === 'box') {
    const cx = (arms[0].hand[0] + arms[1].hand[0]) / 2 + 0.05 * k; const cy = (arms[0].hand[1] + arms[1].hand[1]) / 2;
    drawBox(ctx, cx, cy, k);
  }

  drawHead(ctx, char, hx, hy, headAng, head, { hat, kid, sx, sy, k, hatColor: o.hatColor });

  if (P.carry === 'bucket') drawBucket(ctx, arms[0].hand[0], arms[0].hand[1], k);
  if (shovel) drawShovel(ctx, shovel, k);
  if (tool && !shovel) drawTool(ctx, tool, arms[0], k, o, pose);
  drawArm(arms[0], false);
  ctx.restore();
}

function drawHead(ctx, char, x, y, ang, head, { hat, kid, sx, sy, k, hatColor }) {
  const rx = head * 0.4; const ry = head * 0.5;
  const hair = hairOf(char);
  // neck
  taper(ctx, sx + 0.01 * k, sy - 0.01 * k, x - Math.sin(ang) * ry * 0.4, y + Math.cos(ang) * ry * 0.4, 0.05 * k, 0.045 * k, S(sh(SKIN, -0.14)));
  ctx.save();
  ctx.translate(x, y); ctx.rotate(ang);
  // hair that falls behind the head
  if (kid) {
    ctx.fillStyle = hair; ctx.beginPath();
    ctx.moveTo(-rx * 0.2, -ry * 1.02);
    ctx.bezierCurveTo(-rx * 1.5, -ry * 0.9, -rx * 1.45, ry * 0.6, -rx * 1.2, ry * 1.55);
    ctx.quadraticCurveTo(-rx * 0.6, ry * 1.75, -rx * 0.1, ry * 1.4);
    ctx.lineTo(-rx * 0.05, 0); ctx.closePath(); ctx.fill();
  }
  if (isGranny(char)) dot(ctx, -rx * 1.05, -ry * 0.25, rx * 0.42, hair);
  // skull and face
  oval(ctx, 0, 0, rx, ry, 0, SKIN);
  oval(ctx, rx * 0.22, ry * 0.28, rx * 0.78, ry * 0.68, 0, SKIN); // jaw, pushed forward
  ctx.fillStyle = SKIN; ctx.beginPath(); // nose
  ctx.moveTo(rx * 0.86, -ry * 0.12); ctx.lineTo(rx * 1.16, ry * 0.2); ctx.lineTo(rx * 0.84, ry * 0.3); ctx.closePath(); ctx.fill();
  oval(ctx, -rx * 0.12, ry * 0.08, rx * 0.17, ry * 0.2, 0, S(sh(SKIN, -0.16))); // ear
  // hair on the head
  ctx.fillStyle = hair; ctx.beginPath();
  if (isGrandpa(char)) { // bald on top, hair round the back
    ctx.moveTo(-rx * 0.98, -ry * 0.25);
    ctx.bezierCurveTo(-rx * 1.12, ry * 0.3, -rx * 0.85, ry * 0.7, -rx * 0.45, ry * 0.72);
    ctx.quadraticCurveTo(-rx * 0.2, ry * 0.3, -rx * 0.05, -ry * 0.12);
    ctx.quadraticCurveTo(-rx * 0.5, -ry * 0.2, -rx * 0.98, -ry * 0.25);
  } else {
    ctx.moveTo(rx * 0.72, -ry * 0.62);
    ctx.bezierCurveTo(rx * 0.3, -ry * 1.2, -rx * 1.15, -ry * 1.1, -rx * 1.05, -ry * 0.1);
    ctx.bezierCurveTo(-rx * 1.05, ry * 0.45, -rx * 0.8, ry * 0.7, -rx * 0.5, ry * 0.72);
    ctx.quadraticCurveTo(-rx * 0.25, ry * 0.3, -rx * 0.02, -ry * 0.1);
    ctx.quadraticCurveTo(rx * 0.25, -ry * 0.42, rx * (kid ? 0.82 : 0.6), -ry * (kid ? 0.3 : 0.5));
    ctx.closePath();
  }
  ctx.fill();
  // face marks (only show at bigger sizes)
  dot(ctx, rx * 0.56, -ry * 0.05, head * 0.03, '#2a1d16');
  ctx.strokeStyle = S(sh(char.isElder ? '#8d8880' : char.hair, -0.1)); ctx.lineWidth = head * 0.03;
  ctx.beginPath(); ctx.moveTo(rx * 0.38, -ry * 0.22); ctx.lineTo(rx * 0.76, -ry * 0.24); ctx.stroke();
  ctx.strokeStyle = '#8c5446'; ctx.lineWidth = head * 0.028;
  ctx.beginPath(); ctx.moveTo(rx * 0.55, ry * 0.52); ctx.quadraticCurveTo(rx * 0.74, ry * 0.58, rx * 0.88, ry * 0.47); ctx.stroke();
  if (isGrandpa(char)) {
    ctx.strokeStyle = '#33302e'; ctx.lineWidth = head * 0.03;
    ctx.beginPath(); ctx.arc(rx * 0.58, -ry * 0.04, head * 0.085, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(rx * 0.36, -ry * 0.06); ctx.lineTo(-rx * 0.1, -ry * 0.02); ctx.stroke();
  }
  if (hat) {
    const hc = hatColor || HAT;
    const top = -ry * 0.28;
    const hg = ctx.createLinearGradient(-rx, 0, rx * 1.2, 0);
    hg.addColorStop(0, S(sh(hc, -0.22))); hg.addColorStop(0.6, hc); hg.addColorStop(1, S(sh(hc, 0.25)));
    ctx.fillStyle = hg; ctx.beginPath();
    ctx.moveTo(-rx * 1.12, top);
    ctx.bezierCurveTo(-rx * 1.15, -ry * 1.5, rx * 1.1, -ry * 1.5, rx * 1.08, top);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = S(sh(hc, -0.12)); // brim, longer at the front
    ctx.beginPath(); ctx.ellipse(rx * 0.22, top, rx * 1.48, ry * 0.11, 0.03, 0, TAU); ctx.fill();
    ctx.fillStyle = S(sh(hc, 0.3), 0.7);
    ctx.beginPath(); ctx.ellipse(rx * 0.1, -ry * 1.0, rx * 0.28, ry * 0.12, -0.15, 0, TAU); ctx.fill();
  }
  ctx.restore();
}

// ── things people hold ────────────────────────────────────────
function drawBox(ctx, cx, cy, k) {
  const w = 0.44 * k; const h = 0.32 * k;
  const g = ctx.createLinearGradient(0, cy - h, 0, cy);
  g.addColorStop(0, '#c7a06e'); g.addColorStop(1, '#a8834f');
  ctx.fillStyle = g; ctx.fillRect(cx - w / 2, cy - h * 0.8, w, h);
  ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(cx - w / 2, cy - h * 0.8, w, h * 0.09);
  ctx.fillStyle = '#d9c7a0'; ctx.fillRect(cx - w * 0.07, cy - h * 0.8, w * 0.14, h);
  ctx.strokeStyle = 'rgba(60,40,20,0.45)'; ctx.lineWidth = 0.012 * k; ctx.strokeRect(cx - w / 2, cy - h * 0.8, w, h);
}
function drawPlank(ctx, sx, sy, k) {
  ctx.save();
  ctx.translate(sx + 0.05 * k, sy - 0.1 * k); ctx.rotate(-0.07);
  const L = 2.1 * k; const th = 0.07 * k;
  const g = ctx.createLinearGradient(0, -th / 2, 0, th / 2);
  g.addColorStop(0, S(sh(WOOD, 0.18))); g.addColorStop(1, S(sh(WOOD, -0.2)));
  ctx.fillStyle = g; ctx.fillRect(-L * 0.45, -th / 2, L, th);
  ctx.fillStyle = S(sh(WOOD, -0.35)); ctx.fillRect(L * 0.55 - 0.02 * k, -th / 2, 0.02 * k, th);
  ctx.restore();
}
function drawBucket(ctx, x, y, k) {
  const w = 0.24 * k; const h = 0.24 * k; const top = y + 0.1 * k;
  ctx.strokeStyle = '#6d7479'; ctx.lineWidth = 0.014 * k;
  ctx.beginPath(); ctx.moveTo(x - w * 0.5, top); ctx.quadraticCurveTo(x, y - 0.06 * k, x + w * 0.5, top); ctx.stroke();
  const g = ctx.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
  g.addColorStop(0, '#7f878c'); g.addColorStop(0.5, '#b4bcc0'); g.addColorStop(1, '#8a9196');
  ctx.fillStyle = g; ctx.beginPath();
  ctx.moveTo(x - w * 0.5, top); ctx.lineTo(x + w * 0.5, top); ctx.lineTo(x + w * 0.38, top + h); ctx.lineTo(x - w * 0.38, top + h); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#5c6367'; ctx.fillRect(x - w * 0.5, top, w, 0.025 * k);
}
function drawShovel(ctx, s, k) {
  ctx.strokeStyle = S(sh(WOOD, -0.1)); ctx.lineWidth = 0.035 * k; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(s.tx, s.ty); ctx.lineTo(s.bx + s.ux * 0.22 * k, s.by + s.uy * 0.22 * k); ctx.stroke();
  ctx.save();
  ctx.translate(s.bx, s.by); ctx.rotate(Math.atan2(-s.uy, -s.ux) - Math.PI / 2);
  ctx.fillStyle = '#737b80'; ctx.beginPath();
  ctx.moveTo(-0.085 * k, -0.24 * k); ctx.lineTo(0.085 * k, -0.24 * k);
  ctx.quadraticCurveTo(0.09 * k, -0.04 * k, 0, 0.02 * k); ctx.quadraticCurveTo(-0.09 * k, -0.04 * k, -0.085 * k, -0.24 * k); ctx.fill();
  if (s.l > 0.25) { ctx.fillStyle = '#7a5b3f'; ctx.beginPath(); ctx.ellipse(0, -0.14 * k, 0.1 * k, 0.07 * k, 0, 0, TAU); ctx.fill(); }
  ctx.restore();
}
function drawTool(ctx, tool, arm, k, o, pose) {
  const [ex, ey] = arm.elbow; const [hx, hy] = arm.hand;
  const ang = Math.atan2(hy - ey, hx - ex);
  ctx.save();
  ctx.translate(hx, hy);
  if (tool === 'shovel') { // resting: stood on the ground
    ctx.strokeStyle = S(sh(WOOD, -0.1)); ctx.lineWidth = 0.035 * k;
    ctx.beginPath(); ctx.moveTo(0, -0.15 * k); ctx.lineTo(0.04 * k, -hy - 0.22 * k); ctx.stroke();
    ctx.fillStyle = '#737b80'; ctx.fillRect(-0.045 * k, -hy - 0.24 * k, 0.17 * k, 0.24 * k);
    ctx.restore(); return;
  }
  ctx.rotate(ang);
  if (tool === 'hammer') {
    ctx.strokeStyle = S(sh(WOOD, -0.15)); ctx.lineWidth = 0.03 * k; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-0.05 * k, 0); ctx.lineTo(0.26 * k, 0); ctx.stroke();
    ctx.fillStyle = '#4f565b'; ctx.fillRect(0.22 * k, -0.045 * k, 0.07 * k, 0.15 * k);
  } else if (tool === 'trowel') {
    ctx.strokeStyle = '#7a4a2a'; ctx.lineWidth = 0.035 * k; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-0.02 * k, 0); ctx.lineTo(0.07 * k, 0); ctx.stroke();
    ctx.fillStyle = '#aab2b6'; ctx.beginPath();
    ctx.moveTo(0.08 * k, -0.05 * k); ctx.lineTo(0.3 * k, 0.01 * k); ctx.lineTo(0.08 * k, 0.05 * k); ctx.closePath(); ctx.fill();
  } else if (tool === 'roller') {
    ctx.strokeStyle = '#8a9196'; ctx.lineWidth = 0.022 * k; ctx.lineCap = 'round';
    if (pose === 'paint') {
      // on the job: pole reaches up and forward, roller flat against the wall
      ctx.rotate(-ang);
      const px = 0.2 * k; const py = -0.4 * k;
      ctx.beginPath(); ctx.moveTo(-0.02 * k, 0.03 * k); ctx.lineTo(px, py); ctx.lineTo(px + 0.05 * k, py); ctx.stroke();
      ctx.fillStyle = o.rollerColor || '#e9e4d8';
      ctx.fillRect(px + 0.04 * k, py - 0.13 * k, 0.085 * k, 0.26 * k);
      ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(px + 0.04 * k, py + 0.09 * k, 0.085 * k, 0.04 * k);
    } else {
      ctx.rotate(-0.5);
      ctx.beginPath(); ctx.moveTo(-0.04 * k, 0); ctx.lineTo(0.42 * k, 0); ctx.lineTo(0.42 * k, -0.02 * k); ctx.stroke();
      ctx.fillStyle = o.rollerColor || '#e9e4d8';
      ctx.fillRect(0.4 * k, -0.13 * k, 0.085 * k, 0.26 * k);
      ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(0.4 * k, 0.09 * k, 0.085 * k, 0.04 * k);
    }
  }
  ctx.restore();
}

// ── Benji ─────────────────────────────────────────────────────
function drawDog(ctx, char, o) {
  let pose = o.pose || 'idle';
  const t = o.t || 0;
  const dir = o.dir === -1 ? -1 : 1;
  const hat = o.hat !== false;
  const vest = o.vest !== false;
  let mouth = o.carry || null;
  if (pose === 'dig' || pose === 'hammer') pose = 'work';
  if (pose === 'climb') pose = 'walk';
  if (pose === 'paint') mouth = 'roller';
  if (pose === 'carry' && !mouth) mouth = 'plank';

  const fur = C(char.body); const dark = C(char.accent);
  const furFar = S(sh(fur, -0.22)); const furS = S(fur);
  const cream = S(mx(fur, '#f3e3c8', 0.6));

  // key points for a dog standing still
  let R = [-0.2, -0.4]; let Ch = [0.17, -0.42]; let Hd = [0.37, -0.585];
  let headRot = 0; let lift = 0; let sit = false; let wag = Math.sin(t * 9) * 0.35;
  let fp = [[0.22, 0], [0.14, 0]]; // front paws: near, far
  let bp = [[-0.2, 0], [-0.28, 0]]; // back paws
  let open = false; let dirt = false;

  if (pose === 'idle' || pose === 'ask' || pose === 'point') {
    if (pose === 'point') { wag = 0; Hd = [0.4, -0.56]; } else {
      sit = true; R = [-0.17, -0.17]; Ch = [0.1, -0.41]; Hd = [0.24, -0.6];
      fp = [[0.18, 0], [0.12, 0]]; bp = [[0.0, 0], [-0.04, 0]];
      if (pose === 'ask') { headRot = -0.32 + Math.sin(t * 3) * 0.05; open = (t * 2.2) % 1 < 0.55; wag = Math.sin(t * 14) * 0.5; } else headRot = Math.sin(t * 1.3) * 0.06;
    }
  } else if (pose === 'walk' || pose === 'carry') {
    const p = t * 10;
    const step = (ph, x0) => [x0 + 0.11 * Math.sin(p + ph), -0.06 * Math.max(0, Math.cos(p + ph))];
    fp = [step(0, 0.2), step(Math.PI, 0.16)];
    bp = [step(Math.PI, -0.22), step(0, -0.26)];
    lift = Math.abs(Math.sin(p)) * 0.012;
  } else if (pose === 'work') {
    const p = t * 16;
    R = [-0.2, -0.45]; Ch = [0.15, -0.3]; Hd = [0.33, -0.3]; headRot = 0.75; dirt = true;
    fp = [[0.3 + 0.09 * Math.sin(p), -0.03 - 0.03 * Math.cos(p)], [0.3 - 0.09 * Math.sin(p), -0.03 + 0.03 * Math.cos(p)]];
    wag = Math.sin(t * 12) * 0.5;
  } else if (pose === 'cheer') {
    const j = Math.abs(Math.sin(t * 5.2));
    lift = j * 0.24; wag = Math.sin(t * 18) * 0.6; headRot = -0.25;
    R = [-0.2, -0.36]; Ch = [0.16, -0.47]; Hd = [0.34, -0.66];
    fp = [[0.3, -0.1 * j - 0.02], [0.24, -0.14 * j - 0.02]]; bp = [[-0.26, 0], [-0.32, 0]];
    open = true;
  }
  if (mouth === 'roller') headRot = -0.35 + 0.45 * Math.sin(t * 3.2);

  ctx.save();
  ctx.scale(dir, 1);
  ctx.lineCap = 'round';
  if (o.shadow !== false) {
    const sq = 1 - clamp(lift * 1.6, 0, 0.5);
    ctx.fillStyle = 'rgba(0,0,0,0.20)';
    ctx.beginPath(); ctx.ellipse(0.02, 0.01, 0.4 * sq, 0.05 * sq, 0, 0, TAU); ctx.fill();
  }
  if (dirt) {
    for (let i = 0; i < 6; i++) {
      const ph = (t * 2.4 + i / 6) % 1;
      dot(ctx, 0.2 - ph * 0.55, -0.05 - Math.sin(ph * Math.PI) * 0.22 - i * 0.008, 0.018, S('#7a5b3f', 1 - ph));
    }
  }
  ctx.translate(0, -lift);
  const airFix = (p) => (lift > 0.02 && pose === 'cheer' ? [p[0], p[1]] : [p[0], p[1] + lift]); // keep paws on the ground while walking

  // tail
  ctx.save();
  ctx.translate(R[0] - 0.11, R[1] - 0.06); ctx.rotate(-0.9 + wag * (sit ? 0.6 : 1));
  taper(ctx, 0, 0, -0.2, -0.08, 0.035, 0.018, S(sh(fur, -0.08)));
  ctx.restore();

  const frontLeg = (paw, far) => {
    const top = [Ch[0] + 0.03, Ch[1] + 0.07]; const p = airFix(paw);
    const col = far ? furFar : furS;
    const mid = [(top[0] + p[0]) / 2 + 0.015, (top[1] + p[1]) / 2];
    taper(ctx, top[0], top[1], mid[0], mid[1], 0.05, 0.036, col);
    taper(ctx, mid[0], mid[1], p[0], p[1] - 0.025, 0.036, 0.03, col);
    oval(ctx, p[0] + 0.02, p[1] - 0.022, 0.045, 0.026, 0, far ? S(sh(cream, -0.2)) : cream);
  };
  const backLeg = (paw, far) => {
    const top = [R[0], R[1] + 0.04]; const p = airFix(paw);
    const col = far ? furFar : furS;
    if (sit) {
      oval(ctx, R[0] + 0.06, R[1] + 0.03, 0.15, 0.115, -0.25, col);
      taper(ctx, R[0] + 0.1, -0.035, p[0] + 0.02, -0.03, 0.035, 0.03, col);
      oval(ctx, p[0] + 0.05, -0.022, 0.045, 0.026, 0, far ? S(sh(cream, -0.2)) : cream);
      return;
    }
    const hock = [p[0] - 0.05, p[1] - 0.16];
    taper(ctx, top[0], top[1], hock[0], hock[1], 0.075, 0.036, col);
    taper(ctx, hock[0], hock[1], p[0], p[1] - 0.025, 0.034, 0.028, col);
    oval(ctx, p[0] + 0.02, p[1] - 0.022, 0.045, 0.026, 0, far ? S(sh(cream, -0.2)) : cream);
  };
  frontLeg(fp[1], true); backLeg(bp[1], true);

  // body
  taper(ctx, R[0], R[1], Ch[0], Ch[1], 0.135, 0.15, furS);
  ctx.save(); // lighter belly
  ctx.beginPath(); ctx.rect(-1, Math.min(R[1], Ch[1]) + 0.07, 2, 1); ctx.clip();
  taper(ctx, R[0], R[1], Ch[0], Ch[1], 0.13, 0.145, S(mx(fur, '#f3e3c8', 0.3)));
  ctx.restore();
  if (vest) {
    const a = Math.atan2(Ch[1] - R[1], Ch[0] - R[0]);
    ctx.save(); ctx.translate((R[0] + Ch[0]) / 2 + 0.03, (R[1] + Ch[1]) / 2); ctx.rotate(a);
    ctx.beginPath(); ctx.rect(-0.1, -0.2, 0.2, 0.4); ctx.clip();
    ctx.rotate(-a); ctx.translate(-((R[0] + Ch[0]) / 2 + 0.03), -((R[1] + Ch[1]) / 2));
    taper(ctx, R[0], R[1], Ch[0], Ch[1], 0.142, 0.157, VEST);
    ctx.restore();
    ctx.save(); ctx.translate((R[0] + Ch[0]) / 2 + 0.03, (R[1] + Ch[1]) / 2); ctx.rotate(a);
    ctx.fillStyle = '#e6e8e6'; ctx.fillRect(-0.02, -0.15, 0.04, 0.3);
    ctx.restore();
  }
  backLeg(bp[0], false); frontLeg(fp[0], false);

  // neck and head
  taper(ctx, Ch[0] + 0.04, Ch[1] - 0.05, Hd[0] - 0.03, Hd[1] + 0.03, 0.11, 0.085, furS);
  ctx.save();
  ctx.translate(Hd[0], Hd[1]); ctx.rotate(headRot);
  taper(ctx, 0.02, 0.02, 0.155, 0.04, 0.07, 0.048, cream); // muzzle
  if (open) { ctx.fillStyle = '#7a3a3a'; ctx.beginPath(); ctx.moveTo(0.06, 0.07); ctx.lineTo(0.17, 0.075); ctx.lineTo(0.09, 0.12); ctx.closePath(); ctx.fill(); }
  dot(ctx, 0, 0, 0.115, furS);
  dot(ctx, 0.2, 0.025, 0.026, '#2a2220');
  dot(ctx, 0.055, -0.03, 0.017, '#2a1d16');
  ctx.save(); ctx.translate(-0.04, -0.07); ctx.rotate(0.35 + (pose === 'walk' || pose === 'carry' ? Math.sin(t * 10) * 0.12 : 0));
  oval(ctx, 0, 0.08, 0.055, 0.11, 0, S(dark)); ctx.restore(); // floppy ear
  if (mouth === 'plank') {
    ctx.save(); ctx.translate(0.14, 0.075); ctx.rotate(-0.3);
    ctx.fillStyle = S(sh(WOOD, -0.05)); ctx.fillRect(-0.2, -0.025, 0.42, 0.05);
    ctx.fillStyle = S(sh(WOOD, -0.3)); ctx.fillRect(0.2, -0.025, 0.02, 0.05); ctx.restore();
  } else if (mouth === 'box') {
    ctx.fillStyle = '#b8935e'; ctx.fillRect(0.1, 0.02, 0.2, 0.15);
    ctx.fillStyle = '#d9c7a0'; ctx.fillRect(0.185, 0.02, 0.03, 0.15);
  } else if (mouth === 'bucket') {
    ctx.save(); ctx.translate(0.14, 0.08); ctx.rotate(-headRot); drawBucket(ctx, 0, -0.08, 0.8); ctx.restore();
  } else if (mouth === 'roller') {
    ctx.strokeStyle = '#8a9196'; ctx.lineWidth = 0.02; ctx.beginPath(); ctx.moveTo(0.08, 0.06); ctx.lineTo(0.42, 0.0); ctx.stroke();
    ctx.fillStyle = o.rollerColor || '#e9e4d8'; ctx.fillRect(0.4, -0.11, 0.07, 0.22);
  }
  if (pose === 'ask' && open) {
    ctx.strokeStyle = 'rgba(60,60,70,0.55)'; ctx.lineWidth = 0.014;
    [0.3, 0.37, 0.44].forEach((r, i) => { ctx.beginPath(); ctx.arc(0.1, 0.06, r, -0.5 + i * 0.04, 0.35 - i * 0.04); ctx.stroke(); });
  }
  if (hat) {
    const hc = o.hatColor || HAT;
    ctx.fillStyle = hc; ctx.beginPath();
    ctx.moveTo(-0.115, -0.07); ctx.bezierCurveTo(-0.12, -0.21, 0.1, -0.21, 0.1, -0.07); ctx.closePath(); ctx.fill();
    oval(ctx, 0.01, -0.07, 0.15, 0.022, 0.05, S(sh(hc, -0.14)));
    oval(ctx, 0.0, -0.15, 0.035, 0.014, -0.2, S(sh(hc, 0.3), 0.7));
  }
  ctx.restore();
  ctx.restore();
}

// ── portraits ─────────────────────────────────────────────────
function hardHatFront(ctx, color, y = 0) {
  const hc = color || HAT;
  const g = ctx.createLinearGradient(26, 0, 74, 0);
  g.addColorStop(0, S(sh(hc, -0.18))); g.addColorStop(0.4, S(sh(hc, 0.18))); g.addColorStop(1, S(sh(hc, -0.2)));
  ctx.fillStyle = g; ctx.beginPath();
  ctx.moveTo(27, 33 + y); ctx.bezierCurveTo(26, 5 + y, 74, 5 + y, 73, 33 + y); ctx.closePath(); ctx.fill();
  ctx.fillStyle = S(sh(hc, 0.22), 0.8); ctx.beginPath();
  ctx.moveTo(46.5, 31 + y); ctx.quadraticCurveTo(46, 12 + y, 50, 11.5 + y); ctx.quadraticCurveTo(54, 12 + y, 53.5, 31 + y); ctx.closePath(); ctx.fill();
  ctx.fillStyle = S(sh(hc, -0.16)); ctx.beginPath();
  ctx.moveTo(21, 34.5 + y); ctx.quadraticCurveTo(50, 26.5 + y, 79, 34.5 + y); ctx.quadraticCurveTo(50, 39 + y, 21, 34.5 + y); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.16)'; ctx.beginPath();
  ctx.moveTo(26, 36.5 + y); ctx.quadraticCurveTo(50, 39.5 + y, 74, 36.5 + y); ctx.quadraticCurveTo(50, 43 + y, 26, 36.5 + y); ctx.fill();
}

function dogPortrait(ctx, char, o) {
  const fur = C(char.body); const dark = C(char.accent);
  const cream = S(mx(fur, '#f6e8cf', 0.62));
  // chest
  let g = ctx.createLinearGradient(0, 70, 0, 100);
  g.addColorStop(0, S(sh(fur, -0.05))); g.addColorStop(1, S(sh(fur, -0.25)));
  ctx.fillStyle = g; ctx.beginPath();
  ctx.moveTo(18, 100); ctx.bezierCurveTo(20, 80, 34, 70, 50, 70); ctx.bezierCurveTo(66, 70, 80, 80, 82, 100); ctx.closePath(); ctx.fill();
  ctx.fillStyle = cream; ctx.beginPath(); ctx.moveTo(40, 100); ctx.quadraticCurveTo(50, 74, 60, 100); ctx.closePath(); ctx.fill();
  if (o.vest) {
    ctx.fillStyle = VEST; ctx.beginPath(); ctx.moveTo(22, 100); ctx.quadraticCurveTo(26, 82, 36, 76); ctx.lineTo(42, 100); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(78, 100); ctx.quadraticCurveTo(74, 82, 64, 76); ctx.lineTo(58, 100); ctx.closePath(); ctx.fill();
  }
  // ears
  [[-1, 27], [1, 73]].forEach(([s, x]) => {
    ctx.save(); ctx.translate(x, 34); ctx.rotate(s * -0.28);
    const eg = ctx.createLinearGradient(0, 0, 0, 36);
    eg.addColorStop(0, S(sh(dark, 0.1))); eg.addColorStop(1, S(sh(dark, -0.2)));
    ctx.fillStyle = eg; ctx.beginPath(); ctx.ellipse(0, 16, 9.5, 19, 0, 0, TAU); ctx.fill();
    ctx.restore();
  });
  // head
  g = ctx.createRadialGradient(44, 36, 4, 50, 46, 30);
  g.addColorStop(0, S(sh(fur, 0.18))); g.addColorStop(0.7, S(fur)); g.addColorStop(1, S(sh(fur, -0.2)));
  ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(50, 45, 23.5, 22.5, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = S(mx(fur, '#f6e8cf', 0.45), 0.8); ctx.beginPath(); // blaze
  ctx.moveTo(47, 28); ctx.quadraticCurveTo(50, 24, 53, 28); ctx.lineTo(54.5, 50); ctx.lineTo(45.5, 50); ctx.closePath(); ctx.fill();
  g = ctx.createRadialGradient(48, 55, 2, 50, 58, 15);
  g.addColorStop(0, '#fbf1de'); g.addColorStop(1, cream);
  ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(50, 58.5, 13.5, 10.5, 0, 0, TAU); ctx.fill();
  // eyes
  [40.5, 59.5].forEach((x) => {
    dot(ctx, x, 43.5, 2.9, '#2b1c14'); dot(ctx, x, 43.5, 1.4, '#0c0808'); dot(ctx, x - 0.9, 42.6, 0.75, 'rgba(255,255,255,0.85)');
    ctx.strokeStyle = S(sh(fur, -0.3), 0.7); ctx.lineWidth = 1; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(x, 43.5, 4.6, -2.5, -0.65); ctx.stroke();
  });
  // nose and mouth
  ctx.fillStyle = '#2a2220'; ctx.beginPath();
  ctx.moveTo(45.2, 52.6); ctx.quadraticCurveTo(50, 50.6, 54.8, 52.6); ctx.quadraticCurveTo(54, 57.6, 50, 58.4); ctx.quadraticCurveTo(46, 57.6, 45.2, 52.6); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.28)'; ctx.beginPath(); ctx.ellipse(48.6, 53.4, 1.7, 0.8, -0.2, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#3a2a24'; ctx.lineWidth = 1.1; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(50, 58.4); ctx.lineTo(50, 61.5);
  ctx.moveTo(43.5, 62.5); ctx.quadraticCurveTo(47.5, 65.5, 50, 61.5); ctx.quadraticCurveTo(52.5, 65.5, 56.5, 62.5); ctx.stroke();
  if (o.hat) hardHatFront(ctx, o.hatColor, -5);
}

export function drawPortrait(ctx, char, size, o = {}) {
  ctx.save();
  ctx.scale(size / 100, size / 100);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (o.bg) {
    ctx.fillStyle = o.bg; ctx.beginPath(); ctx.arc(50, 50, 50, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(50, 50, 50, 0, TAU); ctx.clip();
  }
  if (char.isPet) { dogPortrait(ctx, char, o); ctx.restore(); return; }

  const kid = !char.isAdult;
  const elder = !!char.isElder;
  const hairC = C(elder ? '#e2e0da' : sh(char.hair, 0.05));
  const hairG = (y0, y1) => {
    const g = ctx.createLinearGradient(30, y0, 70, y1);
    g.addColorStop(0, S(sh(hairC, elder ? 0.25 : 0.2))); g.addColorStop(0.45, S(hairC)); g.addColorStop(1, S(sh(hairC, elder ? -0.14 : -0.3)));
    return g;
  };
  const shirt = shirtOf(char);
  const accent = C(mute(char.accent, 0.2));
  const sw = kid ? 0.84 : 1; // kids have narrower shoulders
  const X = (x) => 50 + (x - 50) * sw;
  const cy = kid ? 1.5 : 0; // kids' faces sit a touch lower and rounder

  // hair behind the head
  if (kid) {
    ctx.fillStyle = hairG(16, 84); ctx.beginPath();
    ctx.moveTo(50, 17); ctx.bezierCurveTo(24, 16, 24, 44, 26, 62); ctx.bezierCurveTo(26, 72, 25, 78, 28, 83);
    ctx.lineTo(72, 83); ctx.bezierCurveTo(75, 78, 74, 72, 74, 62); ctx.bezierCurveTo(76, 44, 76, 16, 50, 17); ctx.fill();
  }
  if (isGranny(char) && !o.hat) {
    ctx.fillStyle = hairG(6, 26); ctx.beginPath(); ctx.arc(50, 17.5, 9, 0, TAU); ctx.fill();
    ctx.strokeStyle = S(sh(hairC, -0.16), 0.7); ctx.lineWidth = 0.8;
    ctx.beginPath(); ctx.arc(50, 17.5, 5.5, 0.4, 2.9); ctx.stroke();
  }

  // shoulders
  let g = ctx.createLinearGradient(0, 72, 0, 100);
  g.addColorStop(0, S(sh(shirt, 0.1))); g.addColorStop(1, S(sh(shirt, -0.18)));
  ctx.fillStyle = g; ctx.beginPath();
  ctx.moveTo(X(5), 101); ctx.bezierCurveTo(X(7), 84, X(22), 78, X(40), 74);
  ctx.lineTo(X(60), 74); ctx.bezierCurveTo(X(78), 78, X(93), 84, X(95), 101); ctx.closePath(); ctx.fill();
  // neck
  g = ctx.createLinearGradient(0, 60, 0, 82);
  g.addColorStop(0, S(sh(SKIN, -0.3))); g.addColorStop(0.45, S(sh(SKIN, -0.12))); g.addColorStop(1, S(sh(SKIN, -0.06)));
  ctx.fillStyle = g; ctx.beginPath();
  ctx.moveTo(42.5, 58); ctx.lineTo(57.5, 58); ctx.quadraticCurveTo(57.5, 72, 61, 75); ctx.lineTo(50, 85); ctx.lineTo(39, 75); ctx.quadraticCurveTo(42.5, 72, 42.5, 58); ctx.fill();
  // collar
  ctx.fillStyle = S(accent); ctx.beginPath();
  ctx.moveTo(38.5, 73.5); ctx.lineTo(42.5, 71.5); ctx.lineTo(50, 82.5); ctx.lineTo(57.5, 71.5); ctx.lineTo(61.5, 73.5); ctx.lineTo(51.5, 90); ctx.lineTo(48.5, 90); ctx.closePath(); ctx.fill();
  if (o.vest) {
    ctx.fillStyle = VEST;
    [[-1], [1]].forEach(([s]) => {
      ctx.beginPath();
      ctx.moveTo(X(50 + s * 14), 76.5); ctx.lineTo(X(50 + s * 30), 80.5); ctx.lineTo(X(50 + s * 36), 101); ctx.lineTo(X(50 + s * 6), 101); ctx.closePath(); ctx.fill();
    });
    ctx.fillStyle = '#e6e8e6';
    [[-1], [1]].forEach(([s]) => {
      ctx.beginPath();
      ctx.moveTo(X(50 + s * 20), 78); ctx.lineTo(X(50 + s * 25.5), 79.4); ctx.lineTo(X(50 + s * 25), 101); ctx.lineTo(X(50 + s * 18), 101); ctx.closePath(); ctx.fill();
    });
  }

  // ears
  [[30.2, -1], [69.8, 1]].forEach(([x]) => {
    ctx.fillStyle = S(sh(SKIN, -0.1)); ctx.beginPath(); ctx.ellipse(x, 47 + cy, 3.1, 5.2, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = S(sh(SKIN, -0.24), 0.6); ctx.beginPath(); ctx.ellipse(x, 47.5 + cy, 1.4, 3, 0, 0, TAU); ctx.fill();
  });

  // face
  g = ctx.createRadialGradient(44, 36 + cy, 3, 50, 46 + cy, 32);
  g.addColorStop(0, S(sh(SKIN, 0.16))); g.addColorStop(0.6, SKIN); g.addColorStop(1, S(sh(SKIN, -0.17)));
  ctx.fillStyle = g; ctx.beginPath();
  if (kid) {
    ctx.moveTo(31, 43 + cy); ctx.bezierCurveTo(31, 21, 69, 21, 69, 43 + cy);
    ctx.bezierCurveTo(69, 58 + cy, 61, 67 + cy, 50, 67.5 + cy); ctx.bezierCurveTo(39, 67 + cy, 31, 58 + cy, 31, 43 + cy);
  } else {
    ctx.moveTo(31, 42); ctx.bezierCurveTo(31, 20, 69, 20, 69, 42);
    ctx.bezierCurveTo(69, 56, 62.5, 68.5, 50, 70); ctx.bezierCurveTo(37.5, 68.5, 31, 56, 31, 42);
  }
  ctx.fill();
  // warm cheeks, very soft
  [38, 62].forEach((x) => {
    const cg = ctx.createRadialGradient(x, 56 + cy, 0, x, 56 + cy, 7);
    cg.addColorStop(0, 'rgba(205,110,95,0.20)'); cg.addColorStop(1, 'rgba(205,110,95,0)');
    ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(x, 56 + cy, 7, 0, TAU); ctx.fill();
  });

  // hair on top
  ctx.fillStyle = hairG(16, 46);
  ctx.beginPath();
  if (isGrandpa(char)) {
    // thin on top, white at the sides
    ctx.moveTo(30.5, 46); ctx.bezierCurveTo(27.5, 36, 30, 27, 36, 23.5); ctx.bezierCurveTo(34.5, 30, 34.5, 38, 33.5, 46); ctx.closePath();
    ctx.moveTo(69.5, 46); ctx.bezierCurveTo(72.5, 36, 70, 27, 64, 23.5); ctx.bezierCurveTo(65.5, 30, 65.5, 38, 66.5, 46); ctx.closePath();
    ctx.fill();
    ctx.fillStyle = S(hairC, 0.55); ctx.beginPath();
    ctx.moveTo(36, 24); ctx.quadraticCurveTo(50, 17.5, 64, 24); ctx.quadraticCurveTo(50, 21.5, 36, 24); ctx.fill();
  } else if (isGranny(char)) {
    // pulled back from a centre parting
    ctx.moveTo(30.3, 46); ctx.bezierCurveTo(26.5, 15, 73.5, 15, 69.7, 46);
    ctx.bezierCurveTo(68.5, 37, 62, 29.5, 50, 26.5); ctx.bezierCurveTo(38, 29.5, 31.5, 37, 30.3, 46); ctx.fill();
    ctx.strokeStyle = S(sh(hairC, -0.2), 0.6); ctx.lineWidth = 0.7;
    ctx.beginPath(); ctx.moveTo(50, 19.5); ctx.lineTo(50, 26.5); ctx.stroke();
  } else if (kid) {
    // fringe
    ctx.moveTo(30, 46 + cy); ctx.bezierCurveTo(26.5, 14, 73.5, 14, 70, 46 + cy);
    ctx.bezierCurveTo(69, 38, 66, 34, 62, 33.5); ctx.bezierCurveTo(56, 35.5, 44, 35.5, 38, 33.5); ctx.bezierCurveTo(34, 34, 31, 38, 30, 46 + cy); ctx.fill();
    ctx.strokeStyle = S(sh(hairC, 0.22), 0.35); ctx.lineWidth = 0.7;
    [40, 46, 52, 58].forEach((x, i) => { ctx.beginPath(); ctx.moveTo(x + 1, 21); ctx.quadraticCurveTo(x - 1 + i * 0.6, 28, x, 34.2); ctx.stroke(); });
  } else {
    // short, brushed to one side
    ctx.moveTo(30.4, 45); ctx.bezierCurveTo(26, 13.5, 74, 13.5, 69.6, 45);
    ctx.bezierCurveTo(69, 38, 67, 32.5, 62.5, 29.5); ctx.bezierCurveTo(55, 30.5, 45, 30, 39, 26.5);
    ctx.bezierCurveTo(34.5, 30, 31.5, 37, 30.4, 45); ctx.fill();
    ctx.strokeStyle = S(sh(hairC, 0.25), 0.3); ctx.lineWidth = 0.7;
    [44, 51, 58].forEach((x) => { ctx.beginPath(); ctx.moveTo(x - 4, 19.5); ctx.quadraticCurveTo(x, 22, x + 3, 28.5); ctx.stroke(); });
  }

  // brows
  const browC = elder ? '#9b968d' : S(sh(char.hair, -0.05));
  ctx.strokeStyle = browC; ctx.lineWidth = kid ? 1.25 : 1.5;
  ctx.beginPath(); ctx.moveTo(37.6, 42.2 + cy); ctx.quadraticCurveTo(41.5, 40.2 + cy, 45.6, 41.6 + cy);
  ctx.moveTo(62.4, 42.2 + cy); ctx.quadraticCurveTo(58.5, 40.2 + cy, 54.4, 41.6 + cy); ctx.stroke();
  // eyes: small, with a lid line
  const es = kid ? 1.16 : 1;
  [41.7, 58.3].forEach((x) => {
    const ey = 46.2 + cy;
    ctx.fillStyle = '#f3eee8'; ctx.beginPath(); ctx.ellipse(x, ey, 3.1 * es, 1.85 * es, 0, 0, TAU); ctx.fill();
    dot(ctx, x, ey, 1.75 * es, '#3b2a1e'); dot(ctx, x, ey, 0.8 * es, '#120c09'); dot(ctx, x - 0.6, ey - 0.6, 0.45 * es, 'rgba(255,255,255,0.85)');
    ctx.strokeStyle = '#3a271d'; ctx.lineWidth = 0.75;
    ctx.beginPath(); ctx.moveTo(x - 3.3 * es, ey + 0.2); ctx.quadraticCurveTo(x, ey - 2.6 * es, x + 3.3 * es, ey + 0.2); ctx.stroke();
    ctx.strokeStyle = S(sh(SKIN, -0.3), 0.45); ctx.lineWidth = 0.6;
    ctx.beginPath(); ctx.moveTo(x - 2.6, ey + 1.4); ctx.quadraticCurveTo(x, ey + 2.4, x + 2.6, ey + 1.4); ctx.stroke();
  });
  // nose
  ctx.strokeStyle = S(sh(SKIN, -0.34), 0.7); ctx.lineWidth = 0.9;
  ctx.beginPath(); ctx.moveTo(48.6, (kid ? 51.5 : 49) + cy); ctx.quadraticCurveTo(47.4, 54 + cy, 46.6, 56.2 + cy);
  ctx.quadraticCurveTo(47.4, 58 + cy, 50, 58.3 + cy); ctx.quadraticCurveTo(52.6, 58 + cy, 53.4, 56.4 + cy); ctx.stroke();
  ctx.fillStyle = S(sh(SKIN, 0.2), 0.45); ctx.beginPath(); ctx.ellipse(50.2, 54 + cy, 1.3, 3, 0, 0, TAU); ctx.fill();
  // mouth: a calm smile
  ctx.strokeStyle = '#9a584a'; ctx.lineWidth = 1.25;
  ctx.beginPath(); ctx.moveTo(44.3, 62 + cy * 0.6); ctx.quadraticCurveTo(50, 65.4 + cy * 0.6, 55.7, 62 + cy * 0.6); ctx.stroke();
  ctx.strokeStyle = S(sh(SKIN, -0.25), 0.4); ctx.lineWidth = 0.7;
  ctx.beginPath(); ctx.moveTo(47.6, 66.3 + cy * 0.6); ctx.quadraticCurveTo(50, 67 + cy * 0.6, 52.4, 66.3 + cy * 0.6); ctx.stroke();

  if (elder) { // a few gentle lines
    ctx.strokeStyle = S(sh(SKIN, -0.3), 0.4); ctx.lineWidth = 0.6;
    ctx.beginPath(); ctx.moveTo(43.6, 56.5); ctx.quadraticCurveTo(41.8, 60, 42.6, 63);
    ctx.moveTo(56.4, 56.5); ctx.quadraticCurveTo(58.2, 60, 57.4, 63);
    ctx.moveTo(42, 33.5); ctx.quadraticCurveTo(50, 32, 58, 33.5);
    ctx.moveTo(35.2, 47); ctx.lineTo(33.2, 46.2); ctx.moveTo(64.8, 47); ctx.lineTo(66.8, 46.2); ctx.stroke();
  }
  if (isGrandpa(char)) {
    ctx.strokeStyle = '#34312f'; ctx.lineWidth = 1;
    [41.7, 58.3].forEach((x) => { rrect(ctx, x - 5.4, 42.2, 10.8, 8.2, 3); ctx.stroke(); });
    ctx.beginPath(); ctx.moveTo(47.1, 45.4); ctx.quadraticCurveTo(50, 44.2, 52.9, 45.4);
    ctx.moveTo(36.3, 45); ctx.lineTo(31, 44.2); ctx.moveTo(63.7, 45); ctx.lineTo(69, 44.2); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    [41.7, 58.3].forEach((x) => { rrect(ctx, x - 5.4, 42.2, 10.8, 8.2, 3); ctx.fill(); });
  }
  if (o.hat) hardHatFront(ctx, o.hatColor);
  ctx.restore();
}
function rrect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}

const urlCache = new Map();
/** A PNG data URL of a portrait, drawn once at 2x and reused. */
export function portraitURL(char, size = 96, o = {}) {
  const key = `${char.id}:${size}:${o.hat ? 1 : 0}:${o.vest ? 1 : 0}:${o.bg || ''}:${o.hatColor || ''}`;
  if (!urlCache.has(key)) {
    const c = document.createElement('canvas');
    c.width = size * 2; c.height = size * 2;
    const ctx = c.getContext('2d');
    ctx.scale(2, 2);
    drawPortrait(ctx, char, size, o);
    urlCache.set(key, c.toDataURL('image/png'));
  }
  return urlCache.get(key);
}
