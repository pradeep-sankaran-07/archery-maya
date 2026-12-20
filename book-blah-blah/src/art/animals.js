// Animal characters as colouring-book line art (the Lion King friends).
// Each one faces right, stands on the bottom of its box, has the same six
// faces as people, and says where its mouth is so speech bubbles point at it.
import { Art, ell, rr, poly, smooth, blob, limb } from './lineart.js';

const rad = (d) => (d * Math.PI) / 180;
const at = (p, len, deg) => [p[0] + Math.sin(rad(deg)) * len, p[1] + Math.cos(rad(deg)) * len];
// arm angles for the upright animals (the same idea as people's poses)
const ARMS = {
  stand: { back: [-10, -4], front: [10, 4] }, sit: { back: [-10, -4], front: [10, 4] },
  wave: { back: [-10, -4], front: [120, 165] }, point: { back: [-10, -4], front: [84, 90] },
  run: { back: [-40, 40], front: [40, -10] }, cheer: { back: [-150, -168], front: [150, 168] },
};

/** Eyes, brows and a mouth for any face. eyes: [[x, y]...] in box units; r: eye size. */
function face(art, eyes, mouth, r, f, w = r * 2.4) {
  for (const [x, y] of eyes) {
    if (f === 'laugh') art.line(`M${x - r} ${y + r * 0.2}Q${x} ${y - r * 1.3} ${x + r} ${y + r * 0.2}`, 0.6);
    else if (f === 'surprised' || f === 'scared') { art.line(ell(x, y, r * 1.1, r * 1.3), 0.5); art.dot(ell(x, y + r * 0.15, r * 0.5)); }
    else art.dot(ell(x, y, r * 0.75, r * 0.9));
    if (f === 'sad' || f === 'scared') art.line(`M${x - r * 1.2} ${y - r * 1.5}L${x + r * 1.2} ${y - r * 2.3}`, 0.5);
    else if (f === 'angry') art.line(`M${x - r * 1.2} ${y - r * 2.4}L${x + r * 1.3} ${y - r * 1.4}`, 0.6);
    else if (f === 'surprised') art.line(`M${x - r * 1.1} ${y - r * 2.2}Q${x} ${y - r * 3} ${x + r * 1.1} ${y - r * 2.2}`, 0.5);
  }
  const [mx, my] = mouth;
  if (f === 'happy') art.line(`M${mx - w} ${my - w * 0.15}Q${mx} ${my + w * 0.6} ${mx + w} ${my - w * 0.15}`, 0.55);
  else if (f === 'laugh') art.line(`M${mx - w} ${my - w * 0.2}Q${mx} ${my + w * 1.1} ${mx + w} ${my - w * 0.2}Z`, 0.55);
  else if (f === 'sad') art.line(`M${mx - w} ${my + w * 0.35}Q${mx} ${my - w * 0.3} ${mx + w} ${my + w * 0.35}`, 0.55);
  else if (f === 'surprised') art.line(ell(mx, my + w * 0.15, w * 0.35, w * 0.45), 0.55);
  else if (f === 'angry') art.line(`M${mx - w} ${my + w * 0.2}Q${mx} ${my - w * 0.15} ${mx + w} ${my + w * 0.2}`, 0.6);
  else if (f === 'scared') art.line(`M${mx - w} ${my + w * 0.1}q${w / 3} ${-w * 0.3} ${w * 2 / 3} 0t${w * 2 / 3} 0t${w * 2 / 3} 0`, 0.5);
}
/** Helpers that scale a drawing made in base units by k. */
function kit(art, k) {
  const P = (x, y) => [x * k, y * k]; const PS = (a) => a.map(([x, y]) => P(x, y));
  const E = (x, y, rx, ry = rx) => ell(x * k, y * k, rx * k, ry * k);
  const leg = (pts, r) => art.piece('fur', limb(PS(pts), [r * k, r * 0.78 * k, r * 0.68 * k]));
  return { P, PS, E, leg };
}

