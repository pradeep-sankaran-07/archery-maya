// The desk: the last book, two new books (purple comic, blue drawing), and the
// bookshelf with every book made so far.
import { app } from '../app.js';
import { state, saveState, allBooks, saveBook, uid, getPage, flush } from '../db.js';
import { el, esc, IC, say, modal, toast, showTop, hideTop, holdButton, setHelp } from '../ui.js';
import { sfx } from '../audio.js';
import { tr } from '../i18n/index.js';
import { pageImage } from '../editor/page.js';
import { faceURL, authorName, langSwitch, wireLangSwitch } from './common.js';
import { STICKERS, TROPHIES } from '../data/rewards.js';
import { allPeople } from '../art/people.js';

app.register('who', () => {
  hideTop(); const S = state();
  const p = el(`<div class="screen dim">${langSwitch()}<h1>Who are you?<small>Pick your face. Your name goes on your books.</small></h1>
    <div class="who-grid big">${['Kids', 'Grown-ups', 'Pets'].map((g) => `<div class="who-sub">${g}</div>${allPeople().filter((x) => x.group === g).map((x) => `<button class="who" data-id="${x.id}"><img src="${faceURL(x.id, 90)}" alt=""><b>${esc(x.name)}</b></button>`).join('')}`).join('')}</div></div>`);
  app.stage.appendChild(p); wireLangSwitch(p);
  p.querySelectorAll('[data-id]').forEach((b) => { b.onclick = () => { sfx('good'); S.me = b.dataset.id; saveState(); say(`Hello, ${authorName()}! Let's make books!`); app.go('desk'); }; });
  say('Hello! Who are you? Pick your face.');
  return {};
});

app.register('desk', () => {
  const S = state(); if (!S.me) { app.go('who'); return {}; }
  hideTop(); setHelp(() => say('Tap the purple book to make a comic book, or the blue book to draw. Your books are on the shelf.'));
  const p = el(`<div class="desk"><div class="desk-top">
      <div class="logo"><h1>Book <span>Blah-Blah</span></h1><p>by ${esc(authorName())}</p></div>
      <div class="desk-btns">${langSwitch()}<button class="tb" id="d-stk" aria-label="Stickers">⭐</button><button class="tb" id="d-gear" aria-label="Grown-ups">${IC.gear}</button></div></div>
    <div class="desk-main"><div class="last" id="d-last"></div>
      <div class="newbooks">
        <button class="newbook comic" id="d-comic"><span class="nb-cover"><i>💬</i><b>Comic Book</b><small>Tell a story</small></span><span class="nb-plus">+ New</span></button>
        <button class="newbook drawing" id="d-draw"><span class="nb-cover"><i>✏️</i><b>Drawing Book</b><small>Draw anything</small></span><span class="nb-plus">+ New</span></button>
      </div></div>
    <div class="shelf"><div class="shelf-label">My bookshelf</div><div class="spines" id="d-shelf"></div></div></div>`);
  app.stage.appendChild(p); wireLangSwitch(p);
  (async () => {
    const books = await allBooks(); const shelf = p.querySelector('#d-shelf');
    if (!books.length) shelf.innerHTML = '<div class="shelf-empty">Your books will stand here.</div>';
    for (const b of books) {
      const s = el(`<button class="spine ${b.kind} ${b.id === S.newReady ? 'new' : ''}"><b>${esc(b.title)}</b>${b.published ? '<i>★</i>' : ''}${b.id === S.newReady ? `<em class="ribbon">${tr('NEW')}</em>` : ''}</button>`);
      s.onclick = () => { sfx('tap'); openBook(b); }; shelf.appendChild(s);
    }
    const last = books.find((b) => b.id === S.lastBook) || books[0];
    const box = p.querySelector('#d-last');
    if (last) {
      const pg = last.pages[last.lastPage || 0] ? await getPage(last.pages[last.lastPage || 0]) : null;
      const img = pg ? pageImage(pg, last, 240).toDataURL() : '';
      box.innerHTML = `<div class="openbook ${last.kind}"><div class="ob-page">${img ? `<img src="${img}" alt="">` : '<i>📖</i>'}</div><div class="ob-info"><small>${last.kind === 'comic' ? 'Comic book' : 'Drawing book'}</small><b data-notr>${esc(last.title)}</b><button class="btn primary big hot" id="d-keep">${last.published ? 'Read it' : `Keep going: page ${(last.lastPage || 0) + 1}`} ${IC.next}</button></div></div>`;
      box.querySelector('#d-keep').onclick = () => { sfx('tap'); openBook(last); };
      const fresh = S.newReady && books.find((x) => x.id === S.newReady);
      if (fresh) say(`There is a new book on your shelf: ${fresh.title}! Tap it to read it.`); else say(`Welcome back, ${authorName()}! Keep going with ${last.title}, or start a new book.`);
    } else { box.innerHTML = `<div class="hello"><b>Hello, ${esc(authorName())}!</b><p>Make a comic book or a drawing book.</p></div>`; say(`Hello, ${authorName()}! Do you want to make a comic book, or a drawing book?`); }
  })();
  p.querySelector('#d-comic').onclick = async () => { sfx('pick'); if (await homeTip()) app.go('setup', {}); };
  p.querySelector('#d-draw').onclick = async () => { sfx('pick'); if (!(await homeTip())) return; const n = (await allBooks()).filter((b) => b.kind === 'drawing').length + 1; const b = { id: uid('b'), kind: 'drawing', title: tr(n > 1 ? `${authorName()}'s Drawing Book ${n}` : `${authorName()}'s Drawing Book`), pages: [], length: 100, cast: {}, thingColours: {}, paper: 'plain', authorName: authorName(), created: Date.now(), updated: Date.now(), lastPage: 0 }; saveBook(b); await flush(); app.go('page', { bookId: b.id, index: 0 }); };
  p.querySelector('#d-stk').onclick = () => { sfx('tap'); app.go('stickers'); };
  holdButton(p.querySelector('#d-gear'), 1500, () => { sfx('good'); app.go('grownups'); });
  p.querySelector('#d-gear').onclick = () => toast('Grown-ups: hold this button for 2 seconds');
  return {};
});
function openBook(b) { const S = state(); if (S.newReady === b.id) { S.newReady = null; saveState(); } if (b.kind === 'comic' && b.published) app.go('read', { bookId: b.id }); else app.go('page', { bookId: b.id, index: Math.min(b.lastPage || 0, Math.max(0, (b.kind === 'comic' ? b.length : b.pages.length + 1) - 1)) }); }
/** On iPhone and iPad, books only stay safe in the Home Screen app: say so once, before the first book. */
function homeTip() {
  const S = state(); const ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const standalone = window.navigator.standalone || matchMedia('(display-mode: standalone)').matches;
  if (!ios || standalone || S.homeTip) return Promise.resolve(true);
  return new Promise((res) => {
    const m = modal(`<h2>Keep your books safe</h2><p>Ask a grown-up to add this game to the Home Screen first: tap <b>Share</b>, then <b>Add to Home Screen</b>. Then open it from there.</p><p class="hint">Books made in Safari can disappear after a week without playing. In the Home Screen app they stay.</p><div class="row gap"><button class="btn" id="h-later">Play here anyway</button><button class="btn primary" id="h-ok">OK, we'll add it</button></div>`, { small: true });
    m.$('#h-later').onclick = () => { S.homeTip = true; saveState(); m.close(); res(true); };
    m.$('#h-ok').onclick = () => { S.homeTip = true; saveState(); m.close(); res(false); };
  });
}
export { STICKERS, TROPHIES, showTop };
