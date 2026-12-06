// Everything that is a list: the cast, places, plots, prices, shopping
// lists, building jobs, wishes, stickers and ranks.
import { CHARACTERS as ARCHERY_CHARACTERS } from '../../src/config.js';
import { hash } from './art/util.js';
import {
  geo, rooms, bayUnits, wallUnits, frameUnits, joistUnits, beamUnits, coverUnits, openingUnits, serviceRoutes, PAINTS,
} from './art/house.js';

// Shared cast: friends added to Archery Maya show up here automatically.
export const CHARACTERS = ARCHERY_CHARACTERS;
export const charById = (id) => CHARACTERS.find((c) => c.id === id) || CHARACTERS[0];

export const kr = (n) => `${Math.round(n)} kr`;

// ── places ────────────────────────────────────────────────────
export const PLACES = [
  {
    id: 'oslo', name: 'Oslo', country: 'Norway', level: 1, blurb: 'A city by the fjord',
    tip: 'In Norway most houses are built of wood.',
    style: { text: 'wooden walls', test: (h) => h.wall === 'timber' },
    neighbours: { wall: 'timber', boards: ['red', 'white', 'yellow', 'blue'], roof: 'slate' },
  },
  {
    id: 'lofoten', name: 'Lofoten', country: 'Norway', level: 1, blurb: 'Fishing villages under the mountains',
    tip: 'Lots of snow here. A steep roof lets the snow slide off.',
    style: { text: 'a steep roof', test: (h) => h.apex.h >= 3 },
    neighbours: { wall: 'timber', boards: ['red', 'red', 'yellow', 'white'], roof: 'metal' },
  },
  {
    id: 'chennai', name: 'Chennai', country: 'India', level: 1, blurb: 'Sunny streets by the sea',
    tip: 'It is hot here. Light walls keep a house cooler in the sun.',
    style: { text: 'light-coloured walls', test: (h) => ['white', 'sand', 'yellow'].includes(h.wallColor) },
    neighbours: { wall: 'brick', brick: ['white', 'sand', 'white'], roof: 'clay' },
  },
  {
    id: 'palawan', name: 'Palawan', country: 'Philippines', level: 2, blurb: 'Islands and turquoise sea',
    tip: 'Storms come in from the sea. A metal roof is light and quick to fix.',
    style: { text: 'a metal roof', test: (h) => h.roof === 'metal' },
    neighbours: { wall: 'timber', boards: ['white', 'natural', 'blue', 'green'], roof: 'metal' },
  },
  {
    id: 'alps', name: 'The Alps', country: 'Switzerland', level: 2, blurb: 'Snowy peaks and pine forests',
    tip: 'Mountain storms are strong. Heavy slate stays on the roof.',
    style: { text: 'a slate roof', test: (h) => h.roof === 'slate' },
    neighbours: { wall: 'timber', boards: ['natural', 'natural', 'white'], roof: 'slate' },
  },
  {
    id: 'london', name: 'London', country: 'England', level: 2, blurb: 'Streets of brick houses',
    tip: 'London is famous for its brick houses.',
    style: { text: 'brick walls', test: (h) => h.wall === 'brick' },
    neighbours: { wall: 'brick', brick: ['red', 'sand', 'red', 'grey'], roof: 'slate' },
  },
];
export const placeById = (id) => PLACES.find((p) => p.id === id) || PLACES[0];

export const PLOTS = [
  { id: 'a', name: 'Small plot', maxBays: 4, price: 100 },
  { id: 'b', name: 'Medium plot', maxBays: 5, price: 140 },
  { id: 'c', name: 'Large plot', maxBays: 6, price: 180 },
];
export const plotPrice = (place, plot) => (place.level > 1 ? Math.round(plot.price * 2.2 / 10) * 10 : plot.price);

export const START_MONEY = 500;
export const DEPOSIT = 150;
export const PAY_JOB = 50;
export const PAY_BIG = 100;
export const SALE = { base: 400, wish: 100, star: 10, style: 50 };

