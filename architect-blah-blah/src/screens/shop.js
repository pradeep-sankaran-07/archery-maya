// The builders' merchant. The shopping list comes from the blueprint; the
// player fills the trolley (tap or drag), picks styles and colours, and pays.
// Also the quick phone order for the inside kit.
import { app } from '../app.js';
import { state, game, save, spend, loanFor, checkWishes, setPhase } from '../state.js';
import {
  AISLES, PRODUCTS, productById, shoppingList, needName, DOOR_PRICE, WIN_PRICE, BRICK_NAMES, BOARD_NAMES, DOOR_NAMES,
  insideKit, FLOORINGS, charById, placeById, kr,
} from '../data.js';
import { panel, showTop, say, el, IC, esc, icon, modal, draggable, toast } from '../ui.js';
import { sfx } from '../audio.js';
import { advance } from '../flow.js';
import { drawBackdrop } from '../art/scenery.js';
import { drawExterior, fullProgress, geo, GROUND, DOOR_STYLES, DOOR_COLORS, WIN_STYLES, ROOF_KINDS, rooms } from '../art/house.js';
import { tex, BRICK_COLORS, BOARD_COLORS } from '../art/textures.js';

function drawPreview(canvas, house, placeId) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = canvas.clientWidth || 120; const h = canvas.clientHeight || 76;
  canvas.width = w * dpr; canvas.height = h * dpr;
  const ctx = canvas.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  drawBackdrop(ctx, placeId, w, h, h * 0.7, 0, 0);
  const g = geo(house); const s = Math.min((w - 8) / (g.w + 3.4), (h - 6) / (g.peak + 1.2));
  ctx.save(); ctx.translate((w - (g.w + 2.4) * s) / 2, h - 0.5 * s - 2); ctx.scale(s, s);
  ctx.fillStyle = tex(ctx, 'grass'); ctx.fillRect(-10, GROUND, 40, 3);
  drawExterior(ctx, house, fullProgress(house)); ctx.restore();
}