// ── lions: Simba, Nala, Kiara, Kion ──
function lion(o, { k, mane, cub }) {
  const art = new Art(340 * k, 270 * k); const { P, PS, E, leg } = kit(art, k); const g = 262;
  const pose = o.pose || 'stand'; const f = o.face || 'happy'; const sit = pose === 'sit'; const run = pose === 'run';
  const hs = cub ? 1.35 : 1; const hc = sit ? [250, 86] : [262, 112];
  const H = (x, y) => [hc[0] + x * hs, hc[1] + y * hs]; // head space
  // tail
  art.piece('fur', limb(PS(sit ? [[100, 236], [62, 252], [36, 238]] : [[90, 150], [54, 128], [40, 94]]), [7 * k, 5 * k, 3.5 * k]));
  art.piece('tuft', sit ? E(30, 234, 11, 12) : E(38, 86, 10, 13));
  // back legs
  if (sit) { art.piece('fur', E(132, 214, 50, 42)); art.piece('fur', E(158, g - 6, 30, 9)); }
  else if (run) { leg([[118, 178], [92, 214], [74, g - 22]], 19); leg([[142, 182], [152, 222], [166, g - 8]], 19); }
  else { leg([[118, 180], [112, 224], [110, g - 8]], 19); leg([[142, 182], [142, 226], [144, g - 8]], 19); }
  if (!sit) for (const x of run ? [80, 172] : [118, 150]) art.piece('fur', E(x, g - 5, 15, 8));
  // body
  art.piece('fur', smooth(PS(sit ? [[106, 216], [114, 150], [150, 108], [212, 100], [244, 122], [246, 180], [226, 224], [152, 236]] : [[86, 150], [112, 118], [205, 110], [248, 128], [252, 176], [220, 206], [125, 208], [92, 190]]), true, 0.6))
    .line(sit ? `M${P(170, 150).join(' ')}Q${P(150, 190).join(' ')} ${P(168, 226).join(' ')}` : `M${P(140, 196).join(' ')}Q${P(180, 206).join(' ')} ${P(212, 196).join(' ')}`, 0.35);
  // front legs
  if (run) { leg([[220, 190], [242, 224], [262, g - 16]], 17); leg([[242, 186], [270, 214], [292, g - 30]], 17); art.piece('fur', E(270, g - 10, 14, 8)); art.piece('fur', E(300, g - 26, 14, 8)); }
  else { const xs = sit ? [222, 242] : [220, 242]; leg([[xs[0], sit ? 176 : 188], [xs[0] + 2, 226], [xs[0] + 2, g - 8]], 17); leg([[xs[1], sit ? 172 : 184], [xs[1] + 6, 226], [xs[1] + 6, g - 8]], 17); for (const x of xs) art.piece('fur', E(x + 12, g - 5, 15, 8)); }
  // mane, ears, head
  if (mane === 'full') art.piece('mane', blob(hc[0] * k - 6 * k, hc[1] * k + 4 * k, 68 * k, 72 * k, 13, 0.15, 3));
  for (const [x, y] of [[-24, -36], [16, -40]]) art.piece('fur', ell(...P(...H(x, y)), 12 * hs * k, 11 * hs * k)).line(ell(...P(...H(x, y + 2)), 6 * hs * k, 5 * hs * k), 0.35);
  art.piece('fur', smooth(PS([H(-32, -28), H(-2, -44), H(30, -34), H(42, -4), H(40, 22), H(20, 38), H(-12, 36), H(-34, 16)]), true, 0.6));
  if (mane === 'tuft') art.piece('mane', blob(...P(...H(4, -44)), 16 * hs * k, 10 * hs * k, 7, 0.25, 5));
  art.piece('muzzle', ell(...P(...H(28, 16)), 18 * hs * k, 14 * hs * k));
  art.piece('nose', poly(PS([H(30, -2), H(46, -2), H(40, 8)])));
  const er = (cub ? 6.5 : 5) * hs * k;
  face(art, [P(...H(-6, -10)), P(...H(16, -12))], P(...H(30, 24)), er, f, 10 * hs * k);
  art.mouth = P(...H(38, 22)); art.faceBox = { x: Math.max(0, (hc[0] - 80 * hs) * k), y: Math.max(0, (hc[1] - 80 * hs) * k), w: 150 * hs * k, h: 150 * hs * k };
  return art;
}

