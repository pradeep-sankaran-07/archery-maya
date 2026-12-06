// Architect Blah-Blah: find a plot, draw the plan, build the house, hand over the keys.
import { app, boot } from './app.js';
import { state, game } from './state.js';
import { modal, hideCaption } from './ui.js';
import { hush, sfx } from './audio.js';
import { registerIcon } from './art/items.js';
import { drawDoor, drawWindow, DOOR, DOOR_COLORS } from './art/house.js';
import './screens/start.js';
import './screens/street.js';
import './screens/pick.js';
import './screens/blueprint.js';
import './screens/shop.js';
import './screens/build.js';
import './screens/furnish.js';
import './screens/handover.js';

// Doors and windows are drawn by the house module, so the shop shows exactly
// what will be fitted.
registerIcon('door', (ctx, size, o = {}) => {
  const s = size / 2.5; ctx.save(); ctx.translate(size / 2 - (DOOR.w / 2) * s, size * 0.93); ctx.scale(s, s);
  drawDoor(ctx, 0, 0, o.style || 'panel', o.color || DOOR_COLORS[0], { noStep: true }); ctx.restore();
});
registerIcon('window', (ctx, size, o = {}) => {
  const w = o.size === 'l' ? 1.8 : 1.0; const s = size / (o.size === 'l' ? 2.2 : 1.7);
  ctx.save(); ctx.translate(size / 2 - (w / 2) * s, size * 0.5 + 0.65 * s); ctx.scale(s, s);
  drawWindow(ctx, 0, 0, w, 1.2, o.style || 'white'); ctx.restore();
});

app.onHome = () => {
  if (app.name === 'title') return;
  if (!game() || ['who', 'where', 'stickers'].includes(app.name)) { hush(); app.go('title'); return; }
  const m = modal('<h2>Take a break?</h2><p>Your house is saved. You can keep building later.</p><div class="row gap"><button class="btn" id="h-stay">Keep building</button><button class="btn primary" id="h-go">Go to the start</button></div>', { small: true });
  m.root.querySelector('#h-stay').onclick = () => { sfx('tap'); m.close(); };
  m.root.querySelector('#h-go').onclick = () => { sfx('tap'); m.close(); hush(); hideCaption(); app.go('title'); };
};

boot();
app.go('title');
const done = () => document.getElementById('loading').classList.add('gone');
if (document.fonts && document.fonts.ready) Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1500))]).then(done); else done();
window.__app = app; window.__state = state; // handy for testing
