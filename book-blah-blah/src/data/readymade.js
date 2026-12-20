// Ready-made comic books that come with the game. Each is built from the
// game's own pieces (backdrops, people, things, speech bubbles), so it can be
// read, and also coloured in, like any book Maya makes herself.
// A ready-made book is added once, next to the player's own books; it never
// changes or replaces them, and a deleted one does not come back by itself.
import { newPage, panels, makePerson, makeThing, makeScene, sizeFor, mouthOf, boxOf, artOf, matrixOf } from '../editor/page.js';
import { layoutBubble } from '../editor/bubbles.js';
import { thingById } from '../art/things.js';
import { saveBook, savePage, uid, flush, state, saveState, allBooks, getPage } from '../db.js';
import { isNb } from '../i18n/index.js';

// One page: layout, narration, and panels. In a panel:
//   bg: backdrop; things: [id, x, size, y]; people: [who, x, pose, face, flip, size, y]
//   say: [who, { en, nb }, style, { x, y }]; caption: { en, nb }; sfx: [text, x, y]
// x and y are fractions of the panel; people stand on the bottom unless y is given.
const t = (en, nb) => ({ en, nb });
export const LIONKING = {
  id: 'lionking',
  // version 2: the school is Mellom-nes Skole. Older copies on a shelf get these words fixed (and nothing else).
  version: 2, fixes: [['Mellon-nes skole', 'Mellom-nes Skole']],
  title: t('Maya in the Pride Lands', 'Maya i Løvenes rike'),
  author: 'Maya',
  cast: { hero: 'maya', friend: 'celine', pet: null },
  world: 'f-lionking',
  cover: { bg: 'pride-rock', people: [['lk-timon', 0.12, 'wave', 'laugh', false, 1.1], ['lk-simba', 0.72, 'stand', 'happy', true, 0.9], ['maya', 0.42, 'cheer', 'laugh', false, 1.05], ['lk-pumbaa', 0.86, 'stand', 'laugh', true, 0.8]] },
  end: { bg: 'pride-rock', people: [['celine', 0.14, 'wave', 'laugh', false, 0.9], ['maya', 0.32, 'wave', 'laugh', false, 0.9], ['lk-simba', 0.56, 'stand', 'laugh', true, 0.8], ['lk-timon', 0.76, 'wave', 'laugh', true, 0.9], ['lk-pumbaa', 0.88, 'stand', 'laugh', true, 0.7]] },
  pages: [
    { layout: 'two', narr: t('One day, Maya and Celine were walking home from Mellom-nes Skole. It was dark.', 'En dag gikk Maya og Celine hjem fra Mellom-nes Skole. Det var mørkt.'),
      panels: [
        { bg: 'night', things: [['school', 0.14, 0.9]], people: [['celine', 0.42, 'stand', 'scared'], ['maya', 0.72, 'point', 'happy', true]],
          say: [['celine', t('It\'s so dark today!', 'Det er så mørkt i dag!')], ['maya', t('Let\'s take a different way home!', 'Vi tar en annen vei hjem!')]] },
        { bg: 'forest', things: [['tree-pine', 0.08, 1.1], ['tree-pine', 0.93, 1.2], ['moon', 0.85, 0.5]], people: [['celine', 0.32, 'stand', 'scared'], ['maya', 0.66, 'stand', 'surprised', true]],
          say: [['celine', t('Maya... where are we?', 'Maya... hvor er vi?')], ['maya', t('I think we are lost!', 'Jeg tror vi har gått oss vill!')]] },
      ] },
    { layout: 'two', narr: t('Maya found a cave and went inside to look.', 'Maya fant en hule og gikk inn for å se.'),
      panels: [
        { bg: 'forest', things: [['cave', 0.68, 1.25], ['tree-pine', 0.06, 1.1]], people: [['maya', 0.28, 'point', 'surprised']],
          say: [['maya', t('Look, a cave! What is inside?', 'Se, en hule! Hva er det der inne?')]] },
        { bg: 'cave', people: [['maya', 0.3, 'run', 'scared', false, 0.85]],
          say: [['maya', t('Hello? Is anybody there?', 'Hallo? Er det noen her?'), 'whisper'], ['maya', t('There is light on the other side!', 'Det er lys på den andre siden!'), 'think']], sfx: [['DRIP', 0.84, 0.7]] },
      ] },
    { layout: 'one', narr: t('On the other side of the cave was... the Pride Lands!', 'På den andre siden av hula var... Løvenes rike!'),
      panels: [
        { bg: 'pride-rock', things: [['tree-acacia', 0.2, 1.1], ['cave', 0.05, 0.6], ['giraffe', 0.66, 0.6, 0.78], ['birds', 0.4, 0.6]], people: [['maya', 0.32, 'cheer', 'surprised', false, 1.2]],
          say: [['maya', t('WOW! This is the Pride Lands!', 'WOW! Dette er Løvenes rike!'), 'shout']] },
      ] },
    { layout: 'two', narr: t('Then Timon and Pumbaa came along.', 'Så kom Timon og Pumbaa.'),
      panels: [
        { bg: 'savanna', people: [['maya', 0.2, 'stand', 'happy'], ['lk-timon', 0.55, 'stand', 'surprised', true], ['lk-pumbaa', 0.8, 'stand', 'surprised', true]],
          say: [['lk-timon', t('What is this thing?', 'Hva er dette for noe?')], ['lk-pumbaa', t('Who are you?', 'Hvem er du?')]] },
        { bg: 'savanna', people: [['maya', 0.2, 'wave', 'happy'], ['lk-timon', 0.55, 'point', 'laugh', true], ['lk-pumbaa', 0.8, 'stand', 'laugh', true]],
          say: [['maya', t('I\'m Maya. I am a human!', 'Jeg er Maya. Jeg er et menneske!')], ['lk-timon', t('Ha ha! It\'s just a monkey wearing clothes!', 'Ha ha! Det er bare en ape med klær på!')], ['lk-pumbaa', t('A monkey!', 'En ape!')]] },
      ] },
    { layout: 'two', narr: t('Timon and Pumbaa did not believe her.', 'Timon og Pumbaa trodde henne ikke.'),
      panels: [
        { bg: 'savanna', people: [['maya', 0.2, 'stand', 'angry'], ['lk-timon', 0.55, 'point', 'happy', true], ['lk-pumbaa', 0.8, 'stand', 'laugh', true]],
          say: [['maya', t('I am NOT a monkey!', 'Jeg er IKKE en ape!'), 'shout'], ['lk-timon', t('Okay, then do something!', 'Ok, gjør noe da!')]] },
        { bg: 'savanna', caption: t('Maya is really good at gymnastics...', 'Maya er kjempeflink i turn...'), things: [['tree-acacia', 0.32, 1.5]], people: [['maya', 0.3, 'cheer', 'laugh', false, 0.9, 0.62], ['lk-timon', 0.62, 'stand', 'surprised', true], ['lk-pumbaa', 0.84, 'stand', 'laugh', true]],
          say: [['lk-pumbaa', t('Surely that\'s a monkey. I told you!', 'Det ER en ape. Hva var det jeg sa!')]], sfx: [['WHEE!', 0.12, 0.42]] },
      ] },
    { layout: 'two', narr: t('Nobody in the Pride Lands knew what a human was.', 'Ingen i Løvenes rike visste hva et menneske var.'),
      panels: [
        { bg: 'savanna', people: [['maya', 0.2, 'stand', 'surprised'], ['lk-timon', 0.55, 'point', 'happy', true], ['lk-pumbaa', 0.8, 'stand', 'happy', true]],
          say: [['lk-timon', t('Nobody here knows what a human is.', 'Ingen her vet hva et menneske er.')], ['lk-pumbaa', t('You have to come to our king!', 'Bli med til kongen vår!')]] },
        { bg: 'pride-rock', caption: t('So they took Maya to Pride Rock.', 'Så tok de Maya med til Pride Rock.'), people: [['lk-pumbaa', 0.16, 'run', 'happy'], ['lk-timon', 0.36, 'run', 'happy', false], ['maya', 0.52, 'run', 'happy']] },
      ] },
    { layout: 'two', narr: t('At Pride Rock they met the king: Simba!', 'På Pride Rock møtte de kongen: Simba!'),
      panels: [
        { bg: 'pride-rock', people: [['lk-simba', 0.3, 'stand', 'surprised'], ['maya', 0.74, 'wave', 'happy', true]],
          say: [['lk-simba', t('Hey, who are you?', 'Hei, hvem er du?')], ['maya', t('I am a human!', 'Jeg er et menneske!')]] },
        { bg: 'pride-rock', people: [['lk-simba', 0.26, 'stand', 'surprised'], ['lk-timon', 0.62, 'point', 'happy', true], ['lk-pumbaa', 0.84, 'stand', 'laugh', true]],
          say: [['lk-simba', t('A WHO man? What is a who man?', 'En menne-SKJE? Er du en skje?')], ['lk-timon', t('She is just a monkey!', 'Hun er bare en ape!')], ['lk-pumbaa', t('She\'s lying! She\'s lying!', 'Hun lyver! Hun lyver!')]] },
      ] },
    { layout: 'two', narr: t('Then Kiara and Kion came.', 'Så kom Kiara og Kion.'),
      panels: [
        { bg: 'pride-rock', people: [['maya', 0.22, 'point', 'laugh'], ['lk-kiara', 0.6, 'stand', 'happy', true], ['lk-kion', 0.84, 'stand', 'happy', true]],
          say: [['maya', t('Hey, there are Kiara and Kion!', 'Hei, der er Kiara og Kion!')], ['lk-kiara', t('Hi!', 'Hei!')]] },
        { bg: 'pride-rock', people: [['lk-simba', 0.28, 'stand', 'angry'], ['maya', 0.74, 'stand', 'happy', true]],
          say: [['lk-simba', t('How do you know my kids\' names?', 'Hvordan vet du hva barna mine heter?')], ['maya', t('I watch you on TV! I watched the movie so many times.', 'Jeg ser dere på TV! Jeg har sett filmen kjempemange ganger.')]] },
      ] },
    { layout: 'two', narr: t('Simba did not know what a TV was.', 'Simba visste ikke hva en TV var.'),
      panels: [
        { bg: 'pride-rock', things: [['tv', 0.52, 0.55, 0.5]], people: [['lk-simba', 0.24, 'stand', 'surprised'], ['maya', 0.76, 'point', 'happy', true]],
          say: [['lk-simba', t('What is a TV? What are you talking about?', 'Hva er en TV? Hva snakker du om?')], ['maya', t('A TV is this thing on the wall.', 'En TV er en sånn ting på veggen.')]] },
        { bg: 'pride-rock', things: [['lizard', 0.55, 0.5, 0.75]], people: [['lk-simba', 0.28, 'stand', 'angry'], ['maya', 0.78, 'stand', 'scared', true]],
          say: [['lk-simba', t('I am a great king! Are you saying I live on a wall? I\'m not a lizard!', 'Jeg er en stor konge! Bor jeg på en vegg, eller? Jeg er ikke en øgle!'), 'shout']] },
      ] },
    { layout: 'two', narr: t('Maya tried to explain.', 'Maya prøvde å forklare.'),
      panels: [
        { bg: 'pride-rock', people: [['lk-simba', 0.2, 'stand', 'surprised'], ['maya', 0.84, 'point', 'happy', true]],
          say: [['maya', t('No, no, no! I turn on the TV, go to Disney, search for Lion King, and there you are on the TV!', 'Nei, nei! Jeg skrur på TV-en, går inn på Disney og søker på Løvenes konge. Og der er du!')]] },
        { bg: 'pride-rock', people: [['lk-simba', 0.26, 'stand', 'angry'], ['lk-timon', 0.62, 'stand', 'scared', true], ['lk-pumbaa', 0.84, 'stand', 'scared', true]],
          say: [['lk-simba', t('This monkey is crazy! Take it out of the Pride Lands!', 'Denne apen er helt sprø! Få den ut av Løvenes rike!'), 'shout'], ['lk-timon', t('Yes, Your Majesty!', 'Ja, Deres Majestet!')]] },
      ] },
    { layout: 'two', narr: t('On the way back, they met Rafiki. Rafiki is very wise.', 'På veien tilbake møtte de Rafiki. Rafiki er veldig klok.'),
      panels: [
        { bg: 'savanna', things: [['tree-baobab', 0.9, 1.2]], people: [['lk-rafiki', 0.26, 'wave', 'happy'], ['maya', 0.7, 'stand', 'surprised', true]],
          say: [['lk-rafiki', t('Hey Maya, I know who you are.', 'Hei, Maya. Jeg vet hvem du er.')]] },
        { bg: 'savanna', things: [['tree-baobab', 0.9, 1.2]], people: [['lk-rafiki', 0.2, 'stand', 'happy'], ['maya', 0.72, 'stand', 'sad', true]],
          say: [['maya', t('Rafiki! I told Simba I\'m a human and I watch them on TV. They don\'t believe me!', 'Rafiki! Jeg sa til Simba at jeg er et menneske, og at jeg ser dem på TV. De tror meg ikke!')]] },
      ] },
    { layout: 'two', narr: t('Rafiki knows everything.', 'Rafiki vet alt.'),
      panels: [
        { bg: 'savanna', things: [['tree-baobab', 0.9, 1.2]], people: [['lk-rafiki', 0.16, 'stand', 'happy'], ['maya', 0.76, 'stand', 'happy', true]],
          say: [['lk-rafiki', t('I know, my child. That is how it is. These are different worlds.', 'Jeg vet det, mitt barn. Sånn er det. Dette er forskjellige verdener.')], ['lk-rafiki', t('How did you end up in this world?', 'Hvordan havnet du i denne verdenen?')]] },
        { bg: 'savanna', things: [['tree-baobab', 0.9, 1.2]], people: [['lk-rafiki', 0.2, 'stand', 'happy'], ['maya', 0.76, 'point', 'happy', true]],
          say: [['maya', t('I was walking home from school with Celine. Then I went into a cave.', 'Jeg gikk hjem fra skolen med Celine. Så gikk jeg inn i en hule.')]] },
      ] },
    { layout: 'two', narr: t('Far away, Maya saw Celine. Then her telefonklokka rang. It was Mommy!', 'Langt borte så Maya Celine. Så ringte telefonklokka. Det var Mommy!'),
      panels: [
        { bg: 'savanna', things: [['phone-watch', 0.56, 0.75, 0.62]], people: [['maya', 0.34, 'wave', 'surprised'], ['celine', 0.9, 'wave', 'happy', true, 0.5]],
          say: [['maya', t('Look, it\'s Celine!', 'Se, det er Celine!')]], sfx: [['RING RING!', 0.76, 0.6]] },
        { bg: 'kitchen', people: [['karen', 0.3, 'point', 'surprised']], say: [['karen', t('Hey, where are you? Aren\'t you supposed to be home by now?', 'Hei, hvor er du? Skulle ikke du vært hjemme nå?')]] },
      ] },
    { layout: 'two', narr: t('Maya answered her telefonklokka.', 'Maya svarte i telefonklokka.'),
      panels: [
        { bg: 'savanna', people: [['maya', 0.3, 'wave', 'happy']], say: [['maya', t('I\'m coming! I\'m on my way!', 'Jeg kommer! Jeg er på vei!')]] },
        { bg: 'kitchen', things: [['table', 0.82, 0.9]], people: [['karen', 0.3, 'stand', 'surprised']], say: [['karen', t('Where are you exactly?', 'Hvor er du egentlig?')]] },
      ] },
    { layout: 'two', narr: t('Maya told Mommy the truth.', 'Maya fortalte Mommy sannheten.'),
      panels: [
        { bg: 'pride-rock', people: [['maya', 0.3, 'cheer', 'laugh']], say: [['maya', t('In the Pride Lands!', 'I Løvenes rike!'), 'shout']] },
        { bg: 'kitchen', people: [['karen', 0.24, 'stand', 'angry']], say: [['karen', t('Oh my God, Maya! You are just going crazy because you keep watching Lion King!', 'Herregud, Maya! Du har blitt helt tullete fordi du ser på Løvenes konge hele tiden!')]] },
      ] },
    { layout: 'two', narr: t('Mommy did not believe her either.', 'Mommy trodde ikke på henne heller.'),
      panels: [
        { bg: 'kitchen', people: [['karen', 0.24, 'point', 'angry']], say: [['karen', t('Please just come here. Stop talking all this nonsense!', 'Bare kom hjem nå. Slutt å snakke tull!')]] },
        { bg: 'savanna', people: [['maya', 0.3, 'stand', 'sad']], say: [['maya', t('All right... I can\'t explain this to you.', 'Greit... Jeg kan ikke forklare dette for deg.')]] },
      ] },
    { layout: 'one', narr: t('Celine found Maya. They walked back through the cave together and went home.', 'Celine fant Maya. De gikk tilbake gjennom hula sammen og gikk hjem.'),
      panels: [
        { bg: 'savanna', things: [['cave', 0.76, 1.3], ['tree-acacia', 0.12, 1]], people: [['celine', 0.28, 'wave', 'laugh'], ['maya', 0.5, 'stand', 'laugh', true]],
          say: [['celine', t('Maya! There you are!', 'Maya! Der er du!'), 'shout'], ['maya', t('Come on, let\'s go home!', 'Kom, vi går hjem!')]] },
      ] },
  ],
};