// ── Timon: a meerkat who stands up ──
function meerkat(o, k = 0.72) {
  const art = new Art(150 * k, 260 * k); const { P, PS, E } = kit(art, k); const g = 254; const f = o.face || 'happy'; const A = ARMS[o.pose] || ARMS.stand;
  art.piece('fur', limb(PS([[62, 222], [34, 242], [16, 206], [22, 176]]), [7 * k, 5 * k, 4 * k, 3 * k]));
  const arm = (s, a) => { const e = at(s, 34, a[0]); const w = at(e, 30, a[1]); art.piece('fur', limb(PS([s, e, w]), [6.5 * k, 5.5 * k, 4.5 * k])); art.piece('fur', E(w[0], w[1], 6)); };
  arm([60, 142], A.back);
  for (const [x, fx] of [[64, 58], [90, 96]]) { art.piece('fur', limb(PS([[x, 220], [x - 2, 238], [fx, g - 4]]), [9 * k, 7 * k, 6 * k])); art.piece('fur', E(fx + 6, g - 3, 12, 5)); }
  art.piece('fur', smooth(PS([[60, 132], [76, 118], [94, 124], [106, 170], [106, 214], [94, 236], [62, 236], [50, 214], [50, 170]]), true, 0.6));
  art.piece('belly', E(80, 190, 18, 36));
  art.piece('fur', smooth(PS([[64, 92], [96, 96], [98, 130], [62, 130]]), true, 0.5));
  arm([98, 142], A.front);
  art.piece('fur', smooth(PS([[58, 70], [66, 50], [86, 42], [104, 52], [124, 72], [130, 86], [118, 96], [92, 102], [66, 98]]), true, 0.55))
    .line(`M${P(80, 44).join(' ')}l${-4 * k} ${-12 * k}M${P(86, 42).join(' ')}l${2 * k} ${-14 * k}M${P(92, 44).join(' ')}l${6 * k} ${-12 * k}`, 0.5);
  art.piece('fur', E(62, 72, 7, 8));
  art.piece('patch', E(80, 70, 10, 9)); art.piece('patch', E(101, 68, 9, 8));
  art.dot(E(128, 82, 4, 3));
  face(art, [P(80, 70), P(101, 68)], P(112, 92), 4.2 * k, f, 9 * k);
  art.mouth = P(118, 92); art.faceBox = { x: 30 * k, y: 26 * k, w: 110 * k, h: 110 * k };
  return art;
}

// ── Pumbaa: a warthog ──
function warthog(o, k = 1) {
  const art = new Art(300 * k, 230 * k); const { P, PS, E, leg } = kit(art, k); const g = 224; const f = o.face || 'happy'; const run = o.pose === 'run';
  art.piece('fur', limb(PS([[62, 120], [42, 110], [36, 92]]), [4 * k, 3 * k, 2.5 * k])); art.piece('mane', E(34, 84, 7, 10));
  const hoof = (x) => art.piece('hooves', E(x + 2, g - 4, 11, 6));
  if (run) { leg([[90, 176], [70, 204], [58, g - 8]], 14); leg([[122, 180], [130, 208], [140, g - 6]], 14); hoof(58); hoof(140); }
  else { leg([[90, 176], [88, 206], [86, g - 6]], 14); leg([[122, 180], [122, 208], [124, g - 6]], 14); hoof(86); hoof(124); }
  art.piece('mane', poly(PS([[116, 96], [126, 68], [140, 90], [152, 60], [166, 86], [180, 56], [192, 84], [206, 56], [216, 86], [228, 70], [232, 100]])));
  art.piece('fur', smooth(PS([[60, 132], [96, 88], [186, 80], [236, 104], [244, 160], [220, 194], [116, 200], [70, 180]]), true, 0.6)).line(`M${P(120, 180).join(' ')}Q${P(160, 192).join(' ')} ${P(200, 182).join(' ')}`, 0.35);
  if (run) { leg([[200, 182], [218, 206], [232, g - 10]], 13); leg([[222, 178], [244, 200], [258, g - 20]], 13); hoof(232); hoof(258); }
  else { leg([[200, 182], [202, 208], [202, g - 6]], 13); leg([[222, 178], [228, 206], [230, g - 6]], 13); hoof(202); hoof(230); }
  art.piece('fur', poly(PS([[222, 96], [212, 62], [244, 84]])));
  art.piece('fur', smooth(PS([[206, 96], [240, 82], [272, 96], [286, 130], [284, 166], [262, 186], [228, 182], [208, 154]]), true, 0.55)).line(`M${P(234, 150).join(' ')}q${6 * k} ${8 * k} ${14 * k} ${2 * k}M${P(240, 136).join(' ')}q${4 * k} ${4 * k} ${8 * k} 0`, 0.4);
  art.piece('tusks', `M${P(258, 180).join(' ')}Q${P(242, 160).join(' ')} ${P(250, 140).join(' ')}Q${P(256, 162).join(' ')} ${P(270, 176).join(' ')}Z`);
  art.piece('snout', E(278, 168, 20, 17)); art.dot(E(272, 166, 3, 4)); art.dot(E(285, 166, 3, 4));
  art.piece('tusks', `M${P(282, 188).join(' ')}Q${P(272, 170).join(' ')} ${P(280, 152).join(' ')}Q${P(288, 170).join(' ')} ${P(292, 184).join(' ')}Z`);
  face(art, [P(244, 118), P(262, 114)], P(244, 172), 5 * k, f, 9 * k);
  art.mouth = P(256, 176); art.faceBox = { x: 160 * k, y: 50 * k, w: 140 * k, h: 140 * k };
  return art;
}

