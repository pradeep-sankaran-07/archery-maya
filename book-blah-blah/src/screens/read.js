// Reading a finished book like a real comic: pages turn, every bubble is read
// out (Maya's own recordings where she made them), and it can be shared or printed.
import { app } from '../app.js';
import { state, saveState, bookById, getPage, getAudio } from '../db.js';
import { el, esc, IC, say, modal, toast, showTop, setHelp, confetti } from '../ui.js';
import { sfx, speak, hush, playBlob } from '../audio.js';
import { pageImage, PW, PH, mouthOf } from '../editor/page.js';
import { personById } from '../art/people.js';
import { award, grant, checkTrophies } from '../data/rewards.js';
import { showStickers } from './common.js';
import { exportPDF } from './bookpdf.js';
import { tr } from '../i18n/index.js';

app.register('read', (params) => {
  const S = state(); const book = bookById(params.bookId); if (!book) { app.go('desk'); return {}; }
  showTop({ title: `<span class="bk-title">${esc(book.title)}</span>` });
  setHelp(() => say('Tap the arrows to turn the pages, or tap Read to me and I will read it to you.'));
  let pages = []; let at = 0; let reading = false; let stop = false;
  const root = el(`<div class="reader"><div class="spread" id="r-spread"></div>
    <button class="tb big r-side l" id="r-prev" aria-label="Back">${IC.back}</button><button class="tb big r-side r" id="r-next" aria-label="Next">${IC.next}</button>
    <div class="r-bar">
      <button class="btn primary" id="r-read">${IC.read}<span>Read to me</span></button>
      <button class="btn" id="r-edit">${IC.pencil}<span>Change</span></button>
      <button class="btn" id="r-share">${IC.share}<span>Send</span></button>
      <button class="btn" id="r-pdf">${IC.book}<span>PDF</span></button>
      <button class="btn hide-phone" id="r-print">${IC.print}<span>Print</span></button>
      ${book.kind === 'comic' ? `<button class="btn" id="r-seq">${IC.plus}<span>Part 2</span></button>` : ''}
      </div></div>`);
  app.stage.appendChild(root); const spread = root.querySelector('#r-spread');
  (async () => {
    const list = [];
    if (book.cover) list.push(await getPage(book.cover));
    for (const id of book.pages) { const pg = await getPage(id); if (pg) list.push(pg); }
    if (book.endPage) list.push(await getPage(book.endPage));
    pages = list.filter(Boolean); show(0, 0); say(`${book.title}${/[!?.]$/.test(book.title) ? '' : ','} by ${book.authorName}. Tap Read to me!`);
  })();
  const imgCache = new Map();
  function img(i) { const pg = pages[i]; if (!pg) return ''; if (!imgCache.has(pg.id)) imgCache.set(pg.id, pageImage(pg, book, 900, { number: i }).toDataURL('image/jpeg', 0.9)); return imgCache.get(pg.id); }
  const wide = () => window.innerWidth > window.innerHeight * 1.15 && window.innerWidth > 700;
  function show(i, dir) {
    at = Math.max(0, Math.min(pages.length - 1, i));
    const two = wide() && at > 0;
    const left = two ? (at % 2 === 1 ? at : at - 1) : at;
    spread.className = `spread ${two ? 'two' : 'one'} ${dir > 0 ? 'turn-next' : dir < 0 ? 'turn-prev' : ''}`;
    spread.innerHTML = two ? `<div class="leaf l"><img src="${img(left)}" alt=""></div><div class="leaf r">${pages[left + 1] ? `<img src="${img(left + 1)}" alt="">` : '<div class="blank"></div>'}</div>` : `<div class="leaf single"><img src="${img(at)}" alt=""></div>`;
    void spread.offsetWidth; if (dir) sfx('page');
    root.querySelector('#r-prev').disabled = at === 0; root.querySelector('#r-next').disabled = at >= pages.length - 1;
  }
  const next = () => { const two = wide() && at > 0; show(two ? (at % 2 === 1 ? at + 2 : at + 1) : at + 1, 1); };
  const prev = () => { const two = wide() && at > 1; show(two ? (at % 2 === 1 ? at - 2 : at - 1) : at - 1, -1); };
  root.querySelector('#r-next').onclick = () => { stop = true; next(); };
  root.querySelector('#r-prev').onclick = () => { stop = true; prev(); };
  let sx = 0; spread.addEventListener('pointerdown', (e) => { sx = e.clientX; }); spread.addEventListener('pointerup', (e) => { const d = e.clientX - sx; if (Math.abs(d) > 50) { stop = true; if (d < 0) next(); else prev(); } });
  root.querySelector('#r-read').onclick = () => readAloud();
  root.querySelector('#r-edit').onclick = () => { sfx('tap'); hush(); const pg = pages[at]; if (!pg || pg.layout === 'end') { app.go('page', { bookId: book.id, index: 0 }); return; } if (pg.layout === 'cover') app.go('page', { bookId: book.id, cover: true }); else app.go('page', { bookId: book.id, index: Math.max(0, book.pages.indexOf(pg.id)) }); };
  root.querySelector('#r-share').onclick = () => share();
  root.querySelector('#r-print').onclick = () => printBook();
  root.querySelector('#r-pdf').onclick = () => { hush(); exportPDF(book); };
  const sq = root.querySelector('#r-seq'); if (sq) sq.onclick = () => { sfx('tap'); hush(); app.go('setup', { sequelOf: book.id }); };
  async function readAloud() {
    if (reading) { stop = true; hush(); return; }
    reading = true; stop = false; root.classList.add('reading'); root.querySelector('#r-read span').textContent = 'Stop';
    for (let i = at; i < pages.length && !stop; i++) {
      if (i !== at) show(i, 1); const pg = pages[i]; await wait(500);
      if (pg.layout === 'cover') await speak(tr(`${book.title}. By ${book.authorName}.`), { force: true });
      else if (pg.layout === 'end') await speak(tr('The end!'), { force: true });
      else {
        if (pg.narration && pg.narration.text && !stop) await speak(pg.narration.text, { force: true });
        const bubbles = pg.objects.filter((o) => o.t === 'bubble').sort((a, b) => a.panel - b.panel || a.y - b.y || a.x - b.x);
        for (const b of bubbles) {
          if (stop) break; const sp = pg.objects.find((o) => o.id === b.speaker); const who = sp && sp.t === 'person' ? personById(sp.who) : null;
          glow(i, b.id);
          if (b.rec) { const blob = await getAudio(b.rec); if (blob) { await playBlob(blob); continue; } }
          await speak(b.text, { force: true, who: b.style === 'caption' ? null : who });
        }
        glow(i, null);
      }
      if (stop) break; await wait(700); at = i;
    }
    reading = false; root.classList.remove('reading'); root.querySelector('#r-read span').textContent = 'Read to me';
    if (!stop) { S.stats.read++; saveState(); award('read'); confetti(50); await showStickers(grant(1, ['read', 'shared'])); checkTrophies(); }
  }
  function glow(i, id) { const pg = pages[i]; const c = pageImage(pg, book, 900, { number: i, glowBubble: id }); const im = spread.querySelectorAll('img'); const two = spread.classList.contains('two'); const target = two ? im[(i % 2 === 1) ? 0 : 1] : im[0]; if (target) target.src = c.toDataURL('image/jpeg', 0.9); }
  async function share() {
    sfx('tap'); toast('Getting your book ready...');
    const files = []; for (let i = 0; i < pages.length; i++) { const c = pageImage(pages[i], book, 1200, { number: i }); const blob = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.92)); files.push(new File([blob], `${book.title.replace(/[^\w]+/g, '-')}-${String(i + 1).padStart(2, '0')}.jpg`, { type: 'image/jpeg' })); }
    try {
      if (navigator.canShare && navigator.canShare({ files })) { await navigator.share({ files, title: book.title, text: `${book.title}, a book by ${book.authorName}` }); award('shared'); await showStickers(grant(1, ['read', 'shared'])); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    // no share sheet: offer the pictures to save, and printing as a PDF
    const m = modal(`<h2>Send your book</h2><p class="hint">Save the pages as pictures, or use Print and choose "Save as PDF".</p><div class="row gap wrap">${files.map((f, i) => `<a class="btn small" download="${esc(f.name)}" href="${URL.createObjectURL(f)}">Page ${i + 1}</a>`).join('')}</div><div class="row gap"><button class="btn" id="sh-print">${IC.print}<span>Print or PDF</span></button><button class="btn primary" id="sh-x">Done</button></div>`, { small: true });
    award('shared'); m.$('#sh-print').onclick = () => { m.close(); printBook(); }; m.$('#sh-x').onclick = () => { m.close(); showStickers(grant(1, ['shared'])); };
  }
  function printBook() {
    sfx('tap'); const box = document.getElementById('print') || document.body.appendChild(el('<div id="print"></div>'));
    box.innerHTML = pages.map((pg, i) => `<div class="print-page"><img src="${pageImage(pg, book, 1400, { number: i }).toDataURL('image/jpeg', 0.92)}" alt=""></div>`).join('');
    setTimeout(() => { window.print(); }, 300);
  }
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  window.__reader = { get at() { return at; }, get n() { return pages.length; } };
  void PW; void PH; void mouthOf;
  return { resize() { show(at, 0); }, destroy() { stop = true; hush(); delete window.__reader; } };
});
