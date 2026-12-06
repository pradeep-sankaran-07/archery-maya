// The building site. Outside jobs (dig, foundation, walls, roof, windows)
// and inside jobs (pipes and wires, insulation, paint, floors). Three ways to
// work: drag a piece to a glowing spot, rub a spot, or pull a line.
import { app, inView } from '../app.js';
import { state, game, save, earn, addStars, award, checkWishes, takeNewStickers } from '../state.js';
import { outsideJobs, insideJobs, charById, QUIZ, HELPER_NEEDS, PAY_JOB, PAY_BIG, STICKERS, CHEERS, FLOORINGS } from '../data.js';
import { showTop, say, el, IC, esc, setTray, draggable, icon, modal, jobDone, showNewStickers, floatText, faceImg, toast } from '../ui.js';
import { sfx } from '../audio.js';
import { advance } from '../flow.js';
import { siteView, drawLand, drawTrees, drawDirt, layerCache } from '../site.js';
import {
  drawExterior, drawInterior, geo, rooms, roomAt, serviceRoutes, GROUND, DV, SH, DOOR, PAINTS, PCOLS, PROWS, FLOOR_D, paintColor,
} from '../art/house.js';
import { drawPerson } from '../art/people.js';
import { drawProp, drawRain, drawSunArc } from '../art/scenery.js';
import { furnitureURL } from '../art/items.js';
import { clamp } from '../art/util.js';

const BIG = { found: 'Foundation finished', floor: 'A whole floor of walls', tight: 'Weather-tight', inside: 'Inside finished' };
const WHY = {
  support: 'Not in the air! Fill the spot underneath first.',
  last: 'The top triangle comes last. Finish the walls below first.',
  needs: 'Put up the two sloping beams first.',
  high: 'That is high up. Tap the ladder first!',
  size: 'That one does not fit this opening. Try the other size.',
  ins: 'Insulation first, then the wall board on top.',
  kind: 'That piece goes somewhere else.',
};

