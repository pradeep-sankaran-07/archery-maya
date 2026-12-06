// Make the house a home: buy furniture and drag it into the rooms.
// Also used to visit a house that is already sold and move things around.
import { app, inView } from '../app.js';
import { state, game, save, earn, spend, canAfford, loanFor, addStars, award, checkWishes, takeNewStickers, setPhase } from '../state.js';
import { charById, wishById, PAY_JOB, STICKERS } from '../data.js';
import { showTop, say, el, IC, esc, setTray, modal, jobDone, showNewStickers, floatText, toast } from '../ui.js';
import { sfx } from '../audio.js';
import { advance } from '../flow.js';
import { siteView, drawLand, layerCache, drawFurnitureIn, furnitureY } from '../site.js';
import { drawInterior, geo, rooms, roomAt, GROUND } from '../art/house.js';
import { FURNITURE, furnitureById, furnitureURL, drawFurniture } from '../art/items.js';
import { clamp } from '../art/util.js';

const MUSTS = [
  { id: 'bed', name: 'Bed', why: 'somewhere to sleep' }, { id: 'sofa', name: 'Sofa', why: 'somewhere to sit' },
  { id: 'table', name: 'Table', why: 'somewhere to eat' }, { id: 'kitchen', name: 'Kitchen', why: 'somewhere to cook' },
  { id: 'bath', name: 'Bathroom', why: 'somewhere to wash' }, { id: 'lamp', name: 'Lamp', why: 'a light for the evening' },
];
const ROOM_WORD = { bedroom: 'bedroom', living: 'living', kitchen: 'kitchen', bathroom: 'bath' };

