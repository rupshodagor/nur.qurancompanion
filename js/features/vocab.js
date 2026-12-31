function getWordCount(w) {
  return parseInt(String(w.freq).replace(/[^\d]/g, ''), 10) || 0;
}
function getWordFreqBucket(w) {
  const c = getWordCount(w);
  if (c >= 100) return '100+';
  if (c >= 50) return '50-100';
  if (c >= 25) return '25-50';
  if (c >= 10) return '10-25';
  return '1-10';
}
function getWordStrength(w) {
  if (state.vocabStrength[w.ar]) return state.vocabStrength[w.ar];
  return state.learnedWords.includes(w.ar) ? 'strong' : 'new';
}
function getFilteredVocabPool(onlyLearnt = false) {
  const f = state.vocabFilterState;
  const base = onlyLearnt ? COMMON_WORDS.filter(w => state.learnedWords.includes(w.ar)) : COMMON_WORDS;
  const hasFilters = f.strength.length > 0 || f.freq.length > 0 || f.starredOnly;
  if (!hasFilters) return base;
  return base.filter(w => {
    return (!f.strength.length || f.strength.includes(getWordStrength(w)))
      && (!f.freq.length || f.freq.includes(getWordFreqBucket(w)))
      && (!f.starredOnly || state.vocabStarred.includes(w.ar));
  });
}
function toggleVocabFilterItem(group, val) {
  const arr = state.vocabFilterState[group];
  const idx = arr.indexOf(val);
  if (idx >= 0) arr.splice(idx, 1);
  else arr.push(val);
  openVocabFilterDrawer();
}
function resetVocabFilters() {
  state.vocabFilterState = { strength: [], freq: [], starredOnly: false };
  openVocabFilterDrawer();
}
function toggleStarWord(tr) {
  if (state.vocabStarred.includes(tr)) state.vocabStarred = state.vocabStarred.filter(x => x !== tr);
  else state.vocabStarred.push(tr);
  openVocabDrawer();
}
function openVocabFilterDrawer() {
  const countStrength = s => COMMON_WORDS.filter(w => getWordStrength(w) === s).length;
  const countFreq = b => COMMON_WORDS.filter(w => getWordFreqBucket(w) === b).length;
  const starredCount = state.vocabStarred.length;
  const cbRow = (checked, label, count, onClick, sub = '') => `
    <div class="card-row" style="padding:12px 4px; border-bottom:1px solid rgba(255,255,255,0.08); cursor:pointer;" onclick="${onClick}">
      <div style="display:flex; align-items:center; gap:12px;">
        <div style="width:20px; height:20px; border-radius:4px; border:2px solid ${checked ? '#a78bfa' : '#9f98b8'}; background:${checked ? '#7c3aed' : 'transparent'}; display:flex; align-items:center; justify-content:center; color:#fff; font-size:12px; font-weight:800;">${checked ? '✓' : ''}</div>
        <div><div style="font-size:14px; font-weight:600; color:#f5f3ff;">${label}</div>${sub ? `<div style="font-size:11px; color:var(--muted); margin-top:2px;">${sub}</div>` : ''}</div>
      </div>
      <span style="font-size:13.5px; color:var(--muted); font-weight:700;">${count}</span>
    </div>
  `;
  openDrawer(`
    <div class="card-row">
      <button class="icon-btn" style="border-radius:50%;" onclick="state.vocabMode='hub'; openVocabDrawer();">✕</button>
      <strong style="font-size:17px;">Choose words</strong>
      <button class="icon-btn" style="border-radius:50%;" onclick="resetVocabFilters()" title="Reset filters">↺</button>
    </div>

    <div style="display:flex; flex-direction:column; gap:2px; margin-top:4px;">
      <div style="font-size:15px; font-weight:800; color:#fff; padding:8px 4px 4px; display:flex; align-items:center; gap:8px;">Strength <span style="color:#a78bfa; font-size:13px;">◆</span></div>
      ${cbRow(state.vocabFilterState.strength.includes('new'), 'New Words', countStrength('new'), "toggleVocabFilterItem('strength','new')")}
      ${cbRow(state.vocabFilterState.strength.includes('weak'), 'Weak words', countStrength('weak'), "toggleVocabFilterItem('strength','weak')")}
      ${cbRow(state.vocabFilterState.strength.includes('medium'), 'Medium words', countStrength('medium'), "toggleVocabFilterItem('strength','medium')")}
      ${cbRow(state.vocabFilterState.strength.includes('strong'), 'Strong words', countStrength('strong'), "toggleVocabFilterItem('strength','strong')")}
    </div>

    <div style="display:flex; flex-direction:column; gap:2px; margin-top:6px;">
      <div style="font-size:15px; font-weight:800; color:#fff; padding:8px 4px 4px; display:flex; align-items:center; gap:8px;">Quran Frequency <span style="color:#a78bfa; font-size:13px;">◆</span></div>
      ${cbRow(state.vocabFilterState.freq.includes('100+'), 'Hundred plus times', countFreq('100+'), "toggleVocabFilterItem('freq','100+')")}
      ${cbRow(state.vocabFilterState.freq.includes('50-100'), '50 to 100 times', countFreq('50-100'), "toggleVocabFilterItem('freq','50-100')")}
      ${cbRow(state.vocabFilterState.freq.includes('25-50'), '25 to 50 times', countFreq('25-50'), "toggleVocabFilterItem('freq','25-50')")}
    </div>

    <div style="display:flex; flex-direction:column; gap:2px; margin-top:6px;">
      <div style="font-size:15px; font-weight:800; color:#fff; padding:8px 4px 4px; display:flex; align-items:center; gap:8px;">Starred Words <span style="color:#a78bfa; font-size:13px;">◆</span></div>
      ${cbRow(state.vocabFilterState.starredOnly, 'Quiz starred words only', starredCount, "state.vocabFilterState.starredOnly=!state.vocabFilterState.starredOnly; openVocabFilterDrawer();", 'Only starred flashcards will be quizzed')}
    </div>

    <button class="btn-primary" style="width:100%; margin-top:8px;" onclick="state.vocabLearnIdx=0; state.vocabMode='hub'; openVocabDrawer();">Apply Filter</button>
  `);
}

