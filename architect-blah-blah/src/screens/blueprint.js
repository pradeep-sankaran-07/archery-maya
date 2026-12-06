// The blueprint: white lines on blue paper. Three strokes with a rubber-band
// ruler (ground, wall, roof), then drag on the door and the windows.
import { app, fitView, inView } from '../app.js';
import { state, game, save, earn, award, checkWishes, takeNewStickers, setPhase } from '../state.js';
import { PLOTS, placeById, charById, shoppingList, needName, DEPOSIT, STICKERS } from '../data.js';
import { showTop, say, el, IC, esc, setTray, draggable, icon, modal, confetti, showNewStickers } from '../ui.js';
import { sfx } from '../audio.js';
import { advance } from '../flow.js';
import { SH, DOOR, WIN, SILL, rooms, roomOfOpening, geo } from '../art/house.js';
import { clamp, rng } from '../art/util.js';

const NEED_ICON = { cement: 'cement', gravel: 'gravel', bricks: 'bricks', mortar: 'mortar', studs: 'frame', cladding: 'cladding', nails: 'nails', joists: 'joists', roofbeams: 'roofbeams', roofing: 'tiles_clay', door: 'door', windows: 'window' };

let paper = null;
function paperTile() {
  if (paper) return paper;
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); const r = rng(5);
  x.fillStyle = '#1d4f8a'; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2600; i++) { x.fillStyle = `rgba(${r() > 0.5 ? '255,255,255' : '0,10,40'},${0.02 + r() * 0.04})`; x.fillRect(r() * 256, r() * 256, 1 + r() * 2, 1); }
  paper = c; return c;
}

