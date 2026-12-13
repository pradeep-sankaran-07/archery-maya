// Turns Maya's own idea ("Maya rides night bus in London") into a picture:
// a backdrop, the people she names, and the things she mentions.
import { entries } from './library.js';
import { allPeople } from '../art/people.js';
import { thingById } from '../art/things.js';

const STOP = new Set(('a an the and or but to in on at of for with is are was were be been it its they them their he she his her him we us our my me i you your up down out then so very too also this that these those there here one some all ' +
  'go goes going went gone get gets got come comes came see sees saw look looks looking find finds found have has had do does did make makes made take takes took ' +
  'ride rides riding play plays playing walk walks walking run runs running eat eats eating read reads reading sit sits sitting meet meets want wants like likes love loves ' +
  'say says said tell tells told fly flies flying day today night time morning evening big little small new old happy sad together friends friend lots lot ' +
  // the same little words in Norwegian
  'og i på til fra en et ei den det de dem han hun ham henne vi oss jeg meg du deg seg sin sitt sine min mitt mine er var blir ble har hadde med for av om som så da nå her der opp ned inn ut ' +
  'går gikk drar dro kommer kom ser så finner fant leker lekte løper løp spiser spiste sitter satt leser leste møter møtte liker elsker vil skal kan får fikk tar tok sier sa lager laget gjør gjorde ' +
  'flyr fløy kjører kjørte rir red besøker besøkte dag dagen natt natten morgen kveld stor store liten lille små glad glade lei venner venn venninne masse sammen alle noen mange').split(' '));
