// The page editor: one page of a book, with three steps (Scene, Colour, Words
// for a comic; Things, Colour, Draw for a drawing book). Moving and colouring
// never mix: each step is its own mode.
import { app } from '../app.js';
import { state, saveState, saveBook, savePage, getPage, bookById, saveAudio, getAudio, uid } from '../db.js';
import { el, esc, IC, say, modal, toast, sparkle, confetti, showTop, setHelp, bumpStars, floatText, wait } from '../ui.js';
import { sfx, speak, hush, canRecord, startRecording, playBlob, canListen, listen, listenLive } from '../audio.js';
import { sceneFromWords } from '../data/words.js';
import { tr, trT, isNb } from '../i18n/index.js';
import { thumbURL, PAPER, INK, drawStroke } from '../art/lineart.js';
import { thingArt, thingById } from '../art/things.js';
import { sceneArt, sceneById } from '../art/scenes.js';
import { personArt, personById, POSES, FACES, OUTFITS, colourHints, allPeople } from '../art/people.js';
import {
  PW, PH, panels, panelAt, drawPage, drawInk, artOf, matrixOf, boxOf, objectAt, isPage, makeThing, makePerson, makeScene, sizeFor, mouthOf, topOf, hasNarration, newPage, pageImage,
} from '../editor/page.js';
import { targetAt, paintMask, beginColour, tidy, measure, applyFill } from '../editor/colour.js';
import { layoutBubble, STYLES, SFX_WORDS, SFX_COLOURS, CAPTIONS } from '../editor/bubbles.js';
import { CATS, entries, inCategory, worldBuckets, worldById, search, IDEAS as SEARCH_IDEAS } from '../data/library.js';
import { storyById, GENERIC, TWISTS, REPLIES, MOOD_LINES, WORD_TILES, arc, STAGE_NAME, OWN_PROMPT, IDEAS, fill } from '../data/stories.js';
import { STICKERS, award, grant, checkTrophies, unlocked, nextUnlock } from '../data/rewards.js';
import { showStickers, faceURL } from './common.js';
import { exportPDF } from './bookpdf.js';

export const CRAYONS = [
  '#e53935', '#f4511e', '#fb8c00', '#fdd835', '#c0ca33', '#43a047', '#00897b', '#00acc1', '#1e88e5', '#3949ab', '#8e24aa', '#d81b60',
  '#f48fb1', '#ce93d8', '#81d4fa', '#a5d6a7', '#fff59d', '#795548', '#a1887f', '#9e9e9e', '#424242', '#212121', '#ffffff',
  // skin tones
  '#f9dcc4', '#f1c27d', '#e0ac69', '#c68642', '#8d5524', '#5c3a21',
];
const SPECIAL = [{ id: 'glitter', c: 'glitter:#ff7eb3', name: 'Glitter' }, { id: 'glitter', c: 'glitter:#4a90e2', name: 'Glitter' }, { id: 'neon', c: 'neon:#39ff14', name: 'Neon' }, { id: 'neon', c: 'neon:#ff2bd6', name: 'Neon' }, { id: 'gold', c: 'gold:#d4af37', name: 'Gold' }, { id: 'gold', c: 'silver:#c0c0c0', name: 'Silver' }, { id: 'rainbow', c: 'rainbow:#ff0000', name: 'Rainbow' }];

