// Three choices made with cards: who the house is for, brick or timber, and
// which two helpers come to the site.
import { app } from '../app.js';
import { state, game, save, checkWishes } from '../state.js';
import { CHARACTERS, charById, dealWishes, wishById, tradeOf, placeById } from '../data.js';
import { panel, showTop, say, faceImg, IC, esc } from '../ui.js';
import { sfx } from '../audio.js';
import { advance } from '../flow.js';
import { drawBackdrop } from '../art/scenery.js';
import { defaultHouse, drawExterior, fullProgress, emptyProgress, GROUND } from '../art/house.js';
import { tex } from '../art/textures.js';
import { makeCanvas, hash } from '../art/util.js';

const back = () => (ctx, W, H, t) => { drawBackdrop(ctx, game().place, W, H, Math.round(H * 0.6), 0, t); };
const joinAnd = (a) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}`);

function shuffled(arr, seed) {
  return arr.map((x, i) => [hash(`${seed}:${x.id}:${i}`), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
}

app.register('client', () => {
  const g = game(); const S = state();
  showTop('plot');
  let deal = 0; let chosen = null;
  const p = panel('', 'dim');
  function render() {
    const seed = `${S.sold.length}:${g.place}:${g.plot}:${deal}`;
    const three = shuffled(CHARACTERS.filter((c) => c.id !== S.me), seed).slice(0, 3);
    p.innerHTML = `<h1>Who is the house for?<small>Each owner has three wishes. Every wish you make come true pays 100 kr extra.</small></h1>
      <div class="cards">${three.map((c) => {
    const ws = dealWishes(`${seed}:${c.id}`);
    return `<button class="card owner" data-id="${c.id}" data-w="${ws.join(',')}">${faceImg(c.id, 84)}<div><h3>${esc(c.name)}</h3><ul>${ws.map((w) => `<li>${esc(wishById(w).text)}</li>`).join('')}</ul></div></button>`;
  }).join('')}</div>
      <div class="sticky-go"><button class="btn" id="cl-more">${IC.people} Someone else</button></div>`;
    p.querySelectorAll('.owner').forEach((b) => {
      b.onclick = () => {
        if (chosen) return;
        chosen = b.dataset.id; sfx('good');
        g.client = chosen; g.wishes = b.dataset.w.split(','); g.wishDone = {}; save(); checkWishes();
        showTop('plot');
        const c = charById(chosen);
        p.innerHTML = `<h1>${esc(c.name)} says:</h1>
          <div class="card owner says" style="max-width:520px">${faceImg(c.id, 84)}<div><p class="tip" style="font-size:18px">"Hello ${esc(charById(S.me).name)}! Please build me a house with:"</p><ul>${g.wishes.map((w) => `<li>${esc(wishById(w).text)}</li>`).join('')}</ul></div></div>
          <p class="hint">Tap ${esc(c.name)}'s face at the top any time to see the wishes again.</p>
          <button class="btn primary big" id="cl-go">Let's plan it ${IC.next}</button>`;
        p.classList.add('center');
        p.querySelector('#cl-go').onclick = () => { sfx('tap'); advance('material'); };
        say(`Hello ${charById(S.me).name}! Please build me a house with ${joinAnd(g.wishes.map((w) => wishById(w).say))}.`, { who: chosen });
      };
    });
    p.querySelector('#cl-more').onclick = () => { deal++; sfx('whoosh'); render(); };
  }
  render();
  say('The plot is yours! Now, who is the house for? Look at their wishes and pick one.');
  return { draw: back() };
});

