// ---------- Listen to the verse on screen ----------
// Add-on file: load it after the other scripts and before js/main.js.
// Audio: Mishary Alafasy, streamed from the Islamic Network CDN (alquran.cloud).

const verseAudio = new Audio();
let verseAudioKey = '';
let verseAudioToken = 0;

function audioButton(playing) {
  audioPlaying = playing;
  const button = document.getElementById('btn-audio');
  if (!button) return;
  button.textContent = playing ? '⏸' : '▶';
  button.setAttribute('aria-label', playing ? 'Pause recitation' : 'Play recitation');
}

function stopVerseAudio() {
  verseAudioToken++;
  verseAudio.pause();
  verseAudioKey = '';
  audioButton(false);
}

// The audio files are numbered 1 to 6236 across the whole Qur'an
function ayahNumber(v) {
  if (!Array.isArray(ALL_SURAHS_LIST) || !ALL_SURAHS_LIST.length) return null;
  return ALL_SURAHS_LIST
    .filter(s => s.number < v.surah)
    .reduce((n, s) => n + s.numberOfAyahs, v.ayah);
}

toggleAudio = async function () {
  const v = typeof currentVerse === 'function' ? currentVerse() : null;
  if (!v) return;

  const key = `${v.surah}:${v.ayah}`;
  if (verseAudioKey === key && !verseAudio.paused) {
    verseAudio.pause();
    return audioButton(false);
  }

  const token = ++verseAudioToken;

  if (verseAudioKey !== key) {
    if ((!Array.isArray(ALL_SURAHS_LIST) || !ALL_SURAHS_LIST.length) && typeof loadSurahList === 'function') {
      const ok = await loadSurahList();
      if (token !== verseAudioToken) return;
      if (!ok) return showToast('Audio needs a connection');
    }

    const num = ayahNumber(v);
    if (!num) return showToast('Audio index is not ready yet');

    verseAudioKey = key;
    verseAudio.src = `https://cdn.islamic.network/quran/audio/128/ar.alafasy/${num}.mp3`;
  }

  verseAudio.playbackRate = parseFloat(speeds[speedIdx]) || 1;
  try {
    await verseAudio.play();
    if (token !== verseAudioToken) return;
    audioButton(true);
  } catch (e) {
    if (token !== verseAudioToken) return;
    audioButton(false);
    showToast('Tap play again');
  }
};

const baseSpeed = typeof cycleSpeed === 'function' ? cycleSpeed : () => {};
cycleSpeed = function () {
  baseSpeed();
  verseAudio.playbackRate = parseFloat(speeds[speedIdx]) || 1;
};

verseAudio.addEventListener('playing', () => {
  if (verseAudioKey) audioButton(true);
});
verseAudio.addEventListener('pause', () => {
  if (verseAudioKey && verseAudio.ended) audioButton(false);
});
verseAudio.addEventListener('ended', () => audioButton(false));
verseAudio.addEventListener('error', () => {
  if (!verseAudioKey) return;
  const failedSrc = verseAudio.currentSrc || verseAudio.src;
  if (failedSrc && !failedSrc.includes(`/${ayahNumber(currentVerse() || {})}.mp3`)) return;
  stopVerseAudio();
  showToast("Couldn't play. Check your connection.");
});

// Stop when you move to another verse, change reading mode or leave the reader
const baseRenderVerse = typeof renderVerse === 'function' ? renderVerse : () => {};
renderVerse = function () {
  baseRenderVerse();
  const v = typeof currentVerse === 'function' ? currentVerse() : null;
  if (!v) return;
  if (verseAudioKey && (state.readerMode !== 'verse' || verseAudioKey !== `${v.surah}:${v.ayah}`)) {
    stopVerseAudio();
  }
};

const baseSwitchScreen = typeof switchScreen === 'function' ? switchScreen : () => {};
switchScreen = function (name) {
  if (name !== 'reader') stopVerseAudio();
  baseSwitchScreen(name);
};

// Make the buttons visible again, whatever styling index.html gives them
(function showAudioButtons() {
  const css = document.head.appendChild(document.createElement('style'));
  css.textContent = `
    #btn-audio { width:34px !important; height:34px !important; border-radius:50% !important; background:#7c3aed !important; color:#fff !important; display:flex !important; align-items:center; justify-content:center; cursor:pointer; }
    #btn-speed { color:#2e1065 !important; font-size:11px !important; font-weight:800; cursor:pointer; }`;
  const speed = document.getElementById('btn-speed');
  if (speed) {
    speed.parentElement.style.display = 'flex';
    speed.parentElement.style.visibility = 'visible';
    speed.parentElement.style.pointerEvents = 'auto';
    speed.textContent = speeds[speedIdx];
  }
  audioButton(false);
  if (typeof loadSurahList === 'function') loadSurahList(); // ready before the first tap, which iPhones require
})();