// where it happens: the first match wins, so specific places come first
const PLACES = [
  [/\blondon\b/, 'city', ['bus-double', 'phone-box'], 'p-london'],
  [/\blofoten\b/, 'fjord', ['rorbu'], 'p-lofoten'],
  [/\boslo\b|\bnorway\b|\bnorge\b|\bfjord/, 'fjord', ['sailboat'], 'p-oslo'],
  [/\bchennai\b|\bindia\b/, 'beach', ['rickshaw'], 'p-chennai'],
  [/\bpalawan\b|\bisland\b|(^|\s)øya?(\s|$)/, 'beach', ['beach-hut'], 'p-palawan'],
  [/\balps\b|\bswitzerland\b|\balpene\b|\bsveits\b/, 'mountains', ['chalet'], 'p-alps'],
  [/\bpotions?\b|\bcauldron|\btrylledrikk|\bgryte/, 'great-hall', ['cauldron', 'potions'], null, 'wizard'],
  [/\bgreat hall\b|\bfeast\b|\bstorsal|\bfest(måltid)?\b/, 'great-hall', ['candles'], null, 'wizard'],
  [/\bhogwarts|\bharry\b|\bhermione|\bdumbledore|\bhagrid|\bdobby|\bwizard|\bwitch|\bmagic school|\bharry potter|\bquidditch|\bspells?\b|\bwands?\b|\bbroom|\btrollmann|\bheks|\btrylle|\bsopelime|\bgalltvort/, 'castle-night', ['wand']],
  [/\blibrar|\bbibliotek/, 'library', ['book']],
  [/\bunder ?water\b|\bunder the sea\b|\bunder vann(et)?\b|\bunder havet\b|\bhavfrue|\bdykk|\bdiv(e|es|ing)\b|\bmermaid/, 'underwater', []],
  [/\bspace\b|\brocket|\bverdensrommet|\brakett|\bplanet|\bpå månen\b|\bplanet|\bastronaut|\bon the moon\b/, 'space', ['rocket']],
  [/\bchristmas|\bsanta\b|\bjul|\bnissen?\b|\bjulenissen?\b/, 'xmas-room', ['xmas-tree']],
  [/\bschool\b|\bclass(room)?\b|\bteacher|\bskolen?\b|\bklasse(rommet)?\b|\blærer/, 'classroom', []],
  [/\bbeach|\bseaside|\bswim|\bstrand|\bbade|\bbader\b|\bsvømme/, 'beach', []],
  [/\bjungle|\bwaterfall|\briver\b|\bjungel|\bfoss(en)?\b|\belv(a|en)?\b/, 'jungle', []],
  [/\bforest|\bwoods?\b|\bcamping|\bcamp\b|\bskog|\btelttur/, 'forest', []],
  [/\bfarm|\btractor|\bbarn\b|\bgård(en)?\b|\btraktor|\blåve/, 'farm', []],
  [/\bcircus|\bclown|\bsirkus|\bklovn/, 'circus', []],
  [/\bconcert|\bband\b|\bstage\b|\bsing(s|ing)?\b|\bkonsert|\bscenen?\b|\bsynge|\bsynger\b/, 'concert', []],
  [/\bice ?rink|\bskat(e|es|ing)|\bhockey|\bskøyte/, 'icerink', []],
  [/\bdesert|\bagrabah|\baladdin|\børken/, 'desert', []],
  [/\bsavanna|\bafrica|\bpride lands?\b|\bsavanne|\bafrika|\bløvenes/, 'savanna', []],
  [/\bsnow|\bski(ing)?\b|\bwinter|\bsledg|\bsnø|\bvinter|\bake(brett)?\b|\baker\b|\bskitur/, 'snow', []],
  [/\bmountain|\bhik(e|ing)|\bhills?\b|\bfjell|\bfjelltur|\bbakke/, 'mountains', []],
  [/\bshop(ping)?\b|\bstore\b|\bsupermarket|\bgrocer|\bmarket\b|\bbutikk|\bhandle|\bhandler\b|\bmarked/, 'shopinside', []],
  [/\bkitchen|\bcook|\bbak(e|es|ing)\b|\bbreakfast|\bdinner|\blunch\b|\bkjøkken|\blager mat\b|\bbaker\b|\bbake\b|\bfrokost|\bmiddag|\blunsj/, 'kitchen', ['table']],
  [/\bbed(room)?\b|\bsleep|\bwake|\bpyjama|\bpajama|\bsoverom|\bseng(a|en)?\b|\bsover\b|\bsove\b|\bvåkner/, 'bedroom', ['bed']],
  [/\barcher|\bbow and arrow|\btarget|\bbueskyting|\bpil og bue/, 'range', ['target']],
  [/\bbuild(ing)? (a )?house|\bbuilding site|\bcrane\b/, 'site', []],
  [/\bpark(en)?\b|\bplayground|\bswings?\b|\bslide\b|\bpicnic|\blekeplass|\bhuske|\bsklie|\bpiknik/, 'park', []],
  [/\bstadium|\bfootball (match|game)|\bmatch\b|\bsoccer|\bscores? a goal|\bstadion|\bfotballkamp|\bkamp(en)?\b|\bscorer\b/, 'stadium', ['goal', 'football']],
  [/\bfootball\b|\bfotball\b/, 'park', ['football']],
  [/\bcity\b|\btown\b|\bstreet|\bbus\b|\btaxi|\bcar\b|\btrain\b|\bbyen?\b|\bgata?\b|\bbuss(en)?\b|\bbil(en)?\b|\btog(et)?\b|\btrikk/, 'city', []],
  [/\bhome\b|\bhouse\b|\bliving room|\bsofa\b|\bhjemme\b|\bhjem\b|\bhuset?\b|\bstua\b|\bstue/, 'bedroom', []],
];
const NICK = { far: 'pradeep', mor: 'karen', bestemor: 'paati', farmor: 'paati', mormor: 'paati', bestefar: 'thatha', farfar: 'thatha', morfar: 'thatha', hund: 'benji', hunden: 'benji', valp: 'benji', valpen: 'benji', julenissen: 'x-santa', nissen: 'x-nisse', læreren: 'x-teacher', dad: 'pradeep', daddy: 'pradeep', papa: 'pradeep', pappa: 'pradeep', mum: 'karen', mummy: 'karen', mom: 'karen', mommy: 'karen', mamma: 'karen', granny: 'paati', grandma: 'paati', grandpa: 'thatha', grandad: 'thatha', dog: 'benji', puppy: 'benji', santa: 'x-santa', headmaster: 'x-wizard', harry: 'hp-harry', hermione: 'hp-hermione', ron: 'hp-ron', ginny: 'hp-ginny', neville: 'hp-neville', luna: 'hp-luna', draco: 'hp-draco', dumbledore: 'hp-dumbledore', mcgonagall: 'hp-mcgonagall', snape: 'hp-snape', hagrid: 'hp-hagrid', voldemort: 'hp-voldemort', dobby: 'hp-dobby', elf: 'x-elf', teacher: 'x-teacher', baby: 'x-baby' };
const POSE = [[/\bread|\bsit|\beat|\bsleep|\bdraw|\bwrit|\bleser|\bsitter|\bspiser|\bsover|\btegner|\bskriver/, 'sit'], [/\brun|\bplay|\bchase|\brace|\bhurr|\bescape|\bløper|\bleker|\bspiller|\bjager|\brømmer/, 'run'], [/\bdanc|\bjump|\bcheer|\bparty|\bwin|\bcelebrat|\bhooray|\bscore|\bdanser|\bhopper|\bjubler|\bfest|\bvinner|\bfeirer|\bhurra/, 'cheer'], [/\bpoint|\blook|\bfind|\bsee|\bsearch|\bpeker|\bser\b|\bfinner|\bleter/, 'point'], [/\bhello|\bwave|\bmeet|\bbye|\bhei\b|\bvinker|\bmøter|\bha det/, 'wave']];
const FACE = [[/\bsad|\bcr(y|ies|ying)|\blost\b|\bmiss|\blei seg|\bgråter|\btrist|\bsavner|\bmistet|\bborte\b/, 'sad'], [/\bscar|\bafraid|\bmonster|\bghost|\bspooky|\bredd|\bskummel|\bspøkelse/, 'scared'], [/\bangry|\bcross\b|\bmad\b|\bgrump|\bsint|\bsur\b/, 'angry'], [/\bsurpris|\bwow\b|\bamazing|\bmagic|\boverrask|\butrolig|\bmagisk/, 'surprised'], [/\blaugh|\bfunny|\bsilly|\bjoke|\bler\b|\bmorsom|\btullete|\bvits|\bgiggl/, 'laugh']];

