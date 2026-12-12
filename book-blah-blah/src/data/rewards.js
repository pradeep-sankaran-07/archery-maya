// Stickers, trophies and what they unlock. Stickers are colourful (a treat
// next to the black-and-white pages) and can be stuck on pages and covers.
import { state, saveState } from '../db.js';

export const STICKERS = [
  // making
  { id: 'first-page', emoji: '📄', name: 'First page', how: 'Finish your first page' },
  { id: 'first-bubble', emoji: '💬', name: 'Chatterbox', how: 'Make someone talk' },
  { id: 'think', emoji: '💭', name: 'Big thinker', how: 'Use a thought bubble' },
  { id: 'shout', emoji: '📢', name: 'Loud!', how: 'Make someone shout' },
  { id: 'sfx', emoji: '💥', name: 'Kapow!', how: 'Add a sound word' },
  { id: 'caption', emoji: '🗒️', name: 'Narrator', how: 'Add a caption box' },
  { id: 'closeup', emoji: '🔍', name: 'Close-up', how: 'Make someone really big' },
  { id: 'crowd', emoji: '👨‍👩‍👧‍👦', name: 'Full house', how: 'Put 5 people on one page' },
  { id: 'rainbow', emoji: '🌈', name: 'Rainbow page', how: 'Use 8 colours on one page' },
  { id: 'tidy', emoji: '✨', name: 'Neat colouring', how: 'Colour 10 parts all the way' },
  { id: 'colour50', emoji: '🖍️', name: 'Crayon champion', how: 'Colour 50 parts' },
  { id: 'ruler', emoji: '📏', name: 'Straight lines', how: 'Draw with the ruler' },
  { id: 'pencil', emoji: '✏️', name: 'Doodler', how: 'Draw with the pencil' },
  { id: 'record', emoji: '🎙️', name: 'My voice', how: 'Record your own voice' },
  { id: 'twist', emoji: '🌪️', name: 'Plot twist', how: 'Pick a twist card' },
  { id: 'outfit', emoji: '🎩', name: 'Dress up', how: 'Give someone an outfit' },
  { id: 'search', emoji: '🔎', name: 'Finder', how: 'Find something with the search' },
  { id: 'three-panels', emoji: '🎞️', name: 'Comic strip', how: 'Make a page with 3 pictures' },
  // books
  { id: 'comic1', emoji: '📕', name: 'Author!', how: 'Publish a comic book' },
  { id: 'read', emoji: '📖', name: 'Story time', how: 'Read your book aloud' },
  { id: 'shared', emoji: '💌', name: 'Fan mail', how: 'Send your book to someone' },
  { id: 'draw10', emoji: '🎨', name: 'Artist', how: 'Fill 10 drawing pages' },
  { id: 'sequel', emoji: '2️⃣', name: 'Part two', how: 'Start a sequel' },
  // worlds
  { id: 'w-film', emoji: '🦁', name: 'Movie magic', how: 'Make a page in a film world' },
  { id: 'w-game', emoji: '🏹', name: 'Game on', how: 'Make a page in a game world' },
  { id: 'w-place', emoji: '📍', name: 'Traveller', how: 'Make a page in a city' },
  { id: 'w-space', emoji: '🚀', name: 'Astronaut', how: 'Make a page in space' },
  { id: 'w-sea', emoji: '🐠', name: 'Diver', how: 'Make a page under the sea' },
  { id: 'benji', emoji: '🐶', name: 'Good boy', how: 'Put Benji in a book' },
  { id: 'grandparents', emoji: '👵', name: 'Family time', how: 'Put a grandparent in a book' },
];
export const TROPHIES = [
  { id: 't-comic1', emoji: '🏆', name: 'First comic book', how: 'Publish your first comic book', test: (s) => s.stats.comics >= 1 },
  { id: 't-comic3', emoji: '🥇', name: 'Three comic books', how: 'Publish three comic books', test: (s) => s.stats.comics >= 3 },
  { id: 't-draw10', emoji: '🎨', name: '10 drawing pages', how: 'Fill 10 pages of drawing books', test: (s) => s.stats.drawPages >= 10 },
  { id: 't-draw50', emoji: '🖼️', name: '50 drawing pages', how: 'Fill 50 pages of drawing books', test: (s) => s.stats.drawPages >= 50 },
  { id: 't-draw100', emoji: '👑', name: '100 drawing pages', how: 'Fill a whole 100-page book', test: (s) => s.stats.drawPages >= 100 },
  { id: 't-colour', emoji: '🖍️', name: 'Colour master', how: 'Colour 100 parts', test: (s) => s.stats.coloured >= 100 },
  { id: 't-family', emoji: '👨‍👩‍👧‍👦', name: 'Everyone\'s in a book', how: 'Put all 32 family members in your books', test: (s) => Object.keys(s.stats.people).length >= 32 },
  { id: 't-worlds', emoji: '🌍', name: 'World traveller', how: 'Make pages in 15 different worlds', test: (s) => Object.keys(s.stats.worlds).length >= 15 },
  { id: 't-stories', emoji: '📚', name: 'Storyteller', how: 'Write every kind of story', test: (s) => Object.keys(s.stats.stories).length >= 8 },
  { id: 't-read', emoji: '🎙️', name: 'Read aloud', how: 'Listen to 3 of your books', test: (s) => s.stats.read >= 3 },
  { id: 't-bubbles', emoji: '💬', name: 'Chatterbox', how: 'Write 50 speech bubbles', test: (s) => s.stats.bubbles >= 50 },
];
// what stickers unlock
export const UNLOCKS = [
  { at: 2, kind: 'crayon', id: 'glitter', name: 'Glitter crayons' },
  { at: 4, kind: 'paper', id: 'squared', name: 'Squared paper' },
  { at: 6, kind: 'crayon', id: 'neon', name: 'Neon crayons' },
  { at: 8, kind: 'outfit', id: 'superhero', name: 'Superhero outfit' },
  { at: 10, kind: 'crayon', id: 'gold', name: 'Gold and silver crayons' },
  { at: 12, kind: 'paper', id: 'map', name: 'Old map paper' },
  { at: 15, kind: 'outfit', id: 'pirate', name: 'Pirate outfit' },
  { at: 18, kind: 'crayon', id: 'rainbow', name: 'Rainbow crayon' },
  { at: 22, kind: 'foil', id: 'gold', name: 'Gold cover letters' },
];
export function unlocked(kind, id) { const n = Object.keys(state().stickers).length; const u = UNLOCKS.find((x) => x.kind === kind && x.id === id); return !u || n >= u.at; }
export function nextUnlock() { const n = Object.keys(state().stickers).length; return UNLOCKS.find((u) => n < u.at) || null; }
/**
 * Earning a sticker puts it in a queue; stickers are handed out a few at a
 * time at good moments (one per finished page, more for a published book),
 * so they stay special. Returns true if it was newly earned.
 */
