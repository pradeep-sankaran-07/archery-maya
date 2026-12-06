// Title, choosing who you are, choosing a place, and the sticker book.
import { app, inView } from '../app.js';
import { state, game, save, newGame, level, endGame } from '../state.js';
import { CHARACTERS, PLACES, STICKERS, charById, rankFor, placeById } from '../data.js';
import { panel, showTop, hideTop, say, hideCaption, faceImg, IC, modal, stickerHTML, esc } from '../ui.js';
import { sfx } from '../audio.js';
import { resume } from '../flow.js';
import { siteView, drawLand, drawTrees, drawPath } from '../site.js';
import { drawBackdrop } from '../art/scenery.js';
import { defaultHouse, drawExterior, fullProgress, neighbourHouse, GROUND } from '../art/house.js';
import { drawPerson } from '../art/people.js';
import { makeCanvas } from '../art/util.js';

const SHOW = defaultHouse({ bays: 5, floors: 2, apex: { x: 5, h: 3 }, wall: 'timber', wallColor: 'red', roof: 'slate', doorStyle: 'glass', doorColor: '#ece8de', door: { x: 1.2 }, windows: [{ x: 3, floor: 0, size: 's' }, { x: 6.5, floor: 0, size: 'l' }, { x: 1.2, floor: 1, size: 'l' }, { x: 6.5, floor: 1, size: 'l' }] });

app.register('title', () => {
  hideTop(); hideCaption();
  const S = state(); const g = game();
  const prog = fullProgress(SHOW);
  const p = panel(`
    <div class="logo"><div class="kicker">Find it · Draw it · Build it</div><h1>Architect<span>Blah-Blah</span></h1></div>
    <p class="sub">Buy a plot, draw the plan, build the house and hand over the keys.</p>
    <div class="title-btns">
      ${g ? `<button class="btn primary big" id="t-cont">Keep building ${IC.next}</button><button class="btn ghost" id="t-new">New house</button>` : `<button class="btn primary big" id="t-play">Play ${IC.next}</button>`}
      <div class="title-small"><button class="btn ghost" id="t-book">${IC.book} Stickers</button>${S.me ? `<button class="btn ghost" id="t-who">${faceImg(S.me, 30)} ${esc(charById(S.me).name)}</button>` : ''}</div>
    </div>`, 'title');
  const on = (id, fn) => { const b = p.querySelector(id); if (b) b.onclick = () => { sfx('tap'); fn(); }; };
  on('#t-play', () => app.go(S.me ? 'where' : 'who'));
  on('#t-cont', () => resume());
  on('#t-new', () => {
    const m = modal(`<h2>Start a new house?</h2><p>The house you are building now will be left behind. Your money, stars and stickers stay.</p><div class="row gap"><button class="btn" id="n-no">Keep building</button><button class="btn primary" id="n-yes">New house</button></div>`, { small: true });
    m.root.querySelector('#n-no').onclick = m.close;
    m.root.querySelector('#n-yes').onclick = () => { m.close(); endGame(); app.go('where'); };
  });
  on('#t-book', () => app.go('stickers'));
  on('#t-who', () => app.go('who'));
  const me = charById(S.me || 'maya');
  return {
    draw(ctx, W, H, t) {
      const land = W > H;
      const v = siteView({ x: 0, y: H * (land ? 0.2 : 0.24), w: W, h: H * (land ? 0.62 : 0.46) }, SHOW, { l: land ? 9 : 3, r: land ? 9 : 4, max: 60 });
      drawLand(ctx, W, H, t, 'oslo', v);
      drawTrees(ctx, v, 'oslo', [-7, -3.5, 14.5, 18.5, 23], t, 4);
      drawPath(ctx, v, SHOW);
      inView(ctx, v, () => {
        drawExterior(ctx, SHOW, prog);
        ctx.save(); ctx.translate(-1.6, GROUND + 0.7); drawPerson(ctx, me, { pose: 'cheer', t, dir: 1 }); ctx.restore();
      });
      const sh = ctx.createLinearGradient(0, 0, 0, H);
      sh.addColorStop(0, 'rgba(15,22,30,0.55)'); sh.addColorStop(0.3, 'rgba(15,22,30,0)'); sh.addColorStop(0.68, 'rgba(15,22,30,0)'); sh.addColorStop(1, 'rgba(15,22,30,0.8)');
      ctx.fillStyle = sh; ctx.fillRect(0, 0, W, H);
    },
  };
});