// ── the shop ──────────────────────────────────────────────────
export const AISLES = [
  { id: 'found', name: 'Foundation' },
  { id: 'walls', name: 'Walls' },
  { id: 'roof', name: 'Roof' },
  { id: 'open', name: 'Doors + windows' },
];
// `need` groups products that do the same job (any one roof covering will do).
export const PRODUCTS = [
  { id: 'cement', need: 'cement', aisle: 'found', name: 'Cement', unit: 'bag', price: 5, fact: 'Cement is the grey powder that glues concrete together.' },
  { id: 'gravel', need: 'gravel', aisle: 'found', name: 'Sand and gravel', unit: 'bag', price: 3, fact: 'Mix sand, gravel, cement and water and you get concrete.' },
  { id: 'bricks', need: 'bricks', aisle: 'walls', name: 'Bricks', unit: 'pallet', price: 3, pick: 'brickColor', fact: 'Bricks are baked clay. They last hundreds of years.' },
  { id: 'mortar', need: 'mortar', aisle: 'walls', name: 'Mortar', unit: 'tub', price: 5, fact: 'Mortar is the paste that sticks bricks together.' },
  { id: 'studs', need: 'studs', aisle: 'walls', name: 'Wall frames', unit: 'frame', price: 4, fact: 'A timber house stands on a skeleton of wooden frames.' },
  { id: 'cladding', need: 'cladding', aisle: 'walls', name: 'Wall boards', unit: 'bundle', price: 2, pick: 'boardColor', fact: 'Boards on the outside keep wind and rain off the frame.' },
  { id: 'nails', need: 'nails', aisle: 'walls', name: 'Nails', unit: 'box', price: 5, fact: 'A timber house is held together by thousands of nails.' },
  { id: 'joists', need: 'joists', aisle: 'walls', name: 'Floor beams', unit: 'beam', price: 6, fact: 'Floor beams carry the upstairs floor.' },
  { id: 'roofbeams', need: 'roofbeams', aisle: 'roof', name: 'Roof beams', unit: 'beam', price: 5, fact: 'Roof beams make a triangle. Triangles are very strong.' },
  { id: 'tiles_clay', need: 'roofing', aisle: 'roof', name: 'Clay tiles', unit: 'stack', price: 6, sets: { roof: 'clay' }, fact: 'Clay tiles overlap so rain runs down them.' },
  { id: 'tiles_slate', need: 'roofing', aisle: 'roof', name: 'Slate', unit: 'stack', price: 8, sets: { roof: 'slate' }, fact: 'Slate is thin, flat stone. Heavy and very tough.' },
  { id: 'tiles_metal', need: 'roofing', aisle: 'roof', name: 'Metal sheets', unit: 'stack', price: 5, sets: { roof: 'metal' }, fact: 'Metal sheets are light and quick to put on.' },
  { id: 'door', need: 'door', aisle: 'open', name: 'Front door', unit: 'door', price: 30, pick: 'door', fact: 'Pick a style and a colour for the front door.' },
  { id: 'window', need: 'windows', aisle: 'open', name: 'Windows', unit: 'window', price: 10, pick: 'window', fact: 'Windows let in light and fresh air.' },
];
export const productById = (id) => PRODUCTS.find((p) => p.id === id);
export const DOOR_PRICE = { panel: 30, plank: 30, glass: 40, modern: 45 };
export const WIN_PRICE = { white: 10, wood: 12, black: 14 };
export const BRICK_NAMES = { red: 'Red', sand: 'Sand', grey: 'Grey', white: 'White' };
export const BOARD_NAMES = { red: 'Red', white: 'White', natural: 'Natural', blue: 'Blue', yellow: 'Yellow', green: 'Green', black: 'Black' };
export const DOOR_NAMES = { panel: 'Classic', plank: 'Cottage', glass: 'Glass', modern: 'Modern' };

const NEED_NAMES = {
  cement: 'cement', gravel: 'sand and gravel', bricks: 'bricks', mortar: 'mortar', studs: 'wall frames', cladding: 'wall boards', nails: 'nails',
  joists: 'floor beams', roofbeams: 'roof beams', roofing: 'a roof covering', door: 'a front door', windows: 'windows',
};
export const needName = (n) => NEED_NAMES[n] || n;