// ── Rafiki: a wise old baboon with his stick ──
function baboon(o, k = 0.95) {
  const art = new Art(200 * k, 340 * k); const { P, PS, E } = kit(art, k); const g = 334; const f = o.face || 'happy'; const A = ARMS[o.pose] || ARMS.stand;
  art.piece('stick', rr(...P(150, 96), 9 * k, (g - 96) * k, 4 * k)); art.piece('gourds', E(156, 92, 9, 11)); art.piece('gourds', E(145, 104, 8, 10));
  art.piece('fur', limb(PS([[70, 232], [34, 252], [22, 212], [36, 190]]), [6 * k, 5 * k, 4 * k, 3 * k]));
  const arm = (s, a) => { const e = at(s, 48, a[0]); const w = at(e, 44, a[1]); art.piece('fur', limb(PS([s, e, w]), [9 * k, 7.5 * k, 6.5 * k])); art.piece('fur', E(w[0], w[1], 8)); };
  const free = !(o.pose === 'stand' || o.pose === 'sit' || !o.pose);
  if (!free) arm([74, 150], [-14, -6]);
  for (const [pts, fx] of [[[[80, 250], [70, 286], [78, g - 6]], 90], [[[108, 250], [120, 286], [112, g - 6]], 124]]) { art.piece('fur', limb(PS(pts), [14 * k, 11 * k, 9 * k])); art.piece('fur', E(fx, g - 4, 16, 6)); }
  art.piece('fur', smooth(PS([[70, 150], [96, 132], [122, 140], [132, 190], [124, 250], [96, 262], [72, 250], [62, 200]]), true, 0.6));
  art.piece('belly', E(98, 205, 18, 34));
  if (free) arm([80, 150], A.front);
  art.piece('fur', limb(PS([[118, 150], [140, 178], [150, 166]]), [9 * k, 7.5 * k, 6.5 * k])); art.piece('fur', E(152, 168, 8));
  art.piece('fur', smooth(PS([[74, 80], [78, 56], [100, 46], [122, 56], [128, 80], [118, 104], [90, 106]]), true, 0.55))
    .line(`M${P(92, 48).join(' ')}l${-6 * k} ${-14 * k}M${P(100, 46).join(' ')}l0 ${-16 * k}M${P(108, 48).join(' ')}l${6 * k} ${-14 * k}`, 0.5);
  art.piece('beard', smooth(PS([[86, 100], [116, 100], [114, 136], [102, 152], [88, 140]]), true, 0.55)).line(`M${P(100, 108).join(' ')}v${36 * k}`, 0.3);
  art.piece('muzzle', E(114, 92, 20, 13)); art.dot(E(128, 88, 2.5, 3));
  face(art, [P(96, 76), P(112, 74)], P(116, 100), 4.5 * k, f, 9 * k);
  art.mouth = P(122, 100); art.faceBox = { x: 40 * k, y: 30 * k, w: 120 * k, h: 120 * k };
  return art;
}

/** Bodies the figure builder hands over to this file, with their box sizes. */
export const ANIMALS = {
  lion: { box: { w: 340 * 1.45, h: 270 * 1.45 }, draw: (o) => lion(o, { k: 1.45, mane: 'full' }) },
  lioness: { box: { w: 340 * 1.3, h: 270 * 1.3 }, draw: (o) => lion(o, { k: 1.3, mane: 'none' }) },
  cub: { box: { w: 340 * 0.8, h: 270 * 0.8 }, draw: (o) => lion(o, { k: 0.8, mane: 'none', cub: true }) },
  cubm: { box: { w: 340 * 0.84, h: 270 * 0.84 }, draw: (o) => lion(o, { k: 0.84, mane: 'tuft', cub: true }) },
  meerkat: { box: { w: 150 * 1.05, h: 260 * 1.05 }, draw: (o) => meerkat(o, 1.05) },
  warthog: { box: { w: 300 * 1.35, h: 230 * 1.35 }, draw: (o) => warthog(o, 1.35) },
  baboon: { box: { w: 200 * 0.95, h: 340 * 0.95 }, draw: (o) => baboon(o) },
};
