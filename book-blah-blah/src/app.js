// The frame every screen lives in: a router that swaps screens, resize, and
// the browser gestures we switch off (zoom, scroll, long-press menus).
import { unlockAudio, hush } from './audio.js';

const $ = (id) => document.getElementById(id);
const screens = {};
export const app = {
  stage: null, screen: null, name: '', params: {}, W: 0, H: 0,
  register(name, factory) { screens[name] = factory; },
  go(name, params = {}) {
    if (this.screen && this.screen.destroy) { try { this.screen.destroy(); } catch (e) { console.error(e); } }
    hush();
    this.stage.innerHTML = ''; this.stage.className = '';
    $('modal').innerHTML = '';
    this.name = name; this.params = params;
    this.screen = screens[name](params) || {};
    if (this.onGo) this.onGo(name);
  },
};
function resize() { app.W = window.innerWidth; app.H = window.innerHeight; const fx = $('fx'); const d = Math.min(2, window.devicePixelRatio || 1); fx.width = app.W * d; fx.height = app.H * d; if (app.screen && app.screen.resize) app.screen.resize(); }
export function boot() {
  app.stage = $('stage');
  resize();
  window.addEventListener('resize', resize);
  window.addEventListener('orientationchange', () => setTimeout(resize, 300));
  window.addEventListener('pointerdown', unlockAudio, { passive: true });
  window.addEventListener('keydown', (e) => { if (app.screen && app.screen.key) app.screen.key(e); });
  document.addEventListener('contextmenu', (e) => { if (!e.target.closest('input, textarea')) e.preventDefault(); });
  document.addEventListener('gesturestart', (e) => e.preventDefault());
  document.addEventListener('gesturechange', (e) => e.preventDefault());
  document.addEventListener('dblclick', (e) => e.preventDefault());
  document.addEventListener('touchmove', (e) => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });
  window.addEventListener('scroll', () => { if (window.scrollX || window.scrollY) window.scrollTo(0, 0); });
  // Tap rescue: after a finger stroke on the page, some browsers swallow the
  // click of the next tap. If a quick tap on a button gets no click, click it.
  let down = null; let clicked = null;
  document.addEventListener('pointerdown', (e) => { const b = e.target.closest && e.target.closest('button, label.btn, .tile, .crayon'); down = b ? { b, x: e.clientX, y: e.clientY, t: Date.now(), id: e.pointerId } : null; }, true);
  let suppress = null;
  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('button, label.btn, .tile, .crayon');
    // a real click arriving after we already clicked for it: ignore it, so nothing happens twice
    if (e.isTrusted && suppress && b === suppress.b && Date.now() < suppress.until) { suppress = null; e.stopImmediatePropagation(); e.preventDefault(); return; }
    clicked = { b, t: Date.now() };
  }, true);
  document.addEventListener('pointerup', (e) => {
    const d = down; down = null; if (!d || e.pointerId !== d.id || e.pointerType === 'mouse') return;
    if (Date.now() - d.t > 800 || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 14) return;
    const under = document.elementFromPoint(e.clientX, e.clientY); if (!under || !d.b.contains(under)) return;
    const upAt = Date.now();
    setTimeout(() => { if (clicked && clicked.b === d.b && clicked.t >= upAt - 50) return; if (d.b.isConnected && !d.b.disabled) { suppress = { b: d.b, until: Date.now() + 800 }; d.b.click(); } }, 180);
  }, true);
}
