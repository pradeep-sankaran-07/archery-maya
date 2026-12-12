// A small PDF writer: one JPEG picture per A4 page. No libraries needed.
const enc = new TextEncoder();
/** pages: [{ bytes: Uint8Array (JPEG), w, h }] → Blob (application/pdf) */
export function makePDF(pages, title = 'Book') {
  const chunks = []; let pos = 0; const offsets = [];
  const put = (x) => { const b = typeof x === 'string' ? enc.encode(x) : x; chunks.push(b); pos += b.length; };
  const obj = (n, body) => { offsets[n] = pos; put(`${n} 0 obj\n`); body(); put('\nendobj\n'); };
  const PW = 595.28; const PH = 841.89; const M = 18;
  put('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
  const kids = pages.map((_, i) => 3 + i * 3);
  obj(1, () => put(`<< /Type /Catalog /Pages 2 0 R >>`));
  obj(2, () => put(`<< /Type /Pages /Kids [${kids.map((k) => `${k} 0 R`).join(' ')}] /Count ${pages.length} >>`));
  pages.forEach((pg, i) => {
    const pn = 3 + i * 3; const cn = pn + 1; const im = pn + 2;
    const s = Math.min((PW - M * 2) / pg.w, (PH - M * 2) / pg.h); const w = pg.w * s; const h = pg.h * s; const x = (PW - w) / 2; const y = (PH - h) / 2;
    const content = `q ${w.toFixed(2)} 0 0 ${h.toFixed(2)} ${x.toFixed(2)} ${y.toFixed(2)} cm /Im0 Do Q`;
    obj(pn, () => put(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PW} ${PH}] /Resources << /XObject << /Im0 ${im} 0 R >> >> /Contents ${cn} 0 R >>`));
    obj(cn, () => { put(`<< /Length ${content.length} >>\nstream\n`); put(content); put('\nendstream'); });
    obj(im, () => { put(`<< /Type /XObject /Subtype /Image /Width ${pg.w} /Height ${pg.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${pg.bytes.length} >>\nstream\n`); put(pg.bytes); put('\nendstream'); });
  });
  const infoN = 3 + pages.length * 3;
  const safe = String(title).replace(/[()\\]/g, '').replace(/[^\x20-\x7e]/g, '');
  obj(infoN, () => put(`<< /Title (${safe}) /Producer (Book Blah-Blah) >>`));
  const xref = pos; const n = infoN + 1;
  put(`xref\n0 ${n}\n0000000000 65535 f \n`);
  for (let i = 1; i < n; i++) put(`${String(offsets[i]).padStart(10, '0')} 00000 n \n`);
  put(`trailer\n<< /Size ${n} /Root 1 0 R /Info ${infoN} 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  return new Blob(chunks, { type: 'application/pdf' });
}