app.register('build', () => {
  const g = game(); const S = state(); const h = g.house; const p = g.prog; const G = geo(h);
  const inside = g.phase === 'inside';
  const jobs = inside ? insideJobs(h) : outsideJobs(h);
  showTop(inside ? 'inside' : 'build');
  Object.keys(p.paint).forEach((k) => { if (!p.paint[k].done) delete p.paint[k]; });

  let view = 'out'; // 'out' or 'in'
  let v = null; let ver = 0; let job = null; let active = false; let busy = false; // busy: between jobs
  let hoverId = null; let lastAct = 0; let playerPlaced = 0; let mistakes = 0; let asked = false; let helped = false; let askDone = false;
  let rain = 0; let cure = -1; let truck = (!inside && g.job === 0 && !Object.keys(p.trench).length) ? { t0: app.t } : null;
  let knock = 0; let partial = {}; let water = 0; let rope = null; let rubUnit = null; let myPaint = null;
  const parts = []; const reserved = new Map(); const rubK = {};
  const extLayer = layerCache(); const intLayer = layerCache();

  const title = el('<div class="jobtitle"></div>'); app.stage.appendChild(title);
  const side = el('<div class="side-btns"></div>'); app.stage.appendChild(side);
  const bubbles = el('<div></div>'); app.stage.appendChild(bubbles);

  // ── the crew ──
  const groundY = -(GROUND + 0.62);
  const mk = (id, x, me = false) => ({ id, c: charById(id), x, y: groundY, tx: x, ty: groundY, dir: me ? 1 : -1, pose: 'idle', state: 'idle', unit: null, until: 0, nextAt: 0, me, bubble: null });
  const me = mk(S.me, -1.8, true);
  const helpers = g.helpers.map((id, i) => mk(id, G.w + 1.4 + i * 1.5));
  const crew = [me, ...helpers];
  function homeAll() {
    const rs = rooms(h);
    crew.forEach((w, i) => {
      if (view === 'in') { const r = rs[i % rs.length]; w.x = w.tx = r.x0 + 0.8 + i * 0.5; w.y = w.ty = r.y0 + 0.1; } else { w.x = w.tx = w.me ? -1.8 : G.w + 1.4 + (i - 1) * 1.5; w.y = w.ty = groundY; }
      w.state = 'idle'; w.pose = 'idle'; w.unit = null;
    });
    reserved.clear();
  }
  function standAt(u) { // where a worker stands to work on a unit
    if (view === 'in') { const r = rooms(h).find((x) => x.id === u.room) || rooms(h)[0]; const tx = u.to ? clamp(u.to[0], r.x0 + 0.5, r.x1 - 0.5) : (r.x0 + r.x1) / 2; return [tx, r.y0 + 0.1]; }
    const cx = u.c[0]; const cy = u.c[1];
    const lvl = p.scaffold && cy >= SH - 0.2 ? Math.min(Math.floor(cy / SH) * SH, G.top) : null;
    return [clamp(cx, -0.6, G.w + 0.6), lvl == null ? groundY : lvl];
  }
  function bubble(w, html, cls = '', ms = 2200) {
    if (w.bubble) w.bubble.remove();
    w.bubble = el(`<div class="bubble ${cls}">${html}</div>`); bubbles.appendChild(w.bubble);
    if (ms) { const b = w.bubble; setTimeout(() => { if (w.bubble === b) { b.remove(); w.bubble = null; } }, ms); }
    return w.bubble;
  }

  // ── which spots are open ──
  const setOf = (u) => {
    if (!job) return {};
    if (job.id === 'open') return u.kind === 'door' ? null : p.wins;
    if (job.id === 'services') return u.kind === 'pipe' ? p.pipes : p.wires;
    if (job.id === 'insul') return u.kind === 'ins' ? p.ins : p.brd;
    if (job.id === 'floors') return p.flr;
    if (job.id === 'paint') return null;
    return p[job.set];
  };
  const keyOf = (u) => (u.room && job.id !== 'services' ? u.room : u.id);
  const isDone = (u) => {
    if (job.id === 'open' && u.kind === 'door') return !!p.door;
    if (job.id === 'paint') return !!(p.paint[u.room] && p.paint[u.room].done);
    if (job.id === 'services') return !!(setOf(u)[u.id] || pulling[u.id]);
    return !!setOf(u)[keyOf(u)];
  };
  const byId = (id) => job.units.find((u) => u.id === id);
  function blocked(u) { // why a spot cannot be used yet (or null)
    if (u.high && !p.scaffold) return 'high';
    if (job.support && u.below && byId(u.below) && !isDone(byId(u.below))) return 'support';
    if (u.needsAll && job.units.some((x) => x !== u && !isDone(x))) return 'last';
    if (u.needs && u.needs.some((id) => !p.beams[id])) return 'needs';
    if (u.kind === 'brd' && !p.ins[u.room]) return 'ins';
    return null;
  }
  const left = () => job.units.filter((u) => !isDone(u));
  const open = () => left().filter((u) => !blocked(u));

  // ── doing a piece of work ──
  function puff(x, y, col = '200,190,170') { for (let i = 0; i < 9; i++) parts.push({ x, y, vx: (Math.random() - 0.5) * 3, vy: Math.random() * 2 + 0.5, r: 0.12 + Math.random() * 0.22, life: 0.7, col }); }
  function place(u, w) {
    if (isDone(u)) return;
    if (job.id === 'open' && u.kind === 'door') p.door = true;
    else if (job.id === 'services') { pulling[u.id] = 1; partial[u.id] = 0.02; routeAnim.push({ u, t0: app.t }); } // the line grows first, then counts as done
    else setOf(u)[keyOf(u)] = 1;
    (job.uses || []).forEach(([need, amt]) => { if (g.inv[need] != null) g.inv[need] = Math.max(0, g.inv[need] - amt); });
    if (job.id === 'open') { const k = u.kind === 'door' ? 'door' : 'windows'; g.inv[k] = Math.max(0, (g.inv[k] || 0) - 1); }
    if (job.id === 'insul') { const k = u.kind === 'ins' ? 'insulation' : 'boards'; g.inv[k] = Math.max(0, (g.inv[k] || 0) - 1); }
    if (job.id === 'floors') g.inv.flooring = Math.max(0, (g.inv.flooring || 0) - 1);
    reserved.forEach((who, id) => { if (id === u.id) { reserved.delete(id); if (who !== w) { who.state = 'idle'; who.unit = null; who.nextAt = app.t + 0.3; } } });
    ver++; save();
    if (w === me || !w) { sfx(job.sfx || 'drop'); playerPlaced++; lastAct = app.t; } else if (Math.random() < 0.6) sfx(job.sfx || 'drop');
    const c = u.c || (() => { const r = rooms(h).find((x) => x.id === u.room); return [(r.x0 + r.x1) / 2, r.y0 + 1.4]; })();
    puff(c[0], c[1], job.id === 'found' ? '170,172,170' : '215,200,170');
    if (w === me || !w) { const [sx, sy] = standAt(u); me.tx = sx; me.ty = sy; me.state = 'show'; me.until = app.t + 1.1; }
    refreshTray(); updateTitle();
    if (!left().length) finishJob();
  }
  const routeAnim = []; const pulling = {};

  function tryPlace(u, tokenKind = null) {
    lastAct = app.t;
    if (!u || isDone(u)) return false;
    let why = blocked(u);
    if (!why && job.id === 'open' && tokenKind && tokenKind !== (u.kind === 'door' ? 'door' : `win_${u.size}`)) why = (tokenKind === 'door' || u.kind === 'door') ? 'kind' : 'size';
    if (!why && job.id === 'insul' && tokenKind && tokenKind !== u.kind) why = u.kind === 'brd' ? 'kind' : 'ins';
    if (why) {
      sfx('nope'); mistakes++;
      if (why === 'high') ladderBtn(true);
      say(WHY[why]);
      return false;
    }
    place(u, me);
    return true;
  }

  // ── hit testing ──
  const inPoly = (pts, x, y) => { let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const a = pts[i]; const b = pts[j]; if ((a[1] > y) !== (b[1] > y) && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
  function unitAt(px, py, filter = () => true, reach = 1.6) {
    if (!v || !job) return null;
    const [wx, wy] = v.toWorld(px, py);
    const cand = left().filter(filter);
    if (view === 'in') {
      const r = roomAt(h, wx, wy); if (!r) return null;
      const inRoom = cand.filter((u) => u.room === r.id);
      return inRoom.find((u) => !blocked(u)) || inRoom[0] || null;
    }
    const hit = cand.filter((u) => inPoly(u.pts, wx, wy));
    const pick = (arr) => arr.find((u) => !blocked(u)) || arr[0];
    if (hit.length) return pick(hit);
    let best = null; let bd = reach;
    cand.forEach((u) => { const d = Math.hypot(u.c[0] - wx, u.c[1] - wy) - (blocked(u) ? -0.4 : 0); if (d < bd) { bd = d; best = u; } });
    return best;
  }

  // ── tray ──
  function tokenNode(kind, icn, opts, name, count, filter) {
    const n = el(`<div class="token ${count > 0 ? 'hot' : 'empty'}" data-kind="${kind || ''}">${icon(icn, 56, opts || {})}<span>${esc(name)}</span><b class="count">${count}</b></div>`);
    draggable(n, {
      ghost: () => el(`<div>${icon(icn, 72, opts || {})}</div>`),
      onMove: (x, y) => { const u = unitAt(x, y, filter); hoverId = u ? u.id : null; },
      onDrop: (x, y, cancelled) => { hoverId = null; if (cancelled) return; const u = unitAt(x, y, filter) || unitAt(x, y); if (!u) { sfx('nope'); say(job.short, { quiet: true }); lastAct = app.t; return; } tryPlace(u, kind); },
      onTap: () => { say(job.short); },
    });
    return n;
  }
  let trayKey = '';
  function refreshTray() {
    if (!job || !active) { trayKey = ''; setTray(null); return; }
    const L = left(); let specs;
    if (job.verb === 'rub') specs = [[null, job.token, null, job.tokenName, L.length, () => true]];
    else if (job.id === 'open') {
      specs = [];
      if (job.units.some((u) => u.kind === 'door')) specs.push(['door', 'door', { style: h.doorStyle, color: h.doorColor }, 'Door', L.filter((u) => u.kind === 'door').length, (u) => u.kind === 'door']);
      if (job.units.some((u) => u.size === 's')) specs.push(['win_s', 'window', { style: h.winStyle, size: 's' }, 'Window', L.filter((u) => u.size === 's').length, (u) => u.kind === 'window']);
      if (job.units.some((u) => u.size === 'l')) specs.push(['win_l', 'window', { style: h.winStyle, size: 'l' }, 'Big window', L.filter((u) => u.size === 'l').length, (u) => u.kind === 'window']);
    } else if (job.id === 'insul') specs = [['ins', 'insulation', null, 'Insulation', L.filter((u) => u.kind === 'ins').length, (u) => u.kind === 'ins'], ['brd', 'boards', null, 'Wall board', L.filter((u) => u.kind === 'brd').length, (u) => u.kind === 'brd']];
    else if (job.id === 'floors') { const f = FLOORINGS.find((x) => x.id === h.floorKind) || FLOORINGS[0]; specs = [['flr', f.icon, null, f.name, L.length, () => true]]; } else if (job.verb === 'drag') specs = [[null, job.token, job.tokenOpt, job.tokenName, L.length, () => true]];
    else { trayKey = ''; setTray(null); return; }
    const key = `${job.id}:${specs.map((x) => x[0]).join(',')}`;
    if (key === trayKey) { // only the numbers change, so a piece being dragged stays in the hand
      [...app.tray.querySelectorAll('.token')].forEach((n, i) => { const c = specs[i][4]; n.querySelector('.count').textContent = c; n.classList.toggle('hot', c > 0); n.classList.toggle('empty', c <= 0); });
      return;
    }
    trayKey = key; setTray(specs.map((x) => tokenNode(...x)));
  }
  function updateTitle() {
    if (!job) { title.style.display = 'none'; return; }
    title.style.display = '';
    const tot = job.units.length; const done = tot - left().length;
    title.innerHTML = `<small>Job ${g.job + 1} of ${jobs.length}</small>${esc(job.title)}<span class="bar"><i style="width:${(done / tot) * 100}%"></i></span>`;
  }

  // ── ladder and the door ──
  let ladderEl = null;
  function ladderBtn(hot) {
    if (p.scaffold || view === 'in') { if (ladderEl) { ladderEl.remove(); ladderEl = null; } return; }
    if (!ladderEl) {
      ladderEl = el(`<button class="roundbtn">${IC.ladder}<span>Ladder</span></button>`); side.appendChild(ladderEl);
      ladderEl.onclick = () => {
        p.scaffold = true; ver++; save(); sfx('hammer'); setTimeout(() => sfx('good'), 500);
        ladderEl.remove(); ladderEl = null; scaffoldT = app.t;
        me.tx = -0.9; me.ty = Math.min(SH, G.top); me.state = 'show'; me.until = app.t + 2;
        say('Up we go! The scaffolding lets everyone work up high, safely.'); lastAct = app.t;
      };
    }
    ladderEl.classList.toggle('hot', !!hot);
  }
  let scaffoldT = -10;
  let viewBtn = null;
  function setView(nv) {
    if (view === nv) return;
    view = nv; sfx('whoosh'); homeAll(); ver++;
    if (viewBtn) viewBtn.innerHTML = view === 'in' ? `${IC.home}<span>Outside</span>` : `${IC.door}<span>Inside</span>`;
    ladderBtn(false);
  }
  function addViewBtn() {
    if (viewBtn) return;
    viewBtn = el(`<button class="roundbtn">${IC.home}<span>Outside</span></button>`); side.appendChild(viewBtn);
    viewBtn.onclick = () => { if (myPaint) return; setView(view === 'in' ? 'out' : 'in'); };
  }

  // ── jobs ──
  function quiz(id) {
    return new Promise((res) => {
      const q = QUIZ[id]; if (!q || g.askedQuiz[id]) { res(); return; }
      g.askedQuiz[id] = 1; save();
      const m = modal(`<h2>What comes next?</h2><p>${esc(q.q)}</p><div class="quiz">${q.options.map((o, i) => `<button data-i="${i}">${o.furniture ? `<img src="${furnitureURL(o.icon, '#6e8fb0', 72)}" width="72" height="72" alt="">` : icon(o.icon === 'bricks' && h.wall === 'timber' ? 'frame' : o.icon, 72)}${esc(o.label)}</button>`).join('')}</div>`, { small: true });
      say(q.q);
      m.root.querySelectorAll('.quiz button').forEach((b) => {
        b.onclick = () => {
          const o = q.options[+b.dataset.i];
          if (o.right) { b.classList.add('right'); m.root.querySelectorAll('.quiz button').forEach((x) => { if (x !== b) x.disabled = true; }); sfx('good'); say(q.yes); addStars(1); floatText(app.W / 2, app.H * 0.3, '+1 star', 'star'); setTimeout(() => { m.close(); res(); }, 1500); } else { b.classList.add('wrong'); b.disabled = true; sfx('nope'); say(o.oops); }
        };
      });
    });
  }

  async function startJob() {
    busy = true; active = false; setTray(null);
    if (g.job >= jobs.length) { endPhase(); return; }
    job = jobs[g.job];
    if (inside && view === 'out') { await goInside(); }
    if (job.quiz) await quiz(job.quiz);
    playerPlaced = 0; mistakes = 0; asked = false; helped = false; askDone = false; reserved.clear(); hoverId = null;
    job.units.forEach((u) => { rubK[u.id] = 0; });
    if (!left().length) { finishJob(true); return; }
    active = true; busy = false; lastAct = app.t;
    helpers.forEach((w, i) => { w.state = 'idle'; w.nextAt = app.t + 2.2 + i * 1.3; });
    updateTitle(); refreshTray();
    say(S.heard[`job_${job.id}`] ? job.short : job.say); S.heard[`job_${job.id}`] = 1;
    if (open().length === 0 && left().some((u) => blocked(u) === 'high')) ladderBtn(true);
  }

  function goInside() {
    return new Promise((res) => {
      title.style.display = 'none';
      if (g.vanDue) { g.vanDue = false; save(); sfx('truck'); toast('The van brought the inside kit'); }
      say('Time to work inside. Tap the front door two times to go in.');
      const btn = el(`<button class="roundbtn">${IC.door}<span>Go inside</span></button>`);
      const t = setTimeout(() => { side.appendChild(btn); btn.classList.add('hot'); }, 6000);
      const enter = () => { clearTimeout(t); btn.remove(); doorTap = null; sfx('click'); setView('in'); addViewBtn(); res(); };
      btn.onclick = enter;
      doorTap = () => {
        const now = performance.now();
        if (now - knock < 1600) enter(); else { knock = now; sfx('knock'); say('Knock, knock! Tap again.', { quiet: true }); }
      };
    });
  }
  let doorTap = null;

  async function finishJob(skip = false) {
    if (busy && !skip) return;
    busy = true; active = false; setTray(null); hoverId = null; ladderBtn(false);
    crew.forEach((w) => { if (w.bubble) { w.bubble.remove(); w.bubble = null; } w.state = 'cheer'; w.until = app.t + 2.4; });
    const j = job;
    if (!skip) {
      await wait(500);
      if (j.id === 'found') { say('Concrete needs time to go hard. We wait a whole day and night.'); cure = app.t; sfx('whoosh'); await wait(3600); p.cured = true; ver++; cure = -1; }
      if (j.id === 'open') { say('Here comes the rain... and not a drop gets in. The house is weather-tight!'); rain = app.t; sfx('rain'); await wait(3400); rain = 0; }
      if (j.id === 'services') { water = app.t; sfx('water'); say('Water runs from the taps! The lamps come on when the walls are finished.'); await wait(2200); water = 0; }
      if (j.id === 'floors') { p.lights = true; ver++; sfx('lights'); say('Switch on... and the lights work! The inside is finished.'); await wait(1800); }
      const stars = 1 + (mistakes <= 1 ? 1 : 0) + (!asked || helped ? 1 : 0);
      const pay = PAY_JOB + (j.big ? PAY_BIG : 0);
      g.jobStars[`${inside ? 'i' : 'o'}_${j.id}`] = stars; addStars(stars); earn(pay); sfx('coin');
      const sticker = { found: 'found', walls0: 'brick', frame0: 'timber', cover: 'roof', open: 'tight', insul: 'warm' }[j.id];
      if (sticker) award(sticker);
      if (j.id === 'services') { award('plumber'); }
      if (j.id === 'floors') award('spark');
      if (S.helped >= 3) award('boss');
      g.job++; save(); checkWishes();
      if (j.id !== 'found' && j.id !== 'open' && j.id !== 'services' && j.id !== 'floors') say(`${j.done} ${CHEERS[Math.floor(Math.random() * CHEERS.length)]}`);
      const last = g.job >= jobs.length;
      await jobDone({
        title: j.done, stars, pay,
        extra: `<p class="payline">${esc(charById(g.client).name)} pays ${PAY_JOB} kr for the job${j.big ? ` and ${PAY_BIG} kr more: ${esc(BIG[j.big])}` : ''}.</p>`,
        button: last ? (inside ? 'Furniture time' : 'Next') : 'Next job',
      });
      await showNewStickers(takeNewStickers(), STICKERS);
    } else g.job++;
    homeAll();
    startJob();
  }
  function endPhase() {
    job = null; updateTitle();
    advance(inside ? 'furnish' : 'kit');
  }
  const timers = [];
  const wait = (ms) => new Promise((r) => { timers.push(setTimeout(r, ms)); });

  // ── painting ──
  function paintDialog(u) {
    const r = rooms(h).find((x) => x.id === u.room);
    const busyIds = new Set(crew.filter((w) => w.state === 'gopaint' || w.state === 'paintwork' || (w.me && myPaint)).map((w) => w.id));
    let who = crew.find((w) => !busyIds.has(w.id)); let col = PAINTS[(rooms(h).indexOf(r) * 3 + 7) % PAINTS.length].id;
    if (!who) { sfx('nope'); say('Everyone is busy painting. Wait for a room to be finished.'); return; }
    const m = modal('', { sheet: true });
    const draw = () => {
      m.root.querySelector('.modal').innerHTML = `<h2>Paint the ${esc(r.name)}</h2><div class="paintpick">
        <div class="opt-label">Who paints it?</div><div class="painters">${crew.map((w) => `<button class="facecard ${who === w ? 'sel' : ''} ${busyIds.has(w.id) ? 'busy' : ''}" data-id="${w.id}" ${busyIds.has(w.id) ? 'disabled' : ''}>${faceImg(w.id, 60, { hat: true })}<b>${w.me ? 'Me' : esc(w.c.name)}</b></button>`).join('')}</div>
        <div class="opt-label">Which colour?</div><div class="swatches">${PAINTS.map((c) => `<button class="swatch ${col === c.id ? 'sel' : ''}" data-c="${c.id}" style="background:${c.c}" aria-label="${c.name}"></button>`).join('')}</div>
        <div class="row gap"><button class="btn" id="pd-no">Not yet</button><button class="btn primary" id="pd-go">Start painting ${IC.next}</button></div></div>`;
      m.root.querySelectorAll('.facecard').forEach((b) => { b.onclick = () => { who = crew.find((w) => w.id === b.dataset.id); sfx('tap'); draw(); }; });
      m.root.querySelectorAll('.swatch').forEach((b) => { b.onclick = () => { col = b.dataset.c; sfx('tap'); draw(); }; });
      m.root.querySelector('#pd-no').onclick = m.close;
      m.root.querySelector('#pd-go').onclick = () => {
        m.close(); lastAct = app.t; sfx('good');
        p.paint[r.id] = { color: col, cells: new Array(PCOLS * PROWS).fill(0) }; ver++;
        g.inv.paint = Math.max(0, (g.inv.paint || 0) - 1);
        const [sx, sy] = standAt(u);
        if (who.me) { myPaint = { u, r }; me.tx = sx; me.ty = sy; me.state = 'paint'; say('Your turn! Rub the wall with your finger to roll on the paint.'); award('painter'); } else { who.unit = u; who.tx = sx; who.ty = sy; who.state = 'gopaint'; who.paintI = 0; say(`${PAINTS.find((c) => c.id === col).name} for the ${r.name}. On it, boss!`, { who: who.id }); }
        refreshTray();
      };
    };
    draw();
    say(`Who paints the ${r.name}, and which colour?`);
  }
  function paintCell(r, wx, wy) {
    const pt = p.paint[r.id]; if (!pt || pt.done) return;
    const cw = (r.x1 - r.x0) / PCOLS; const ch = (r.y1 - r.y0 - FLOOR_D) / PROWS;
    const cx = Math.floor((wx - r.x0) / cw); const cy = Math.floor((r.y1 - wy) / ch);
    let hit = false;
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
      const x = cx + dx; const y = cy + dy;
      if (x >= 0 && x < PCOLS && y >= 0 && y < PROWS && !pt.cells[y * PCOLS + x]) { pt.cells[y * PCOLS + x] = 1; hit = true; }
    }
    if (hit) { ver++; if (Math.random() < 0.3) sfx('paint'); }
    if (pt.cells.filter(Boolean).length >= PCOLS * PROWS - 3) paintDone(r);
  }
  function paintDone(r) {
    const pt = p.paint[r.id]; if (!pt || pt.done) return;
    p.paint[r.id] = { color: pt.color, done: true }; ver++; save(); sfx('good'); checkWishes();
    puff((r.x0 + r.x1) / 2, r.y0 + 1.5, '255,255,255');
    updateTitle();
    if (!left().length) finishJob(); else say(`The ${r.name} is done. ${left().length === 1 ? 'One room to go!' : 'Tap the next room.'}`);
  }

  // ── helpers think ──
  function helperTick(w, t, dt) {
    if (!active || !job) return;
    if (w.state === 'idle' && t > w.nextAt) {
      if (job.id === 'paint') return;
      const quota = Math.max(0, Math.min(3, job.units.length) - playerPlaced);
      const L = left(); const free = L.length - reserved.size;
      if (free <= quota) { if (!w.told && L.length && L.length <= quota && t - lastAct > 5) { w.told = true; bubble(w, 'Your turn, boss!', '', 2600); } return; }
      const cand = open().filter((u) => !reserved.has(u.id) && u.id !== (rubUnit && rubUnit.id));
      if (!cand.length) return;
      if (!asked && g.job + (inside ? 3 : 0) >= 1 && L.length >= 4 && Math.random() < 0.012 && helpers.indexOf(w) === (g.job % 2)) { ask(w); return; }
      const u = cand.sort((a, b) => Math.abs((a.c ? a.c[0] : 0) - w.x) - Math.abs((b.c ? b.c[0] : 0) - w.x))[0];
      reserved.set(u.id, w); w.unit = u; [w.tx, w.ty] = standAt(u); w.state = 'go';
    } else if (w.state === 'work') {
      if (job.verb === 'rub' && w.unit) { rubK[w.unit.id] = Math.max(rubK[w.unit.id] || 0, 1 - (w.until - t) / 1.8); ver++; }
      if (t >= w.until) { const u = w.unit; w.unit = null; w.state = 'idle'; w.nextAt = t + 0.5 + Math.random() * 0.6; if (u && !isDone(u) && !blocked(u)) place(u, w); else if (u) reserved.delete(u.id); }
    } else if (w.state === 'paintwork') {
      const r = rooms(h).find((x) => x.id === w.unit.room); const pt = p.paint[r.id];
      w.paintI += dt * 5.5;
      const n = Math.min(PCOLS * PROWS, Math.floor(w.paintI));
      for (let i = 0; i < n; i++) { const row = Math.floor(i / PCOLS); const colI = row % 2 ? PCOLS - 1 - (i % PCOLS) : i % PCOLS; if (pt.cells && !pt.cells[row * PCOLS + colI]) { pt.cells[row * PCOLS + colI] = 1; ver++; } }
      const cw = (r.x1 - r.x0) / PCOLS; const cur = Math.min(PCOLS * PROWS - 1, n); const crow = Math.floor(cur / PCOLS); const ccol = crow % 2 ? PCOLS - 1 - (cur % PCOLS) : cur % PCOLS;
      w.tx = clamp(r.x0 + (ccol + 0.5) * cw - 0.5, r.x0 + 0.3, r.x1 - 0.6); w.x += (w.tx - w.x) * Math.min(1, dt * 5); w.dir = 1;
      if (n >= PCOLS * PROWS) { w.state = 'idle'; w.unit = null; paintDone(r); }
    }
  }
  function ask(w) {
    asked = true; w.state = 'ask'; w.until = app.t + 16; sfx('ask');
    const need = HELPER_NEEDS[(g.job + helpers.indexOf(w)) % HELPER_NEEDS.length];
    const b = bubble(w, `${icon(need.icon, 28)}${esc(need.ask)}`, 'need', 0);
    say(`${need.ask} Tap me!`, { who: w.id });
    b.onclick = () => {
      if (w.state !== 'ask') return;
      helped = true; askDone = true; S.helped = (S.helped || 0) + 1; save(); sfx('good'); lastAct = app.t;
      w.state = 'idle'; w.nextAt = app.t + 0.4; bubble(w, 'Thanks, boss!', '', 1600);
      floatText(app.W / 2, app.H * 0.3, 'Good supervising!', 'star');
      say('Good supervising! A good boss looks after the team.');
    };
  }

  function workerTick(w, t, dt) {
    const dx = w.tx - w.x; const dy = w.ty - w.y; const far = Math.abs(dx) > 0.06 || Math.abs(dy) > 0.06;
    if (far && w.state !== 'paintwork') {
      const sp = 5.5 * dt;
      if (Math.abs(dy) > 0.06 && Math.abs(dx) < 0.3) { w.y += clamp(dy, -sp, sp); w.pose = view === 'in' ? 'walk' : 'climb'; } else { w.x += clamp(dx, -sp, sp); if (Math.abs(dy) > 0.06 && view === 'in') w.y += clamp(dy, -sp, sp); w.pose = w.unit && job && job.carry && !w.me ? 'carry' : 'walk'; w.dir = dx >= 0 ? 1 : -1; }
      return;
    }
    if (w.state === 'go') { w.state = 'work'; w.until = t + (job && job.verb === 'rub' ? 1.8 : 1.3); w.dir = 1; }
    if (w.state === 'gopaint') { w.state = 'paintwork'; }
    if (w.state === 'ask' && t > w.until) { w.state = 'idle'; w.nextAt = t + 0.5; if (w.bubble) { w.bubble.remove(); w.bubble = null; } bubble(w, 'Never mind, found it!', '', 1800); }
    if ((w.state === 'show' || w.state === 'cheer') && t > w.until) w.state = 'idle';
    w.pose = { idle: 'idle', work: (job && job.pose) || 'work', show: (job && job.pose) || 'work', cheer: 'cheer', ask: 'ask', paint: 'paint', paintwork: 'paint', go: 'walk', gopaint: 'walk' }[w.state] || 'idle';
  }

  // ── start ──
  if (inside && g.job > 0) { view = 'in'; addViewBtn(); }
  homeAll();
  if (truck) { sfx('truck'); say('Here comes the lorry with your materials!'); timers.push(setTimeout(() => { truck.parked = true; startJob(); }, 2600)); } else startJob();

  // ── drawing ──
  function layout() {
    const safe = app.safe();
    const box = { x: safe.x, y: safe.y + 34, w: safe.w, h: safe.h - 34 };
    v = view === 'in' ? siteView(box, h, { l: 0.8, r: 0.8, t: 0.6, b: 0.9, max: 110, rooms: true }) : siteView(box, h, { l: 3.0, r: 4.4, t: 0.8, b: 1.6 });
  }
  function slotPath(ctx, u) {
    if (u.pts) { ctx.beginPath(); u.pts.forEach((q, i) => (i ? ctx.lineTo(q[0], -q[1]) : ctx.moveTo(q[0], -q[1]))); ctx.closePath(); return; }
    const r = rooms(h).find((x) => x.id === u.room); ctx.beginPath(); ctx.rect(r.x0 + 0.1, -r.y1 + 0.1, r.x1 - r.x0 - 0.2, r.y1 - r.y0 - 0.2);
  }
  function drawScaffold(ctx, t) {
    const k = clamp((t - scaffoldT) / 0.8, 0, 1); if (!p.scaffold) return;
    ctx.save(); ctx.globalAlpha = k;
    const x0 = -0.75; const x1 = G.w + 0.75; const topY = G.top;
    ctx.strokeStyle = '#8f979e'; ctx.lineWidth = 0.07;
    for (let x = x0; x <= x1 + 0.01; x += (x1 - x0) / Math.max(2, Math.round((x1 - x0) / 2.2))) { ctx.beginPath(); ctx.moveTo(x, GROUND + 0.5); ctx.lineTo(x, -(topY + 1.1)); ctx.stroke(); }
    for (let y = SH; y <= topY + 0.01; y += SH) {
      ctx.fillStyle = '#b89a6a'; ctx.fillRect(x0 - 0.1, -y, x1 - x0 + 0.2, 0.1);
      ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(x0 - 0.1, -y + 0.1, x1 - x0 + 0.2, 0.04);
      ctx.strokeStyle = '#8f979e'; ctx.lineWidth = 0.05; ctx.beginPath(); ctx.moveTo(x0, -(y + 1.0)); ctx.lineTo(x1, -(y + 1.0)); ctx.stroke();
    }
    ctx.save(); ctx.translate(-1.15, GROUND + 0.5); drawProp(ctx, 'ladder', { h: topY + GROUND + 0.9 }); ctx.restore();
    ctx.restore();
  }

  return {
    down(x, y) {
      if (!v) return;
      const [wx, wy] = v.toWorld(x, y);
      if (doorTap && view === 'out') { if (wx > h.door.x - 0.8 && wx < h.door.x + DOOR.w + 0.8 && wy > -0.6 && wy < DOOR.h + 0.6) doorTap(); else say('Tap the front door two times to go in.', { quiet: true }); return; }
      if (!active || !job) return;
      lastAct = app.t;
      if (job.id === 'paint') {
        const r = roomAt(h, wx, wy);
        if (myPaint) rope = { paint: true }; // a stroke may start anywhere and run into the room
        if (myPaint && (!r || r.id === myPaint.r.id)) { if (r) paintCell(r, wx, wy); return; }
        if (r) { const u = job.units.find((q) => q.room === r.id); if (p.paint[r.id]) { if (!p.paint[r.id].done) say(myPaint && myPaint.r.id !== r.id ? 'Someone is painting that room.' : 'Keep rubbing!', { quiet: true }); else say('That room is finished.', { quiet: true }); } else paintDialog(u); }
        return;
      }
      if (job.verb === 'connect') {
        const near = (pt, d = 1.1) => Math.hypot(pt[0] - wx, pt[1] - wy) < d;
        const L = left();
        const target = L.find((u) => near(u.to, 0.9));
        if (target) { place(target, me); return; }
        const kinds = ['pipe', 'wire'].filter((k) => L.some((u) => u.kind === k && near(u.from)));
        if (kinds.length) { const k = kinds.length > 1 ? (wy > 1.0 ? 'wire' : 'pipe') : kinds[0]; rope = { kind: k, from: L.find((u) => u.kind === k).from, x: wx, y: wy }; sfx('pick'); } else say('Start at the blue water main, or at the grey fuse box.', { quiet: true });
        return;
      }
      const u = unitAt(x, y, () => true, 1.2);
      if (!u) return;
      if (job.verb === 'rub') { if (blocked(u)) return; rubUnit = u; reserved.forEach((who, id) => { if (id === u.id) { reserved.delete(id); who.state = 'idle'; who.unit = null; } }); return; }
      // a tap on a glowing spot places the piece too
      const tk = job.id === 'open' ? (u.kind === 'door' ? 'door' : `win_${u.size}`) : job.id === 'insul' ? u.kind : null;
      tryPlace(u, tk);
    },
    move(x, y) {
      if (!v || !active || !job) return;
      const [wx, wy] = v.toWorld(x, y);
      if (rope && rope.paint && myPaint) { const r = myPaint.r; if (wx > r.x0 - 0.3 && wx < r.x1 + 0.3 && wy > r.y0 && wy < r.y1 + 0.3) { paintCell(r, wx, wy); me.tx = clamp(wx - 0.5, r.x0 + 0.3, r.x1 - 0.6); lastAct = app.t; } return; }
      if (rope && rope.kind) { rope.x = wx; rope.y = wy; const tg = left().filter((u) => u.kind === rope.kind).find((u) => Math.hypot(u.to[0] - wx, u.to[1] - wy) < 1.2); hoverId = tg ? tg.id : null; return; }
      if (rubUnit) {
        const u = unitAt(x, y, (q) => !blocked(q), 1.2);
        if (u && u !== rubUnit) rubUnit = u;
        if (u) { rubK[u.id] = (rubK[u.id] || 0) + 0.085; ver++; lastAct = app.t; me.tx = clamp(u.c[0], -0.6, G.w + 0.6); me.state = 'show'; me.until = app.t + 0.6; if (Math.random() < 0.25) sfx('dig'); if (rubK[u.id] >= 1) { place(u, me); rubUnit = null; } }
      }
    },
    up() {
      if (rope && rope.kind && job && active) {
        const tg = left().filter((u) => u.kind === rope.kind).find((u) => Math.hypot(u.to[0] - rope.x, u.to[1] - rope.y) < 1.3);
        if (tg) place(tg, me); else { sfx('nope'); say(rope.kind === 'pipe' ? 'Pull the pipe all the way to a tap.' : 'Pull the wire all the way up to a lamp.', { quiet: true }); }
      }
      if (myPaint && p.paint[myPaint.r.id] && p.paint[myPaint.r.id].done) { myPaint = null; me.state = 'idle'; }
      rope = null; rubUnit = null; hoverId = null;
    },
    draw(ctx, W, H, t, dt) {
      layout();
      if (myPaint && p.paint[myPaint.r.id] && p.paint[myPaint.r.id].done) { myPaint = null; me.state = 'idle'; }
      // nudges
      if (active && job && t - lastAct > 14) { lastAct = t; say(job.id === 'paint' ? 'Tap a room that is not painted yet.' : job.short); if (open().length === 0 && left().some((u) => blocked(u) === 'high')) ladderBtn(true); }
      if (active && job && !p.scaffold && view === 'out' && left().length && open().length === 0 && left().every((u) => blocked(u) === 'high' || blocked(u) === 'last' || blocked(u) === 'needs' || blocked(u) === 'support')) { if (!ladderEl || !ladderEl.classList.contains('hot')) { ladderBtn(true); say('The next part is high up. Tap the ladder button!'); } }
      for (let i = routeAnim.length - 1; i >= 0; i--) { const a = routeAnim[i]; const k = (t - a.t0) / 0.7; if (k >= 1) { (a.u.kind === 'pipe' ? p.pipes : p.wires)[a.u.id] = 1; delete partial[a.u.id]; delete pulling[a.u.id]; routeAnim.splice(i, 1); save(); } else partial[a.u.id] = Math.max(0.02, k); ver++; }
      crew.forEach((w) => { if (!w.me) helperTick(w, t, dt); workerTick(w, t, dt); });

      if (view === 'out') {
        drawLand(ctx, W, H, t, g.place, v);
        drawTrees(ctx, v, g.place, [-6.5, -3.4, G.w + 6.5, G.w + 10, G.w + 14, -11], t, 2);
        drawDirt(ctx, v, h);
        inView(ctx, v, () => {
          // the site: fence behind, mixer, pallets, sign
          for (let x = -4.5; x < G.w + 7; x += 2.4) { ctx.save(); ctx.translate(x + DV.x, GROUND - DV.y - 0.45); ctx.globalAlpha = 0.85; drawProp(ctx, 'fence'); ctx.restore(); }
          ctx.save(); ctx.translate(-2.6, GROUND + 0.1); drawProp(ctx, 'mixer', { t: active && job && (job.id === 'found' || job.id === 'walls0' || job.id === 'walls1') ? t : 0 }); ctx.restore();
          const stock = inside ? 0 : clamp(1 - g.job / jobs.length, 0, 1);
          if (!truck || truck.parked) {
            ctx.save(); ctx.translate(G.w + 3.4, GROUND + 0.05); drawProp(ctx, 'pallet', { kind: h.wall === 'brick' ? 'bricks' : 'timber', fill: stock }); ctx.restore();
            ctx.save(); ctx.translate(G.w + 4.9, GROUND + 0.5); drawProp(ctx, 'pallet', { kind: g.job < 2 ? 'bags' : 'tiles', fill: Math.max(0.15, stock) }); ctx.restore();
          }
          ctx.save(); ctx.translate(-3.4, GROUND - 0.4); ctx.scale(0.8, 0.8); drawProp(ctx, 'sign', { lines: ['A HOME FOR', charById(g.client).name.toUpperCase()], color: '#1d4f8a', textColor: '#ffffff' }); ctx.restore();
          if (truck && !truck.parked) { const k = clamp((t - truck.t0) / 2.2, 0, 1); const e = 1 - Math.pow(1 - k, 3); ctx.save(); ctx.translate(G.w + 26 - e * 19, GROUND + 0.9); ctx.scale(-1, 1); drawProp(ctx, 'truck', { load: 'mixed', t: k < 1 ? t : 0 }); ctx.restore(); }
          if (inside && g.job === 0) { ctx.save(); ctx.translate(G.w + 6.2, GROUND + 0.9); ctx.scale(-1, 1); drawProp(ctx, 'van'); ctx.restore(); }
        });
        // rub progress shows as a trench getting deeper
        extLayer(ctx, v, `o${ver}`, { x: -1.2, y: -(G.peak + DV.y + 1.2), w: G.w + DV.x + 4.4, h: G.peak + DV.y + 2.6 }, (x) => {
          drawExterior(x, h, p);
          if (job && job.verb === 'rub') job.units.forEach((u) => { const k = clamp(rubK[u.id] || 0, 0, 1); if (k > 0 && !isDone(u)) { x.fillStyle = `rgba(63,46,32,${0.85 * k})`; x.fillRect(u.bay * 2, GROUND, 2, 0.5 * k); } });
        });
        inView(ctx, v, () => {
          drawScaffold(ctx, t);
          // glowing spots
          if (active && job && job.id !== 'paint') {
            left().forEach((u) => {
              const b = blocked(u); const hot = hoverId === u.id;
              slotPath(ctx, u);
              if (!b) { ctx.fillStyle = `rgba(255,205,40,${hot ? 0.5 : 0.16 + Math.sin(t * 4 + u.c[0]) * 0.07})`; ctx.fill(); ctx.strokeStyle = hot ? '#fff' : '#ffd640'; ctx.lineWidth = hot ? 0.1 : 0.06; ctx.setLineDash([0.28, 0.2]); ctx.lineDashOffset = -t * 0.6; ctx.stroke(); ctx.setLineDash([]); } else { ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 0.03; ctx.setLineDash([0.15, 0.2]); ctx.stroke(); ctx.setLineDash([]); }
              if (reserved.has(u.id) && !b) { ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fill(); }
            });
          }
          if (doorTap) { const pulse = 0.5 + Math.sin(t * 5) * 0.3; ctx.strokeStyle = `rgba(255,214,64,${pulse})`; ctx.lineWidth = 0.12; ctx.strokeRect(h.door.x - 0.15, -DOOR.h - 0.15, DOOR.w + 0.3, DOOR.h + 0.15); }
        });
      } else {
        drawLand(ctx, W, H, t, g.place, v);
        ctx.fillStyle = 'rgba(20,26,32,0.35)'; ctx.fillRect(0, 0, W, H);
        intLayer(ctx, v, `i${ver}|${water ? Math.floor(t * 12) : 0}`, { x: -1, y: -(G.peak + 0.8), w: G.w + 2, h: G.peak + 0.8 + GROUND + 0.8 }, (x) => {
          drawInterior(x, h, p, { partial, water: !!water, t, showMains: job && job.id === 'services' });
        });
        inView(ctx, v, () => {
          if (active && job) {
            if (job.verb === 'connect') {
              const L = left();
              const node = (pt, col, r = 0.22) => { const pu = 1 + Math.sin(t * 5) * 0.2; ctx.fillStyle = col.replace('1)', '0.3)'); ctx.beginPath(); ctx.arc(pt[0], -pt[1], r * 2 * pu, 0, 7); ctx.fill(); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(pt[0], -pt[1], r, 0, 7); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 0.05; ctx.stroke(); };
              L.forEach((u) => { const col = u.kind === 'pipe' ? 'rgba(60,140,235,1)' : 'rgba(240,190,40,1)'; if (!partial[u.id]) { node(u.to, col, hoverId === u.id ? 0.3 : 0.2); } });
              if (L.some((u) => u.kind === 'pipe')) node(L.find((u) => u.kind === 'pipe').from, 'rgba(60,140,235,1)', 0.26);
              if (L.some((u) => u.kind === 'wire')) node(L.find((u) => u.kind === 'wire').from, 'rgba(240,190,40,1)', 0.26);
              if (rope && rope.kind) { ctx.strokeStyle = rope.kind === 'pipe' ? '#3c8ceb' : '#f0be28'; ctx.lineWidth = rope.kind === 'pipe' ? 0.12 : 0.07; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(rope.from[0], -rope.from[1]); ctx.lineTo(rope.x, -rope.y); ctx.stroke(); ctx.lineCap = 'butt'; }
            } else if (job.id === 'paint') {
              job.units.forEach((u) => { if (p.paint[u.room]) return; slotPath(ctx, u); ctx.strokeStyle = `rgba(255,214,64,${0.55 + Math.sin(t * 4) * 0.3})`; ctx.lineWidth = 0.07; ctx.setLineDash([0.3, 0.2]); ctx.stroke(); ctx.setLineDash([]); });
            } else {
              const seen = new Set();
              left().forEach((u) => { if (blocked(u) || seen.has(u.room)) return; seen.add(u.room); slotPath(ctx, u); ctx.fillStyle = `rgba(255,205,40,${hoverId === u.id ? 0.4 : 0.12})`; ctx.fill(); ctx.strokeStyle = '#ffd640'; ctx.lineWidth = 0.07; ctx.setLineDash([0.3, 0.2]); ctx.lineDashOffset = -t * 0.6; ctx.stroke(); ctx.setLineDash([]); });
            }
          }
        });
      }
      // people and dust
      inView(ctx, v, () => {
        [...crew].sort((a, b) => b.y - a.y).forEach((w) => {
          ctx.save(); ctx.translate(w.x, -w.y);
          const pt = w.state === 'paintwork' && w.unit ? p.paint[w.unit.room] : (w.me && myPaint ? p.paint[myPaint.r.id] : null);
          drawPerson(ctx, w.c, { pose: w.pose, t: t + w.x, dir: w.dir, tool: w.pose === 'paint' ? 'roller' : (w.state === 'work' || w.state === 'show') && job ? job.tool : null, carry: w.pose === 'carry' && job ? job.carry : null, rollerColor: pt ? paintColor(pt.color) : '#ffffff', shadow: w.y <= groundY + 0.01 || view === 'in' });
          ctx.restore();
        });
        for (let i = parts.length - 1; i >= 0; i--) { const q = parts[i]; q.life -= dt; if (q.life <= 0) { parts.splice(i, 1); continue; } q.x += q.vx * dt; q.y += q.vy * dt; ctx.fillStyle = `rgba(${q.col},${q.life * 0.7})`; ctx.beginPath(); ctx.arc(q.x, -q.y, q.r * (1.6 - q.life), 0, 7); ctx.fill(); }
      });
      if (cure >= 0) drawSunArc(ctx, W, H, v.oy, clamp((t - cure) / 3.4, 0, 1));
      if (rain) drawRain(ctx, W, H, t, 1);
      // speech bubbles follow their owners
      crew.forEach((w) => { if (w.bubble) { const [sx, sy] = v.toScreen(w.x, w.y + (w.c.isAdult ? 2.0 : 1.55)); const r = app.stage.getBoundingClientRect(); const hw = w.bubble.offsetWidth / 2 + 6; w.bubble.style.left = `${clamp(sx - r.left, hw, Math.max(hw, r.width - hw))}px`; w.bubble.style.top = `${Math.max(46, sy - r.top)}px`; } });
      void askDone;
    },
    destroy() { timers.forEach(clearTimeout); },
    /** For automated play-testing: where things are on the screen. */
    probe() {
      const pt = (x, y) => (v ? v.toScreen(x, y).map(Math.round) : [0, 0]);
      const centre = (u) => { if (u.c) return u.c; const r = rooms(h).find((x) => x.id === u.room); return [(r.x0 + r.x1) / 2, (r.y0 + r.y1) / 2]; };
      return {
        phase: g.phase, job: job && job.id, verb: job && job.verb, n: g.job, of: jobs.length, active, view, door: doorTap ? pt(h.door.x + 0.5, 1) : null, myPaint: myPaint ? myPaint.r.id : null,
        units: job && active ? left().map((u) => ({ id: u.id, kind: u.kind || null, size: u.size || null, room: u.room || null, blocked: blocked(u), at: pt(...centre(u)), from: u.from ? pt(...u.from) : null, to: u.to ? pt(...u.to) : null, painting: !!(u.room && p.paint[u.room]) })) : [],
        rooms: rooms(h).map((r) => ({ id: r.id, a: pt(r.x0, r.y1), b: pt(r.x1, r.y0) })),
      };
    },
  };
});