/** What the blueprint says we must buy for the shell. */
export function shoppingList(h) {
  const walls = wallUnits(h).length + 1; // the gable takes two lots
  const list = [
    { need: 'cement', qty: h.bays, why: 'for the foundation' },
    { need: 'gravel', qty: h.bays, why: 'for the foundation' },
  ];
  if (h.wall === 'brick') {
    list.push({ need: 'bricks', qty: walls, why: 'for the walls' }, { need: 'mortar', qty: Math.ceil(walls / 6), why: 'to stick the bricks' });
  } else {
    list.push({ need: 'studs', qty: frameUnits(h).length, why: 'the skeleton of the walls' }, { need: 'cladding', qty: walls, why: 'to cover the frames' }, { need: 'nails', qty: h.floors + 1, why: 'to hold it together' });
  }
  if (h.floors > 1) list.push({ need: 'joists', qty: h.bays, why: 'to carry the upstairs floor' });
  list.push(
    { need: 'roofbeams', qty: beamUnits(h).length, why: 'the bones of the roof' },
    { need: 'roofing', qty: coverUnits(h).length, why: 'to keep the rain out' },
    { need: 'door', qty: 1, why: 'to get in' },
    { need: 'windows', qty: h.windows.length, why: 'for light and air' },
  );
  return list;
}

export const FLOORINGS = [
  { id: 'wood', name: 'Wooden floor', icon: 'floor_wood', price: 10 },
  { id: 'tile', name: 'Floor tiles', icon: 'floor_tile', price: 12 },
  { id: 'carpet', name: 'Carpet', icon: 'floor_carpet', price: 8 },
];
/** The inside kit: fixed list, only the flooring is a choice. */
export function insideKit(h) {
  const n = rooms(h).length;
  return [
    { id: 'pipes', name: 'Water pipes', icon: 'pipes', qty: 1, price: 20, why: 'bring water to the taps' },
    { id: 'cables', name: 'Electric cable', icon: 'cables', qty: 1, price: 15, why: 'brings power to the lamps' },
    { id: 'insulation', name: 'Insulation', icon: 'insulation', qty: n, price: 6, why: 'keeps the warm in' },
    { id: 'boards', name: 'Wall boards', icon: 'boards', qty: n, price: 6, why: 'smooth walls to paint' },
    { id: 'paint', name: 'Paint', icon: 'paint', qty: n, price: 8, why: 'you pick the colours on site' },
  ];
}

