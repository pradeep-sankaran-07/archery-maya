// Shared scene drawing: the landscape, the ground, trees, and a house
// standing on its plot. Used by the title, street, building and handover screens.
import { drawBackdrop, groundFill, drawTree, treeFor } from './art/scenery.js';
import { tex } from './art/textures.js';
import { geo, rooms, GROUND, DV } from './art/house.js';
import { drawFurniture, furnitureById } from './art/items.js';
import { app, fitView, inView } from './app.js';
import { rng } from './art/util.js';

/** A view that fits the house (plus working room around it) into the free area. */
export function siteView(safe, house, pad = {}) {
  const g = geo(house);
  const p = { l: 3.2, r: 4.6, t: 1.0, b: 1.9, ...pad };
  if (p.rooms && safe.h < 340) { p.t = 0.15; p.b = Math.min(p.b, 0.55); }
  const top = p.rooms && safe.h < 340 ? g.top + 0.45 : g.peak; // `rooms`: the rooms matter more than the roof
  const world = { x: -p.l, y: -p.b, w: g.w + p.l + p.r, h: top + p.t + p.b };
  return fitView(safe, world, { align: 0.5, valign: 1, max: p.max || 80 });
}

/** Sky, far landscape and textured ground. The ground line sits at the house's ground level. */
export function drawLand(ctx, W, H, t, placeId, v, { scroll = 0, far = 2.6 } = {}) {
  const groundY = v.oy + GROUND * v.s;
  const horizon = Math.round(groundY - far * v.s);
  drawBackdrop(ctx, placeId, W, H, horizon, scroll, t);
  inView(ctx, v, () => {
    ctx.fillStyle = groundFill(ctx, placeId);
    const x0 = -v.ox / v.s - 1; const x1 = (W - v.ox) / v.s + 1;
    ctx.fillRect(x0, GROUND - far, x1 - x0, far + (H - groundY) / v.s + 1);
    // the far ground fades into the distance
    const fg = ctx.createLinearGradient(0, GROUND - far, 0, GROUND + 0.5);
    fg.addColorStop(0, 'rgba(200,215,225,0.35)'); fg.addColorStop(1, 'rgba(200,215,225,0)');
    ctx.fillStyle = fg; ctx.fillRect(x0, GROUND - far, x1 - x0, far + 0.5);
  });
  return { groundY, horizon };
}

/** Trees standing behind and beside the plot. `spots` are x positions in metres. */
export function drawTrees(ctx, v, placeId, spots, t, seed = 3) {
  const kinds = treeFor(placeId); const r = rng(seed * 977 + 5);
  inView(ctx, v, () => {
    spots.forEach((x, i) => {
      const kind = kinds[Math.floor(r() * kinds.length)]; const back = 0.6 + r() * 1.4; const sc = 0.78 + r() * 0.3;
      ctx.save(); ctx.translate(x, GROUND - back); ctx.scale(sc, sc); drawTree(ctx, kind, seed * 31 + i, t); ctx.restore();
    });
  });
}

/** The patch of bare earth a building site stands on. */
export function drawDirt(ctx, v, house, grow = 1) {
  const g = geo(house);
  inView(ctx, v, () => {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-2.2 * grow, GROUND + 1.3); ctx.lineTo(g.w + 1.6 * grow, GROUND + 1.3);
    ctx.lineTo(g.w + DV.x + 2.4 * grow, GROUND - DV.y - 0.5); ctx.lineTo(DV.x - 1.6 * grow, GROUND - DV.y - 0.5); ctx.closePath();
    ctx.fillStyle = tex(ctx, 'dirt'); ctx.globalAlpha = 0.92; ctx.fill();
    ctx.restore();
  });
}
/** A lawn path to the front door for a finished house. */
export function drawPath(ctx, v, house) {
  inView(ctx, v, () => {
    const x = house.door.x;
    ctx.fillStyle = tex(ctx, 'gravel'); ctx.globalAlpha = 0.9;
    ctx.beginPath(); ctx.moveTo(x - 0.15, GROUND); ctx.lineTo(x + 1.15, GROUND); ctx.lineTo(x + 1.6, GROUND + 3); ctx.lineTo(x - 0.6, GROUND + 3); ctx.closePath(); ctx.fill();
    ctx.globalAlpha = 1;
  });
}

/** A picture of the house that is only redrawn when its key changes. */
export function layerCache() {
  let c = null; let key = '';
  return (ctx, v, k, box, paint) => {
    const dpr = app.dpr; const w = Math.ceil(box.w * v.s * dpr); const h = Math.ceil(box.h * v.s * dpr);
    const kk = `${k}|${w}|${h}`;
    if (kk !== key) {
      if (!c) c = document.createElement('canvas');
      c.width = Math.max(1, w); c.height = Math.max(1, h); key = kk;
      const x = c.getContext('2d'); x.setTransform(v.s * dpr, 0, 0, v.s * dpr, -box.x * v.s * dpr, -box.y * v.s * dpr);
      paint(x);
    }
    ctx.drawImage(c, v.ox + box.x * v.s, v.oy + box.y * v.s, w / dpr, h / dpr);
  };
}

/** How high a piece of furniture sits in its room (metres, y up). */
export const furnitureY = (r, f) => (f.mount === 'ceiling' ? r.y1 : f.mount === 'wall' ? r.y0 + 1.75 : f.mount === 'rug' ? r.y0 + 0.08 : r.y0 + 0.3);
const ORDER = { rug: 0, wall: 1, floor: 2, ceiling: 3 };
/** All the furniture of a house, drawn into the dollhouse view. */
export function drawFurnitureIn(ctx, house, prog, { skip = null, lit = false } = {}) {
  const rs = rooms(house);
  (prog.furniture || []).map((it) => ({ it, f: furnitureById(it.id) })).filter((q) => q.f && q.it !== skip)
    .sort((a, b) => ORDER[a.f.mount] - ORDER[b.f.mount])
    .forEach(({ it, f }) => {
      const r = rs.find((x) => x.id === it.room); if (!r) return;
      ctx.save(); ctx.translate(it.x, -furnitureY(r, f)); drawFurniture(ctx, it.id, it.color, { lit }); ctx.restore();
    });
}
