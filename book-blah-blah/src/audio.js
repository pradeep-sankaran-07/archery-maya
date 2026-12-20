// Sounds are made with Web Audio (no files). The guide speaks with the
// browser's own voice; nothing waits for speech to finish. Maya's own
// recordings are played back with an <audio> element.
import { settings } from './db.js';
import { isNb } from './i18n/index.js';

let ctx = null; let master = null; let noiseBuf = null;
export function unlockAudio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ctx = new AC(); master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ctx.state === 'suspended') ctx.resume();
  if (!unlockAudio.spoke && 'speechSynthesis' in window) { unlockAudio.spoke = true; try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } catch { /* ignore */ } }
}
const on = () => ctx && settings().sound;
function tone(freq, dur = 0.15, type = 'sine', vol = 0.3, { delay = 0, sweep = 0, attack = 0.01 } = {}) {
  if (!on()) return; const t0 = ctx.currentTime + delay; const o = ctx.createOscillator(); const g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t0); if (sweep) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + sweep), t0 + dur);
  g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(vol, t0 + attack); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + dur + 0.05);
}
function noise(dur = 0.2, vol = 0.2, { type = 'bandpass', freq = 1000, q = 1, delay = 0, sweepTo = 0 } = {}) {
  if (!on()) return; const t0 = ctx.currentTime + delay; const src = ctx.createBufferSource(); src.buffer = noiseBuf;
  const f = ctx.createBiquadFilter(); f.type = type; f.frequency.setValueAtTime(freq, t0); f.Q.value = q; if (sweepTo) f.frequency.exponentialRampToValueAtTime(sweepTo, t0 + dur);
  const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(vol, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(f); f.connect(g); g.connect(master); src.start(t0); src.stop(t0 + dur + 0.05);
}
const N = (m) => 440 * Math.pow(2, (m - 69) / 12);
const seq = (notes, step, type = 'triangle', vol = 0.22) => notes.forEach((m, i) => { if (m > 0) tone(N(m), step * (i === notes.length - 1 ? 3 : 0.9), type, vol, { delay: i * step }); });
export const SFX = {
  tap() { tone(520, 0.05, 'sine', 0.16); },
  pick() { tone(440, 0.07, 'triangle', 0.18, { sweep: 220 }); },
  drop() { noise(0.06, 0.2, { type: 'lowpass', freq: 600 }); tone(180, 0.08, 'sine', 0.25, { sweep: -60 }); },
  nope() { tone(300, 0.14, 'sine', 0.2, { sweep: -40 }); tone(250, 0.2, 'sine', 0.18, { delay: 0.14, sweep: -30 }); },
  crayon() { noise(0.09, 0.05, { freq: 2600, q: 0.8 }); },
  pencil() { noise(0.12, 0.06, { freq: 4200, q: 1.5, sweepTo: 3200 }); },
  ting() { tone(1568, 0.12, 'sine', 0.16); tone(2349, 0.3, 'sine', 0.1, { delay: 0.06 }); noise(0.25, 0.05, { type: 'highpass', freq: 7000, delay: 0.04 }); },
  page() { noise(0.35, 0.18, { freq: 1200, q: 0.5, sweepTo: 400 }); noise(0.12, 0.1, { type: 'highpass', freq: 3000, delay: 0.25 }); },
  pop() { tone(660, 0.06, 'sine', 0.2, { sweep: 300 }); },
  stamp() { tone(90, 0.2, 'sine', 0.55, { sweep: -40 }); noise(0.12, 0.3, { type: 'lowpass', freq: 600 }); },
  ink() { noise(0.6, 0.08, { freq: 1600, q: 0.6, sweepTo: 600 }); },
  star(i = 0) { tone(1318 + i * 220, 0.12, 'sine', 0.2); tone(1976 + i * 220, 0.18, 'sine', 0.12, { delay: 0.05 }); },
  good() { seq([72, 76, 79], 0.08, 'triangle', 0.24); },
  done() { seq([67, 72, 76, 79, 84], 0.09, 'triangle', 0.26); [2093, 2637, 3136].forEach((f, i) => tone(f, 0.2, 'sine', 0.07, { delay: 0.42 + i * 0.05 })); },
  sticker() { seq([79, 83, 86, 91], 0.07, 'sine', 0.22); noise(0.25, 0.08, { type: 'highpass', freq: 6000, delay: 0.25 }); },
  fanfare() { seq([60, 64, 67, 72, -1, 67, 72, 76], 0.13, 'triangle', 0.28); seq([48, 52, 55, 60, -1, 55, 60, 64], 0.13, 'sawtooth', 0.05); },
  whoosh() { noise(0.4, 0.2, { freq: 400, q: 0.8, sweepTo: 2400 }); },
  rec() { tone(880, 0.1, 'sine', 0.2); },
};
export function sfx(name, ...a) { if (SFX[name]) SFX[name](...a); }

// ── voice ─────────────────────────────────────────────────────
let voices = []; let voicesLang = '';
const langRe = () => (isNb() ? /^(nb|no|nn)\b/i : /^en/i);
function loadVoices() { if ('speechSynthesis' in window) { voices = speechSynthesis.getVoices().filter((v) => langRe().test(v.lang)); voicesLang = isNb() ? 'nb' : 'en'; } }
const speechLang = () => (isNb() ? 'nb-NO' : 'en-GB');
if ('speechSynthesis' in window) { loadVoices(); try { speechSynthesis.onvoiceschanged = loadVoices; } catch { /* ignore */ } }
function guideVoice() {
  if (!voices.length || voicesLang !== (isNb() ? 'nb' : 'en')) loadVoices();
  const pref = isNb() ? ['Nora', 'Google norsk', 'Pernille', 'Iselin', 'Finn'] : ['Samantha', 'Google UK English Female', 'Karen', 'Moira', 'Tessa', 'Serena', 'Google US English', 'Female', 'Zira', 'Aria', 'Jenny'];
  for (const p of pref) { const v = voices.find((x) => x.name.includes(p)); if (v) return v; }
  return voices[0] || null;
}
/** A voice for a character: kids higher, grown-ups lower, grandparents slower; varied where the device has several voices. */
export function voiceFor(person) {
  if (!person) return { voice: guideVoice(), pitch: 1.05, rate: 0.98 };
  if (!voices.length || voicesLang !== (isNb() ? 'nb' : 'en')) loadVoices();
  const i = [...person.id].reduce((a, c) => a + c.charCodeAt(0), 0);
  const v = voices.length > 1 ? voices[i % voices.length] : guideVoice();
  if (person.body === 'dog') return { voice: v, pitch: 1.6, rate: 1.1 };
  if (person.body === 'cub' || person.body === 'cubm' || person.body === 'meerkat') return { voice: v, pitch: 1.4, rate: 1.08 };
  if (person.body === 'warthog') return { voice: v, pitch: 0.7, rate: 0.95 };
  if (person.body === 'baboon') return { voice: v, pitch: 0.8, rate: 0.85 };
  if (person.body === 'lion' || person.body === 'lioness') return { voice: v, pitch: 0.8, rate: 0.92 };
  if (person.body === 'kid' || person.body === 'baby') return { voice: v, pitch: 1.3 + (i % 3) * 0.08, rate: 1.0 };
  if (person.body === 'elder') return { voice: v, pitch: 0.85, rate: 0.85 };
  return { voice: v, pitch: 0.9 + (i % 3) * 0.06, rate: 0.95 };
}
/** Say something out loud. Returns a promise that resolves when it ends (or quickly if speech is off). */
export function speak(text, { force = false, who = null, interrupt = true } = {}) {
  return new Promise((res) => {
    if (!('speechSynthesis' in window) || (!force && !settings().voice) || !text) { res(); return; }
    try {
      if (interrupt) speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(String(text));
      const vv = voiceFor(who); if (vv.voice) { u.voice = vv.voice; u.lang = vv.voice.lang; } else u.lang = speechLang();
      u.pitch = vv.pitch; u.rate = vv.rate;
      let done = false; const fin = () => { if (!done) { done = true; res(); } };
      u.onend = fin; u.onerror = fin; setTimeout(fin, 900 + String(text).length * 110);
      speechSynthesis.speak(u);
    } catch { res(); }
  });
}
export function hush() { try { if ('speechSynthesis' in window) speechSynthesis.cancel(); } catch { /* ignore */ } stopClip(); }

let clip = null;
/** Play one of Maya's recordings (a Blob). Resolves when it ends. */
export function playBlob(blob) {
  return new Promise((res) => {
    stopClip(); if (!blob) { res(); return; }
    const url = URL.createObjectURL(blob); const a = new Audio(url); clip = a;
    const fin = () => { URL.revokeObjectURL(url); if (clip === a) clip = null; res(); };
    a.onended = fin; a.onerror = fin; a.play().catch(fin);
  });
}
export function stopClip() { if (clip) { try { clip.pause(); } catch { /* ignore */ } clip = null; } }

// ── recording Maya's voice ────────────────────────────────────
export const canRecord = () => !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
/** Start recording. Returns { stop(): Promise<Blob|null> }. */
export async function startRecording(maxMs = 8000) {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  const types = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/webm', 'audio/aac'];
  const type = types.find((t) => window.MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t));
  const rec = new MediaRecorder(stream, type ? { mimeType: type } : undefined); const chunks = [];
  rec.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };
  let resolve; const done = new Promise((r) => { resolve = r; });
  rec.onstop = () => { stream.getTracks().forEach((t) => t.stop()); resolve(chunks.length ? new Blob(chunks, { type: rec.mimeType || type || 'audio/webm' }) : null); };
  rec.start(); const timer = setTimeout(() => { if (rec.state !== 'inactive') rec.stop(); }, maxMs);
  return { stop() { clearTimeout(timer); if (rec.state !== 'inactive') rec.stop(); return done; }, done };
}
/** Speech to text, where the browser has it. Returns null when not available. */
export function listen() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition; if (!SR) return null;
  return new Promise((res) => {
    try {
      const r = new SR(); r.lang = speechLang(); r.interimResults = false; r.maxAlternatives = 1;
      let got = ''; r.onresult = (e) => { got = e.results[0][0].transcript; }; r.onend = () => res(got || ''); r.onerror = () => res('');
      r.start(); setTimeout(() => { try { r.stop(); } catch { /* ignore */ } }, 7000);
    } catch { res(''); }
  });
}
/** Speech to text with the words shown as they come. Returns { done: Promise<string>, stop() } or null. */
export function listenLive(onText) {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition; if (!SR) return null;
  let r = null;
  const done = new Promise((res) => {
    try {
      r = new SR(); r.lang = speechLang(); r.interimResults = true; r.continuous = false; r.maxAlternatives = 1; let text = '';
      r.onresult = (e) => { let t = ''; for (let i = 0; i < e.results.length; i++) t += e.results[i][0].transcript; text = t; onText(t); };
      r.onend = () => res(text.trim()); r.onerror = () => res(text.trim());
      r.start(); setTimeout(() => { try { r.stop(); } catch { /* ignore */ } }, 12000);
    } catch { res(''); }
  });
  return { done, stop() { try { r && r.stop(); } catch { /* ignore */ } } };
}
export const canListen = () => !!(window.SpeechRecognition || window.webkitSpeechRecognition);
