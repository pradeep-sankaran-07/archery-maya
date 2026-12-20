// Speech bubbles, thought clouds, shouts, caption boxes and sound words.
// They size themselves around the words and point at whoever is talking.
import { INK, PAPER } from '../art/lineart.js';

let mctx = null; const m = () => (mctx = mctx || document.createElement('canvas').getContext('2d'));
const FONT = (s) => `700 ${s}px "Comic Neue", "Comic Sans MS", sans-serif`;
export const STYLES = [
  { id: 'speech', name: 'Talk' }, { id: 'think', name: 'Think' }, { id: 'shout', name: 'Shout' }, { id: 'whisper', name: 'Whisper' },
];
export const SFX_WORDS = ['POW!', 'WOOF!', 'SPLASH!', 'BOOM!', 'ZOOM!', 'WOW!', 'HA HA!', 'OOPS!', 'CRASH!', 'YAY!', 'ROAR!', 'MEOW!', 'BZZZ', 'DING!', 'ZZZ...', 'WHOOSH!'];
export const SFX_COLOURS = ['#ffc94a', '#ff5a5f', '#4a90e2', '#4caf50', '#ff7eb3', '#ffffff'];
export const CAPTIONS = ['Meanwhile...', 'The next day...', 'Later...', 'Suddenly...', 'Once upon a time...', 'At last...', 'That night...', 'Five minutes later...'];

