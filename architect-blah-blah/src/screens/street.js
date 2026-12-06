// The street: walk along, find a grey plot, mark it (it turns blue), buy it.
import { app, inView } from '../app.js';
import { state, game, save, spend, loanFor, award, canAfford } from '../state.js';
import { PLOTS, plotPrice, placeById, charById, kr } from '../data.js';
import { showTop, say, el, IC, esc, toast } from '../ui.js';
import { sfx } from '../audio.js';
import { advance } from '../flow.js';
import { drawLand, drawTrees } from '../site.js';
import { drawExterior, fullProgress, neighbourHouse, GROUND, DV, geo } from '../art/house.js';
import { drawPerson } from '../art/people.js';
import { drawProp } from '../art/scenery.js';
import { tex } from '../art/textures.js';
import { clamp } from '../art/util.js';

const LOTS = [{ id: 'a', x: 20, w: 12 }, { id: 'b', x: 52, w: 14 }, { id: 'c', x: 86, w: 16 }];
const NEIGH = [{ x: 3, seed: 2 }, { x: 37, seed: 5 }, { x: 71, seed: 7 }, { x: 107, seed: 4 }, { x: 124, seed: 9 }];
const WORLD = { x0: -8, x1: 138 };

app.register('street', () => {
  const g = game(); const S = state(); const place = placeById(g.place);
  showTop('plot');
  const me = charById(S.me);
  const neigh = NEIGH.map((n) => { const h = neighbourHouse(n.seed + place.id.length, place.neighbours); return { ...n, h, p: fullProgress(h) }; });
  const lots = LOTS.map((l) => {
    const plot = PLOTS.find((p) => p.id === l.id);
    const sold = S.sold.findIndex((s) => s.place === place.id && s.plot === l.id);
    return { ...l, plot, price: plotPrice(place, plot), soldIdx: sold, sold: sold >= 0 ? S.sold[sold] : null, marked: false };
  });
  const free = lots.filter((l) => !l.sold);
  const pl = { x: 9, target: null, dir: 1, walking: false, hold: 0 };
  let cam = 0; let v = null; let sel = null; let card = null; let lastStep = 0;

  const left = el(`<button class="walkbtn l" aria-label="Walk left">${IC.back}</button>`);
  const right = el(`<button class="walkbtn r" aria-label="Walk right">${IC.next}</button>`);
  app.stage.append(left, right);
  const hold = (b, d) => {
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); pl.hold = d; pl.target = null; select(null); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => b.addEventListener(ev, () => { if (pl.hold === d) pl.hold = 0; }));
  };
  hold(left, -1); hold(right, 1);

  function select(lot) {
    if (sel === lot) return;
    sel = lot; if (card) { card.remove(); card = null; }
    if (!lot) return;
    if (lot.sold) {
      card = el(`<div class="plotcard"><div><h3>${esc(charById(lot.sold.client).name)}'s house</h3><p>You built this one</p></div><button class="btn primary" id="pc-go">${IC.eye} Look inside</button></div>`);
      card.querySelector('#pc-go').onclick = () => { sfx('tap'); app.go('furnish', { visit: lot.soldIdx }); };
      say(`You built this house for ${charById(lot.sold.client).name}. Want to look inside?`);
    } else {
      const wide = lot.plot.maxBays * 2;
      card = el(`<div class="plotcard"><div><h3>${esc(lot.plot.name)}</h3><p>Room for a house ${wide} m wide</p></div><div class="price">${kr(lot.price)}</div><button class="btn primary" id="pc-go"></button></div>`);
      const btn = card.querySelector('#pc-go');
      const paint = () => { btn.innerHTML = lot.marked ? `Buy ${IC.next}` : `${IC.flag} Mark`; };
      paint();
      btn.onclick = () => {
        if (!lot.marked) {
          lot.marked = true; sfx('stamp'); paint();
          say(`Marked! It turned blue. It costs ${lot.price} kr. Press Buy to make it yours.`);
          return;
        }
        const lent = loanFor(lot.price);
        if (lent) toast(`The bank lends you ${lent} kr`);
        spend(lot.price); sfx('till'); award('plot');
        g.plot = lot.id; save();
        advance('client');
      };
      say(lot.marked ? 'Press Buy to make it yours.' : `${lot.plot.name}. Room for a house ${wide} metres wide. Press Mark if you want this one.`);
    }
    app.stage.appendChild(card);
  }

  if (!free.length) say('This street is full. You built on every plot! Press the house button to pick another place.');
  else say('Walk along the street and find a grey plot. Tap it!');

  function layout() {
    const safe = app.safe();
    const s = clamp(Math.min(safe.h / 13.5, app.W / 17), 14, 64);
    const gy = safe.y + safe.h - 2.9 * s;
    const vw = app.W / s;
    cam = clamp(pl.x - vw / 2, WORLD.x0, WORLD.x1 - vw);
    v = { s, ox: -cam * s, oy: gy - GROUND * s, toWorld: (px, py) => [(px + cam * s) / s, (gy - GROUND * s - py) / s] };
  }

  return {
    down(x) {
      layout();
      const [wx] = v.toWorld(x, 0);
      const lot = lots.find((l) => wx >= l.x - 0.5 && wx <= l.x + l.w + 2.5);
      pl.hold = 0;
      if (lot) { pl.target = { x: lot.x + (lot.sold ? lot.sold.house.door.x + 3 : lot.w * 0.35), lot }; if (Math.abs(pl.target.x - pl.x) < 0.3) { select(lot); pl.target = null; } else select(null); } else { pl.target = { x: clamp(wx, WORLD.x0 + 4, WORLD.x1 - 4), lot: null }; select(null); }
      sfx('tap');
    },
    key(e) {
      if (e.type !== 'keydown') return;
      if (e.key === 'ArrowLeft' || e.key === 'a') { pl.hold = -1; pl.target = null; select(null); clearTimeout(pl.kt); pl.kt = setTimeout(() => { pl.hold = 0; }, 260); }
      if (e.key === 'ArrowRight' || e.key === 'd') { pl.hold = 1; pl.target = null; select(null); clearTimeout(pl.kt); pl.kt = setTimeout(() => { pl.hold = 0; }, 260); }
      if (e.key === 'Enter' && card) card.querySelector('#pc-go').click();
    },
    draw(ctx, W, H, t, dt) {
      // move
      const speed = 8;
      pl.walking = false;
      if (pl.hold) { pl.x = clamp(pl.x + pl.hold * speed * dt, WORLD.x0 + 4, WORLD.x1 - 4); pl.dir = pl.hold; pl.walking = true; } else if (pl.target) {
        const d = pl.target.x - pl.x;
        if (Math.abs(d) < speed * dt) { pl.x = pl.target.x; const lot = pl.target.lot; pl.target = null; if (lot) select(lot); } else { pl.dir = Math.sign(d); pl.x += pl.dir * speed * dt; pl.walking = true; }
      }
      if (pl.walking && t - lastStep > 0.28) { lastStep = t; sfx('step'); }
      if (!pl.walking && !pl.target && !sel) { // standing in front of a plot selects it
        const lot = lots.find((l) => pl.x >= l.x && pl.x <= l.x + l.w);
        if (lot && pl.near !== lot) { pl.near = lot; select(lot); }
      }
      if (pl.walking) pl.near = null;
      layout();
      const vw = W / v.s;
      drawLand(ctx, W, H, t, place.id, v, { scroll: cam * v.s, far: 2.8 });
      const vis = (x, w) => x + w > cam - 6 && x < cam + vw + 4;
      drawTrees(ctx, v, place.id, [-4, 16.5, 33.5, 48.5, 67.5, 83, 103.5, 119.5, 134].filter((x) => vis(x - 4, 8)), t, place.id.length);
      inView(ctx, v, () => {
        neigh.forEach((n) => { if (!vis(n.x, 16)) return; ctx.save(); ctx.translate(n.x, 0); drawExterior(ctx, n.h, n.p); ctx.restore(); });
        lots.forEach((l) => {
          if (!vis(l.x, l.w + 4)) return;
          ctx.save(); ctx.translate(l.x, 0);
          if (l.sold) {
            ctx.translate(2, 0); drawExterior(ctx, l.sold.house, l.sold.prog);
          } else {
            // the grey plot
            ctx.beginPath(); ctx.moveTo(0, GROUND + 0.25); ctx.lineTo(l.w, GROUND + 0.25); ctx.lineTo(l.w + DV.x, GROUND - DV.y - 0.3); ctx.lineTo(DV.x, GROUND - DV.y - 0.3); ctx.closePath();
            ctx.fillStyle = tex(ctx, 'gravel'); ctx.fill();
            if (l.marked) { ctx.fillStyle = 'rgba(40,110,200,0.62)'; ctx.fill(); }
            ctx.strokeStyle = l.marked ? '#bfe0ff' : (sel === l ? '#ffd640' : 'rgba(255,255,255,0.75)'); ctx.lineWidth = sel === l ? 0.14 : 0.08; ctx.setLineDash([0.5, 0.3]); ctx.lineDashOffset = sel === l ? -t * 1.2 : 0; ctx.stroke(); ctx.setLineDash([]);
            ctx.save(); ctx.translate(l.w * 0.72, GROUND - 0.5);
            drawProp(ctx, 'sign', l.marked ? { lines: ['MARKED', 'for you'], color: '#1d5fb0', textColor: '#ffffff' } : { lines: ['FOR SALE', `${l.price} kr`], color: '#f4f1ea', textColor: '#b3261e' });
            ctx.restore();
            if (!sel && !l.marked) { // a bouncing pointer so the plot is easy to spot
              const by = -4.6 + Math.sin(t * 4 + l.x) * 0.25;
              ctx.fillStyle = '#ffc21a'; ctx.beginPath(); ctx.moveTo(l.w * 0.35 - 0.5, by); ctx.lineTo(l.w * 0.35 + 0.5, by); ctx.lineTo(l.w * 0.35, by + 0.8); ctx.closePath(); ctx.fill();
            }
          }
          ctx.restore();
        });
        // pavement and road
        const x0 = cam - 2; const xw = vw + 4;
        ctx.fillStyle = tex(ctx, 'concrete', 0.1); ctx.fillRect(x0, GROUND + 0.45, xw, 1.25);
        ctx.fillStyle = 'rgba(0,0,0,0.12)'; for (let x = Math.floor(x0 / 1.5) * 1.5; x < x0 + xw; x += 1.5) ctx.fillRect(x, GROUND + 0.45, 0.04, 1.25);
        ctx.fillStyle = '#8f9092'; ctx.fillRect(x0, GROUND + 1.7, xw, 0.16);
        ctx.fillStyle = '#4a4d51'; ctx.fillRect(x0, GROUND + 1.86, xw, 6);
        ctx.fillStyle = 'rgba(255,255,255,0.55)'; for (let x = Math.floor(x0 / 4) * 4; x < x0 + xw; x += 4) ctx.fillRect(x, GROUND + 3.0, 2, 0.12);
        // you
        ctx.save(); ctx.translate(pl.x, GROUND + 1.1); drawPerson(ctx, me, { pose: pl.walking ? 'walk' : (sel && sel.marked ? 'cheer' : 'idle'), t, dir: pl.dir }); ctx.restore();
      });
      left.style.visibility = pl.x > WORLD.x0 + 5 ? 'visible' : 'hidden';
      right.style.visibility = pl.x < WORLD.x1 - 5 ? 'visible' : 'hidden';
      if (card) { left.style.visibility = 'hidden'; right.style.visibility = 'hidden'; }
      void canAfford; void geo;
    },
    /** For automated play-testing. */
    probe() {
      layout();
      const sx = (x) => Math.round(x * v.s + v.ox);
      return { me: sx(pl.x), y: Math.round(v.oy - 1.0 * v.s), walking: pl.walking || !!pl.target, card: !!card, lots: lots.map((l) => ({ id: l.id, x: sx(l.x + l.w * 0.4), sold: !!l.sold, marked: l.marked })) };
    },
  };
});
