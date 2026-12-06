// Saved game: the player's bank, stickers and sold houses, plus the house
// being built right now. Everything lives in localStorage on the device.
import { START_MONEY, STICKERS, wishById } from './data.js';
import { emptyProgress } from './art/house.js';

const KEY = 'architect-blah-blah-v1';

const fresh = () => ({
  v: 1,
  settings: { sound: true, voice: true },
  me: null,
  money: START_MONEY,
  stars: 0,
  stickers: {},
  sold: [], // { place, plot, house, prog, client, wishes }
  heard: {}, // explanations already heard (they get shorter the second time)
  helped: 0,
  game: null,
});

let S = fresh();
try {
  const raw = localStorage.getItem(KEY);
  if (raw) { const d = JSON.parse(raw); if (d && d.v === 1) S = { ...fresh(), ...d, settings: { ...fresh().settings, ...(d.settings || {}) } }; }
} catch { /* a fresh start is fine */ }

export const state = () => S;
export const settings = () => S.settings;
export const game = () => S.game;

let timer = 0;
export function save(now = false) {
  const write = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* storage full or blocked */ } };
  clearTimeout(timer);
  if (now) write(); else timer = setTimeout(write, 250);
}
window.addEventListener('pagehide', () => save(true));
document.addEventListener('visibilitychange', () => { if (document.hidden) save(true); });

export function resetAll() { S = fresh(); save(true); }

export const level = () => (S.sold.length > 0 ? 2 : 1);

export function newGame(place) {
  S.game = {
    phase: 'street', place, plot: null, client: null, wishes: [], helpers: [],
    house: { wall: null }, prog: emptyProgress(), inv: {}, job: 0, jobStars: {}, wishDone: {},
    spent: 0, earned: 0, loan: 0, helpedNow: 0, mistakes: 0, askedQuiz: {},
  };
  save();
  return S.game;
}
export function setPhase(p) { if (S.game) { S.game.phase = p; save(); } }
export function endGame() { S.game = null; save(true); }

// ── money ─────────────────────────────────────────────────────
const listeners = new Set();
export const onChange = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };
const changed = (what, amount) => listeners.forEach((fn) => fn(what, amount));

export function earn(n, track = true) { S.money += n; if (track && S.game) S.game.earned += n; save(); changed('money', n); checkRich(); }
export function spend(n) { S.money -= n; if (S.game) S.game.spent += n; save(); changed('money', -n); }
export const canAfford = (n) => S.money >= n;
/** The bank lends what is missing (paid back from the sale). Returns the amount lent. */
export function loanFor(n) {
  if (S.money >= n) return 0;
  const lend = Math.ceil((n - S.money) / 50) * 50;
  S.money += lend; if (S.game) S.game.loan += lend; save(); changed('money', lend);
  return lend;
}
export function addStars(n) { S.stars += n; save(); changed('stars', n); }

// ── stickers ──────────────────────────────────────────────────
const fresh_stickers = [];
export function award(id) {
  if (S.stickers[id] || !STICKERS.find((s) => s.id === id)) return false;
  S.stickers[id] = Date.now(); fresh_stickers.push(id); save(); changed('sticker', id);
  return true;
}
export const takeNewStickers = () => fresh_stickers.splice(0);
function checkRich() { if (S.money >= 1000) award('rich'); if (S.money >= 3000) award('richer'); }

// ── wishes ────────────────────────────────────────────────────
/** Re-check the owner's wishes; returns the ones that just came true. */
export function checkWishes() {
  const g = S.game; if (!g) return [];
  const out = [];
  g.wishes.forEach((id) => {
    const w = wishById(id); if (!w) return;
    let ok = false; try { ok = !!w.check(g); } catch { ok = false; }
    if (ok && !g.wishDone[id]) out.push(w);
    g.wishDone[id] = ok;
  });
  if (out.length) { save(); changed('wish', out); }
  return out;
}

/** First time: the full explanation. After that: the short one. */
export function heardBefore(key) { const h = !!S.heard[key]; S.heard[key] = 1; save(); return h; }
