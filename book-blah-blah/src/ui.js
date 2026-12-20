// The panels around the page: top bar, subtitle bar with help, pop-ups,
// toasts, confetti, sticker pop-ups.
import { app } from './app.js';
import { state, settings, saveState } from './db.js';
import { speak, hush, sfx } from './audio.js';
import { tr } from './i18n/index.js';

const $ = (id) => document.getElementById(id);
export function el(html) { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; }
export const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const svg = (d, extra = '') => `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ${extra}>${d}</svg>`;
export const IC = {
  home: svg('<path d="M3 11 12 3l9 8"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>'),
  sound: svg('<path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16 9a4 4 0 0 1 0 6"/><path d="M18.5 6.5a8 8 0 0 1 0 11"/>'),
  mute: svg('<path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="m17 9 5 6M22 9l-5 6"/>'),
  again: svg('<path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M17 8a5 5 0 0 1 0 8"/>'),
  help: svg('<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.8.6 1.5 1.5 1.5 2.6h4c0-1.1.7-2 1.5-2.6A6 6 0 0 0 12 3z"/>'),
  back: svg('<path d="M15 5l-7 7 7 7"/>'), next: svg('<path d="M9 5l7 7-7 7"/>'),
  check: svg('<path d="m5 12 5 5 9-10"/>', 'stroke-width="3"'),
  undo: svg('<path d="M9 7H4V2"/><path d="M4 7a9 9 0 1 1 2 10"/>'),
  x: svg('<path d="M6 6l12 12M18 6 6 18"/>'),
  plus: svg('<path d="M12 5v14M5 12h14"/>', 'stroke-width="2.6"'), minus: svg('<path d="M5 12h14"/>', 'stroke-width="2.6"'),
  bigger: svg('<path d="M4 14v6h6M20 10V4h-6M4 20l7-7M20 4l-7 7"/>'), smaller: svg('<path d="M10 20v-6H4M14 4v6h6M4 20l6-6M20 4l-6 6"/>'),
  flip: svg('<path d="M12 3v18"/><path d="M8 7 3 12l5 5zM16 7l5 5-5 5z"/>'),
  turn: svg('<path d="M20 12a8 8 0 1 1-3-6.2"/><path d="M20 3v5h-5"/>'),
  front: svg('<rect x="9" y="9" width="11" height="11" rx="2" fill="currentColor"/><path d="M15 9V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v9a1 1 0 0 0 1 1h4"/>'),
  backer: svg('<rect x="4" y="4" width="11" height="11" rx="2" fill="currentColor"/><path d="M9 15v4a1 1 0 0 0 1 1h9a1 1 0 0 0 1-1v-9a1 1 0 0 0-1-1h-4"/>'),
  copy: svg('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>'),
  bin: svg('<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>'),
  hand: svg('<path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V12M11 11V4.5a1.5 1.5 0 0 1 3 0V12M14 11.5V6a1.5 1.5 0 0 1 3 0v8c0 4-2.5 7-6.5 7-2.5 0-4-1.200-5.500-3L3 14.500a1.500 1.500 0 0 1 2.300-2L8 15"/>'),
  crayon: svg('<path d="M14.5 3.5l6 6L9 21H3v-6z"/><path d="M12 6l6 6M3 15l6 6"/>'),
  marker: svg('<path d="M15 4l5 5-9 9H6v-5z"/><path d="M6 18l-3 3"/>'),
  pencil: svg('<path d="M4 20l1-4L16 5l3 3L8 19z"/><path d="m14 7 3 3"/>'),
  ruler: svg('<rect x="2" y="8" width="20" height="8" rx="1.5" transform="rotate(-30 12 12)"/><path d="m7.500 12.500 1.500 2.600M10.700 10.700l1 1.700M13.900 8.900l1.500 2.600"/>'),
  eraser: svg('<path d="M20 20H9L4 15a2 2 0 0 1 0-2.8L13.200 3a2 2 0 0 1 2.800 0L21 8a2 2 0 0 1 0 2.800L11 20"/><path d="M8 9l7 7"/>'),
  bubble: svg('<path d="M4 5h16v11H10l-5 4v-4H4z"/>'),
  think: svg('<path d="M7 15a5 5 0 1 1 3-9 5 5 0 0 1 9 3 4 4 0 0 1-2 7H8"/><circle cx="6" cy="19" r="1.500"/><circle cx="3.500" cy="21.500" r="1"/>'),
  shout: svg('<path d="M12 2l2 5 5-2-2 5 5 2-5 2 2 5-5-2-2 5-2-5-5 2 2-5-5-2 5-2-2-5 5 2z"/>'),
  caption: svg('<rect x="3" y="6" width="18" height="10" rx="1"/><path d="M7 10h10M7 13h6"/>'),
  boom: svg('<path d="M3 12l4-2-1-5 5 3 3-5 1 6 5-1-3 4 4 3-5 1 1 5-4-3-3 4-1-5-5-1z"/>'),
  mic: svg('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>'),
  play: svg('<path d="M7 4l13 8-13 8z" fill="currentColor"/>'),
  stop: svg('<rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor"/>'),
  search: svg('<circle cx="11" cy="11" r="7"/><path d="m20 20-4.500-4.500"/>'),
  wand: svg('<path d="M4 20 16 8M14 4l1 2 2 1-2 1-1 2-1-2-2-1 2-1zM19 11l.700 1.300L21 13l-1.300.700L19 15l-.700-1.300L17 13l1.300-.700z"/>'),
  same: svg('<rect x="3" y="5" width="8" height="14" rx="1"/><rect x="13" y="5" width="8" height="14" rx="1"/><path d="M6 15l2-3 2 3M16 15l2-3 2 3"/>'),
  panels: svg('<rect x="3" y="3" width="18" height="18" rx="1"/><path d="M3 12h18M12 12v9"/>'),
  book: svg('<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21V5"/>'),
  read: svg('<path d="M2 5c3-1 6-1 10 1 4-2 7-2 10-1v14c-3-1-6-1-10 1-4-2-7-2-10-1z"/><path d="M12 6v14"/>'),
  share: svg('<path d="M12 3v13M7 8l5-5 5 5"/><path d="M5 12v8h14v-8"/>'),
  print: svg('<path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M6 14h12v7H6z"/>'),
  grid: svg('<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>'),
  idea: svg('<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.8.6 1.5 1.5 1.5 2.6h4c0-1.1.7-2 1.5-2.6A6 6 0 0 0 12 3z"/>'),
  gear: svg('<circle cx="12" cy="12" r="3"/><path d="M19.400 15a1.700 1.700 0 0 0 .3 1.800l.1.1a2 2 0 1 1-2.800 2.800l-.1-.1a1.700 1.700 0 0 0-1.800-.3 1.700 1.700 0 0 0-1 1.500V21a2 2 0 1 1-4 0v-.1A1.700 1.700 0 0 0 9 19.400a1.700 1.700 0 0 0-1.800.3l-.1.1a2 2 0 1 1-2.800-2.800l.1-.1a1.700 1.700 0 0 0 .3-1.800 1.700 1.700 0 0 0-1.500-1H3a2 2 0 1 1 0-4h.1A1.700 1.700 0 0 0 4.600 9a1.700 1.700 0 0 0-.3-1.800l-.1-.1a2 2 0 1 1 2.800-2.800l.1.1a1.700 1.700 0 0 0 1.800.3H9a1.700 1.700 0 0 0 1-1.500V3a2 2 0 1 1 4 0v.1a1.700 1.700 0 0 0 1 1.500 1.700 1.700 0 0 0 1.800-.3l.1-.1a2 2 0 1 1 2.800 2.800l-.1.1a1.700 1.700 0 0 0-.3 1.800V9a1.700 1.700 0 0 0 1.500 1H21a2 2 0 1 1 0 4h-.1a1.700 1.700 0 0 0-1.500 1z"/>'),
  star: '<svg viewBox="0 0 24 24" width="22" height="22"><path fill="currentColor" d="m12 2 3 6.500 7 .8-5.200 4.800 1.500 7L12 17.600 5.700 21.100l1.500-7L2 9.300l7-.8z"/></svg>',
  people: svg('<circle cx="8" cy="8" r="3"/><circle cx="17" cy="9" r="2.500"/><path d="M2 20c0-3.500 2.700-6 6-6s6 2.500 6 6M15 14.500c3 0 6 1.700 6 5.500"/>'),
  face: svg('<circle cx="12" cy="12" r="9"/><path d="M8 14s1.500 2 4 2 4-2 4-2"/><circle cx="9" cy="10" r=".8" fill="currentColor"/><circle cx="15" cy="10" r=".8" fill="currentColor"/>'),
  pose: svg('<circle cx="12" cy="4" r="2"/><path d="M12 6v7M12 13l-4 8M12 13l4 8M5 9l7-1 7-3"/>'),
  shirt: svg('<path d="M8 3 3 7l3 3 2-1v12h8V9l2 1 3-3-5-4c0 2-1.500 3-4 3S8 5 8 3z"/>'),
  lock: svg('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),
  expand: svg('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>', 'stroke-width="2.6"'),
  more: svg('<circle cx="5" cy="12" r="1.600" fill="currentColor"/><circle cx="12" cy="12" r="1.600" fill="currentColor"/><circle cx="19" cy="12" r="1.600" fill="currentColor"/>'),
};

// ── top bar ───────────────────────────────────────────────────
export function showTop({ title = '', back = true, extra = '' } = {}) {
  const top = $('top'); top.classList.remove('hidden');
  top.innerHTML = `${back ? `<button class="tb" id="tb-home" aria-label="Home">${IC.home}</button>` : '<span></span>'}
    <div class="tb-title">${title}</div>${extra}
    <div class="pill stars" id="tb-stars">${IC.star}<b>${state().stars}</b></div>
    <button class="tb" id="tb-sound" aria-label="Sound">${settings().voice ? IC.sound : IC.mute}</button>`;
  const hb = $('tb-home'); if (hb) hb.onclick = () => { sfx('tap'); if (app.onHome) app.onHome(); };
  $('tb-sound').onclick = () => { const s = settings(); s.voice = !s.voice; s.sound = s.voice ? true : s.sound; if (!s.voice) hush(); saveState(); sfx('tap'); $('tb-sound').innerHTML = s.voice ? IC.sound : IC.mute; toast(s.voice ? 'Voice on' : 'Voice off'); };
}
export function hideTop() { $('top').classList.add('hidden'); }
export function bumpStars() { document.querySelectorAll('.pill.stars').forEach((m) => { m.querySelector('b').textContent = state().stars; m.classList.remove('bump'); void m.offsetWidth; m.classList.add('bump'); }); }

// ── subtitle bar ──────────────────────────────────────────────
let lastSaid = ''; let lastWho = null;
export let onHelp = null;
export function setHelp(fn) { onHelp = fn; }
/** Show a line at the bottom and speak it. */
export function say(text, { who = null, voice = true, quiet = false } = {}) {
  text = tr(text);
  const c = $('caption'); c.classList.remove('hidden'); lastSaid = text; lastWho = who;
  c.innerHTML = `<span class="cap-mark"></span><p>${who ? `<b>${esc(who.name)}:</b> ` : ''}${esc(text)}</p>
    <button class="tb cap-btn" id="cap-again" aria-label="Hear it again">${IC.again}</button>
    ${onHelp ? `<button class="tb cap-btn help" id="cap-help" aria-label="Help">${IC.help}</button>` : ''}`;
  $('cap-again').onclick = () => speak(lastSaid, { force: true, who: lastWho });
  const hb = $('cap-help'); if (hb) hb.onclick = () => { sfx('tap'); onHelp && onHelp(); };
  c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop');
  document.documentElement.style.setProperty('--cap-h', `${c.offsetHeight}px`);
  if (voice && !quiet) speak(text, { who });
}
export function hideCaption() { $('caption').classList.add('hidden'); hush(); }

// ── pop-ups ───────────────────────────────────────────────────
export function modal(html, { small = false, sheet = false, onClose = null, cls = '', dismiss = false } = {}) {
  const root = el(`<div class="modal-back ${sheet ? 'sheet' : ''}"><div class="modal ${small ? 'small' : ''} ${cls}">${html}</div></div>`);
  $('modal').appendChild(root);
  let closed = false; const close = () => { if (closed) return; closed = true; root.remove(); if (onClose) onClose(); };
  if (dismiss) root.addEventListener('pointerdown', (e) => { if (e.target === root) close(); });
  return { root, close, $: (s) => root.querySelector(s) };
}
export function toast(text, cls = '') {
  text = tr(text);
  const t = el(`<div class="toast ${cls}">${esc(text)}</div>`); $('toasts').appendChild(t);
  setTimeout(() => t.classList.add('out'), 2200); setTimeout(() => t.remove(), 2700);
}
export function floatText(x, y, text, cls = '') { const f = el(`<div class="float ${cls}">${esc(text)}</div>`); f.style.left = `${x}px`; f.style.top = `${y}px`; document.getElementById('app').appendChild(f); setTimeout(() => f.remove(), 1300); }

// ── confetti and sparkles on the fx canvas ────────────────────
const parts = []; let running = false;
function fxLoop() {
  const c = $('fx'); const x = c.getContext('2d'); const d = c.width / window.innerWidth;
  x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, c.width, c.height);
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i]; p.life -= 1 / 60; if (p.life <= 0) { parts.splice(i, 1); continue; }
    p.vy += p.g; p.x += p.vx; p.y += p.vy; p.r += p.vr;
    x.save(); x.globalAlpha = Math.min(1, p.life * 2); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c;
    if (p.star) { x.beginPath(); for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; const rr = k % 2 ? p.s * 0.35 : p.s; x.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } x.fill(); } else x.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2);
    x.restore();
  }
  if (parts.length) requestAnimationFrame(fxLoop); else { running = false; x.clearRect(0, 0, c.width, c.height); }
}
const COLS = ['#ff5a5f', '#ffc94a', '#4caf50', '#4a90e2', '#8b5fbf', '#ff7eb3', '#20c8b0'];
export function confetti(n = 80) {
  const W = window.innerWidth;
  for (let i = 0; i < n; i++) parts.push({ x: Math.random() * W, y: -20 - Math.random() * 80, vx: (Math.random() - 0.5) * 3, vy: 2 + Math.random() * 3, g: 0.05, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3, s: 8 + Math.random() * 8, c: COLS[i % COLS.length], life: 3 + Math.random() });
  if (!running) { running = true; requestAnimationFrame(fxLoop); }
}
export function sparkle(x, y, n = 14, spread = 60) {
  for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2; const v = 1 + Math.random() * 2.5; parts.push({ x: x + (Math.random() - 0.5) * spread, y: y + (Math.random() - 0.5) * spread, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1, g: 0.03, r: 0, vr: 0.1, s: 5 + Math.random() * 6, c: ['#fff6b0', '#ffd23f', '#ffffff'][i % 3], life: 0.8 + Math.random() * 0.5, star: true }); }
  if (!running) { running = true; requestAnimationFrame(fxLoop); }
}

/** A row of big choice cards: returns a promise of the chosen value. */
export function wait(ms) { return new Promise((r) => setTimeout(r, ms)); }
/** Hold-to-press (for the grown-up corner). */
export function holdButton(btn, ms, fn) {
  let t = 0; const start = (e) => { e.preventDefault(); btn.classList.add('holding'); t = setTimeout(() => { btn.classList.remove('holding'); fn(); }, ms); };
  const end = () => { clearTimeout(t); btn.classList.remove('holding'); };
  btn.addEventListener('pointerdown', start); btn.addEventListener('pointerup', end); btn.addEventListener('pointerleave', end); btn.addEventListener('pointercancel', end);
}
