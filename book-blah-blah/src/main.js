// Book Blah-Blah: make comic books and drawing books.
import { app, boot } from './app.js';
import { state, loadState, allBooks, flush } from './db.js';
import { hideCaption } from './ui.js';
import { hush } from './audio.js';
import { setLang, watchPage } from './i18n/index.js';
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
  app.go(state().me ? 'desk' : 'who');
  const done = () => document.getElementById('loading').classList.add('gone');
  if (document.fonts && document.fonts.ready) Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1500))]).then(done); else done();
  // the canvas text needs the fonts: redraw once they are in
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (app.screen && app.screen.resize) app.screen.resize(); });
})();
window.__app = app; window.__state = state;
