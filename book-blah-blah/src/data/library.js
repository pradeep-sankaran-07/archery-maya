// The library: everything Maya can put on a page, sorted into shelves and
// worlds, and a search that forgives spelling and knows some Norwegian.
// World names come from the other games, so new themes show up here too.
import { THINGS, thingById } from '../art/things.js';
import { SCENES } from '../art/scenes.js';
import { allPeople, OUTFITS } from '../art/people.js';
import { THEMES, LEVEL2 } from '../../../math-quest/src/themes.js';
import { PLACES } from '../../../architect-blah-blah/src/data.js';

export const CATS = [
  { id: 'scenes', name: 'Places', emoji: '🏞️' },
  { id: 'people', name: 'People', emoji: '🧒' },
  { id: 'animals', name: 'Animals', emoji: '🐶' },
  { id: 'nature', name: 'Nature', emoji: '🌳' },
  { id: 'city', name: 'Buildings', emoji: '🏠' },
  { id: 'vehicles', name: 'Vehicles', emoji: '🚗' },
  { id: 'home', name: 'Home & school', emoji: '🛋️' },
  { id: 'food', name: 'Food & party', emoji: '🎂' },
  { id: 'sports', name: 'Sport & music', emoji: '⚽' },
  { id: 'sky', name: 'Sky', emoji: '☀️' },
  { id: 'christmas', name: 'Christmas', emoji: '🎄' },
  { id: 'magic', name: 'Magic school', emoji: '🪄' },
  { id: 'worlds', name: 'Worlds', emoji: '🌍' },
  { id: 'stickers', name: 'Stickers', emoji: '⭐' },
];

