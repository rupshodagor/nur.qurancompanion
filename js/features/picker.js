const JUZ_STARTS = [[1,1],[2,142],[2,253],[3,93],[4,24],[4,148],[5,82],[6,111],[7,88],[8,41],[9,93],[11,6],[12,53],[15,1],[17,1],[18,75],[21,1],[23,1],[25,21],[27,56],[29,46],[33,31],[36,28],[39,32],[41,47],[46,1],[51,31],[58,1],[67,1],[78,1]];
let picker = { target: 'home', tab: 'chapter', surah: 1 };

function juzOf(surah, ayah) { return JUZ_STARTS.filter(([s, a]) => s < surah || (s === surah && a <= ayah)).length; }
async function loadSurahList() {
  if (ALL_SURAHS_LIST) return true;
  try { ALL_SURAHS_LIST = JSON.parse(localStorage.getItem('wird-surahs')); } catch (e) {}
  if (!ALL_SURAHS_LIST) {
    try {
      const json = await (await fetch('https://api.alquran.cloud/v1/surah')).json();
      if (json.code !== 200) return false;
      ALL_SURAHS_LIST = json.data;
      try { localStorage.setItem('wird-surahs', JSON.stringify(json.data)); } catch (e) {}
    } catch (e) { return false; }
  }
  ALL_SURAHS_LIST.forEach(s => { surahNamesCache[s.number] = s.englishName; });
  return true;
}
function pickerSelection() {
  return picker.target === 'home'
    ? { surah: state.currentSurahNum, ayah: state.currentVerseIdx + 1 }
    : { surah: state.sepSurahNum, ayah: state.sepStartVerse };
}
function openSheet(html) {
  openDrawer(`<div class="sheet-handle" onclick="closeReaderDrawer()" role="button" aria-label="Close"></div>${html}`);
  document.getElementById('reader-drawer-content').classList.add('picker');
  document.querySelector('.picker .selected')?.scrollIntoView?.({ block: 'start' });
}
async function openSurahPicker(target, tab = 'chapter') {
  picker = { target, tab, surah: 0 };
  if (!await loadSurahList()) return showToast("Couldn't load the surah list. Check your connection.");
  const tabs = ['juz', 'chapter'].map(t => `<button class="pk-tab ${tab === t ? 'active' : ''}" onclick="openSurahPicker('${target}', '${t}')">${t === 'juz' ? 'Juz' : 'Chapter'}</button>`).join('');
  openSheet(`<div class="pk-head"><div class="pk-tabs">${tabs}</div>
      <input class="pk-search" type="search" placeholder="🔍  Search" oninput="renderPickerRows(this.value)" /></div>
    <div id="pk-list"></div>`);
  renderPickerRows('');
  document.querySelector('.picker .selected')?.scrollIntoView?.({ block: 'center' });
}
function renderPickerRows(query) {
  const plain = t => String(t).toLowerCase().replace(/[^a-z0-9]/g, '');
  const q = plain(query), sel = pickerSelection();
  let rows;
  if (picker.tab === 'juz') {
    rows = JUZ_STARTS.map(([s, a], i) => ({ juz: i + 1, s, a, name: surahNamesCache[s] }))
      .filter(j => !q || plain(`juz${j.juz} ${j.name}`).includes(q) || String(j.juz) === q)
      .map(j => `<div class="pk-card ${juzOf(sel.surah, sel.ayah) === j.juz ? 'selected' : ''}" role="button" tabindex="0" onclick="choosePosition(${j.s}, ${j.a})">
          <div class="pk-main"><strong>Juz ${j.juz}</strong><span>Starts at ${escapeHtml(j.name)} ${j.s}:${j.a}</span></div></div>`);
  } else {
    rows = ALL_SURAHS_LIST
      .filter(s => !q || plain(s.englishName).includes(q) || plain(s.englishNameTranslation).includes(q) || String(s.number).startsWith(q))
      .map(s => `<div class="pk-card ${sel.surah === s.number ? 'selected' : ''}" role="button" tabindex="0" onclick="openVersePicker('${picker.target}', ${s.number})">
          <div class="pk-main"><strong>${s.number}. ${escapeHtml(s.englishName)}</strong><span>${escapeHtml(s.englishNameTranslation)}</span></div>
          <span class="pk-count">${s.numberOfAyahs} Verses</span>
          <button class="pk-dl" id="dl-${s.number}" onclick="event.stopPropagation(); downloadSurah(${s.number})" aria-label="Download for offline">${state.downloaded.includes(s.number) ? ICON_SAVED : ICON_DOWNLOAD}</button></div>`);
  }
  document.getElementById('pk-list').innerHTML = rows.join('') || '<div class="pk-empty">No matches</div>';
}
async function openVersePicker(target, surah) {
  if (!await loadSurahList()) return showToast("Couldn't load the surah list. Check your connection.");
  picker = { target, tab: 'verse', surah: surah || (target === 'home' ? state.currentSurahNum : state.sepSurahNum) };
  openSheet(`<div class="pk-head"><h3 class="pk-title">Select Verse</h3>
      <input class="pk-search" type="search" inputmode="numeric" placeholder="🔍  Search" oninput="renderVerseGrid(this.value)" /></div>
    <div id="pk-grid"></div>`);
  renderVerseGrid('');
}
function renderVerseGrid(query) {
  const sel = pickerSelection(), total = ALL_SURAHS_LIST[picker.surah - 1].numberOfAyahs;
  const nums = Array.from({ length: total }, (_, i) => i + 1).filter(n => String(n).startsWith(query.trim()));
  document.getElementById('pk-grid').innerHTML = nums.map(n =>
    `<button class="pk-num ${sel.surah === picker.surah && sel.ayah === n ? 'selected' : ''}" onclick="choosePosition(${picker.surah}, ${n})">${n}</button>`).join('');
}
// Saves the choice and closes the sheet. Stays on the current screen.
function choosePosition(surah, ayah) {
  const meta = ALL_SURAHS_LIST[surah - 1];
  if (picker.target === 'home') {
    state.currentSurahNum = surah; state.currentSurah = meta.englishName; state.currentVerseIdx = ayah - 1;
  } else {
    state.sepSurahNum = surah; state.sepSurahName = meta.englishName; state.sepStartVerse = ayah;
    state.sepSurahMeta = `${meta.englishNameTranslation} | ${meta.numberOfAyahs} Verses`;
    renderReadingCards();
  }
  closeReaderDrawer();
}
function renderReadingCards() {
  document.getElementById('sep-surah-name').textContent = state.sepSurahName;
  document.getElementById('sep-surah-meta').textContent = state.sepSurahMeta;
  document.getElementById('sep-verse-label').textContent = `Verse ${state.sepStartVerse}`;
}