app.register('furnish', (params = {}) => {
  const S = state(); const g = game();
  const visit = params.visit != null ? S.sold[params.visit] : null;
  if (!visit && !g) { app.go('title'); return {}; }
  const h = visit ? visit.house : g.house; const p = visit ? visit.prog : g.prog; const G = geo(h); const rs = rooms(h);
  if (!p.furniture) p.furniture = [];
  p.lights = true;
  showTop(visit ? 'plot' : 'furnish');
  const client = charById(visit ? visit.client : g.client);
  const wishIds = visit ? [] : g.wishes.filter((id) => wishById(id) && wishById(id).at === 'furnish');

  let v = null; let ver = 0; let drag = null; let sel = null; let pop = null; let hotRoom = null; let finishing = false;
  const layer = layerCache(); const puffs = [];
  const has = (m) => p.furniture.some((it) => (furnitureById(it.id) || {}).must === m);
  const missing = () => MUSTS.filter((m) => !has(m.id));

  // ── catalogue ──
  const top = el(`<div class="cat-top"><div class="musts"></div><button class="btn primary" id="f-done">${visit ? `${IC.back} Street` : `Finish ${IC.next}`}</button></div>`);
  const row = el('<div class="cat-row"></div>');
  setTray([top, row], 'catalog');
  const bin = el('<div class="binzone" style="display:none">Send it back</div>'); app.stage.appendChild(bin);
  row.addEventListener('wheel', (e) => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) row.scrollLeft += e.deltaY; }, { passive: true });

  function refreshMusts() {
    const box = top.querySelector('.musts');
    if (visit) { box.innerHTML = `<span class="must ok"><i>✓</i>${esc(client.name)}'s house</span>`; return; }
    box.innerHTML = MUSTS.map((m) => `<button class="must ${has(m.id) ? 'ok' : ''}" data-m="${m.id}"><i>${has(m.id) ? '✓' : ''}</i>${m.id === 'bath' ? 'Bath' : m.name}</button>`).join('');
    box.querySelectorAll('.must').forEach((b) => {
      b.onclick = () => {
        const m = MUSTS.find((x) => x.id === b.dataset.m); sfx('tap');
        const card = row.querySelector(`[data-must="${m.id}"]`);
        if (card) { card.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'center' }); card.classList.add('pulse'); setTimeout(() => card.classList.remove('pulse'), 1600); }
        say(has(m.id) ? `${m.name}: you have that. Tick!` : `${m.name}: ${client.name} needs ${m.why}. Drag one into a room.`);
      };
    });
    top.querySelector('#f-done').classList.toggle('hot', !missing().length);
  }
  function refreshCat() {
    row.innerHTML = '';
    const list = [...FURNITURE].sort((a, b) => (wishIds.includes(b.id) ? 1 : 0) - (wishIds.includes(a.id) ? 1 : 0));
    list.forEach((f) => {
      const n = el(`<div class="fitem ${wishIds.includes(f.id) ? 'star' : ''} ${canAfford(f.price) ? '' : 'poor'}" data-id="${f.id}" ${f.must ? `data-must="${f.must}"` : ''}><img src="${furnitureURL(f.id, f.colors[0], 60)}" alt="" draggable="false"><span>${esc(f.name)}</span><b>${f.price} kr</b></div>`);
      catDrag(n, f); row.appendChild(n);
    });
  }
  function refreshAfford() { row.querySelectorAll('.fitem').forEach((n) => n.classList.toggle('poor', !canAfford(furnitureById(n.dataset.id).price))); }

  /** Drag out of the catalogue; scrolling along the row still works. */
  function catDrag(node, f) {
    node.addEventListener('pointerdown', (e) => {
      const sx = e.clientX; const sy = e.clientY; let on = false; let ghost = null; let dead = false;
      const column = getComputedStyle(row).flexDirection === 'column';
      const lift = e.pointerType === 'mouse' ? 0 : 30;
      try { node.setPointerCapture(e.pointerId); } catch { /* ignore */ }
      const stop = () => { node.removeEventListener('pointermove', mv); node.removeEventListener('pointerup', end); node.removeEventListener('pointercancel', end); };
      const mv = (ev) => {
        if (dead) return;
        const dx = ev.clientX - sx; const dy = ev.clientY - sy;
        if (!on) {
          if (Math.hypot(dx, dy) < 9) return;
          const out = column ? Math.abs(dx) > Math.abs(dy) : Math.abs(dy) > Math.abs(dx);
          if (e.pointerType !== 'mouse' && !out) { dead = true; return; } // that is a scroll
          on = true; sfx('pick'); closePop();
          const px = Math.round(Math.max(f.w, f.h) * (v ? v.s : 50));
          ghost = el(`<img class="drag-ghost" width="${px}" height="${px}" src="${furnitureURL(f.id, f.colors[0], Math.min(160, px))}" alt="">`);
          document.getElementById('app').appendChild(ghost);
        }
        ghost.style.left = `${ev.clientX}px`; ghost.style.top = `${ev.clientY - lift}px`;
        const [wx, wy] = v.toWorld(ev.clientX, ev.clientY - lift);
        const r = roomAt(h, wx, wy); hotRoom = r ? r.id : null;
      };
      const end = (ev) => {
        stop(); hotRoom = null;
        if (ghost) ghost.remove();
        if (dead) return;
        if (!on) { if (ev.type === 'pointerup') buy(f, null, null); return; }
        if (ev.type === 'pointercancel') return;
        const [wx, wy] = v.toWorld(ev.clientX, ev.clientY - lift);
        const r = roomAt(h, wx, wy);
        if (!r) { sfx('nope'); say('Drop it inside a room.', { quiet: true }); return; }
        buy(f, r, wx - f.w / 2);
      };
      node.addEventListener('pointermove', mv); node.addEventListener('pointerup', end); node.addEventListener('pointercancel', end);
    });
  }

  // ── placing ──
  const fit = (r, f, x) => clamp(x, r.x0 + 0.05, Math.max(r.x0 + 0.05, r.x1 - f.w - 0.05));
  function freeSpot(r, f) { // the least crowded place along the wall
    const others = p.furniture.filter((it) => it.room === r.id).map((it) => ({ it, f: furnitureById(it.id) })).filter((q) => q.f && q.f.mount === f.mount);
    let best = r.x0 + 0.1; let bs = 1e9;
    for (let x = r.x0 + 0.1; x <= r.x1 - f.w - 0.05; x += 0.2) {
      let s = 0; others.forEach((q) => { s += Math.max(0, Math.min(x + f.w, q.it.x + q.f.w) - Math.max(x, q.it.x)); });
      if (s < bs - 0.01) { bs = s; best = x; }
    }
    return best;
  }
  function bestRoom(f) {
    const word = ROOM_WORD[f.cat];
    const named = word && rs.find((r) => r.name.includes(word));
    if (named) return named;
    return [...rs].sort((a, b) => p.furniture.filter((it) => it.room === a.id).length - p.furniture.filter((it) => it.room === b.id).length)[0];
  }
  function buy(f, r, x) {
    if (finishing) return;
    if (!canAfford(f.price)) {
      if (!visit && f.must && !has(f.must)) { const lent = loanFor(f.price); if (lent) toast(`The bank lends you ${lent} kr`); } else { sfx('nope'); say(`Not enough money for the ${f.name.toLowerCase()}. Send something back, or pick something else.`); return; }
    }
    const room = r || bestRoom(f);
    const hadMust = f.must ? has(f.must) : true;
    const it = { id: f.id, color: f.colors[0], room: room.id, x: x == null ? freeSpot(room, f) : fit(room, f, x) };
    p.furniture.push(it); spend(f.price); sfx('till'); setTimeout(() => sfx('thud'), 120);
    ver++; save(); puff(it, f, room);
    const [sx, sy] = v.toScreen(it.x + f.w / 2, furnitureY(room, f) + 1.2); floatText(sx, sy, `-${f.price} kr`);
    refreshMusts(); refreshAfford();
    if (visit) { say(`A ${f.name.toLowerCase()} for ${client.name}.`, { quiet: true }); return; }
    const won = checkWishes();
    const left = missing();
    if (won.length) { say(`${client.name} wished for ${won[0].say}. A wish come true!`); floatText(app.W / 2, app.H * 0.3, 'Wish come true!', 'star'); sfx('good'); } else if (!hadMust) {
      sfx('good');
      say(left.length ? `${MUSTS.find((m) => m.id === f.must).name}: tick! Still on the list: ${left.map((m) => m.name.toLowerCase()).join(', ')}.` : 'Everything on the list is here! Add more if you like, or press Finish.');
    } else say(`${f.name} in the ${room.name}. Tap it to change its colour.`, { quiet: true });
  }
  function puff(it, f, room) { const y = furnitureY(room, f); for (let i = 0; i < 8; i++) puffs.push({ x: it.x + Math.random() * f.w, y: f.mount === 'ceiling' ? y - 0.3 : y, vx: (Math.random() - 0.5) * 2, vy: Math.random() * 1.2, life: 0.6 }); }
  function sendBack(it) {
    const f = furnitureById(it.id); const i = p.furniture.indexOf(it); if (i < 0) return;
    p.furniture.splice(i, 1); earn(f.price, false); if (g && !visit) g.spent = Math.max(0, g.spent - f.price);
    sfx('coin'); ver++; save(); closePop(); refreshMusts(); refreshAfford();
    if (!visit) checkWishes();
    say(`The ${f.name.toLowerCase()} goes back to the shop. You get ${f.price} kr back.`, { quiet: true });
  }

  // ── a tapped piece: colours and send back ──
  function closePop() { if (pop) { pop.remove(); pop = null; } sel = null; }
  function openPop(it) {
    closePop(); sel = it; const f = furnitureById(it.id);
    pop = el(`<div class="fpop"><b>${esc(f.name)}</b><div class="dots">${f.colors.map((c) => `<button class="${c === it.color ? 'on' : ''}" data-c="${c}" style="background:${c}" aria-label="Colour"></button>`).join('')}</div><button class="btn small" id="fp-back">Send back</button></div>`);
    pop.querySelectorAll('.dots button').forEach((b) => { b.onclick = () => { it.color = b.dataset.c; ver++; save(); sfx('paint'); pop.querySelectorAll('.dots button').forEach((x) => x.classList.toggle('on', x === b)); }; });
    pop.querySelector('#fp-back').onclick = () => sendBack(it);
    app.stage.appendChild(pop); sfx('tap');
  }
  const boxOf = (it) => { const f = furnitureById(it.id); const r = rs.find((x) => x.id === it.room); const y = furnitureY(r, f); return f.mount === 'ceiling' ? { x0: it.x, x1: it.x + f.w, y0: y - f.h, y1: y, f, r } : { x0: it.x, x1: it.x + f.w, y0: y, y1: y + f.h, f, r }; };
  function itemAt(wx, wy) {
    const order = { ceiling: 3, floor: 2, wall: 1, rug: 0 };
    const list = p.furniture.map((it) => ({ it, b: boxOf(it) })).sort((a, b) => order[b.b.f.mount] - order[a.b.f.mount] || p.furniture.indexOf(b.it) - p.furniture.indexOf(a.it));
    const pad = 0.18;
    const hit = list.find(({ b }) => wx > b.x0 - pad && wx < b.x1 + pad && wy > b.y0 - pad && wy < b.y1 + pad + (b.f.mount === 'rug' ? 0.25 : 0));
    return hit ? hit.it : null;
  }

  // ── finishing ──
  function needModal() {
    const left = missing();
    const m = modal(`<h2>You still need...</h2><p class="needintro">${esc(client.name)} cannot move in without these. Tap one to buy it.</p><div class="needlist">${left.map((ms) => `<div class="needrow"><div class="txt"><b>${ms.name}</b><small>${ms.why}</small></div><div class="row">${FURNITURE.filter((f) => f.must === ms.id).map((f) => `<button class="fitem" data-id="${f.id}"><img src="${furnitureURL(f.id, f.colors[0], 60)}" alt=""><span>${esc(f.name)}</span><b>${f.price} kr</b></button>`).join('')}</div></div>`).join('')}</div><button class="btn" id="n-ok">I will look myself</button>`, {});
    say(`You still need: ${left.map((x) => x.name.toLowerCase()).join(', ')}. Here are the options.`);
    m.root.querySelector('#n-ok').onclick = m.close;
    m.root.querySelectorAll('.fitem').forEach((b) => { b.onclick = () => { m.close(); buy(furnitureById(b.dataset.id), null, null); if (missing().length) setTimeout(needModal, 900); }; });
  }
  async function finish() {
    if (visit) { sfx('tap'); save(true); app.go('street'); return; }
    if (missing().length) { sfx('nope'); needModal(); return; }
    if (finishing) return; finishing = true; closePop(); sfx('tap');
    const n = p.furniture.length; const stars = 1 + (n >= 8 ? 1 : 0) + (n >= 11 ? 1 : 0);
    g.jobStars.furnish = stars; addStars(stars); earn(PAY_JOB); award('home'); setPhase('handover');
    say(`It is not just a house any more. It is a home! ${n} pieces of furniture.`);
    await jobDone({ title: 'A real home', stars, pay: PAY_JOB, extra: `<p class="payline">${n} pieces of furniture. ${stars < 3 ? 'More furniture next time gives more stars.' : 'Every room looks lived in!'}</p>`, button: 'Call the owner' });
    await showNewStickers(takeNewStickers(), STICKERS);
    advance('handover');
  }
  top.querySelector('#f-done').onclick = finish;

  refreshMusts(); refreshCat();
  if (visit) say(`${client.name}'s house. Move things around, or add something new.`);
  else {
    const w = wishIds.map((id) => wishById(id).say)[0];
    say(S.heard.furnish ? `Furniture time! Tick off the list at the bottom.${w ? ` And ${client.name} wished for ${w}.` : ''}` : `Now make it a home! Drag furniture into the rooms. ${client.name} needs a bed, a sofa, a table, a kitchen, a bathroom and a lamp.${w ? ` And remember the wish: ${w}.` : ''}`);
    S.heard.furnish = 1; save();
  }

  function layout() {
    const s = app.safe();
    v = siteView({ x: s.x + 4, y: s.y + 6, w: s.w - 8, h: s.h - 10 }, h, { l: 0.5, r: 0.5, t: 0.4, b: 0.7, max: 120, rooms: true });
  }
  layout();

  return {
    down(x, y) {
      layout();
      const [wx, wy] = v.toWorld(x, y);
      const it = itemAt(wx, wy);
      if (!it) { closePop(); return; }
      if (pop && sel !== it) closePop();
      drag = { it, ox: wx - it.x, sx: x, sy: y, moved: false, from: { room: it.room, x: it.x } };
    },
    move(x, y, e) {
      if (!drag) return;
      if (!drag.moved) { if (Math.hypot(x - drag.sx, y - drag.sy) < 8) return; drag.moved = true; closePop(); sfx('pick'); bin.style.display = ''; ver++; }
      const lift = e && e.pointerType !== 'mouse' ? 24 : 0;
      const [wx, wy] = v.toWorld(x, y - lift);
      const f = furnitureById(drag.it.id);
      const r = roomAt(h, wx, wy);
      if (r) drag.it.room = r.id;
      const room = rs.find((q) => q.id === drag.it.room);
      drag.it.x = fit(room, f, wx - drag.ox);
      const br = bin.getBoundingClientRect();
      drag.bin = x > br.left - 20 && x < br.right + 20 && y < br.bottom + 26;
      bin.classList.toggle('over', drag.bin); hotRoom = drag.bin ? null : drag.it.room;
    },
    up() {
      if (!drag) return;
      const d = drag; drag = null; hotRoom = null; bin.style.display = 'none'; bin.classList.remove('over');
      if (!d.moved) { if (sel === d.it) closePop(); else openPop(d.it); return; }
      if (d.bin) { d.it.room = d.from.room; d.it.x = d.from.x; sendBack(d.it); return; }
      sfx('thud'); ver++; save();
      const f = furnitureById(d.it.id); puff(d.it, f, rs.find((q) => q.id === d.it.room));
    },
    draw(ctx, W, H, t, dt) {
      layout();
      drawLand(ctx, W, H, t, visit ? visit.place : g.place, v);
      ctx.fillStyle = 'rgba(20,26,32,0.4)'; ctx.fillRect(0, 0, W, H);
      const moving = drag && drag.moved ? drag.it : null;
      layer(ctx, v, `f${ver}|${moving ? 1 : 0}`, { x: -1, y: -(G.peak + 0.8), w: G.w + 2, h: G.peak + 0.8 + GROUND + 0.8 }, (x) => {
        drawInterior(x, h, p, {});
        drawFurnitureIn(x, h, p, { skip: moving, lit: true });
      });
      inView(ctx, v, () => {
        if (hotRoom) { const r = rs.find((q) => q.id === hotRoom); ctx.fillStyle = 'rgba(255,214,64,0.10)'; ctx.fillRect(r.x0, -r.y1, r.x1 - r.x0, r.y1 - r.y0); ctx.strokeStyle = 'rgba(255,214,64,0.95)'; ctx.lineWidth = 0.07; ctx.setLineDash([0.3, 0.2]); ctx.lineDashOffset = -t; ctx.strokeRect(r.x0 + 0.05, -r.y1 + 0.05, r.x1 - r.x0 - 0.1, r.y1 - r.y0 - 0.1); ctx.setLineDash([]); }
        if (moving) {
          const f = furnitureById(moving.id); const r = rs.find((q) => q.id === moving.room);
          ctx.save(); ctx.translate(moving.x, -furnitureY(r, f) - (f.mount === 'ceiling' ? 0 : 0.12)); ctx.globalAlpha = drag.bin ? 0.5 : 0.95; drawFurniture(ctx, moving.id, moving.color, { lit: true }); ctx.restore();
        }
        if (sel && p.furniture.includes(sel)) { const b = boxOf(sel); ctx.strokeStyle = '#ffd640'; ctx.lineWidth = 0.05; ctx.setLineDash([0.18, 0.12]); ctx.strokeRect(b.x0 - 0.08, -b.y1 - 0.08, b.x1 - b.x0 + 0.16, b.y1 - b.y0 + 0.16); ctx.setLineDash([]); }
        for (let i = puffs.length - 1; i >= 0; i--) { const q = puffs[i]; q.life -= dt; if (q.life <= 0) { puffs.splice(i, 1); continue; } q.x += q.vx * dt; q.y += q.vy * dt; ctx.fillStyle = `rgba(255,255,255,${q.life * 0.8})`; ctx.beginPath(); ctx.arc(q.x, -q.y, 0.1 + (0.6 - q.life) * 0.25, 0, 7); ctx.fill(); }
        // room names
        const fs = Math.max(0.24, 11 / v.s); ctx.font = `700 ${fs}px "Barlow Condensed", sans-serif`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
        rs.forEach((r) => {
          const name = r.short.toUpperCase(); const tw = ctx.measureText(name).width;
          ctx.fillStyle = 'rgba(20,26,32,0.55)'; ctx.fillRect(r.x0 + 0.08, -r.y1 + 0.08, tw + fs * 0.7, fs * 1.35);
          ctx.fillStyle = 'rgba(255,255,255,0.92)'; ctx.fillText(name, r.x0 + 0.08 + fs * 0.35, -r.y1 + 0.08 + fs * 0.72);
        });
      });
      if (pop && sel) {
        const b = boxOf(sel); const st = app.stage.getBoundingClientRect();
        const [sx, sy] = v.toScreen((b.x0 + b.x1) / 2, b.y1);
        const hw = pop.offsetWidth / 2 + 6; pop.style.left = `${clamp(sx - st.left, hw, Math.max(hw, st.width - hw))}px`;
        const above = sy - st.top - 12; pop.style.top = `${above > 96 ? above : v.toScreen(0, b.y0)[1] - st.top + 96}px`;
      }
    },
    /** For automated play-testing. */
    probe() {
      const pt = (x, y) => v.toScreen(x, y).map(Math.round);
      return {
        missing: missing().map((m) => m.id), column: getComputedStyle(row).flexDirection === 'column',
        rooms: rs.map((r) => ({ id: r.id, name: r.name, at: pt((r.x0 + r.x1) / 2, r.y0 + 1.3) })),
        items: p.furniture.map((it) => { const b = boxOf(it); return { id: it.id, room: it.room, at: pt((b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2) }; }),
        bin: (() => { const b = bin.getBoundingClientRect(); return [Math.round(b.left + b.width / 2), Math.round(b.top + b.height / 2)]; })(),
      };
    },
  };
});