/** A scene spec (like a story card's) from her words. names: { hero, friend, pet, heroId, friendId, petId } */
export function sceneFromWords(text, names, fallbackBg = 'park') {
  const t = ` ${String(text).toLowerCase().replace(/[^a-zæøå0-9\s'-]/g, ' ')} `;
  const place = PLACES.find(([re]) => re.test(t));
  let bg = place ? place[1] : fallbackBg;
  if (/\bnight\b|\bdark\b|\bnatt|\bkveld(en)?\b|\bmørkt?\b/.test(t) && ['city', 'street', 'park'].includes(bg)) bg = 'night';
  // people she names (the family, extras, or a nickname like "dad")
  const found = [];
  const at = (re) => { const m = re.exec(t); return m ? m.index : -1; };
  for (const p of allPeople()) { const i = at(new RegExp(`\\b${p.name.toLowerCase().replace(/[^a-z ]/g, '')}\\b`)); if (i >= 0) found.push([i, p.id]); }
  for (const [w, id] of Object.entries(NICK)) { const i = at(new RegExp(`\\b${w}s?\\b`)); if (i >= 0) found.push([i, id]); }
  const who = [];
  for (const [, id] of found.sort((a, b) => a[0] - b[0])) if (!who.includes(id)) who.push(id);
  if (/\bfriends?\b/.test(t) && names.friendId && !who.includes(names.friendId)) who.push(names.friendId);
  if (!who.length && names.heroId) who.push(names.heroId);
  const pose = (POSE.find(([re]) => re.test(t)) || [0, 'stand'])[1];
  const face = (FACE.find(([re]) => re.test(t)) || [0, 'happy'])[1];
  // things she mentions
  const things = place ? [...place[2]] : [];
  if (/\bnight\b|\bdark\b|\bstars?\b|\bmoon\b|\bnatt|\bkveld(en)?\b|\bstjerne|\bmånen?\b/.test(t)) { if (!things.includes('moon')) things.push('moon'); things.push('star'); }
  const nameWords = new Set(allPeople().flatMap((p) => p.name.toLowerCase().split(/\s+/)));
  const words = t.split(/\s+/).filter((w) => w.length > 2 && !STOP.has(w) && !nameWords.has(w) && !NICK[w]);
  const ents = entries().filter((e) => e.kind === 'thing');
  for (const w of words) {
    if (things.length >= 5) break;
    if (place && place[0].test(` ${w} `)) continue; // the place word already chose the backdrop and its things
    const single = w.replace(/(es|s)$/, ''); const nbSingle = w.replace(/(ene|er|en|et|a)$/, '');
    const hit = ents.find((e) => e.name.toLowerCase() === w || e.name.toLowerCase() === single) ||
      ents.find((e) => e.tags.toLowerCase().split(/[\s,]+/).some((x) => x.length > 2 && x === nbSingle)) ||
      ents.find((e) => e.tags.toLowerCase().split(/[\s,]+/).some((x) => x.length > 3 && w.startsWith(x) && w.length - x.length <= 2)) ||
      ents.find((e) => e.name.toLowerCase().split(/\s+/).some((x) => x === w || x === single)) ||
      ents.find((e) => e.tags.toLowerCase().split(/[\s,]+/).some((x) => x === w || x === single));
    if (hit && !things.includes(hit.id) && !things.some((x) => x.split('-').includes(hit.id))) things.push(hit.id);
  }
  if (bg === 'castle-night') for (let i = things.length - 1; i >= 0; i--) if (['castle', 'magic-castle'].includes(things[i])) things.splice(i, 1); // the backdrop is the castle
  // lay them out: people across the middle, things at the sides
  const n = who.length; const p = who.slice(0, 4).map((id, i) => [id, pose, face, n === 1 ? 0.45 : 0.28 + (i * 0.44) / Math.max(1, Math.min(4, n) - 1), false]);
  const ground = things.filter((id) => thingById(id) && thingById(id).cat !== 'sky'); const sky = things.filter((id) => thingById(id) && thingById(id).cat === 'sky');
  const spots = [0.12, 0.86, 0.66, 0.3];
  const tt = [...ground.slice(0, 3).map((id, i) => [id, spots[i], 0.9]), ...sky.slice(0, 2).map((id, i) => [id, i ? 0.62 : 0.82, 0.6])];
  // dressing up: at the magic school everyone wears a robe
  const outfit = (place && place[4]) || (/\bwizards?\b|\bwitch|\bhogwarts|\bharry potter|\bmagic school|\bquidditch/.test(t) ? 'wizard' : undefined);
  return { bg, p, t: tt, outfit, world: place && place[3] ? place[3] : null };
}
