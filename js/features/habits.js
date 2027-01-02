// ---------- Daily habits, plus separate Arabic / English text settings ----------
// Add-on file: load it after the other scripts and before js/main.js.
// It does not require changes to index.html beyond that one <script> line.

SAVED_FIELDS.push('englishSize', 'showEnglish', 'arabicBold', 'habits', 'customHabits', 'habitsOptional', 'habitCounts');
Object.assign(state, { englishSize: 16.5, showEnglish: true, arabicBold: false, habits: {}, customHabits: [], habitsOptional: false, habitCounts: {} });

// ===== 1. Text settings =====
function applyTextStyles() {
  let tag = document.getElementById('text-prefs');
  if (!tag) { tag = document.head.appendChild(document.createElement('style')); tag.id = 'text-prefs'; }
  const e = state.englishSize;
  const hideEn = state.showEnglish === false;
  tag.textContent = `
    .translation-text { font-size:${e}px !important; ${hideEn ? 'display:none !important;' : ''} }
    .r-list-en, .h-en { font-size:${Math.max(11, e - 3)}px !important; ${hideEn ? 'display:none !important;' : ''} }
    #reader-page-view .r-mushaf-inner > div[style*="dashed"] { font-size:${Math.max(11, e - 4)}px !important; ${hideEn ? 'display:none !important;' : ''} }
    ${state.arabicBold ? '.arabic-text, .r-mushaf-body, .r-bismillah, .h-ar { -webkit-text-stroke-width:0.6px; }' : ''}`;
}
function setEnglishSize(value) {
  state.englishSize = parseFloat(value);
  const label = document.getElementById('en-size-label');
  if (label) label.textContent = `${state.englishSize}px`;
  document.querySelectorAll('.en-preview').forEach(el => { el.style.fontSize = `${state.englishSize - 3}px`; });
  applyTextStyles(); save();
}
function toggleEnglishTranslation(button) {
  state.showEnglish = state.showEnglish === false;
  button.textContent = state.showEnglish ? 'On' : 'Off';
  button.className = `toggle-pill ${state.showEnglish ? 'on' : 'off'}`;
  applyTextStyles(); save();
}
function toggleArabicBold(button) {
  state.arabicBold = !state.arabicBold;
  button.textContent = state.arabicBold ? 'On' : 'Off';
  button.className = `toggle-pill ${state.arabicBold ? 'on' : 'off'}`;
  applyTextStyles(); save();
}
const baseReaderSettings = openReaderSettingsDrawer;
openReaderSettingsDrawer = function (backToApp = false) {
  baseReaderSettings(backToApp);
  const arabicLabel = document.getElementById('size-label');
  if (!arabicLabel) return;
  arabicLabel.previousElementSibling.textContent = 'Arabic size';
  const showEn = state.showEnglish !== false;
  arabicLabel.closest('.card').insertAdjacentHTML('beforeend', `
    <div class="card-row"><strong style="font-size:12.5px;">English translation</strong><button class="toggle-pill ${showEn ? 'on' : 'off'}" onclick="toggleEnglishTranslation(this)">${showEn ? 'On' : 'Off'}</button></div>
    <div class="card-row" style="font-size:12px; color:var(--muted);"><span>English size</span><strong id="en-size-label" style="color:var(--text);">${state.englishSize}px</strong></div>
    <input type="range" min="12.5" max="26" step="0.5" value="${state.englishSize}" oninput="setEnglishSize(this.value)" style="width:100%; accent-color:var(--accent);" />
    <div class="card-row"><strong style="font-size:12.5px;">Bold Arabic</strong><button class="toggle-pill ${state.arabicBold ? 'on' : 'off'}" onclick="toggleArabicBold(this)">${state.arabicBold ? 'On' : 'Off'}</button></div>`);
};

