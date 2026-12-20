// People and Benji as colouring-book line art. One figure builder makes every
// family member in every pose, face and outfit. Each person has a look (hair,
// a feature, clothes) so they can be told apart without any colour.
import { Art, ell, rr, rect, poly, smooth, blob, limb } from './lineart.js';
import { CHARACTERS } from '../../../src/config.js';
import { ANIMALS } from './animals.js';

export const POSES = [
  { id: 'stand', name: 'Stand' }, { id: 'wave', name: 'Wave' }, { id: 'point', name: 'Point' },
  { id: 'run', name: 'Run' }, { id: 'sit', name: 'Sit' }, { id: 'cheer', name: 'Cheer' },
];
export const FACES = [
  { id: 'happy', name: 'Happy' }, { id: 'laugh', name: 'Laughing' }, { id: 'sad', name: 'Sad' },
  { id: 'surprised', name: 'Surprised' }, { id: 'angry', name: 'Cross' }, { id: 'scared', name: 'Scared' },
];

// The family look sheet. Pradeep can change any line here.
// hair: long longwavy bob ponytail pigtails bun braid curly curlyshort short spiky side buzz bald greybun
// feature: glasses freckles bow headband cap beard moustache (a list)
// top: tee hoodie shirt jacket dress   bottom: trousers shorts skirt   (dress has no bottom)
export const LOOKS = {
  maya: { hair: 'long', features: ['bow'], top: 'tee', bottom: 'skirt' },
  alya: { hair: 'ponytail', features: [], top: 'hoodie', bottom: 'trousers' },
  lily: { hair: 'pigtails', features: ['freckles'], top: 'dress' },
  amarah: { hair: 'curly', features: ['headband'], top: 'tee', bottom: 'shorts' },
  live: { hair: 'braid', features: [], top: 'tee', bottom: 'trousers' },
  aisha: { hair: 'bun', features: [], top: 'jacket', bottom: 'skirt' },
  isma: { hair: 'bob', features: ['glasses'], top: 'tee', bottom: 'trousers' },
  tejas: { hair: 'short', features: [], top: 'tee', bottom: 'shorts' },
  rhea: { hair: 'longwavy', features: [], top: 'dress' },
  dhruv: { hair: 'spiky', features: ['glasses'], top: 'hoodie', bottom: 'trousers' },
  hennie: { hair: 'bob', features: ['bow', 'freckles'], top: 'tee', bottom: 'skirt' },
  mari: { hair: 'longwavy', features: ['headband'], top: 'tee', bottom: 'shorts' },
  alise: { hair: 'braid', features: ['glasses'], top: 'jacket', bottom: 'trousers' },
  celine: { hair: 'bun', features: ['freckles'], top: 'dress' },
  kristiana: { hair: 'long', features: ['headband'], top: 'jacket', bottom: 'trousers' },
  inger: { hair: 'ponytail', features: ['freckles'], top: 'dress' },
  ida: { hair: 'pigtails', features: ['glasses'], top: 'tee', bottom: 'shorts' },
  albert: { hair: 'curlyshort', features: ['cap'], top: 'tee', bottom: 'trousers' },
  pradeep: { hair: 'side', features: ['glasses'], top: 'shirt', bottom: 'trousers' },
  karen: { hair: 'longwavy', features: [], top: 'jacket', bottom: 'trousers' },
  ninang: { hair: 'bob', features: [], top: 'dress' },
  dk: { hair: 'short', features: ['beard'], top: 'shirt', bottom: 'trousers' },
  periappa: { hair: 'side', features: ['moustache'], top: 'shirt', bottom: 'trousers' },
  periamma: { hair: 'bun', features: [], top: 'dress' },
  titomico: { hair: 'buzz', features: ['cap'], top: 'tee', bottom: 'trousers' },
  thatha: { hair: 'bald', features: ['glasses', 'moustache'], top: 'shirt', bottom: 'trousers' },
  paati: { hair: 'greybun', features: ['glasses'], top: 'dress' },
  lolo: { hair: 'bald', features: ['cap'], top: 'shirt', bottom: 'trousers' },
  lola: { hair: 'curlyshort', features: ['glasses'], top: 'jacket', bottom: 'skirt' },
  debajit: { hair: 'side', features: ['beard'], top: 'jacket', bottom: 'trousers' },
  krip: { hair: 'spiky', features: ['glasses'], top: 'hoodie', bottom: 'trousers' },
};
// People who are not in the family (the library's "Extras").
export const EXTRAS = [
  { id: 'x-teacher', name: 'Teacher', body: 'adult', look: { hair: 'bun', features: ['glasses'], top: 'jacket', bottom: 'skirt' } },
  { id: 'x-shop', name: 'Shopkeeper', body: 'adult', look: { hair: 'short', features: ['moustache'], top: 'shirt', bottom: 'trousers', outfit: 'apron' } },
  { id: 'x-police', name: 'Police officer', body: 'adult', look: { hair: 'short', features: [], top: 'shirt', bottom: 'trousers', outfit: 'police' } },
  { id: 'x-coach', name: 'Coach', body: 'adult', look: { hair: 'buzz', features: ['cap'], top: 'hoodie', bottom: 'trousers' } },
  { id: 'x-baby', name: 'Baby', body: 'baby', look: { hair: 'curlyshort', features: [], top: 'tee', bottom: 'shorts' } },
  { id: 'x-kid', name: 'New kid', body: 'kid', look: { hair: 'short', features: ['freckles'], top: 'hoodie', bottom: 'shorts' } },
  { id: 'x-wizard', name: 'Old wizard', body: 'adult', tags: 'wizard magic school teacher headmaster old beard', look: { hair: 'bald', features: ['beard', 'moustache'], top: 'robe', bottom: 'trousers', outfit: 'wizard-hat' } },
  // Harry Potter characters (for Maya's own books). Colours glow in the crayon box as hints.
  { id: 'hp-harry', name: 'Harry Potter', body: 'kid', tags: 'harry potter wizard hogwarts gryffindor boy glasses scar', look: { hair: 'spiky', features: ['glasses', 'scar'], top: 'robe', bottom: 'trousers', outfit: 'wizard' }, colours: { hair: '#2b1d14', top: '#26262b', scarf: '#b3262e' } },
  { id: 'hp-hermione', name: 'Hermione', body: 'kid', tags: 'hermione granger wizard witch hogwarts gryffindor', look: { hair: 'curly', features: [], top: 'robe', bottom: 'trousers', outfit: 'wizard' }, colours: { hair: '#7a4a25', top: '#26262b', scarf: '#b3262e' } },
  { id: 'hp-ron', name: 'Ron', body: 'kid', tags: 'ron weasley wizard hogwarts gryffindor red hair', look: { hair: 'short', features: ['freckles'], top: 'robe', bottom: 'trousers', outfit: 'wizard' }, colours: { hair: '#e0662b', top: '#26262b', scarf: '#b3262e' } },
  { id: 'hp-ginny', name: 'Ginny', body: 'kid', tags: 'ginny weasley wizard witch hogwarts gryffindor red hair', look: { hair: 'long', features: ['freckles'], top: 'robe', bottom: 'trousers', outfit: 'wizard' }, colours: { hair: '#d9541e', top: '#26262b', scarf: '#b3262e' } },
  { id: 'hp-neville', name: 'Neville', body: 'kid', tags: 'neville longbottom wizard hogwarts gryffindor', look: { hair: 'short', features: [], top: 'robe', bottom: 'trousers', outfit: 'wizard' }, colours: { hair: '#5a3a22', top: '#26262b', scarf: '#b3262e' } },
  { id: 'hp-luna', name: 'Luna', body: 'kid', tags: 'luna lovegood wizard witch hogwarts ravenclaw', look: { hair: 'longwavy', features: [], top: 'robe', bottom: 'trousers', outfit: 'wizard' }, colours: { hair: '#f1d77a', top: '#26262b', scarf: '#2a4c9b' } },
  { id: 'hp-draco', name: 'Draco', body: 'kid', tags: 'draco malfoy wizard hogwarts slytherin', look: { hair: 'side', features: [], top: 'robe', bottom: 'trousers', outfit: 'wizard' }, colours: { hair: '#efe2a8', top: '#26262b', scarf: '#2e7d4a' } },
  { id: 'hp-dumbledore', name: 'Dumbledore', body: 'elder', tags: 'dumbledore albus headmaster wizard hogwarts beard old', look: { hair: 'long', features: ['longbeard', 'glasses'], top: 'robe', bottom: 'trousers', outfit: 'wizard-hat' }, colours: { hair: '#e8e8e8', top: '#6a3fa0', hat: '#6a3fa0' } },
  { id: 'hp-mcgonagall', name: 'McGonagall', body: 'elder', tags: 'mcgonagall professor teacher witch wizard hogwarts', look: { hair: 'bun', features: ['glasses'], top: 'robe', bottom: 'trousers', outfit: 'wizard-hat' }, colours: { hair: '#55524d', top: '#1f6b3a', hat: '#1f6b3a' } },
  { id: 'hp-snape', name: 'Snape', body: 'adult', tags: 'snape severus professor teacher potions wizard hogwarts slytherin', look: { hair: 'bob', features: [], top: 'robe', bottom: 'trousers', outfit: 'wizard' }, colours: { hair: '#141414', top: '#141414', scarf: '#2e7d4a' } },
  { id: 'hp-hagrid', name: 'Hagrid', body: 'giant', tags: 'hagrid rubeus giant keeper wizard hogwarts beard big', look: { hair: 'curly', features: ['longbeard'], top: 'jacket', bottom: 'trousers' }, colours: { hair: '#3b2616', top: '#6b4a2b', bottom: '#4a3a2a' } },
  { id: 'hp-voldemort', name: 'Voldemort', body: 'adult', tags: 'voldemort dark lord he who must not be named wizard baddie', look: { hair: 'bald', features: ['nohair', 'nonose'], top: 'robe', bottom: 'trousers' }, colours: { top: '#141414', skin: '#e9e6df' } },
  { id: 'hp-dobby', name: 'Dobby', body: 'baby', tags: 'dobby house elf free sock wizard hogwarts', look: { hair: 'bald', features: ['nohair', 'bigears', 'bigeyes'], top: 'dress' }, colours: { skin: '#c9c4a8', top: '#efe9da', eyes: '#3a8a4a' } },
  // The Lion King (for Maya's own books)
  { id: 'lk-simba', name: 'Simba', body: 'lion', tags: 'simba lion king pride lands pride rock lion king', look: {}, colours: { fur: '#e3a64a', mane: '#a8442a', tuft: '#a8442a', muzzle: '#f2d49a', nose: '#6b3b2a' } },
  { id: 'lk-nala', name: 'Nala', body: 'lioness', tags: 'nala lioness queen pride lands lion king', look: {}, colours: { fur: '#e8c27a', tuft: '#a8442a', muzzle: '#f6e2b8', nose: '#8a4a3a' } },
  { id: 'lk-kiara', name: 'Kiara', body: 'cub', tags: 'kiara cub princess pride lands lion king', look: {}, colours: { fur: '#efc778', tuft: '#c98a3c', muzzle: '#f8e6c0', nose: '#c46a5a' } },
  { id: 'lk-kion', name: 'Kion', body: 'cubm', tags: 'kion cub lion guard pride lands lion king', look: {}, colours: { fur: '#dd8c3a', mane: '#a8442a', tuft: '#a8442a', muzzle: '#f2d49a', nose: '#6b3b2a' } },
  { id: 'lk-timon', name: 'Timon', body: 'meerkat', tags: 'timon meerkat hakuna matata pride lands lion king', look: {}, colours: { fur: '#d9b27c', belly: '#f2deb2', patch: '#7a5230' } },
  { id: 'lk-pumbaa', name: 'Pumbaa', body: 'warthog', tags: 'pumbaa warthog pig hakuna matata pride lands lion king', look: {}, colours: { fur: '#b8693e', mane: '#5a2e1c', snout: '#e0a08a', tusks: '#f6f0dc', hooves: '#4a3a30' } },
  { id: 'lk-rafiki', name: 'Rafiki', body: 'baboon', tags: 'rafiki baboon monkey mandrill wise pride lands lion king', look: {}, colours: { fur: '#9b9a96', belly: '#d8d4c8', beard: '#f4f2ea', muzzle: '#f0cfa8', stick: '#8a5a2b', gourds: '#e0b84a' } },
  { id: 'x-santa', name: 'Santa', body: 'adult', tags: 'santa claus father christmas julenisse jul christmas', look: { hair: 'bald', features: ['beard', 'moustache'], top: 'santa', bottom: 'trousers', outfit: 'santa' } },
  { id: 'x-elf', name: 'Elf', body: 'kid', tags: 'elf helper christmas jul', look: { hair: 'short', features: ['freckles'], top: 'elf', bottom: 'trousers', outfit: 'elf' } },
  { id: 'x-nisse', name: 'Nisse', body: 'kid', tags: 'nisse norway gnome christmas jul', look: { hair: 'bald', features: ['beard'], top: 'elf', bottom: 'trousers', outfit: 'elf' } },
];

