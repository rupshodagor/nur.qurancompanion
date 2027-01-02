let audioPlaying = false, speedIdx = 0, readerTimerInterval = null, toastTimer = null, loadToken = 0, pageToken = 0, currentPageVerses = [];
const speeds = ['1x', '1.25x', '1.5x', '2x'];

function startReaderTimer() {
  if (readerTimerInterval) return;
  readerTimerInterval = setInterval(() => {
    const rs = document.getElementById('screen-reader');
    if (!rs.classList.contains('active') || document.hidden) return;
    todayRecord().seconds++; utcToday().seconds++; updateReaderStats();
    renderTimer();
  }, 1000);
}
function formatDuration(sec) { return sec < 60 ? `${sec}s` : `${Math.floor(sec / 60)}m`; }
function renderTimer() {
  const s = dayRecord().seconds, two = n => String(n).padStart(2, '0');
  document.getElementById('r-stat-time').textContent = `${two(Math.floor(s / 60))}m:${two(s % 60)}s`;
  document.getElementById('r-total-min').textContent = `${Math.floor(s / 60)}m ${two(s % 60)}s`;
  renderLevel();
  const goalSec = state.dailyMinutes * 60;
  const shown = s < goalSec ? goalSec - s : s; // counts down to goal, then counts up
  const digits = two(Math.floor(shown / 60)).slice(-2) + two(shown % 60);
  ['rt-m1','rt-m2','rt-s1','rt-s2'].forEach((id, i) => { document.getElementById(id).textContent = digits[i]; });
}

async function loadMushafPage(pageNum) {
  const page = Math.max(1, Math.min(604, pageNum || 1));
  const token = ++pageToken;
  state.currentMushafPage = page;
  currentPageVerses = [];
  updateReaderStats();
  const pageView = document.getElementById('reader-page-view');
  const message = text => `<div class="r-mushaf-inner"><div class="r-mushaf-body" style="padding:40px 0; text-align:center;">${text}</div></div>`;
  if (!mushafPageCache[page]) {
    pageView.innerHTML = message(`Loading page ${page}...`);
    try {
      const [ar, en] = await Promise.all(['quran-uthmani', 'en.sahih'].map(ed =>
        fetch(`https://api.alquran.cloud/v1/page/${page}/${ed}`).then(r => r.json())));
      if (ar.code !== 200 || en.code !== 200) throw new Error('Bad response');
      mushafPageCache[page] = ar.data.ayahs.map((a, i) => ({ ...a, text: a.text.replace(/\uFEFF/g, ''), en: en.data.ayahs[i].text }));
    } catch (err) {
      if (token === pageToken) pageView.innerHTML = message(`Unable to load page ${page}. Check your connection.`);
      return;
    }
  }
  if (token !== pageToken) return;
  currentPageVerses = mushafPageCache[page].map(a => ({ surah: a.surah.number, ayah: a.numberInSurah, ar: stripLeadingBismillah(a.text, a.surah.number, a.numberInSurah) }));
  renderMushafPageDOM(page, mushafPageCache[page]);
  updateReaderStats();
}

function renderMushafPageDOM(pageNum, ayahs) {
  const pageView = document.getElementById('reader-page-view');
  if (!pageView || !ayahs.length) return;
  const juz = ayahs[0].juz || 1;
  const uniqueSurahs = [];
  ayahs.forEach(a => { if (!uniqueSurahs.find(s => s.number === a.surah.number)) uniqueSurahs.push(a.surah); });
  const topPills = `<span class="r-mushaf-pill">الجزء ${toArabicDigits(juz)}</span>` +
    uniqueSurahs.map(s => `<span class="r-mushaf-pill">${s.name}</span>`).join('');

  const activeFont = getActiveFont();
  const indopak = state.arabicScript === 'Indopak';
  let html = '';
  let currentBlock = [];
  const flushBlock = () => {
    if (currentBlock.length) {
      html += `<div class="r-mushaf-body" style="font-family:${activeFont}; font-weight:${indopak?'600':'400'}; font-size:${Math.max(17, (indopak?state.arabicSize+2:state.arabicSize) - 6)}px; line-height:${indopak?'1.9':'2.05'};">${currentBlock.join(' ')}</div>`;
      currentBlock = [];
    }
  };

  ayahs.forEach(a => {
    if (a.numberInSurah === 1) {
      flushBlock();
      html += `
        <div class="r-surah-banner">
          <div class="r-banner-side">ترتيبها<br>${toArabicDigits(a.surah.number)}</div>
          <div class="r-banner-title">${a.surah.name}</div>
          <div class="r-banner-side">آياتها<br>${toArabicDigits(a.surah.numberOfAyahs || '')}</div>
        </div>
      `;
      if (a.surah.number !== 1 && a.surah.number !== 9) {
        html += `<div class="r-bismillah" style="font-family:${activeFont}; font-weight:${indopak?'600':'400'}; font-size:${indopak?'22px':'19px'};">${BISMILLAH_TEXT}</div>`;
      }
    }
    const cleaned = stripLeadingBismillah(a.text, a.surah.number, a.numberInSurah);
    currentBlock.push(`${formatTajwid(cleaned)}<span class="r-ayah-mark">${toArabicDigits(a.numberInSurah)}</span>`);
  });
  flushBlock();

  let transHtml = '';
  if (state.showTranslation) {
    const enLines = ayahs.filter(a => a.en).map(a =>
      `<div style="margin-bottom:6px;"><strong style="color:#6d28d9;">(${a.surah.number}:${a.numberInSurah})</strong> ${a.en}</div>`
    ).join('');
    if (enLines) {
      transHtml = `<div style="margin-top:10px; padding-top:10px; border-top:1.5px dashed #c98ca6; font-size:12px; line-height:1.55; color:#334155; text-align:left; direction:ltr;">${enLines}</div>`;
    }
  }

  document.getElementById('verse-juz').textContent = `Juz ${juz} • Printed Page ${pageNum} of 604`;
  pageView.innerHTML = `<div class="r-mushaf-inner"><div class="r-mushaf-top-pills">${topPills}</div>${html}${transHtml}<div class="r-mushaf-footer">${toArabicDigits(pageNum)}</div></div>`;
}

