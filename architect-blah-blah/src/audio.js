// Sounds are made with Web Audio (no files). The guide speaks with the
// browser's built-in voice. Nothing in the game waits for speech to finish.
import { settings } from './state.js';

let ctx = null; let master = null; let noiseBuf = null;

export function unlockAudio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ctx.state === 'suspended') ctx.resume();
  // iOS only lets speech start from a tap: say nothing once to unlock it.
  if (!unlockAudio.spoke && 'speechSynthesis' in window) {
    unlockAudio.spoke = true;
    try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } catch { /* ignore */ }
  }
}

const on = () => ctx && settings().sound;

function tone(freq, dur = 0.15, type = 'sine', vol = 0.3, { delay = 0, sweep = 0, attack = 0.01 } = {}) {
  if (!on()) return;
  const t0 = ctx.currentTime + delay;
  const o = ctx.createOscillator(); const g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t0);
  if (sweep) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + sweep), t0 + dur);
  g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(vol, t0 + attack); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + dur + 0.05);
}
function noise(dur = 0.2, vol = 0.2, { type = 'bandpass', freq = 1000, q = 1, delay = 0, sweepTo = 0 } = {}) {
  if (!on()) return;
  const t0 = ctx.currentTime + delay;
  const src = ctx.createBufferSource(); src.buffer = noiseBuf;
  const f = ctx.createBiquadFilter(); f.type = type; f.frequency.setValueAtTime(freq, t0); f.Q.value = q;
  if (sweepTo) f.frequency.exponentialRampToValueAtTime(sweepTo, t0 + dur);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(vol, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(f); f.connect(g); g.connect(master); src.start(t0); src.stop(t0 + dur + 0.05);
}
const N = (m) => 440 * Math.pow(2, (m - 69) / 12);
const seq = (notes, step, type = 'triangle', vol = 0.22, len = 0.9) => notes.forEach((m, i) => { if (m > 0) tone(N(m), step * len * (i === notes.length - 1 ? 3 : 1), type, vol, { delay: i * step }); });

export const SFX = {
  tap() { tone(520, 0.05, 'sine', 0.16); },
  pick() { tone(440, 0.07, 'triangle', 0.18, { sweep: 220 }); },
  drop() { noise(0.08, 0.25, { type: 'lowpass', freq: 500 }); tone(140, 0.1, 'sine', 0.3, { sweep: -60 }); },
  nope() { tone(300, 0.14, 'sine', 0.2, { sweep: -40 }); tone(250, 0.2, 'sine', 0.18, { delay: 0.14, sweep: -30 }); },
  // building noises
  dig() { noise(0.22, 0.3, { freq: 900, q: 0.6, sweepTo: 300 }); },
  pour() { noise(0.7, 0.22, { type: 'lowpass', freq: 700, sweepTo: 250 }); },
  brick() { noise(0.05, 0.3, { freq: 1800, q: 2 }); tone(180, 0.07, 'triangle', 0.25, { sweep: -50 }); noise(0.12, 0.1, { type: 'highpass', freq: 3000, delay: 0.06 }); },
  hammer() { [0, 0.16, 0.32].forEach((d) => { noise(0.04, 0.35, { freq: 2400, q: 3, delay: d }); tone(240, 0.06, 'square', 0.12, { delay: d, sweep: -80 }); }); },
  tile() { noise(0.05, 0.25, { freq: 3200, q: 4 }); tone(900, 0.05, 'triangle', 0.12); noise(0.05, 0.2, { freq: 2800, q: 4, delay: 0.09 }); },
  click() { tone(700, 0.04, 'square', 0.12); tone(1050, 0.06, 'square', 0.1, { delay: 0.05 }); },
  thud() { tone(110, 0.14, 'sine', 0.4, { sweep: -50 }); noise(0.1, 0.15, { type: 'lowpass', freq: 400 }); },
  paint() { noise(0.3, 0.12, { freq: 1400, q: 0.7, sweepTo: 2200 }); },
  saw() { for (let i = 0; i < 4; i++) noise(0.11, 0.18, { freq: 1500 + (i % 2) * 500, q: 1.2, delay: i * 0.13 }); },
  knock() { [0, 0.14].forEach((d) => { tone(170, 0.07, 'sine', 0.45, { delay: d, sweep: -40 }); noise(0.03, 0.2, { freq: 900, delay: d }); }); },
  water() { noise(0.9, 0.16, { freq: 2600, q: 0.8, sweepTo: 1800 }); },
  lights() { tone(1200, 0.05, 'square', 0.1); seq([76, 83, 88], 0.07, 'sine', 0.18); },
  rain() { noise(2.2, 0.16, { type: 'highpass', freq: 3500 }); },
  truck() { tone(70, 0.9, 'sawtooth', 0.14, { sweep: 25 }); noise(0.9, 0.08, { type: 'lowpass', freq: 300 }); tone(520, 0.18, 'square', 0.1, { delay: 0.95 }); tone(520, 0.18, 'square', 0.1, { delay: 1.2 }); },
  pencil() { noise(0.25, 0.1, { freq: 4200, q: 1.5, sweepTo: 3200 }); },
  stamp() { tone(90, 0.2, 'sine', 0.55, { sweep: -40 }); noise(0.12, 0.3, { type: 'lowpass', freq: 600 }); },
  // rewards
  coin() { tone(1318, 0.07, 'square', 0.1); tone(1760, 0.22, 'square', 0.1, { delay: 0.07 }); },
  till() { noise(0.05, 0.2, { freq: 3000, q: 3 }); tone(1568, 0.1, 'sine', 0.2, { delay: 0.05 }); tone(2093, 0.4, 'sine', 0.2, { delay: 0.15 }); },
  star(i = 0) { tone(1318 + i * 220, 0.12, 'sine', 0.2); tone(1976 + i * 220, 0.18, 'sine', 0.12, { delay: 0.05 }); },
  good() { seq([72, 76, 79], 0.08, 'triangle', 0.24); },
  done() { seq([67, 72, 76, 79, 84], 0.09, 'triangle', 0.26); [2093, 2637, 3136].forEach((f, i) => tone(f, 0.2, 'sine', 0.07, { delay: 0.42 + i * 0.05 })); },
  sticker() { seq([79, 83, 86, 91], 0.07, 'sine', 0.22); noise(0.25, 0.08, { type: 'highpass', freq: 6000, delay: 0.25 }); },
  fanfare() { seq([60, 64, 67, 72, -1, 67, 72, 76], 0.13, 'triangle', 0.28); seq([48, 52, 55, 60, -1, 55, 60, 64], 0.13, 'sawtooth', 0.05); },
  whoosh() { noise(0.4, 0.2, { freq: 400, q: 0.8, sweepTo: 2400 }); },
  ask() { tone(660, 0.1, 'sine', 0.2); tone(880, 0.16, 'sine', 0.2, { delay: 0.11 }); },
  step() { noise(0.04, 0.08, { type: 'lowpass', freq: 500 }); },
};
export function sfx(name, ...a) { if (SFX[name]) SFX[name](...a); }

// ── voice ─────────────────────────────────────────────────────
let voice = null;
function pickVoice() {
  if (!('speechSynthesis' in window)) return null;
  const vs = speechSynthesis.getVoices().filter((v) => /^en/i.test(v.lang));
  if (!vs.length) return null;
  const pref = ['Samantha', 'Google UK English Female', 'Google US English', 'Karen', 'Moira', 'Tessa', 'Serena', 'Female', 'Zira', 'Aria', 'Jenny'];
  for (const p of pref) { const v = vs.find((x) => x.name.includes(p)); if (v) return v; }
  return vs[0];
}
if ('speechSynthesis' in window) { try { speechSynthesis.onvoiceschanged = () => { voice = pickVoice(); }; } catch { /* ignore */ } }

/** Say something out loud. `force` ignores the voice setting (the hear-again button). */
export function speak(text, { force = false, rate = 0.98, pitch = 1.05 } = {}) {
  if (!('speechSynthesis' in window)) return;
  if (!force && !settings().voice) return;
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(String(text).replace(/\bkr\b/g, 'kroner').replace(/\+/g, ' and '));
    voice = voice || pickVoice();
    if (voice) u.voice = voice;
    u.lang = voice ? voice.lang : 'en-GB'; u.rate = rate; u.pitch = pitch;
    speechSynthesis.speak(u);
  } catch { /* ignore */ }
}
export function hush() { try { if ('speechSynthesis' in window) speechSynthesis.cancel(); } catch { /* ignore */ } }