export const OUTFITS = [
  { id: 'none', name: 'Own clothes' },
  { id: 'diary', name: 'Diary kid', tags: 'diary wimpy greg gregory notebook kid' },
  { id: 'ringmaster', name: 'Ringmaster', tags: 'circus showman greatest show ringmaster top hat' },
  { id: 'vest', name: 'Market vest and fez', tags: 'aladdin agrabah fez vest market' },
  { id: 'football', name: 'Football kit', tags: 'football soccer kit match' },
  { id: 'hockey', name: 'Hockey gear', tags: 'hockey ice ducks helmet' },
  { id: 'rockstar', name: 'Rock star', tags: 'rock star band guitar sunglasses' },
  { id: 'builder', name: 'Builder', tags: 'builder hard hat architect building' },
  { id: 'princess', name: 'Princess', tags: 'princess crown queen king gown' },
  { id: 'explorer', name: 'Explorer', tags: 'explorer safari lion king jungle' },
  { id: 'superhero', name: 'Superhero', tags: 'superhero hero cape mask', locked: true },
  { id: 'pirate', name: 'Pirate', tags: 'pirate ship treasure hat', locked: true },
  { id: 'santa', name: 'Santa suit', tags: 'santa claus father christmas julenisse jul christmas red suit' },
  { id: 'elf', name: 'Christmas elf', tags: 'elf nisse christmas jul helper' },
  { id: 'wizard', name: 'Wizard school robe', tags: 'wizard witch magic school robe scarf glasses harry potter hogwarts' },
  { id: 'wizard-hat', name: 'Wizard hat and robe', tags: 'wizard witch magic hat robe stars' },
];

/** Everyone the library can put on a page: the family first, then extras. */
export function allPeople() {
  const fam = CHARACTERS.map((c) => ({
    id: c.id, name: c.name, group: c.group,
    body: c.isPet ? 'dog' : c.isElder ? 'elder' : c.isAdult ? 'adult' : 'kid',
    look: LOOKS[c.id] || defaultLook(c), hint: c,
  }));
  return [...fam, ...EXTRAS.map((x) => ({ group: x.id.startsWith('hp-') ? 'Harry Potter' : x.id.startsWith('lk-') ? 'Lion King' : 'Extras', ...x }))];
}
function defaultLook(c) { return { hair: c.isElder ? 'greybun' : c.isAdult ? 'side' : 'short', features: [], top: 'tee', bottom: 'trousers' }; }
export const personById = (id) => allPeople().find((p) => p.id === id) || allPeople()[0];
/** Crayon hints from the other games' colours (shirt, trousers, hair). */
export function colourHints(id) {
  const x = EXTRAS.find((e) => e.id === id); if (x && x.colours) return x.colours;
  const c = CHARACTERS.find((x2) => x2.id === id); if (!c) return {};
  const hex = (n) => `#${n.toString(16).padStart(6, '0')}`;
  return c.isPet ? { fur: hex(c.body), ears: hex(c.accent) } : { top: hex(c.body), bottom: hex(c.accent), hair: hex(c.hair) };
}

// ── body sizes ─────────────────────────────────────────────────
const BODY = {
  kid: { H: 380, r: 47, sh: 36, hip: 21, up: 76, low: 74, aU: 58, aL: 54, hand: 11.5, legR: [14, 11.5, 10], armR: [12, 10, 8.5], foot: 15 },
  adult: { H: 470, r: 41, sh: 47, hip: 27, up: 108, low: 104, aU: 80, aL: 74, hand: 13, legR: [17.5, 14, 11.5], armR: [14.5, 12, 10], foot: 17 },
  elder: { H: 450, r: 41, sh: 45, hip: 28, up: 101, low: 98, aU: 76, aL: 71, hand: 13, legR: [17.5, 14, 11.5], armR: [14.5, 12, 10], foot: 17 },
  giant: { H: 640, r: 52, sh: 70, hip: 40, up: 148, low: 142, aU: 110, aL: 102, hand: 19, legR: [25, 20, 16], armR: [21, 17, 14], foot: 23 },
  baby: { H: 210, r: 40, sh: 25, hip: 18, up: 34, low: 30, aU: 30, aL: 28, hand: 10, legR: [12.5, 11, 10], armR: [10, 9, 8], foot: 11 },
};
// arm/leg angles: degrees from straight down, + towards image right. [upper, lower, length factor]
const POSE = {
  stand: { la: [-9, -4], ra: [9, 4], ll: [-3, -1, 1], rl: [3, 1, 1] },
  wave: { la: [-9, -4], ra: [118, 168], ll: [-3, -1, 1], rl: [3, 1, 1] },
  point: { la: [-9, -4], ra: [86, 90], ll: [-4, -1, 1], rl: [6, 2, 1] },
  run: { la: [-28, 62], ra: [34, 8], ll: [-26, 14, 0.82], rl: [16, 32, 1] },
  sit: { la: [-14, 18], ra: [14, -18], ll: [-26, -3, 0.42], rl: [26, 3, 0.42] },
  cheer: { la: [-146, -168], ra: [146, 168], ll: [-9, -3, 1], rl: [9, 3, 1] },
};
const rad = (d) => (d * Math.PI) / 180;
/** An ellipse turned by `deg` degrees. */
function rot_ell(cx, cy, rx, ry, deg) {
  const a = rad(deg); const dx = Math.cos(a) * rx; const dy = Math.sin(a) * rx;
  return `M${cx - dx} ${cy - dy}A${rx} ${ry} ${deg} 1 0 ${cx + dx} ${cy + dy}A${rx} ${ry} ${deg} 1 0 ${cx - dx} ${cy - dy}Z`;
}
const at = (p, len, deg) => [p[0] + Math.sin(rad(deg)) * len, p[1] + Math.cos(rad(deg)) * len];
const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