async function loadSurah(surahNum, surahName, startAyah = 1, fromGem = false, isSeparate = false) {
  const token = ++loadToken;
  if (!surahCache[surahNum]) {
    showToast(`Loading ${surahName}...`);
    try {
      surahCache[surahNum] = await getSurah(surahNum);
    } catch (err) {
      // Leave the current surah on screen: never show one surah's text under another's name
      if (token === loadToken) showToast(`Couldn't load ${surahName}. Check your connection.`);
      return;
    }
  }
  if (token !== loadToken) return; // a newer request has replaced this one
  VERSES = surahCache[surahNum];
  const idx = Math.min(VERSES.length - 1, Math.max(0, startAyah - 1));
  const name = surahNamesCache[surahNum] || surahName;
  if (!fromGem) state.activeGemTopic = '';
  state.isSeparateReading = isSeparate || fromGem;
  state.activeReaderSurahNum = surahNum; state.activeReaderSurah = name; state.activeReaderIdx = idx;
  if (!state.isSeparateReading) { state.currentSurahNum = surahNum; state.currentSurah = name; state.currentVerseIdx = idx; }
  state.currentMushafPage = VERSES[idx].page || 1;
  switchScreen('reader'); renderVerse(); renderTimer(); startReaderTimer(); save();
}
function resumeReading() { loadSurah(state.currentSurahNum, state.currentSurah, state.currentVerseIdx + 1); }
function openShortcut(num, name, ayah) { loadSurah(num, name, ayah, false, true); }
function currentIdx() { return Math.min(VERSES.length - 1, Math.max(0, state.isSeparateReading ? state.activeReaderIdx : state.currentVerseIdx)); }
function currentVerse() { return VERSES[currentIdx()]; }
function setIdx(i) { if (state.isSeparateReading) state.activeReaderIdx = i; else state.currentVerseIdx = i; }
function showInVerseMode(i) { state.readerMode = 'verse'; setIdx(i); renderVerse(); window.scrollTo(0, 0); }

function updateReaderStats() {
  const set = (id, val) => { document.getElementById(id).textContent = val; };
  const hasanat = state.hasanatToday, read = state.versesReadToday;
  set('r-stat-hasanat', hasanat >= 10000 ? (hasanat / 1000).toFixed(1) + 'K' : hasanat.toLocaleString());
  set('r-stat-verses', read);
  const goal = getGoal();
  set('r-goal-pill', `${goal.done} / ${goal.target} ${goal.unit.toLowerCase()}`);
  set('r-goal-check', goal.complete ? '✓' : '○');
  // What the next tap of the arrow will add: one verse, a surah or a page
  const list = state.readerMode === 'page' ? currentPageVerses : state.readerMode === 'list' ? VERSES : [currentVerse()];
  const gain = list.filter(v => !sessionRead.has(`${v.surah}:${v.ayah}`)).reduce((n, v) => n + verseReward(v), 0);
  set('r-next-reward', `+${gain.toLocaleString()}`);
}