function dimBack(place = 'oslo') {
  return (ctx, W, H, t) => { drawBackdrop(ctx, place, W, H, Math.round(H * 0.6), 0, t); };
}

app.register('who', () => {
  showTop(null); hideCaption();
  const S = state(); let sel = S.me || 'maya';
  const groups = [...new Set(CHARACTERS.map((c) => c.group))];
  const p = panel(`<h1>Who are you?<small>Pick your architect</small></h1>
    ${groups.map((gr) => `<div class="group-name">${esc(gr)}</div><div class="faces">${CHARACTERS.filter((c) => c.group === gr).map((c) => `<button class="facecard ${c.id === sel ? 'sel' : ''}" data-id="${c.id}">${faceImg(c.id, 68, { hat: true })}<b>${esc(c.name)}</b></button>`).join('')}</div>`).join('')}
    <div class="sticky-go"><button class="btn primary big" id="who-go">I am ${esc(charById(sel).name)} ${IC.next}</button></div>`, 'dim');
  p.querySelectorAll('.facecard').forEach((b) => {
    b.onclick = () => { sel = b.dataset.id; sfx('tap'); p.querySelectorAll('.facecard').forEach((x) => x.classList.toggle('sel', x === b)); p.querySelector('#who-go').innerHTML = `I am ${esc(charById(sel).name)} ${IC.next}`; };
  });
  p.querySelector('#who-go').onclick = () => { sfx('good'); S.me = sel; save(); if (game()) resume(); else app.go('where'); };
  say('Who are you? Pick your architect.');
  return { draw: dimBack() };
});

function placeThumb(place) {
  const { canvas, ctx } = makeCanvas(320, 180);
  drawBackdrop(ctx, place.id, 320, 180, 118, 40, 0);
  const h = neighbourHouse(place.id.length + 2, place.neighbours);
  ctx.save(); ctx.translate(196, 150); ctx.scale(11, 11); drawExterior(ctx, h, fullProgress(h)); ctx.restore();
  canvas.style.width = ''; canvas.style.height = '';
  return canvas;
}

app.register('where', () => {
  showTop(null); hideCaption();
  const S = state(); const lv = level();
  const p = panel(`<h1>Where in the world?<small>Pick a place to build</small></h1><div class="cards places"></div>`, 'dim');
  const wrap = p.querySelector('.cards');
  PLACES.forEach((pl) => {
    const locked = pl.level > lv; const n = S.sold.filter((s) => s.place === pl.id).length;
    const b = document.createElement('button'); b.className = `card ${locked ? 'locked' : ''}`;
    b.appendChild(placeThumb(pl));
    b.insertAdjacentHTML('beforeend', `<div class="body"><h3>${esc(pl.name)}<small>${esc(pl.country)}</small></h3><p>${esc(pl.blurb)}</p><p class="tip">${esc(pl.tip)}</p></div>${locked ? `<span class="lockbadge">${IC.lock} Level 2</span>` : ''}${n ? `<span class="badge">${n} of 3 built</span>` : ''}`);
    b.onclick = () => {
      if (locked) { sfx('nope'); say('That place opens at Level 2. Sell your first house to get there.'); return; }
      sfx('good'); newGame(pl.id); resume();
    };
    wrap.appendChild(b);
  });
  say('Where in the world do you want to build?');
  return { draw: dimBack() };
});

app.register('stickers', () => {
  showTop(null); hideCaption();
  const S = state(); const have = Object.keys(S.stickers).length; const rank = rankFor(S.stars);
  const p = panel(`<h1>Sticker book<small>${have} of ${STICKERS.length} stickers · ${S.stars} stars · ${esc(rank.name)}</small></h1>
    <div class="stickgrid">${STICKERS.map((s) => stickerHTML(s, !!S.stickers[s.id])).join('')}</div>
    <div class="sticky-go"><button class="btn primary" id="sb-back">${IC.back} Back</button></div>`, 'dim');
  p.querySelector('#sb-back').onclick = () => { sfx('tap'); app.go('title'); };
  return { draw: dimBack(S.sold.length ? placeById(S.sold[S.sold.length - 1].place).id : 'oslo') };
});