/** Box every person fits in, whatever the pose (so poses can be swapped in place). */
export function personBox(body) {
  if (body === 'dog') return { w: 230, h: 200 };
  if (ANIMALS[body]) return { w: Math.round(ANIMALS[body].box.w), h: Math.round(ANIMALS[body].box.h) };
  const B = BODY[body] || BODY.kid; return { w: Math.round(B.H * 0.86), h: Math.round(B.H * 1.13) };
}

/**
 * Build a person. o: { id, pose, face, outfit }
 * The picture's anchor is the middle of the feet, at the bottom of the box.
 */
export function personArt(o) {
  const P = typeof o.id === 'object' ? o.id : personById(o.id);
  if (P.body === 'dog') return dogArt(o);
  if (ANIMALS[P.body]) return ANIMALS[P.body].draw(o);
  const B = BODY[P.body] || BODY.kid;
  const look = { ...P.look, ...(o.outfit && o.outfit !== 'none' ? outfitLook(o.outfit, P.look) : {}) };
  if (P.look.outfit && (!o.outfit || o.outfit === 'none')) Object.assign(look, outfitLook(P.look.outfit, P.look));
  const box = personBox(P.body); const art = new Art(box.w, box.h);
  const cx = box.w / 2; const gy = box.h - 6; // feet line
  const pose = POSE[o.pose] || POSE.stand; const sit = o.pose === 'sit';
  const r = B.r;

  // legs: work out hip height so the feet touch the ground
  const legPts = (side, L) => {
    const hip = [cx + side * B.hip, 0];
    const knee = at(hip, B.up * L[2], L[0]); const ankle = at(knee, B.low, L[1]);
    return [hip, knee, ankle];
  };
  const lL = legPts(-1, pose.ll); const lR = legPts(1, pose.rl);
  const span = Math.max(lL[2][1], lR[2][1]);
  const hipY = gy - B.foot * 0.55 - span;
  [lL, lR].forEach((pts) => pts.forEach((p) => { p[1] += hipY; }));
  const torsoLen = P.body === 'kid' ? 98 : P.body === 'baby' ? 60 : P.body === 'giant' ? 200 : 138;
  const shY = hipY - torsoLen; const neckY = shY - (P.body === 'baby' ? 4 : 12);
  const headC = [cx, neckY - r * 0.9];
  const arm = (side, A) => { const s = [cx + side * (B.sh - B.armR[0] * 0.75), shY + B.armR[0] * 0.95]; const e = at(s, B.aU, A[0]); const w = at(e, B.aL, A[1]); return [s, e, w]; };
  const aL = arm(-1, pose.la); const aR = arm(1, pose.ra);

  // 1. hair behind the head, capes
  if (look.outfit === 'superhero') art.piece('cape', smooth([[cx - B.sh, shY], [cx - B.sh * 1.7, hipY + 40], [cx - B.sh * 1.2, gy - 30], [cx + B.sh * 1.2, gy - 30], [cx + B.sh * 1.7, hipY + 40], [cx + B.sh, shY]])).line(`M${cx} ${shY + 20}L${cx} ${gy - 40}`, 0.4);
  hairBack(art, look.hair, headC, r);

  // 2. legs and shoes (seated legs come later, in front)
  const drawLegs = () => legs(art, look, lL, lR, B, hipY, gy, P.body);
  if (!sit) drawLegs();

  // 3. neck and body
  // arms first, so the body covers the tops of the sleeves...
  [[aL, -1], [aR, 1]].forEach(([a, side]) => armArt(art, look, a, side, B, o.pose === 'point' && side === 1));
  art.piece('skin', rr(cx - r * 0.3, neckY - r * 0.4, r * 0.6, shY - neckY + r * 0.5, 6));
  torso(art, look, cx, shY, hipY, B, P.body);
  // 4. ...then a forearm that crosses the chest comes in front again
  [[aL, -1], [aR, 1]].forEach(([a, side]) => { if (Math.abs(a[2][0] - cx) < B.sh * 0.95 && a[2][1] > shY && a[2][1] < hipY + 20) armArt(art, look, a, side, B, false, true); });
  if (sit) drawLegs();

  // 5. head, face, hair, features
  if (look.features.includes('bigears')) for (const sd of [-1, 1]) art.piece('skin', `M${headC[0] + sd * r * 0.8} ${headC[1] - r * 0.25}Q${headC[0] + sd * r * 1.9} ${headC[1] - r * 0.75} ${headC[0] + sd * r * 2.1} ${headC[1] - r * 0.35}Q${headC[0] + sd * r * 1.8} ${headC[1] + r * 0.35} ${headC[0] + sd * r * 0.85} ${headC[1] + r * 0.4}Z`).line(`M${headC[0] + sd * r * 1.0} ${headC[1]}Q${headC[0] + sd * r * 1.6} ${headC[1] - r * 0.3} ${headC[0] + sd * r * 2.0} ${headC[1] - r * 0.3}`, 0.4);
  else {
    art.piece('skin', ell(headC[0] - r * 0.98, headC[1] + r * 0.08, r * 0.2, r * 0.25));
    art.piece('skin', ell(headC[0] + r * 0.98, headC[1] + r * 0.08, r * 0.2, r * 0.25));
  }
  const head = art.piece('skin', smooth([[headC[0], headC[1] - r], [headC[0] + r * 0.88, headC[1] - r * 0.55], [headC[0] + r * 0.95, headC[1] + r * 0.2], [headC[0] + r * 0.62, headC[1] + r * 0.82], [headC[0], headC[1] + r * 1.02], [headC[0] - r * 0.62, headC[1] + r * 0.82], [headC[0] - r * 0.95, headC[1] + r * 0.2], [headC[0] - r * 0.88, headC[1] - r * 0.55]]));
  faceArt(head, headC, r, o.face || 'happy', look);
  if (look.features.includes('beard')) beard(art, headC, r);
  if (look.features.includes('longbeard')) beard(art, headC, r, true);
  if (look.features.includes('moustache')) art.piece('hair', smooth([[headC[0] - r * 0.34, headC[1] + r * 0.52], [headC[0] - r * 0.1, headC[1] + r * 0.4], [headC[0], headC[1] + r * 0.45], [headC[0] + r * 0.1, headC[1] + r * 0.4], [headC[0] + r * 0.34, headC[1] + r * 0.52], [headC[0], headC[1] + r * 0.56]]));
  art.noTufts = look.features.includes('nohair');
  hairFront(art, look.hair, headC, r);
  features(art, look, headC, r);
  return art;
}

function outfitLook(id, base) {
  const L = { outfit: id };
  if (id === 'diary') Object.assign(L, { top: 'tee', bottom: 'trousers' });
  if (id === 'ringmaster') Object.assign(L, { top: 'tailcoat', bottom: 'trousers' });
  if (id === 'vest') Object.assign(L, { top: 'vest', bottom: 'baggy' });
  if (id === 'football') Object.assign(L, { top: 'jersey', bottom: 'shorts' });
  if (id === 'hockey') Object.assign(L, { top: 'jersey', bottom: 'trousers' });
  if (id === 'rockstar') Object.assign(L, { top: 'jacket', bottom: 'trousers' });
  if (id === 'builder') Object.assign(L, { top: 'hivis', bottom: 'trousers' });
  if (id === 'princess') Object.assign(L, { top: 'gown' });
  if (id === 'explorer') Object.assign(L, { top: 'shirt', bottom: 'shorts' });
  if (id === 'superhero') Object.assign(L, { top: 'tee', bottom: 'trousers' });
  if (id === 'pirate') Object.assign(L, { top: 'stripes', bottom: 'baggy' });
  if (id === 'apron') Object.assign(L, { top: 'apron' });
  if (id === 'santa') Object.assign(L, { top: 'santa', bottom: 'trousers' });
  if (id === 'elf') Object.assign(L, { top: 'elf', bottom: 'trousers' });
  if (id === 'police') Object.assign(L, { top: 'police' });
  if (id === 'wizard' || id === 'wizard-hat') Object.assign(L, { top: 'robe' });
  // hats replace caps and bows
  if (['ringmaster', 'vest', 'hockey', 'builder', 'princess', 'explorer', 'pirate', 'police', 'santa', 'elf', 'wizard-hat'].includes(id)) L.features = (base.features || []).filter((x) => !['cap', 'bow', 'headband'].includes(x));
  return L;
}