function lines(ctx, text, maxW) {
  const words = String(text || '').toUpperCase().split(/\s+/).filter(Boolean); const out = []; let line = '';
  for (const w of words) { const t = line ? `${line} ${w}` : w; if (ctx.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t; }
  if (line) out.push(line); return out.length ? out : [''];
}
/** Size of a bubble from its words: { w, h, lines, size } */
export function layoutBubble(b) {
  const ctx = m();
  if (b.style === 'sfx') { const size = 92 * (b.s || 1); ctx.font = `${size}px Bangers, Impact, sans-serif`; const w = ctx.measureText(b.text).width + 40; return { w, h: size * 1.15, lines: [b.text], size }; }
  const k = b.k || 1; // bigger lettering (the ready-made books use it, for reading on a phone)
  const size = (b.style === 'caption' ? 30 : b.style === 'whisper' ? 28 : 33) * k; ctx.font = FONT(size);
  const maxW = (b.style === 'caption' ? 420 : 300) * Math.min(k, 1.05) * (b.wide ? 1.4 : 1); const ls = lines(ctx, b.text, maxW);
  const tw = Math.max(...ls.map((l) => ctx.measureText(l).width), 60); const th = ls.length * size * 1.15;
  const pad = (b.style === 'caption' ? [22, 14] : b.style === 'shout' ? [56, 44] : b.style === 'think' ? [52, 40] : [42, 30]).map((v) => v * Math.min(k, 1.1));
  // big oval bubbles need extra room so the corners of the words stay inside the oval
  const oval = k > 1 && b.style !== 'caption' ? [1.14, 1.1] : [1, 1];
  return { w: tw * oval[0] + pad[0] * 2, h: th * oval[1] + pad[1] * 2, lines: ls, size };
}
function tailPoint(b, L, target) {
  // the point on the bubble's edge facing the speaker
  const dx = target[0] - b.x; const dy = target[1] - b.y; const ax = L.w / 2; const ay = L.h / 2;
  const k = 1 / Math.sqrt((dx * dx) / (ax * ax) + (dy * dy) / (ay * ay) || 1);
  return [b.x + dx * k * 0.92, b.y + dy * k * 0.92];
}
export function drawBubble(ctx, b, target, { glow = false } = {}) {
  const L = layoutBubble(b); ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  if (b.style === 'sfx') {
    ctx.translate(b.x, b.y); ctx.rotate(-0.08); ctx.font = `${L.size}px Bangers, Impact, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    // a burst behind the word
    ctx.beginPath(); const n = 18; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; const r = i % 2 ? 0.42 : 0.62; ctx.lineTo(Math.cos(a) * L.w * r, Math.sin(a) * L.h * r * 1.1); } ctx.closePath();
    ctx.fillStyle = PAPER; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
    ctx.lineWidth = L.size * 0.16; ctx.strokeText(b.text, 0, 4); ctx.fillStyle = b.colour || '#ffc94a'; ctx.fillText(b.text, 0, 4);
    ctx.restore(); return;
  }
  const x0 = b.x - L.w / 2; const y0 = b.y - L.h / 2;
  const path = new Path2D();
  if (b.style === 'caption') { path.rect(x0, y0, L.w, L.h); }
  else if (b.style === 'shout') { const n = 22; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; const r = i % 2 ? 0.86 : 1.06; const px = b.x + Math.cos(a) * (L.w / 2) * r; const py = b.y + Math.sin(a) * (L.h / 2) * r; if (i) path.lineTo(px, py); else path.moveTo(px, py); } path.closePath(); }
  else if (b.style === 'think') { const n = 11; for (let i = 0; i < n; i++) { const a0 = (i / n) * Math.PI * 2; const a1 = ((i + 1) / n) * Math.PI * 2; const p0 = [b.x + Math.cos(a0) * L.w / 2, b.y + Math.sin(a0) * L.h / 2]; const p1 = [b.x + Math.cos(a1) * L.w / 2, b.y + Math.sin(a1) * L.h / 2]; const am = (a0 + a1) / 2; const c = [b.x + Math.cos(am) * L.w / 2 * 1.22, b.y + Math.sin(am) * L.h / 2 * 1.22]; if (!i) path.moveTo(...p0); path.quadraticCurveTo(c[0], c[1], p1[0], p1[1]); } path.closePath(); }
  else path.ellipse(b.x, b.y, L.w / 2, L.h / 2, 0, 0, Math.PI * 2);
  let tail = null;
  if (target && b.style !== 'caption') {
    const e = tailPoint(b, L, target); const d = Math.hypot(target[0] - e[0], target[1] - e[1]);
    const len = Math.max(0, d - 26); const ux = (target[0] - e[0]) / (d || 1); const uy = (target[1] - e[1]) / (d || 1);
    const tip = [e[0] + ux * len, e[1] + uy * len];
    if (b.style === 'think') tail = { think: true, e, tip };
    else { const nx = -uy; const ny = ux; const wdt = b.style === 'whisper' ? 14 : 22; const base = [b.x + (e[0] - b.x) * 0.8, b.y + (e[1] - b.y) * 0.8]; tail = new Path2D(); tail.moveTo(base[0] + nx * wdt, base[1] + ny * wdt); tail.quadraticCurveTo(e[0] + ux * len * 0.5, e[1] + uy * len * 0.5, tip[0], tip[1]); tail.quadraticCurveTo(e[0] + ux * len * 0.4 + nx * 6, e[1] + uy * len * 0.4 + ny * 6, base[0] - nx * wdt, base[1] - ny * wdt); tail.closePath(); }
  }
  if (glow) { ctx.save(); ctx.shadowColor = '#ffd23f'; ctx.shadowBlur = 30; ctx.fillStyle = '#ffd23f'; ctx.fill(path); ctx.restore(); }
  ctx.fillStyle = b.style === 'caption' ? '#fff6c9' : PAPER; ctx.strokeStyle = INK; ctx.lineWidth = b.style === 'shout' ? 5 : 4.5;
  if (b.style === 'whisper') ctx.setLineDash([12, 9]);
  if (tail && !tail.think) { ctx.fill(tail); ctx.stroke(tail); }
  ctx.fill(path); ctx.stroke(path);
  if (tail && !tail.think) { ctx.save(); ctx.clip(path); ctx.fill(tail); ctx.restore(); }
  ctx.setLineDash([]);
  if (tail && tail.think) for (let i = 0; i < 3; i++) { const t = 0.3 + i * 0.3; const r = 16 - i * 5; const px = tail.e[0] + (tail.tip[0] - tail.e[0]) * t; const py = tail.e[1] + (tail.tip[1] - tail.e[1]) * t; ctx.beginPath(); ctx.ellipse(px, py, r, r * 0.8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
  ctx.fillStyle = INK; ctx.font = FONT(L.size); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  L.lines.forEach((ln, i) => ctx.fillText(ln, b.x, b.y + (i - (L.lines.length - 1) / 2) * L.size * 1.15 + 2));
  if (b.rec) { ctx.save(); ctx.fillStyle = '#e0563c'; ctx.beginPath(); ctx.arc(x0 + L.w - 18, y0 + 18, 9, 0, 7); ctx.fill(); ctx.restore(); }
  ctx.restore();
}
