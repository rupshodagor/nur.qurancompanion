function toggleRecommended() {
  const items = document.getElementById('rec-items');
  items.classList.toggle('open');
  document.getElementById('rec-chevron').textContent = items.classList.contains('open') ? '▴' : '▾';
}

function switchHomePeriod(period, btn) {
  btn.parentElement.querySelectorAll('.seg-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  updateHomeStats(period);
}

function updateHomeStats(period = state.homePeriod || 'today') {
  state.homePeriod = period;
  const from = period === 'week' ? dateKey(addDays(new Date(), -6)) : period === 'all' ? '' : dateKey();
  const total = Object.entries(state.days).filter(([k]) => k >= from).reduce((t, [, d]) => (
    { verses: t.verses + d.verses, hasanat: t.hasanat + d.hasanat, seconds: t.seconds + d.seconds, pages: t.pages + d.pages }
  ), { verses: 0, hasanat: 0, seconds: 0, pages: 0 });
  const set = (id, val) => { document.getElementById(id).textContent = val; };
  const read = state.versesReadToday, goal = getGoal(), done = goal.complete;
  set('home-streak', state.streak);
  set('q-hero-label', goal.label);
  set('q-hero-verses', `${goal.done}/${goal.target}${goal.unit === 'min' ? ' min' : ''}`);
  renderPlannerGoal();
  set('q-hero-surah', `${state.currentSurahNum} ${state.currentSurah} • Ayah ${state.currentVerseIdx + 1}`);
  set('q-hero-hasanat', total.hasanat.toLocaleString());
  set('q-stat-verses', total.verses);
  set('q-stat-time', formatDuration(total.seconds));
  set('q-stat-pages', total.pages);
  renderLevel();
  set('home-hasanat', `${state.hasanatToday.toLocaleString()} Hasanat today`);
  set('home-verses-goal', `${goal.done} / ${goal.target} ${goal.unit}`);
  set('home-words-count', state.learnedWords.length);
  set('home-words-total', COMMON_WORDS.length);
  set('fav-count', state.favourites.length);
  set('bm-count', state.bookmarks.length);
  document.getElementById('lvl-bar').style.width = `${Math.min(100, goal.done / goal.target * 100)}%`;
  set('q-goal-pct', `${completionPct()}% of Qur'an`);
  set('q-goal-juz', `Juz ${juzOf(state.currentSurahNum, state.currentVerseIdx + 1)} of 30`);
  renderRecommended();
  const badge = document.getElementById('q-goal-badge');
  badge.textContent = done ? 'Completed' : 'In Progress';
  badge.style.background = done ? '#34d399' : '#fde68a';
  document.getElementById('streak-reminder').style.display = read > 0 || !state.dailyGoalEnabled ? 'none' : 'flex';
  renderDayStrip();
}
// ---------- Recommended recitations by day and time ----------
// Only add an item with its hadith reference and grading, and have a scholar check the list.
function getGoal() {
  if (state.goalMode === 'khatm') {
    const target = Math.ceil(6236 / state.khatmDays), done = state.versesReadToday; // 6,236 verses in the Qur'an
    return { done, target, unit: 'Verses', label: 'Per Day Verses', complete: done >= target };
  }
  const seconds = dayRecord().seconds, target = state.dailyMinutes;
  return { done: Math.floor(seconds / 60), target, unit: 'min', label: 'Per Day Time', complete: seconds >= target * 60 };
}
function useGoal(mode) {
  state.goalMode = mode; save(); updateHomeStats(); updateReaderStats();
  showToast(`Daily goal: ${getGoal().target} ${getGoal().unit.toLowerCase()}`);
}
function renderPlannerGoal() {
  const g = getGoal();
  document.getElementById('planner-goal').textContent = `Home goal: ${g.target} ${g.unit.toLowerCase()} a day (${state.goalMode === 'khatm' ? `finish in ${state.khatmDays} days` : 'time goal'})`;
}
function completionPct() { return +(state.readPages.length / 604 * 100).toFixed(2); }
function renderDayStrip() {
  const now = new Date(), monday = addDays(now, -((now.getDay() + 6) % 7)), today = dateKey();
  document.getElementById('day-strip').innerHTML = [...'MTWTFSS'].map((letter, i) => {
    const k = dateKey(addDays(monday, i));
    return `<button class="q-day-pill ${dayClass(k, today)}" onclick="openDayStats('${k}')" aria-label="${k}">${letter}</button>`;
  }).join('');
}
function dayClass(k, today = dateKey()) {
  if (k === today) return 'today';
  if (dayRecord(k).verses) return 'done';
  return k < today && k >= state.firstUse && !isPaused(k) ? 'missed' : '';
}
function renderAyahOfDay() {
  const all = GEMS.flatMap(g => g.verses);
  const v = all[Math.floor(Date.now() / 86400000) % all.length];
  document.getElementById('aotd-text').textContent = v.en;
  document.getElementById('aotd-ref').textContent = `[${v.n} ${v.s}:${v.a}]`;
}