// ── body parts ─────────────────────────────────────────────────
function legs(art, look, lL, lR, B, hipY, gy, body) {
  const R = B.legR; const bottom = look.top === 'dress' || look.top === 'gown' || look.top === 'robe' ? 'none' : look.bottom;
  const skinLegs = bottom !== 'trousers' && bottom !== 'baggy';
  const socks = look.outfit === 'football';
  for (const pts of [lL, lR]) {
    if (skinLegs) art.piece('skin', limb(pts, R));
    if (socks) art.piece('socks', limb([lerp(pts[1], pts[2], 0.25), pts[2]], [R[1] + 1.5, R[2] + 1.5], { capStart: 'flat' }));
  }
  if (bottom === 'trousers' || bottom === 'baggy') {
    const w = bottom === 'baggy' ? 1.45 : 1;
    for (const pts of [lL, lR]) {
      const top = [pts[0][0] + (pts[0][0] < art.w / 2 ? 4 : -4), hipY - 10];
      const pp = art.piece('bottom', limb([top, pts[1], lerp(pts[1], pts[2], 0.95)], [R[0] * w + 3, R[1] * w + 2.5, R[2] * (bottom === 'baggy' ? 1.6 : 1) + 2.5], { capStart: 'flat', capEnd: 'flat' }));
      if (bottom === 'baggy') pp.line(`M${pts[2][0] - R[2] * 1.4} ${pts[2][1] - 12}Q${pts[2][0]} ${pts[2][1] - 4} ${pts[2][0] + R[2] * 1.4} ${pts[2][1] - 12}`, 0.4);
    }
  }
  if (bottom === 'shorts') {
    for (const pts of [lL, lR]) {
      const top = [pts[0][0] + (pts[0][0] < art.w / 2 ? 4 : -4), hipY - 10];
      art.piece('bottom', limb([top, lerp(pts[0], pts[1], 0.62)], [R[0] + 4, R[0] + 3.5], { capStart: 'flat', capEnd: 'flat' }));
    }
  }
  if (bottom === 'skirt') {
    const x0 = art.w / 2; const top = hipY - 18; const len = (lL[1][1] - hipY) * 0.95 + 14; const wT = B.hip + 12; const wB = B.hip + 30;
    art.piece('bottom', smooth([[x0 - wT, top], [x0 + wT, top], [x0 + wB, top + len], [x0, top + len + 6], [x0 - wB, top + len]], true, 0.25))
      .line(`M${x0 - wB * 0.45} ${top + len * 0.35}L${x0 - wB * 0.6} ${top + len}M${x0 + wB * 0.45} ${top + len * 0.35}L${x0 + wB * 0.6} ${top + len}`, 0.4);
  }
  for (const [pts, side] of [[lL, -1], [lR, 1]]) shoe(art, pts[2], side, B, ['football', 'rockstar', 'santa'].includes(look.outfit));
}
function shoe(art, p, side, B, boot) {
  const L = B.foot * 2; const H = B.foot * 1.05; const x = p[0] - L * 0.5 + side * L * 0.18; const y = p[1] - H * 0.25;
  const d = smooth([[x, y + H * 0.2], [x + L * (side > 0 ? 0.35 : 0.2), y - (boot ? H * 0.6 : 0)], [x + L * (side > 0 ? 0.8 : 0.65), y - (boot ? H * 0.6 : 0)], [x + L, y + H * 0.45], [x + L * 0.92, y + H], [x + L * 0.08, y + H]], true, 0.5);
  art.piece('shoes', d).line(`M${x + L * 0.1} ${y + H * 0.72}L${x + L * 0.9} ${y + H * 0.72}`, 0.45);
}
function torso(art, look, cx, shY, hipY, B, body) {
  const sh = B.sh; const hip = B.hip + 9; const top = look.top;
  const kid = body === 'kid' || body === 'baby';
  const bottomY = top === 'dress' || top === 'gown' || top === 'robe' ? hipY + (top === 'gown' || top === 'robe' ? (art.h - 10 - hipY) * 0.92 : (B.up * 0.85)) : hipY + 10;
  if (top === 'dress' || top === 'gown' || top === 'robe') {
    const flare = top === 'gown' ? sh * 1.6 : top === 'robe' ? sh * 1.3 : sh * 1.15;
    const d = smooth([[cx - sh * 0.45, shY - 6], [cx - sh, shY + 4], [cx - sh * 0.86, shY + 40], [cx - hip * 0.8, hipY - 22], [cx - flare, bottomY - 10], [cx - flare * 0.6, bottomY + 4], [cx, bottomY + 6], [cx + flare * 0.6, bottomY + 4], [cx + flare, bottomY - 10], [cx + hip * 0.8, hipY - 22], [cx + sh * 0.86, shY + 40], [cx + sh, shY + 4], [cx + sh * 0.45, shY - 6], [cx, shY + 8]], true, 0.55);
    const pc = art.piece('top', d);
    pc.line(`M${cx - hip * 0.85} ${hipY - 18}Q${cx} ${hipY - 8} ${cx + hip * 0.85} ${hipY - 18}`, 0.45);
    pc.line(`M${cx - flare * 0.35} ${hipY + 4}L${cx - flare * 0.55} ${bottomY - 4}M${cx + flare * 0.35} ${hipY + 4}L${cx + flare * 0.55} ${bottomY - 4}`, 0.35);
    if (top === 'gown') pc.line(`M${cx - sh * 0.5} ${shY + 6}Q${cx} ${shY + 30} ${cx + sh * 0.5} ${shY + 6}`, 0.45);
    if (top === 'robe') {
      pc.line(`M${cx} ${shY + 10}L${cx} ${bottomY + 4}`, 0.7);
      art.piece('scarf', `M${cx - sh * 0.62} ${shY - 2}Q${cx} ${shY + 22} ${cx + sh * 0.62} ${shY - 2}L${cx + sh * 0.6} ${shY + 14}Q${cx} ${shY + 40} ${cx - sh * 0.6} ${shY + 14}Z`);
      const sc = art.piece('scarf', rr(cx + sh * 0.12, shY + 18, sh * 0.32, (hipY - shY) * 0.8, 4)); for (let k = 1; k < 5; k++) sc.line(`M${cx + sh * 0.12} ${shY + 18 + k * (hipY - shY) * 0.16}h${sh * 0.32}`, 0.5);
    }
    return;
  }
  const tails = top === 'tailcoat';
  const bel = top === 'santa' ? 1 : 0; // Santa's round tummy
  const d = smooth([[cx - sh * 0.42, shY - 6], [cx - sh * 0.86, shY + 1], [cx - sh * 0.98, shY + 16], [cx - sh * 0.86 - bel * 22, shY + 46 + bel * 26], [cx - hip - bel * 44, hipY - 12 - bel * 26], [cx - hip - 2 - bel * 26, bottomY], [cx, bottomY + 3], [cx + hip + 2 + bel * 26, bottomY], [cx + hip + bel * 44, hipY - 12 - bel * 26], [cx + sh * 0.86 + bel * 22, shY + 46 + bel * 26], [cx + sh * 0.98, shY + 16], [cx + sh * 0.86, shY + 1], [cx + sh * 0.42, shY - 6], [cx, shY + 6]], true, 0.5);
  if (tails) art.piece('top', poly([[cx - hip - 4, hipY - 10], [cx - hip - 14, hipY + 70], [cx - 6, hipY + 40], [cx + 6, hipY + 40], [cx + hip + 14, hipY + 70], [cx + hip + 4, hipY - 10]]));
  if (top === 'apron') {
    art.piece('top', d);
    art.piece('vest', smooth([[cx - sh * 0.55, shY + 18], [cx + sh * 0.55, shY + 18], [cx + hip * 0.95, hipY + 40], [cx - hip * 0.95, hipY + 40]], true, 0.2)).line(`M${cx - hip * 0.5} ${hipY - 10}h${hip}v18h${-hip}Z`, 0.45);
    return;
  }
  const pc = art.piece('top', d);
  const neck = `M${cx - sh * 0.36} ${shY - 5}Q${cx} ${shY + (top === 'shirt' || top === 'police' ? 26 : 16)} ${cx + sh * 0.36} ${shY - 5}`;
  pc.line(neck, 0.5);
  if (top === 'hoodie') { pc.line(`M${cx - hip * 0.7} ${hipY - 34}h${hip * 1.4}v24h${-hip * 1.4}Z`, 0.45).line(`M${cx - 6} ${shY + 12}l-3 26M${cx + 6} ${shY + 12}l3 26`, 0.4); }
  if (top === 'shirt' || top === 'police') { pc.line(`M${cx} ${shY + 20}L${cx} ${bottomY}`, 0.4); for (let i = 0; i < 4; i++) pc.dot(ell(cx + 5, shY + 34 + i * ((bottomY - shY - 40) / 4), 1.8)); pc.line(`M${cx - sh * 0.36} ${shY - 5}l10 16l8 -8M${cx + sh * 0.36} ${shY - 5}l-10 16l-8 -8`, 0.45); }
  if (top === 'police') pc.line(`M${cx - sh * 0.75} ${shY + 34}h22v16h-22zM${cx - hip} ${hipY - 4}h${hip * 2}`, 0.5);
  if (top === 'jacket' || top === 'tailcoat') { pc.line(`M${cx - 3} ${shY + 8}L${cx - 3} ${bottomY}M${cx - sh * 0.36} ${shY - 5}L${cx - 16} ${shY + 44}L${cx - 3} ${shY + 56}M${cx + sh * 0.36} ${shY - 5}L${cx + 14} ${shY + 44}`, 0.45); pc.dot(ell(cx + 6, shY + 70, 2.2)).dot(ell(cx + 6, shY + 92, 2.2)); }
  if (top === 'santa') { art.piece('trim', rect(cx - 8, shY + 8, 16, bottomY - shY - 10)); art.piece('belt', rect(cx - hip - 44, hipY - 40, (hip + 44) * 2, 18)).line(rect(cx - 10, hipY - 38, 20, 20), 0.7); art.piece('trim', rr(cx - hip - 30, bottomY - 10, (hip + 30) * 2, 18, 8)); }
  if (top === 'elf') { const z = []; for (let i = 0; i <= 8; i++) z.push([cx - hip - 6 + i * ((hip + 6) * 2 / 8), bottomY + (i % 2 ? 14 : -2)]); art.piece('top', poly([[cx - hip - 6, hipY - 6], [cx + hip + 6, hipY - 6], ...z.reverse()])); art.piece('belt', rect(cx - hip - 3, hipY - 20, (hip + 3) * 2, 12)); art.piece('collar', poly([[cx - sh * 0.62, shY - 4], [cx - sh * 0.3, shY + 18], [cx, shY + 4], [cx + sh * 0.3, shY + 18], [cx + sh * 0.62, shY - 4], [cx, shY - 2]])); }
  if (top === 'jersey') pc.line(`M${cx - 12} ${shY + 40}h10v34h-10zM${cx + 4} ${shY + 40}h10v34h-10z`, 0.5);
  if (top === 'stripes' || look.outfit === 'diary') for (let i = 1; i < 4; i++) pc.line(`M${cx - sh * 0.95} ${shY + i * 24 + (look.outfit === 'diary' ? 12 : 0)}H${cx + sh * 0.95}`, 0.4);
  if (look.outfit === 'diary') pc.line(`M${cx - sh * 0.62} ${shY - 2}L${cx - sh * 0.7} ${hipY - 4}M${cx + sh * 0.62} ${shY - 2}L${cx + sh * 0.7} ${hipY - 4}`, 0.5);
  if (top === 'vest') { art.piece('vest', smooth([[cx - sh * 0.95, shY + 4], [cx - 12, shY + 8], [cx - 18, hipY + 4], [cx - hip - 2, hipY + 8], [cx - sh, shY + 40]], true, 0.3)); art.piece('vest', smooth([[cx + sh * 0.95, shY + 4], [cx + 12, shY + 8], [cx + 18, hipY + 4], [cx + hip + 2, hipY + 8], [cx + sh, shY + 40]], true, 0.3)); }
  if (top === 'hivis') { const v = art.piece('vest', smooth([[cx - sh * 0.8, shY + 2], [cx - 10, shY + 30], [cx + 10, shY + 30], [cx + sh * 0.8, shY + 2], [cx + hip + 2, bottomY], [cx - hip - 2, bottomY]], true, 0.2)); v.line(`M${cx - hip - 1} ${hipY - 30}H${cx + hip + 1}M${cx - hip - 1} ${hipY - 16}H${cx + hip + 1}`, 0.6); }
  if (look.outfit === 'superhero') art.piece('mask', `M${cx - 14} ${shY + 40}l14 -12l14 12l-14 18z`);
  if (kid) pc.line(`M${cx - hip} ${bottomY - 4}Q${cx} ${bottomY + 4} ${cx + hip} ${bottomY - 4}`, 0.3);
}
function armArt(art, look, a, side, B, pointing, front = false) {
  const R = B.armR; const top = look.top;
  if (front) a = [lerp(a[0], a[1], 0.7), a[1], a[2]];
  art.piece('skin', limb(a, R));
  const long = ['hoodie', 'shirt', 'jacket', 'tailcoat', 'police', 'gown', 'santa', 'elf', 'robe'].includes(top) || look.outfit === 'hockey';
  const none = top === 'vest' || top === 'dress' || top === 'apron' && false;
  const sleeveGroup = top === 'hivis' || top === 'apron' ? 'top' : top === 'gown' ? 'top' : 'top';
  if (!none) {
    if (long) art.piece(sleeveGroup, limb([a[0], a[1], lerp(a[1], a[2], 0.85)], [R[0] + 3.5, R[1] + 3, R[2] + 3], { capEnd: 'flat' }));
    else if (!front) art.piece(sleeveGroup, limb([a[0], lerp(a[0], a[1], 0.5)], [R[0] + 4, R[0] + 3.5], { capEnd: 'flat' }));
  }
  // hand: a mitten pointing along the forearm, a finger for pointing
  const dir = [a[2][0] - a[1][0], a[2][1] - a[1][1]]; const l = Math.hypot(dir[0], dir[1]) || 1; const u = [dir[0] / l, dir[1] / l];
  const hc = [a[2][0] + u[0] * B.hand * 0.55, a[2][1] + u[1] * B.hand * 0.55];
  if (pointing) art.piece('skin', limb([hc, [hc[0] + u[0] * B.hand * 1.9, hc[1] + u[1] * B.hand * 1.9]], [B.hand * 0.32, B.hand * 0.3]));
  const ang = Math.atan2(u[1], u[0]) * 180 / Math.PI;
  const tx = hc[0] - u[1] * side * B.hand * 0.75 - u[0] * B.hand * 0.15; const ty = hc[1] + u[0] * side * B.hand * 0.75 - u[1] * B.hand * 0.15;
  art.piece('skin', rot_ell(tx, ty, B.hand * 0.42, B.hand * 0.3, ang + 30 * side));
  const hand = art.piece('skin', rot_ell(hc[0], hc[1], B.hand * 1.15, B.hand * 0.86, ang));
  if (!pointing) hand.line(`M${hc[0] + u[0] * B.hand * 0.55 - u[1] * B.hand * 0.5} ${hc[1] + u[1] * B.hand * 0.55 + u[0] * B.hand * 0.5}l${u[1] * B.hand} ${-u[0] * B.hand}`, 0.3);
}
function faceArt(head, c, r, face, look) {
  const [x, y] = c; const ex = r * 0.36; const ey = y + r * 0.1; const L = (d, w = 0.55) => head.line(d, w); const D = (d) => head.dot(d);
  const eye = (big) => { for (const s of [-1, 1]) { if (big) { L(ell(x + s * ex, ey, r * 0.15, r * 0.17), 0.45); D(ell(x + s * ex, ey + r * 0.02, r * 0.06)); } else D(ell(x + s * ex, ey, r * 0.075, r * 0.1)); } };
  const brow = (inner, outer) => { for (const s of [-1, 1]) L(`M${x + s * (ex - r * 0.15)} ${y - r * 0.2 + inner}Q${x + s * ex} ${y - r * 0.27 + (inner + outer) / 2 - r * 0.03} ${x + s * (ex + r * 0.17)} ${y - r * 0.2 + outer}`, 0.5); };
  if (look.features.includes('nonose')) for (const sd of [-1, 1]) L(`M${x + sd * r * 0.05} ${y + r * 0.3}l${sd * r * 0.03} ${r * 0.1}`, 0.5); // snake nose
  else L(`M${x + r * 0.02} ${y + r * 0.26}q${r * 0.07} ${r * 0.12} ${-r * 0.05} ${r * 0.16}`, 0.45); // nose
  const my = y + r * 0.58;
  if (face === 'happy') { eye(); brow(0, 0); L(`M${x - r * 0.26} ${my - r * 0.04}Q${x} ${my + r * 0.2} ${x + r * 0.26} ${my - r * 0.04}`); }
  else if (face === 'laugh') {
    for (const s of [-1, 1]) L(`M${x + s * ex - r * 0.12} ${ey + r * 0.03}Q${x + s * ex} ${ey - r * 0.12} ${x + s * ex + r * 0.12} ${ey + r * 0.03}`, 0.55);
    brow(-r * 0.04, -r * 0.04); L(`M${x - r * 0.3} ${my - r * 0.08}Q${x} ${my - r * 0.02} ${x + r * 0.3} ${my - r * 0.08}Q${x + r * 0.2} ${my + r * 0.3} ${x} ${my + r * 0.3}Q${x - r * 0.2} ${my + r * 0.3} ${x - r * 0.3} ${my - r * 0.08}Z`, 0.5);
    L(`M${x - r * 0.14} ${my + r * 0.18}Q${x} ${my + r * 0.1} ${x + r * 0.14} ${my + r * 0.18}`, 0.35);
  } else if (face === 'sad') { eye(); brow(-r * 0.08, r * 0.06); L(`M${x - r * 0.22} ${my + r * 0.1}Q${x} ${my - r * 0.08} ${x + r * 0.22} ${my + r * 0.1}`); }
  else if (face === 'surprised') { eye(true); brow(-r * 0.14, -r * 0.14); L(ell(x, my + r * 0.04, r * 0.1, r * 0.14), 0.55); }
  else if (face === 'angry') { eye(); brow(r * 0.1, -r * 0.08); L(`M${x - r * 0.2} ${my + r * 0.06}Q${x} ${my - r * 0.04} ${x + r * 0.2} ${my + r * 0.06}`); }
  else if (face === 'scared') { eye(true); brow(-r * 0.14, -r * 0.02); L(`M${x - r * 0.24} ${my + r * 0.05}q${r * 0.06} ${-r * 0.08} ${r * 0.12} 0t${r * 0.12} 0t${r * 0.12} 0`, 0.5); }
  if (look.features.includes('freckles')) for (const s of [-1, 1]) for (let i = 0; i < 3; i++) D(ell(x + s * (r * 0.42 + i * r * 0.09), y + r * 0.36 + (i % 2) * r * 0.06, r * 0.025));
}
function beard(art, c, r, long = false) {
  const [x, y] = c;
  const outer = long ? smooth([[x - r * 0.92, y + r * 0.05], [x - r * 0.9, y + r * 0.9], [x - r * 0.55, y + r * 2.1], [x, y + r * 2.9], [x + r * 0.55, y + r * 2.1], [x + r * 0.9, y + r * 0.9], [x + r * 0.92, y + r * 0.05], [x + r * 0.62, y + r * 0.42], [x, y + r * 0.38], [x - r * 0.62, y + r * 0.42]], true, 0.5) : smooth([[x - r * 0.9, y + r * 0.05], [x - r * 0.82, y + r * 0.6], [x - r * 0.4, y + r * 1.05], [x, y + r * 1.2], [x + r * 0.4, y + r * 1.05], [x + r * 0.82, y + r * 0.6], [x + r * 0.9, y + r * 0.05], [x + r * 0.62, y + r * 0.42], [x, y + r * 0.38], [x - r * 0.62, y + r * 0.42]], true, 0.5);
  // a hole for the mouth (drawn the other way round so it stays open)
  const hole = `M${x - r * 0.3} ${y + r * 0.58}A${r * 0.3} ${r * 0.15} 0 1 1 ${x + r * 0.3} ${y + r * 0.58}A${r * 0.3} ${r * 0.15} 0 1 1 ${x - r * 0.3} ${y + r * 0.58}Z`;
  art.piece('hair', outer + hole);
}

