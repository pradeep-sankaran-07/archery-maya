// Saving. Books and pages live in IndexedDB (room for a 100-page drawing book);
// a small "state" record holds the profile, settings, stickers and the last
// book used. Everything saves a moment after each change.
const NAME = 'book-blah-blah'; let dbp = null; let memory = null;

function open() {
  if (dbp) return dbp;
  dbp = new Promise((res) => {
    try {
      const r = indexedDB.open(NAME, 1);
      r.onupgradeneeded = () => { const d = r.result; d.createObjectStore('meta'); d.createObjectStore('books', { keyPath: 'id' }); d.createObjectStore('pages', { keyPath: 'id' }); d.createObjectStore('audio'); };
      r.onsuccess = () => res(r.result); r.onerror = () => { memory = memory || { meta: new Map(), books: new Map(), pages: new Map(), audio: new Map() }; res(null); };
    } catch { memory = memory || { meta: new Map(), books: new Map(), pages: new Map(), audio: new Map() }; res(null); }
  });
  return dbp;
}
function req(store, mode, fn) {
  return open().then((d) => {
    if (!d) { const m = memory[store]; return fn(null, m); }
    return new Promise((res, rej) => {
      const t = d.transaction(store, mode); const s = t.objectStore(store); let out;
      const r = fn(s); if (r) r.onsuccess = () => { out = r.result; };
      t.oncomplete = () => res(out); t.onerror = () => rej(t.error); t.onabort = () => rej(t.error);
    });
  });
}
const clone = (v) => (v == null ? v : typeof structuredClone === 'function' ? structuredClone(v) : JSON.parse(JSON.stringify(v)));
export const store = {
  get: (st, key) => req(st, 'readonly', (s, m) => (s ? s.get(key) : (m.get(key) ?? null))),
  put: (st, val, key) => req(st, 'readwrite', (s, m) => (s ? (key !== undefined ? s.put(val, key) : s.put(val)) : (m.set(key !== undefined ? key : val.id, clone(val)), undefined))),
  del: (st, key) => req(st, 'readwrite', (s, m) => (s ? s.delete(key) : (m.delete(key), undefined))),
  all: (st) => req(st, 'readonly', (s, m) => (s ? s.getAll() : [...m.values()])),
};

// ── the game's state record ───────────────────────────────────
const DEFAULT = () => ({
  v: 1, me: null, settings: { sound: true, voice: true }, lastBook: null, homeTip: false,
  stickers: {}, newStickers: [], trophies: {}, stars: 0,
  stats: { pagesDone: 0, comicPages: 0, drawPages: 0, coloured: 0, comics: 0, read: 0, people: {}, worlds: {}, stories: {}, bubbles: 0 },
  heard: {},
});
let S = DEFAULT();
export const state = () => S;
export const settings = () => S.settings;
export async function loadState() {
  try { const v = await store.get('meta', 'state'); if (v) S = { ...DEFAULT(), ...v, settings: { ...DEFAULT().settings, ...v.settings }, stats: { ...DEFAULT().stats, ...v.stats } }; } catch { /* ignore */ }
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch { /* ignore */ }
  return S;
}
let tState = 0;
export function saveState() { clearTimeout(tState); tState = setTimeout(() => store.put('meta', clone(S), 'state').catch(() => {}), 250); }

// ── books and pages ───────────────────────────────────────────
export const uid = (p = 'x') => `${p}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
let books = null;
export async function allBooks() { if (!books) { try { books = await store.all('books'); } catch { books = []; } books.sort((a, b) => b.updated - a.updated); } return books; }
export function bookById(id) { return (books || []).find((b) => b.id === id) || null; }
const pageCache = new Map();
export async function getPage(id) { if (pageCache.has(id)) return pageCache.get(id); let p = null; try { p = await store.get('pages', id); } catch { /* ignore */ } if (p) pageCache.set(id, p); return p; }
const dirty = new Set(); let tSave = 0;
export function savePage(page) { pageCache.set(page.id, page); dirty.add(page); schedule(); }
export function saveBook(book) { book.updated = Date.now(); if (books && !books.includes(book)) books.unshift(book); dirty.add(book); schedule(); }
function schedule() { clearTimeout(tSave); tSave = setTimeout(flush, 350); }
export async function flush() {
  const items = [...dirty]; dirty.clear();
  for (const it of items) { try { await store.put(it.pages ? 'books' : 'pages', clone(it)); } catch (e) { console.warn('save failed', e); } }
}
window.addEventListener('pagehide', () => { flush(); }); document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });
export async function deleteBook(book) {
  for (const pid of book.pages) { try { await store.del('pages', pid); } catch { /* ignore */ } pageCache.delete(pid); }
  if (book.cover) { try { await store.del('pages', book.cover); } catch { /* ignore */ } }
  await store.del('books', book.id); books = (books || []).filter((b) => b !== book);
  if (S.lastBook === book.id) S.lastBook = null; saveState();
}
export async function saveAudio(blob) { const id = uid('a'); try { await store.put('audio', blob, id); } catch { /* ignore */ } return id; }
export async function getAudio(id) { if (!id) return null; try { return await store.get('audio', id); } catch { return null; } }