// ── building jobs ─────────────────────────────────────────────
// verb: 'drag' (drop a piece on a glowing spot), 'rub' (rub the spot), 'connect' (pull a line)
export function outsideJobs(h) {
  const brick = h.wall === 'brick';
  const jobs = [];
  jobs.push({
    id: 'dig', title: 'Dig the trench', verb: 'rub', set: 'trench', token: 'shovel', tokenName: 'Shovel', units: bayUnits(h, 't'),
    say: 'First we dig a trench. The foundation goes in the ground. Rub the yellow marks to dig.',
    short: 'Dig the trench. Rub the yellow marks.', done: 'Trench dug!', pose: 'dig', tool: 'shovel', sfx: 'dig',
  });
  jobs.push({
    id: 'found', title: 'Pour the foundation', verb: 'drag', set: 'found', token: 'concrete', tokenName: 'Concrete', units: bayUnits(h, 'c'),
    uses: [['cement', 1], ['gravel', 1]],
    say: 'Now the foundation. Concrete is cement, sand, gravel and water. Drag the concrete into the trench.',
    short: 'Drag the concrete into the trench.', done: 'Foundation poured!', pose: 'work', carry: 'bucket', sfx: 'pour', big: 'found',
  });
  const wallsOf = (f) => wallUnits(h).filter((u) => (u.gable ? f === h.floors - 1 : u.floor === f));
  const framesOf = (f) => frameUnits(h).filter((u) => (u.gable ? f === h.floors - 1 : u.floor === f));
  const brickJob = (f) => ({
    id: `walls${f}`, title: f ? 'Build the upstairs walls' : 'Build the walls', verb: 'drag', set: 'wall', token: 'bricks', tokenOpt: { color: h.wallColor }, tokenName: 'Bricks', units: wallsOf(f),
    uses: [['bricks', 1], ['mortar', 1 / 6]], support: true,
    say: f ? 'Now the upstairs walls. Same again: bottom row first.' : 'Walls go up from the bottom. You cannot lay a brick in the air! Drag bricks onto the glowing spots.',
    short: 'Drag bricks onto the glowing spots. Bottom first.', done: f ? 'Upstairs walls up!' : 'Walls up!', pose: 'work', tool: 'trowel', carry: 'box', sfx: 'brick', big: 'floor',
  });
  const frameJob = (f) => ({
    id: `frame${f}`, title: f ? 'Stand up the upstairs frames' : 'Stand up the wall frames', verb: 'drag', set: 'frame', token: 'frame', tokenName: 'Wall frame', units: framesOf(f),
    uses: [['studs', 1], ['nails', 0.1]],
    say: f ? 'Now the frames for upstairs.' : 'A timber house starts as a skeleton. Drag the wall frames into place.',
    short: 'Drag the wall frames into place.', done: 'Frames up!', pose: 'hammer', tool: 'hammer', carry: 'plank', sfx: 'hammer', big: 'floor',
  });
  const joistJob = {
    id: 'joists', title: 'Lay the floor beams', verb: 'drag', set: 'joist', token: 'joists', tokenName: 'Floor beam', units: joistUnits(h),
    uses: [['joists', 1]],
    say: 'Floor beams carry the upstairs floor. Drag them across the top of the walls.',
    short: 'Drag the floor beams onto the walls.', done: 'Upstairs floor ready!', pose: 'hammer', tool: 'hammer', carry: 'plank', sfx: 'hammer',
  };
  jobs.push(brick ? brickJob(0) : frameJob(0));
  if (h.floors > 1) jobs.push(joistJob, brick ? brickJob(1) : frameJob(1));
  jobs.push({
    id: 'beams', title: 'Put up the roof beams', verb: 'drag', set: 'beams', token: 'roofbeams', tokenName: 'Roof beam', units: beamUnits(h),
    uses: [['roofbeams', 1]], quiz: 'roof',
    say: 'Roof beams make a triangle, the strongest shape there is. Drag the beams onto the glowing lines.',
    short: 'Drag the roof beams onto the glowing lines.', done: 'Roof frame up!', pose: 'hammer', tool: 'hammer', carry: 'plank', sfx: 'hammer',
  });
  jobs.push({
    id: 'cover', title: 'Cover the roof', verb: 'drag', set: 'cover', token: `tiles_${h.roof}`, tokenName: h.roof === 'metal' ? 'Metal sheets' : h.roof === 'slate' ? 'Slate' : 'Roof tiles', units: coverUnits(h),
    uses: [['roofing', 1]], support: true,
    say: 'Start at the bottom of the roof. Each row overlaps the one below, so rain runs over the top.',
    short: 'Cover the roof. Start at the bottom edge.', done: 'Roof on!', pose: 'work', carry: 'box', sfx: 'tile',
  });
  if (!brick) {
    jobs.push({
      id: 'clad', title: 'Nail on the wall boards', verb: 'drag', set: 'wall', token: 'cladding', tokenOpt: { color: h.wallColor }, tokenName: 'Wall boards', units: wallUnits(h),
      uses: [['cladding', 1], ['nails', 0.05]], support: true,
      say: 'Now we cover the frames with boards, to keep the wind and rain out. Bottom boards first.',
      short: 'Drag the boards onto the frames. Bottom first.', done: 'Walls covered!', pose: 'hammer', tool: 'hammer', carry: 'plank', sfx: 'hammer',
    });
  }
  jobs.push({
    id: 'open', title: 'Fit the windows and door', verb: 'drag', set: 'open', units: openingUnits(h), quiz: 'open',
    uses: [],
    say: 'Windows and a door close the holes. Drag each one into an opening that fits.',
    short: 'Drag the windows and the door into their openings.', done: 'Windows and door in!', pose: 'work', carry: 'box', sfx: 'click', big: 'tight',
  });
  jobs[2].quiz = 'walls';
  return jobs;
}

