// The frame every screen lives in: one big canvas for the scenes, a router
// that swaps screens, and the pointer plumbing (mouse and touch alike).
import { unlockAudio } from './audio.js';

const $ = (id) => document.getElementById(id);
const screens = {};

export const app = {
  canvas: null, ctx: null, W: 0, H: 0, dpr: 1, t: 0,
  stage: null, tray: null, screen: null, name: '',
  register(name, factory) { screens[name] = factory; },
  /** The free area between the top bar and the tray, in canvas pixels. */
  safe() {
    const r = this.stage.getBoundingClientRect();
    return { x: r.left, y: r.top, w: r.width, h: r.height };
  },
  go(name, params = {}) {
    if (this.screen && this.screen.destroy) { try { this.screen.destroy(); } catch (e) { console.error(e); } }
    this.stage.innerHTML = ''; this.stage.className = '';
    this.tray.innerHTML = ''; this.tray.classList.add('hidden');
    $('modal').innerHTML = '';
    document.querySelectorAll('.drag-ghost').forEach((n) => n.remove());
    this.name = name;
    this.screen = screens[name](params) || {};
    if (this.onGo) this.onGo(name);
  },
};

function resize() {
  const c = app.canvas;
  app.dpr = Math.min(window.devicePixelRatio || 1, 2);
  app.W = window.innerWidth; app.H = window.innerHeight;
  c.width = Math.round(app.W * app.dpr); c.height = Math.round(app.H * app.dpr);
  const fx = $('fx'); fx.width = c.width; fx.height = c.height;
  if (app.screen && app.screen.resize) app.screen.resize();
}

export function boot() {
  app.canvas = $('scene'); app.ctx = app.canvas.getContext('2d');
  app.stage = $('stage'); app.tray = $('tray');
  resize();
  window.addEventListener('resize', resize);
  window.addEventListener('orientationchange', () => setTimeout(resize, 250));

  const pos = (e) => [e.clientX, e.clientY];
  const st = app.stage;
  st.addEventListener('pointerdown', (e) => {
    unlockAudio();
    if (e.target !== st) return; // a button on top of the scene
    try { st.setPointerCapture(e.pointerId); } catch { /* ignore */ }
    if (app.screen.down) app.screen.down(...pos(e), e);
  });
  st.addEventListener('pointermove', (e) => { if (app.screen.move) app.screen.move(...pos(e), e); });
  const up = (e) => { if (app.screen.up) app.screen.up(...pos(e), e); };
  st.addEventListener('pointerup', up); st.addEventListener('pointercancel', up);
  window.addEventListener('pointerdown', unlockAudio, { passive: true });
  window.addEventListener('keydown', (e) => { if (app.screen.key) app.screen.key(e); });
  // no page zoom, scroll or long-press menu while playing
  document.addEventListener('contextmenu', (e) => e.preventDefault());
  document.addEventListener('gesturestart', (e) => e.preventDefault());
  document.addEventListener('dblclick', (e) => e.preventDefault());
  window.addEventListener('scroll', () => { if (window.scrollX || window.scrollY) window.scrollTo(0, 0); }); // the page itself never scrolls

  let last = performance.now();
  const loop = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000); last = now; app.t += dt;
    const { ctx } = app;
    ctx.setTransform(app.dpr, 0, 0, app.dpr, 0, 0);
    try {
      if (app.screen && app.screen.draw) app.screen.draw(ctx, app.W, app.H, app.t, dt);
      if (app.fxDraw) app.fxDraw(dt);
    } catch (e) { if (!loop.err) { loop.err = true; console.error(e); } }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

/** Fit a world box (metres) into a screen box (pixels). Returns the view: scale and origin. */
export function fitView(box, world, { align = 0.5, valign = 1, max = 90 } = {}) {
  const s = Math.min(box.w / world.w, box.h / world.h, max);
  const ox = box.x + (box.w - world.w * s) * align - world.x * s;
  const oy = box.y + (box.h - world.h * s) * valign + (world.y + world.h) * s; // world.y = bottom (y up)
  return { s, ox, oy, toWorld: (px, py) => [(px - ox) / s, (oy - py) / s], toScreen: (x, y) => [ox + x * s, oy - y * s] };
}
/** Run fn with the canvas in metre space (y down) for a view. */
export function inView(ctx, v, fn) { ctx.save(); ctx.translate(v.ox, v.oy); ctx.scale(v.s, v.s); fn(); ctx.restore(); }
