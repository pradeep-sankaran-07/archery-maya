// Turning any book (comic or drawing) into a PDF to share or print.
import { getPage } from '../db.js';
import { pageImage } from '../editor/page.js';
import { makePDF } from '../pdf.js';
import { toast, modal, esc, IC } from '../ui.js';
import { sfx } from '../audio.js';
import { award } from '../data/rewards.js';

/** The pages of a book in reading order (empty drawing pages left out). */
export async function bookPages(book) {
  const list = [];
  if (book.cover) list.push(await getPage(book.cover));
  for (const id of book.pages) { const p = await getPage(id); if (p && (p.objects.length || p.ink.length || p.paint.length)) list.push(p); }
  if (book.endPage) list.push(await getPage(book.endPage));
  return list.filter(Boolean);
}
export async function exportPDF(book) {
  sfx('tap'); toast('Making your PDF...');
  const pages = await bookPages(book);
  if (!pages.length) { toast('This book has no pages yet'); return; }
  const imgs = [];
  for (let i = 0; i < pages.length; i++) {
    const c = pageImage(pages[i], book, 1240, { number: book.cover ? i : i + 1 });
    const blob = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.9)); c.width = 0;
    imgs.push({ bytes: new Uint8Array(await blob.arrayBuffer()), w: 1240, h: 1860 });
  }
  const pdf = makePDF(imgs, book.title);
  const name = `${book.title.replace(/[^\w]+/g, '-').replace(/^-|-$/g, '') || 'book'}.pdf`;
  const file = new File([pdf], name, { type: 'application/pdf' });
  award('shared');
  try { if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: book.title }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
  const url = URL.createObjectURL(file);
  const m = modal(`<h2>Your PDF is ready</h2><p class="hint">${esc(book.title)}: ${pages.length} pages. Save it, send it, or print it.</p><div class="row gap wrap"><a class="btn primary big" id="pdf-dl" download="${esc(name)}" href="${url}">${IC.share}<span>Save the PDF</span></a><a class="btn" href="${url}" target="_blank" rel="noopener">${IC.print}<span>Open to print</span></a></div><button class="btn" id="pdf-x">Done</button>`, { small: true });
  m.$('#pdf-x').onclick = () => m.close();
}
