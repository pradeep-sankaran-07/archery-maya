// Agreeing the story before the first page: what kind of story (and where),
// who is in it, how long, and the title. Every screen has a default.
import { app } from '../app.js';
import { state, saveState, saveBook, uid, flush, bookById, getPage } from '../db.js';
import { el, esc, IC, say, showTop, modal } from '../ui.js';
import { sfx, speak } from '../audio.js';
import { tr, trT, isNb, NB_TITLE_WORDS } from '../i18n/index.js';
import { STORIES, storyById, fill, WORD_TILES } from '../data/stories.js';
import { worldById, allWorlds } from '../data/library.js';
import { personById } from '../art/people.js';
import { faceURL, pickPerson, authorName } from './common.js';
import { award } from '../data/rewards.js';
import { thumbURL } from '../art/lineart.js';
import { sceneArt } from '../art/scenes.js';

app.register('setup', (params = {}) => {
  const S = state(); showTop({ title: 'New comic book' });
  const seq = params.sequelOf ? bookById(params.sequelOf) : null;
  const pick = { story: seq ? seq.story : 'lostpet', world: seq ? seq.world : null, hero: seq ? seq.castIds.hero : S.me, friend: seq ? seq.castIds.friend : (S.me === 'lily' ? 'alya' : 'lily'), pet: seq ? seq.castIds.pet : 'benji', length: 4, title: '' };
  if (pick.friend === pick.hero) pick.friend = 'alya';
  let step = seq ? 3 : 0;
  const p = el('<div class="screen dim setup"></div>'); app.stage.appendChild(p);
  const nav = (back, next, nextLabel = 'Next') => `<div class="sticky-go">${back ? `<button class="btn" id="s-back">${IC.back}<span>Back</span></button>` : ''}<button class="btn primary big" id="s-next">${nextLabel} ${IC.next}</button></div>`;
  const dots = () => `<div class="dots">${[0, 1, 2, 3, 4].map((i) => `<i class="${i === step ? 'on' : i < step ? 'done' : ''}"></i>`).join('')}</div>`;
  function render() {
    if (step === 0) {
      p.innerHTML = `${dots()}<h1>What kind of story?</h1><div class="stories">${STORIES.map((s) => `<button class="story ${pick.story === s.id ? 'on' : ''}" data-s="${s.id}"><i>${s.emoji}</i><b>${esc(s.name)}</b><small>${esc(fill(s.blurb, names()))}</small></button>`).join('')}</div>
${nav(false, true)}`;
      p.querySelectorAll('[data-s]').forEach((b) => { b.onclick = () => { sfx('tap'); pick.story = b.dataset.s; pick.world = null; render(); const s = storyById(pick.story); speak(`${tr(s.name)}. ${fill(trT(s.blurb), names())}`); }; });
    } else if (step === 1) {
      const st = storyById(pick.story); const ws = st.worlds.length ? st.worlds : allWorlds().slice(0, 8).map((w) => w.id);
      if (!pick.world) pick.world = ws[0];
      p.innerHTML = `${dots()}<h1>Where does it happen?</h1><div class="worldchips" id="s-worlds"></div>${nav(true, true)}`;
      const wc = p.querySelector('#s-worlds');
      wc.innerHTML = ws.map((id) => { const w = worldById(id); if (!w) return ''; return `<button class="wchip ${pick.world === id ? 'on' : ''}" data-w="${id}"><img src="${thumbURL(`sc:${w.scenes[0]}`, sceneArt(w.scenes[0], 420, 300), 90)}" alt=""><b>${esc(w.name)}</b></button>`; }).join('') + '<button class="wchip more" id="s-more"><i>🌍</i><b>More places</b></button>';
      wc.querySelectorAll('[data-w]').forEach((b) => { b.onclick = () => { sfx('tap'); pick.world = b.dataset.w; render(); speak(tr(worldById(pick.world).name)); }; });
      p.querySelector('#s-more').onclick = () => morePlaces();
    } else if (step === 2) {
      p.innerHTML = `${dots()}<h1>Who is in it?<small>Tap someone to change them.</small></h1><div class="cast">${[['hero', 'The hero'], ['friend', 'A friend'], ['pet', 'A sidekick']].map(([k, label]) => `<button class="castslot" data-k="${k}"><small>${label}</small><img src="${faceURL(pick[k], 140)}" alt=""><b>${esc(personById(pick[k]).name)}</b><span class="chg">${IC.people} Change</span></button>`).join('')}</div>${nav(true, true)}`;
      p.querySelectorAll('[data-k]').forEach((b) => { b.onclick = async () => { sfx('tap'); const id = await pickPerson(b.dataset.k === 'hero' ? 'Who is the hero?' : b.dataset.k === 'friend' ? 'Who is the friend?' : 'Who is the sidekick?', { exclude: [pick.hero, pick.friend, pick.pet].filter((x) => x !== pick[b.dataset.k]) }); if (id) { pick[b.dataset.k] = id; render(); speak(personById(id).name); } }; });
    } else if (step === 3) {
      p.innerHTML = `${dots()}<h1>How long?</h1><div class="lengths">${[[4, 'Quick', 'About 15 minutes'], [8, 'Medium', 'Two or three goes'], [15, 'Big', 'Maya\'s size! Lots of days']].map(([n, name, sub]) => `<button class="len ${pick.length === n ? 'on' : ''}" data-n="${n}"><span class="pages">${'<i></i>'.repeat(Math.min(n, 8))}</span><b>${n} pages</b><em>${name}</em><small>${sub}</small></button>`).join('')}</div>${nav(!seq, true)}`;
      p.querySelectorAll('[data-n]').forEach((b) => { b.onclick = () => { sfx('tap'); pick.length = +b.dataset.n; render(); }; });
    } else {
      const s = storyById(pick.story); const nm = names();
      const sug = seq ? [`${seq.title} 2`, tr(`${seq.title}: The Return`), tr(`More ${seq.title}`)] : s.titles.map((t) => fill(trT(t), nm));
      if (!pick.title) pick.title = sug[0];
      p.innerHTML = `${dots()}<h1>Name your book</h1><div class="titles">${sug.map((t) => `<button class="tt ${pick.title === t ? 'on' : ''}" data-t="${esc(t)}" data-notr>${esc(t)}</button>`).join('')}
        <button class="tt fillin" data-f="${esc(tr('Diary of a ___ Kid'))}" data-k="diary">${esc(tr('Diary of a ___ Kid'))}</button><button class="tt fillin" data-f="${esc(tr(`${nm.hero} and the ___`))}" data-k="hero">${esc(tr(`${nm.hero} and the ___`))}</button><button class="tt own" id="s-own">${IC.pencil} Type my own</button></div>
        <div class="title-preview"><div class="mini-cover"><b>${esc(pick.title)}</b><small>by ${esc(authorName())}</small></div></div>${nav(true, true, 'Start my book')}`;
      p.querySelectorAll('[data-t]').forEach((b) => { b.onclick = () => { sfx('tap'); pick.title = b.dataset.t; render(); speak(pick.title); }; });
      p.querySelectorAll('[data-f]').forEach((b) => { b.onclick = () => fillIn(b.dataset.f, b.dataset.k); });
      p.querySelector('#s-own').onclick = () => typeTitle();
    }
    const nb = p.querySelector('#s-next'); if (nb) nb.onclick = () => { sfx('tap'); if (step < 4) { step++; render(); sayStep(); } else create(); };
    const bb = p.querySelector('#s-back'); if (bb) bb.onclick = () => { sfx('tap'); step--; render(); };
  }
  function names() { return { hero: personById(pick.hero).name, friend: personById(pick.friend).name, pet: personById(pick.pet).name }; }
  function sayStep() { say(['What kind of story shall we make?', 'Where does your story happen?', 'Who is in your story? Tap a face to change it.', 'How many pages? Quick is about fifteen minutes.', 'What is your book called? Pick a title, or make your own.'][step]); }
  function morePlaces() {
    const m = modal(`<h2>Where does it happen?</h2><div class="worldchips all">${allWorlds().map((w) => `<button class="wchip" data-w="${w.id}"><img src="${thumbURL(`sc:${w.scenes[0]}`, sceneArt(w.scenes[0], 420, 300), 90)}" alt=""><b>${esc(w.name)}</b></button>`).join('')}</div><button class="btn" id="mp-x">Close</button>`, { cls: 'wide', dismiss: true });
    m.root.querySelectorAll('[data-w]').forEach((b) => { b.onclick = () => { sfx('tap'); pick.world = b.dataset.w; m.close(); render(); }; });
    m.$('#mp-x').onclick = () => m.close();
  }
  function fillIn(pattern, kind) {
    const words = isNb() ? NB_TITLE_WORDS[kind] || NB_TITLE_WORDS.hero : ['Funny', 'Brave', 'Silly', 'Super', 'Secret', 'Magic', 'Happy', 'Busy', 'Clever', 'Giant', 'Dragon', 'Treasure', 'Rainbow', 'Football', 'Circus', 'Mystery', 'Lost Dog', 'Big Adventure'];
    const m = modal(`<h2>${esc(pattern)}</h2><div class="tiles">${words.map((w) => `<button class="wt" data-w="${w}">${w}</button>`).join('')}</div><button class="btn" id="fi-x">Close</button>`, { sheet: true, dismiss: true });
    m.root.querySelectorAll('[data-w]').forEach((b) => { b.onclick = () => { sfx('pop'); pick.title = pattern.replace('___', b.dataset.w); m.close(); render(); speak(pick.title); }; });
    m.$('#fi-x').onclick = () => m.close();
  }
  function typeTitle() {
    const m = modal(`<h2>Type your title</h2><input class="own-input" id="tt-in" maxlength="40" value="${esc(pick.title)}"><div class="tiles">${[names().hero, names().friend, names().pet, ...['and', 'the', 'of', 'Big', 'Day', 'Adventure', 'Diary', 'Kid', 'Funny', 'Secret'].map(tr)].map((w) => `<button class="wt" data-w="${esc(w)}">${esc(w)}</button>`).join('')}</div><div class="row gap"><button class="btn" id="tt-x">Cancel</button><button class="btn primary" id="tt-ok">OK</button></div>`, { sheet: true });
    const inp = m.$('#tt-in'); m.root.querySelectorAll('[data-w]').forEach((b) => { b.onclick = () => { inp.value = `${inp.value.trim()} ${b.dataset.w}`.trim(); }; });
    m.$('#tt-x').onclick = () => m.close(); m.$('#tt-ok').onclick = () => { if (inp.value.trim()) pick.title = inp.value.trim(); m.close(); render(); };
  }
  async function create() {
    const s = storyById(pick.story);
    const b = { id: uid('b'), kind: 'comic', title: pick.title, story: pick.story, world: pick.world, castIds: { hero: pick.hero, friend: pick.friend, pet: pick.pet }, length: pick.length, pages: [], cast: seq ? JSON.parse(JSON.stringify(seq.cast || {})) : {}, thingColours: seq ? JSON.parse(JSON.stringify(seq.thingColours || {})) : {}, paper: s.diary ? 'diary' : 'plain', authorName: authorName(), created: Date.now(), updated: Date.now(), lastPage: 0, sequelOf: seq ? seq.id : null, usedCards: [] };
    if (seq) award('sequel');
    saveBook(b); await flush(); sfx('fanfare');
    app.go('page', { bookId: b.id, index: 0 });
  }
  render(); sayStep();
  void getPage; void WORD_TILES; void modal;
  return {};
});
