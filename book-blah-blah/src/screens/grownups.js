// The grown-up corner: delete books, back up and restore, move a book to
// another device, voice settings.
import { app } from '../app.js';
import { state, saveState, allBooks, getPage, deleteBook, store, saveBook, savePage, uid, getAudio, flush } from '../db.js';
import { el, esc, IC, say, modal, toast, showTop, setHelp, holdButton } from '../ui.js';
import { sfx, hush } from '../audio.js';
import { exportPDF } from './bookpdf.js';
import { addReadyMade } from '../data/readymade.js';

app.register('grownups', () => {
  const S = state(); showTop({ title: 'Grown-up corner' }); setHelp(null); hush();
  const p = el('<div class="screen dim grownups"></div>'); app.stage.appendChild(p);
  async function render() {
    const books = await allBooks();
    p.innerHTML = `<h1>Grown-up corner</h1>
      <div class="gu-card"><h3>Books (${books.length})</h3><div class="gu-books">${books.map((b) => `<div class="gu-book"><b data-notr>${esc(b.title)}</b><small>${b.kind === 'comic' ? 'Comic' : 'Drawing'} · ${b.pages.length} pages${b.published ? ' · published' : ''}</small><button class="btn small" data-pdf="${b.id}">${IC.print}<span>PDF</span></button><button class="btn small" data-exp="${b.id}">${IC.share}<span>Move to another device</span></button><button class="btn small danger" data-del="${b.id}">${IC.bin}<span>Hold to delete</span></button></div>`).join('') || '<p class="hint">No books yet.</p>'}</div></div>
      <div class="gu-card"><h3>Back up</h3><p class="hint">Books are saved in this browser only. A backup file keeps them safe, and lets you move them to another phone, tablet or computer.</p><div class="row gap wrap"><button class="btn" id="gu-backup">${IC.share}<span>Back up all books</span></button><label class="btn" for="gu-file">${IC.book}<span>Open a backup or book file</span></label><input type="file" id="gu-file" accept=".json,.book,application/json" hidden></div></div>
      <div class="gu-card"><h3>Sound</h3><div class="row gap"><button class="btn ${S.settings.voice ? 'on' : ''}" id="gu-voice">Voice ${S.settings.voice ? 'on' : 'off'}</button><button class="btn ${S.settings.sound ? 'on' : ''}" id="gu-sound">Sounds ${S.settings.sound ? 'on' : 'off'}</button></div></div>
      <div class="gu-card"><h3>iPhone and iPad</h3><p class="hint">Safari may clear a website's data after a week without a visit. Add the game to the Home Screen (Share, then Add to Home Screen) and play from there. Books made in Safari are not visible in the Home Screen app: move them with a book file.</p></div>
      <div class="gu-card"><h3>Ready-made books</h3><p class="hint">Books that come with the game, like Maya in the Pride Lands. They are added next to your own books and never change them.</p><button class="btn" id="gu-ready">${IC.book}<span>Add Maya in the Pride Lands again</span></button></div>
      <div class="gu-card"><h3>Who is playing</h3><button class="btn" id="gu-who">Change the author</button></div>`;
    p.querySelectorAll('[data-del]').forEach((b) => holdButton(b, 1500, async () => { const bk = books.find((x) => x.id === b.dataset.del); await deleteBook(bk); sfx('whoosh'); toast(`Deleted ${bk.title}`); render(); }));
    p.querySelectorAll('[data-pdf]').forEach((b) => { b.onclick = () => exportPDF(books.find((x) => x.id === b.dataset.pdf)); });
    p.querySelectorAll('[data-exp]').forEach((b) => { b.onclick = async () => { const bk = books.find((x) => x.id === b.dataset.exp); await exportBooks([bk], `${bk.title}.book.json`); }; });
    p.querySelector('#gu-backup').onclick = () => exportBooks(books, `book-blah-blah-backup-${new Date().toISOString().slice(0, 10)}.json`);
    p.querySelector('#gu-file').onchange = (e) => importFile(e.target.files[0]);
    p.querySelector('#gu-voice').onclick = () => { S.settings.voice = !S.settings.voice; saveState(); render(); };
    p.querySelector('#gu-sound').onclick = () => { S.settings.sound = !S.settings.sound; saveState(); render(); };
    p.querySelector('#gu-who').onclick = () => app.go('who');
    p.querySelector('#gu-ready').onclick = async () => { const added = await addReadyMade({ force: true, only: 'lionking' }); sfx('good'); toast(added.length ? `Added ${added[0].title}` : 'Done'); render(); };
  }
  render();
  return {};
});
const blobToData = (b) => new Promise((r) => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(b); });
async function exportBooks(books, name) {
  await flush(); const out = { app: 'book-blah-blah', v: 1, books: [], pages: [], audio: {} };
  for (const b of books) {
    out.books.push(b);
    for (const id of [...b.pages, b.cover, b.endPage].filter(Boolean)) { const pg = await getPage(id); if (!pg) continue; out.pages.push(pg); for (const o of pg.objects) if (o.rec && !out.audio[o.rec]) { const a = await getAudio(o.rec); if (a) out.audio[o.rec] = await blobToData(a); } if (pg.plan && pg.plan.rec) { const a = await getAudio(pg.plan.rec); if (a) out.audio[pg.plan.rec] = await blobToData(a); } }
  }
  const file = new File([JSON.stringify(out)], name, { type: 'application/json' });
  try { if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: name }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = name; document.body.appendChild(a); a.click(); a.remove();
  toast('Saved the file');
}
async function importFile(f) {
  if (!f) return;
  try {
    const data = JSON.parse(await f.text()); if (data.app !== 'book-blah-blah') throw new Error('not ours');
    const idMap = new Map(); const nid = (old, p) => { if (!old) return old; if (!idMap.has(old)) idMap.set(old, uid(p)); return idMap.get(old); };
    for (const [id, url] of Object.entries(data.audio || {})) { const blob = await (await fetch(url)).blob(); await store.put('audio', blob, nid(id, 'a')); }
    for (const pg of data.pages) { const np = JSON.parse(JSON.stringify(pg)); np.id = nid(pg.id, 'p'); for (const o of np.objects) { if (o.rec) o.rec = nid(o.rec, 'a'); } if (np.plan && np.plan.rec) np.plan.rec = nid(np.plan.rec, 'a'); np.bookId = nid(pg.bookId, 'b'); savePage(np); }
    for (const b of data.books) { const nb = JSON.parse(JSON.stringify(b)); nb.id = nid(b.id, 'b'); nb.pages = b.pages.map((x) => nid(x, 'p')); if (nb.cover) nb.cover = nid(b.cover, 'p'); if (nb.endPage) nb.endPage = nid(b.endPage, 'p'); saveBook(nb); }
    await flush(); sfx('good'); toast(`Opened ${data.books.length} book${data.books.length > 1 ? 's' : ''}`); app.go('desk');
  } catch { sfx('nope'); toast('That file did not work'); }
}
void say; void modal;