/** Where a character's face is on the page (the animals know theirs; for people, the top of the figure). */
export function headOf(o, page) {
  const a = artOf(o, page); const x = boxOf(o, page);
  if (a && a.faceBox) { const m = matrixOf(o, page); const f = a.faceBox; const pts = [[f.x, f.y], [f.x + f.w, f.y], [f.x, f.y + f.h], [f.x + f.w, f.y + f.h]].map(([px, py]) => m.transformPoint(new DOMPoint(px, py))); return { x0: Math.min(...pts.map((p) => p.x)), x1: Math.max(...pts.map((p) => p.x)), y0: Math.min(...pts.map((p) => p.y)), y1: Math.max(...pts.map((p) => p.y)) }; }
  return { x0: x.x0, x1: x.x1, y0: x.y0, y1: x.y0 + (x.y1 - x.y0) * 0.4 };
}
/** Find the best place for a speech bubble: covering no character (above all no face), no other
 *  bubble and no important thing; near whoever says it, high in the panel, and in reading order
 *  (each bubble to the right of or below the one before). `want` is an optional preferred spot. */
function placeBubble(page, b, speaker, want = null) {
  const P = panels(page)[b.panel]; const L = layoutBubble(b);
  const inPanel = (o) => o.panel === b.panel;
  const people = page.objects.filter((o) => o.t === 'person' && inPanel(o)).map((o) => ({ box: boxOf(o, page), head: headOf(o, page) }));
  const things = page.objects.filter((o) => o.t === 'thing' && inPanel(o) && thingById(o.item) && !['sky', 'nature'].includes(thingById(o.item).cat)).map((o) => boxOf(o, page));
  const bubbles = page.objects.filter((o) => o.t === 'bubble' && inPanel(o)).map((o) => ({ o, box: boxOf(o, page) }));
  const prev = bubbles.filter((x) => x.o.style !== 'sfx').slice(-1)[0];
  const over = (a, c) => Math.max(0, Math.min(a.x1, c.x1) - Math.max(a.x0, c.x0)) * Math.max(0, Math.min(a.y1, c.y1) - Math.max(a.y0, c.y0));
  const area = L.w * L.h; const m = speaker ? mouthOf(speaker, page) : [P.x + P.w / 2, P.y];
  // a speaker on the left gets the left of the panel, one on the right the right, so two bubbles fit side by side
  const sb = speaker ? boxOf(speaker, page) : null; const sx = sb ? (sb.x0 + sb.x1) / 2 : m[0];
  const xs = page.objects.filter((o) => o.t === 'person' && inPanel(o)).map((o) => { const q = boxOf(o, page); return (q.x0 + q.x1) / 2; });
  const leftmost = sb && xs.every((v) => v >= sx - 1); const rightmost = sb && xs.every((v) => v <= sx + 1);
  const side = leftmost && sx < P.x + P.w * 0.5 ? P.x + L.w / 2 + 8 : rightmost && sx > P.x + P.w * 0.5 ? P.x + P.w - L.w / 2 - 8 : m[0];
  const px = want ? P.x + P.w * want.x : speaker ? side : m[0]; const py = want ? P.y + P.h * want.y : P.y;
  let best = null;
  for (let y = P.y + L.h / 2 + 8; y <= P.y + P.h - L.h / 2 - 8; y += 10) {
    for (let x = P.x + L.w / 2 + 8; x <= P.x + P.w - L.w / 2 - 8; x += 8) {
      const r = { x0: x - L.w / 2, x1: x + L.w / 2, y0: y - L.h / 2, y1: y + L.h / 2 };
      let cost = 0; let faces = 0; let hits = 0; let body = 0;
      for (const q of people) { const f = over(r, q.head); const bo = over(r, q.box); faces += f; body = Math.max(body, bo / ((q.box.x1 - q.box.x0) * (q.box.y1 - q.box.y0))); cost += (f * 40 + bo * 12) / area; }
      for (const q of bubbles) hits += over(r, { x0: q.box.x0 - 5, x1: q.box.x1 + 5, y0: q.box.y0 - 5, y1: q.box.y1 + 5 });
      for (const q of things) cost += (over(r, q) * 3) / area;
      cost += (Math.abs(x - px) / P.w) * 1.2 + (Math.abs(y - (want ? py : P.y + L.h / 2)) / P.h) * 1.5;
      if (speaker && r.y0 > m[1]) cost += 1.5; // better above the speaker's mouth
      if (prev && prev.o.style !== 'caption') { // keep reading order: after the bubble before, to its right or below it
        const sameRow = Math.abs(y - prev.o.y) < (L.h + (prev.box.y1 - prev.box.y0)) / 2;
        if ((sameRow && x < prev.o.x) || (!sameRow && y < prev.o.y)) cost += 6;
      }
      // never on top of another bubble, then never over a face, then the cheapest
      cost += (hits > 0 ? 1e6 : 0) + (faces / area > 0.004 ? 1e3 : 0) + (body > 0.04 ? 1e2 : 0);
      if (!best || cost < best.cost) best = { cost, x, y };
    }
  }
  b.x = best.x; b.y = best.y;
}