app.register('blueprint', () => {
  const g = game(); const S = state();
  showTop('plan');
  const plot = PLOTS.find((p) => p.id === g.plot) || PLOTS[0];
  const maxW = plot.maxBays * 2;
  const place = placeById(g.place); const client = charById(g.client); const me = charById(S.me);
  const wish = (id) => g.wishes.includes(id);
  if (!g.bp) g.bp = { step: 'ground', x0: null, w: null, floors: null, apex: null, door: null, windows: [] };
  const bp = g.bp;
  const born = {}; // line id -> time it was drawn (for the pencil animation)
  let v = null; let drag = null; let hover = null; let touched = false; let stamped = false; let idleT = 0;
  const info = el('<div class="bp-info"></div>'); app.stage.appendChild(info);
  const side = el(`<div class="side-btns"><button class="roundbtn" id="bp-help">${IC.pencil}<span>Draw it<br>for me</span></button><button class="roundbtn" id="bp-undo">${IC.undo}<span>Undo</span></button></div>`);
  app.stage.appendChild(side);

  const top = () => bp.floors * SH;
  const houseNow = () => ({ ...g.house, bays: bp.w / 2, floors: bp.floors, apex: bp.apex ? { x: bp.apex.x - bp.x0, h: bp.apex.h } : { x: bp.w / 2, h: 2 }, door: bp.door ? { x: bp.door.x - bp.x0 } : { x: 1 }, windows: bp.windows.map((w) => ({ x: +(w.x - bp.x0).toFixed(2), floor: w.floor, size: w.size })) });
  const roomList = () => rooms(houseNow());
  const roomsMissing = () => { const h = houseNow(); const have = new Set(h.windows.map((w) => roomOfOpening(h, w))); return roomList().filter((r) => !have.has(r.id)); };

  // ── what each step says ──
  const STEP = {
    ground: { info: 'Draw the ground line', say: 'Let us draw the plan. First the ground line: drag along the ground to show how wide the house is.', short: 'Drag along the ground. How wide is the house?' },
    wall: { info: 'Draw a wall up', say: 'Now a wall. Drag up from the glowing dot. Stop low for one floor, or go high for two floors.', short: 'Drag up from the dot. One floor or two?' },
    roof: { info: 'Draw the roof', say: 'Now the roof. Drag from the glowing dot up to where the top of the roof should be.', short: 'Drag from the dot up to the top of the roof.' },
    door: { info: 'Place the front door', say: 'Lines done! Now drag the door onto the ground floor.', short: 'Drag the door onto the ground floor.' },
    windows: { info: 'Add windows', say: 'Every room needs a window, for light and fresh air. Drag a window into each room.', short: 'Drag a window into every room.' },
  };
  function enter(step, quiet) {
    bp.step = step; save(); touched = false; idleT = app.t;
    info.textContent = STEP[step].info;
    if (!quiet) say(S.heard[`bp_${step}`] ? STEP[step].short : STEP[step].say);
    S.heard[`bp_${step}`] = 1;
    tray();
  }
  function tray() {
    if (bp.step !== 'door' && bp.step !== 'windows') { setTray(null); return; }
    const mk = (kind, label, o) => {
      const n = el(`<div class="token ${bp.step === (kind === 'door' ? 'door' : 'windows') ? 'hot' : 'off'}">${icon(kind === 'door' ? 'door' : 'window', 56, o)}<span>${label}</span></div>`);
      draggable(n, {
        onMove: (x, y) => { hover = place_(kind, o.size, x, y); },
        onDrop: (x, y, cancelled) => { if (cancelled) { hover = null; return; } const h = place_(kind, o.size, x, y); hover = null; if (h && h.ok) commitOpening(h); else { sfx('nope'); if (h && h.why) say(h.why); } },
        onTap: () => { say(kind === 'door' ? 'Drag the door onto the house.' : 'Drag the window onto the house.'); },
      });
      return n;
    };
    const nodes = [mk('door', 'Door', { color: '#8e2f2a' }), mk('window', 'Window', { size: 's' }), mk('window', 'Big window', { size: 'l' })];
    const done = el(`<button class="traybtn primary" id="bp-done">${IC.check}<span>Finish plan</span></button>`);
    done.disabled = !(bp.step === 'windows' && roomsMissing().length === 0);
    if (!done.disabled) done.classList.add('hot');
    done.onclick = finish;
    nodes.push(done);
    setTray(nodes);
  }

  // ── openings ──
  const SNAP = 0.2;
  function opRect(kind, size, x, floor) { const w = kind === 'door' ? DOOR.w : WIN[size].w; const y0 = kind === 'door' ? 0 : floor * SH + SILL; return { x0: x, x1: x + w, y0, y1: y0 + (kind === 'door' ? DOOR.h : WIN[size].h), floor, w }; }
  function others(except) {
    const out = [];
    if (bp.door && except !== 'door') out.push(opRect('door', null, bp.door.x, 0));
    bp.windows.forEach((w) => { if (w !== except) out.push(opRect('window', w.size, w.x, w.floor)); });
    return out;
  }
  function validAt(kind, size, x, floor) {
    const r = opRect(kind, size, x, floor); const px = bp.x0 + bp.w / 2;
    if (r.x0 < bp.x0 + 0.4 - 1e-6 || r.x1 > bp.x0 + bp.w - 0.4 + 1e-6) return false;
    if (r.x0 < px + 0.3 && r.x1 > px - 0.3) return false; // the wall between the rooms is behind here
    return !others().some((o) => o.floor === floor && r.x0 < o.x1 + 0.3 && r.x1 > o.x0 - 0.3);
  }
  function place_(kind, size, px, py) {
    if (!v) return null;
    const [wx, wy] = v.toWorld(px, py);
    if ((kind === 'door') !== (bp.step === 'door')) return { ok: false, why: bp.step === 'door' ? 'First the door. Drag the door onto the house.' : 'The door is in. Now drag windows.' };
    if (wx < bp.x0 - 1.5 || wx > bp.x0 + bp.w + 1.5 || wy < -1.5 || wy > top() + 2) return { ok: false };
    const floor = kind === 'door' ? 0 : clamp(Math.floor(wy / SH), 0, bp.floors - 1);
    const w = kind === 'door' ? DOOR.w : WIN[size].w;
    const want = Math.round((wx - w / 2) / SNAP) * SNAP;
    for (let d = 0; d <= 2.4; d += SNAP) { // slide to the nearest spot that fits
      for (const s of [1, -1]) {
        const x = +(want + d * s).toFixed(2);
        if (validAt(kind, size, x, floor)) return { ok: true, kind, size, x, floor };
        if (!d) break;
      }
    }
    if (kind !== 'door' && bp.windows.length >= 8) return { ok: false, why: 'Eight windows is plenty!' };
    if (kind === 'window' && size === 'l') { // would the small one fit?
      const ws = Math.round((wx - WIN.s.w / 2) / SNAP) * SNAP;
      for (let d = 0; d <= 1.2; d += SNAP) if (validAt('window', 's', +(ws + d).toFixed(2), floor) || validAt('window', 's', +(ws - d).toFixed(2), floor)) return { ok: false, kind, size, x: want, floor, why: 'The big window does not fit there. Try the small window.' };
    }
    return { ok: false, kind, size, x: want, floor, why: 'No room there. Try another spot on the wall.' };
  }
  function commitOpening(h) {
    sfx('click'); touched = true;
    if (h.kind === 'door') { bp.door = { x: h.x }; born.door = app.t; enter('windows'); checkWishes_(); return; }
    if (bp.windows.length >= 8) { sfx('nope'); say('Eight windows is plenty!'); return; }
    const w = { x: h.x, floor: h.floor, size: h.size }; bp.windows.push(w); born[`w${bp.windows.length - 1}`] = app.t;
    save(); checkWishes_();
    const miss = roomsMissing();
    if (!miss.length) { if (!bp.told) { bp.told = true; say('Every room has a window. Add more if you like, then press Finish plan.'); } } else say(`Good! The ${miss[0].name} still needs a window.`, { quiet: bp.windows.length > 1 && miss.length > 1 });
    tray();
  }
  function checkWishes_() { g.house = houseNow(); save(); checkWishes(); }

  // ── help and undo ──
  function helpMe() {
    sfx('pencil'); touched = true;
    if (bp.step === 'ground') { const w = Math.min(8, maxW); setGround(Math.floor((maxW - w) / 4) * 2, w); } else if (bp.step === 'wall') setWall(wish('two') ? 2 : 1);
    else if (bp.step === 'roof') setRoof(bp.x0 + Math.round(bp.w / 2), wish('pointy') || place.id === 'lofoten' ? 3 : 2);
    else if (bp.step === 'door') { const h = [1.0, 0.6, 1.6, 2.2].map((d) => bp.x0 + d).find((x) => validAt('door', null, x, 0)); commitOpening({ kind: 'door', x: h ?? bp.x0 + 1, floor: 0 }); } else {
      const miss = roomsMissing(); const size = wish('bigwin') && !bp.windows.some((w) => w.size === 'l') ? 'l' : 's';
      const target = miss[0] || roomList()[bp.windows.length % roomList().length];
      const w = WIN[size].w;
      for (let x = target.x0 + 0.6; x <= target.x1 - w - 0.2; x += SNAP) {
        const ax = +(bp.x0 + x).toFixed(2);
        if (validAt('window', size, ax, target.floor)) { commitOpening({ kind: 'window', size, x: ax, floor: target.floor }); return; }
      }
      sfx('nope'); say('That room is full. Try dragging a window somewhere else.');
    }
  }
  function undo() {
    sfx('tap');
    if (bp.step === 'windows' && bp.windows.length) { bp.windows.pop(); bp.told = false; tray(); } else if (bp.step === 'windows' || (bp.step === 'door' && bp.door)) { bp.door = null; bp.windows = []; enter('door', true); } else if (bp.step === 'door') { bp.apex = null; enter('roof', true); } else if (bp.step === 'roof') { bp.floors = null; enter('wall', true); } else if (bp.step === 'wall') { bp.x0 = null; bp.w = null; enter('ground', true); }
    save();
  }
  side.querySelector('#bp-help').onclick = helpMe;
  side.querySelector('#bp-undo').onclick = undo;

  // ── the three strokes ──
  function setGround(x0, w) { bp.x0 = x0; bp.w = w; born.ground = app.t; sfx('pencil'); enter('wall'); }
  function setWall(floors) {
    bp.floors = floors; born.wallL = app.t; born.top = app.t + 0.35; born.wallR = app.t + 0.7; sfx('pencil'); setTimeout(() => sfx('pencil'), 350); setTimeout(() => sfx('pencil'), 700);
    enter('roof'); checkWishes_();
  }
  function setRoof(x, h) { bp.apex = { x, h }; born.roofL = app.t; born.roofR = app.t + 0.35; sfx('pencil'); setTimeout(() => sfx('pencil'), 350); enter('door'); checkWishes_(); }

  function groundFrom(a, b) {
    let w = clamp(Math.round(Math.abs(b - a) / 2) * 2, 6, maxW);
    let x0 = b >= a ? a : a - w;
    x0 = clamp(Math.round(x0), 0, maxW - w); if (w > maxW) w = maxW;
    return { x0, w };
  }
  function roofFrom(wx, wy) { return { x: clamp(Math.round(wx), bp.x0 + 1, bp.x0 + bp.w - 1), h: clamp(Math.round(wy - top()), 1, 4) }; }

  function finish() {
    if (stamped) return; stamped = true;
    g.house = houseNow(); delete g.bp; earn(DEPOSIT); setPhase('shop'); checkWishes(); // saved at once, so the deposit is paid only once
    setTray(null); side.remove(); info.remove();
    sfx('stamp'); app.stage.appendChild(el('<div class="stamp">Approved</div>'));
    award('plan'); if (g.house.floors === 2) award('twofloor');
    say(`Plan approved! ${client.name} loves it and pays you a deposit of ${DEPOSIT} kr.`);
    setTimeout(() => {
      confetti(60); sfx('coin');
      const list = shoppingList(g.house); const gg = geo(g.house);
      const m = modal(`<h2>The plan tells us what to buy</h2>
        <p>Your house is <b>${gg.w} m wide</b>, with <b>${g.house.floors === 2 ? 'two floors' : 'one floor'}</b> and <b>${g.house.windows.length} windows</b>.</p>
        <div class="bom">${list.map((l) => `<div>${icon(NEED_ICON[l.need], 40, l.need === 'windows' ? {} : {})}<span><b>${l.qty} ×</b>${esc(needName(l.need).replace(/^a /, ''))}</span></div>`).join('')}</div>
        <button class="btn primary big" id="bp-shop">To the shop ${IC.next}</button>`);
      m.root.querySelector('#bp-shop').onclick = async () => { sfx('tap'); m.close(); await showNewStickers(takeNewStickers(), STICKERS); advance('shop'); };
    }, 1500);
  }

  enter(bp.step, false);

  // How much of the paper's height is in view (metres). Once the walls and the roof
  // are drawn the view closes in on the house, so doors and windows are big enough to place.
  const wantH = () => (bp.floors ? bp.floors * SH + (bp.apex ? bp.apex.h : 4) + 2.6 : 12.6);
  let zh = wantH();
  function layout(dt = 0) {
    const safe = app.safe();
    const pad = Math.min(10, safe.w * 0.02);
    const want = wantH(); zh += (want - zh) * Math.min(1, dt * 5); if (Math.abs(want - zh) < 0.01) zh = want;
    v = fitView({ x: safe.x + pad, y: safe.y + 40, w: safe.w - pad * 2, h: safe.h - 46 }, { x: -1.6, y: -1.4, w: maxW + 3.2, h: zh }, { max: 70, valign: 0.5 });
  }

  // drawing helpers (screen space, so line widths stay crisp)
  const P = (x, y) => v.toScreen(x, y);
  function seg(ctx, a, b, k = 1, wpx = 3, dash = null, col = '#ffffff') {
    const A = P(...a); const B = P(...b);
    ctx.strokeStyle = col; ctx.lineWidth = wpx; ctx.lineCap = 'round'; ctx.setLineDash(dash || []);
    ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k); ctx.stroke(); ctx.setLineDash([]);
  }
  const kOf = (id, t) => (born[id] == null ? 1 : clamp((t - born[id]) / 0.32, 0, 1));
  function label(ctx, text, x, y, o = {}) {
    const [sx, sy] = P(x, y);
    ctx.font = `700 ${o.size || 15}px 'Barlow Condensed', 'Arial Narrow', sans-serif`; ctx.textAlign = o.align || 'center'; ctx.textBaseline = 'middle';
    if (o.box) { const w = ctx.measureText(text).width + 14; ctx.fillStyle = o.box; ctx.fillRect(sx - w / 2, sy - 12 + (o.dy || 0), w, 24); }
    ctx.fillStyle = o.col || 'rgba(255,255,255,0.9)'; ctx.fillText(text, sx + (o.dx || 0), sy + (o.dy || 0));
  }
  function dim(ctx, a, b, text, off) { // a dimension line with end ticks
    const A = P(...a); const B = P(...b); const horiz = Math.abs(a[1] - b[1]) < 0.01;
    const ox = horiz ? 0 : off; const oy = horiz ? off : 0;
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(A[0] + ox, A[1] + oy); ctx.lineTo(B[0] + ox, B[1] + oy);
    [A, B].forEach((q) => { if (horiz) { ctx.moveTo(q[0], q[1] + oy - 5); ctx.lineTo(q[0], q[1] + oy + 5); } else { ctx.moveTo(q[0] + ox - 5, q[1]); ctx.lineTo(q[0] + ox + 5, q[1]); } });
    ctx.stroke();
    ctx.font = "700 14px 'Barlow Condensed', 'Arial Narrow', sans-serif"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const mx = (A[0] + B[0]) / 2 + ox; const my = (A[1] + B[1]) / 2 + oy; const w = ctx.measureText(text).width + 10;
    ctx.fillStyle = '#1d4f8a'; ctx.fillRect(mx - w / 2, my - 9, w, 18); ctx.fillStyle = '#fff'; ctx.fillText(text, mx, my + 1);
  }
  function drawOpening(ctx, r, isDoor, k = 1, col = '#ffffff', wpx = 2.2) {
    const a = P(r.x0, r.y0); const b = P(r.x1, r.y1);
    ctx.save(); ctx.globalAlpha *= k; ctx.strokeStyle = col; ctx.lineWidth = wpx; ctx.fillStyle = 'rgba(255,255,255,0.10)';
    ctx.fillRect(a[0], b[1], b[0] - a[0], a[1] - b[1]); ctx.strokeRect(a[0], b[1], b[0] - a[0], a[1] - b[1]);
    ctx.lineWidth = 1.2; ctx.beginPath();
    if (isDoor) { ctx.arc(b[0] - (b[0] - a[0]) * 0.2, (a[1] + b[1]) / 2, 2.5, 0, 7); } else { ctx.moveTo((a[0] + b[0]) / 2, a[1]); ctx.lineTo((a[0] + b[0]) / 2, b[1]); ctx.moveTo(a[0], (a[1] + b[1]) / 2); ctx.lineTo(b[0], (a[1] + b[1]) / 2); }
    ctx.stroke(); ctx.restore();
  }
  function dot(ctx, x, y, t, r = 9) {
    const [sx, sy] = P(x, y); const pulse = 1 + Math.sin(t * 5) * 0.25;
    ctx.fillStyle = 'rgba(255,194,26,0.3)'; ctx.beginPath(); ctx.arc(sx, sy, r * 2.1 * pulse, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffc21a'; ctx.beginPath(); ctx.arc(sx, sy, r, 0, 7); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
  }
  function hand(ctx, a, b, t) { // a finger showing the stroke to make
    const k = (t * 0.6) % 1.3; if (k > 1) return;
    const A = P(...a); const B = P(...b); const x = A[0] + (B[0] - A[0]) * k; const y = A[1] + (B[1] - A[1]) * k;
    ctx.save(); ctx.globalAlpha = 0.9 * Math.min(1, (1 - k) * 4, k * 6 + 0.3);
    ctx.fillStyle = '#fff'; ctx.strokeStyle = '#1d4f8a'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x, y, 11, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.arc(x, y, 19, 0, 7); ctx.fill();
    ctx.restore();
  }

  return {
    down(x, y) {
      if (stamped) return;
      layout(); const [wx, wy] = v.toWorld(x, y); touched = true;
      if (bp.step === 'ground') drag = { a: clamp(Math.round(wx), 0, maxW), b: clamp(Math.round(wx), 0, maxW), moved: false };
      else if (bp.step === 'wall') drag = { floors: wy > SH * 1.5 ? 2 : 1, moved: false, sy: y };
      else if (bp.step === 'roof') drag = { ...roofFrom(wx, wy), moved: false, sy: y, sx: x };
      else { // tap a window to take it away
        const i = bp.windows.findIndex((w) => { const r = opRect('window', w.size, w.x, w.floor); return wx > r.x0 - 0.2 && wx < r.x1 + 0.2 && wy > r.y0 - 0.2 && wy < r.y1 + 0.2; });
        if (i >= 0 && bp.step === 'windows') { bp.windows.splice(i, 1); bp.told = false; sfx('tap'); save(); tray(); say('Window taken away.', { quiet: true }); }
      }
    },
    move(x, y) {
      if (!drag || stamped) return;
      const [wx, wy] = v.toWorld(x, y);
      if (bp.step === 'ground') { const b = clamp(Math.round(wx), -2, maxW + 2); if (b !== drag.b) sfx('tap'); drag.b = b; drag.moved = drag.moved || Math.abs(drag.b - drag.a) >= 1; } else if (bp.step === 'wall') { const f = wy > SH * 1.5 ? 2 : 1; if (f !== drag.floors) sfx('tap'); drag.floors = f; drag.moved = drag.moved || Math.abs(y - drag.sy) > 12; } else if (bp.step === 'roof') { const r = roofFrom(wx, wy); if (r.x !== drag.x || r.h !== drag.h) sfx('tap'); drag.x = r.x; drag.h = r.h; drag.moved = drag.moved || Math.hypot(y - drag.sy, x - drag.sx) > 12; }
      drag.px = x; drag.py = y;
    },
    up() {
      if (!drag || stamped) { drag = null; return; }
      const d = drag; drag = null;
      if (bp.step === 'ground') {
        if (!d.moved) { say('Drag along the ground line, from one side to the other.', { quiet: true }); return; }
        const r = groundFrom(d.a, d.b); setGround(r.x0, r.w);
      } else if (bp.step === 'wall') { if (!d.moved) { say('Put your finger on the dot and drag up.', { quiet: true }); return; } setWall(d.floors); } else if (bp.step === 'roof') { if (!d.moved) { say('Drag from the dot up to the top of the roof.', { quiet: true }); return; } setRoof(d.x, d.h); }
    },
    draw(ctx, W, H, t, dt) {
      layout(dt);
      // paper
      ctx.fillStyle = ctx.createPattern(paperTile(), 'repeat'); ctx.fillRect(0, 0, W, H);
      const vg = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.3, W / 2, H / 2, Math.max(W, H) * 0.75);
      vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,10,40,0.45)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
      // grid
      const gx0 = -1; const gx1 = maxW + 1; const gy1 = 11;
      for (let x = gx0; x <= gx1; x++) { ctx.strokeStyle = `rgba(255,255,255,${x % 2 === 0 ? 0.22 : 0.09})`; ctx.lineWidth = 1; const a = P(x, -1); const b = P(x, gy1); ctx.beginPath(); ctx.moveTo(Math.round(a[0]) + 0.5, a[1]); ctx.lineTo(Math.round(b[0]) + 0.5, b[1]); ctx.stroke(); }
      for (let y = -1; y <= gy1; y++) { ctx.strokeStyle = `rgba(255,255,255,${y % 3 === 0 ? 0.22 : 0.09})`; const a = P(gx0, y); const b = P(gx1, y); ctx.beginPath(); ctx.moveTo(a[0], Math.round(a[1]) + 0.5); ctx.lineTo(b[0], Math.round(b[1]) + 0.5); ctx.stroke(); }
      // ground and plot edges
      seg(ctx, [gx0 - 0.4, 0], [gx1 + 0.4, 0], 1, 1.6, null, 'rgba(255,255,255,0.7)');
      ctx.strokeStyle = 'rgba(255,255,255,0.3)'; ctx.lineWidth = 1;
      for (let x = gx0 - 0.4; x < gx1 + 0.4; x += 0.5) { const a = P(x, 0); const b = P(x - 0.35, -0.4); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
      seg(ctx, [0, -0.8], [0, gy1], 1, 1.2, [6, 6], 'rgba(255,214,64,0.65)'); seg(ctx, [maxW, -0.8], [maxW, gy1], 1, 1.2, [6, 6], 'rgba(255,214,64,0.65)');
      label(ctx, 'PLOT EDGE', 0, -1.05, { size: 11, col: 'rgba(255,214,64,0.8)' }); label(ctx, 'PLOT EDGE', maxW, -1.05, { size: 11, col: 'rgba(255,214,64,0.8)' });
      label(ctx, 'GROUND', gx1 + 0.3, 0.3, { size: 11, align: 'right', col: 'rgba(255,255,255,0.6)' });
      // title block
      const tb = P(maxW / 2, -1.2); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = "700 12px 'Barlow Condensed', 'Arial Narrow', sans-serif"; ctx.fillStyle = 'rgba(255,255,255,0.7)';
      const room = (maxW - 2.4) * v.s; // the space between the two PLOT EDGE labels
      const block = [`HOUSE FOR ${client.name.toUpperCase()}  ·  ARCHITECT ${me.name.toUpperCase()}  ·  ${place.name.toUpperCase()}  ·  1 SQUARE = 1 METRE`, `HOUSE FOR ${client.name.toUpperCase()}  ·  1 SQUARE = 1 METRE`, '1 SQUARE = 1 METRE'].find((t) => v.s >= 30 && ctx.measureText(t).width < room); // on a small plan there is no room for it
      if (block) ctx.fillText(block, tb[0], tb[1]);

      const has = bp.x0 != null;
      if (has) {
        const x0 = bp.x0; const x1 = bp.x0 + bp.w;
        seg(ctx, [x0, 0], [x1, 0], kOf('ground', t), 3.4);
        if (bp.floors) {
          const T = top();
          seg(ctx, [x0, 0], [x0, T], kOf('wallL', t)); seg(ctx, [x0, T], [x1, T], kOf('top', t)); seg(ctx, [x1, T], [x1, 0], kOf('wallR', t));
          if (kOf('wallR', t) >= 1) { // rooms inside, dotted
            const px = x0 + bp.w / 2;
            seg(ctx, [px, 0], [px, T], 1, 1.3, [3, 6], 'rgba(255,255,255,0.55)');
            if (bp.floors === 2) seg(ctx, [x0, SH], [x1, SH], 1, 1.3, [3, 6], 'rgba(255,255,255,0.55)');
            if (bp.step === 'windows' || bp.step === 'door') {
              const miss = bp.step === 'windows' ? roomsMissing().map((r) => r.id) : [];
              roomList().forEach((r) => {
                const need = miss.includes(r.id);
                label(ctx, r.short.toUpperCase(), x0 + (r.x0 + r.x1) / 2, r.y0 + 2.62, { size: v.s < 26 ? 10 : 12, col: need ? '#ffd640' : 'rgba(255,255,255,0.55)' });
                if (need) { const a = P(x0 + r.x0 + 0.15, r.y0 + 0.15); const b = P(x0 + r.x1 - 0.15, r.y0 + SH - 0.4); ctx.strokeStyle = `rgba(255,214,64,${0.35 + Math.sin(t * 4) * 0.2})`; ctx.lineWidth = 2; ctx.setLineDash([8, 6]); ctx.strokeRect(a[0], b[1], b[0] - a[0], a[1] - b[1]); ctx.setLineDash([]); }
              });
            }
          }
          if (bp.apex) { seg(ctx, [x0, T], [bp.apex.x, T + bp.apex.h], kOf('roofL', t)); seg(ctx, [bp.apex.x, T + bp.apex.h], [x1, T], kOf('roofR', t)); }
        }
        if (bp.door) drawOpening(ctx, opRect('door', null, bp.door.x, 0), true, kOf('door', t));
        bp.windows.forEach((w, i) => drawOpening(ctx, opRect('window', w.size, w.x, w.floor), false, kOf(`w${i}`, t)));
        // measurements
        if (kOf('ground', t) >= 1) dim(ctx, [x0, 0], [x1, 0], `${bp.w} m`, 22);
        if (bp.floors && kOf('wallL', t) >= 1) dim(ctx, [x0, 0], [x0, top()], bp.floors === 2 ? '2 floors' : '1 floor', -26);
      }

      // the stroke being drawn, and hints
      if (!stamped) {
        if (bp.step === 'ground') {
          if (drag && drag.moved) { const r = groundFrom(drag.a, drag.b); seg(ctx, [r.x0, 0], [r.x0 + r.w, 0], 1, 4, null, '#ffd640'); dot(ctx, r.x0, 0, t, 6); dot(ctx, r.x0 + r.w, 0, t, 6); label(ctx, `${r.w} metres wide`, r.x0 + r.w / 2, 1.2, { box: '#ffc21a', col: '#2a2100', size: 18 }); } else if (!drag) { const w = Math.min(8, maxW); const a = (maxW - w) / 2; seg(ctx, [a, 0], [a + w, 0], 1, 2, [6, 8], 'rgba(255,214,64,0.8)'); dot(ctx, a, 0, t); if (t - idleT > 1.2) hand(ctx, [a, 0], [a + w, 0], t - idleT); }
        } else if (bp.step === 'wall') {
          const f = drag ? drag.floors : null;
          [1, 2].forEach((n) => { seg(ctx, [bp.x0 - 0.5, n * SH], [bp.x0 + 0.5, n * SH], 1, 2, null, f === n ? '#ffd640' : 'rgba(255,214,64,0.6)'); label(ctx, n === 1 ? '1 FLOOR' : '2 FLOORS', bp.x0 + 0.7, n * SH, { align: 'left', size: 14, col: f === n ? '#ffd640' : 'rgba(255,214,64,0.75)' }); });
          if (drag) { seg(ctx, [bp.x0, 0], [bp.x0, f * SH], 1, 4, null, '#ffd640'); seg(ctx, [bp.x0, f * SH], [bp.x0 + bp.w, f * SH], 1, 2, [6, 8], 'rgba(255,214,64,0.7)'); seg(ctx, [bp.x0 + bp.w, f * SH], [bp.x0 + bp.w, 0], 1, 2, [6, 8], 'rgba(255,214,64,0.7)'); } else if (t - idleT > 1.2) hand(ctx, [bp.x0, 0], [bp.x0, SH], t - idleT);
          dot(ctx, bp.x0, 0, t);
        } else if (bp.step === 'roof') {
          const T = top();
          for (let x = bp.x0 + 1; x <= bp.x0 + bp.w - 1; x++) for (let h = 1; h <= 4; h++) { const q = P(x, T + h); ctx.fillStyle = 'rgba(255,214,64,0.45)'; ctx.beginPath(); ctx.arc(q[0], q[1], 3, 0, 7); ctx.fill(); }
          if (drag) { seg(ctx, [bp.x0, T], [drag.x, T + drag.h], 1, 4, null, '#ffd640'); seg(ctx, [drag.x, T + drag.h], [bp.x0 + bp.w, T], 1, 2, [6, 8], 'rgba(255,214,64,0.7)'); dot(ctx, drag.x, T + drag.h, t, 7); label(ctx, `Roof ${drag.h} m high`, drag.x, T + drag.h + 1.0, { box: '#ffc21a', col: '#2a2100', size: 17 }); } else if (t - idleT > 1.2) hand(ctx, [bp.x0, T], [bp.x0 + bp.w / 2, T + 2], t - idleT);
          dot(ctx, bp.x0, T, t);
        }
        if (hover && hover.x != null) drawOpening(ctx, opRect(hover.kind, hover.size, hover.x, hover.floor), hover.kind === 'door', 1, hover.ok ? '#ffd640' : '#ff7a66', 3);
      }
      void esc;
    },
    /** For automated play-testing: where to drag on the screen. */
    probe() {
      const pt = (x, y) => (v ? v.toScreen(x, y).map(Math.round) : [0, 0]);
      const out = { step: bp.step, stamped, ground: [pt(0, 0), pt(maxW, 0)] };
      if (bp.x0 != null) { out.wall = [pt(bp.x0, 0), pt(bp.x0, 2 * SH)]; out.wall1 = [pt(bp.x0, 0), pt(bp.x0, SH)]; }
      if (bp.floors) { out.roof = [pt(bp.x0, top()), pt(bp.x0 + bp.w / 2, top() + 3)]; out.rooms = roomList().map((r) => ({ id: r.id, floor: r.floor, at: pt(bp.x0 + (r.x0 + r.x1) / 2, r.y0 + 1.5), missing: roomsMissing().some((m) => m.id === r.id) })); out.door = pt(bp.x0 + 1.5, 1); }
      return out;
    },
  };
});