export function insideJobs(h) {
  const rs = rooms(h); const routes = serviceRoutes(h);
  return [
    {
      id: 'services', title: 'Connect pipes and wires', verb: 'connect', units: routes, quiz: 'services',
      say: 'Pipes bring water. Wires bring electricity. Pull a pipe from the blue water main to each tap, and a wire from the fuse box to each lamp.',
      short: 'Pull pipes to the taps and wires to the lamps.', done: 'Water and power connected!', pose: 'work', sfx: 'click',
    },
    {
      id: 'insul', title: 'Insulate and board the walls', verb: 'drag', units: rs.flatMap((r) => [{ id: `ins_${r.id}`, room: r.id, kind: 'ins' }, { id: `brd_${r.id}`, room: r.id, kind: 'brd' }]),
      say: 'Insulation is like a warm jumper for the house. Put insulation on each wall, then a wall board on top.',
      short: 'Insulation first, then a wall board on top.', done: 'Walls closed up!', pose: 'work', carry: 'box', sfx: 'thud',
    },
    {
      id: 'paint', title: 'Paint the rooms', verb: 'paint', units: rs.map((r) => ({ id: `paint_${r.id}`, room: r.id })), quiz: 'paint',
      say: 'Time to paint! Tap a room. Choose who paints it, and the colour.',
      short: 'Tap a room. Choose a painter and a colour.', done: 'Every room painted!', pose: 'paint', sfx: 'paint',
    },
    {
      id: 'floors', title: 'Lay the floors', verb: 'drag', units: rs.map((r) => ({ id: `flr_${r.id}`, room: r.id, kind: 'flr' })),
      say: 'Last job inside: the floors. Drag the flooring into every room.',
      short: 'Drag the flooring into every room.', done: 'Floors down!', pose: 'work', carry: 'box', sfx: 'thud', big: 'inside',
    },
  ];
}

// ── "What comes next?" ────────────────────────────────────────
export const QUIZ = {
  walls: {
    q: 'The foundation is hard. What do we build on it?',
    options: [
      { icon: 'bricks', label: 'Walls', right: true },
      { icon: 'tiles_clay', label: 'Roof', oops: 'A roof with no walls? It would lie flat on the ground!' },
      { icon: 'paint', label: 'Paint', oops: 'There is nothing to paint yet!' },
    ],
    yes: 'Yes! Walls stand on the foundation.',
  },
  roof: {
    q: 'The walls are up. What keeps the rain out?',
    options: [
      { icon: 'floor_carpet', label: 'Carpet', oops: 'Carpet first? The rain would soak it!' },
      { icon: 'roofbeams', label: 'Roof', right: true },
      { icon: 'paint', label: 'Paint', oops: 'Paint in the rain would wash away!' },
    ],
    yes: 'Yes! The roof goes on before anything inside.',
  },
  open: {
    q: 'The roof is on. How do we close the holes in the walls?',
    options: [
      { icon: 'window', label: 'Windows + door', right: true },
      { icon: 'insulation', label: 'Insulation', oops: 'Wind and rain would blow straight in!' },
    ],
    yes: 'Yes! Then the house is weather-tight.',
  },
  services: {
    q: 'What must go inside the walls before we close them?',
    options: [
      { icon: 'paint', label: 'Paint', oops: 'Paint goes on top, at the end!' },
      { icon: 'pipes', label: 'Pipes + wires', right: true },
      { icon: 'floor_wood', label: 'Floors', oops: 'Floors come last, so nobody walks mud on them!' },
    ],
    yes: 'Yes! Pipes and wires hide inside the walls.',
  },
  paint: {
    q: 'What comes first?',
    options: [
      { icon: 'sofa', furniture: true, label: 'Furniture', oops: 'Paint would drip all over the sofa!' },
      { icon: 'roller', label: 'Paint', right: true },
    ],
    yes: 'Yes! Paint first, furniture after.',
  },
};

// ── helpers' trades (just for fun) ────────────────────────────
export const TRADES = ['Bricklayer', 'Carpenter', 'Roofer', 'Painter', 'Electrician', 'Plumber', 'Site boss', 'Digger driver'];
export const tradeOf = (c) => (c.isPet ? 'Chief stick carrier' : TRADES[hash(c.id) % TRADES.length]);
export const HELPER_NEEDS = [
  { ask: 'I need more mortar!', icon: 'mortar' }, { ask: 'I am out of nails!', icon: 'nails' },
  { ask: 'Can you hold the ladder?', icon: 'ladder' }, { ask: 'Is this straight, boss?', icon: 'trowel' },
  { ask: 'I need a drink of water!', icon: 'paint' },
];

