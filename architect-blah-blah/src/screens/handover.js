// The owner comes to see the house, checks the wishes, pays and gets the keys.
import { app, inView } from '../app.js';
import { state, game, save, award, endGame, checkWishes, takeNewStickers } from '../state.js';
import { charById, wishById, placeById, SALE, STICKERS, rankFor, PLACES } from '../data.js';
import { showTop, say, el, IC, esc, setTray, modal, showNewStickers, faceImg, confetti, floatText } from '../ui.js';
import { sfx } from '../audio.js';
import { siteView, drawLand, drawTrees, drawPath, layerCache, drawFurnitureIn } from '../site.js';
import { drawExterior, drawInterior, geo, rooms, GROUND, DV } from '../art/house.js';
import { drawPerson } from '../art/people.js';
import { drawProp } from '../art/scenery.js';
import { clamp } from '../art/util.js';

app.register('handover', () => {
  const S = state(); const g = game();
  if (!g) { app.go('title'); return {}; }
  const h = g.house; const p = g.prog; const G = geo(h); const rs = rooms(h); const place = placeById(g.place);
  const owner = charById(g.client);
  p.scaffold = false; p.lights = true;
  showTop('keys'); setTray(null);
  checkWishes();

  let view = 'out'; let v = null; let done = false; let ver = 0;
  const outLayer = layerCache(); const inLayer = layerCache();
  const timers = []; const wait = (ms) => new Promise((r) => { timers.push(setTimeout(r, ms)); });
  const side = el('<div class="side-btns center"></div>'); app.stage.appendChild(side);
  const ticks = el('<div class="tourticks"></div>'); app.stage.appendChild(ticks);

  const gy = -(GROUND + 0.62);
  const mk = (c, x, y) => ({ c, x, y, tx: x, ty: y, pose: 'idle', dir: 1 });
  const who = mk(owner, G.w + 12, gy);
  const me = mk(charById(S.me), -1.6, gy);
  const crew = g.helpers.map((id, i) => mk(charById(id), -3.0 - i * 1.3, gy + 0.25));
  who.tx = h.door.x + 2.2; who.dir = -1;

  const button = (label, fn) => { side.innerHTML = ''; const b = el(`<button class="btn primary big hot">${label} ${IC.next}</button>`); b.onclick = () => { sfx('tap'); side.innerHTML = ''; fn(); }; side.appendChild(b); };
  const arrive = (w) => new Promise((res) => { const iv = setInterval(() => { if (Math.abs(w.tx - w.x) < 0.1) { clearInterval(iv); res(); } }, 80); timers.push(iv); });

  async function outside() {
    sfx('knock'); say(`Here comes ${owner.name} to see the new house!`);
    await arrive(who);
    who.pose = 'cheer'; me.pose = 'cheer'; crew.forEach((c) => { c.pose = 'cheer'; }); confetti(60); sfx('good');
    say('Oh wow! Is that really my house? It is beautiful!', { who: owner.id });
    await wait(1200);
    button('Show the inside', tour);
  }

  async function tour() {
    view = 'in'; sfx('whoosh'); ver++;
    const first = rs[0];
    who.x = first.x0 + 0.6; who.y = first.y0 + 0.12; who.tx = who.x; who.ty = who.y; who.pose = 'idle'; who.dir = 1;
    me.x = first.x0 + 1.6; me.y = first.y0 + 0.12; me.pose = 'point';
    await wait(700);
    say('Let me look around. I had three wishes...', { who: owner.id });
    await wait(2600);
    for (let i = 0; i < g.wishes.length; i++) {
      const w = wishById(g.wishes[i]); const ok = !!g.wishDone[w.id];
      const r = rs[(i + 1) % rs.length];
      who.tx = (r.x0 + r.x1) / 2 + (i % 2 ? 0.6 : -0.6); who.y = who.ty = r.y0 + 0.12; if (r.floor !== (rs.find((q) => who.x >= q.x0 && who.x <= q.x1 && q.floor === r.floor) || r).floor) who.x = who.tx;
      await wait(900);
      who.pose = ok ? 'cheer' : 'ask';
      const chip = el(`<div class="tourtick ${ok ? 'ok' : 'no'}"><i>${ok ? '✓' : '–'}</i>${esc(w.text)}<b>${ok ? `+${SALE.wish} kr` : ''}</b></div>`); ticks.appendChild(chip);
      if (ok) { sfx('star', i); say(`I wished for ${w.say}. And here it is!`, { who: owner.id }); floatText(app.W / 2, app.H * 0.35, `+${SALE.wish} kr`, 'star'); } else { sfx('ask'); say(`I wished for ${w.say}. Not this time. But I still love it!`, { who: owner.id }); }
      await wait(3000);
      who.pose = 'idle';
    }
    say('I will take it. Here is your money, and thank you!', { who: owner.id }); who.pose = 'cheer';
    await wait(900);
    button('Hand over the keys', sell);
  }

  async function sell() {
    if (done) return; done = true;
    const wishes = g.wishes.filter((id) => g.wishDone[id]).length;
    const stars = Object.values(g.jobStars).reduce((a, b) => a + b, 0);
    const local = !!place.style.test(h);
    const lines = [
      ['The house', SALE.base, true],
      [`Wishes come true: ${wishes} of ${g.wishes.length}`, wishes * SALE.wish, wishes > 0],
      [`Stars for good work: ${stars}`, stars * SALE.star, true],
      [`Local style: ${place.style.text}`, local ? SALE.style : 0, local],
    ];
    if (g.loan) lines.push(['Pay back the bank', -g.loan, true]);
    const total = lines.reduce((a, l) => a + l[1], 0);
    const firstSale = S.sold.length === 0;

    // the sale itself: money, the house goes on the street, stickers
    S.money += total; g.earned += total;
    S.sold.push({ place: g.place, plot: g.plot, house: h, prog: p, client: g.client, wishes: g.wishes.slice() });
    award(g.place);
    if (wishes === g.wishes.length) award('wishes');
    if (Object.values(g.jobStars).length && Object.values(g.jobStars).every((s) => s >= 3)) award('perfect');
    if (h.floors === 2) award('twofloor');
    if (local) award('local');
    if (S.sold.some((s) => s.house.wall === 'brick') && S.sold.some((s) => s.house.wall === 'timber')) award('both');
    if (new Set(S.sold.filter((s) => s.place === g.place).map((s) => s.plot)).size >= 3) award('town');
    if (S.money >= 1000) award('rich'); if (S.money >= 3000) award('richer');
    const spent = g.spent; const earned = g.earned;
    endGame(); showTop('keys');

    sfx('fanfare'); confetti(140);
    say(`Sold! ${owner.name} pays you ${total} kroner for the house.`);
    await new Promise((res) => {
      const m = modal(`<div class="jobdone sold"><h2>Sold to ${esc(owner.name)}!</h2>${faceImg(owner.id, 84)}
        <div class="receipt">${lines.map((l, i) => `<div class="${l[2] ? '' : 'no'}" style="animation-delay:${0.3 + i * 0.35}s"><span>${esc(l[0])}</span><b>${l[1] < 0 ? '−' : '+'}${Math.abs(l[1])} kr</b></div>`).join('')}
        <div class="sum" style="animation-delay:${0.3 + lines.length * 0.35}s"><span>${esc(owner.name)} pays</span><b>${total} kr</b></div></div>
        <p class="payline">You spent ${spent} kr on this house and earned ${earned} kr. That is how a builder makes a living.</p>
        <button class="btn primary big" id="s-ok">Lovely ${IC.next}</button></div>`, {});
      lines.forEach((l, i) => timers.push(setTimeout(() => sfx('coin'), 300 + i * 350)));
      m.root.querySelector('#s-ok').onclick = () => { sfx('tap'); m.close(); res(); };
    });
    await showNewStickers(takeNewStickers(), STICKERS);
    const rank = rankFor(S.stars);
    const news = firstSale ? `<p><b>Level 2 is open!</b> New places to build: ${PLACES.filter((x) => x.level === 2).map((x) => esc(x.name)).join(', ')}. The plots cost more there, so bring your savings.</p>` : '';
    if (firstSale) { sfx('fanfare'); say('Level 2 is open! There are three new places in the world to build in.'); } else say(`You are a ${rank.name} now. Where shall we build next?`);
    const m = modal(`<div class="jobdone"><h2>${firstSale ? 'Level 2!' : 'What a house!'}</h2>${news}
      <p>You have <b>${Math.round(S.money)} kr</b> and <b>${S.stars} stars</b>. Your rank: <b>${esc(rank.name)}</b>.</p>
      <div class="row gap"><button class="btn" id="e-book">${IC.book} Stickers</button><button class="btn primary big" id="e-next">Build another ${IC.next}</button></div></div>`, { small: true });
    m.root.querySelector('#e-book').onclick = () => { sfx('tap'); m.close(); app.go('stickers'); };
    m.root.querySelector('#e-next').onclick = () => { sfx('tap'); m.close(); app.go('where'); };
    save(true);
  }

  outside();

  function step(w, dt) {
    const dx = w.tx - w.x;
    if (Math.abs(dx) > 0.08) { w.x += clamp(dx, -4.2 * dt, 4.2 * dt); w.dir = dx > 0 ? 1 : -1; w.walking = true; } else w.walking = false;
  }

  return {
    draw(ctx, W, H, t, dt) {
      const s = app.safe();
      step(who, dt);
      if (view === 'out') {
        v = siteView(s, h, { l: 5.5, r: 6, t: 0.8, b: 1.8 });
        drawLand(ctx, W, H, t, g.place, v);
        drawTrees(ctx, v, g.place, [-9, -5.6, G.w + 6.5, G.w + 10.5, G.w + 15], t, 2);
        drawPath(ctx, v, h);
        outLayer(ctx, v, `o${ver}`, { x: -1.2, y: -(G.peak + DV.y + 1.2), w: G.w + DV.x + 4.4, h: G.peak + DV.y + 2.6 }, (x) => drawExterior(x, h, p));
        inView(ctx, v, () => {
          ctx.save(); ctx.translate(G.w + 2.2, GROUND + 0.3); drawProp(ctx, 'sign', { lines: ['SOLD', owner.name.toUpperCase()], color: '#2f7d46', textColor: '#ffffff' }); ctx.restore();
          [...crew, me, who].forEach((w) => { ctx.save(); ctx.translate(w.x, -w.y); drawPerson(ctx, w.c, { pose: w.walking ? 'walk' : w.pose, t: t + w.x, dir: w.dir, hat: w !== who, vest: w !== who }); ctx.restore(); });
        });
      } else {
        v = siteView({ x: s.x + 4, y: s.y + 44, w: s.w - 8, h: s.h - 50 }, h, { l: 0.5, r: 0.5, t: 0.4, b: 0.7, max: 120, rooms: true });
        drawLand(ctx, W, H, t, g.place, v);
        ctx.fillStyle = 'rgba(20,26,32,0.4)'; ctx.fillRect(0, 0, W, H);
        inLayer(ctx, v, `i${ver}`, { x: -1, y: -(G.peak + 0.8), w: G.w + 2, h: G.peak + 0.8 + GROUND + 0.8 }, (x) => { drawInterior(x, h, p, {}); drawFurnitureIn(x, h, p, { lit: true }); });
        inView(ctx, v, () => {
          [me, who].forEach((w) => { ctx.save(); ctx.translate(w.x, -w.y); drawPerson(ctx, w.c, { pose: w.walking ? 'walk' : w.pose, t: t + w.x, dir: w.dir, hat: w !== who, vest: w !== who }); ctx.restore(); });
        });
      }
    },
    destroy() { timers.forEach((x) => { clearTimeout(x); clearInterval(x); }); },
  };
});