export function award(id) {
  const S = state(); S.stickerQueue = S.stickerQueue || [];
  if (S.stickers[id] || S.stickerQueue.includes(id) || !STICKERS.find((s) => s.id === id)) return false;
  S.stickerQueue.push(id); saveState(); return true;
}
/** Hand out up to n stickers from the queue (ids in `first` go before the others). Returns their ids. */
export function grant(n = 1, first = []) {
  const S = state(); const q = S.stickerQueue || []; const out = [];
  const order = [...first.filter((id) => q.includes(id)), ...q.filter((id) => !first.includes(id))];
  for (const id of order) { if (out.length >= n) break; S.stickers[id] = Date.now(); out.push(id); }
  S.stickerQueue = q.filter((id) => !out.includes(id)); S.newStickers = []; saveState(); return out;
}
/** Kept for older saves: stickers given out before the queue existed. */
export function takeNew() { const S = state(); const n = (S.newStickers || []).slice(); S.newStickers = []; saveState(); return n; }
/** Check trophies; returns the ones just won. */
export function checkTrophies() {
  const S = state(); const won = [];
  for (const t of TROPHIES) if (!S.trophies[t.id] && t.test(S)) { S.trophies[t.id] = Date.now(); won.push(t); }
  if (won.length) saveState(); return won;
}