// ── wishes ────────────────────────────────────────────────────
const hasF = (g, id) => (g.prog.furniture || []).some((f) => f.id === id);
const roomNamed = (g, word) => rooms(g.house).find((r) => r.name.includes(word));
const WISH_SHAPE = [
  { id: 'two', text: 'Two floors', say: 'two floors', at: 'plan', check: (g) => g.house.floors === 2 },
  { id: 'one', text: 'One floor, no stairs', say: 'just one floor, with no stairs', at: 'plan', check: (g) => g.house.floors === 1 },
  { id: 'brick', text: 'Brick walls', say: 'brick walls', at: 'plan', check: (g) => g.house.wall === 'brick' },
  { id: 'wood', text: 'Wooden walls', say: 'wooden walls', at: 'plan', check: (g) => g.house.wall === 'timber' },
  { id: 'pointy', text: 'A tall pointy roof', say: 'a tall pointy roof', at: 'plan', check: (g) => g.house.apex && g.house.apex.h >= 3 },
  { id: 'windows', text: 'Four windows or more', say: 'four windows or more', at: 'plan', check: (g) => (g.house.windows || []).length >= 4 },
  { id: 'bigwin', text: 'A big window', say: 'a big window', at: 'plan', check: (g) => (g.house.windows || []).some((w) => w.size === 'l') },
];
const DOOR_WISH = [['red', '#8e2f2a'], ['blue', '#27506e'], ['green', '#2f5d44'], ['yellow', '#d8b23a']];
const WISH_LOOK = [
  ...DOOR_WISH.map(([n, c]) => ({ id: `door_${n}`, text: `A ${n} door`, say: `a ${n} door`, at: 'shop', check: (g) => g.house.doorColor === c })),
  { id: 'slate', text: 'A slate roof', say: 'a slate roof', at: 'shop', check: (g) => g.house.roof === 'slate' },
  { id: 'clay', text: 'A red tiled roof', say: 'a red tiled roof', at: 'shop', check: (g) => g.house.roof === 'clay' },
  { id: 'blackwin', text: 'Black window frames', say: 'black window frames', at: 'shop', check: (g) => g.house.winStyle === 'black' },
];
const BED_COLORS = ['blue', 'pink', 'green', 'yellow', 'purple', 'teal'];
const WISH_INSIDE = [
  ...BED_COLORS.map((c) => ({ id: `bed_${c}`, text: `A ${c} bedroom`, say: `a ${c} bedroom`, at: 'paint', check: (g) => { const r = roomNamed(g, 'bedroom'); const p = r && g.prog.paint[r.id]; return !!(p && p.done && p.color === c); } })),
  { id: 'bookshelf', text: 'A bookshelf', say: 'a bookshelf for all my books', at: 'furnish', check: (g) => hasF(g, 'bookshelf') },
  { id: 'piano', text: 'A piano', say: 'a piano', at: 'furnish', check: (g) => hasF(g, 'piano') },
  { id: 'plant', text: 'A green plant', say: 'a green plant', at: 'furnish', check: (g) => hasF(g, 'plant') },
  { id: 'armchair', text: 'A comfy armchair', say: 'a comfy armchair', at: 'furnish', check: (g) => hasF(g, 'armchair') },
  { id: 'fireplace', text: 'A fireplace', say: 'a warm fireplace', at: 'furnish', check: (g) => hasF(g, 'fireplace') },
  { id: 'dogbed', text: 'A bed for Benji', say: 'a bed for Benji when he visits', at: 'furnish', check: (g) => hasF(g, 'dogbed') },
  { id: 'tv', text: 'A TV', say: 'a TV for movie nights', at: 'furnish', check: (g) => hasF(g, 'tv') },
];
export const WISHES = [...WISH_SHAPE, ...WISH_LOOK, ...WISH_INSIDE];
export const wishById = (id) => WISHES.find((w) => w.id === id);
/** Three wishes: one about the shape, one about the look, one about the inside. */
export function dealWishes(seed) {
  const pick = (arr, k) => arr[(hash(`${seed}:${k}`) >>> 3) % arr.length].id;
  return [pick(WISH_SHAPE, 'a'), pick(WISH_LOOK, 'b'), pick(WISH_INSIDE, 'c')];
}