// ── hair ───────────────────────────────────────────────────────
function hairBack(art, style, c, r) {
  const [x, y] = c; const R = r * 1.08;
  if (style === 'long' || style === 'longwavy') {
    const wav = style === 'longwavy';
    const pts = [[x - R * 0.95, y - r * 0.4], [x - R * 1.08, y + r * 0.6], [x - R * 1.12, y + r * 1.55], [x - R * 0.6, y + r * (wav ? 1.7 : 1.62)], [x, y + r * 1.5], [x + R * 0.6, y + r * (wav ? 1.7 : 1.62)], [x + R * 1.12, y + r * 1.55], [x + R * 1.08, y + r * 0.6], [x + R * 0.95, y - r * 0.4], [x, y - R]];
    if (wav) { pts.splice(2, 0, [x - R * 1.2, y + r * 1.05]); pts.splice(8, 0, [x + R * 1.2, y + r * 1.05]); }
    art.piece('hair', smooth(pts, true, 0.6));
  } else if (style === 'bob') art.piece('hair', smooth([[x - R * 1.0, y - r * 0.3], [x - R * 1.06, y + r * 0.7], [x - R * 0.7, y + r * 0.9], [x + R * 0.7, y + r * 0.9], [x + R * 1.06, y + r * 0.7], [x + R * 1.0, y - r * 0.3], [x, y - R]], true, 0.6));
  else if (style === 'ponytail') art.piece('hair', smooth([[x + r * 0.55, y - r * 0.75], [x + r * 1.45, y - r * 0.3], [x + r * 1.55, y + r * 0.6], [x + r * 1.25, y + r * 1.45], [x + r * 1.05, y + r * 0.7], [x + r * 0.9, y - r * 0.1]], true, 0.6)).line(ell(x + r * 1.12, y - r * 0.36, r * 0.14, r * 0.1), 0.45);
  else if (style === 'pigtails') for (const s of [-1, 1]) art.piece('hair', smooth([[x + s * r * 0.85, y - r * 0.35], [x + s * r * 1.5, y - r * 0.15], [x + s * r * 1.62, y + r * 0.6], [x + s * r * 1.35, y + r * 1.2], [x + s * r * 1.1, y + r * 0.5], [x + s * r * 0.95, y + r * 0.05]], true, 0.6)).line(ell(x + s * r * 1.05, y - r * 0.18, r * 0.1, r * 0.14), 0.45);
  else if (style === 'bun' || style === 'greybun') art.piece('hair', ell(x + (style === 'greybun' ? r * 0.35 : 0), y - r * (style === 'greybun' ? 1.0 : 1.12), r * (style === 'greybun' ? 0.32 : 0.38))).line(`M${x - r * 0.15} ${y - r * 1.12}q${r * 0.15} ${-r * 0.15} ${r * 0.3} 0`, 0.4);
  else if (style === 'curly') art.piece('hair', blob(x, y - r * 0.15, r * 1.42, r * 1.32, 11, 0.12, 4));
  else if (style === 'braid') art.piece('hair', smooth([[x - R * 0.95, y - r * 0.3], [x - R * 1.0, y + r * 0.55], [x + R * 1.0, y + r * 0.55], [x + R * 0.95, y - r * 0.3], [x, y - R]], true, 0.6));
}
function hairFront(art, style, c, r) {
  const [x, y] = c; const R = r * 1.08; const H = (pts, k = 0.55) => art.piece('hair', smooth(pts, true, k));
  // a cap over the top of the head with an edge along the forehead (`edge` from right to left)
  const cap = (edge, side = 0.05) => [[x - R * 0.98, y + r * side], [x - R * 0.92, y - r * 0.62], [x - R * 0.5, y - R * 0.98], [x, y - R * 1.06], [x + R * 0.5, y - R * 0.98], [x + R * 0.92, y - r * 0.62], [x + R * 0.98, y + r * side], ...edge];
  switch (style) {
    case 'long': case 'longwavy':
      H([[x - R * 0.98, y + r * 0.9], ...cap([[x + R * 0.98, y + r * 0.9], [x + r * 0.8, y + r * 0.85], [x + r * 0.78, y - r * 0.2], [x + r * 0.45, y - r * 0.45], [x, y - r * 0.32], [x - r * 0.45, y - r * 0.45], [x - r * 0.78, y - r * 0.2], [x - r * 0.8, y + r * 0.85]], 0.3)].slice(1)).line(`M${x - r * 0.1} ${y - R}q${-r * 0.1} ${r * 0.3} ${-r * 0.05} ${r * 0.6}`, 0.35);
      break;
    case 'bob': H(cap([[x + r * 0.95, y + r * 0.62], [x + r * 0.82, y - r * 0.32], [x - r * 0.82, y - r * 0.32], [x - r * 0.95, y + r * 0.62]], 0.65), 0.35); break;
    case 'ponytail': case 'bun': case 'greybun': H(cap([[x + r * 0.86, y - r * 0.1], [x + r * 0.5, y - r * 0.55], [x, y - r * 0.62], [x - r * 0.5, y - r * 0.55], [x - r * 0.86, y - r * 0.1]], -0.05)).line(`M${x - r * 0.4} ${y - r * 0.7}Q${x} ${y - r * 0.85} ${x + r * 0.45} ${y - r * 0.62}`, 0.35); break;
    case 'pigtails': H(cap([[x + r * 0.88, y - r * 0.15], [x + r * 0.45, y - r * 0.52], [x, y - r * 0.45], [x - r * 0.45, y - r * 0.52], [x - r * 0.88, y - r * 0.15]], -0.05)).line(`M${x} ${y - R * 1.05}L${x} ${y - r * 0.48}`, 0.45); break;
    case 'braid':
      H(cap([[x + r * 0.88, y - r * 0.1], [x + r * 0.3, y - r * 0.58], [x - r * 0.2, y - r * 0.4], [x - r * 0.88, y - r * 0.1]], -0.05));
      for (let i = 0; i < 6; i++) art.piece('hair', ell(x + r * 0.95 + i * r * 0.02, y + r * 0.55 + i * r * 0.28, r * 0.2, r * 0.17)).piece;
      break;
    case 'curly': art.piece('hair', blob(x, y - r * 0.62, r * 1.18, r * 0.62, 10, 0.2, 9)); break;
    case 'curlyshort': art.piece('hair', blob(x, y - r * 0.55, r * 1.06, r * 0.6, 11, 0.18, 5)); break;
    case 'short': H(cap([[x + r * 0.9, y - r * 0.15], [x + r * 0.55, y - r * 0.5], [x + r * 0.25, y - r * 0.38], [x - r * 0.1, y - r * 0.5], [x - r * 0.45, y - r * 0.36], [x - r * 0.9, y - r * 0.15]], -0.1)); break;
    case 'spiky': {
      const top = []; const n = 7;
      for (let i = 0; i <= n; i++) { const a = Math.PI + (i / n) * Math.PI; const rr2 = i % 2 ? R * 1.28 : R * 1.02; top.push([x + Math.cos(a) * rr2, y - r * 0.1 + Math.sin(a) * rr2]); }
      art.piece('hair', poly([...top, [x + r * 0.9, y - r * 0.15], [x + r * 0.4, y - r * 0.5], [x, y - r * 0.38], [x - r * 0.4, y - r * 0.5], [x - r * 0.9, y - r * 0.15]]));
      break;
    }
    case 'side': H(cap([[x + r * 0.9, y - r * 0.05], [x + r * 0.7, y - r * 0.42], [x + r * 0.1, y - r * 0.5], [x - r * 0.3, y - r * 0.72], [x - r * 0.9, y - r * 0.15]], -0.05)).line(`M${x - r * 0.3} ${y - r * 0.72}Q${x - r * 0.25} ${y - R * 0.95} ${x - r * 0.35} ${y - R * 1.05}`, 0.4); break;
    case 'buzz': H(cap([[x + r * 0.9, y - r * 0.3], [x, y - r * 0.6], [x - r * 0.9, y - r * 0.3]], -0.25)); break;
    case 'bald': if (art.noTufts) break; for (const s of [-1, 1]) H([[x + s * r * 0.98, y - r * 0.4], [x + s * r * 1.08, y - r * 0.1], [x + s * r * 1.02, y + r * 0.22], [x + s * r * 0.88, y + r * 0.1], [x + s * r * 0.86, y - r * 0.3]]); break;
    default: break;
  }
}
function features(art, look, c, r) {
  const [x, y] = c; const R = r * 1.08; const f = look.features || []; const o = look.outfit;
  if (f.includes('bigeyes')) for (const s of [-1, 1]) art.piece('eyes', ell(x + s * r * 0.38, y + r * 0.05, r * 0.3, r * 0.32)).dot(ell(x + s * r * 0.36, y + r * 0.1, r * 0.11)).line(`M${x + s * r * 0.1} ${y - r * 0.3}Q${x + s * r * 0.4} ${y - r * 0.4} ${x + s * r * 0.66} ${y - r * 0.26}`, 0.4);
  if (f.includes('scar')) art.line(`M${x - r * 0.02} ${y - r * 0.42}L${x - r * 0.14} ${y - r * 0.3}L${x - r * 0.03} ${y - r * 0.29}L${x - r * 0.15} ${y - r * 0.16}`, 0.8);
  if (f.includes('glasses')) { art.line(ell(x - r * 0.36, y + r * 0.1, r * 0.22, r * 0.2), 0.55).line(ell(x + r * 0.36, y + r * 0.1, r * 0.22, r * 0.2), 0.55).line(`M${x - r * 0.14} ${y + r * 0.06}q${r * 0.14} ${-r * 0.08} ${r * 0.28} 0M${x - r * 0.58} ${y + r * 0.06}L${x - r * 0.92} ${y - r * 0.02}M${x + r * 0.58} ${y + r * 0.06}L${x + r * 0.92} ${y - r * 0.02}`, 0.5); }
  if (o === 'rockstar') { for (const s of [-1, 1]) art.dot(rr(x + s * r * 0.36 - r * 0.2, y - r * 0.02, r * 0.4, r * 0.24, r * 0.1)); art.line(`M${x - r * 0.16} ${y + r * 0.05}h${r * 0.32}`, 0.5); }
  if (o === 'pirate') art.dot(ell(x + r * 0.36, y + r * 0.1, r * 0.17)).line(`M${x - r * 0.9} ${y - r * 0.35}L${x + r * 0.95} ${y + r * 0.2}`, 0.5);
  if (o === 'superhero') art.piece('mask', `M${x - r * 0.75} ${y - r * 0.05}Q${x} ${y - r * 0.2} ${x + r * 0.75} ${y - r * 0.05}L${x + r * 0.7} ${y + r * 0.28}Q${x} ${y + r * 0.15} ${x - r * 0.7} ${y + r * 0.28}Z${ell(x - r * 0.36, y + r * 0.1, r * 0.12).replace(/1 0/g, '1 1')}${ell(x + r * 0.36, y + r * 0.1, r * 0.12).replace(/1 0/g, '1 1')}`);
  if (f.includes('headband')) art.piece('hat', `M${x - R * 0.97} ${y - r * 0.3}Q${x} ${y - R * 1.25} ${x + R * 0.97} ${y - r * 0.3}L${x + R * 0.9} ${y - r * 0.12}Q${x} ${y - R * 1.02} ${x - R * 0.9} ${y - r * 0.12}Z`);
  if (f.includes('bow')) { const bx = x + r * 0.62; const by = y - r * 0.92; art.piece('bow', `M${bx} ${by}L${bx - r * 0.45} ${by - r * 0.28}L${bx - r * 0.42} ${by + r * 0.3}Z`); art.piece('bow', `M${bx} ${by}L${bx + r * 0.45} ${by - r * 0.3}L${bx + r * 0.42} ${by + r * 0.28}Z`); art.piece('bow', ell(bx, by, r * 0.12)); }
  if (f.includes('cap')) { art.piece('hat', `M${x - R * 1.0} ${y - r * 0.28}Q${x - R} ${y - R * 1.15} ${x} ${y - R * 1.15}Q${x + R} ${y - R * 1.15} ${x + R * 1.0} ${y - r * 0.28}Z`).line(`M${x} ${y - R * 1.15}L${x} ${y - r * 0.3}`, 0.4); art.piece('hat', `M${x - R * 0.2} ${y - r * 0.38}Q${x + R * 0.8} ${y - r * 0.5} ${x + R * 1.55} ${y - r * 0.25}Q${x + R * 0.9} ${y - r * 0.12} ${x - R * 0.2} ${y - r * 0.2}Z`); }
  if (o === 'ringmaster') { art.piece('hat', rr(x - R * 0.62, y - R * 2.0, R * 1.24, R * 1.25, 5)).line(`M${x - R * 0.62} ${y - R * 0.98}h${R * 1.24}`, 0.9); art.piece('hat', ell(x, y - r * 0.72, R * 1.05, R * 0.18)); }
  if (o === 'vest') art.piece('hat', poly([[x - R * 0.55, y - r * 0.68], [x - R * 0.42, y - R * 1.45], [x + R * 0.42, y - R * 1.45], [x + R * 0.55, y - r * 0.68]])).line(`M${x} ${y - R * 1.45}Q${x + R * 0.6} ${y - R * 1.3} ${x + R * 0.55} ${y - R * 0.8}`, 0.5);
  if (o === 'hockey') art.piece('hat', `M${x - R * 1.05} ${y - r * 0.05}Q${x - R * 1.05} ${y - R * 1.18} ${x} ${y - R * 1.18}Q${x + R * 1.05} ${y - R * 1.18} ${x + R * 1.05} ${y - r * 0.05}L${x + R * 0.8} ${y - r * 0.25}Q${x} ${y - r * 0.55} ${x - R * 0.8} ${y - r * 0.25}Z`).line(`M${x - R * 0.7} ${y - r * 0.85}Q${x} ${y - R * 1.0} ${x + R * 0.7} ${y - r * 0.85}`, 0.4);
  if (o === 'builder') { art.piece('hat', `M${x - R * 0.95} ${y - r * 0.4}Q${x - R * 0.95} ${y - R * 1.3} ${x} ${y - R * 1.3}Q${x + R * 0.95} ${y - R * 1.3} ${x + R * 0.95} ${y - r * 0.4}Z`).line(`M${x} ${y - R * 1.3}V${y - r * 0.45}`, 0.5); art.piece('hat', rr(x - R * 1.2, y - r * 0.5, R * 2.4, r * 0.2, 4)); }
  if (o === 'princess') art.piece('hat', poly([[x - R * 0.6, y - R * 0.95], [x - R * 0.68, y - R * 1.5], [x - R * 0.32, y - R * 1.2], [x, y - R * 1.6], [x + R * 0.32, y - R * 1.2], [x + R * 0.68, y - R * 1.5], [x + R * 0.6, y - R * 0.95]])).dot(ell(x, y - R * 1.15, r * 0.06));
  if (o === 'santa') { art.piece('hat', `M${x - R * 0.95} ${y - r * 0.45}Q${x - R * 0.45} ${y - R * 2.0} ${x + R * 1.05} ${y - R * 1.3}Q${x + R * 0.45} ${y - R * 1.05} ${x + R * 0.95} ${y - r * 0.45}Z`); art.piece('trim', ell(x + R * 1.12, y - R * 1.24, r * 0.22)); art.piece('trim', rr(x - R * 1.05, y - r * 0.66, R * 2.1, r * 0.34, r * 0.16)); }
  if (o === 'elf') { art.piece('hat', `M${x - R * 0.92} ${y - r * 0.5}L${x + R * 0.25} ${y - R * 2.25}L${x + R * 0.92} ${y - r * 0.5}Z`); art.piece('bell', ell(x + R * 0.25, y - R * 2.28, r * 0.15)); art.piece('hat', rr(x - R * 1.0, y - r * 0.64, R * 2.0, r * 0.28, r * 0.12)); }
  if (o === 'wizard-hat') { art.piece('hat', ell(x, y - r * 0.62, R * 1.45, r * 0.22)); art.piece('hat', `M${x - R * 0.8} ${y - r * 0.7}Q${x - R * 0.3} ${y - R * 1.6} ${x + R * 0.2} ${y - R * 2.5}Q${x + R * 0.9} ${y - R * 2.6} ${x + R * 1.1} ${y - R * 2.2}Q${x + R * 0.5} ${y - R * 2.0} ${x + R * 0.5} ${y - R * 1.5}Q${x + R * 0.6} ${y - R * 1.0} ${x + R * 0.8} ${y - r * 0.7}Z`); art.piece('stars', poly([[x - R * 0.12, y - R * 1.5], [x - R * 0.02, y - R * 1.3], [x + R * 0.2, y - R * 1.3], [x + R * 0.02, y - R * 1.16], [x + R * 0.1, y - R * 0.95], [x - R * 0.12, y - R * 1.08], [x - R * 0.34, y - R * 0.95], [x - R * 0.26, y - R * 1.16], [x - R * 0.44, y - R * 1.3], [x - R * 0.22, y - R * 1.3]])); }
  if (o === 'explorer') { art.piece('hat', `M${x - R * 0.75} ${y - r * 0.5}Q${x - R * 0.7} ${y - R * 1.4} ${x} ${y - R * 1.4}Q${x + R * 0.7} ${y - R * 1.4} ${x + R * 0.75} ${y - r * 0.5}Z`); art.piece('hat', ell(x, y - r * 0.52, R * 1.45, R * 0.2)); }
  if (o === 'pirate') art.piece('hat', `M${x - R * 1.4} ${y - r * 0.55}Q${x} ${y - R * 2.0} ${x + R * 1.4} ${y - r * 0.55}Q${x} ${y - r * 0.95} ${x - R * 1.4} ${y - r * 0.55}Z`).line(`M${x - r * 0.2} ${y - R * 1.2}l${r * 0.2} ${r * 0.18}l${r * 0.2} ${-r * 0.18}`, 0.5);
  if (o === 'police') { art.piece('hat', `M${x - R * 0.95} ${y - r * 0.45}L${x - R * 1.05} ${y - R * 1.25}L${x + R * 1.05} ${y - R * 1.25}L${x + R * 0.95} ${y - r * 0.45}Z`).dot(ell(x, y - R * 0.95, r * 0.1)); art.piece('hat', `M${x - R * 0.95} ${y - r * 0.45}Q${x} ${y - r * 0.25} ${x + R * 0.95} ${y - r * 0.45}L${x + R * 0.9} ${y - r * 0.6}H${x - R * 0.9}Z`); }
}