app.register('shop', () => {
  const g = game(); const S = state(); const place = placeById(g.place);
  showTop('shop');
  const needs = shoppingList(g.house);
  const cart = {}; // need -> { id, qty, price, opts }
  const choice = { wallColor: g.house.wallColor || 'red', roof: null, doorStyle: 'panel', doorColor: DOOR_COLORS[0], winStyle: 'white' };
  let aisle = 'found'; let paid = false;

  const p = panel(`
    <div class="shop-head"><h1>Builders' shop</h1><canvas id="sh-prev"></canvas></div>
    <div class="shop-main"><div class="shop-list" id="sh-list"></div>
      <div class="shop-shelves"><div class="aisles" id="sh-aisles"></div><div class="shelf" id="sh-shelf"></div></div></div>
    <div class="trolley"><div class="cart" id="sh-cart"></div><div class="total" id="sh-total"></div><button class="btn primary" id="sh-pay">Pay ${IC.next}</button></div>`, 'shop');
  const $ = (q) => p.querySelector(q);
  const houseNow = () => ({ ...g.house, wallColor: choice.wallColor, roof: choice.roof || 'clay', doorStyle: choice.doorStyle, doorColor: choice.doorColor, winStyle: choice.winStyle });
  const preview = () => drawPreview($('#sh-prev'), houseNow(), place.id);
  const need = (n) => needs.find((x) => x.need === n);
  const unitPrice = (prod) => (prod.id === 'door' ? DOOR_PRICE[choice.doorStyle] : prod.id === 'window' ? WIN_PRICE[choice.winStyle] : prod.price);
  const total = () => Object.values(cart).reduce((a, c) => a + c.price * c.qty, 0);
  const missing = () => needs.filter((n) => !cart[n.need]);
  const iconOpts = (prod) => (prod.id === 'bricks' || prod.id === 'cladding' ? { color: choice.wallColor } : prod.id === 'door' ? { style: choice.doorStyle, color: choice.doorColor } : prod.id === 'window' ? { style: choice.winStyle } : {});

  function render() {
    const next = missing()[0];
    $('#sh-list').innerHTML = `<h2>Shopping list</h2>${needs.map((n) => `<button class="need ${cart[n.need] ? 'ok' : ''} ${next && next.need === n.need ? 'next' : ''}" data-n="${n.need}"><i>${cart[n.need] ? '✓' : ''}</i><span><b>${n.qty} ×</b> ${esc(needName(n.need).replace(/^a /, ''))}<small>${esc(n.why)}</small></span></button>`).join('')}`;
    $('#sh-aisles').innerHTML = AISLES.map((a) => `<button class="${a.id === aisle ? 'on' : ''} ${missing().some((n) => PRODUCTS.some((pr) => pr.need === n.need && pr.aisle === a.id)) ? 'todo' : ''}" data-a="${a.id}">${esc(a.name)}</button>`).join('');
    const shelf = $('#sh-shelf'); shelf.innerHTML = '';
    PRODUCTS.filter((pr) => pr.aisle === aisle).forEach((pr) => {
      const n = need(pr.need); const inCart = cart[pr.need] && cart[pr.need].id === pr.id;
      const up = unitPrice(pr);
      const card = el(`<button class="prod ${inCart ? 'in' : ''} ${!n ? 'no' : ''} ${next && n && next.need === pr.need && !inCart ? 'next' : ''}">
        ${n ? `<span class="qty">${n.qty} ×</span>` : ''}${icon(pr.id, 78, iconOpts(pr))}<b>${esc(pr.name)}</b><small>${up} kr a ${esc(pr.unit)}</small>${n ? `<span class="tag">${up * n.qty} kr</span>` : '<small>not on your list</small>'}</button>`);
      draggable(card, {
        ghost: () => el(`<div>${icon(pr.id, 78, iconOpts(pr))}</div>`), lift: 30,
        onMove: (x, y) => { $('#sh-cart').classList.toggle('over', overCart(x, y)); },
        onDrop: (x, y, cancelled) => { $('#sh-cart').classList.remove('over'); if (!cancelled && overCart(x, y)) choose(pr); },
        onTap: () => choose(pr),
      });
      shelf.appendChild(card);
    });
    const c = $('#sh-cart');
    c.innerHTML = Object.keys(cart).length ? '' : '<span class="empty">Tap or drag things into the trolley</span>';
    Object.entries(cart).forEach(([nd, it]) => {
      const b = el(`<button aria-label="Put back">${icon(it.id, 44, iconOpts(productById(it.id)))}</button>`);
      b.onclick = () => { delete cart[nd]; if (nd === 'roofing') choice.roof = null; sfx('tap'); render(); };
      c.appendChild(b);
    });
    const t = total(); const over = t > S.money;
    $('#sh-total').className = `total ${over ? 'over' : ''}`;
    $('#sh-total').innerHTML = `${t} kr<small>${over ? `you have ${Math.round(S.money)} kr` : `of your ${Math.round(S.money)} kr`}</small>`;
    $('#sh-pay').classList.toggle('hot', !missing().length);
    p.querySelectorAll('.need').forEach((b) => { b.onclick = () => { const n = need(b.dataset.n); const pr = PRODUCTS.find((x) => x.need === n.need); aisle = pr.aisle; sfx('tap'); render(); say(`${n.qty} ${needName(n.need).replace(/^a /, '')}, ${n.why}.`); }; });
    p.querySelectorAll('.aisles button').forEach((b) => { b.onclick = () => { aisle = b.dataset.a; sfx('tap'); render(); }; });
    preview();
  }
  const overCart = (x, y) => { const r = p.querySelector('.trolley').getBoundingClientRect(); return y > r.top - 30 && x > r.left && x < r.right; };

  function put(pr) {
    const n = need(pr.need);
    cart[pr.need] = { id: pr.id, qty: n.qty, price: unitPrice(pr) };
    if (pr.sets) Object.assign(choice, pr.sets);
    sfx('drop'); setTimeout(() => sfx('coin'), 120);
    const rest = missing();
    if (!rest.length) say('That is everything on the list! Press Pay.');
    else {
      const nx = PRODUCTS.find((x) => x.need === rest[0].need);
      if (nx.aisle !== aisle && !rest.some((r) => PRODUCTS.some((x) => x.need === r.need && x.aisle === aisle))) { aisle = nx.aisle; }
      say(`${pr.fact} Next: ${needName(rest[0].need)}.`);
    }
    render();
  }
  function choose(pr) {
    const n = need(pr.need);
    if (!n) { sfx('nope'); say(pr.need === 'bricks' || pr.need === 'mortar' ? 'Your plan says timber walls. You do not need that.' : pr.need === 'joists' ? 'Floor beams are only for houses with two floors.' : 'Your plan says brick walls. You do not need that.'); return; }
    if (pr.pick) { picker(pr, () => put(pr)); return; }
    if (cart[pr.need] && cart[pr.need].id === pr.id) { delete cart[pr.need]; if (pr.need === 'roofing') choice.roof = null; sfx('tap'); render(); return; }
    put(pr);
  }

  // ── style and colour pickers ──
  function picker(pr, done) {
    const isWall = pr.pick === 'brickColor' || pr.pick === 'boardColor';
    const m = modal('', { cls: 'pick' });
    const draw = () => {
      let body = '';
      if (isWall) {
        const names = pr.pick === 'brickColor' ? BRICK_NAMES : BOARD_NAMES;
        const cols = pr.pick === 'brickColor' ? BRICK_COLORS : BOARD_COLORS;
        body = `<h2>Which colour?</h2><div class="opts">${Object.keys(names).filter((k) => cols[k]).map((k) => `<button class="opt ${choice.wallColor === k ? 'sel' : ''}" data-k="wallColor" data-v="${k}">${icon(pr.id, 64, { color: k })}${names[k]}</button>`).join('')}</div>`;
      } else if (pr.pick === 'door') {
        body = `<h2>Pick your front door</h2><div class="opt-label">Style</div><div class="opts">${DOOR_STYLES.map((s) => `<button class="opt ${choice.doorStyle === s ? 'sel' : ''}" data-k="doorStyle" data-v="${s}">${icon('door', 64, { style: s, color: choice.doorColor })}${DOOR_NAMES[s]}<small>${DOOR_PRICE[s]} kr</small></button>`).join('')}</div>
          <div class="opt-label">Colour</div><div class="swatches">${DOOR_COLORS.map((c) => `<button class="swatch ${choice.doorColor === c ? 'sel' : ''}" data-k="doorColor" data-v="${c}" style="background:${c}"></button>`).join('')}</div>`;
      } else {
        const n = need('windows');
        body = `<h2>Pick your window frames</h2><div class="opts">${Object.entries(WIN_STYLES).map(([s, w]) => `<button class="opt ${choice.winStyle === s ? 'sel' : ''}" data-k="winStyle" data-v="${s}">${icon('window', 64, { style: s })}${esc(w.name.replace(' frames', ''))}<small>${WIN_PRICE[s] * n.qty} kr for ${n.qty}</small></button>`).join('')}</div>`;
      }
      m.root.querySelector('.modal').innerHTML = `${body}<canvas class="preview" style="width:220px;height:130px"></canvas><button class="btn primary" id="pk-ok">Into the trolley ${IC.next}</button>`;
      drawPreview(m.root.querySelector('canvas'), houseNow(), place.id);
      m.root.querySelectorAll('[data-k]').forEach((b) => { b.onclick = () => { choice[b.dataset.k] = b.dataset.v; sfx('tap'); draw(); }; });
      m.root.querySelector('#pk-ok').onclick = () => { m.close(); done(); };
    };
    draw();
  }

  // ── paying ──
  function pay() {
    if (paid) return;
    const miss = missing();
    if (miss.length) { stillNeed(miss[0]); return; }
    const t = total();
    if (t > S.money) { tooDear(t); return; }
    paid = true;
    spend(t); sfx('till');
    g.inv = {}; Object.entries(cart).forEach(([nd, it]) => { g.inv[nd] = it.qty; });
    g.house = houseNow(); setPhase('crew'); checkWishes();
    const m = modal(`<h2>Paid!</h2><p>${kr(t)} for everything on the list. The lorry will bring it to your plot.</p>
      <div class="bom">${Object.entries(cart).map(([nd, it]) => `<div>${icon(it.id, 40, iconOpts(productById(it.id)))}<span><b>${it.qty} ×</b>${esc(needName(nd).replace(/^a /, ''))}</span></div>`).join('')}</div>
      <button class="btn primary big" id="sh-go">To the building site ${IC.next}</button>`);
    m.root.querySelector('#sh-go').onclick = () => { sfx('tap'); m.close(); advance('crew'); };
    say('All paid. The lorry will bring everything to your plot.');
  }
  function stillNeed(n) {
    sfx('ask');
    const opts = PRODUCTS.filter((pr) => pr.need === n.need);
    const m = modal(`<h2>You still need ${esc(needName(n.need))}</h2><p>${n.qty} × ${esc(needName(n.need).replace(/^a /, ''))}, ${esc(n.why)}. ${opts.length > 1 ? 'Pick one:' : ''}</p>
      <div class="opts">${opts.map((pr) => `<button class="opt" data-id="${pr.id}">${icon(pr.id, 64, iconOpts(pr))}${esc(pr.name)}<small>${unitPrice(pr) * n.qty} kr</small></button>`).join('')}</div>
      <button class="btn" id="sn-no">I will find it myself</button>`, { small: true });
    m.root.querySelectorAll('.opt').forEach((b) => { b.onclick = () => { m.close(); const pr = productById(b.dataset.id); aisle = pr.aisle; if (pr.pick) picker(pr, () => { put(pr); }); else put(pr); }; });
    m.root.querySelector('#sn-no').onclick = () => { m.close(); aisle = opts[0].aisle; render(); };
    say(`Wait! You still need ${needName(n.need)}, ${n.why}.${opts.length > 1 ? ' Here are your choices.' : ''}`);
  }
  function cheapest() {
    const c = { ...cart };
    if (c.roofing) c.roofing = { ...c.roofing, id: 'tiles_metal', price: 5 };
    if (c.door) c.door = { ...c.door, price: DOOR_PRICE.panel };
    if (c.windows) c.windows = { ...c.windows, price: WIN_PRICE.white };
    return c;
  }
  function tooDear(t) {
    sfx('nope');
    const cheap = Object.values(cheapest()).reduce((a, c) => a + c.price * c.qty, 0);
    const m = modal(`<h2>Too much!</h2><p>The trolley costs <b>${t} kr</b> but you have <b>${Math.round(S.money)} kr</b>.</p><p>A plain door, white windows and a metal roof cost less.</p>
      <div class="row gap"><button class="btn" id="td-me">I will change it</button><button class="btn primary" id="td-auto">Make it cheaper</button></div>`, { small: true });
    m.root.querySelector('#td-me').onclick = () => { m.close(); aisle = 'open'; render(); };
    m.root.querySelector('#td-auto').onclick = () => {
      m.close();
      if (cart.roofing) { cart.roofing.id = 'tiles_metal'; cart.roofing.price = 5; choice.roof = 'metal'; }
      choice.doorStyle = choice.doorStyle === 'plank' ? 'plank' : 'panel'; if (cart.door) cart.door.price = DOOR_PRICE[choice.doorStyle];
      choice.winStyle = 'white'; if (cart.windows) cart.windows.price = WIN_PRICE.white;
      if (cheap > S.money) { const lent = loanFor(cheap); if (lent) toast(`The bank lends you ${lent} kr`); }
      render(); say('Done. Same house, smaller bill.');
    };
    say('That is too much money. Shall I swap in cheaper things?');
  }
  $('#sh-pay').onclick = pay;

  render();
  say(`Welcome to the builders' shop. Your plan tells you what to buy. Tap each thing on the list to put it in the trolley.`);
  window.addEventListener('resize', preview);
  return {
    draw(ctx, W, H) { ctx.fillStyle = '#20272d'; ctx.fillRect(0, 0, W, H); },
    destroy() { window.removeEventListener('resize', preview); },
  };
});