app.register('page', (params) => {
  const S = state(); const book = bookById(params.bookId); if (!book) { app.go('desk'); return {}; }
  const comic = book.kind === 'comic';
  const isCover = !!params.cover;
  let page = null; let idx = params.index || 0;
  const names = castNames(book);
  // ── layout ──
  const root = el(`<div class="ed ${comic ? 'comic' : 'drawing'}">
    <div class="ed-head">
      <button class="tb h-home" id="h-home" aria-label="Bookshelf">${IC.home}</button>
      <button class="pg-btn h-pages" id="h-pages">${IC.book}<span><small id="h-title"></small><b id="h-label"></b></span></button>
      <button class="plan" id="e-plan"></button>
      <div class="steps" id="e-steps"></div>
      <button class="btn primary donebtn" id="e-done">${IC.check}<span>${isCover ? 'Publish!' : 'Page done'}</span></button>
      <div class="pill stars h-stars">${IC.star}<b>${S.stars}</b></div>
      <button class="tb h-sound" id="h-sound" aria-label="Sound">${S.settings.voice ? IC.sound : IC.mute}</button>
    </div>
    <div class="ed-body">
      <div class="ed-tools" id="e-tools"></div>
      <div class="ed-page" id="e-pagebox"><canvas id="e-canvas"></canvas><div class="ed-over" id="e-over"></div>
        <button class="btn wholepage hidden" id="z-whole">${IC.grid}<span>Whole page</span></button><button class="flip-pg prev hidden" id="f-prev"></button><button class="flip-pg next hidden" id="f-next"></button><div class="zoomer"><button class="zb" id="z-in" aria-label="Zoom in">${IC.plus}</button><button class="zb" id="z-out" aria-label="Zoom out">${IC.minus}</button></div></div>
      <div class="ed-side" id="e-side"></div>
    </div></div>`);
  app.stage.appendChild(root);
  const $ = (s) => root.querySelector(s);
  const canvas = $('#e-canvas'); const ctx = canvas.getContext('2d'); const box = $('#e-pagebox'); const over = $('#e-over'); const side = $('#e-side');
  let dpr = Math.min(2, window.devicePixelRatio || 1); let cw = 0; let ch = 0;
  let view = { z: 1, ox: 0, oy: 0 }; let fit = { z: 1, ox: 0, oy: 0 };
  let mode = comic ? 'scene' : 'scene'; let tool = 'crayon'; let drawTool = 'pencil'; let colour = '#e53935';
  let sel = null; let dirty = true; let live = null; let destroyed = false; let lastTouch = Date.now(); let drawerOpen = false; let cat = 'suggest';
  const hist = []; const redo = [];
  const scratch = {}; const scr = (name) => { let c = scratch[name]; if (!c) { c = document.createElement('canvas'); scratch[name] = c; } if (c.width !== canvas.width || c.height !== canvas.height) { c.width = canvas.width; c.height = canvas.height; } else c.getContext('2d').setTransform(1, 0, 0, 1, 0, 0); c.getContext('2d').clearRect(0, 0, c.width, c.height); return c; };
  let hintFor = null; let moreOpen = false;
  const phone = () => window.innerWidth < 640 && window.innerHeight > window.innerWidth;

  // ── loading the page ──
  (async () => {
    await null; // let the rest of this screen set itself up first
    if (isCover) { page = await getPage(book.cover); if (!page) { app.go('desk'); return; } }
    else {
      const id = book.pages[idx]; page = id ? await getPage(id) : null;
      if (!page) { page = newPage(book.id, comic ? 'one' : 'free'); if (idx >= book.pages.length) book.pages.push(page.id); else book.pages[idx] = page.id; savePage(page); saveBook(book); }
    }
    book.lastPage = isCover ? book.lastPage : idx; S.lastBook = book.id; saveState(); saveBook(book);
    rotateCard();
    layout(); buildTop(); buildFlip(); setMode(comic ? (page.plan || isCover ? 'scene' : 'scene') : 'scene'); refreshHead();
    if (comic && !isCover && !page.plan && !page.done) setTimeout(() => cardPicker(), 300);
    else if (isCover) say('This is your cover! Move things, colour them, and press Publish when it looks great.');
    else if (!comic && !page.objects.length && !page.ink.length) say(S.heard.drawing ? 'A new page! Draw, or add things from the right.' : 'This is your drawing book. Pick things on the right, draw with the pencil, and colour everything in.');
    S.heard.drawing = 1;
  })();

  function rotateCard() {
    const sideways = () => window.innerHeight < 500 && window.innerWidth > window.innerHeight && window.innerWidth < 1000;
    const old = document.getElementById('rot-card'); if (old) old.remove();
    if (!sideways() || window.__bbSideways) return;
    const c = el(`<div class="rot-card" id="rot-card"><div class="rot-phone"></div><h2>Turn your phone upright</h2><p>The page is much bigger that way.</p><button class="btn" id="rot-go">Keep going sideways</button></div>`);
    document.getElementById('app').appendChild(c); say('Turn your phone upright, then the page is much bigger.');
    c.querySelector('#rot-go').onclick = () => { window.__bbSideways = true; c.remove(); };
  }
  function buildTop() {
    const label = isCover ? 'Cover' : comic ? `Page ${idx + 1} of ${book.length}` : `Page ${idx + 1}`;
    showTop({ title: `<span class="bk-title">${esc(book.title)}</span><button class="pg-btn" id="tb-pages">${IC.book}<b>${label}</b></button>` });
    document.getElementById('tb-pages').onclick = () => { sfx('tap'); pageGrid(); };
    // the same buttons in the editor's own top row (tablets and laptops held sideways)
    $('#h-title').textContent = book.title; $('#h-label').textContent = label;
    const bt = document.querySelector('#top .bk-title'); if (bt) { bt.setAttribute('role', 'button'); bt.onclick = () => { sfx('tap'); renameBook(); }; }
    $('#h-pages').onclick = () => { sfx('tap'); pageGrid(); };
    $('#h-home').onclick = () => { sfx('tap'); if (app.onHome) app.onHome(); };
    $('#h-sound').onclick = () => { document.getElementById('tb-sound').click(); $('#h-sound').innerHTML = S.settings.voice ? IC.sound : IC.mute; };
  }

  // ── view and drawing ──
  function layout() {
    const wide = window.innerWidth >= 1000 && window.innerWidth > window.innerHeight && window.innerHeight >= 560;
    if (document.body.classList.contains('ed-wide') !== wide) { document.body.classList.toggle('ed-wide', wide); }
    const r = box.getBoundingClientRect(); dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = r.width; ch = r.height; canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr); canvas.style.width = `${cw}px`; canvas.style.height = `${ch}px`;
    const pad = 10; const z = Math.min((cw - pad * 2) / PW, (ch - pad * 2) / PH);
    fit = { z, ox: (cw - PW * z) / 2, oy: (ch - PH * z) / 2 };
    view = { ...fit }; dirty = true; placeOver();
  }
  function zoomBy(f) {
    const z = Math.max(fit.z, Math.min(fit.z * 6, view.z * f)); const cx = cw / 2; const cy = ch / 2;
    const px = (cx - view.ox) / view.z; const py = (cy - view.oy) / view.z;
    view = { z, ox: cx - px * z, oy: cy - py * z }; if (z <= fit.z * 1.001) view = { ...fit }; else clampView(); redraw();
  }
  function wholePage() { view = { ...fit }; redraw(); }
  $('#z-in').onclick = () => { sfx('tap'); zoomBy(1.4); };
  $('#z-out').onclick = () => { sfx('tap'); zoomBy(1 / 1.4); };
  $('#z-whole').onclick = () => { sfx('whoosh'); wholePage(); };
  const toPage = (sx, sy) => [(sx - view.ox) / view.z, (sy - view.oy) / view.z];
  const toScreen = (px, py) => [px * view.z + view.ox, py * view.z + view.oy];
  const vm = () => new DOMMatrix([dpr * view.z, 0, 0, dpr * view.z, dpr * view.ox, dpr * view.oy]);
  function render() {
    if (!page) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(vm());
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 24 / view.z * 0.6; ctx.shadowOffsetY = 8; ctx.fillStyle = PAPER; ctx.fillRect(0, 0, PW, PH); ctx.restore();
    drawPage(ctx, page, book, { edit: true, number: isCover ? 0 : idx + 1, glowBubble: sel && sel.t === 'bubble' ? sel.id : null });
    if (sel && mode !== 'colour') drawSelection();
    const zoomed = view.z > fit.z * 1.03; const wb = $('#z-whole'); if (wb.classList.contains('hidden') === zoomed) wb.classList.toggle('hidden', !zoomed);
  }
  function drawSelection() {
    if (!page.objects.includes(sel)) { sel = null; return; }
    if (sel.t === 'scene') { const p = panels(page)[sel.panel]; ctx.save(); ctx.strokeStyle = '#ffb300'; ctx.lineWidth = 6 / view.z * 1.5; ctx.setLineDash([16, 10]); ctx.strokeRect(p.x + 6, p.y + 6, p.w - 12, p.h - 12); ctx.restore(); return; }
    const b = boxOf(sel, page); ctx.save(); ctx.strokeStyle = '#ffb300'; ctx.lineWidth = 3 / view.z * 1.4; ctx.setLineDash([12 / view.z, 8 / view.z]);
    ctx.strokeRect(b.x0 - 6, b.y0 - 6, b.x1 - b.x0 + 12, b.y1 - b.y0 + 12); ctx.setLineDash([]);
    if (sel.t !== 'bubble') { const [hx, hy] = handlePos(); ctx.fillStyle = '#ffb300'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 3 / view.z; ctx.beginPath(); ctx.arc(hx, hy, 22 / view.z, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.strokeStyle = '#3b2a1e'; ctx.lineWidth = 3 / view.z; ctx.beginPath(); ctx.moveTo(hx - 9 / view.z, hy + 9 / view.z); ctx.lineTo(hx + 9 / view.z, hy - 9 / view.z); ctx.moveTo(hx + 1 / view.z, hy - 9 / view.z); ctx.lineTo(hx + 9 / view.z, hy - 9 / view.z); ctx.lineTo(hx + 9 / view.z, hy - 1 / view.z); ctx.stroke(); }
    ctx.restore();
  }
  function handlePos() { const b = boxOf(sel, page); return [b.x1 + 6, b.y0 - 6]; }
  let raf = 0;
  const loop = () => { if (destroyed) return; if (dirty && !live) { dirty = false; render(); placeOver(); } raf = requestAnimationFrame(loop); };
  raf = requestAnimationFrame(loop);
  const redraw = () => { dirty = true; };

  // ── history ──
  function snap() { return JSON.stringify({ page, cast: book.cast || {}, tc: book.thingColours || {}, title: book.title }); }
  function checkpoint() { hist.push(snap()); if (hist.length > 40) hist.shift(); redo.length = 0; }
  function restore(s) { const v = JSON.parse(s); Object.assign(page, v.page); book.cast = v.cast; book.thingColours = v.tc; sel = null; changed(); }
  function undo() { if (!hist.length) { sfx('nope'); toast('Nothing to undo'); return; } redo.push(snap()); restore(hist.pop()); sfx('whoosh'); }
  function changed(kind) { page.ver = (page.ver || 0) + 1; if (kind === 'ink') page.inkVer = (page.inkVer || 0) + 1; if (kind === 'obj') page.objVer = (page.objVer || 0) + 1; savePage(page); saveBook(book); redraw(); }

  // ── steps / modes ──
  const STEPS = comic ? [['scene', IC.hand, 'Scene'], ['colour', IC.crayon, 'Colour'], ['words', IC.bubble, 'Words']] : [['scene', IC.hand, 'Things'], ['colour', IC.crayon, 'Colour'], ['draw', IC.pencil, 'Draw']];
  function refreshHead() {
    const steps = $('#e-steps');
    steps.innerHTML = STEPS.map(([id, n, name]) => `<button class="step ${mode === id ? 'on' : ''}" data-m="${id}"><i>${n}</i><span>${name}</span></button>`).join('');
    steps.querySelectorAll('[data-m]').forEach((b) => { b.onclick = () => { sfx('tap'); setMode(b.dataset.m); }; });
    const plan = $('#e-plan');
    if (comic && !isCover) { plan.innerHTML = page && page.plan ? `${IC.again}<span><b>Page ${idx + 1}:</b> ${esc(page.plan.text)}</span>` : `${IC.idea}<span>What happens on this page?</span>`; plan.onclick = () => { sfx('tap'); if (page.plan) planSheet(); else cardPicker(); }; }
    else if (isCover) { plan.innerHTML = `${IC.book}<span><b>The cover</b></span>`; plan.onclick = () => say('Make the cover beautiful. Then press Publish!'); }
    else { plan.innerHTML = `${IC.idea}<span>${page && page.idea ? esc(page.idea) : 'Give me an idea'}</span>`; plan.onclick = () => { sfx('tap'); const ideas = IDEAS.filter((i) => tr(i) !== page.idea); page.idea = tr(ideas[Math.floor(Math.random() * ideas.length)]); changed(); refreshHead(); say(`${page.idea}!`); }; }
    $('#e-done').onclick = () => { sfx('tap'); isCover ? publish() : pageDone(); };
  }
  function setMode(m) {
    mode = m; if (m !== 'scene' && !(m === 'words' && sel && sel.t === 'bubble')) sel = null; if (m !== 'words' && sel && sel.t === 'bubble') sel = null; moreOpen = false;
    root.dataset.mode = m; refreshHead(); buildTools(); buildSide(); redraw();
    const first = !S.heard[`m-${book.kind}-${m}`]; S.heard[`m-${book.kind}-${m}`] = 1; saveState();
    if (m === 'scene') say(first ? (comic ? 'Make the picture: pick a place and people on the right, or tap Set the scene. Drag things to move them.' : 'Pick things on the right to put on your page. Drag them to move them.') : 'Scene: move things around, or add more.', { quiet: !first && !!page });
    if (m === 'colour') say(first ? 'Pick a crayon and colour inside the lines. I\'ll help you keep it neat!' : 'Pick a crayon and colour.', { quiet: !first });
    if (m === 'words') say(first ? 'Words time! Tap a person on the page to make them talk.' : 'Tap a person to make them talk.', { quiet: !first });
    if (m === 'draw') say(first ? 'Draw with the pencil. Use the ruler for straight lines.' : 'Draw!', { quiet: !first });
  }

  // ── left tools ──
  function toolBtn(id, icon, name, on = false, cls = '') { return `<button class="tool ${on ? 'on' : ''} ${cls}" data-t="${id}">${icon}<span>${name}</span></button>`; }
  function buildTools() {
    const t = $('#e-tools'); let h = '';
    if (mode === 'scene') {
      if (comic && !isCover) h += toolBtn('setscene', IC.wand, page && page.objects.length ? 'New picture' : 'Set the scene', false, page && !page.objects.length && page.plan ? 'hot' : '');
      if (comic) h += toolBtn('talk', IC.bubble, 'Talk', false, page && page.objects.some((o) => o.t === 'person') && !page.objects.some((o) => o.t === 'bubble' && o.style !== 'caption' && o.style !== 'sfx') && page.objects.some((o) => o.t === 'scene') ? 'talkhint' : '');
      if (comic && !isCover && idx > 0) h += toolBtn('same', IC.same, 'Same place');
      if (comic && !isCover) h += toolBtn('panels', IC.panels, 'Boxes');
      h += toolBtn('add', IC.plus, 'Add things', false, 'phone-only');
      if (!comic) h += toolBtn('paper', IC.book, 'Paper');
    } else if (mode === 'colour') {
      h += toolBtn('crayon', IC.crayon, 'Crayon', tool === 'crayon') + toolBtn('marker', IC.marker, 'Marker', tool === 'marker') + toolBtn('eraser', IC.eraser, 'Eraser', tool === 'eraser');
      if (comic) h += toolBtn('more', IC.pencil, 'Pencil');
    } else if (mode === 'draw') {
      h += toolBtn('pencil', IC.pencil, 'Pencil', drawTool === 'pencil') + toolBtn('ruler', IC.ruler, 'Ruler', drawTool === 'ruler') + toolBtn('erase-ink', IC.eraser, 'Rubber', drawTool === 'erase-ink');
      if (comic) h += toolBtn('back-colour', IC.crayon, 'Crayons');
    } else if (mode === 'words') {
      h += toolBtn('talk', IC.bubble, 'Talk') + toolBtn('narr', IC.caption, 'Story line') + toolBtn('sfxw', IC.boom, 'Sound word', false, 'phone-only');
    }
    h += toolBtn('undo', IC.undo, 'Undo');
    t.innerHTML = h;
    t.querySelectorAll('[data-t]').forEach((b) => { b.onclick = () => { sfx('tap'); toolAction(b.dataset.t); }; });
  }
  function toolAction(id) {
    if (id === 'undo') return undo();
    if (id === 'setscene') return setScene();
    if (id === 'same') return samePlace();
    if (id === 'panels') return panelPicker();
    if (id === 'add') return openDrawer();
    if (id === 'paper') return paperPicker();
    if (['crayon', 'marker', 'eraser'].includes(id)) { tool = id; buildTools(); buildSide(); if (id === 'eraser') say('The eraser takes colour off. It never removes things: the bin does that.'); return; }
    if (['pencil', 'ruler', 'erase-ink'].includes(id)) { drawTool = id; buildTools(); if (id === 'ruler') say('Drag to draw a straight line. It snaps straight across, up, or corner to corner.'); if (id === 'erase-ink') say('Rub over pencil lines to rub them out.'); return; }
    if (id === 'more') { setMode('draw'); return; }
    if (id === 'back-colour') { setMode('colour'); return; }
    if (id === 'talk') { const ppl = page.objects.filter((o) => o.t === 'person'); if (!ppl.length) { say('There is nobody on this page yet. Go to Scene and add someone first!'); sfx('nope'); return; } if (ppl.length === 1) return talkSheet(ppl[0]); return whoTalks(ppl); }
    if (id === 'narr') return narrationSheet();
    if (id === 'sfxw') return openDrawer();
  }

  // ── right side: library, crayons, words ──
  function buildSide() {
    side.innerHTML = ''; side.className = `ed-side side-${mode}`; drawerOpen = false; root.classList.remove('drawer');
    if (mode === 'scene') { if (phone()) buildStrip(); else buildLibrary(); }
    else if (mode === 'colour') buildCrayons();
    else if (mode === 'words') buildWords();
    else if (mode === 'draw') buildDrawSide();
  }
  function openDrawer() { if (!phone()) return; drawerOpen = true; root.classList.add('drawer'); if (mode === 'scene') buildLibrary(); const x = el(`<button class="drawer-close">${IC.x}<span>Close</span></button>`); x.onclick = () => closeDrawer(); side.prepend(x); }
  function closeDrawer() { const was = drawerOpen; drawerOpen = false; root.classList.remove('drawer'); const x = side.querySelector('.drawer-close'); if (x) x.remove(); if (was && mode === 'scene' && phone()) buildStrip(); }

  /** On phones: a row of suggested things under the page, and a button for everything else. */
  function buildStrip() {
    const castIds = [names.heroId, names.friendId, names.petId].filter(Boolean);
    const w = worldById(book.world || '');
    const pick = [...castIds.map((id) => entries().find((e) => e.kind === 'person' && e.id === id)), ...((w && w.things) || []).map((id) => entries().find((e) => e.kind === 'thing' && e.id === id)), ...(S.recent || []).map((k) => entries().find((e) => `${e.kind}:${e.id}` === k))].filter(Boolean);
    const list = [...new Map(pick.map((e) => [`${e.kind}:${e.id}`, e])).values()].slice(0, 16);
    const fill = list.length ? list : ['maya', 'benji', 'tree-oak', 'house-wood', 'car', 'sun', 'cloud', 'flowers'].map((id) => entries().find((e) => e.id === id)).filter(Boolean);
    side.innerHTML = `<div class="lib-strip"><button class="tile all" id="ls-all"><i>${IC.search}</i><b>All things</b></button><div class="strip-row"></div></div>`;
    const row = side.querySelector('.strip-row'); const tmp = el('<div></div>'); tiles(tmp, fill); row.append(...tmp.querySelector('.lib-tiles').children);
    side.querySelector('#ls-all').onclick = () => { sfx('tap'); openDrawer(); };
  }
  function buildLibrary() {
    side.innerHTML = `<div class="lib">
      <div class="searchbar"><span class="mag">${IC.search}</span><input id="l-q" type="search" placeholder="Search for anything..." autocomplete="off" enterkeyhint="search">${canListen() ? `<button class="mic" id="l-mic" aria-label="Say it">${IC.mic}</button>` : ''}</div>
      <div class="cats" id="l-cats"></div><div class="lib-grid" id="l-grid"></div></div>`;
    const cats = side.querySelector('#l-cats');
    cats.innerHTML = `<button class="cat ${cat === 'suggest' ? 'on' : ''}" data-c="suggest"><i>⭐</i><span>For you</span></button>` + CATS.map((c) => `<button class="cat ${cat === c.id ? 'on' : ''}" data-c="${c.id}"><i>${c.emoji}</i><span>${c.name}</span></button>`).join('');
    cats.querySelectorAll('[data-c]').forEach((b) => { b.onclick = () => { sfx('tap'); cat = b.dataset.c; cats.querySelectorAll('.cat').forEach((x) => x.classList.toggle('on', x === b)); side.querySelector('#l-q').value = ''; showCat(); }; });
    const q = side.querySelector('#l-q'); let t = 0; let tFinal = 0;
    // results show as she types; "I don't have that" only once she has stopped typing
    q.oninput = () => { clearTimeout(t); clearTimeout(tFinal); t = setTimeout(() => doSearch(q.value, false), 200); tFinal = setTimeout(() => doSearch(q.value, true), 1800); };
    q.onkeydown = (e) => { if (e.key === 'Enter') { clearTimeout(t); clearTimeout(tFinal); q.blur(); doSearch(q.value, true); } };
    q.onblur = () => { clearTimeout(t); clearTimeout(tFinal); if (q.value.trim()) doSearch(q.value, true); };
    const mic = side.querySelector('#l-mic'); if (mic) mic.onclick = async () => { sfx('rec'); mic.classList.add('rec'); say('Say what you want to find.', { quiet: true }); const w = await listen(); mic.classList.remove('rec'); if (w) { q.value = w; doSearch(w); } };
    showCat();
  }
  let lastNote = '';
  function doSearch(v, final) {
    const grid = side.querySelector('#l-grid'); if (!grid) return; if (!v.trim()) { showCat(); return; }
    const { results, note } = search(v);
    if (!results.length && !final) { grid.innerHTML = '<div class="lib-sub searching">Looking...</div>'; return; }
    const showNote = note && final;
    grid.innerHTML = showNote ? `<div class="lib-note">${esc(note)}</div>` : '';
    if (!results.length) { grid.innerHTML += '<div class="lib-sub">Try one of these:</div>'; tiles(grid, SEARCH_IDEAS.flatMap((w) => search(w).results.slice(0, 1))); }
    else { tiles(grid, results); award('search'); }
    if (final && showNote && note !== lastNote) { lastNote = note; say(note); }
  }
  function showCat() {
    const grid = side.querySelector('#l-grid'); if (!grid) return; grid.innerHTML = ''; grid.scrollTop = 0;
    if (cat === 'suggest') {
      const castIds = [names.heroId, names.friendId, names.petId].filter(Boolean);
      if (castIds.length) { grid.appendChild(el('<div class="lib-sub">In this story</div>')); tiles(grid, castIds.map((id) => entries().find((e) => e.kind === 'person' && e.id === id)).filter(Boolean)); }
      const w = worldById(book.world || '') || null;
      if (w) { grid.appendChild(el(`<div class="lib-sub">${esc(w.name)}</div>`)); tiles(grid, [...(w.scenes || []).map((id) => entries().find((e) => e.kind === 'scene' && e.id === id)), ...(w.things || []).map((id) => entries().find((e) => e.kind === 'thing' && e.id === id)), ...(w.outfits || []).map((id) => entries().find((e) => e.kind === 'outfit' && e.id === id))].filter(Boolean)); }
      const used = (S.recent || []).map((k) => entries().find((e) => `${e.kind}:${e.id}` === k)).filter(Boolean);
      if (used.length) { grid.appendChild(el('<div class="lib-sub">Used lately</div>')); tiles(grid, used.slice(0, 12)); }
      if (!castIds.length && !w && !used.length) { grid.appendChild(el('<div class="lib-sub">Start with a place</div>')); tiles(grid, inCategory('scenes').slice(0, 8)); grid.appendChild(el('<div class="lib-sub">Some favourites</div>')); tiles(grid, ['maya', 'benji', 'tree-oak', 'house-wood', 'car', 'sun', 'cloud', 'flowers', 'cat'].map((id) => entries().find((e) => e.id === id)).filter(Boolean)); }
      return;
    }
    if (cat === 'people') {
      const groups = ['Kids', 'Grown-ups', 'Pets', 'Extras'];
      for (const g of groups) { grid.appendChild(el(`<div class="lib-sub">${g}</div>`)); tiles(grid, entries().filter((e) => e.kind === 'person' && e.group === g)); }
      grid.appendChild(el('<div class="lib-sub">Outfits (tap a person first)</div>')); tiles(grid, entries().filter((e) => e.kind === 'outfit'));
      return;
    }
    if (cat === 'worlds') {
      for (const b of worldBuckets()) {
        grid.appendChild(el(`<div class="lib-sub">${esc(b.name)}</div>`));
        const row = el('<div class="worlds"></div>');
        for (const w of b.worlds) { const btn = el(`<button class="world"><i>${w.emoji || '🌍'}</i><b>${esc(w.name)}</b><small>${esc(w.place || '')}</small></button>`); btn.onclick = () => { sfx('tap'); showWorld(w); }; row.appendChild(btn); }
        grid.appendChild(row);
      }
      return;
    }
    if (cat === 'stickers') {
      const have = STICKERS.filter((s) => S.stickers[s.id]);
      if (!have.length) { grid.appendChild(el('<div class="lib-note">Win stickers by making pages. Then you can stick them anywhere!</div>')); return; }
      const row = el('<div class="lib-tiles"></div>');
      for (const s of have) { const b = el(`<button class="tile sticker-tile"><span class="emo">${s.emoji}</span><b>${esc(s.name)}</b></button>`); b.onclick = () => addSticker(s.emoji); row.appendChild(b); }
      grid.appendChild(row); return;
    }
    tiles(grid, inCategory(cat));
  }
  function showWorld(w) {
    const grid = side.querySelector('#l-grid'); grid.innerHTML = '';
    const back = el(`<button class="lib-back">${IC.back}<span>All worlds</span></button>`); back.onclick = () => { sfx('tap'); showCat(); }; grid.appendChild(back);
    grid.appendChild(el(`<div class="lib-sub">${esc(w.name)}</div>`));
    tiles(grid, [...(w.scenes || []).map((id) => entries().find((e) => e.kind === 'scene' && e.id === id)), ...(w.things || []).map((id) => entries().find((e) => e.kind === 'thing' && e.id === id)), ...(w.outfits || []).map((id) => entries().find((e) => e.kind === 'outfit' && e.id === id))].filter(Boolean));
    book.world = book.world || w.id; S.stats.worlds[w.id] = 1; saveState();
  }
  function tileThumb(e) {
    if (e.kind === 'thing') return thumbURL(`t:${e.id}`, thingArt(e.id), 84);
    if (e.kind === 'scene') return thumbURL(`s:${e.id}`, sceneArt(e.id, 420, 300), 84);
    if (e.kind === 'person') return faceURL(e.id, 84);
    if (e.kind === 'outfit') return thumbURL(`o:${e.id}`, personArt({ id: names.heroId || 'maya', pose: 'stand', face: 'happy', outfit: e.id }), 84);
    return '';
  }
  function tiles(grid, list) {
    const row = el('<div class="lib-tiles"></div>');
    for (const e of list) {
      const locked = e.kind === 'outfit' && e.locked && !unlocked('outfit', e.id);
      const b = el(`<button class="tile ${e.kind} ${locked ? 'locked' : ''}"><img src="${tileThumb(e)}" alt="" draggable="false"><b>${esc(e.name)}</b>${locked ? `<i class="lk">${IC.lock}</i>` : ''}</button>`);
      b.onclick = () => { if (locked) { sfx('nope'); const nu = nextUnlock(); say(`Win more stickers to unlock ${e.name}${nu ? `: you need ${nu.at} stickers` : ''}.`); return; } addEntry(e); };
      if (!phone()) dragOut(b, e);
      row.appendChild(b);
    }
    grid.appendChild(row);
  }
  /** Drag a tile out of the library onto the page (tablet and laptop). */
  function dragOut(b, e) {
    b.addEventListener('pointerdown', (ev) => {
      if (e.kind === 'outfit') return;
      const sx = ev.clientX; const sy = ev.clientY; let ghost = null; let on = false;
      const mv = (m) => {
        if (!on) { if (Math.abs(m.clientX - sx) < 10 || Math.abs(m.clientX - sx) < Math.abs(m.clientY - sy)) { if (Math.abs(m.clientY - sy) > 12) cleanup(); return; } on = true; ghost = el(`<img class="drag-ghost" src="${tileThumb(e)}" width="90" height="90" alt="">`); document.getElementById('app').appendChild(ghost); try { b.setPointerCapture(ev.pointerId); } catch { /* ignore */ } sfx('pick'); }
        ghost.style.left = `${m.clientX}px`; ghost.style.top = `${m.clientY}px`;
      };
      const up = (u) => { const was = on; cleanup(); if (!was) return; const r = canvas.getBoundingClientRect(); const x = u.clientX - r.left; const y = u.clientY - r.top; if (x < 0 || y < 0 || x > r.width || y > r.height) return; const [px, py] = toPage(x, y); addEntry(e, px, py); b.dataset.dragged = '1'; setTimeout(() => { delete b.dataset.dragged; }, 50); };
      const cleanup = () => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', cleanup); if (ghost) ghost.remove(); };
      window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', cleanup);
    });
    b.addEventListener('click', (ev) => { if (b.dataset.dragged) { ev.stopImmediatePropagation(); ev.preventDefault(); } }, true);
  }
  function remember(e) { S.recent = [`${e.kind}:${e.id}`, ...(S.recent || []).filter((k) => k !== `${e.kind}:${e.id}`)].slice(0, 16); saveState(); }
  function currentPanel(px, py) { if (px != null) { const i = panelAt(page, px, py); if (i >= 0) return i; } if (sel && sel.panel != null) return sel.panel; return 0; }
  function addEntry(e, px, py) {
    sfx('drop'); remember(e); lastTouch = Date.now();
    if (e.kind === 'outfit') {
      const target = sel && sel.t === 'person' ? sel : page.objects.filter((o) => o.t === 'person').length === 1 ? page.objects.find((o) => o.t === 'person') : null;
      if (!target) { say('Tap a person on the page first, then pick the outfit.'); sfx('nope'); return; }
      checkpoint(); target.outfit = e.id; changed('obj'); award('outfit'); say(`${personById(target.who).name} is wearing the ${e.name.toLowerCase()} outfit!`); return;
    }
    checkpoint(); const pi = currentPanel(px, py); const P = panels(page)[pi];
    if (e.kind === 'scene') {
      page.objects = page.objects.filter((o) => !(o.t === 'scene' && o.panel === pi));
      page.objects.unshift(makeScene(e.id, pi)); changed('obj'); say(`${e.name}! Now add some people and things.`, { quiet: !!S.heard.scenePick }); S.heard.scenePick = 1; closeDrawer(); return;
    }
    const k = sizeFor(page, pi, e.kind === 'person' ? 'person' : 'thing');
    const x = px != null ? px : emptySpot(pi); const y = py != null ? py : P.y + P.h * 0.9;
    let o;
    if (e.kind === 'person') { o = makePerson(e.id, x, py != null ? py + 60 * k : y, k, pi, { flip: x > P.x + P.w / 2 }); S.stats.people[e.id] = 1; if (e.id === 'benji') award('benji'); if (['thatha', 'paati', 'lolo', 'lola'].includes(e.id)) award('grandparents'); }
    else { const t = thingById(e.id); const big = Math.max(t.w, t.h); const sk = k * (t.cat === 'sky' ? 1 : 1); o = makeThing(e.id, x, t.cat === 'sky' ? P.y + P.h * 0.35 : py != null ? py + (t.h * sk) / 2 : y, sk, pi, book); void big; }
    page.objects.push(o); sel = o; changed('obj'); closeDrawer();
    if (!S.heard.added) { S.heard.added = 1; say('Drag it to move it. Use the yellow corner to make it bigger or smaller.'); }
  }
  /** The spot along the bottom of a box that is furthest from everything already there. */
  function emptySpot(pi) {
    const P = panels(page)[pi]; const xs = page.objects.filter((o) => isPage(o) && o.panel === pi).map((o) => o.x);
    let best = P.x + P.w * 0.5; let bd = -1;
    for (const f of [0.18, 0.32, 0.5, 0.68, 0.82]) { const x = P.x + P.w * f; const d = xs.length ? Math.min(...xs.map((v) => Math.abs(v - x))) : 999; if (d > bd + 1) { bd = d; best = x; } }
    return best;
  }
  function addSticker(emoji) { checkpoint(); const P = panels(page)[currentPanel()]; const o = { id: uid('o'), t: 'sticker', emoji, x: P.x + P.w * (0.2 + Math.random() * 0.6), y: P.y + P.h * 0.2, s: 1, rot: (Math.random() - 0.5) * 20, panel: currentPanel() }; page.objects.push(o); sel = o; changed(); sfx('sticker'); closeDrawer(); }

  function buildCrayons() {
    const hints = hintFor ? Object.values(colourHints(hintFor)) : [];
    const special = SPECIAL.map((s) => ({ ...s, locked: !unlocked('crayon', s.id) }));
    side.innerHTML = `<div class="crayonbox"><div class="cb-head">${tool === 'eraser' ? 'Eraser: rub to take colour off' : 'Pick a colour'}</div><div class="crayons" id="c-list">
      ${CRAYONS.map((c) => `<button class="crayon ${c === colour && tool !== 'eraser' ? 'on' : ''} ${hints.includes(c) ? 'hint' : ''}" data-c="${c}" style="--c:${c}" aria-label="Crayon"><i></i></button>`).join('')}
      ${special.map((s) => `<button class="crayon special ${s.c === colour ? 'on' : ''} ${s.locked ? 'locked' : ''}" data-c="${s.c}" data-lock="${s.locked ? 1 : ''}" style="--c:${s.c.split(':')[1]}" aria-label="${s.name}"><i class="${s.c.split(':')[0]}"></i>${s.locked ? `<em>${IC.lock}</em>` : ''}</button>`).join('')}
    </div></div>`;
    side.querySelectorAll('[data-c]').forEach((b) => { b.onclick = () => { if (b.dataset.lock) { sfx('nope'); const nu = nextUnlock(); say(`Special crayons unlock with stickers${nu ? `. ${nu.name} at ${nu.at} stickers` : ''}.`); return; } sfx('pick'); colour = b.dataset.c; if (tool === 'eraser') tool = 'crayon'; buildTools(); buildCrayons(); }; });
    const on = side.querySelector('.crayon.on'); if (on && on.scrollIntoView) on.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
  function buildDrawSide() {
    side.innerHTML = `<div class="crayonbox"><div class="cb-head">Pencil colour</div><div class="crayons pencils">${['#2b2a2e', '#7a7a7a', '#1e88e5', '#e53935', '#43a047', '#8e24aa', '#fb8c00', '#795548'].map((c) => `<button class="crayon pencil ${S.pencil === c ? 'on' : ''}" data-c="${c}" style="--c:${c}"><i></i></button>`).join('')}</div>
      <div class="cb-head">Pencil size</div><div class="sizes">${[3, 6, 12].map((w) => `<button class="size ${(S.pencilW || 6) === w ? 'on' : ''}" data-w="${w}"><i style="width:${w * 2 + 4}px;height:${w * 2 + 4}px"></i></button>`).join('')}</div>
      <p class="hint">Close your shapes, then colour them in with the crayons!</p></div>`;
    side.querySelectorAll('[data-c]').forEach((b) => { b.onclick = () => { sfx('tap'); S.pencil = b.dataset.c; saveState(); buildDrawSide(); }; });
    side.querySelectorAll('[data-w]').forEach((b) => { b.onclick = () => { sfx('tap'); S.pencilW = +b.dataset.w; saveState(); buildDrawSide(); }; });
  }
  function buildWords() {
    const ppl = page.objects.filter((o) => o.t === 'person');
    side.innerHTML = `<div class="words">
      <div class="cb-head">Who is talking?</div>
      <div class="speakers">${ppl.length ? ppl.map((o) => `<button class="speaker" data-o="${o.id}"><img src="${faceURL(o.who, 64)}" alt=""><b>${esc(personById(o.who).name)}</b></button>`).join('') : '<p class="hint">Add people in the Scene step first.</p>'}</div>
      ${hasNarration(page) || isCover ? `<button class="btn wide" id="w-narr">${IC.caption}<span>${isCover ? 'Change the title' : page.narration.text ? 'Change the story line' : 'Write the story line'}</span></button>` : ''}
      <div class="cb-head">Boxes</div><div class="chips">${CAPTIONS.map((c) => `<button class="chip" data-cap="${esc(c)}">${esc(c)}</button>`).join('')}</div>
      <div class="cb-head">Sound words</div><div class="chips sfxs">${SFX_WORDS.map((c, i) => `<button class="chip sfx" data-sfx="${esc(c)}" style="--c:${SFX_COLOURS[i % SFX_COLOURS.length]}">${esc(c)}</button>`).join('')}</div>
    </div>`;
    side.querySelectorAll('[data-o]').forEach((b) => { b.onclick = () => { sfx('tap'); talkSheet(page.objects.find((o) => o.id === b.dataset.o)); }; });
    const nb = side.querySelector('#w-narr'); if (nb) nb.onclick = () => { sfx('tap'); isCover ? titleSheet() : narrationSheet(); };
    side.querySelectorAll('[data-cap]').forEach((b) => { b.onclick = () => { addBubble({ style: 'caption', text: tr(b.dataset.cap) }); award('caption'); }; });
    side.querySelectorAll('[data-sfx]').forEach((b) => { b.onclick = () => { addBubble({ style: 'sfx', text: tr(b.dataset.sfx), colour: getComputedStyle(b).getPropertyValue('--c').trim() }); award('sfx'); sfx('pop'); }; });
  }

  // ── speech bubbles ──
  function addBubble(o2, speaker = null) {
    checkpoint(); const pi = speaker ? speaker.panel : currentPanel(); const P = panels(page)[pi];
    const b = { id: uid('o'), t: 'bubble', style: 'speech', text: '', speaker: speaker ? speaker.id : null, x: P.x + P.w / 2, y: P.y + 110, panel: pi, ...o2 };
    if (b.style === 'caption') { const L = layoutBubble(b); b.x = P.x + L.w / 2 + 8; b.y = P.y + L.h / 2 + 8; }
    else if (b.style === 'sfx') { b.x = P.x + P.w * (0.3 + Math.random() * 0.4); b.y = P.y + P.h * 0.3; }
    else if (speaker) placeBubble(b, speaker);
    page.objects.push(b); sel = b; S.stats.bubbles++; saveState(); changed(); return b;
  }
  function placeBubble(b, speaker) {
    const P = panels(page)[speaker.panel]; const L = layoutBubble(b); const top = topOf(speaker, page); const m = mouthOf(speaker, page);
    let x = m[0] + (m[0] > P.x + P.w / 2 ? -L.w * 0.25 : L.w * 0.25); let y = top - L.h / 2 - 30;
    x = Math.max(P.x + L.w / 2 + 10, Math.min(P.x + P.w - L.w / 2 - 10, x)); y = Math.max(P.y + L.h / 2 + 10, Math.min(P.y + P.h - L.h / 2 - 10, y));
    // keep clear of other bubbles
    for (let k = 0; k < 6; k++) { const hit = page.objects.find((o) => o.t === 'bubble' && o !== b && o.panel === b.panel && Math.abs(o.x - x) < (layoutBubble(o).w + L.w) / 2 && Math.abs(o.y - y) < (layoutBubble(o).h + L.h) / 2); if (!hit) break; y = hit.y + (layoutBubble(hit).h + L.h) / 2 + 10; if (y > P.y + P.h - L.h / 2) { y = P.y + L.h / 2 + 10; x = x < P.x + P.w / 2 ? x + L.w * 0.6 : x - L.w * 0.6; } }
    b.x = x; b.y = y;
  }
  function roleOf(o) { if (!o || o.t !== 'person') return null; if (o.who === names.heroId) return 'hero'; if (o.who === names.friendId) return 'friend'; if (o.who === names.petId) return 'pet'; return 'friend'; }
  function suggestions(o) {
    const role = roleOf(o); const out = []; const p = personById(o.who);
    const card = page.plan && page.plan.card; const nm = { ...names, hero: names.hero, friend: names.friend, pet: names.pet };
    // replying to a question on the page before
    const prevQ = prevQuestion();
    if (prevQ && prevQ.who !== o.who) out.push(...REPLIES.slice(0, 2).map(tr));
    if (card && card.lines && card.lines[role]) out.push(...card.lines[role].map((l) => fill(card.own ? l : trT(l), nm)));
    if (p.body === 'dog' && !out.length) out.push(...['Woof!', 'Woof woof!', 'Grrr... woof!'].map(tr));
    out.push(...(MOOD_LINES[o.face] || MOOD_LINES.happy).map(tr));
    return [...new Set(out)].slice(0, 3);
  }
  let prevQCache = null;
  function prevQuestion() { return prevQCache; }
  (async () => { if (idx > 0 && comic && !isCover) { const pp = await getPage(book.pages[idx - 1]); if (pp) { const q = [...pp.objects].reverse().find((o) => o.t === 'bubble' && /\?\s*$/.test(o.text)); if (q) { const sp = pp.objects.find((o) => o.id === q.speaker); prevQCache = { text: q.text, who: sp ? sp.who : null }; } } } })();
  /** Pick who is talking, with their faces, then write what they say. */
  function whoTalks(ppl) {
    const seen = new Set(); const list = ppl.filter((o) => (seen.has(o.who) && o.panel !== 0 ? false : (seen.add(o.who), true)));
    say('Who is talking?'); flashPeople();
    const m = modal(`<h2>Who is talking?</h2><div class="speakers big">${list.map((o) => `<button class="speaker" data-o="${o.id}"><img src="${faceURL(o.who, 96)}" alt=""><b>${esc(personById(o.who).name)}</b></button>`).join('')}</div><button class="btn" id="wt-x">Close</button>`, { small: true, dismiss: true });
    m.root.querySelectorAll('[data-o]').forEach((b) => { b.onclick = () => { sfx('tap'); m.close(); talkSheet(page.objects.find((o) => o.id === b.dataset.o)); }; });
    m.$('#wt-x').onclick = () => m.close();
  }
  function talkSheet(o, bubble = null) {
    if (!o) return; const P = personById(o.who); const sug = suggestions(o); let style = bubble ? bubble.style : 'speech'; let rec = bubble ? bubble.rec : null;
    const prevQ = prevQuestion();
    const m = modal(`<h2>What does ${esc(P.name)} say?</h2>
      ${prevQ && prevQ.who !== o.who ? `<p class="hint">On the last page: "${esc(prevQ.text)}" What does ${esc(P.name)} answer?</p>` : ''}
      <div class="styles">${STYLES.map((s) => `<button class="chip ${s.id === style ? 'on' : ''}" data-s="${s.id}">${s.id === 'speech' ? IC.bubble : s.id === 'think' ? IC.think : s.id === 'shout' ? IC.shout : IC.bubble}<span>${s.name}</span></button>`).join('')}</div>
      <div class="lines">${sug.map((l, i) => `<div class="line"><button class="btn line-pick" data-i="${i}">${esc(l)}</button><button class="tb hear" data-h="${i}" aria-label="Hear it">${IC.again}</button></div>`).join('')}</div>
      <button class="btn wide" id="t-own">${IC.pencil}<span>Make my own words</span></button>
      ${canRecord() ? `<button class="btn wide ${rec ? 'on' : ''}" id="t-rec">${IC.mic}<span>${rec ? 'Your voice is saved: record again' : `Record how ${esc(P.name)} says it`}</span></button>` : ''}
      <div class="row gap">${bubble ? `<button class="btn" id="t-del">${IC.bin}<span>Remove</span></button>` : ''}<button class="btn" id="t-x">Close</button></div>`, { sheet: true, dismiss: true });
    m.root.querySelectorAll('[data-s]').forEach((b) => { b.onclick = () => { sfx('tap'); style = b.dataset.s; m.root.querySelectorAll('[data-s]').forEach((x) => x.classList.toggle('on', x === b)); if (bubble) { checkpoint(); bubble.style = style; placeBubble(bubble, o); changed(); } }; });
    m.root.querySelectorAll('[data-h]').forEach((b) => { b.onclick = () => speak(sug[+b.dataset.h], { force: true, who: P }); });
    m.root.querySelectorAll('[data-i]').forEach((b) => { b.onclick = () => { setWords(sug[+b.dataset.i]); }; });
    const setWords = (text) => {
      m.close(); sfx('pop');
      if (bubble) { checkpoint(); bubble.text = text; bubble.style = style; placeBubble(bubble, o); changed(); }
      else { const b = addBubble({ style, text, rec }, o); bubble = b; }
      award('first-bubble'); if (style === 'think') award('think'); if (style === 'shout') award('shout');
      speak(text, { who: P }); if (rec) getAudio(rec).then((bl) => bl && playBlob(bl));
    };
    m.$('#t-own').onclick = () => { m.close(); ownWords(`What does ${P.name} say?`, bubble ? bubble.text : '', (t) => { if (bubble) { checkpoint(); bubble.text = t; bubble.style = style; placeBubble(bubble, o); changed(); } else addBubble({ style, text: t, rec }, o); award('first-bubble'); }); };
    const rb = m.$('#t-rec'); if (rb) rb.onclick = () => { m.close(); recordSheet(`Say it like ${P.name}!`, async (blob) => { const id = await saveAudio(blob); rec = id; award('record'); if (bubble) { checkpoint(); bubble.rec = id; changed(); } toast('Voice saved! Now pick the words.'); talkSheet(o, bubble); }); };
    const db = m.$('#t-del'); if (db) db.onclick = () => { checkpoint(); page.objects = page.objects.filter((x) => x !== bubble); sel = null; changed(); m.close(); };
    m.$('#t-x').onclick = () => m.close();
    say(`What does ${P.name} say? Pick one, or make your own.`, { quiet: !!S.heard.talk }); S.heard.talk = 1;
  }
  function ownWords(title, start, done) {
    let text = start || '';
    const tiles = [...new Set([names.hero, names.friend, names.pet].filter(Boolean).concat(WORD_TILES.map(tr)))];
    const m = modal(`<h2>${esc(title)}</h2><div class="own"><input id="ow-t" class="own-input" maxlength="120" value="${esc(text)}" placeholder="Tap the words, or type">
      <div class="own-row"><button class="tb" id="ow-back" aria-label="Delete a word">${IC.back}</button>${canListen() ? `<button class="tb" id="ow-mic" aria-label="Say it">${IC.mic}</button>` : ''}</div></div>
      <div class="tiles">${tiles.map((w) => `<button class="wt" data-w="${esc(w)}">${esc(w)}</button>`).join('')}</div>
      <div class="row gap"><button class="btn" id="ow-x">Cancel</button><button class="btn primary" id="ow-ok">${IC.check}<span>Done</span></button></div>`, { sheet: true });
    const inp = m.$('#ow-t');
    m.root.querySelectorAll('[data-w]').forEach((b) => { b.onclick = () => { sfx('tap'); const w = b.dataset.w; inp.value = (/[!?]/.test(w) ? inp.value.trimEnd() + w : `${inp.value.trimEnd()} ${w}`).trim().slice(0, 120); }; });
    m.$('#ow-back').onclick = () => { inp.value = inp.value.trim().split(' ').slice(0, -1).join(' '); };
    const mic = m.$('#ow-mic'); if (mic) mic.onclick = async () => { mic.classList.add('rec'); const w = await listen(); mic.classList.remove('rec'); if (w) inp.value = `${inp.value} ${w}`.trim().slice(0, 120); };
    m.$('#ow-x').onclick = () => m.close();
    m.$('#ow-ok').onclick = () => { const t = inp.value.trim(); if (!t) { sfx('nope'); return; } m.close(); sfx('pop'); done(t.charAt(0).toUpperCase() + t.slice(1)); };
  }
  function recordSheet(title, done) {
    let recr = null; let blob = null;
    const m = modal(`<h2>${esc(title)}</h2><button class="recbtn" id="r-go">${IC.mic}<span>Tap to record</span></button>
      <div class="row gap"><button class="btn" id="r-play" disabled>${IC.play}<span>Listen</span></button><button class="btn" id="r-x">Cancel</button><button class="btn primary" id="r-ok" disabled>${IC.check}<span>Keep it</span></button></div>`, { small: true });
    const go = m.$('#r-go');
    go.onclick = async () => {
      if (recr) { blob = await recr.stop(); recr = null; go.classList.remove('rec'); go.querySelector('span').textContent = 'Record again'; m.$('#r-play').disabled = !blob; m.$('#r-ok').disabled = !blob; return; }
      try { hush(); recr = await startRecording(8000); go.classList.add('rec'); go.querySelector('span').textContent = 'Recording... tap to stop'; recr.done.then((b) => { if (recr) { blob = b; recr = null; go.classList.remove('rec'); go.querySelector('span').textContent = 'Record again'; m.$('#r-play').disabled = !blob; m.$('#r-ok').disabled = !blob; } }); }
      catch { toast('The microphone is not allowed. Ask a grown-up!'); m.close(); }
    };
    m.$('#r-play').onclick = () => playBlob(blob);
    m.$('#r-x').onclick = async () => { if (recr) await recr.stop(); m.close(); };
    m.$('#r-ok').onclick = () => { m.close(); if (blob) done(blob); };
  }
  function narrationSheet() {
    const card = page.plan && page.plan.card; const opts = [];
    if (card && card.narr) opts.push(fill(card.own ? card.narr : trT(card.narr), names));
    opts.push(...(idx === 0 ? ['Once upon a time...', `This is ${names.hero}.`] : ['Then...', 'Meanwhile...', 'The next day...']).map(tr));
    const list = [...new Set(opts)].slice(0, 3);
    const m = modal(`<h2>The story line</h2><p class="hint">This goes at the top of the page and tells what is happening.</p>
      <div class="lines">${list.map((l, i) => `<div class="line"><button class="btn line-pick" data-i="${i}">${esc(l)}</button><button class="tb hear" data-h="${i}">${IC.again}</button></div>`).join('')}</div>
      <button class="btn wide" id="n-own">${IC.pencil}<span>Make my own</span></button>
      ${page.narration.text ? `<button class="btn wide" id="n-del">${IC.bin}<span>No story line</span></button>` : ''}
      <button class="btn" id="n-x">Close</button>`, { sheet: true, dismiss: true });
    const set = (t) => { checkpoint(); page.narration.text = t; changed(); m.close(); sfx('pop'); speak(t); buildWords(); };
    m.root.querySelectorAll('[data-i]').forEach((b) => { b.onclick = () => set(list[+b.dataset.i]); });
    m.root.querySelectorAll('[data-h]').forEach((b) => { b.onclick = () => speak(list[+b.dataset.h], { force: true }); });
    m.$('#n-own').onclick = () => { m.close(); ownWords('What happens on this page?', page.narration.text, (t) => { checkpoint(); page.narration.text = t; changed(); buildWords(); }); };
    const d = m.$('#n-del'); if (d) d.onclick = () => set('');
    m.$('#n-x').onclick = () => m.close();
  }
  function titleSheet() {
    const cols = ['#ffc94a', '#ff5a5f', '#4a90e2', '#4caf50', '#ff7eb3', '#ffffff', '#8b5fbf', ...(unlocked('foil', 'gold') ? ['gold'] : [])];
    page.title = page.title || { text: book.title, colour: '#ffc94a' };
    const m = modal(`<h2>The title</h2><p class="hint">${esc(page.title.text)}</p><div class="chips">${cols.map((c) => `<button class="swatch ${page.title.colour === c ? 'on' : ''}" data-c="${c}" style="background:${c === 'gold' ? 'linear-gradient(135deg,#a87a14,#f6d66b,#c79a2a)' : c}"></button>`).join('')}</div>
      <button class="btn wide" id="ti-own">${IC.pencil}<span>Change the words</span></button><button class="btn primary" id="ti-ok">OK</button>`, { small: true, dismiss: true });
    m.root.querySelectorAll('[data-c]').forEach((b) => { b.onclick = () => { checkpoint(); page.title.colour = b.dataset.c; changed(); m.root.querySelectorAll('[data-c]').forEach((x) => x.classList.toggle('on', x === b)); sfx('tap'); }; });
    m.$('#ti-own').onclick = () => { m.close(); ownWords('What is your book called?', page.title.text, (t) => { checkpoint(); page.title.text = t; book.title = t; changed(); buildTop(); }); };
    m.$('#ti-ok').onclick = () => m.close();
  }
  function flashPeople() { root.classList.add('flash-people'); setTimeout(() => root.classList.remove('flash-people'), 1600); }

  // ── story cards ──
  function cardPicker() {
    if (!comic || isCover) return;
    const story = storyById(book.story); const stages = arc(book.length); const stage = stages[Math.min(idx, stages.length - 1)];
    const used = new Set(book.usedCards || []);
    let pool = (story.cards[stage] || []).filter((c) => !used.has(c.text));
    if (story.trip && stage === 'try') pool = pool.filter((c) => !used.has(c.text));
    if (pool.length < 3) pool = pool.concat(GENERIC[stage].filter((c) => !used.has(c.text) && !pool.includes(c)));
    if (pool.length < 2) pool = pool.concat(GENERIC[stage]);
    const pick = shuffle(pool).slice(0, story.own ? 0 : 3);
    if (!story.own && Math.random() < 0.35 && idx > 0 && idx < book.length - 1) pick[2] = TWISTS[Math.floor(Math.random() * TWISTS.length)];
    const title = story.own ? OWN_PROMPT[stage] : 'What happens now?';
    const m = modal(`<div class="cardpick"><div class="cp-head"><span class="cp-stage">Page ${idx + 1} of ${book.length} · ${STAGE_NAME[stage]}</span><h2>${esc(title)}</h2></div>
      <div class="cards">${pick.map((c, i) => `<button class="card ${c.twist ? 'twist' : ''}" data-i="${i}"><img src="${cardThumb(c)}" alt=""><span>${c.twist ? '<em>Twist!</em> ' : ''}${esc(fill(c.own ? c.text : trT(c.text), names))}</span></button>`).join('')}</div>
      ${canListen() || canRecord() ? `<button class="btn wide" id="cp-mine">${IC.mic}<span>My idea: say it out loud</span></button>` : ''}
      <button class="btn wide" id="cp-own">${IC.pencil}<span>${story.own ? 'Write my idea' : 'My idea: write it'}</span></button></div>`, { cls: 'wide' });
    m.root.querySelectorAll('[data-i]').forEach((b) => { b.onclick = () => { const c = pick[+b.dataset.i]; m.close(); choose(c); }; });
    const mine = m.$('#cp-mine'); if (mine) mine.onclick = () => { m.close(); sayIdea(stage); };
    m.$('#cp-own').onclick = () => { m.close(); ownWords('What happens on this page?', '', (t) => choose(ownCard(t, stage))); };
    const read = async () => { await speak(story.own ? tr(title) : tr(`Page ${idx + 1}. What happens now?`)); for (const c of pick) { if (!document.body.contains(m.root)) return; await speak(fill(c.own ? c.text : trT(c.text), names), { interrupt: false }); } };
    read();
  }
  /** The page's title line: hear it, change the words, or pick a new idea. */
  function renameBook() {
    ownWords('What is your book called?', book.title, (t) => { checkpoint(); book.title = t; if (page.title && isCover) page.title.text = t; saveBook(book); changed(); buildTop(); say(`${t}. Great name!`); });
  }
  function untouched() { return page.objects.every((o) => o.t !== 'bubble' && !(o.strokes && o.strokes.length) && !(o.fills && Object.keys(o.fills).length)) && !page.ink.length; }
  /** Big arrows at the sides of the page, like turning pages in a real book. */
  function buildFlip() {
    const chev = (d) => `<svg viewBox="0 0 24 24"><path d="${d}" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    const made = book.pages.filter(Boolean).length;
    let prev = null; let next = null;
    if (isCover) prev = { to: { index: Math.max(0, made - 1) }, label: `Page ${Math.max(1, made)}` };
    else {
      if (idx > 0) prev = { to: { index: idx - 1 }, label: `Page ${idx}` };
      if (book.pages[idx + 1] || (!comic && idx + 1 < book.length)) next = { to: { index: idx + 1 }, label: `Page ${idx + 2}` };
      else if (comic && book.cover && idx + 1 >= book.length) next = { to: { cover: true }, label: 'Cover' };
    }
    for (const [sel2, it, d] of [['#f-prev', prev, 'M15 5l-7 7 7 7'], ['#f-next', next, 'M9 5l7 7-7 7']]) {
      const b = $(sel2); b.classList.toggle('hidden', !it); if (!it) continue;
      b.innerHTML = `${chev(d)}<small>${it.label}</small>`; b.setAttribute('aria-label', it.label);
      b.onclick = () => { sfx('page'); app.go('page', { bookId: book.id, ...it.to }); };
    }
  }
  function planSheet() {
    say(`Page ${idx + 1}: ${page.plan.text}`); if (page.plan.rec) getAudio(page.plan.rec).then(playBlob);
    const m = modal(`<h2>Page ${idx + 1}</h2><p class="idea-text">${esc(page.plan.text)}</p>
      <div class="row gap wrap"><button class="btn" id="ps-hear">${IC.sound}<span>Hear it</span></button><button class="btn" id="ps-edit">${IC.pencil}<span>Change the words</span></button><button class="btn" id="ps-new">${IC.idea}<span>A new idea</span></button><button class="btn primary" id="ps-x">Close</button></div>`, { small: true, dismiss: true });
    m.$('#ps-hear').onclick = () => { sfx('tap'); if (page.plan.rec) getAudio(page.plan.rec).then(playBlob); else speak(page.plan.text); };
    m.$('#ps-edit').onclick = () => { m.close(); ownWords(`Page ${idx + 1} is called...`, page.plan.text, (t) => {
      checkpoint(); const old = page.plan.text; const fresh = page.plan.card && page.plan.card.own && untouched();
      if (fresh) { const c2 = ownCard(t, arc(book.length)[Math.min(idx, arc(book.length).length - 1)]); page.plan = { ...page.plan, text: c2.text, card: c2 }; page.narration.text = c2.narr; changed(); refreshHead(); setScene(true); buildSide(); speak(c2.text); return; }
      page.plan = { ...page.plan, text: t };
      // the story line follows the title if it was the same words
      if (page.plan.card && page.plan.card.own && page.narration.text.replace(/[.!?]$/, '') === old.replace(/[.!?]$/, '')) page.narration.text = /[.!?]$/.test(t) ? t : `${t}.`;
      changed(); refreshHead(); buildSide(); speak(t);
    }); };
    m.$('#ps-new').onclick = () => { m.close(); cardPicker(); };
    m.$('#ps-x').onclick = () => m.close();
  }
  /** Her own idea becomes the page: her words as the story line, and a picture made from them. */
  function ownCard(text, stage) {
    let words = String(text).trim().replace(/\s+/g, ' ').replace(/\bi\b/g, 'I');
    for (const p of allPeople()) words = words.replace(new RegExp(`\\b${p.name.replace(/[^A-Za-z ]/g, '')}\\b`, 'gi'), p.name);
    const sentence = words.charAt(0).toUpperCase() + words.slice(1);
    const sc = sceneFromWords(words, names, worldScene());
    // things to say that fit her idea, not the story's usual lines
    const th = (sc.t || []).map(([id]) => thingById(id)).find((x) => x && x.cat !== 'sky'); const T = th && !isNb() ? th.name.toLowerCase() : null; // Norwegian needs the right ending, so it says "this" instead
    const face = sc.p && sc.p[0] ? sc.p[0][2] : 'happy';
    const lines = face === 'sad' || face === 'scared' ? { hero: ['Oh no!', 'What do we do now?', 'I feel sad.'], friend: ['Don\'t worry!', 'I\'ll help you!', 'We can fix it!'], pet: ['Woof?', 'Whimper...', 'Woof woof!'] }
      : { hero: [T ? `Look at the ${T}!` : 'Look at this!', 'This is so much fun!', 'Wow!'], friend: ['Yay!', T ? `I love the ${T}!` : 'Me too!', 'Let\'s go!'], pet: ['Woof!', 'Woof woof!', 'Yip yip!'] };
    for (const k of Object.keys(lines)) lines[k] = lines[k].map(tr);
    return { ...(GENERIC[stage][0]), text: sentence, narr: /[.!?]$/.test(sentence) ? sentence : `${sentence}.`, scene: sc, lines, own: true };
  }
  /** Saying the idea out loud: the words appear as she talks, then become the page. */
  function sayIdea(stage) {
    const live = listenLive((t) => { const el2 = m.root.querySelector('#li-text'); if (el2) el2.textContent = t; });
    if (!live) {
      // no speech-to-text on this browser: keep her voice, then write the words with the word tiles
      recordSheet('What happens on this page?', async (blob) => { const id = await saveAudio(blob); award('record'); say('Now tap the words to write it down.'); ownWords('Write what happens', '', (t) => choose(ownCard(t, stage), id)); });
      return;
    }
    hush(); sfx('rec');
    const m = modal(`<h2>Tell me what happens!</h2><div class="listening"><span class="mic-wave">${IC.mic}</span><p id="li-text" class="li-text">Listening...</p></div>
      <div class="row gap wrap"><button class="btn" id="li-type">${IC.pencil}<span>Type it instead</span></button><button class="btn primary" id="li-done">${IC.check}<span>That's it</span></button></div>`, { small: true });
    let finished = false;
    const finish = async () => {
      if (finished) return; finished = true; live.stop(); const t = (await live.done).trim();
      m.close();
      if (!t) { say('I didn\'t hear anything. Try again, or type it.'); confirmIdea('', stage); return; }
      confirmIdea(t, stage);
    };
    m.$('#li-done').onclick = finish;
    m.$('#li-type').onclick = () => { finished = true; live.stop(); m.close(); ownWords('What happens on this page?', '', (t) => choose(ownCard(t, stage))); };
    live.done.then(() => { if (!finished) setTimeout(finish, 300); });
  }
  function confirmIdea(t, stage) {
    const m = modal(`<h2>Your idea</h2><p class="idea-text">${t ? esc(t) : '...'}</p>
      <div class="row gap wrap"><button class="btn" id="ci-again">${IC.mic}<span>Say it again</span></button><button class="btn" id="ci-type">${IC.pencil}<span>Change the words</span></button>${t ? `<button class="btn primary big" id="ci-ok">${IC.check}<span>Make the page</span></button>` : ''}</div>`, { small: true });
    if (t) speak(t);
    m.$('#ci-again').onclick = () => { m.close(); sayIdea(stage); };
    m.$('#ci-type').onclick = () => { m.close(); ownWords('What happens on this page?', t, (x) => choose(ownCard(x, stage))); };
    const ok = m.$('#ci-ok'); if (ok) ok.onclick = () => { m.close(); choose(ownCard(t, stage)); };
  }
  function cardThumb(c) {
    const bg = c.scene && c.scene.bg === '@' ? worldScene() : c.scene ? c.scene.bg : 'park';
    return thumbURL(`sc:${bg}`, sceneArt(bg || 'park', 420, 300), 120);
  }
  function worldScene() { const w = worldById(book.world || ''); return (w && w.scenes && w.scenes[0]) || 'park'; }
  function choose(c, rec = null) {
    checkpoint(); sfx('good');
    page.plan = { text: fill(c.own ? c.text : trT(c.text), names), card: c, rec };
    book.usedCards = [...(book.usedCards || []), c.text];
    if (c.twist) award('twist');
    if (c.narr && (c.own || !page.narration.text)) page.narration.text = fill(c.own ? c.narr : trT(c.narr), names);
    if (c.place) book.world = c.place;
    changed(); refreshHead();
    // a picture nobody has touched yet follows the new idea; one she has worked on stays hers
    if (!page.objects.length || (c.own && untouched())) { setScene(true); say(`${c.own ? 'Great idea!' : 'Good choice!'} Here is a picture to start with. Move things, colour them in, and tap Talk to make them speak.`); }
    else say('Good idea! Change the picture to match.');
    buildTools();
  }
  let sceneTry = 0;
  function setScene(auto = false) {
    if (!page.plan) { cardPicker(); return; }
    const c = page.plan.card; const sc = (c && c.scene) || GENERIC.start[0].scene;
    checkpoint(); const again = !auto && page.objects.some((o) => o.t !== 'bubble'); sceneTry = again ? sceneTry + 1 : 0;
    const stages = arc(book.length); const stage = stages[Math.min(idx, stages.length - 1)];
    // big moments get a second box with a close-up, like a real comic
    if (auto && ['problem', 'big'].includes(stage) && !storyById(book.story).own) page.layout = 'two';
    const bg = sc.bg === '@' ? worldScene() : sc.bg;
    const prevBg = book.lastBackdrop && book.lastBackdrop.scene === bg ? book.lastBackdrop : null;
    page.objects = page.objects.filter((o) => o.t === 'bubble');
    const nPanels = panels(page).length;
    for (let pi = 0; pi < nPanels; pi++) { const s2 = makeScene(bg, pi); if (prevBg) s2.fills = { ...prevBg.fills }; page.objects.splice(pi, 0, s2); }
    const P = panels(page)[0]; const kp = sizeFor(page, 0, 'person'); const kt = sizeFor(page, 0, 'thing');
    const flipAll = sceneTry % 2 === 1; const fx = (x) => (flipAll ? 1 - x : x);
    for (const [id, x, size] of sc.t || []) { const t = thingById(id); if (!t) continue; page.objects.push(makeThing(id, P.x + P.w * fx(x), t.cat === 'sky' ? P.y + P.h * 0.3 : P.y + P.h * 0.94, kt * (size || 1), 0, book)); }
    const roles = sc.p || [];
    for (const [role, pose0, face, x, flip] of roles) {
      const who = names[`${role}Id`] || (personById(role).id === role ? role : null); if (!who) continue;
      const pose = sceneTry >= 2 && pose0 === 'stand' ? ['wave', 'point', 'cheer'][sceneTry % 3] : pose0;
      const pp = makePerson(who, P.x + P.w * fx(x), P.y + P.h * 0.97, kp * (personById(who).body === 'dog' ? 1.15 : 1), 0, { pose, face, outfit: sc.outfit && who !== names.petId && !who.startsWith('hp-') && !who.startsWith('lk-') && !personById(who).look.outfit ? sc.outfit : 'none', flip: fx(x) > 0.5 });
      page.objects.push(pp); S.stats.people[who] = 1;
    }
    if (nPanels > 1) {
      // box 2: the main character up close, showing how they feel
      const P2 = panels(page)[1]; const lead = roles.find((r) => names[`${r[0]}Id`]) || roles[0];
      const who = lead ? (names[`${lead[0]}Id`] || lead[0]) : names.heroId;
      if (who && personById(who)) { const art = personArtFor(who); const sc2 = (P2.h * 1.25) / art.h; const o = makePerson(who, P2.x + P2.w * 0.4, P2.y + 30 + art.h * sc2 * 0.93, sc2, 1, { pose: lead ? lead[1] : 'stand', face: lead ? lead[2] : 'surprised', outfit: sc.outfit && who !== names.petId ? sc.outfit : 'none' }); page.objects.push(o); }
    }
    changed('obj'); sfx('whoosh'); sparkle(window.innerWidth / 2, window.innerHeight / 2, 18, 200);
    if (!auto) say(again ? 'A new picture! Tap again for another one.' : 'Here is your scene! Move things around, make them bigger or smaller, or add more. Then colour it in.');
  }
  function personArtFor(who) { return personArt({ id: who, pose: 'stand', face: 'happy' }); }
  async function samePlace() {
    if (idx === 0) return; const prev = await getPage(book.pages[idx - 1]); if (!prev) return;
    const bg = prev.objects.find((o) => o.t === 'scene'); if (!bg) { say('The last page has no place yet.'); sfx('nope'); return; }
    checkpoint(); page.objects = page.objects.filter((o) => !(o.t === 'scene' && o.panel === 0)); page.objects.unshift({ ...JSON.parse(JSON.stringify(bg)), id: uid('o'), panel: 0 }); changed('obj'); sfx('whoosh'); say('Same place as the last page, colours and all!');
  }
  function paperPicker() {
    const list = [['plain', 'Plain'], ['diary', 'Diary lines'], ['squared', 'Squared'], ['map', 'Old map']];
    const m = modal(`<h2>Which paper?</h2><div class="cards panels-pick">${list.map(([id, name]) => { const lk = !unlocked('paper', id); return `<button class="card ${(book.paper || 'plain') === id ? 'on' : ''}" data-p="${id}" ${lk ? 'data-lock="1"' : ''}><i class="paper-sw paper-${id}"></i><span>${name}${lk ? ' 🔒' : ''}</span></button>`; }).join('')}</div><button class="btn" id="pa-x">Close</button>`, { small: true, dismiss: true });
    m.root.querySelectorAll('[data-p]').forEach((b) => { b.onclick = () => { if (b.dataset.lock) { sfx('nope'); const nu = nextUnlock(); say(`Win more stickers to unlock this paper${nu ? `: ${nu.name} at ${nu.at} stickers` : ''}.`); return; } book.paper = b.dataset.p; saveBook(book); redraw(); sfx('page'); m.close(); }; });
    m.$('#pa-x').onclick = () => m.close();
  }
  function panelPicker() {
    const m = modal(`<h2>How many boxes on this page?</h2><div class="cards panels-pick">${[['one', '1 big picture'], ['two', '2 pictures'], ['three', '3 pictures']].map(([id, name]) => `<button class="card ${page.layout === id ? 'on' : ''}" data-l="${id}"><i class="lay lay-${id}"></i><span>${name}</span></button>`).join('')}</div><button class="btn" id="pp-x">Close</button>`, { small: true, dismiss: true });
    m.root.querySelectorAll('[data-l]').forEach((b) => { b.onclick = () => { checkpoint(); const n = panels({ layout: b.dataset.l }).length; page.layout = b.dataset.l; page.objects.forEach((o) => { if (o.panel >= n) o.panel = n - 1; }); if (b.dataset.l === 'three') award('three-panels'); changed('obj'); m.close(); sfx('tap'); say(n > 1 ? 'Now each picture has its own space. Tap Set the scene, or add things to each one.' : 'One big picture!'); }; });
    m.$('#pp-x').onclick = () => m.close();
  }

  // ── overlay toolbar for the selection ──
  function placeOver() {
    over.innerHTML = '';
    if (!sel || mode === 'colour' || mode === 'draw' || !page || !page.objects.includes(sel)) return;
    if (mode === 'words' && sel.t !== 'bubble') return;
    const b = sel.t === 'scene' ? (() => { const p = panels(page)[sel.panel]; return { x0: p.x, y0: p.y, x1: p.x + p.w, y1: p.y + p.h }; })() : boxOf(sel, page);
    const [x0, y0] = toScreen(b.x0, b.y0); const [x1, y1] = toScreen(b.x1, b.y1);
    let btns = [];
    if (sel.t === 'scene') btns = [['change', IC.search, 'Change'], ['bin', IC.bin, 'Remove']];
    else if (sel.t === 'bubble') btns = sel.style === 'sfx' || sel.style === 'caption' ? [['bigger', IC.bigger, 'Bigger'], ['smaller', IC.smaller, 'Smaller'], ['bin', IC.bin, 'Bin']] : [['words', IC.pencil, 'Words'], ['bin', IC.bin, 'Bin']];
    else if (sel.t === 'sticker') btns = [['bigger', IC.bigger, 'Bigger'], ['smaller', IC.smaller, 'Smaller'], ['turn', IC.turn, 'Turn'], ['bin', IC.bin, 'Bin']];
    else if (!moreOpen) {
      btns = [['bigger', IC.bigger, 'Bigger'], ['smaller', IC.smaller, 'Smaller']];
      if (sel.t === 'person') btns.push(['face', IC.face, 'Face'], comic ? ['talk', IC.bubble, 'Talk'] : ['pose', IC.pose, 'Pose']); else btns.push(['flip', IC.flip, 'Flip']);
      btns.push(['bin', IC.bin, 'Bin'], ['more', IC.more, 'More']);
    } else {
      btns = sel.t === 'person' ? [['pose', IC.pose, 'Pose'], ['outfit', IC.shirt, 'Outfit'], ['flip', IC.flip, 'Flip']] : [['flip', IC.flip, 'Flip']];
      btns.push(['turn', IC.turn, 'Turn'], ['front', IC.front, 'In front'], ['back', IC.backer, 'Behind'], ['copy', IC.copy, 'Copy'], ['less', IC.back, 'Back']);
    }
    const bar = el(`<div class="selbar">${btns.map(([id, ic, name]) => `<button data-a="${id}">${ic}<span>${name}</span></button>`).join('')}</div>`);
    over.appendChild(bar);
    const bw = bar.offsetWidth; const bh = bar.offsetHeight;
    let left = Math.max(4, Math.min(cw - bw - 4, (x0 + x1) / 2 - bw / 2)); let top = y1 + 12;
    if (top + bh > ch - 4) { top = y0 - bh - 12; if (top < 4) { if (x1 + 12 + bw < cw) { left = x1 + 12; top = Math.max(4, Math.min(ch - bh - 4, y0)); } else if (x0 - 12 - bw > 0) { left = x0 - 12 - bw; top = Math.max(4, Math.min(ch - bh - 4, y0)); } else top = 4; } }
    bar.style.left = `${left}px`; bar.style.top = `${top}px`;
    bar.querySelectorAll('[data-a]').forEach((b2) => { b2.onclick = (e) => { e.stopPropagation(); sfx('tap'); selAction(b2.dataset.a); }; });
  }
  function selAction(a) {
    const o = sel; if (!o) return;
    if (a === 'more' || a === 'less') { moreOpen = a === 'more'; placeOver(); return; }
    if (a === 'pose' || a === 'face' || a === 'outfit') return picker(a, o);
    if (a === 'talk') { setMode('words'); return talkSheet(o); }
    if (a === 'words') { const sp = page.objects.find((x) => x.id === o.speaker); return sp ? talkSheet(sp, o) : ownWords('Change the words', o.text, (t) => { checkpoint(); o.text = t; changed(); }); }
    if (a === 'change') { cat = 'scenes'; if (phone()) openDrawer(); buildLibrary(); say('Pick a new place.'); return; }
    checkpoint();
    if (a === 'bigger') { o.s = Math.min(o.t === 'person' || o.t === 'thing' ? 5 : 3, (o.s || 1) * 1.2); if ((o.t === 'person') && o.s >= 2.2) award('closeup'); }
    if (a === 'smaller') o.s = Math.max(0.15, (o.s || 1) / 1.2);
    if (a === 'flip') o.flip = !o.flip;
    if (a === 'turn') o.rot = ((o.rot || 0) + 15) % 360;
    if (a === 'front') { page.objects = page.objects.filter((x) => x !== o); page.objects.push(o); }
    if (a === 'back') { page.objects = page.objects.filter((x) => x !== o); const firstNonScene = page.objects.findIndex((x) => x.t !== 'scene'); page.objects.splice(Math.max(0, firstNonScene), 0, o); }
    if (a === 'copy') { const c = JSON.parse(JSON.stringify(o)); c.id = uid('o'); c.x += 40; c.y += 10; page.objects.push(c); sel = c; }
    if (a === 'bin') { page.objects = page.objects.filter((x) => x !== o && !(x.t === 'bubble' && x.speaker === o.id)); sel = null; sfx('whoosh'); }
    changed('obj');
  }
  function picker(kind, o) {
    const list = kind === 'pose' ? POSES : kind === 'face' ? FACES : OUTFITS;
    const m = modal(`<h2>${kind === 'pose' ? 'Pose' : kind === 'face' ? 'Face' : 'Outfit'}</h2><div class="pick-grid">${list.map((it) => {
      const locked = it.locked && !unlocked('outfit', it.id);
      const art = personArt({ id: o.who, pose: kind === 'pose' ? it.id : o.pose, face: kind === 'face' ? it.id : o.face, outfit: kind === 'outfit' ? it.id : o.outfit });
      return `<button class="pk ${o[kind] === it.id ? 'on' : ''} ${locked ? 'locked' : ''}" data-v="${it.id}" ${locked ? 'data-lock="1"' : ''}><img src="${thumbURL(`pk:${o.who}:${kind}:${it.id}:${o.pose}:${o.face}:${o.outfit}`, art, kind === 'face' ? 110 : 96, kind === 'face' ? {} : {})}" alt=""><b>${it.name}</b>${locked ? `<i class="lk">${IC.lock}</i>` : ''}</button>`;
    }).join('')}</div><button class="btn" id="pk-x">Done</button>`, { sheet: true, dismiss: true, cls: kind === 'face' ? 'faces' : '' });
    m.root.querySelectorAll('[data-v]').forEach((b) => { b.onclick = () => { if (b.dataset.lock) { sfx('nope'); say('Win more stickers to unlock this outfit!'); return; } checkpoint(); o[kind] = b.dataset.v; changed('obj'); sfx('tap'); m.root.querySelectorAll('[data-v]').forEach((x) => x.classList.toggle('on', x === b)); if (kind === 'outfit' && b.dataset.v !== 'none') award('outfit'); }; });
    m.$('#pk-x').onclick = () => m.close();
  }

  // ── pointer input on the page ──
  const pointers = new Map(); let action = null;
  canvas.addEventListener('pointerdown', (e) => {
    lastTouch = Date.now(); try { canvas.setPointerCapture(e.pointerId); } catch { /* ignore */ }
    const r = canvas.getBoundingClientRect(); pointers.set(e.pointerId, [e.clientX - r.left, e.clientY - r.top]);
    if (pointers.size === 2) { cancelAction(); const [a, b] = [...pointers.values()]; action = { kind: 'pinch', d0: Math.hypot(a[0] - b[0], a[1] - b[1]), m0: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], v0: { ...view } }; return; }
    if (pointers.size > 2) return;
    const [sx, sy] = pointers.get(e.pointerId); const [px, py] = toPage(sx, sy);
    startAction(sx, sy, px, py, e);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!pointers.has(e.pointerId)) return; const r = canvas.getBoundingClientRect(); pointers.set(e.pointerId, [e.clientX - r.left, e.clientY - r.top]);
    if (action && action.kind === 'pinch' && pointers.size === 2) { const [a, b] = [...pointers.values()]; const d = Math.hypot(a[0] - b[0], a[1] - b[1]); const mm = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; const z = Math.max(fit.z * 0.9, Math.min(fit.z * 6, action.v0.z * (d / action.d0))); const px = (action.m0[0] - action.v0.ox) / action.v0.z; const py = (action.m0[1] - action.v0.oy) / action.v0.z; view = { z, ox: mm[0] - px * z, oy: mm[1] - py * z }; clampView(); redraw(); return; }
    if (!action || pointers.size !== 1) return;
    const [sx, sy] = pointers.get(e.pointerId); moveAction(sx, sy, ...toPage(sx, sy));
  });
  const endPointer = (e) => { if (!pointers.has(e.pointerId)) return; pointers.delete(e.pointerId); if (action && action.kind === 'pinch') { if (pointers.size === 0) action = null; return; } if (action) { const a = action; action = null; endAction(a, e.type === 'pointercancel'); } };
  canvas.addEventListener('pointerup', endPointer); canvas.addEventListener('pointercancel', endPointer);
  function clampView() { const m = 80; view.ox = Math.min(cw - m, Math.max(m - PW * view.z, view.ox)); view.oy = Math.min(ch - m, Math.max(m - PH * view.z, view.oy)); }
  function cancelAction() { if (!action) return; if (action.kind === 'move' || action.kind === 'resize') { restore(action.before); hist.pop(); } if (action.kind === 'stroke' || action.kind === 'ink' || action.kind === 'ruler') { live = null; redraw(); } action = null; }

  function startAction(sx, sy, px, py, e) {
    if (!page) return;
    if (mode === 'scene' || mode === 'words') {
      if (sel && sel.t !== 'scene' && sel.t !== 'bubble' && mode === 'scene') { const [hx, hy] = handlePos(); if (Math.hypot(px - hx, py - hy) * view.z < 32) { checkpoint(); action = { kind: 'resize', o: sel, s0: sel.s, d0: Math.hypot(px - sel.x, py - sel.y) || 1, before: hist[hist.length - 1] }; return; } }
      let o = objectAt(page, px, py, { scenes: mode === 'scene', bubbles: true });
      // in Words, a person counts even when something stands in front of them
      if (mode === 'words' && (!o || o.t === 'thing')) { const pp = personAt(px, py); if (pp) o = pp; }
      if (mode === 'words') {
        if (o && o.t === 'person') { action = { kind: 'tap-person', o, sx, sy }; return; }
        if (o && (o.t === 'bubble' || o.t === 'sticker')) { checkpoint(); sel = o; action = { kind: 'move', o, dx: px - o.x, dy: py - o.y, moved: false, before: hist[hist.length - 1], tapSel: true }; redraw(); return; }
        if (o && o.t === 'thing') say('Tap a person to make them talk. Or add a sound word on the right!', { quiet: false });
        sel = null; redraw(); action = view.z > fit.z * 1.05 ? { kind: 'pan', sx, sy, v0: { ...view } } : null; return;
      }
      if (o && o.t !== 'scene') { checkpoint(); const was = sel === o; if (!was) moreOpen = false; sel = o; action = { kind: 'move', o, dx: px - o.x, dy: py - o.y, moved: false, before: hist[hist.length - 1], was }; sfx('pick'); redraw(); return; }
      if (o && o.t === 'scene') { sel = o; redraw(); action = view.z > fit.z * 1.05 ? { kind: 'pan', sx, sy, v0: { ...view } } : null; return; }
      sel = null; redraw(); action = view.z > fit.z * 1.05 ? { kind: 'pan', sx, sy, v0: { ...view } } : null; return;
    }
    if (mode === 'colour') {
      // which part to colour is decided by where most of the first bit of the stroke lands,
      // so starting a little off the line still colours what she meant
      action = { kind: 'pending', pts: [px, py], sx, sy };
      return;
    }
    if (mode === 'draw') {
      const base = scr('base'); base.getContext('2d').drawImage(canvas, 0, 0);
      const pi = panelAt(page, px, py);
      if (drawTool === 'pencil') { action = { kind: 'ink', pts: [px, py], base, panel: pi }; live = true; liveInk(action); sfx('pencil'); return; }
      if (drawTool === 'ruler') { action = { kind: 'ruler', p0: [px, py], p1: [px, py], base, panel: pi }; live = true; liveRuler(action); return; }
      if (drawTool === 'erase-ink') { checkpoint(); action = { kind: 'erase-ink', changed: false }; eraseInk(px, py); return; }
    }
  }
  /** Road pieces click together end to end, like a toy road. */
  function snapRoad(o) {
    if (o.t !== 'thing' || !thingById(o.item) || thingById(o.item).snap !== 'road') return;
    const b = boxOf(o, page); let best = null;
    for (const q of page.objects) {
      if (q === o || q.t !== 'thing' || !thingById(q.item) || thingById(q.item).snap !== 'road') continue;
      const c = boxOf(q, page);
      for (const [dx, dy] of [[c.x1 - b.x0, c.y1 - b.y1], [c.x0 - b.x1, c.y1 - b.y1]]) { if (Math.abs(dx) < 60 && Math.abs(dy) < 60 && (!best || Math.hypot(dx, dy) < Math.hypot(best[0], best[1]))) best = [dx, dy, q]; }
    }
    if (best) { o.x += best[0]; o.y += best[1]; if (Math.abs(o.s - best[2].s) < 0.4) o.s = best[2].s; sfx('tap'); }
  }
  function resolveStroke(a) {
    const votes = new Map(); const n = a.pts.length / 2;
    for (let i = 0; i < n; i++) { const t = targetAt(page, book, a.pts[i * 2], a.pts[i * 2 + 1]); if (!t) continue; const k = t.kind === 'region' ? `r:${t.mode}:${Math.round(t.region.area)}` : `g:${t.obj.id}:${t.group}`; const v = votes.get(k) || { t, n: 0 }; v.n++; votes.set(k, v); }
    let best = null; for (const v of votes.values()) if (!best || v.n > best.n) best = v;
    if (!best) return null;
    const t = best.t;
    const sess = beginColour(t, page); const w = (tool === 'marker' ? sess.width * 0.75 : sess.width);
    const base = scr('base'); base.getContext('2d').drawImage(canvas, 0, 0);
    const mask = scr('mask'); paintMask(mask.getContext('2d'), t, page, vm());
    const strokeC = scr('stroke'); const outC = scr('out');
    const who = t.kind === 'group' && t.obj.t === 'person' ? t.obj.who : null;
    if (who !== hintFor) { hintFor = who; buildCrayons(); if (who && !S.heard[`hint-${who}`]) { S.heard[`hint-${who}`] = 1; const hn = personById(who).name; setTimeout(() => say(`${hn}'s usual colours are glowing in the crayon box. Use any colour you like!`), 600); } }
    const L = a.pts.length; const act = { kind: 'stroke', t, sess, w, pts: a.pts.slice(), base, mask, strokeC, outC, last: [a.pts[L - 2], a.pts[L - 1]], z: view.z };
    live = true; liveStroke(act, a.pts[0], a.pts[1], true); if (L > 2) liveStroke(act, a.pts[L - 2], a.pts[L - 1], false, true); lastScribble = Date.now(); sfx('crayon');
    return act;
  }
  function personAt(px, py) {
    for (let i = page.objects.length - 1; i >= 0; i--) { const q = page.objects[i]; if (q.t !== 'person') continue; const b = boxOf(q, page); if (px >= b.x0 && px <= b.x1 && py >= b.y0 && py <= b.y1) return q; }
    return null;
  }
  let lastScribble = 0;
  function moveAction(sx, sy, px, py) {
    const a = action;
    if (a.kind === 'pan') { view = { ...a.v0, ox: a.v0.ox + (sx - a.sx), oy: a.v0.oy + (sy - a.sy) }; clampView(); redraw(); return; }
    if (a.kind === 'move') {
      if (!a.moved && Math.hypot(px - (a.o.x + a.dx), py - (a.o.y + a.dy)) * view.z < 6) return;
      a.moved = true; a.o.x = px - a.dx; a.o.y = py - a.dy;
      if (a.o.t !== 'bubble' && a.o.t !== 'sticker') { const pi = panelAt(page, a.o.x, Math.min(a.o.y - 2, PH)); if (pi >= 0) a.o.panel = pi; }
      else { const pi = panelAt(page, a.o.x, a.o.y); if (pi >= 0) a.o.panel = pi; }
      over.innerHTML = ''; redraw(); return;
    }
    if (a.kind === 'resize') { const d = Math.hypot(px - a.o.x, py - a.o.y); a.o.s = Math.max(0.15, Math.min(a.o.t === 'sticker' ? 3 : 5, a.s0 * (d / a.d0))); over.innerHTML = ''; redraw(); return; }
    if (a.kind === 'pending') { a.pts.push(px, py); const d = Math.hypot(px - a.pts[0], py - a.pts[1]) * view.z; if (a.pts.length >= 12 || d > 40) { const r = resolveStroke(a); action = r; } return; }
    if (a.kind === 'stroke') { const last = a.last; if (Math.hypot(px - last[0], py - last[1]) * view.z < 2) return; a.pts.push(px, py); a.last = [px, py]; liveStroke(a, px, py); if (Date.now() - lastScribble > 140) { lastScribble = Date.now(); sfx('crayon'); } return; }
    if (a.kind === 'ink') { a.pts.push(px, py); liveInk(a); return; }
    if (a.kind === 'ruler') { a.p1 = snapLine(a.p0, [px, py]); liveRuler(a); return; }
    if (a.kind === 'erase-ink') { eraseInk(px, py); }
  }
  function endAction(a, cancelled) {
    if (a.kind === 'tap-person') { if (!cancelled) talkSheet(a.o); return; }
    if (a.kind === 'move') {
      if (!a.moved) { hist.pop(); if (a.tapSel && a.o.t === 'bubble' && a.was !== false) { const sp = page.objects.find((x) => x.id === a.o.speaker); if (sp) talkSheet(sp, a.o); } redraw(); return; }
      // dropped off the page: ask before throwing away
      const b = boxOf(a.o, page); if (b.x1 < 0 || b.x0 > PW || b.y1 < 0 || b.y0 > PH) { page.objects = page.objects.filter((x) => x !== a.o); sel = null; toast('Gone! (Undo brings it back)'); }
      snapRoad(a.o);
      sfx('drop'); changed('obj'); return;
    }
    if (a.kind === 'resize') { snapRoad(a.o); changed('obj'); return; }
    if (a.kind === 'pan') return;
    if (a.kind === 'pending') { if (cancelled) return; const r = resolveStroke(a); if (r) { live = null; commitStroke(r); } return; }
    if (a.kind === 'stroke') { live = null; if (cancelled || a.pts.length < 2) { redraw(); return; } commitStroke(a); return; }
    if (a.kind === 'ink') { live = null; if (!cancelled && a.pts.length >= 4) { checkpoint(); page.ink.push({ pts: a.pts.map((v) => Math.round(v * 10) / 10), w: S.pencilW || 6, c: S.pencil || '#2b2a2e', panel: a.panel }); award('pencil'); changed('ink'); } else redraw(); return; }
    if (a.kind === 'ruler') { live = null; if (!cancelled && Math.hypot(a.p1[0] - a.p0[0], a.p1[1] - a.p0[1]) > 12) { checkpoint(); page.ink.push({ pts: [...a.p0, ...a.p1], w: S.pencilW || 6, c: S.pencil || '#2b2a2e', ruler: true, panel: a.panel }); award('ruler'); sfx('pencil'); changed('ink'); } else redraw(); return; }
    if (a.kind === 'erase-ink') { if (a.changed) changed('ink'); else hist.pop(); }
  }
  function snapLine(p0, p1) {
    const dx = p1[0] - p0[0]; const dy = p1[1] - p0[1]; const len = Math.hypot(dx, dy); const ang = Math.atan2(dy, dx);
    const step = Math.PI / 4; const snapA = Math.round(ang / step) * step; if (Math.abs(snapA - ang) < 0.12) return [p0[0] + Math.cos(snapA) * len, p0[1] + Math.sin(snapA) * len];
    return p1;
  }
  function liveStroke(a, px, py, first, all = false) {
    const sx = a.strokeC.getContext('2d'); sx.setTransform(vm()); sx.lineCap = 'round'; sx.lineJoin = 'round';
    const n = a.pts.length;
    const seg = { c: tool === 'eraser' ? 'eraser' : colour, w: a.w, pts: first ? [px, py] : all ? a.pts : a.pts.slice(Math.max(0, n - 6)), tool: tool === 'marker' ? 'marker' : 'crayon' };
    drawStroke(sx, seg);
    const o = a.outC.getContext('2d'); o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, a.outC.width, a.outC.height); o.globalCompositeOperation = 'source-over'; o.drawImage(a.strokeC, 0, 0); o.globalCompositeOperation = 'destination-in'; o.drawImage(a.mask, 0, 0); o.globalCompositeOperation = 'source-over';
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, canvas.width, canvas.height); ctx.drawImage(a.base, 0, 0); ctx.drawImage(a.outC, 0, 0);
  }
  function liveInk(a) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(a.base, 0, 0); ctx.setTransform(vm()); drawInk(ctx, { ink: [{ pts: a.pts, w: S.pencilW || 6, c: S.pencil || '#2b2a2e' }] }); }
  function liveRuler(a) {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(a.base, 0, 0); ctx.setTransform(vm());
    const [x0, y0] = a.p0; const [x1, y1] = a.p1; const ang = Math.atan2(y1 - y0, x1 - x0); const len = Math.hypot(x1 - x0, y1 - y0);
    ctx.save(); ctx.translate(x0, y0); ctx.rotate(ang); ctx.fillStyle = 'rgba(255,214,90,.55)'; ctx.strokeStyle = 'rgba(120,90,20,.8)'; ctx.lineWidth = 2; ctx.fillRect(-20, 6, len + 40, 46); ctx.strokeRect(-20, 6, len + 40, 46);
    ctx.strokeStyle = 'rgba(120,90,20,.8)'; for (let i = 0; i < len + 40; i += 20) { ctx.beginPath(); ctx.moveTo(i - 20, 6); ctx.lineTo(i - 20, i % 100 === 0 ? 26 : 16); ctx.stroke(); }
    ctx.restore(); ctx.strokeStyle = S.pencil || '#2b2a2e'; ctx.lineWidth = S.pencilW || 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
  }
  function eraseInk(px, py) {
    const R2 = (22 / Math.max(0.3, view.z / fit.z)) ** 2; const out = [];
    for (const s of page.ink) {
      if (s.ruler) { const [x0, y0, x1, y1] = s.pts; const t = Math.max(0, Math.min(1, ((px - x0) * (x1 - x0) + (py - y0) * (y1 - y0)) / ((x1 - x0) ** 2 + (y1 - y0) ** 2 || 1))); const qx = x0 + t * (x1 - x0); const qy = y0 + t * (y1 - y0); if ((qx - px) ** 2 + (qy - py) ** 2 < R2) { action.changed = true; continue; } out.push(s); continue; }
      let cur = [];
      for (let i = 0; i < s.pts.length; i += 2) { if ((s.pts[i] - px) ** 2 + (s.pts[i + 1] - py) ** 2 < R2) { if (cur.length >= 4) out.push({ ...s, pts: cur }); cur = []; action.changed = true; } else cur.push(s.pts[i], s.pts[i + 1]); }
      if (cur.length >= 4) out.push({ ...s, pts: cur });
    }
    if (action.changed) { page.ink = out; page.inkVer = (page.inkVer || 0) + 1; redraw(); }
  }
  function commitStroke(a) {
    checkpoint(); const t = a.t; const c = tool === 'eraser' ? 'eraser' : colour; const kind = tool === 'marker' ? 'marker' : 'crayon';
    if (t.kind === 'region') page.paint.push({ c, w: a.w, pts: a.pts.map((v) => Math.round(v * 10) / 10), tool: kind, seed: t.seed, mode: t.mode });
    else {
      const o = t.obj; const inv = matrixOf(o, page).inverse(); const lp = []; for (let i = 0; i < a.pts.length; i += 2) { const p = inv.transformPoint(new DOMPoint(a.pts[i], a.pts[i + 1])); lp.push(Math.round(p.x * 10) / 10, Math.round(p.y * 10) / 10); }
      o.strokes = o.strokes || []; o.strokes.push({ group: t.group, c, w: a.w / (o.t === 'scene' ? 1 : o.s), pts: lp, tool: kind });
    }
    const done = tidy(a.sess, page, book);
    if (done) {
      sfx('ting'); const r = canvas.getBoundingClientRect(); const [sx, sy] = toScreen(a.last[0], a.last[1]); sparkle(r.left + sx, r.top + sy, 16, 80);
      if (done !== 'eraser') { S.stats.coloured++; if (S.stats.coloured >= 10) award('tidy'); if (S.stats.coloured >= 50) award('colour50'); saveState(); }
      if (t.kind === 'group' && t.obj.t === 'person' && !S.heard.castColour) { S.heard.castColour = 1; setTimeout(() => say(`${personById(t.obj.who).name} will keep these colours on every page of this book!`), 400); }
    }
    changed();
  }

  // ── pages ──
  async function pageGrid() {
    const thumbs = [];
    const count = comic ? book.length : Math.max(book.pages.length + 1, 1);
    for (let i = 0; i < count; i++) { const id = book.pages[i]; const pg = id ? await getPage(id) : null; thumbs.push({ i, pg }); }
    const m = modal(`<h2 data-notr>${esc(book.title)}</h2><div class="pagegrid">${book.cover && comic ? '<button class="pgt cover" data-i="cover"><span>Cover</span></button>' : ''}${thumbs.map(({ i, pg }) => `<button class="pgt ${i === idx && !isCover ? 'on' : ''} ${pg && pg.done ? 'done' : ''}" data-i="${i}">${pg ? `<img src="${pageImage(pg, book, 120).toDataURL()}" alt="">` : '<i>+</i>'}<span>${i + 1}${pg && pg.done ? ' ✓' : ''}</span></button>`).join('')}</div><div class="row gap wrap"><button class="btn" id="pg-name">${IC.pencil}<span>Rename the book</span></button><button class="btn" id="pg-read">${IC.read}<span>Read the book</span></button><button class="btn" id="pg-pdf">${IC.share}<span>Save as PDF</span></button><button class="btn primary" id="pg-x">Close</button></div>`, { dismiss: true, cls: 'wide' });
    m.root.querySelectorAll('[data-i]').forEach((b) => { b.onclick = () => { m.close(); sfx('page'); if (b.dataset.i === 'cover') app.go('page', { bookId: book.id, cover: true }); else app.go('page', { bookId: book.id, index: +b.dataset.i }); }; });
    m.$('#pg-x').onclick = () => m.close();
    m.$('#pg-read').onclick = () => { m.close(); app.go('read', { bookId: book.id }); };
    m.$('#pg-pdf').onclick = () => { m.close(); exportPDF(book); };
    m.$('#pg-name').onclick = () => { m.close(); renameBook(); };
  }

  async function pageDone() {
    if (!page) return;
    const people = page.objects.filter((o) => o.t === 'person'); const bubbles = page.objects.filter((o) => o.t === 'bubble' && o.style !== 'sfx');
    if (!page.objects.length && !page.ink.length) { say('This page is still empty! Add something first.'); sfx('nope'); return; }
    // one friendly suggestion, never a block
    if (comic && !page.done) {
      let tip = null;
      if (!people.length) tip = { text: `Nobody is on this page yet. Shall we add ${names.hero}?`, yes: () => { setMode('scene'); const e = entries().find((x) => x.kind === 'person' && x.id === names.heroId); if (e) addEntry(e); } };
      else if (!bubbles.length && !page.narration.text) tip = { text: 'Nobody is talking yet. Shall we add a speech bubble?', yes: () => { setMode('words'); talkSheet(people[0]); } };
      if (tip && !page.tipShown) {
        page.tipShown = true; const ans = await ask(tip.text, 'Yes, let\'s!', 'No, it\'s done');
        if (ans) { tip.yes(); return; }
      }
    }
    await fixPage();
  }
  function ask(text, yes, no) { return new Promise((res) => { say(text); const m = modal(`<h2>${esc(text)}</h2><div class="row gap"><button class="btn" id="a-no">${esc(no)}</button><button class="btn primary" id="a-yes">${esc(yes)}</button></div>`, { small: true }); m.$('#a-yes').onclick = () => { m.close(); res(true); }; m.$('#a-no').onclick = () => { m.close(); res(false); }; }); }
  async function fixPage() {
    checkpoint(); sel = null; mode = 'scene'; root.dataset.mode = 'fixing';
    const before = document.createElement('canvas'); before.width = canvas.width; before.height = canvas.height; before.getContext('2d').drawImage(canvas, 0, 0);
    // a last tidy: parts that are nearly done are finished for her; for parts only
    // started, she is asked first
    let tidied = 0; const started = [];
    for (const o of page.objects) {
      if (!(isPage(o) || o.t === 'scene')) continue; const groups = [...new Set((o.strokes || []).map((s) => s.group))];
      for (const g of groups) { const t = { kind: 'group', obj: o, group: g }; const sess = beginColour(t, page); const r = measure(sess, page); if (!r.colour || r.colour === 'eraser' || r.share < 0.6) continue; if (r.cov >= 0.45) { applyFill(t, page, book, r.colour); tidied++; S.stats.coloured++; } else if (r.cov >= 0.12) started.push([t, r.colour]); }
    }
    if (started.length) {
      const yes = await ask(started.length === 1 ? 'One part is only a little bit coloured. Shall I finish it in the same colour?' : `${started.length} parts are only a little bit coloured. Shall I finish them in the same colours?`, 'Yes, finish them', 'No, leave them');
      if (yes) for (const [t, c] of started) { applyFill(t, page, book, c); tidied++; S.stats.coloured++; }
      render(); before.getContext('2d').drawImage(canvas, 0, 0);
    }
    const bgo = page.objects.find((o) => o.t === 'scene'); if (bgo) book.lastBackdrop = { scene: bgo.scene, fills: { ...(bgo.fills || {}) } };
    const wasDone = page.done; page.done = true; changed(); render();
    const after = document.createElement('canvas'); after.width = canvas.width; after.height = canvas.height; after.getContext('2d').drawImage(canvas, 0, 0);
    // the inking sweep: the finished page is revealed from top to bottom
    sfx('ink'); live = true; const t0 = performance.now(); const dur = 1300;
    await new Promise((res) => { const step = (now) => { const k = Math.min(1, (now - t0) / dur); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(before, 0, 0); const y = canvas.height * k; ctx.save(); ctx.beginPath(); ctx.rect(0, 0, canvas.width, y); ctx.clip(); ctx.drawImage(after, 0, 0); ctx.restore(); ctx.fillStyle = 'rgba(255,214,64,.85)'; ctx.fillRect(0, y - 6 * dpr, canvas.width, 6 * dpr); if (k < 1) requestAnimationFrame(step); else res(); }; requestAnimationFrame(step); });
    live = null; redraw(); const r = canvas.getBoundingClientRect(); sparkle(r.left + r.width / 2, r.top + r.height / 2, 30, r.width * 0.6); sfx('done');
    // stars
    const people = page.objects.filter((o) => o.t === 'person'); const bubbles = page.objects.filter((o) => o.t === 'bubble');
    const colours = new Set(); for (const o of page.objects) { Object.values(o.fills || {}).forEach((c) => colours.add(c)); (o.strokes || []).forEach((s) => colours.add(s.c)); if (o.t === 'person') Object.values((book.cast || {})[o.who] || {}).forEach((c) => colours.add(c)); } page.paint.forEach((s) => colours.add(s.c));
    let stars = 1;
    if (comic ? bubbles.length || page.narration.text : page.objects.length + page.ink.length >= 5) stars++;
    if (colours.size >= 3 || people.some((o) => o.s >= 2.2) || bubbles.some((b) => b.style === 'sfx') || (page.plan && page.plan.card && page.plan.card.twist)) stars++;
    const gained = wasDone ? Math.max(0, stars - (page.stars || 0)) : stars; page.stars = Math.max(page.stars || 0, stars); S.stars += gained;
    if (!wasDone) { S.stats.pagesDone++; if (comic) S.stats.comicPages++; else S.stats.drawPages++; }
    award('first-page'); if (people.length >= 5) award('crowd'); if (colours.size >= 8) award('rainbow'); if (S.stats.drawPages >= 10) award('draw10');
    const w = worldById(book.world || ''); if (w) { S.stats.worlds[w.id] = 1; if (w.id.startsWith('f')) award('w-film'); if (w.id.startsWith('g')) award('w-game'); if (w.id.startsWith('p')) award('w-place'); }
    if (page.objects.some((o) => o.t === 'scene' && o.scene === 'space')) award('w-space'); if (page.objects.some((o) => o.t === 'scene' && o.scene === 'underwater')) award('w-sea');
    saveState(); savePage(page); saveBook(book); bumpStars();
    const praise = ['Brilliant page!', 'That looks amazing!', 'What a great picture!', 'Wow, a real comic!', 'Beautiful!'];
    const m = modal(`<div class="pagestars"><h2>${esc(praise[Math.floor(Math.random() * praise.length)])}</h2><div class="bigstars">${[0, 1, 2].map((i) => `<span class="${i < stars ? 'on' : ''}" style="animation-delay:${0.2 + i * 0.25}s">${IC.star}</span>`).join('')}</div>
      ${tidied ? `<p class="hint">I tidied up ${tidied} part${tidied > 1 ? 's' : ''} for you.</p>` : ''}<button class="btn primary big" id="ps-ok">${comic && idx + 1 >= book.length ? 'Make the cover' : 'Next page'} ${IC.next}</button></div>`, { small: true });
    [0, 1, 2].forEach((i) => { if (i < stars) setTimeout(() => sfx('star', i), 250 + i * 250); });
    say(stars === 3 ? 'Three stars! Fantastic!' : stars === 2 ? 'Two stars! Lovely work!' : 'One star! Every page counts.');
    await new Promise((res) => { m.$('#ps-ok').onclick = () => { m.close(); res(); }; });
    // stickers stay special: one on each of the first few pages, then every third page (the rest wait in the queue)
    if (!wasDone && (S.stats.pagesDone <= 3 || S.stats.pagesDone % 3 === 0)) await showStickers(grant(1, ['first-page']));
    for (const tr of checkTrophies()) await trophyPop(tr);
    sfx('page');
    if (comic && idx + 1 >= book.length) { await makeCover(); app.go('page', { bookId: book.id, cover: true }); }
    else app.go('page', { bookId: book.id, index: idx + 1 });
  }
  async function makeCover() {
    if (book.cover) { const c = await getPage(book.cover); if (c) return c; }
    const cv = newPage(book.id, 'cover'); cv.title = { text: book.title, colour: '#ffc94a' };
    const first = await getPage(book.pages[0]); const bg = first && first.objects.find((o) => o.t === 'scene');
    if (bg) cv.objects.push({ ...JSON.parse(JSON.stringify(bg)), id: uid('o'), panel: 0, strokes: [] }); else cv.objects.push(makeScene(worldScene(), 0));
    const P = panels(cv)[0]; const k = P.h / 820;
    if (names.friendId) cv.objects.push(makePerson(names.friendId, P.x + P.w * 0.24, P.y + P.h * 0.98, k * 0.85, 0, { pose: 'wave', face: 'happy' }));
    if (names.petId) cv.objects.push(makePerson(names.petId, P.x + P.w * 0.8, P.y + P.h * 0.98, k * 0.9, 0, { pose: 'sit', face: 'happy', flip: true }));
    cv.objects.push(makePerson(names.heroId || state().me || 'maya', P.x + P.w * 0.52, P.y + P.h * 1.0, k * 1.15, 0, { pose: 'cheer', face: 'laugh' }));
    savePage(cv); book.cover = cv.id; saveBook(book); return cv;
  }
  async function publish() {
    if (book.published) { app.go('read', { bookId: book.id }); return; }
    checkpoint(); page.done = true; changed();
    // a last page that says The End
    if (!book.endPage) { const end = newPage(book.id, 'end'); const P = panels(end)[0]; const k = P.h / 900; let x = 0.25; for (const id of [names.heroId, names.friendId, names.petId].filter(Boolean)) { end.objects.push(makePerson(id, P.x + P.w * x, P.y + P.h * 0.95, k, 0, { pose: 'wave', face: 'laugh', flip: x > 0.5 })); x += 0.25; } end.objects.unshift(makeScene(worldScene(), 0)); end.done = true; savePage(end); book.endPage = end.id; }
    book.published = Date.now(); S.stats.comics++; S.stats.stories[book.story] = 1; award('comic1'); saveState(); saveBook(book);
    sfx('stamp'); confetti(140); setTimeout(() => sfx('fanfare'), 300);
    const cast = [names.friendId, 'paati', 'thatha', 'pradeep', 'karen', names.petId].filter(Boolean);
    const quotes = ['The funniest book ever!', 'I read it three times!', 'Best author in the family!', 'Woof! (That means five stars.)', 'I couldn\'t stop turning the pages!', 'Make another one, please!'].map(tr);
    const reviews = shuffle(cast).slice(0, 3).map((id, i) => ({ who: personById(id), q: personById(id).body === 'dog' ? quotes[3] : quotes[(i * 2 + idx) % quotes.length === 3 ? 4 : (i * 2) % quotes.length] }));
    const img = pageImage(page, book, 220).toDataURL();
    const m = modal(`<div class="launch"><div class="stampwrap"><img src="${img}" alt=""><div class="stamp">PUBLISHED</div></div><h2 data-notr>${esc(book.title)}</h2><p>by ${esc(book.authorName)}</p>
      <div class="reviews">${reviews.map((r, i) => `<div class="review" style="animation-delay:${0.6 + i * 0.5}s"><b>★★★★★</b><span>"${esc(r.q)}"</span><i>${esc(r.who.name)}</i></div>`).join('')}</div>
      <div class="row gap"><button class="btn" id="l-desk">${IC.home}<span>Bookshelf</span></button><button class="btn primary big" id="l-read">${IC.read}<span>Read my book</span></button></div></div>`, { cls: 'wide' });
    (async () => { await speak(tr(`Published! ${book.title}, by ${book.authorName}.`)); for (const r of reviews) { if (!document.body.contains(m.root)) return; await speak(tr(`${r.who.name} says: ${r.q}`), { interrupt: false, who: r.who }); } })();
    await showStickers(grant(2, ['comic1'])); for (const tr of checkTrophies()) await trophyPop(tr);
    m.$('#l-desk').onclick = () => { m.close(); app.go('desk'); };
    m.$('#l-read').onclick = () => { m.close(); app.go('read', { bookId: book.id }); };
  }
  function trophyPop(tr) { return new Promise((res) => { sfx('fanfare'); confetti(60); const m = modal(`<div class="trophy-pop"><div class="big-emo">${tr.emoji}</div><h2>New trophy!</h2><p><b>${esc(tr.name)}</b></p><button class="btn primary" id="tr-ok">Hooray!</button></div>`, { small: true }); say(`New trophy: ${tr.name}!`); m.$('#tr-ok').onclick = () => { m.close(); res(); }; }); }

  // ── help and nudges ──
  setHelp(() => {
    const hot = (sel2) => { const b = root.querySelector(sel2); if (b) { b.classList.add('glow'); setTimeout(() => b.classList.remove('glow'), 2600); } };
    if (comic && !isCover && !page.plan) { say('First choose what happens on this page.'); hot('#e-plan'); return; }
    if (mode === 'scene') { if (!page.objects.length) { if (comic) { say('Tap Set the scene for me, and I will make a picture to start with.'); hot('[data-t="setscene"]'); } else { say('Pick something on the right side and tap it to put it on the page.'); hot('.ed-side'); } return; } say('Looking good! Next, tap Colour at the top and colour it in.'); hot('[data-m="colour"]'); return; }
    if (mode === 'colour') { say('Pick a crayon, then scribble on a part. I keep it inside the lines. When it is nearly full, I finish it for you.'); hot('.crayons'); return; }
    if (mode === 'words') { say('Tap a person on the page, then pick what they say.'); flashPeople(); return; }
    if (mode === 'draw') { say('Draw with your finger. The ruler makes straight lines.'); hot('[data-t="ruler"]'); }
  });
  const nudge = setInterval(() => {
    if (!page || document.querySelector('.modal-back') || action) return;
    if (Date.now() - lastTouch > 30000) { lastTouch = Date.now(); const h = document.getElementById('cap-help'); if (h) { h.classList.add('glow'); setTimeout(() => h.classList.remove('glow'), 3000); } if (mode === 'scene' && !page.objects.length) say(comic ? 'Shall I set the scene for you? Tap the magic wand.' : 'Shall we add something? Pick it on the right.'); else if (mode === 'colour' && Date.now() - lastScribble > 30000) say('Pick a crayon and colour something in!'); }
  }, 5000);

  window.__ed = { probe, get page() { return page; }, get book() { return book; }, setMode, toPage, toScreen, get view() { return view; }, get sel() { return sel; } };
  function probe() {
    if (!page) return null; const r = canvas.getBoundingClientRect();
    const scr = (px, py) => { const [x, y] = toScreen(px, py); return [Math.round(r.left + x), Math.round(r.top + y)]; };
    return {
      mode, idx, layout: page.layout, done: page.done, plan: page.plan ? page.plan.text : null, cover: isCover,
      panels: panels(page).map((p) => ({ c: scr(p.x + p.w / 2, p.y + p.h / 2), tl: scr(p.x, p.y), br: scr(p.x + p.w, p.y + p.h) })),
      objects: page.objects.map((o) => { const b = o.t === 'scene' ? null : boxOf(o, page); return { id: o.id, t: o.t, who: o.who, item: o.item || o.scene, c: b ? scr((b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2) : null, box: b ? [scr(b.x0, b.y0), scr(b.x1, b.y1)] : null, s: o.s, fills: o.fills, strokes: (o.strokes || []).length, text: o.text }; }),
      cast: book.cast, sel: sel ? sel.id : null, handle: sel && sel.t !== 'scene' && sel.t !== 'bubble' ? scr(...handlePos()) : null, ink: page.ink.length, paint: page.paint.length,
    };
  }
  const onResize = () => { layout(); rotateCard(); };
  // the page box changes size when panels open and close: measure again
  let ro = null; if (window.ResizeObserver) { ro = new ResizeObserver(() => { const r = box.getBoundingClientRect(); if (Math.abs(r.width - cw) > 1 || Math.abs(r.height - ch) > 1) layout(); }); ro.observe(box); }
  return {
    resize: onResize,
    destroy() { document.body.classList.remove('ed-wide'); const rc = document.getElementById('rot-card'); if (rc) rc.remove(); destroyed = true; cancelAnimationFrame(raf); clearInterval(nudge); setHelp(null); if (ro) ro.disconnect(); delete window.__ed; },
    key(e) { if ((e.ctrlKey || e.metaKey) && e.key === 'z') { e.preventDefault(); undo(); } if ((e.key === 'Delete' || e.key === 'Backspace') && sel && !e.target.closest('input')) { selAction('bin'); } },
  };
});

export function castNames(book) {
  const c = book.castIds || {};
  const nm = (id) => (id ? personById(id).name : '');
  return { heroId: c.hero || null, friendId: c.friend || null, petId: c.pet || null, hero: nm(c.hero) || 'Maya', friend: nm(c.friend) || 'my friend', pet: nm(c.pet) || 'Benji', place: '' };
}
export function shuffle(a) { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }
void allPeople; void sceneById; void INK; void floatText; void wait; void hush;