// ── worlds, bucketed ──────────────────────────────────────────
const FILM = {
  lionking: { scenes: ['savanna'], things: ['lion', 'tree-acacia', 'pride-rock', 'elephant', 'giraffe', 'monkey', 'butterfly', 'bird'], outfits: ['explorer'] },
  mufasa: { scenes: ['jungle', 'mountains'], things: ['tree-baobab', 'waterfall', 'lion', 'elephant', 'butterfly', 'mountain', 'rock'] },
  showman: { scenes: ['circus'], things: ['circus-tent', 'podium', 'trapeze', 'elephant', 'popcorn', 'ticket', 'cage', 'spotlight', 'candy', 'balloons'], outfits: ['ringmaster'] },
  aladdin: { scenes: ['desert'], things: ['palace', 'lamp-magic', 'carpet', 'camel', 'tree-palm', 'market-stall', 'vase', 'monkey', 'tiger', 'parrot'], outfits: ['vest'] },
  ducks: { scenes: ['icerink'], things: ['hockey-stick', 'net-hockey', 'skates', 'rink-boards', 'duck', 'trophy', 'medal'], outfits: ['hockey'] },
  rock: { scenes: ['concert'], things: ['guitar', 'drums', 'microphone', 'speaker', 'spotlight', 'piano', 'stage'], outfits: ['rockstar'] },
  friends: { scenes: ['park', 'bedroom'], things: ['house-wood', 'dog', 'icecream', 'rainbow', 'unicorn', 'balloons', 'cake', 'teddy'] },
};
const FILM2 = {
  lionking: { scenes: ['night', 'savanna'], things: ['moon', 'star', 'lion', 'tree-acacia', 'owl'] },
  mufasa: { scenes: ['jungle'], things: ['waterfall', 'butterfly', 'tree-baobab', 'frog'] },
  showman: { scenes: ['circus'], things: ['podium', 'spotlight', 'trapeze', 'candy'] },
  aladdin: { scenes: ['desert'], things: ['market-stall', 'vase', 'fruit-basket', 'camel', 'lamp-magic'] },
  ducks: { scenes: ['snow'], things: ['pond', 'duck', 'skates', 'snowflake'] },
  rock: { scenes: ['classroom'], things: ['guitar', 'piano', 'blackboard', 'desk'] },
  friends: { scenes: ['beach'], things: ['umbrella', 'sandcastle', 'bucket', 'shell', 'icecream'] },
};
const GAME_WORLDS = [
  { id: 'g-range', name: 'Archery range', from: 'Archery Maya', emoji: '🏹', scenes: ['range'], things: ['target', 'bow', 'flag', 'trophy', 'medal'] },
  { id: 'g-adventure', name: 'Adventure land', from: 'Archery Maya', emoji: '🍄', scenes: ['forest', 'park'], things: ['mushroom', 'flag', 'bridge', 'rock', 'tree-pine', 'key'] },
  { id: 'g-water', name: 'Under the water', from: 'Archery Maya', emoji: '🐠', scenes: ['underwater'], things: ['fish', 'octopus', 'seaweed', 'shell', 'turtle', 'submarine', 'coin-chest'] },
  { id: 'g-castle', name: 'The castle', from: 'Archery Maya', emoji: '🏰', scenes: ['mountains', 'park'], things: ['castle', 'flag', 'key', 'coin-chest'], outfits: ['princess'] },
  { id: 'g-shop', name: 'Grocery shop', from: 'Archery Maya', emoji: '🛒', scenes: ['shopinside'], things: ['shop', 'fruit-basket', 'apple', 'banana', 'watermelon', 'icecream'] },
  { id: 'g-gift', name: 'Gift shop', from: 'Archery Maya', emoji: '🎁', scenes: ['shopinside'], things: ['present', 'teddy', 'balloons', 'candy', 'trophy'] },
  { id: 'g-stadium', name: 'Football stadium', from: 'Football Blah-Blah', emoji: '⚽', scenes: ['stadium'], things: ['goal', 'football', 'stands', 'trophy', 'medal', 'crowd'], outfits: ['football'] },
  { id: 'g-agrabah-cup', name: 'Agrabah Cup', from: 'Football Blah-Blah', emoji: '🪔', scenes: ['stadium', 'desert'], things: ['goal', 'football', 'lamp-magic', 'carpet', 'trophy'], outfits: ['football'] },
  { id: 'g-circus-cup', name: 'Circus Cup', from: 'Football Blah-Blah', emoji: '🎪', scenes: ['stadium', 'circus'], things: ['goal', 'football', 'circus-tent', 'balloons', 'trophy'], outfits: ['football'] },
  { id: 'g-site', name: 'Building site', from: 'Architect Blah-Blah', emoji: '🏗️', scenes: ['site'], things: ['crane', 'digger', 'mixer', 'bricks', 'ladder', 'house-wood'], outfits: ['builder'] },
];
const PLACE_ITEMS = {
  oslo: { scenes: ['fjord', 'street'], things: ['house-wood', 'tree-birch', 'tree-pine', 'sailboat', 'ship', 'skis'] },
  lofoten: { scenes: ['fjord', 'mountains'], things: ['rorbu', 'fish', 'sailboat', 'mountain', 'lighthouse'] },
  chennai: { scenes: ['beach', 'city'], things: ['rickshaw', 'tree-palm', 'house-brick', 'cow', 'flowers'] },
  palawan: { scenes: ['beach', 'underwater'], things: ['beach-hut', 'tree-palm', 'turtle', 'sailboat', 'fish'] },
  alps: { scenes: ['mountains', 'snow'], things: ['chalet', 'cow', 'mountain', 'skis', 'tree-pine'] },
  london: { scenes: ['city', 'street'], things: ['bus-double', 'phone-box', 'clock-tower', 'postbox', 'house-brick'] },
};
const EVERYDAY = [
  { id: 'e-home', name: 'Home', emoji: '🏠', scenes: ['bedroom', 'kitchen'], things: ['bed', 'sofa', 'table', 'chair', 'lamp', 'tv', 'bookshelf', 'plant-pot'] },
  { id: 'e-school', name: 'School', emoji: '🏫', scenes: ['classroom'], things: ['school', 'school-bus', 'desk', 'blackboard', 'backpack', 'book', 'pencil', 'notebook'] },
  { id: 'e-park', name: 'Park', emoji: '🌳', scenes: ['park'], things: ['bench', 'playground', 'tree-oak', 'fountain', 'lamp-post', 'flowers'] },
  { id: 'e-beach', name: 'Beach', emoji: '🏖️', scenes: ['beach'], things: ['umbrella', 'sandcastle', 'bucket', 'shell', 'tree-palm'] },
  { id: 'e-forest', name: 'Forest', emoji: '🌲', scenes: ['forest'], things: ['tree-pine', 'tree-birch', 'mushroom', 'log', 'owl', 'bear', 'tent'] },
  { id: 'e-farm', name: 'Farm', emoji: '🚜', scenes: ['farm'], things: ['barn', 'tractor', 'cow', 'pig', 'sheep', 'chicken', 'horse', 'fence'] },
  { id: 'e-city', name: 'City', emoji: '🏙️', scenes: ['city', 'street'], things: ['flats', 'shop', 'car', 'bus', 'traffic-light', 'road', 'crossing', 'lamp-post'] },
  { id: 'e-space', name: 'Space', emoji: '🚀', scenes: ['space'], things: ['rocket', 'star', 'moon', 'planet'] },
  { id: 'e-christmas', name: 'Christmas', emoji: '🎄', scenes: ['xmas-room', 'xmas-night', 'snow'], things: ['xmas-tree', 'snowman', 'reindeer', 'sleigh', 'present-pile', 'stocking', 'candy-cane', 'gingerbread', 'wreath', 'bauble', 'bells', 'xmas-lights', 'fireplace', 'holly', 'cookies-milk', 'star'], outfits: ['santa', 'elf'] },
  { id: 'e-magic', name: 'Magic school', emoji: '🪄', scenes: ['castle-night', 'great-hall'], things: ['magic-castle', 'wand', 'broom', 'owl', 'owl-letter', 'cauldron', 'potions', 'spellbook', 'wizard-hat', 'candles', 'crystal-ball', 'dragon', 'winged-ball', 'trunk', 'steam-train', 'cat', 'frog'], outfits: ['wizard', 'wizard-hat'] },
  { id: 'e-snow', name: 'Winter', emoji: '❄️', scenes: ['snow'], things: ['igloo', 'snowflake', 'penguin', 'skis', 'tree-pine'] },
];