// ── the inside kit: a quick phone order ───────────────────────
app.register('kit', () => {
  const g = game(); const S = state();
  showTop('inside');
  const kit = insideKit(g.house); const n = rooms(g.house).length;
  let floor = g.house.floorKind || 'wood';
  const p = panel('', 'dim center');
  const total = () => kit.reduce((a, k) => a + k.price * k.qty, 0) + FLOORINGS.find((f) => f.id === floor).price * n;
  function render() {
    p.innerHTML = `<h1>Order the inside kit<small>The house is dry. Now we can work inside.</small></h1>
      <div class="modal kitbox" style="animation:none">
        <div class="kit">${kit.map((k) => `<div>${icon(k.icon, 44)}<span>${k.qty} × ${esc(k.name)}<small>${esc(k.why)}</small></span><b>${k.price * k.qty} kr</b></div>`).join('')}</div>
        <div class="kitside"><div class="opt-label">Choose the floors (${n} rooms)</div>
        <div class="opts">${FLOORINGS.map((f) => `<button class="opt ${floor === f.id ? 'sel' : ''}" data-f="${f.id}">${icon(f.icon, 64)}${esc(f.name)}<small>${f.price * n} kr</small></button>`).join('')}</div>
        <button class="btn primary big" id="kit-go">Order · ${total()} kr ${IC.next}</button></div>
      </div>`;
    p.querySelectorAll('[data-f]').forEach((b) => { b.onclick = () => { floor = b.dataset.f; sfx('tap'); render(); }; });
    p.querySelector('#kit-go').onclick = () => {
      const t = total(); const lent = loanFor(t); if (lent) toast(`The bank lends you ${lent} kr`);
      spend(t); sfx('till');
      kit.forEach((k) => { g.inv[k.id] = k.qty; }); g.inv.flooring = n;
      g.house.floorKind = floor; g.job = 0; g.vanDue = true; save();
      advance('inside');
    };
  }
  render();
  say(`The house is weather-tight, so now we can work inside. ${charById(g.helpers[0] || S.me).name} phones in the order. You choose the floors.`);
  return { draw(ctx, W, H, t) { drawBackdrop(ctx, g.place, W, H, Math.round(H * 0.6), 0, t); } };
});
void ROOF_KINDS;
