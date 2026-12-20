// English or Norwegian. Everything is written in English in the code; in
// Norwegian, text is swapped for its translation: on screen (a watcher on the
// page), in what the voice says, and in story text as it goes onto a page.
// Books keep the language they were written in.
import NB from './nb.js';

const EXTRA = {
  "{0}'s Drawing Book": '{0} sin tegnebok',
  "{0}'s Drawing Book {1}": '{0} sin tegnebok {1}',
  'Diary of a ___ Kid': 'Den ___ dagboken',
  '{0} and the ___': '{0} og ___',
  and: 'og', of: 'av', Big: 'Stor', Happy: 'Glad', Dragon: 'Drage', Rainbow: 'Regnbue', Football: 'Fotball',
  me: 'meg', English: 'English', Norsk: 'Norsk', 'Language': 'Språk',
  'Great idea!': 'For en god idé!',
  'Looking...': 'Leter...',
  'Your books will stand here.': 'Bøkene dine kommer til å stå her.',
  'Type my own': 'Skriv min egen',
  'In this story': 'I denne historien',
  'My idea: say it out loud': 'Min idé: si den høyt',
  'Say it': 'Si det',
  'Keep going: page {0}': 'Fortsett: side {0}',
  'Make the page': 'Lag siden', 'Full screen': 'Fullskjerm', 'Exit full screen': 'Avslutt fullskjerm', NEW: 'NY',
  'There is a new book on your shelf: {0}! Tap it to read it.': 'Det står en ny bok i hylla di: {0}! Trykk på den for å lese den.', Cave: 'Hule', 'Phone watch': 'Telefonklokke', Lizard: 'Øgle', 'Inside a cave': 'Inne i en hule',
  'Ready-made books': 'Ferdige bøker', 'Add Maya in the Pride Lands again': 'Legg til Maya i Løvenes rike igjen', 'Added {0}': 'La til {0}', Done: 'Ferdig',
  'Books that come with the game, like Maya in the Pride Lands. They are added next to your own books and never change them.': 'Bøker som følger med spillet, som Maya i Løvenes rike. De legges til ved siden av dine egne bøker og endrer dem aldri.', 'Try one of these:': 'Prøv en av disse:', on: 'på', off: 'av',
  '{0} of {1} stickers · {2} more for {3}': '{0} av {1} klistremerker · {2} til for å få {3}',
  '{0} of {1} stickers · everything unlocked!': '{0} av {1} klistremerker · alt er låst opp!',
  'I tidied up {0} part for you.': 'Jeg ryddet opp {0} del for deg.',
  'I tidied up {0} parts for you.': 'Jeg ryddet opp {0} deler for deg.',
};
const DICT = { ...NB, ...EXTRA };
/** Fill-in title words in Norwegian need the right form for each pattern. */
export const NB_TITLE_WORDS = {
  diary: ['morsomme', 'modige', 'tullete', 'superkule', 'hemmelige', 'magiske', 'glade', 'travle', 'smarte', 'ville'],
  hero: ['kjempen', 'dragen', 'skatten', 'regnbuen', 'fotballen', 'sirkuset', 'mysteriet', 'den bortkomne hunden', 'det store eventyret', 'trollmannen'],
};

let LANG = 'en';
export const lang = () => LANG;
export const isNb = () => LANG === 'nb';
export function setLang(l) {
  LANG = l === 'nb' ? 'nb' : 'en';
  if (typeof document !== 'undefined' && document.documentElement) document.documentElement.lang = LANG === 'nb' ? 'nb' : 'en';
}

// patterns: "Page {0} of {1}" matches "Page 3 of 4"
const PATTERNS = [];
const reEsc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
for (const k of Object.keys(DICT)) {
  if (!/\{\w+\}/.test(k)) continue;
  const names = []; const src = k.split(/(\{\w+\})/).map((part) => { const m = /^\{(\w+)\}$/.exec(part); if (m) { names.push(m[1]); return '(.+?)'; } return reEsc(part); }).join('');
  const lit = k.replace(/\{\w+\}/g, '').length; if (lit < 2) continue;
  PATTERNS.push({ re: new RegExp(`^${src}$`, 's'), names, key: k, lit });
}
PATTERNS.sort((a, b) => b.lit - a.lit);