export function worldBuckets() {
  return [
    { name: 'Film worlds (Math Quest)', worlds: [
      ...THEMES.map((t) => ({ id: `f-${t.id}`, name: t.name, place: t.place, emoji: t.icon, ...(FILM[t.id] || FILM.friends) })),
      ...THEMES.filter((t) => LEVEL2[t.id]).map((t) => ({ id: `f2-${t.id}`, name: LEVEL2[t.id].place, place: t.name, emoji: t.icon, ...(FILM2[t.id] || FILM2.friends) })),
    ] },
    { name: 'Game worlds', worlds: GAME_WORLDS.map((w) => ({ ...w, place: w.from })) },
    { name: 'Places in the world (Architect)', worlds: PLACES.map((p) => ({ id: `p-${p.id}`, name: p.name, place: p.country, emoji: '📍', ...(PLACE_ITEMS[p.id] || PLACE_ITEMS.oslo) })) },
    { name: 'Everyday', worlds: EVERYDAY.map((w) => ({ ...w, place: '' })) },
  ];
}
export function allWorlds() { return worldBuckets().flatMap((b) => b.worlds); }
export const worldById = (id) => allWorlds().find((w) => w.id === id) || null;

// ── library entries ───────────────────────────────────────────
/** An entry: { kind: 'thing'|'person'|'scene'|'outfit', id, name, tags } */
let ENTRIES = null;
export function entries() {
  if (ENTRIES) return ENTRIES;
  ENTRIES = [
    ...SCENES.map((s) => ({ kind: 'scene', id: s.id, name: s.name, cat: 'scenes', tags: s.tags })),
    ...allPeople().map((p) => ({ kind: 'person', id: p.id, name: p.name, cat: 'people', tags: `${p.name} ${p.group} person people ${p.body === 'dog' ? 'dog pet benji' : ''} ${p.body} ${p.tags || ''}`, group: p.group })),
    ...THINGS.map((t) => ({ kind: 'thing', id: t.id, name: t.name, cat: t.cat, tags: `${t.name} ${t.tags}` })),
    ...OUTFITS.filter((o) => o.id !== 'none').map((o) => ({ kind: 'outfit', id: o.id, name: o.name, cat: 'people', tags: `${o.name} ${o.tags || ''} outfit costume clothes dress up`, locked: o.locked })),
  ];
  // world names become tags too, so "Aladdin" finds the lamp and the palace
  for (const w of allWorlds()) {
    const words = `${w.name} ${w.place || ''}`.toLowerCase();
    for (const id of [...(w.things || []), ...(w.scenes || [])]) { const e = ENTRIES.find((x) => x.id === id); if (e) e.tags += ` ${words}`; }
    for (const id of w.outfits || []) { const e = ENTRIES.find((x) => x.kind === 'outfit' && x.id === id); if (e) e.tags += ` ${words}`; }
  }
  return ENTRIES;
}
export function inCategory(cat) {
  // Christmas gathers everything Christmassy: Santa and his helpers, the backdrops, the outfits and the things
  if (cat === 'magic') { const xs = entries().filter((e) => e.cat === 'magic' || /\bwizard\b/.test(e.tags) && (e.kind !== 'thing' || ['owl', 'steam-train'].includes(e.id))); return [...xs.filter((e) => e.kind === 'scene'), ...xs.filter((e) => e.kind === 'person'), ...xs.filter((e) => e.kind === 'thing'), ...xs.filter((e) => e.kind === 'outfit')]; }
  if (cat === 'christmas') { const xs = entries().filter((e) => /\bchristmas\b/.test(e.tags) && (e.cat === 'christmas' || e.kind !== 'thing')); return [...xs.filter((e) => e.kind === 'scene'), ...xs.filter((e) => e.kind === 'person'), ...xs.filter((e) => e.kind === 'thing'), ...xs.filter((e) => e.kind === 'outfit')]; }
  return entries().filter((e) => e.cat === cat && !(e.kind === 'outfit'));
}