function matPic(kind) {
  const { canvas, ctx } = makeCanvas(360, 270);
  drawBackdrop(ctx, game().place, 360, 270, 190, 0, 0);
  const h = defaultHouse({ bays: 3, floors: 1, apex: { x: 3, h: 2 }, wall: kind, wallColor: 'red', door: { x: 0.6 }, windows: [{ x: 3.6, floor: 0, size: 's' }] });
  const p = emptyProgress(); const f = fullProgress(h);
  p.trench = f.trench; p.found = f.found; p.cured = true;
  if (kind === 'brick') ['w0_0_0', 'w0_0_1', 'w0_0_2', 'w0_1_0', 'w0_1_1'].forEach((k) => { p.wall[k] = 1; });
  else { p.frame = f.frame; ['w0_0_0', 'w0_0_1'].forEach((k) => { p.wall[k] = 1; }); p.beams = { tie: 1, rl: 1, rr: 1, post: 1 }; }
  ctx.save(); ctx.translate(70, 232); ctx.scale(30, 30);
  ctx.fillStyle = tex(ctx, 'dirt'); ctx.fillRect(-4, GROUND, 14, 2);
  drawExterior(ctx, h, p); ctx.restore();
  canvas.style.width = ''; canvas.style.height = ''; // the card's style sheet sizes it
  return canvas;
}

app.register('material', () => {
  const g = game(); const place = placeById(g.place);
  showTop('plan');
  const p = panel(`<h1>What will the walls be made of?<small>${esc(place.tip)}</small></h1><div class="choice2"></div>`, 'dim center');
  const wrap = p.querySelector('.choice2');
  const mk = (kind, title, lines) => {
    const b = document.createElement('button'); b.className = 'card';
    b.appendChild(matPic(kind));
    b.insertAdjacentHTML('beforeend', `<div class="body"><h3>${title}</h3>${lines.map((l) => `<p class="tip">${l}</p>`).join('')}</div>`);
    b.onclick = () => {
      sfx('good');
      g.house = { ...g.house, wall: kind, wallColor: kind === 'brick' ? 'red' : 'red' }; save(); checkWishes();
      advance('blueprint');
    };
    wrap.appendChild(b);
  };
  mk('brick', 'Brick and mortar', ['Bricks stacked row by row, glued with mortar.', 'Tools: a trowel. Very strong, and cool in summer.']);
  mk('timber', 'Timber frame', ['A wooden skeleton, covered with boards.', 'Tools: hammer and nails. Quick to build, and warm.']);
  say('What will the walls be made of? Brick and mortar, or a timber frame?');
  return { draw: back() };
});

app.register('crew', () => {
  const g = game(); const S = state();
  showTop('build');
  let all = false; const sel = [];
  const p = panel('', 'dim');
  function render() {
    const pool = CHARACTERS.filter((c) => c.id !== S.me && c.id !== g.client);
    const list = all ? pool : shuffled(pool, `${S.sold.length}:${g.place}:crew`).slice(0, 6);
    p.innerHTML = `<h1>Pick 2 helpers<small>They will dig, carry, hammer and paint with you</small></h1>
      <div class="faces">${list.map((c) => `<button class="facecard ${sel.includes(c.id) ? 'sel' : ''}" data-id="${c.id}">${faceImg(c.id, 68, { hat: true })}<b>${esc(c.name)}</b><small>${esc(tradeOf(c))}</small></button>`).join('')}</div>
      <div class="sticky-go">${all ? '' : `<button class="btn" id="cr-all">${IC.people} Show everyone</button>`}<button class="btn primary big" id="cr-go" ${sel.length === 2 ? '' : 'disabled'}>Start building ${IC.next}</button></div>`;
    p.querySelectorAll('.facecard').forEach((b) => {
      b.onclick = () => {
        const id = b.dataset.id; const i = sel.indexOf(id);
        if (i >= 0) sel.splice(i, 1); else { if (sel.length === 2) sel.shift(); sel.push(id); say(`${charById(id).name}, ${tradeOf(charById(id)).toLowerCase()}, reporting for work!`, { who: id }); }
        sfx('tap'); render();
      };
    });
    const a = p.querySelector('#cr-all'); if (a) a.onclick = () => { all = true; sfx('tap'); render(); };
    p.querySelector('#cr-go').onclick = () => { sfx('good'); g.helpers = [...sel]; g.job = 0; save(); advance('build'); };
  }
  render();
  say('The materials are on their way. Pick two helpers for your building site.');
  return { draw: back() };
});
