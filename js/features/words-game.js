// ---------- Common Words: game screen and "challenge a friend" ----------
// Add-on file: load it after the other scripts and before js/main.js.

SAVED_FIELDS.push('wordXp', 'wordBest', 'playerName');
Object.assign(state, { wordXp: 0, wordBest: 0, playerName: '' });

const WG_ROUNDS = 10, WG_SECONDS = 15, WG_XP_PER_LEVEL = 1000;
const WG_RANKS = ['Beginner', 'Seeker', 'Student', 'Reciter', 'Word Keeper', 'Scholar in the making'];
let wg = null;

// Same seed gives the same questions and options on both phones
function wgRandom(seed) {
  return function () {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function wgQuestions(seed) {
  const random = wgRandom(seed), pick = list => list[Math.floor(random() * list.length)];
  const used = new Set();
  return Array.from({ length: WG_ROUNDS }, () => {
    let word;
    do word = pick(COMMON_WORDS); while (used.has(word.en));
    used.add(word.en);
    const options = [word.en];
    while (options.length < 4) { const en = pick(COMMON_WORDS).en; if (!options.includes(en)) options.push(en); }
    for (let i = 3; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [options[i], options[j]] = [options[j], options[i]]; }
    return { word, options };
  });
}

function wgHub() {
  const total = COMMON_WORDS.length, learnt = state.learnedWords.length;
  const level = Math.floor(state.wordXp / WG_XP_PER_LEVEL), into = state.wordXp % WG_XP_PER_LEVEL;
  const pct = Math.round(learnt / total * 100), today = Math.min(state.wordsLearnedToday || 0, 10);
  const go = mode => `state.vocabShowMeaning=false; state.vocabMode='${mode}'; openVocabDrawer();`;
  openDrawer(`
    <div class="card-row"><strong>Common Words</strong><button class="pill-btn" onclick="closeReaderDrawer()">Close</button></div>
    <div class="card" style="font-size:12.5px; line-height:1.6;">✨ <strong>Why these words?</strong> The Qur’an repeats itself often. Its most frequent words and roots are estimated to make up about <strong>80%</strong> of the text, so each one you learn unlocks many verses.</div>
    <div class="card wg-top">
      <div class="wg-ring" style="background:conic-gradient(var(--green) ${pct}%, rgba(255,255,255,0.1) 0);"><span><b>${learnt}</b><small>of ${total}</small></span></div>
      <div style="flex:1;">
        <strong>Level ${level + 1} • ${WG_RANKS[Math.min(level, WG_RANKS.length - 1)]}</strong>
        <div class="progress-track" style="margin:8px 0 4px;"><div class="progress-fill" style="width:${into / WG_XP_PER_LEVEL * 100}%;"></div></div>
        <small>${into} / ${WG_XP_PER_LEVEL} XP • Best round ${state.wordBest}</small>
      </div>
    </div>
    <div class="card" style="padding:12px 14px;">
      <div class="card-row" style="font-size:12.5px;"><strong>🎯 Today: learn 10 words</strong><span>${today === 10 ? '✓ Done' : `${today} / 10`}</span></div>
      <div class="wg-dots">${Array.from({ length: 10 }, (_, i) => `<i class="${i < today ? 'on' : ''}"></i>`).join('')}</div>
    </div>
    <div class="grid-2">
      <button class="wg-tile" style="background:linear-gradient(135deg,#7c3aed,#4c1d95);" onclick="${go('learn')}"><span>📖</span>Learn<small>Flashcards</small></button>
      <button class="wg-tile" style="background:linear-gradient(135deg,#059669,#064e3b);" onclick="state.vocabMode='test'; startNewQuizQuestion(); openVocabDrawer();"><span>🧪</span>Practise<small>Words you learnt</small></button>
      <button class="wg-tile" style="background:linear-gradient(135deg,#d97706,#78350f);" onclick="wgStart()"><span>⚡</span>Speed round<small>10 words vs the clock</small></button>
      <button class="wg-tile" style="background:linear-gradient(135deg,#db2777,#831843);" onclick="wgStart()"><span>🤝</span>Challenge a friend<small>Play, then send the link</small></button>
    </div>
    <div class="grid-2">
      <button class="btn-secondary" onclick="${go('all')}">📚 All words</button>
      <button class="btn-secondary" onclick="${go('learnt')}">✅ Learnt</button>
    </div>
    <button class="pill-btn" onclick="openVocabFilterDrawer()">⚙️ Filter words</button>`);
}

function wgStart(rival = null) {
  const seed = rival ? rival.seed : Math.floor(Math.random() * 2147483647);
  wg = { seed, rival, questions: wgQuestions(seed), index: 0, points: 0, correct: 0, combo: 0, ms: 0 };
  wgShow();
}
function wgShow() {
  const q = wg.questions[wg.index], id = `wg-${wg.seed}-${wg.index}`;
  wg.id = id; wg.answered = false; wg.started = Date.now();
  openDrawer(`
    <div class="card-row" id="${id}"><strong>⚡ ${wg.index + 1} / ${WG_ROUNDS}</strong><span>⭐ ${wg.points}${wg.combo > 1 ? ` • 🔥 ${wg.combo}` : ''}</span><button class="pill-btn" onclick="wgQuit()">Quit</button></div>
    <div class="wg-time"><div style="animation-duration:${WG_SECONDS}s;"></div></div>
    <div class="card" style="text-align:center;"><div style="font-family:${getActiveFont()}; font-size:46px; line-height:1.7; color:#fff;">${q.word.ar}</div><div style="color:var(--accent-2); font-weight:700;">${q.word.tr}</div></div>
    ${q.options.map((en, i) => `<button class="rec-item wg-opt" onclick="wgAnswer(${i})"><strong>${escapeHtml(en)}</strong></button>`).join('')}`);
  clearTimeout(wg.timer);
  wg.timer = setTimeout(() => wgAnswer(-1), WG_SECONDS * 1000);
}
const wgOnScreen = () => wg && document.getElementById(wg.id) && document.getElementById('reader-drawer').classList.contains('open');
function wgQuit() { clearTimeout(wg?.timer); wg = null; state.vocabMode = 'hub'; openVocabDrawer(); }
function wgAnswer(choice) {
  if (!wgOnScreen()) { clearTimeout(wg?.timer); wg = null; return; }
  if (wg.answered) return;
  wg.answered = true;
  clearTimeout(wg.timer);
  const q = wg.questions[wg.index], taken = Math.min(Date.now() - wg.started, WG_SECONDS * 1000);
  wg.ms += taken;
  const right = q.options[choice] === q.word.en;
  if (right) {
    wg.combo++; wg.correct++;
    wg.points += 100 + Math.round((WG_SECONDS * 1000 - taken) / 150) + Math.min(wg.combo - 1, 5) * 10;
  } else wg.combo = 0;
  document.querySelectorAll('.wg-opt').forEach((b, i) => {
    if (q.options[i] === q.word.en) b.classList.add('right');
    else if (i === choice) b.classList.add('wrong');
  });
  document.querySelector('.wg-time div').style.animationPlayState = 'paused';
  const run = wg;
  setTimeout(() => {
    if (wg !== run) return;
    if (!wgOnScreen()) { wg = null; return; }
    if (++wg.index < WG_ROUNDS) wgShow(); else wgFinish();
  }, 900);
}
function wgFinish() {
  const { points, correct, ms, rival } = wg, secs = Math.round(ms / 100) / 10;
  state.wordXp += points;
  state.wordBest = Math.max(state.wordBest, points);
  save();
  let verdict = '';
  if (rival) {
    const head = points > rival.points ? '🏆 You win!' : points < rival.points ? `${escapeHtml(rival.name)} wins this one` : '🤝 It’s a draw';
    verdict = `<div class="card" style="text-align:center;"><strong style="font-size:18px;">${head}</strong>
      <div class="grid-2" style="margin-top:10px;"><div><small>You</small><div class="wg-big">${points}</div><small>${correct}/10 • ${secs}s</small></div>
      <div><small>${escapeHtml(rival.name)}</small><div class="wg-big">${rival.points}</div><small>${rival.correct}/10 • ${rival.secs}s</small></div></div></div>`;
  }
  openDrawer(`
    <div class="card-row"><strong>Round over</strong><button class="pill-btn" onclick="wg=null; state.vocabMode='hub'; openVocabDrawer();">Done</button></div>
    ${verdict || `<div class="card" style="text-align:center;"><div style="font-size:34px;">${correct >= 8 ? '🏆' : correct >= 5 ? '🌟' : '🌱'}</div><div class="wg-big">${points}</div><small>${correct} of 10 correct • ${secs}s • +${points} XP</small></div>`}
    <input id="wg-name" class="field" maxlength="20" placeholder="Your name" />
    <button class="btn-primary" onclick="wgShare()">📤 ${rival ? 'Send my score back' : 'Challenge a friend'}</button>
    <button class="btn-secondary" onclick="wgStart()">New round</button>`);
  document.getElementById('wg-name').value = state.playerName || state.username || '';
}
function wgShare() {
  const name = document.getElementById('wg-name').value.trim() || 'A friend';
  state.playerName = name; save();
  const secs = Math.round(wg.ms / 100) / 10;
  const data = new URLSearchParams({ wc: wg.seed, p: wg.points, c: wg.correct, t: secs, n: name });
  const url = `${location.origin}${location.pathname}#${data}`;
  const text = `${name} scored ${wg.points} (${wg.correct}/10) on Qur’an words. Same 10 words, can you beat it?`;
  if (navigator.share) navigator.share({ text, url }).catch(() => {});
  else window.open(`https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`, '_blank');
}
function wgCheckLink() {
  const data = new URLSearchParams(location.hash.slice(1));
  if (!data.has('wc')) return;
  const num = key => Math.max(0, Number(data.get(key)) || 0);
  const rival = { seed: num('wc'), points: num('p'), correct: num('c'), secs: num('t'), name: (data.get('n') || 'A friend').slice(0, 20) };
  history.replaceState(null, '', location.pathname + location.search);
  wg = null;
  openDrawer(`
    <div class="card-row"><strong>Word challenge</strong><button class="pill-btn" onclick="closeReaderDrawer()">Not now</button></div>
    <div class="card" style="text-align:center;"><div style="font-size:34px;">🤝</div><strong>${escapeHtml(rival.name)} challenged you</strong>
      <div class="wg-big">${rival.points}</div><small>${rival.correct} of 10 correct • ${rival.secs}s</small></div>
    <div class="lb-caption">Same 10 words. ${WG_SECONDS} seconds each. Faster answers score more.</div>
    <button class="btn-primary" id="wg-accept">Start</button>`);
  document.getElementById('wg-accept').onclick = () => wgStart(rival);
}

(function setUpWordGame() {
  const css = document.head.appendChild(document.createElement('style'));
  css.textContent = `
    .wg-top { display:flex; align-items:center; gap:14px; }
    .wg-top small { font-size:11px; color:var(--muted); }
    .wg-ring { width:78px; height:78px; flex-shrink:0; border-radius:50%; display:flex; align-items:center; justify-content:center; }
    .wg-ring span { width:62px; height:62px; border-radius:50%; background:#1d1836; display:flex; flex-direction:column; align-items:center; justify-content:center; font-size:18px; }
    .wg-dots { display:grid; grid-template-columns:repeat(10,1fr); gap:4px; margin-top:8px; }
    .wg-dots i { height:8px; border-radius:4px; background:rgba(255,255,255,0.12); }
    .wg-dots i.on { background:var(--green); }
    .wg-tile { display:flex; flex-direction:column; align-items:center; gap:3px; padding:16px 8px; border:none; border-radius:18px; color:#fff; font-family:inherit; font-size:14px; font-weight:800; cursor:pointer; }
    .wg-tile span { font-size:28px; }
    .wg-tile small { font-size:10.5px; font-weight:500; opacity:0.85; }
    .wg-time { height:8px; flex-shrink:0; border-radius:4px; background:rgba(255,255,255,0.1); overflow:hidden; }
    .wg-time div { height:100%; background:#facc15; animation:wg-drain linear forwards; }
    @keyframes wg-drain { from { width:100%; } to { width:0; } }
    .wg-opt.right { border-color:var(--green); background:rgba(16,185,129,0.25); }
    .wg-opt.wrong { border-color:var(--rose); background:rgba(244,63,94,0.25); }
    .wg-big { font-size:30px; font-weight:800; }`;
  const base = openVocabDrawer;
  openVocabDrawer = function () { if (state.vocabMode === 'hub') wgHub(); else base(); };
  window.addEventListener('load', wgCheckLink);
  window.addEventListener('hashchange', wgCheckLink);
})();