// ── search ────────────────────────────────────────────────────
const NORSK = {
  tre: 'tree', trær: 'tree', hus: 'house', bil: 'car', hund: 'dog', katt: 'cat', skole: 'school', norge: 'norway', fjell: 'mountain', sol: 'sun', måne: 'moon', stjerne: 'star', sky: 'cloud', regn: 'rain', snø: 'snow',
  båt: 'boat', tog: 'train', fly: 'plane', buss: 'bus', sykkel: 'bike', hest: 'horse', ku: 'cow', gris: 'pig', sau: 'sheep', fisk: 'fish', fugl: 'bird', blomst: 'flower', kake: 'cake', is: 'ice cream', bok: 'book', seng: 'bed',
  trollmann: 'wizard', heks: 'wizard', tryllestav: 'wand', kost: 'broom', ugle: 'owl', drage: 'dragon', magi: 'magic',
  jul: 'christmas', juletre: 'christmas tree', julenisse: 'santa', nisse: 'nisse', pepperkake: 'gingerbread', snømann: 'snowman', reinsdyr: 'reindeer', julegave: 'present', julekule: 'bauble', peis: 'fireplace',
  bord: 'table', stol: 'chair', lampe: 'lamp', slott: 'castle', strand: 'beach', skog: 'forest', by: 'city', gård: 'farm', vei: 'road', ball: 'football', fotball: 'football', mål: 'goal', gave: 'present', ballong: 'balloons',
  løve: 'lion', apekatt: 'monkey', elefant: 'elephant', bjørn: 'bear', kanin: 'rabbit', frosk: 'frog', pingvin: 'penguin', sommerfugl: 'butterfly', ugle: 'owl', and: 'duck', høne: 'chicken', mamma: 'grown-ups', pappa: 'grown-ups', venn: 'kids',
};
const ALIAS = {
  greg: 'diary', gregory: 'diary', wimpy: 'diary', heffley: 'diary', rowley: 'diary', simba: 'lion king', nala: 'lion king', pumbaa: 'lion king', timon: 'lion king', scar: 'lion king', rafiki: 'monkey',
  genie: 'magic lamp', jasmine: 'princess', abu: 'monkey', rajah: 'tiger', iago: 'parrot', barnum: 'ringmaster', showman: 'greatest showman', circus: 'circus', ducks: 'mighty ducks', hockey: 'hockey', jack: 'rock', dewey: 'rock',
  harry: 'wizard', potter: 'wizard', hogwarts: 'wizard castle', hermione: 'wizard', ron: 'wizard', weasley: 'wizard', dumbledore: 'wizard', hagrid: 'wizard', snape: 'wizard', voldemort: 'wizard', quidditch: 'broom wings', snitch: 'golden wing', hedwig: 'owl', gryffindor: 'wizard', slytherin: 'wizard', hufflepuff: 'wizard', ravenclaw: 'wizard', muggle: 'wizard', witch: 'wizard', wizards: 'wizard', wands: 'wand', spells: 'spell', potions: 'potion', brooms: 'broom', broomstick: 'broom',
  claus: 'santa', rudolph: 'reindeer', xmas: 'christmas', 'father': 'santa', elves: 'elf', presents: 'present', gifts: 'present', gift: 'present',
  elsa: 'snow', anna: 'snow', frozen: 'snow', mario: 'mushroom', minecraft: 'bricks', pokemon: 'animals', unicorn: 'unicorn', mum: 'grown-ups', mom: 'grown-ups', dad: 'grown-ups', granny: 'paati', grandma: 'paati', grandpa: 'thatha',
};
function lev(a, b) {
  if (Math.abs(a.length - b.length) > 2) return 9;
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}
/** Search. Returns { results: entries, note: string|null } */
export function search(q) {
  let words = q.toLowerCase().replace(/[^a-zæøå0-9\s-]/g, ' ').split(/\s+/).filter(Boolean);
  if (!words.length) return { results: [], note: null };
  let note = null;
  words = words.flatMap((w) => {
    if (ALIAS[w]) { if (['greg', 'gregory', 'wimpy', 'heffley', 'rowley'].includes(w)) note = 'I can\'t draw Greg, but here is a funny diary-kid outfit for one of your family!'; if (['harry', 'potter', 'hermione', 'ron', 'weasley', 'dumbledore', 'hagrid', 'snape', 'voldemort'].includes(w)) note = 'I can\'t draw the people from the film, but here is a magic school! Put a wizard robe on anyone in your family.'; return ALIAS[w].split(' '); }
    if (NORSK[w]) return NORSK[w].split(' ');
    return [w];
  });
  const scored = [];
  for (const e of entries()) {
    const tags = `${e.name} ${e.tags}`.toLowerCase().split(/[\s,]+/).filter(Boolean);
    let score = 0;
    for (const w of words) {
      let best = 0;
      for (const t of tags) {
        if (t === w) best = Math.max(best, 3);
        else if (w.length >= 3 && t.startsWith(w)) best = Math.max(best, 2);
        else if (w.length >= 4 && (lev(w, t) <= (w.length >= 7 ? 2 : 1))) best = Math.max(best, 1.5);
        else if (w.length >= 5 && t.length >= 5 && t.includes(w.slice(0, 5))) best = Math.max(best, 1);
      }
      score += best;
    }
    if (e.name.toLowerCase() === words.join(' ')) score += 3;
    if (score > 0 && e.kind === 'scene') score -= 0.5; // places after things, so a tap doesn't swap the backdrop by surprise
    if (score > 0) scored.push([score, e]);
  }
  scored.sort((a, b) => b[0] - a[0]);
  const results = scored.slice(0, 40).map((s) => s[1]);
  if (!results.length) note = 'I don\'t have that one yet. You can draw it with the pencil!';
  return { results, note };
}
export const IDEAS = ['tree', 'house', 'dog', 'castle', 'car', 'cake', 'lion', 'rocket', 'beach', 'school'];
export { thingById };
