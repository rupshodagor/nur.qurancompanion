const state = {
  ramadan: false, hijriOffset: 0, days: {}, pauses: [], khatmDays: 30, firstUse: '', downloaded: [], maghrib: '18:00', recLog: {}, utc: {}, demo: null, goalMode: 'time', sync: {},
  dailyGoalEnabled: true, dailyMinutes: 5, streakPaused: false, activeGemTopic: '',
  currentSurah: 'Al-Fatihah', currentSurahNum: 1, currentVerseIdx: 0,
  activeReaderSurahNum: 1, activeReaderSurah: 'Al-Fatihah', activeReaderIdx: 0,
  isSeparateReading: false, sepSurahNum: 90, sepSurahName: 'Al-Balad', sepSurahMeta: 'The City | 20 Verses', sepStartVerse: 1,
  favourites: [], bookmarks: [], notes: [], learnedWords: [], wordsLearnedToday: 0,
  vocabFilter: 'all', vocabMode: 'hub',
  vocabStarred: [], vocabStrength: {}, vocabShowMeaning: false, vocabLearnIdx: 0,
  vocabFilterState: { strength: [], freq: [], starredOnly: false },
  quizScore: 0, quizTotal: 0, quizCurrent: null, quizOptions: [], quizAnswered: false, quizPicked: '',
  journeyMetric: 'Hasanat', journeyCalExpanded: false, journeySelectedDay: '', journeyMonthOffset: 0,
  lbTab: 'friends',
  readerMode: 'verse', arabicScript: 'Hafs', arabicSize: 27,
  showTajwid: false,
  showTranslation: false, showTransliteration: false, highlightWords: true, vibrateOnTap: true,
  totalCompletions: 0, readPages: [],
  currentMushafPage: 1
};

const SAVE_KEY = 'wird-v1';
const SAVED_FIELDS = ['hijriOffset','days','pauses','khatmDays','firstUse','dailyGoalEnabled','dailyMinutes','streakPaused','currentSurah','currentSurahNum','currentVerseIdx','sepSurahNum','sepSurahName','sepSurahMeta','sepStartVerse','favourites','bookmarks','notes','learnedWords','vocabStarred','vocabStrength','readerMode','arabicScript','arabicSize','showTajwid','showTranslation','vibrateOnTap','totalCompletions','readPages','downloaded','maghrib','recLog','utc','demo','lbTab','goalMode','sync'];
function dateKey(d = new Date()) { return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; }
function addDays(d, n) { const x = new Date(d); x.setDate(x.getDate() + n); return x; }
function dayRecord(key = dateKey()) { return state.days[key] || { verses: 0, hasanat: 0, seconds: 0, pages: 0, read: [] }; }
function todayRecord() { const k = dateKey(); return state.days[k] || (state.days[k] = dayRecord(k)); }
function isPaused(key) { return state.pauses.some(p => key >= p.from && (!p.to || key <= p.to)); }
function getStreak() {
  let n = 0, d = new Date();
  if (!dayRecord(dateKey(d)).verses) d = addDays(d, -1);
  while (state.firstUse && dateKey(d) >= state.firstUse) {
    const k = dateKey(d);
    if (dayRecord(k).verses) n++; else if (!isPaused(k)) break;
    d = addDays(d, -1);
  }
  return n;
}
Object.defineProperties(state, {
  versesReadToday: { get: () => dayRecord().verses },
  hasanatToday: { get: () => dayRecord().hasanat },
  streak: { get: getStreak }
});
function loadSaved() {
  try {
    const saved = JSON.parse(localStorage.getItem(SAVE_KEY) || '{}');
    SAVED_FIELDS.forEach(f => { if (saved[f] !== undefined) state[f] = saved[f]; });
  } catch (e) { /* storage blocked or corrupt: start fresh */ }
  if (!state.firstUse) state.firstUse = dateKey();
}
function save() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(Object.fromEntries(SAVED_FIELDS.map(f => [f, state[f]])))); } catch (e) {}
}
function escapeHtml(t) { return String(t ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c])); }
// Count Arabic letters only, not vowel marks or spaces
function countLetters(text) { return (String(text).match(/[\u0621-\u063A\u0641-\u064A\u0671-\u06D3]/g) || []).length; }
    // What has been counted since you opened the reader. Cleared when you leave it.
const sessionRead = new Set();
// Bismillah is shown above verse 1 (except surahs 1 and 9), so count it too
function verseReward(v) {
  const heading = v.ayah === 1 && v.surah !== 1 && v.surah !== 9 ? countLetters(BISMILLAH_TEXT) : 0;
  return (countLetters(v.ar) + heading) * 10;
}
function markRead(list) {
  utcToday();
  const rec = todayRecord();
  list.forEach(v => {
    const key = `${v.surah}:${v.ayah}`;
    if (sessionRead.has(key)) return; // no double count from going back and forth
    sessionRead.add(key);
    logRecitation(key);
    if (!rec.read.includes(key)) rec.read.push(key); // unique verses, for surah progress
    rec.verses++; rec.hasanat += verseReward(v);
    state.utc.verses++; state.utc.hasanat += verseReward(v);
    countPageEnd(rec, v);
  });
  updateHomeStats(); updateReaderStats(); save();
}
function applyGlobalArabicWeight() {
  const isBold = !!state.arabicBold;
  document.body.classList.toggle('arabic-bold', isBold);

  // Keep any Arabic Bold toggle buttons in sync
  document.querySelectorAll('.js-arabic-bold-toggle').forEach(btn => {
    btn.textContent = `Arabic: ${isBold ? 'Bold' : 'Normal'}`;
    btn.setAttribute('aria-pressed', String(isBold));
    btn.classList.toggle('active', isBold);
  });
}

function toggleArabicBold() {
  state.arabicBold = !state.arabicBold;
  if (typeof save === 'function') save();
  applyGlobalArabicWeight();
}
// Add to state object in js/core/state.js
translationSize: 15,
arabicBold: false,
habitsByDay: {}, // { '2027-01-01': { prayed: true, fasted: false, morning_adhkar: true } }

// Add 'translationSize', 'arabicBold', 'habitsByDay' to SAVED_FIELDS

function applyReaderTypography() {
  const arEl = document.getElementById('verse-arabic');
  const trEl = document.getElementById('verse-translation');
  if (arEl) {
    arEl.style.fontSize = `${Number(state.arabicSize || 27)}px`;
    arEl.style.fontWeight = state.arabicBold ? '700' : '400';
  }
  if (trEl) {
    trEl.style.fontSize = `${Number(state.translationSize || 15)}px`;
  }
}
