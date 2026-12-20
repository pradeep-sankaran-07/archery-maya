// Small things several screens share: sticker pop-ups, faces, book covers.
import { el, esc, modal, say } from '../ui.js';
import { sfx } from '../audio.js';
import { STICKERS } from '../data/rewards.js';
import { personArt, personById } from '../art/people.js';
import { thumbURL } from '../art/lineart.js';
import { state, saveState } from '../db.js';
import { app } from '../app.js';
import { isNb, setLang } from '../i18n/index.js';

export function showStickers(ids) {
  return ids.reduce((p, id) => p.then(() => new Promise((res) => {
    const s = STICKERS.find((x) => x.id === id); if (!s) { res(); return; }
    sfx('sticker'); say(`New sticker: ${s.name}!`);
    const m = modal(`<div class="sticker-pop"><div class="big-sticker">${s.emoji}</div><h2>New sticker!</h2><p><b>${esc(s.name)}</b>: ${esc(s.how)}</p><p class="hint">You can stick it on any page.</p><button class="btn primary" id="sp-ok">Yay!</button></div>`, { small: true });
    m.$('#sp-ok').onclick = () => { m.close(); res(); };
  })), Promise.resolve());
}
/** A head-and-shoulders portrait of a family member. */
export function faceURL(id, size = 96) {
  const art = personArt({ id, pose: 'stand', face: 'happy' }); const P = personById(id);
  const crop = art.faceBox ? art.faceBox : P.body === 'dog' ? { x: art.w * 0.42, y: art.h * 0.02, w: art.w * 0.58, h: art.w * 0.58 } : { x: art.w * 0.14, y: 0, w: art.w * 0.72, h: art.w * 0.72 };
  return thumbURL(`face:${id}`, art, size, { crop, inkScale: 0.9 });
}
/** A grid of family members to pick from. Resolves with an id (or null). */
export function pickPerson(title, { exclude = [], groups = ['Kids', 'Grown-ups', 'Pets'] } = {}) {
  return new Promise((res) => {
    const m = modal(`<h2>${esc(title)}</h2><div class="who-grid">${groups.map((g) => `<div class="who-sub">${g}</div>${require_group(g).filter((p) => !exclude.includes(p.id)).map((p) => `<button class="who" data-id="${p.id}"><img src="${faceURL(p.id, 90)}" alt=""><b>${esc(p.name)}</b></button>`).join('')}`).join('')}</div><button class="btn" id="pp-x">Close</button>`, { cls: 'wide', dismiss: true, onClose: () => res(null) });
    m.root.querySelectorAll('[data-id]').forEach((b) => { b.onclick = () => { sfx('pick'); const id = b.dataset.id; m.close(); res(id); }; });
    m.$('#pp-x').onclick = () => m.close();
  });
}
import { allPeople } from '../art/people.js';
function require_group(g) { return allPeople().filter((p) => p.group === g); }
export function authorName() { const me = state().me; return me ? personById(me).name : 'me'; }
export { el };

/** English / Norsk: a small switch on the first page. Books keep their own language. */
export function langSwitch() {
  const nb = isNb();
  return `<div class="langsw" data-notr role="group" aria-label="Language"><button class="${nb ? '' : 'on'}" data-lang="en">🇬🇧 English</button><button class="${nb ? 'on' : ''}" data-lang="nb">🇳🇴 Norsk</button></div>`;
}
export function wireLangSwitch(root) {
  root.querySelectorAll('[data-lang]').forEach((b) => { b.onclick = () => {
    const S = state(); const l = b.dataset.lang; if ((S.settings.lang || 'en') === l) return;
    S.settings.lang = l; saveState(); setLang(l); sfx('pick'); app.go(app.name, app.params);
  }; });
}
