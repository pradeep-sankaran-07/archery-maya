// Book Blah-Blah: make comic books and drawing books.
import { app, boot } from './app.js';
import { state, loadState, allBooks, flush } from './db.js';
import { hideCaption } from './ui.js';
import { hush } from './audio.js';
import { setLang, watchPage } from './i18n/index.js';
import { addReadyMade } from './data/readymade.js';
import './screens/desk.js';
import './screens/setup.js';
import './screens/editor.js';
import './screens/read.js';
import './screens/stickers.js';
import './screens/grownups.js';

app.onHome = () => { flush(); hush(); hideCaption(); app.go('desk'); };
(async () => {
  boot();
  await loadState(); await allBooks();
  setLang(state().settings.lang); watchPage();
  // ready-made books (like Maya in the Pride Lands) are added once, next to the player's own books
  try { if (document.fonts && document.fonts.load) await Promise.race([Promise.all(['700 33px "Comic Neue"', '30px Bangers', '46px "Patrick Hand"'].map((f) => document.fonts.load(f))), new Promise((r) => setTimeout(r, 3000))]); await addReadyMade(); } catch (e) { console.warn('ready-made books', e); }
  app.go(state().me ? 'desk' : 'who');
  const done = () => document.getElementById('loading').classList.add('gone');
  if (document.fonts && document.fonts.ready) Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1500))]).then(done); else done();
  // the canvas text needs the fonts: redraw once they are in
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (app.screen && app.screen.resize) app.screen.resize(); });
})();
window.__app = app; window.__state = state;