function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

function startNewQuizQuestion() {
  const pool = getFilteredVocabPool(true);
  if (!pool.length) {
    state.quizCurrent = null;
    state.quizOptions = [];
    return;
  }
  const target = pool[Math.floor(Math.random() * pool.length)];
  const meanings = new Set([target.en]);
  const distractors = shuffle(COMMON_WORDS).filter(w => !meanings.has(w.en) && meanings.add(w.en)).slice(0, 3);
  state.quizCurrent = target;
  state.quizOptions = shuffle([target, ...distractors]);
  state.quizAnswered = false;
  state.quizPicked = '';
}

function answerVocabQuiz(pickedId) {
  if (state.quizAnswered || !state.quizCurrent) return;
  state.quizAnswered = true;
  state.quizPicked = pickedId;
  state.quizTotal++;
  if (pickedId === state.quizCurrent.ar) {
    state.quizScore++;
    state.vocabStrength[state.quizCurrent.ar] = 'strong';
    if (!state.learnedWords.includes(state.quizCurrent.ar)) {
      state.learnedWords.push(state.quizCurrent.ar);
      state.wordsLearnedToday++;
      updateHomeStats();
    }
    showToast('Correct! Marked as strong.');
    save();
  } else {
    state.vocabStrength[state.quizCurrent.ar] = 'weak';
    showToast(`Answer: ${state.quizCurrent.en}`);
  }
  openVocabDrawer();
}