function renderVerse() {
  const idx = Math.min(VERSES.length - 1, Math.max(0, state.isSeparateReading ? (state.activeReaderIdx || 0) : state.currentVerseIdx));
  const v = VERSES[idx] || VERSES[0];
  const titleNum = state.isSeparateReading ? (state.activeReaderSurahNum || state.sepSurahNum) : state.currentSurahNum;
  const titleName = state.isSeparateReading ? (state.activeReaderSurah || state.sepSurahName) : state.currentSurah;
  const showBismillah = titleNum !== 1 && titleNum !== 9;

  document.getElementById('reader-surah-title').textContent = `${titleNum}. ${titleName}`;
  document.getElementById('reader-meta').textContent = `Verse ${v.ayah} of ${VERSES.length}`;
  document.getElementById('verse-juz').textContent = `Juz ${v.juz || 1} • ${Math.max(0, VERSES.length - (idx + 1))} Verses left`;
  const bisEl = document.getElementById('verse-bismillah');
  if (bisEl) { bisEl.innerHTML = formatTajwid(BISMILLAH_TEXT); bisEl.style.display = (showBismillah && v.ayah === 1) ? 'block' : 'none'; applyScriptStyle(bisEl, 22); }
  const arEl = document.getElementById('verse-arabic');
  arEl.innerHTML = formatTajwid(v.ar); applyScriptStyle(arEl, state.arabicSize);
  document.getElementById('verse-translation').textContent = v.en;
  renderTimer();
  const letters = countLetters(v.ar);
  document.getElementById('verse-letters').textContent = `${letters} letters`;
  updateReaderStats();
  renderGuideBar();

  const gemBanner = document.getElementById('reader-gem-banner');
  if (state.activeGemTopic) { gemBanner.classList.add('show'); document.getElementById('reader-gem-topic').textContent = state.activeGemTopic; }
  else { gemBanner.classList.remove('show'); }

  const key = `${v.surah}:${v.ayah}`;
  document.getElementById('btn-fav').classList.toggle('active', state.favourites.includes(key));
  document.getElementById('btn-bm').classList.toggle('active', state.bookmarks.includes(key));

  const whiteCard = document.querySelector('.r-white-card');
  const transEl = document.getElementById('verse-translation');
  const bottomBar = document.getElementById('reader-bottom-bar');
  const listView = document.getElementById('reader-list-view');
  const pageView = document.getElementById('reader-page-view');
  const indopak = state.arabicScript === 'Indopak';

  if (state.readerMode === 'list') {
    whiteCard.style.display = 'none'; transEl.style.display = 'none'; pageView.style.display = 'none';
    listView.style.display = 'flex'; bottomBar.style.display = 'grid';
    const bisHeader = showBismillah ? `<div class="r-bismillah" style="font-family:${getActiveFont()}; font-weight:${indopak?'600':'400'}; border-bottom:1px solid #e2e8f0; padding:10px 0;">${BISMILLAH_TEXT}</div>` : '';
    listView.innerHTML = bisHeader + VERSES.map((item, i) => `
      <div class="r-list-row">
        <div class="card-row">
          <span style="font-size:10.5px; font-weight:800; color:#6d28d9; background:#f3e8ff; padding:2px 8px; border-radius:999px;">${titleName} ${item.surah}:${item.ayah}</span>
          <button class="r-white-icon" style="width:26px; height:26px; font-size:11px;" onclick="showInVerseMode(${i})">⤢</button>
        </div>
        <div class="arabic-text" style="font-family:${getActiveFont()}; font-weight:${indopak?'600':'400'}; font-size:${Math.max(19, (indopak?state.arabicSize+2:state.arabicSize) - 5)}px; line-height:${indopak?'1.85':'1.95'};">${formatTajwid(item.ar)}</div>
        ${state.showTranslation ? `<div class="r-list-en">${item.en}</div>` : ''}
      </div>
    `).join('');
  } else if (state.readerMode === 'page') {
    whiteCard.style.display = 'none'; transEl.style.display = 'none'; listView.style.display = 'none';
    pageView.style.display = 'flex'; bottomBar.style.display = 'grid';
    loadMushafPage(state.currentMushafPage || v.page || 1);
  } else {
    whiteCard.style.display = 'flex'; transEl.style.display = state.showTranslation ? 'block' : 'none';
    listView.style.display = 'none'; pageView.style.display = 'none'; bottomBar.style.display = 'grid';
  }
}