// ── stickers and ranks ────────────────────────────────────────
export const STICKERS = [
  { id: 'plot', name: 'Land owner', how: 'Buy your first plot', icon: 'deed' },
  { id: 'plan', name: 'Approved!', how: 'Get a blueprint approved', icon: 'deed', tint: '#1d4f8a' },
  { id: 'found', name: 'Rock solid', how: 'Pour a foundation', icon: 'concrete' },
  { id: 'brick', name: 'Bricklayer', how: 'Build brick walls', icon: 'bricks' },
  { id: 'timber', name: 'Carpenter', how: 'Build a timber frame', icon: 'frame' },
  { id: 'roof', name: 'Roof on', how: 'Finish a roof', icon: 'tiles_clay' },
  { id: 'tight', name: 'Weather-tight', how: 'Close up a house', icon: 'window' },
  { id: 'spark', name: 'Bright spark', how: 'Switch the lights on', icon: 'cables' },
  { id: 'plumber', name: 'Plumber', how: 'Connect the water', icon: 'pipes' },
  { id: 'warm', name: 'Warm jumper', how: 'Insulate a house', icon: 'insulation' },
  { id: 'painter', name: 'Painter', how: 'Paint a room yourself', icon: 'roller' },
  { id: 'home', name: 'Home sweet home', how: 'Furnish a house', icon: 'key' },
  { id: 'wishes', name: 'Dream come true', how: 'Meet all three wishes', icon: 'key', tint: '#c9532f' },
  { id: 'perfect', name: 'Perfect job', how: 'Three stars on every job', icon: 'trowel' },
  { id: 'boss', name: 'Good boss', how: 'Help your helpers 3 times', icon: 'hammer' },
  { id: 'twofloor', name: 'Going up', how: 'Build a house with two floors', icon: 'ladder' },
  { id: 'both', name: 'Brick and timber', how: 'Build one of each', icon: 'studs' },
  { id: 'local', name: 'Local style', how: 'Build the way the locals do', icon: 'shovel' },
  { id: 'oslo', name: 'Oslo', how: 'Sell a house in Oslo', icon: 'key', tint: '#2f5d44' },
  { id: 'lofoten', name: 'Lofoten', how: 'Sell a house in Lofoten', icon: 'key', tint: '#27506e' },
  { id: 'chennai', name: 'Chennai', how: 'Sell a house in Chennai', icon: 'key', tint: '#d8a23a' },
  { id: 'town', name: 'Whole street', how: 'Build on all 3 plots in one place', icon: 'van' },
  { id: 'rich', name: '1,000 kr', how: 'Have 1,000 kr in the bank', icon: 'cement', tint: '#d8b23a' },
  { id: 'richer', name: '3,000 kr', how: 'Have 3,000 kr in the bank', icon: 'cement', tint: '#d8b23a' },
];
export const RANKS = [
  { at: 0, name: 'Apprentice' }, { at: 25, name: 'Builder' }, { at: 60, name: 'Site Boss' }, { at: 120, name: 'Architect' }, { at: 220, name: 'Master Architect' },
];
export const rankFor = (stars) => [...RANKS].reverse().find((r) => stars >= r.at) || RANKS[0];

export const STEPS = [
  { id: 'plot', name: 'Plot' }, { id: 'plan', name: 'Plan' }, { id: 'shop', name: 'Shop' }, { id: 'build', name: 'Build' },
  { id: 'inside', name: 'Inside' }, { id: 'furnish', name: 'Furnish' }, { id: 'keys', name: 'Keys' },
];

export const CHEERS = ['Great work!', 'Nice one!', 'Just right!', 'You are a natural!', 'Lovely!', 'Spot on!', 'Brilliant!'];
export { geo, PAINTS };