/** Make the book and its pages from a ready-made story, in the player's language. */
export function buildBook(spec, lang = isNb() ? 'nb' : 'en') {
  const L = (v) => (v && typeof v === 'object' ? v[lang] || v.en : v || '');
  const now = Date.now();
  const book = { id: uid('b'), kind: 'comic', title: L(spec.title), story: 'own', world: spec.world, castIds: { ...spec.cast }, length: spec.pages.length, pages: [], cast: {}, thingColours: {}, paper: 'plain', authorName: spec.author, created: now, updated: now, lastPage: 0, sequelOf: null, usedCards: [], published: now, readyMade: spec.id, rmVersion: spec.version || 1, lang };
  const out = [];
  const fillPanel = (page, pi, pn) => {
    const P = panels(page)[pi];
    page.objects.push(makeScene(pn.bg, pi));
    const kt = sizeFor(page, pi, 'thing');
    for (const [id, x, size = 1, y = null] of pn.things || []) {
      const th = thingById(id); if (!th) continue;
      const yy = y != null ? P.y + P.h * y : th.cat === 'sky' ? P.y + P.h * 0.3 : P.y + P.h * 0.94;
      page.objects.push(makeThing(id, P.x + P.w * x, yy, kt * size, pi, book));
    }
    const kp = sizeFor(page, pi, 'person') * (page.layout === 'one' ? 0.7 : page.layout === 'three' && pi > 0 ? 0.8 : 0.74);
    // lots of words in a picture: draw the characters a little smaller so the words fit above them
    const words = (pn.say || []).reduce((n, x) => n + L(x[1]).length, 0) + (pn.caption ? L(pn.caption).length : 0);
    const roomy = words > 55 ? 0.82 : words > 35 ? 0.9 : 1;
    const people = {};
    for (const [who, x, pose = 'stand', face = 'happy', flip = false, size = 1, y = null] of pn.people || []) {
      const o = makePerson(who, P.x + P.w * x, P.y + P.h * (y != null ? y : 0.97), kp * size * roomy, pi, { pose, face, flip });
      page.objects.push(o); people[who] = o;
    }
    if (pn.caption) { const b = { id: uid('o'), t: 'bubble', style: 'caption', text: L(pn.caption), speaker: null, x: 0, y: 0, panel: pi, k: 1.3 }; placeBubble(page, b, null, { x: 0, y: 0 }); page.objects.push(b); }
    for (const [text, x, y] of pn.sfx || []) page.objects.push({ id: uid('o'), t: 'bubble', style: 'sfx', text, speaker: null, x: P.x + P.w * x, y: P.y + P.h * y, panel: pi, colour: '#ffc94a' });
    const n = (pn.say || []).length;
    for (const [i, [who, text, style = 'speech', at = null]] of (pn.say || []).entries()) {
      const sp = people[who] || null;
      const b = { id: uid('o'), t: 'bubble', style, text: L(text), speaker: sp ? sp.id : null, x: 0, y: 0, panel: pi, k: 1.3, ...((pn.say || []).length === 1 && !pn.caption ? { wide: true } : {}) };
      // two or more speakers: start the bubbles in a row across the top, in the order they speak
      placeBubble(page, b, sp, at || (n > 1 ? { x: (i + 0.5) / n, y: 0 } : null));
      page.objects.push(b);
    }
  };
  for (const sp of spec.pages) {
    const page = newPage(book.id, sp.layout); page.narration.text = L(sp.narr); page.done = true;
    page.plan = { text: L(sp.narr), card: { own: true, text: L(sp.narr), narr: L(sp.narr) }, rec: null };
    sp.panels.forEach((pn, pi) => fillPanel(page, pi, pn));
    book.pages.push(page.id); out.push(page);
  }
  // the cover and The End
  const cv = newPage(book.id, 'cover'); cv.title = { text: book.title, colour: '#ffc94a' }; cv.done = true;
  const pic = (page, spec2) => {
    const P = panels(page)[0]; page.objects.push(makeScene(spec2.bg, 0)); const k = P.h / 900;
    for (const [who, x, pose, face, flip = false, size = 1] of spec2.people) page.objects.push(makePerson(who, P.x + P.w * x, P.y + P.h * 0.98, k * size, 0, { pose, face, flip }));
  };
  pic(cv, spec.cover); book.cover = cv.id; out.push(cv);
  const end = newPage(book.id, 'end'); end.done = true; pic(end, spec.end); book.endPage = end.id; out.push(end);
  return { book, pages: out };
}

