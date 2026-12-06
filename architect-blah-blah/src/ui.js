// The panels around the scene: top bar, subtitle bar, pop-ups, toasts,
// confetti, and the drag helper used by every drag-and-drop in the game.
import { app } from './app.js';
import { state, settings, save, onChange, game } from './state.js';
import { speak, hush, sfx } from './audio.js';
import { charById, kr, STEPS, wishById, rankFor } from './data.js';
import { portraitURL } from './art/people.js';
import { iconURL } from './art/items.js';

const $ = (id) => document.getElementById(id);
export function el(html) { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; }
export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// ── little drawn icons for the interface ──────────────────────
const svg = (d, extra = '') => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ${extra}>${d}</svg>`;
export const IC = {
  home: svg('<path d="M3 11 12 3l9 8"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>'),
  sound: svg('<path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16 9a4 4 0 0 1 0 6"/><path d="M18.5 6.5a8 8 0 0 1 0 11"/>'),
  mute: svg('<path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="m17 9 5 6M22 9l-5 6"/>'),
  voice: svg('<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/>'),
  novoice: svg('<path d="M4 5h16v11H9l-5 4z"/><path d="m9 8 6 5M15 8l-6 5"/>'),
  star: '<svg viewBox="0 0 24 24" width="20" height="20"><path fill="currentColor" d="m12 2 3 6.5 7 .8-5.2 4.8 1.5 7L12 17.6 5.700 21.100l1.500-7L2 9.300l7-.8z"/></svg>',
  list: svg('<path d="M9 6h11M9 12h11M9 18h11"/><path d="m3 6 1.500 1.500L7 5M3 12l1.500 1.500L7 11M3 18l1.500 1.500L7 17"/>'),
  book: svg('<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21V5"/><path d="m10 8 1.200 2.300 2.500.4-1.800 1.700.4 2.500-2.300-1.200-2.200 1.200.4-2.500-1.800-1.700 2.500-.4z" fill="currentColor" stroke="none"/>'),
  back: svg('<path d="M15 5l-7 7 7 7"/>'),
  next: svg('<path d="M9 5l7 7-7 7"/>'),
  check: svg('<path d="m5 12 5 5 9-10"/>', 'stroke-width="3"'),
  undo: svg('<path d="M9 7H4v-5"/><path d="M4 7a9 9 0 1 1 2 10"/>'),
  help: svg('<path d="M12 3l2.200 5.500L20 9l-4.500 3.800L17 19l-5-3.200L7 19l1.500-6.200L4 9l5.800-.5z"/>'),
  ladder: svg('<path d="M8 2v20M16 2v20M8 6h8M8 10h8M8 14h8M8 18h8"/>'),
  door: svg('<path d="M6 21V4h12v17"/><path d="M3 21h18"/><circle cx="14.500" cy="12.500" r=".8" fill="currentColor"/>'),
  eye: svg('<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
  lock: svg('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),
  x: svg('<path d="M6 6l12 12M18 6 6 18"/>'),
  pencil: svg('<path d="M4 20l1-4L16 5l3 3L8 19z"/><path d="m14 7 3 3"/>'),
  flag: svg('<path d="M5 22V3"/><path d="M5 4h12l-2 4 2 4H5"/>'),
  people: svg('<circle cx="8" cy="8" r="3"/><circle cx="17" cy="9" r="2.500"/><path d="M2 20c0-3.500 2.700-6 6-6s6 2.500 6 6M15 14.500c3 0 6 1.700 6 5.500"/>'),
  again: svg('<path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M17 8a5 5 0 0 1 0 8"/>'),
  coin: '<svg viewBox="0 0 24 24" width="20" height="20"><circle cx="12" cy="12" r="10" fill="#e9b93a"/><circle cx="12" cy="12" r="7.500" fill="none" stroke="#b98a16" stroke-width="1.500"/><text x="12" y="16" text-anchor="middle" font-size="9" font-weight="700" fill="#7a5a08" font-family="Barlow, sans-serif">kr</text></svg>',
};

export const face = (id, size = 64, o = {}) => portraitURL(charById(id), size, o);
export const faceImg = (id, size = 64, o = {}) => `<img class="face" width="${size}" height="${size}" src="${face(id, size, o)}" alt="" draggable="false">`;
export const icon = (id, size = 64, o = {}) => `<img class="ico" width="${size}" height="${size}" src="${iconURL(id, size, o)}" alt="" draggable="false">`;

// ── top bar ───────────────────────────────────────────────────
let topStep = null;
export function showTop(step = null, { home = true } = {}) {
  topStep = step;
  const top = $('top'); top.classList.remove('hidden');
  const S = state(); const g = game();
  const idx = STEPS.findIndex((s) => s.id === step);
  top.innerHTML = `
    ${home ? `<button class="tb" id="tb-home" aria-label="Home">${IC.home}</button>` : '<span></span>'}
    <div class="steps">${step ? STEPS.map((s, i) => `<span class="step ${i < idx ? 'done' : i === idx ? 'now' : ''}"><i>${i < idx ? '✓' : i + 1}</i><b>${s.name}</b></span>`).join('') : `<span class="rank">${esc(rankFor(S.stars).name)}</span>`}</div>
    ${g && g.client ? `<button class="tb wishbtn" id="tb-wish" aria-label="Wishes"><img src="${face(g.client, 40)}" alt="">${g.wishes.map((w) => `<i class="${g.wishDone[w] ? 'ok' : ''}"></i>`).join('')}</button>` : ''}
    <div class="pill money" id="tb-money">${IC.coin}<b>${Math.round(S.money)}</b></div>
    <div class="pill stars" id="tb-stars">${IC.star}<b>${S.stars}</b></div>
    <button class="tb" id="tb-sound" aria-label="Sound">${settings().sound ? IC.sound : IC.mute}</button>`;
  const hb = $('tb-home'); if (hb) hb.onclick = () => { sfx('tap'); if (app.onHome) app.onHome(); };
  $('tb-sound').onclick = () => { soundMenu(); };
  const wb = $('tb-wish'); if (wb) wb.onclick = () => { sfx('tap'); showWishes(); };
}
export function hideTop() { $('top').classList.add('hidden'); }
onChange((what, amount) => {
  const top = $('top'); if (top.classList.contains('hidden')) return;
  if (what === 'money') {
    const m = $('tb-money'); if (!m) return;
    m.querySelector('b').textContent = Math.round(state().money);
    m.classList.remove('bump', 'drop'); void m.offsetWidth; m.classList.add(amount >= 0 ? 'bump' : 'drop');
    const r = m.getBoundingClientRect();
    floatText(r.left + r.width / 2, r.bottom + 4, `${amount >= 0 ? '+' : '−'}${Math.abs(Math.round(amount))} kr`, amount >= 0 ? 'plus' : 'minus');
  } else if (what === 'stars') {
    const m = $('tb-stars'); if (!m) return;
    m.querySelector('b').textContent = state().stars; m.classList.remove('bump'); void m.offsetWidth; m.classList.add('bump');
  } else if (what === 'wish') { showTop(topStep); amount.forEach((w, i) => setTimeout(() => { toast(`Wish come true: ${w.text}`, 'wish'); sfx('good'); }, i * 900)); }
  else if (what === 'sticker') { /* shown by the screen at a calm moment */ }
});

function soundMenu() {
  sfx('tap');
  const s = settings();
  const m = modal(`<h2>Sound</h2>
    <div class="row gap"><button class="btn big toggle ${s.sound ? 'on' : ''}" id="sm-s">${s.sound ? IC.sound : IC.mute}<span>Sounds ${s.sound ? 'on' : 'off'}</span></button>
    <button class="btn big toggle ${s.voice ? 'on' : ''}" id="sm-v">${s.voice ? IC.voice : IC.novoice}<span>Voice ${s.voice ? 'on' : 'off'}</span></button></div>
    <button class="btn primary" id="sm-ok">OK</button>`, { small: true });
  m.root.querySelector('#sm-s').onclick = () => { s.sound = !s.sound; save(); m.close(); showTop(topStep); soundMenu(); };
  m.root.querySelector('#sm-v').onclick = () => { s.voice = !s.voice; if (!s.voice) hush(); save(); m.close(); soundMenu(); };
  m.root.querySelector('#sm-ok').onclick = () => { m.close(); showTop(topStep); };
}

export function showWishes() {
  const g = game(); if (!g || !g.client) return;
  const c = charById(g.client);
  const m = modal(`<div class="wishcard"><img src="${face(g.client, 96)}" width="96" height="96" alt=""><div><h2>${esc(c.name)}'s wishes</h2>
    <ul class="wishlist">${g.wishes.map((id) => { const w = wishById(id); return `<li class="${g.wishDone[id] ? 'ok' : ''}"><i>${g.wishDone[id] ? '✓' : ''}</i>${esc(w.text)}</li>`; }).join('')}</ul>
    <p class="hint">Each wish that comes true pays 100 kr extra.</p></div></div><button class="btn primary" id="w-ok">OK</button>`, { small: true });
  m.root.querySelector('#w-ok').onclick = m.close;
}

// ── subtitle bar ──────────────────────────────────────────────
let lastSaid = '';
/** Show a line at the bottom and speak it. `who` is a character id (or nothing for the guide). */
export function say(text, { who = null, voice = true, quiet = false } = {}) {
  const c = $('caption'); c.classList.remove('hidden');
  lastSaid = text;
  const name = who ? charById(who).name : '';
  c.innerHTML = `${who ? `<img class="cap-face" src="${face(who, 48, { hat: !!(game() && game().helpers.includes(who)) })}" alt="">` : '<span class="cap-guide"></span>'}
    <p>${name ? `<b>${esc(name)}:</b> ` : ''}${esc(text)}</p><button class="tb" id="cap-again" aria-label="Hear it again">${IC.again}</button>`;
  $('cap-again').onclick = () => speak(lastSaid, { force: true });
  c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop');
  if (voice && !quiet) speak(text);
}
export function hideCaption() { $('caption').classList.add('hidden'); hush(); }

// ── pop-ups ───────────────────────────────────────────────────
export function modal(html, { small = false, sheet = false, onClose = null, cls = '' } = {}) {
  const root = el(`<div class="modal-back ${sheet ? 'sheet' : ''}"><div class="modal ${small ? 'small' : ''} ${cls}">${html}</div></div>`);
  $('modal').appendChild(root);
  const close = () => { root.remove(); if (onClose) onClose(); };
  return { root, close };
}

export function toast(text, kind = '') {
  const t = el(`<div class="toast ${kind}">${esc(text)}</div>`);
  $('toasts').appendChild(t);
  setTimeout(() => t.classList.add('out'), 2200);
  setTimeout(() => t.remove(), 2700);
}
export function floatText(x, y, text, kind = '') {
  const t = el(`<div class="float ${kind}" style="left:${x}px;top:${y}px">${esc(text)}</div>`);
  document.getElementById('app').appendChild(t);
  setTimeout(() => t.remove(), 1300);
}

// ── confetti and stars ────────────────────────────────────────
const bits = [];
export function confetti(n = 90, x = null, y = null) {
  const W = app.W; const H = app.H;
  const cols = ['#ffc21a', '#f2efe8', '#3f8fd0', '#e0563c', '#5fae6a'];
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2; const sp = 150 + Math.random() * 420;
    bits.push({ x: x ?? W / 2, y: y ?? H * 0.35, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 260, r: Math.random() * 6, vr: (Math.random() - 0.5) * 12, s: 5 + Math.random() * 6, c: cols[i % cols.length], life: 1.6 + Math.random() * 0.8 });
  }
}
app.fxDraw = (dt) => {
  const fx = $('fx'); const g = fx.getContext('2d');
  if (!bits.length) { if (app.fxDirty) { g.clearRect(0, 0, fx.width, fx.height); app.fxDirty = false; } return; }
  app.fxDirty = true;
  g.setTransform(app.dpr, 0, 0, app.dpr, 0, 0); g.clearRect(0, 0, app.W, app.H);
  for (let i = bits.length - 1; i >= 0; i--) {
    const b = bits[i]; b.life -= dt; if (b.life <= 0 || b.y > app.H + 30) { bits.splice(i, 1); continue; }
    b.vy += 900 * dt; b.vx *= 0.99; b.x += b.vx * dt; b.y += b.vy * dt; b.r += b.vr * dt;
    g.save(); g.translate(b.x, b.y); g.rotate(b.r); g.globalAlpha = Math.min(1, b.life * 2); g.fillStyle = b.c; g.fillRect(-b.s / 2, -b.s / 4, b.s, b.s / 2); g.restore();
  }
};

/** Big "job done" card with stars; resolves when the player taps on. */
export function jobDone({ title, stars = 3, pay = 0, extra = '', button = 'Next job' }) {
  return new Promise((res) => {
    confetti(70); sfx('done');
    const m = modal(`<div class="jobdone"><h2>${esc(title)}</h2>
      <div class="bigstars">${[0, 1, 2].map((i) => `<span class="${i < stars ? 'on' : ''}" style="animation-delay:${0.25 + i * 0.25}s">${IC.star}</span>`).join('')}</div>
      ${pay ? `<div class="pay">${IC.coin}<b>+${pay} kr</b></div>` : ''}${extra}
      <button class="btn primary big" id="jd-ok">${esc(button)} ${IC.next}</button></div>`, { small: true });
    for (let i = 0; i < stars; i++) setTimeout(() => sfx('star', i), 250 + i * 250);
    m.root.querySelector('#jd-ok').onclick = () => { sfx('tap'); m.close(); res(); };
  });
}

/** Show any stickers won since the last time. */
export function showNewStickers(ids, STICKERS) {
  return new Promise((res) => {
    if (!ids.length) { res(); return; }
    sfx('sticker'); confetti(50);
    const m = modal(`<div class="jobdone"><h2>New sticker${ids.length > 1 ? 's' : ''}!</h2><div class="stickrow">${ids.map((id) => { const s = STICKERS.find((x) => x.id === id); return stickerHTML(s, true); }).join('')}</div>
      <button class="btn primary big" id="st-ok">Lovely ${IC.next}</button></div>`, { small: true });
    m.root.querySelector('#st-ok').onclick = () => { sfx('tap'); m.close(); res(); };
  });
}
export function stickerHTML(s, have) {
  return `<div class="sticker ${have ? 'have' : ''}" style="--tint:${s.tint || '#f2efe8'}"><div class="st-disc">${have ? icon(s.icon, 64) : IC.lock}</div><b>${esc(have ? s.name : '???')}</b><small>${esc(s.how)}</small></div>`;
}

// ── dragging ──────────────────────────────────────────────────
/**
 * Make an element draggable onto the scene. A copy of it floats above the
 * finger. Calls onMove(x, y) while dragging and onDrop(x, y) at the end;
 * a plain tap calls onTap.
 */
export function draggable(node, { ghost = null, onStart, onMove, onDrop, onTap, lift = 46 } = {}) {
  node.style.touchAction = 'none';
  node.addEventListener('pointerdown', (e) => {
    if (node.disabled || node.classList.contains('off')) return;
    e.preventDefault();
    const sx = e.clientX; const sy = e.clientY; let moved = false; let g = null;
    const touch = e.pointerType !== 'mouse';
    try { node.setPointerCapture(e.pointerId); } catch { /* ignore */ }
    const pt = (ev) => [ev.clientX, ev.clientY - (touch ? lift : 0)];
    const mv = (ev) => {
      if (ev.pointerId !== e.pointerId) return;
      if (!moved && Math.hypot(ev.clientX - sx, ev.clientY - sy) < 8) return;
      if (!moved) {
        moved = true; sfx('pick');
        g = (ghost ? ghost() : node.cloneNode(true)); g.classList.add('drag-ghost'); document.getElementById('app').appendChild(g);
        node.classList.add('dragging'); if (onStart) onStart();
      }
      const [x, y] = pt(ev);
      g.style.left = `${x}px`; g.style.top = `${y}px`;
      if (onMove) onMove(x, y);
    };
    const end = (ev) => {
      if (ev.pointerId !== e.pointerId) return;
      window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', end); window.removeEventListener('pointercancel', end);
      node.classList.remove('dragging');
      if (g) g.remove();
      // the piece may have left the tray meanwhile (the job ended): then the drag just ends
      const gone = !node.isConnected;
      if (moved) { const [x, y] = pt(ev); if (onDrop) onDrop(x, y, gone || ev.type === 'pointercancel'); } else if (onTap && !gone) onTap();
    };
    // on the window, so the drag still ends properly if the tray is rebuilt under the finger
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', end); window.addEventListener('pointercancel', end);
  });
}

/** Fill the tray with nodes (or hide it). */
export function setTray(nodes, cls = '') {
  const t = app.tray; t.innerHTML = ''; t.className = cls;
  if (!nodes || !nodes.length) { t.classList.add('hidden'); return; }
  nodes.forEach((n) => t.appendChild(n));
}
/** A full-screen panel over the scene (pickers, shop). */
export function panel(html, cls = '') {
  const p = el(`<div class="screen ${cls}">${html}</div>`);
  app.stage.appendChild(p);
  return p;
}
export { kr };