// ===== 2. Reading texts =====
// Please have a scholar check these texts and references before publishing.
const HABIT_DUAS = {
  istighfar: { ar: 'اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي، فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ',
    en: 'O Allah, You are my Lord; none has the right to be worshipped but You. You created me and I am Your servant, and I keep Your covenant and promise as best I can. I seek refuge in You from the evil of what I have done. I acknowledge Your favour upon me and I acknowledge my sin, so forgive me, for none forgives sins but You.', ref: 'Sayyid al-Istighfar • Bukhari', times: 1 },
  bismillah: { ar: 'بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ',
    en: 'In the name of Allah, with whose name nothing on earth or in heaven can cause harm, and He is the All-Hearing, the All-Knowing.', ref: 'Abu Dawud, Tirmidhi', times: 3 },
  tahlil: { ar: 'لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ',
    en: 'None has the right to be worshipped but Allah alone, without partner. His is the dominion and His is the praise, and He is able to do all things.', ref: 'Bukhari, Muslim', times: 100 },
  tasbih: { ar: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ', en: 'Glory and praise be to Allah.', ref: 'Bukhari, Muslim', times: 100 },
  waking: { ar: 'الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ', en: 'Praise be to Allah who gave us life after causing us to die, and to Him is the resurrection.', ref: 'Bukhari', times: 1 },
  sleep: { ar: 'بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا', en: 'In Your name, O Allah, I die and I live.', ref: 'Bukhari', times: 1 },
  iftar: { ar: 'ذَهَبَ الظَّمَأُ وَابْتَلَّتِ الْعُرُوقُ وَثَبَتَ الْأَجْرُ إِنْ شَاءَ اللَّهُ', en: 'The thirst has gone, the veins are moistened and the reward is confirmed, if Allah wills.', ref: 'Abu Dawud', times: 1 }
};
const HABIT_KURSI = [2, 255, 255], HABIT_QULS = [[112, 1, 4], [113, 1, 5], [114, 1, 6]];
const HABIT_ADHKAR = [HABIT_KURSI, ...HABIT_QULS, 'istighfar', 'bismillah', 'tahlil', 'tasbih'];

// ===== 3. The habit list =====
const HABIT_PERIODS = { pray: 'Prayers', morning: 'Morning', day: 'During the day', evening: 'Evening', night: 'Night & bedtime', any: 'Any time', mine: 'My habits' };
function habitList(key) {
  const date = new Date(`${key}T12:00:00`), dow = date.getDay();
  const diff = Math.round((date - new Date(`${dateKey()}T12:00:00`)) / 86400000);
  const h = getHijriInfo((state.hijriOffset || 0) + diff);
  const forbidden = (h.month === 10 && h.day === 1) || (h.month === 12 && h.day >= 10 && h.day <= 13);
  const list = [];
  const add = (id, title, period, ref = '', read = null, optional = false) => list.push({ id, title, period, ref, read, optional });

  ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'].forEach(p => add(p.toLowerCase(), p === 'Dhuhr' && dow === 5 ? "Dhuhr / Jumu'ah" : p, 'pray'));
  if (!forbidden) {
    const why = [h.month === 9 && 'Ramadan', dow === 1 && 'Monday', dow === 4 && 'Thursday', h.day >= 13 && h.day <= 15 && 'White day',
      h.month === 1 && (h.day === 9 || h.day === 10) && 'Ashura', h.month === 12 && h.day === 9 && 'Arafah'].filter(Boolean);
    add('fast', 'Fasted', 'day', why.join(' · ') || 'Voluntary');
  }
  add('waking', 'Waking du’a and siwak', 'morning', 'Bukhari, Muslim', ['waking']);
  add('am_adhkar', 'Morning adhkar', 'morning', 'Tap to read', HABIT_ADHKAR);
  add('duha', 'Duha prayer', 'morning', 'Bukhari, Muslim');
  add('pm_adhkar', 'Evening adhkar', 'evening', 'Tap to read', HABIT_ADHKAR);
  add('mulk', 'Surah al-Mulk', 'night', 'Tirmidhi', [[67, 1, 30]]);
  add('baqarah', 'Last 2 verses of al-Baqarah', 'night', 'Bukhari, Muslim', [[2, 285, 286]]);
  add('kursi', 'Ayat al-Kursi before sleep', 'night', 'Bukhari', [HABIT_KURSI]);
  add('quls', 'Last 3 surahs before sleep', 'night', 'Bukhari', HABIT_QULS);
  add('sajdah', 'Surah as-Sajdah', 'night', 'Tirmidhi; grading discussed', [[32, 1, 30]]);
  add('kafirun', 'Surah al-Kafirun', 'night', 'Abu Dawud', [[109, 1, 6]]);
  add('sleep', 'Sleep with wudu, on the right side', 'night', 'Bukhari, Muslim', ['sleep']);
  add('witr', 'Witr', 'night', 'Bukhari, Muslim');
  add('tahajjud', 'Tahajjud', 'night', 'Muslim');
  if (dow === 5) {
    add('kahf', 'Surah al-Kahf', 'day', 'Hakim; grading debated', [[18, 1, 110]]);
    add('ghusl', 'Friday ghusl', 'morning', 'Bukhari, Muslim');
    add('early', 'Go early to Jumu’ah', 'day', 'Bukhari, Muslim');
    add('salawat', 'Abundant salawat', 'any', 'Abu Dawud');
    add('hour', 'Du’a in the accepted hour', 'evening', 'Bukhari, Muslim');
  }
  if (h.month === 9) {
    add('suhoor', 'Suhoor', 'morning', 'Bukhari, Muslim');
    add('iftar', 'Break the fast promptly', 'evening', 'Bukhari, Muslim', ['iftar']);
    add('taraweeh', 'Taraweeh', 'night', 'Bukhari, Muslim');
    if (h.day >= 21) add('qadr', 'Seek Laylat al-Qadr', 'night', 'Bukhari, Muslim');
  }
  add('wudu_prayer', '2 rak’ahs after wudu', 'any', 'Bukhari, Muslim', null, true);
  add('kinship', 'Kindness to parents and family', 'any', 'Bukhari, Muslim', null, true);
  add('charity', 'Charity or feeding someone', 'any', 'Bukhari, Muslim', null, true);
  add('harm', 'Remove harm from a path', 'any', 'Muslim', null, true);
  state.customHabits.forEach(c => add(c.id, c.title, 'mine'));
  return { hijri: h, forbidden, items: list.filter(i => state.habitsOptional || !i.optional || state.habits[key]?.[i.id]) };
}

// ===== 4. Home card and habits screen =====
// The habit day turns over at 4am, the same as the Nightly Recitations card
const habitToday = () => dateKey(new Date(Date.now() - 4 * 3600000));
let habitDay = habitToday(), habitMonth = 0;
const doneOn = (key, id) => !!state.habits[key]?.[id];
const doneCount = (key, items) => items.filter(i => doneOn(key, i.id)).length;

function setHabit(id, value, key = habitDay) {
  const day = state.habits[key] || (state.habits[key] = {});
  if (value) day[id] = 1;
  else { delete day[id]; clearCounts(key, id); }
  save(); linkToRecitations(id, value, key); renderHabits(); renderHabitCard();
}

// ----- Two-way link with the Nightly Recitations card -----
const HABIT_LINKED = ['kursi', 'baqarah', 'mulk', 'sajdah', 'kafirun', 'quls', 'kahf'];
// The day a habit belongs to for the current recitation session (al-Kahf starts Thursday evening but counts for Friday)
function linkedDay(id, rec) {
  const day = rec.session.split(':')[0], date = new Date(`${day}T12:00:00`);
  return id === 'kahf' && date.getDay() === 4 ? dateKey(addDays(date, 1)) : day;
}
const versesOf = parts => parts.flatMap(([s, from, to]) => Array.from({ length: to - from + 1 }, (_, i) => `${s}:${from + i}`));
function writeRecLog(session, keys, count) {
  const log = state.recLog[session] || (state.recLog = { [session]: {} })[session];
  keys.forEach(k => { if (count) log[k] = Math.max(log[k] || 0, count); else delete log[k]; });
  save();
}
function linkToRecitations(id, value, key) {
  const rec = getRecommendation(), item = RECITATIONS[id];
  if (!HABIT_LINKED.includes(id) || !rec.items.includes(item) || linkedDay(id, rec) !== key) return;
  writeRecLog(rec.session, versesOf(item.parts), value ? item.times || 1 : 0);
  renderRecommended();
}
function syncRecitations() {
  const rec = getRecommendation();
  HABIT_LINKED.forEach(id => {
    const item = RECITATIONS[id];
    if (!rec.items.includes(item)) return;
    const day = linkedDay(id, rec), p = itemProgress(item, state.recLog[rec.session] || {});
    if (p.done === p.total && !doneOn(day, id)) { (state.habits[day] || (state.habits[day] = {}))[id] = 1; save(); }
    else if (p.done < p.total && doneOn(day, id)) writeRecLog(rec.session, versesOf(item.parts), item.times || 1);
  });
}
function renderHabitCard() {
  const card = document.getElementById('habit-card');
  if (!card) return;
  const key = habitToday(), { items } = habitList(key), done = doneCount(key, items);
  card.innerHTML = `<div class="card-row"><div><strong style="font-size:15px;">🗓️ Daily habits</strong><div style="font-size:12px; color:var(--muted); margin-top:3px;">${done} of ${items.length} done today</div></div><span style="font-size:20px;">›</span></div>
    <div class="progress-track" style="margin-top:10px;"><div class="progress-fill" style="width:${items.length ? (done / items.length) * 100 : 0}%;"></div></div>`;
}
function openHabits() { habitDay = habitToday(); switchScreen('habits'); renderHabits(); }
function renderHabits() {
  const screen = document.getElementById('screen-habits');
  const { hijri, forbidden, items } = habitList(habitDay);
  const title = habitDay === habitToday() ? 'Today' : new Date(`${habitDay}T12:00:00`).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
  const row = i => `<div class="h-row ${doneOn(habitDay, i.id) ? 'done' : ''}">
      <button class="h-main" onclick="${i.read ? `openHabitReading('${i.id}')` : `setHabit('${i.id}', ${!doneOn(habitDay, i.id)})`}">
        <span>${escapeHtml(i.title)}</span>${i.ref || i.read ? `<small>${i.read ? '📖 ' : ''}${i.ref}</small>` : ''}</button>
      ${i.period === 'mine' ? `<button class="h-x" onclick="removeHabit('${i.id}')" aria-label="Delete habit">🗑</button>` : ''}
      <button class="h-tick" onclick="setHabit('${i.id}', ${!doneOn(habitDay, i.id)})" aria-label="Mark done">${doneOn(habitDay, i.id) ? '✓' : ''}</button>
    </div>`;
  screen.innerHTML = `
    <div class="card-row">
      <button class="pill-btn" onclick="switchScreen('home')">‹ Home</button>
      <strong style="font-size:17px;">Daily habits</strong>
      <button class="pill-btn" onclick="habitMonth=0; openHabitMonth()">📅 Month</button>
    </div>
    <div class="card card-row">
      <div><strong>${title}: ${doneCount(habitDay, items)} / ${items.length}</strong><div style="font-size:11.5px; color:var(--muted);">${hijri.label}</div></div>
      ${habitDay === habitToday() ? '' : '<button class="pill-btn" onclick="habitDay=habitToday(); renderHabits()">Back to today</button>'}
    </div>
    ${forbidden ? '<div class="lb-caption">No fasting today (Eid / Tashriq).</div>' : ''}
    ${Object.entries(HABIT_PERIODS).map(([period, label]) => {
      const group = items.filter(i => i.period === period);
      if (!group.length) return '';
      return `<div class="section-title">${label}</div>` + (period === 'pray'
        ? `<div class="h-prayers">${group.map(i => `<button class="${doneOn(habitDay, i.id) ? 'done' : ''}" onclick="setHabit('${i.id}', ${!doneOn(habitDay, i.id)})">${doneOn(habitDay, i.id) ? '✓' : '○'}<small>${i.title}</small></button>`).join('')}</div>`
        : group.map(row).join(''));
    }).join('')}
    <form class="h-add" onsubmit="event.preventDefault(); addHabit(this.elements.name.value)"><input name="name" class="field" maxlength="40" placeholder="Add your own habit" required /><button class="btn-primary">Add</button></form>
    <button class="pill-btn" onclick="state.habitsOptional=!state.habitsOptional; save(); renderHabits(); renderHabitCard();">${state.habitsOptional ? 'Hide' : 'Show'} optional deeds</button>`;
}
function addHabit(name) {
  const title = name.trim();
  if (!title) return;
  state.customHabits.push({ id: `c${Date.now()}`, title });
  save(); renderHabits(); renderHabitCard();
}
function removeHabit(id) {
  if (!confirm('Delete this habit?')) return;
  state.customHabits = state.customHabits.filter(c => c.id !== id);
  save(); renderHabits(); renderHabitCard();
}

// ===== 5. Reading sheet =====
async function openHabitReading(id) {
  const key = habitDay, item = habitList(key).items.find(i => i.id === id);
  const head = `<div class="card-row"><strong>${escapeHtml(item.title)}</strong><button class="pill-btn" onclick="closeReaderDrawer()">Close</button></div>`;
  openDrawer(`${head}<div class="lb-caption">Loading…</div>`);
  let cards = 0;
  // Every text is a tap counter: once for most, more where it is repeated. It turns green when complete.
  const block = (ar, en, note, times = 1, parts = null) => {
    const slot = cards++, n = cardCount(key, id, slot, times, parts);
    return `<div class="card h-count ${n >= times ? 'done' : ''}" role="button" tabindex="0" data-key="${key}" data-id="${id}" data-slot="${slot}" data-times="${times}" data-verses="${parts ? versesOf(parts) : ''}" onclick="countDhikr(this)">
      <div class="h-ar" dir="rtl" style="font-family:${getActiveFont()}; font-size:${state.arabicSize}px;">${ar}</div><div class="h-en">${en}</div><div style="font-size:11px; color:var(--muted); margin-top:6px;">${note}</div>
      <div class="card-row" style="margin-top:10px;"><strong class="h-num">${countLabel(n, times)}</strong><button class="pill-btn" onclick="event.stopPropagation(); resetDhikr(this.closest('.h-count'))">↺ Reset</button></div></div>`;
  };
  let html = '';
  try {
    for (const part of item.read) {
      if (typeof part === 'string') {
        const d = HABIT_DUAS[part];
        html += block(d.ar, d.en, d.ref, d.times);
        continue;
      }
      const [surah, from, to] = part;
      const verses = surahCache[surah] || (surahCache[surah] = await getSurah(surah));
      const note = `Qur’an ${surah}:${from}${to > from ? `–${to}` : ''}`;
      const times = surah > 111 ? 3 : 1; // the last three surahs are recited three times
      const chosen = verses.slice(from - 1, to);
      html += block(chosen.map(v => `${v.ar} <span class="r-ayah-mark">${toArabicDigits(v.ayah)}</span>`).join(' '), chosen.map(v => v.en).join(' '), note, times, [part]);
    }
  } catch (e) {
    html += '<div class="lb-caption">Couldn’t load the Qur’an text. Check your connection and try again.</div>';
  }
  const title = document.querySelector('#reader-drawer-content strong')?.textContent;
  if (!document.getElementById('reader-drawer').classList.contains('open') || title !== item.title) return;
  openDrawer(`${head}${html}<button class="btn-primary" onclick="habitDay='${key}'; finishHabitReading('${key}', '${id}'); closeReaderDrawer();">✓ Mark all read</button>`);
}
// Saved count, or full if the habit was ticked, or what was already read from the Nightly card
function cardCount(key, id, slot, times, parts) {
  if (doneOn(key, id)) return times;
  let n = state.habitCounts[key]?.[`${id}|${slot}`] || 0;
  if (parts && HABIT_LINKED.includes(id)) {
    const rec = getRecommendation();
    if (linkedDay(id, rec) === key) n = Math.max(n, Math.min(...versesOf(parts).map(v => state.recLog[rec.session]?.[v] || 0)));
  }
  return Math.min(n, times);
}
const countLabel = (n, times) => n >= times ? '✓ Read' : times > 1 ? `${n} / ${times} • tap to count` : 'Tap when read';
function storeCount(card, n) {
  const { key, id, slot } = card.dataset;
  (state.habitCounts[key] || (state.habitCounts[key] = {}))[`${id}|${slot}`] = n;
  Object.keys(state.habitCounts).sort().slice(0, -7).forEach(old => delete state.habitCounts[old]);
}
function clearCounts(key, id) {
  Object.keys(state.habitCounts[key] || {}).forEach(k => { if (k.startsWith(`${id}|`)) delete state.habitCounts[key][k]; });
}
function showCount(card, n) {
  const times = Number(card.dataset.times);
  card.dataset.n = n;
  storeCount(card, n);
  card.querySelector('.h-num').textContent = countLabel(n, times);
  card.classList.toggle('done', n >= times);
}
const shownCount = card => card.classList.contains('done') ? Number(card.dataset.times) : Number(card.dataset.n ?? state.habitCounts[card.dataset.key]?.[`${card.dataset.id}|${card.dataset.slot}`] ?? 0);
// Keeps the linked Nightly card in step with one text
function linkCard(card, value) {
  const { key, id, verses, times } = card.dataset;
  if (!verses || !HABIT_LINKED.includes(id)) return;
  const rec = getRecommendation();
  if (!rec.items.includes(RECITATIONS[id]) || linkedDay(id, rec) !== key) return;
  writeRecLog(rec.session, verses.split(','), value ? Number(times) : 0);
  renderRecommended();
}
function countDhikr(card) {
  const { key, id } = card.dataset, times = Number(card.dataset.times), now = shownCount(card);
  if (now >= times) return;
  showCount(card, now + 1);
  if (navigator.vibrate) navigator.vibrate(now + 1 === times ? 60 : 10);
  if (now + 1 < times) return save();
  linkCard(card, true);
  if ([...document.querySelectorAll('#reader-drawer-content .h-count')].every(c => c.classList.contains('done'))) {
    setHabit(id, true, key);
    showToast('All read, MashaAllah ✓');
  } else save();
}
function resetDhikr(card) {
  const { key, id } = card.dataset;
  // Keep the other texts as they are, then untick the habit
  const others = [...document.querySelectorAll('#reader-drawer-content .h-count')].filter(c => c !== card).map(c => [c, shownCount(c)]);
  if (doneOn(key, id)) {
    delete state.habits[key][id];
    linkToRecitations(id, false, key);
    others.forEach(([c, n]) => { storeCount(c, n); if (n >= Number(c.dataset.times)) linkCard(c, true); });
    renderHabits(); renderHabitCard();
  }
  showCount(card, 0);
  linkCard(card, false);
  save();
}
function finishHabitReading(key, id) {
  document.querySelectorAll('#reader-drawer-content .h-count').forEach(c => showCount(c, Number(c.dataset.times)));
  setHabit(id, true, key);
}

// ===== 6. Monthly tracker: habits down the side, days across, one colour per week =====
const HABIT_WEEK_COLOURS = ['#f472b6', '#facc15', '#34d399', '#fb923c', '#a78bfa'];
function openHabitMonth() {
  const now = new Date(), first = new Date(now.getFullYear(), now.getMonth() + habitMonth, 1, 12);
  const length = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  const today = habitToday(), rows = new Map(), weeks = [];
  const days = Array.from({ length }, (_, i) => {
    const date = addDays(first, i), key = dateKey(date), items = habitList(key).items;
    const week = Math.floor(i / 7), w = weeks[week] || (weeks[week] = { done: 0, total: 0 });
    const ids = new Set(items.map(x => x.id));
    items.forEach(x => rows.set(x.id, x.title));
    const done = doneCount(key, items);
    // Days before the app was first used don't count against you
    const counts = key <= today && (!state.firstUse || key >= state.firstUse || done > 0);
    if (counts) { w.done += done; w.total += items.length; }
    return { n: i + 1, key, ids, future: key > today, share: counts && items.length ? done / items.length : 0,
      colour: HABIT_WEEK_COLOURS[week], letter: 'SMTWTFS'[date.getDay()] };
  });
  const cell = (d, id) => {
    if (!d.ids.has(id)) return '<td></td>';
    return `<td style="background:${d.colour}1f;"><i style="${doneOn(d.key, id) ? `background:${d.colour}; border-color:${d.colour};` : ''}${d.future ? 'opacity:0.25;' : ''}"></i></td>`;
  };
  const open = d => d.future ? '' : `onclick="habitDay='${d.key}'; closeReaderDrawer(); renderHabits();"`;
  openDrawer(`
    <div class="card-row"><strong>Monthly tracker</strong><button class="pill-btn" onclick="closeReaderDrawer()">Close</button></div>
    <div class="card-row"><button class="pill-btn" onclick="habitMonth--; openHabitMonth()">‹</button><strong>${first.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}</strong><button class="pill-btn" ${habitMonth >= 0 ? 'disabled' : ''} onclick="habitMonth++; openHabitMonth()">›</button></div>
    <div class="h-grid"><table>
      <tr class="h-bars"><th>Daily %</th>${days.map(d => `<td ${open(d)}><small>${d.share ? Math.round(d.share * 100) : ''}</small><b style="height:${Math.round(d.share * 44)}px; background:${d.colour};"></b></td>`).join('')}</tr>
      <tr class="h-dates"><th>Habit</th>${days.map(d => `<td ${open(d)} class="${d.key === today ? 'today' : ''}" style="background:${d.colour}55;"><small>${d.letter}</small>${d.n}</td>`).join('')}</tr>
      ${[...rows].map(([id, title]) => `<tr><th>${escapeHtml(title)}</th>${days.map(d => cell(d, id)).join('')}</tr>`).join('')}
    </table></div>
    <div class="lb-caption">Swipe sideways. Tap a date to view or edit that day.</div>
    <div class="h-weeks">${weeks.map((w, i) => {
      const pct = w.total ? Math.round(w.done / w.total * 100) : 0;
      return `<div><small>Week ${i + 1}</small><div class="h-donut" style="background:conic-gradient(${HABIT_WEEK_COLOURS[i]} ${pct}%, rgba(255,255,255,0.1) 0);"><span>${pct}%</span></div><small>${w.done} / ${w.total}</small></div>`;
    }).join('')}</div>`);
  const grid = document.querySelector('.h-grid'), mark = grid.querySelector('.today');
  if (mark) grid.scrollLeft = Math.max(0, mark.offsetLeft - grid.clientWidth + mark.offsetWidth + 8);
}

// ===== 7. Put it on the page =====
(function setUpHabits() {
  const css = document.head.appendChild(document.createElement('style'));
  css.textContent = `
    .h-row { display:flex; align-items:center; gap:8px; background:var(--card); border:1px solid var(--border); border-radius:14px; padding:4px 10px 4px 14px; margin-top:-6px; }
    .h-row.done { border-color:var(--green); background:rgba(16,185,129,0.1); }
    .h-main { flex:1; display:flex; flex-direction:column; gap:2px; text-align:left; background:none; border:none; color:var(--text); font:600 13.5px inherit; font-family:inherit; padding:8px 0; cursor:pointer; }
    .h-main small { font-size:11px; font-weight:500; color:var(--muted); }
    .h-x { background:none; border:none; cursor:pointer; opacity:0.6; }
    .h-tick { width:32px; height:32px; flex-shrink:0; border-radius:50%; border:1.5px solid var(--muted); background:none; color:#fff; font-weight:800; cursor:pointer; }
    .h-row.done .h-tick { background:var(--green); border-color:var(--green); }
    .h-prayers { display:grid; grid-template-columns:repeat(5,1fr); gap:6px; }
    .h-prayers button { display:flex; flex-direction:column; align-items:center; gap:4px; padding:10px 0; border-radius:14px; border:1px solid var(--border); background:var(--card); color:var(--text); font-size:18px; cursor:pointer; }
    .h-prayers button.done { background:var(--green); border-color:var(--green); }
    .h-prayers small { font-size:10.5px; font-weight:700; }
    .h-add { display:flex; gap:8px; }
    .h-add .field { flex:1; min-width:0; }
    .h-add button { width:auto; }
    .h-count { cursor:pointer; user-select:none; }
    .h-count.done { border-color:var(--green); background:rgba(16,185,129,0.12); }
    .h-ar { text-align:right; line-height:2.1; }
    .h-en { line-height:1.6; margin-top:8px; color:#ede9fe; }
    .h-grid { overflow-x:auto; flex-shrink:0; border:1px solid var(--border); border-radius:12px; position:relative; }
    .h-grid table { border-collapse:collapse; font-size:11px; }
    .h-grid th { position:sticky; left:0; z-index:1; background:#1d1836; text-align:left; font-weight:600; min-width:104px; max-width:104px; padding:5px 8px; line-height:1.25; }
    .h-grid td { min-width:23px; height:24px; text-align:center; padding:0; border:1px solid rgba(255,255,255,0.06); }
    .h-grid i { display:inline-block; width:13px; height:13px; border-radius:50%; border:1.5px solid rgba(255,255,255,0.25); vertical-align:middle; }
    .h-grid .h-bars td { height:62px; vertical-align:bottom; cursor:pointer; }
    .h-bars b { display:block; margin:0 4px; border-radius:4px 4px 0 0; }
    .h-bars small { font-size:8px; color:var(--muted); }
    .h-dates td { font-weight:700; cursor:pointer; padding:3px 0; }
    .h-dates td small { display:block; font-size:8.5px; opacity:0.7; }
    .h-dates td.today { outline:2px solid #fff; outline-offset:-2px; }
    .h-weeks { display:grid; grid-template-columns:repeat(5,1fr); gap:4px; text-align:center; }
    .h-weeks small { font-size:10px; color:var(--muted); }
    .h-donut { width:46px; height:46px; margin:4px auto; border-radius:50%; display:flex; align-items:center; justify-content:center; }
    .h-donut span { width:34px; height:34px; border-radius:50%; background:#1d1836; display:flex; align-items:center; justify-content:center; font-size:10px; font-weight:800; }`;

  const screen = document.createElement('section');
  screen.className = 'screen';
  screen.id = 'screen-habits';
  document.querySelector('.bottom-nav').before(screen);

  // The habits card takes the level card's place on Home (levels stay in the reader)
  const level = document.querySelector('#screen-home .level-card');
  if (level) {
    const card = document.createElement('div');
    card.id = 'habit-card';
    card.className = 'card';
    card.style.cursor = 'pointer';
    card.onclick = openHabits;
    level.before(card);
    level.style.display = 'none';
  }

  const baseHomeStats = updateHomeStats;
  updateHomeStats = function () { syncRecitations(); baseHomeStats(); applyTextStyles(); renderHabitCard(); };
  // Verses recited in the reader tick the matching habit
  const baseLog = logRecitation;
  logRecitation = function (key) { baseLog(key); syncRecitations(); renderHabitCard(); };

  // Cloud backup: combine ticks from both devices instead of replacing a day
  if (typeof mergeBackup === 'function') {
    const baseMerge = mergeBackup;
    mergeBackup = function (remote) {
      const mine = state.habits, custom = state.customHabits;
      baseMerge(remote);
      const merged = { ...(remote.habits || {}) };
      Object.entries(mine).forEach(([k, d]) => { merged[k] = { ...merged[k], ...d }; });
      state.habits = merged;
      state.habitCounts = { ...(remote.habitCounts || {}), ...state.habitCounts };
      state.customHabits = [...new Map([...custom, ...(remote.customHabits || [])].map(c => [c.id, c])).values()];
    };
  }
})();