function openVocabDrawer() {
  const learnedCount = state.learnedWords.length;
  const pct = Math.round((learnedCount / COMMON_WORDS.length) * 100);
  const activeFilters = state.vocabFilterState.strength.length + state.vocabFilterState.freq.length + (state.vocabFilterState.starredOnly ? 1 : 0);

  if (state.vocabMode === 'hub') {
    openDrawer(`
      <div class="card-row"><strong>Common Words • 85% Core</strong><button class="pill-btn" onclick="closeReaderDrawer()">Close</button></div>
      <div class="card" style="padding:14px; display:flex; flex-direction:column; gap:8px;">
        <div class="card-row" style="font-size:13px;"><strong>Your progress</strong><span style="color:var(--green); font-weight:800;">${learnedCount} / ${COMMON_WORDS.length} (${pct}%)</span></div>
        <div class="progress-track" style="margin-top:0;"><div class="progress-fill" style="width:${pct}%;"></div></div>
        <div style="font-size:11.5px; color:var(--muted);">Most common Qur'anic words first • ${state.vocabStarred.length} starred</div>
      </div>

      <button class="btn-primary" style="width:100%; padding:14px; font-size:15px;" onclick="state.vocabShowMeaning=false; state.vocabMode='learn'; openVocabDrawer();">📖 Learn</button>

      <div class="grid-2">
        <button class="feature-card" style="align-items:center; text-align:center;" onclick="state.vocabMode='all'; openVocabDrawer();">
          <div class="feature-ico" style="background:rgba(167,139,250,0.2);">📚</div>
          <h3>All Words</h3><p>${COMMON_WORDS.length} words</p>
        </button>
        <button class="feature-card" style="align-items:center; text-align:center;" onclick="state.vocabMode='learnt'; openVocabDrawer();">
          <div class="feature-ico" style="background:rgba(16,185,129,0.2);">✅</div>
          <h3>Learnt Words</h3><p>${learnedCount} learnt</p>
        </button>
      </div>

      <div class="grid-2">
        <button class="btn-secondary" style="width:100%; padding:12px;" onclick="state.vocabMode='test'; startNewQuizQuestion(); openVocabDrawer();">🧪 Quiz</button>
        <button class="btn-secondary" style="width:100%; padding:12px;" onclick="openVocabFilterDrawer();">⚙️ Filter${activeFilters ? ` (${activeFilters})` : ''}</button>
      </div>
    `);
    return;
  }

  if (state.vocabMode === 'learn') {
    const pool = getFilteredVocabPool(false);
    if (!pool.length) {
      openDrawer(`
        <div class="card-row">
          <button class="pill-btn" onclick="state.vocabMode='hub'; openVocabDrawer();">← Back</button>
          <strong style="font-size:14px;">Learn</strong>
          <button class="pill-btn" onclick="openVocabFilterDrawer();">Filter</button>
        </div>
        <div class="card" style="text-align:center; padding:26px 18px; display:flex; flex-direction:column; gap:12px;">
          <strong style="font-size:15px;">No words match your selected filter</strong>
          <p style="font-size:12.5px; color:var(--muted);">Try choosing another frequency or strength filter, or reset all filters.</p>
          <button class="btn-primary" style="width:100%;" onclick="state.vocabFilterState={strength:[],freq:[],starredOnly:false}; openVocabDrawer();">Reset Filters</button>
        </div>
      `);
      return;
    }
    const w = pool[state.vocabLearnIdx % pool.length];
    const isStar = state.vocabStarred.includes(w.ar);
    const isL = state.learnedWords.includes(w.ar);
    openDrawer(`
      <div class="card-row">
        <button class="pill-btn" onclick="state.vocabMode='hub'; openVocabDrawer();">← Back</button>
        <span style="font-size:12px; color:var(--muted); font-weight:700;">Word ${(state.vocabLearnIdx % pool.length) + 1} / ${pool.length}</span>
        <button class="pill-btn" onclick="openVocabFilterDrawer();">Filter</button>
      </div>
      <div class="card" style="text-align:center; padding:26px 18px; display:flex; flex-direction:column; gap:12px;">
        <div class="card-row">
          <span style="font-size:11px; background:rgba(167,139,250,0.2); color:var(--accent-2); padding:3px 9px; border-radius:999px; font-weight:700;">${w.freq}</span>
          <button class="pill-btn" style="height:28px; padding:0 10px;" onclick="toggleStarWord('${w.ar}')">${isStar ? '★ Starred' : '☆ Star'}</button>
        </div>
        <div style="font-family:${getActiveFont()}; font-size:50px; line-height:1.5; color:#fff; margin-top:4px;">${w.ar}</div>
        <div style="font-size:15px; color:var(--accent-2); font-weight:700;">${w.tr}</div>
        ${state.vocabShowMeaning
          ? `<div style="font-size:19px; font-weight:800; color:var(--green); padding:10px; background:rgba(16,185,129,0.12); border-radius:12px;">${w.en}</div>`
          : `<button class="btn-secondary" style="width:100%;" onclick="state.vocabShowMeaning=true; openVocabDrawer();">Reveal Meaning</button>`}
      </div>
      <div class="grid-2">
        <button class="btn-secondary" onclick="if(!state.learnedWords.includes('${w.ar}')){state.learnedWords.push('${w.ar}');state.vocabStrength['${w.ar}']='medium';state.wordsLearnedToday++;updateHomeStats();showToast('Marked as learnt');} openVocabDrawer();">${isL ? '✓ Learnt' : 'Mark Learnt'}</button>
        <button class="btn-primary" onclick="state.vocabLearnIdx++; state.vocabShowMeaning=false; openVocabDrawer();">Next Word →</button>
      </div>
    `);
    return;
  }

  if (state.vocabMode === 'test') {
    const pool = getFilteredVocabPool(true);
    if (!pool.length) {
      openDrawer(`
        <div class="card-row">
          <button class="pill-btn" onclick="state.vocabMode='hub'; openVocabDrawer();">← Back</button>
          <strong style="font-size:14px;">Quiz</strong>
          <button class="pill-btn" onclick="openVocabFilterDrawer();">Filter</button>
        </div>
        <div class="card" style="text-align:center; padding:26px 18px; display:flex; flex-direction:column; gap:12px;">
          <strong style="font-size:15px;">${state.learnedWords.length ? 'No learnt words match this filter' : 'No learnt words yet'}</strong>
          <p style="font-size:12.5px; color:var(--muted);">${state.learnedWords.length ? 'Adjust your filter to include learnt words for the quiz.' : 'Quiz only tests words you have learnt. Open Learn to mark your first word!'}</p>
          <button class="btn-primary" style="width:100%;" onclick="${state.learnedWords.length ? 'openVocabFilterDrawer()' : "state.vocabShowMeaning=false; state.vocabMode='learn'; openVocabDrawer();"}">${state.learnedWords.length ? 'Change Filter' : '📖 Go to Learn'}</button>
        </div>
      `);
      return;
    }
    if (!state.quizCurrent || !pool.some(w => w.ar === state.quizCurrent.ar)) startNewQuizQuestion();
    const q = state.quizCurrent;
    openDrawer(`
      <div class="card-row">
        <button class="pill-btn" onclick="state.vocabMode='hub'; openVocabDrawer();">← Back</button>
        <strong style="font-size:14px;">Quiz</strong>
        <button class="pill-btn" onclick="openVocabFilterDrawer();">Filter</button>
      </div>
      <div class="card" style="text-align:center; padding:18px; display:flex; flex-direction:column; gap:10px;">
        <div class="card-row" style="font-size:11.5px; color:var(--muted);">
          <span>Score: <strong style="color:var(--green);">${state.quizScore}/${state.quizTotal}</strong></span>
          <span style="background:rgba(167,139,250,0.2); color:var(--accent-2); padding:2px 8px; border-radius:999px; font-weight:700;">${q.freq}</span>
        </div>
        <div style="font-family:${getActiveFont()}; font-size:44px; line-height:1.6; color:#fff;">${q.ar}</div>
        <div style="font-size:13px; color:var(--accent-2); font-weight:700;">${q.tr}</div>
        <div style="font-size:12px; color:var(--muted);">What does this word mean?</div>
      </div>
      <div style="display:flex; flex-direction:column; gap:8px;">
        ${state.quizOptions.map(opt => {
          const isCorrect = opt.ar === q.ar;
          const isPicked = opt.ar === state.quizPicked;
          let style = '';
          if (state.quizAnswered) {
            if (isCorrect) style = 'border-color:var(--green); background:rgba(16,185,129,0.18);';
            else if (isPicked) style = 'border-color:var(--rose); background:rgba(244,63,94,0.18);';
          }
          return `<button class="rec-item" style="${style}" onclick="answerVocabQuiz('${opt.ar}')"><strong>${opt.en}</strong><span>${state.quizAnswered ? (isCorrect ? '✓' : (isPicked ? '✕' : '')) : '›'}</span></button>`;
        }).join('')}
      </div>
      ${state.quizAnswered ? `<button class="btn-primary" style="width:100%;" onclick="startNewQuizQuestion(); openVocabDrawer();">Next Word →</button>` : ''}
    `);
    return;
  }

  const isLearntOnly = state.vocabMode === 'learnt';
  const filtered = getFilteredVocabPool(isLearntOnly);
  openDrawer(`
    <div class="card-row">
      <button class="pill-btn" onclick="state.vocabMode='hub'; openVocabDrawer();">← Back</button>
      <strong style="font-size:14px;">${isLearntOnly ? 'Learnt Words' : 'All Words'} (${filtered.length})</strong>
      <button class="pill-btn" onclick="closeReaderDrawer()">Close</button>
    </div>
    <div style="display:flex; flex-direction:column; gap:8px;">
      ${filtered.length ? filtered.map(w => {
        const isL = state.learnedWords.includes(w.ar);
        const isStar = state.vocabStarred.includes(w.ar);
        return `
          <div class="vocab-card ${isL?'learned':''}" onclick="if(state.learnedWords.includes('${w.ar}')){state.learnedWords=state.learnedWords.filter(x=>x!=='${w.ar}');}else{state.learnedWords.push('${w.ar}');state.vocabStrength['${w.ar}']='medium';state.wordsLearnedToday++;} updateHomeStats(); openVocabDrawer();">
            <div style="display:flex; align-items:center; gap:12px;">
              <div style="font-family:${getActiveFont()}; font-size:26px; min-width:54px; text-align:center; color:#fff;">${w.ar}</div>
              <div>
                <div style="display:flex; align-items:center; gap:6px;">
                  <strong style="font-size:14px;">${w.tr}</strong>
                  <span style="font-size:10px; background:rgba(167,139,250,0.2); color:var(--accent-2); padding:2px 6px; border-radius:999px; font-weight:700;">${w.freq}</span>
                  ${isStar ? '<span style="color:#fbbf24; font-size:12px;">★</span>' : ''}
                </div>
                <div style="font-size:12px; color:var(--muted); margin-top:2px;">${w.en}</div>
              </div>
            </div>
            <span class="toggle-pill ${isL?'on':'off'}">${isL?'✓ Learnt':'Mark'}</span>
          </div>
        `;
      }).join('') : `<div style="text-align:center; font-size:13px; color:var(--muted); padding:24px;">No learnt words yet. Tap <strong>Learn</strong> or <strong>Quiz</strong> to get started!</div>`}
    </div>
  `);
}