JavaScript
function finishReading() {
  try {
    if (typeof guide !== 'undefined' && guide && state.readerMode === 'verse' && typeof countGuideStep === 'function') {
      countGuideStep();
      showToast('Session saved');
      return switchScreen('home');
    }
    if (state.readerMode === 'page') {
      if (!currentPageVerses.length) return showToast('The page has not loaded yet');
      completePage();
    } else {
      const target = state.readerMode === 'list' ? VERSES : [currentVerse()].filter(Boolean);
      if (target.length && typeof markRead === 'function') markRead(target);
    }
    if (typeof save === 'function') save();
    showToast('Session saved');
    switchScreen('home');
  } catch (err) {
    console.error('finishReading failed:', err);
    if (typeof showToast === 'function') showToast(`Could not save: ${err.message}`);
  }
}
function completePage() {
  const rec = todayRecord(), page = state.currentMushafPage;
  if (!sessionRead.has(`page:${page}`)) { sessionRead.add(`page:${page}`); rec.pages++; }
  if (!state.readPages.includes(page)) state.readPages.push(page);
  if (state.readPages.length === 604) { state.totalCompletions++; state.readPages = []; showToast('MashaAllah, Qur\'an completed!'); }
  markRead(currentPageVerses);
}

function nextVerse() {
  if (guide && state.readerMode === 'verse') return moveGuide(1);
  if (state.vibrateOnTap && navigator.vibrate) navigator.vibrate(10);
  if (state.readerMode === 'page') {
    if (!currentPageVerses.length) return showToast('The page has not loaded yet');
    completePage();
    if (state.currentMushafPage < 604) loadMushafPage(state.currentMushafPage + 1);
    return;
  }
  const num = state.activeReaderSurahNum;
  const goNextSurah = () => { if (num < 114) loadSurah(num + 1, surahNamesCache[num + 1] || `Surah ${num + 1}`, 1, false, state.isSeparateReading); };
  if (state.readerMode === 'list') { markRead(VERSES); return goNextSurah(); }
  markRead([currentVerse()]);
  if (currentIdx() < VERSES.length - 1) { setIdx(currentIdx() + 1); renderVerse(); save(); }
  else goNextSurah();
}

function prevVerse() {
  if (guide && state.readerMode === 'verse') return moveGuide(-1);
  if (state.readerMode === 'page') {
    if (state.currentMushafPage > 1) loadMushafPage(state.currentMushafPage - 1);
    else showToast('Already at page 1');
    return;
  }
  if (state.readerMode === 'verse' && currentIdx() > 0) { setIdx(currentIdx() - 1); renderVerse(); save(); return; }
  const prev = state.activeReaderSurahNum - 1;
  const startAt = state.readerMode === 'verse' ? 999 : 1; // 999 = last verse
  if (prev >= 1) loadSurah(prev, surahNamesCache[prev] || `Surah ${prev}`, startAt, false, state.isSeparateReading);
}




// ---------- Surah / Juz / Verse picker (used by Home and Reading) ----------
// First verse of each of the 30 juz, as [surah, ayah]
function startSeparateReading() { loadSurah(state.sepSurahNum, state.sepSurahName, state.sepStartVerse, false, true); }
function toggleAudio() { return showToast('Audio is not built yet'); audioPlaying = !audioPlaying; document.getElementById('btn-audio').textContent = audioPlaying ? '⏸' : '▶'; showToast(audioPlaying ? 'Audio playing (preview)' : 'Audio paused'); }
function cycleSpeed() { speedIdx = (speedIdx + 1) % speeds.length; document.getElementById('btn-speed').textContent = speeds[speedIdx]; }
function toggleFavourite() { const v = VERSES[state.isSeparateReading?state.activeReaderIdx:state.currentVerseIdx]||VERSES[0]; const k=`${v.surah}:${v.ayah}`; state.favourites.includes(k)?state.favourites=state.favourites.filter(x=>x!==k):state.favourites.push(k); renderVerse(); updateHomeStats(); save(); }
function toggleBookmark() { const v = VERSES[state.isSeparateReading?state.activeReaderIdx:state.currentVerseIdx]||VERSES[0]; const k=`${v.surah}:${v.ayah}`; state.bookmarks.includes(k)?state.bookmarks=state.bookmarks.filter(x=>x!==k):state.bookmarks.push(k); renderVerse(); updateHomeStats(); save(); }

function openSavedList(kind) {
  const items = state[kind];
  openDrawer(`<div class="card-row"><strong>${kind === 'favourites' ? 'Favourites' : 'Bookmarks'} (${items.length})</strong><button class="pill-btn" onclick="closeReaderDrawer()">Close</button></div>`
    + (items.length ? items.map(key => {
      const [s, a] = key.split(':').map(Number);
      const name = surahNamesCache[s] || `Surah ${s}`;
      return `<button class="rec-item" onclick="closeReaderDrawer(); openShortcut(${s}, 'Surah ${s}', ${a})"><strong>${escapeHtml(name)} ${key}</strong><span>Read →</span></button>`;
    }).join('') : '<div class="card">Nothing saved yet. Use the heart or bookmark icon in the reader.</div>'));
}