// ── Benji (and any dog) ───────────────────────────────────────
function dogArt(o) {
  const art = new Art(230, 200); const gy = 194; const pose = o.pose || 'stand'; const face = o.face || 'happy';
  const sit = pose === 'sit'; const jump = pose === 'cheer'; const run = pose === 'run';
  const lift = jump ? 34 : 0;
  // body
  const bx = 112; const by = (sit ? 118 : 112) - lift;
  // tail
  const tail = sit ? [[70, by + 30], [38, by + 18], [30, by - 6]] : [[64, by - 4], [36, by - 30], [32, by - 52]];
  art.piece('fur', limb(tail, [8, 6, 4]));
  // back legs
  const leg = (x, y, a1, a2, L1 = 34, L2 = 30) => { const k = at([x, y], L1, a1); const f = at(k, L2, a2); art.piece('fur', limb([[x, y], k, f], [11, 8.5, 7.5])); art.piece('fur', ell(f[0] + 4, f[1] + 1, 9, 6)); };
  if (sit) { art.piece('fur', ell(86, by + 34, 34, 30)); art.piece('fur', ell(98, gy - 7, 18, 8)); }
  else if (run) { leg(82, by + 8, -60, -20); leg(92, by + 10, -20, 30); }
  else { leg(80, by + 8, -6, 4); leg(94, by + 10, 4, -2); }
  // body
  const bodyD = sit ? smooth([[70, by + 40], [76, by - 18], [104, by - 46], [136, by - 40], [142, by - 6], [130, by + 44], [96, by + 54]], true, 0.6) : smooth([[60, by - 2], [80, by - 26], [130, by - 28], [158, by - 14], [160, by + 14], [132, by + 30], [84, by + 30], [62, by + 18]], true, 0.6);
  art.piece('fur', bodyD).line(sit ? `M110 ${by + 6}q8 12 -4 24` : `M96 ${by + 6}q14 8 30 0`, 0.35);
  // front legs
  if (sit) { leg(126, by + 10, 4, 2, 30, 34); leg(140, by + 8, pose === 'wave' ? 120 : 6, pose === 'wave' ? 150 : 2, 30, 30); }
  else if (run) { leg(140, by + 10, 60, 30); leg(150, by + 8, 30, 70); }
  else if (jump) { leg(140, by + 10, 120, 160, 28, 26); leg(150, by + 8, 135, 170, 28, 26); }
  else { leg(138, by + 12, -2, 2); leg(150, by + 10, 6, -2); }
  // collar, head, ears
  const hx = sit ? 136 : 162; const hy = sit ? by - 58 : by - 42;
  art.piece('collar', `M${hx - 26} ${hy + 26}Q${hx - 6} ${hy + 40} ${hx + 18} ${hy + 30}L${hx + 20} ${hy + 40}Q${hx - 6} ${hy + 52} ${hx - 28} ${hy + 36}Z`).dot(ell(hx - 2, hy + 48, 4));
  art.piece('ears', smooth([[hx - 22, hy - 20], [hx - 34, hy - 2], [hx - 34, hy + 24], [hx - 24, hy + 28], [hx - 14, hy - 8]], true, 0.6));
  const head = art.piece('fur', smooth([[hx - 24, hy - 18], [hx - 4, hy - 30], [hx + 22, hy - 22], [hx + 30, hy - 4], [hx + 50, hy + 2], [hx + 52, hy + 16], [hx + 36, hy + 26], [hx + 6, hy + 30], [hx - 20, hy + 18]], true, 0.55));
  head.dot(ell(hx + 50, hy + 6, 6, 5));
  const eyeX = hx + 14; const eyeY = hy - 6;
  if (face === 'laugh') head.line(`M${eyeX - 6} ${eyeY + 2}q6 -8 12 0`, 0.6); else if (face === 'surprised' || face === 'scared') { head.line(ell(eyeX, eyeY, 6, 7), 0.5); head.dot(ell(eyeX + 1, eyeY + 1, 2.6)); } else head.dot(ell(eyeX, eyeY, 3.6, 4.4));
  if (face === 'sad' || face === 'scared') head.line(`M${eyeX - 8} ${eyeY - 12}l14 4`, 0.5); else if (face === 'angry') head.line(`M${eyeX - 8} ${eyeY - 8}l14 -4`, 0.5);
  if (face === 'happy' || face === 'laugh') { head.line(`M${hx + 46} ${hy + 14}q-8 14 -24 8`, 0.5); art.piece('tongue', smooth([[hx + 30], [hx + 40, hy + 22], [hx + 38, hy + 36], [hx + 30, hy + 38], [hx + 28, hy + 24]].map((p, i) => (i === 0 ? [hx + 28, hy + 21] : p)), true, 0.6)); }
  else if (face === 'surprised') head.line(ell(hx + 34, hy + 20, 4, 5), 0.5);
  else head.line(`M${hx + 46} ${hy + 18}q-8 -4 -20 2`, 0.5);
  art.piece('ears', smooth([[hx - 6, hy - 28], [hx + 6, hy - 40], [hx + 14, hy - 26], [hx + 4, hy - 16]], true, 0.6));
  return art;
}
