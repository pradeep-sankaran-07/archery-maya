// The sticker book and the trophy shelf.
import { app } from '../app.js';
import { state } from '../db.js';
import { el, esc, say, showTop, setHelp } from '../ui.js';
import { STICKERS, TROPHIES, UNLOCKS, nextUnlock } from '../data/rewards.js';

app.register('stickers', () => {
  const S = state(); showTop({ title: 'Stickers and trophies' }); setHelp(null);
  const n = Object.keys(S.stickers).length; const nu = nextUnlock();
  const p = el(`<div class="screen dim stickerbook"><h1>My sticker book<small>${n} of ${STICKERS.length} stickers${nu ? ` · ${nu.at - n} more for ${esc(nu.name)}` : ' · everything unlocked!'}</small></h1>
    <div class="stickgrid">${STICKERS.map((s) => `<div class="sticker ${S.stickers[s.id] ? 'have' : ''}"><div class="st-disc">${S.stickers[s.id] ? s.emoji : '?'}</div><b>${S.stickers[s.id] ? esc(s.name) : '???'}</b><small>${esc(s.how)}</small></div>`).join('')}</div>
    <h2 class="sub">Trophy shelf</h2><div class="trophies">${TROPHIES.map((t) => `<div class="trophy ${S.trophies[t.id] ? 'have' : ''}"><i>${S.trophies[t.id] ? t.emoji : '🔒'}</i><b>${esc(t.name)}</b><small>${esc(t.how)}</small></div>`).join('')}</div>
    <h2 class="sub">Stickers unlock</h2><div class="unlocks">${UNLOCKS.map((u) => `<div class="unlock ${n >= u.at ? 'have' : ''}"><b>${u.at}</b><span>${esc(u.name)}</span></div>`).join('')}</div></div>`);
  app.stage.appendChild(p);
  say(n ? `You have ${n} stickers and ${Object.keys(S.trophies).length} trophies!` : 'Make pages to win stickers. You can stick them on your pages!');
  return {};
});