// ---------- Offline surahs ----------
const ICON_DOWNLOAD = '<svg viewBox="0 0 24 24"><path d="M7 18a5 5 0 1 1 1-9.9A6 6 0 0 1 19.5 10 4 4 0 0 1 18 18"/><path d="M12 11v10m-3-3 3 3 3-3"/></svg>';
const ICON_SAVED = '<svg viewBox="0 0 24 24"><path d="M5 13l4 4L19 7"/></svg>';
function offlineStore(mode, action) {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open('wird', 1);
    open.onupgradeneeded = () => open.result.createObjectStore('surahs');
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const tx = open.result.transaction('surahs', mode), req = action(tx.objectStore('surahs'));
      tx.oncomplete = () => { open.result.close(); resolve(req.result); };
      tx.onerror = tx.onabort = () => { open.result.close(); reject(tx.error); };
    };
  });
}
async function fetchSurah(num) {
  const json = await (await fetch(`https://api.alquran.cloud/v1/surah/${num}/editions/quran-uthmani,en.sahih`)).json();
  if (json.code !== 200) throw new Error('Bad response');
  const [ar, en] = json.data;
  if (ar.ayahs.length !== en.ayahs.length) throw new Error('Incomplete surah');
  surahNamesCache[num] = ar.englishName;
  return ar.ayahs.map((a, i) => ({
    surah: num, ayah: a.numberInSurah, juz: a.juz, page: a.page,
    ar: stripLeadingBismillah(a.text.replace(/\uFEFF/g, ''), num, a.numberInSurah),
    en: en.ayahs[i].text
  }));
}
async function getSurah(num) {
  try { const saved = await offlineStore('readonly', st => st.get(num)); if (saved) return saved; } catch (e) {}
  return fetchSurah(num);
}
async function downloadSurah(num) {
  if (state.downloaded.includes(num)) return showToast('Already saved for offline reading');
  showToast(`Downloading ${surahNamesCache[num]}...`);
  try {
    const verses = await fetchSurah(num);
    await offlineStore('readwrite', st => st.put(verses, num));
    state.downloaded.push(num); save();
    const btn = document.getElementById(`dl-${num}`);
    if (btn) btn.innerHTML = ICON_SAVED;
    showToast('Saved for offline reading');
  } catch (e) { showToast("Download didn't work. Check your connection."); }
}