const READY = [LIONKING];
/** Add the ready-made books this player does not have yet (once each). force: add again. */
export async function addReadyMade({ force = false, only = null } = {}) {
  const S = state(); S.readyMade = S.readyMade || {};
  const books = await allBooks(); const added = [];
  for (const spec of READY) {
    // fix the words in an older copy of this book (only its text: any colouring stays)
    for (const b of books.filter((x) => x.readyMade === spec.id && (x.rmVersion || 1) < (spec.version || 1))) {
      const fix = (t) => (typeof t === 'string' ? (spec.fixes || []).reduce((a, [from, to]) => a.split(from).join(to), t) : t);
      for (const id of [b.cover, ...(b.pages || []), b.endPage].filter(Boolean)) {
        const pg = await getPage(id); if (!pg) continue;
        if (pg.narration) pg.narration.text = fix(pg.narration.text);
        if (pg.plan) { pg.plan.text = fix(pg.plan.text); if (pg.plan.card) { pg.plan.card.text = fix(pg.plan.card.text); pg.plan.card.narr = fix(pg.plan.card.narr); } }
        for (const o of pg.objects || []) if (o.t === 'bubble') o.text = fix(o.text);
        savePage(pg);
      }
      const keep = b.updated; b.rmVersion = spec.version; saveBook(b); b.updated = keep;
    }
    if (only && spec.id !== only) continue;
    if (!force && (S.readyMade[spec.id] || books.some((b) => b.readyMade === spec.id))) { S.readyMade[spec.id] = S.readyMade[spec.id] || 1; continue; }
    const { book, pages } = buildBook(spec);
    for (const p of pages) savePage(p);
    saveBook(book); S.readyMade[spec.id] = book.id; S.newReady = book.id; added.push(book);
  }
  saveState(); await flush();
  return added;
}