/** A single word or name, also when it starts with a small letter ("the double-decker bus"). */
function word(s) {
  if (DICT[s] != null) return DICT[s];
  const cap = s.charAt(0).toUpperCase() + s.slice(1);
  if (s !== cap && DICT[cap] != null) { const v = DICT[cap]; return v.charAt(0).toLowerCase() + v.slice(1); }
  return s;
}
const cache = new Map();
/** Translate a piece of text if we are in Norwegian. Unknown text comes back unchanged. */
export function tr(text) {
  if (LANG !== 'nb' || text == null) return text;
  const s = String(text); if (!/[A-Za-z]/.test(s)) return s;
  const lead = s.match(/^\s*/)[0]; const tail = s.match(/\s*$/)[0]; const core = s.trim();
  if (cache.has(core)) return lead + cache.get(core) + tail;
  let out = DICT[core];
  if (out == null) {
    for (const p of PATTERNS) {
      const m = p.re.exec(core); if (!m) continue;
      const vals = {}; p.names.forEach((n, i) => { vals[n] = word(m[i + 1]); });
      out = DICT[p.key].replace(/\{(\w+)\}/g, (x, n) => (vals[n] != null ? vals[n] : x)); break;
    }
  }
  // a bit of punctuation in front (": Make someone talk")
  if (out == null) { const m = /^([:·,;–-]\s*)(.+)$/s.exec(core); if (m) { const inner = tr(m[2]); if (inner !== m[2]) out = m[1] + inner; } }
  if (out == null) out = core;
  if (cache.size > 4000) cache.clear(); cache.set(core, out);
  return lead + out + tail;
}
/** Translate a story template ("{hero} takes {pet} for a walk") before the names go in. */
export const trT = (s) => (LANG === 'nb' && DICT[s] != null ? DICT[s] : s);
/** Norwegian names for search (so "eik" finds the oak tree). */
export const nbName = (s) => DICT[s] || '';

// ── the page watcher ──────────────────────────────────────────
const SKIP = 'input, textarea, script, style, canvas, svg, [data-notr], .spine, .bk-title, .idea-text, #li-text, .mini-cover b, .lastbook h2, #h-title';
const ATTRS = ['placeholder', 'aria-label', 'title'];
const SKIP_ATTR = '[data-notr], .spine, .langsw';
function fixAttrs(e) { if (e.closest(SKIP_ATTR)) return; for (const a of ATTRS) if (e.hasAttribute(a)) { const v = e.getAttribute(a); const t = tr(v); if (t !== v) e.setAttribute(a, t); } }
function fixNode(n) {
  if (n.nodeType === 3) {
    const p = n.parentElement; if (!p || p.closest(SKIP)) return;
    const v = n.nodeValue; if (!v || !/[A-Za-z]/.test(v)) return;
    const t = tr(v); if (t !== v) n.nodeValue = t;
  } else if (n.nodeType === 1) {
    fixAttrs(n);
    const w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    let c = w.nextNode();
    while (c) { if (c.nodeType === 3) fixNode(c); else fixAttrs(c); c = w.nextNode(); }
  }
}
let watcher = null;
export function watchPage(root = document.body) {
  if (watcher) return;
  watcher = new MutationObserver((muts) => {
    if (LANG !== 'nb') return;
    for (const m of muts) {
      if (m.type === 'characterData') fixNode(m.target);
      else if (m.type === 'attributes') fixNode(m.target);
      else m.addedNodes.forEach(fixNode);
    }
  });
  watcher.observe(root, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  if (LANG === 'nb') fixNode(root);
}
export function translateAll(root = document.body) { if (LANG === 'nb') fixNode(root); }
