function getRecommendation(now = new Date()) {
  const mins = now.getHours() * 60 + now.getMinutes();
  const [h, m] = state.maghrib.split(':').map(Number), maghrib = h * 60 + m;
  // Jumu'ah runs from Thursday Maghrib to Friday Maghrib
  const jumuah = (now.getDay() === 4 && mins >= maghrib) || (now.getDay() === 5 && mins < maghrib);
  let slot, title, ids;
  if (mins < 240 || mins >= maghrib + 90) { slot = 'night'; title = 'Nightly Recitations'; ids = ['kursi', 'baqarah', 'mulk', 'sajdah', 'kafirun', 'quls']; }
  else if (mins < 720) { slot = 'morning'; title = 'Morning Recitations'; ids = ['qulsDay']; if (now.getDay() === 5) ids.push('fajrSajdah', 'fajrInsan'); }
  else if (mins >= maghrib - 180) { slot = 'evening'; title = 'Evening Recitations'; ids = ['qulsDay']; }
  else { slot = 'day'; title = 'Daily Recitations'; ids = []; }
  if (jumuah) { ids.push('kahf'); title = slot === 'night' ? "Jumu'ah Night" : "Jumu'ah Recitations"; }
  // A night that passes midnight stays one session
  const session = `${dateKey(new Date(now - 4 * 3600000))}:${slot}`;
  const icon = jumuah ? '🕌' : { night: '🌙', morning: '🌅', evening: '🌇', day: '☀️' }[slot];
  const e = maghrib - 180, eveningAt = `${String(Math.floor(e / 60)).padStart(2, '0')}:${String(e % 60).padStart(2, '0')}`;
  return { slot, title, icon, eveningAt, session, items: ids.map(id => RECITATIONS[id]) };
}
function itemProgress(item, log) {
  let done = 0, total = 0;
  item.parts.forEach(([s, from, to]) => {
    for (let a = from; a <= to; a++) { total += item.times || 1; done += Math.min(item.times || 1, log[`${s}:${a}`] || 0); }
  });
  return { done, total };
}
function renderRecommended() {
  const rec = getRecommendation(), log = state.recLog[rec.session] || {};
  const progress = rec.items.map(i => itemProgress(i, log));
  const done = progress.reduce((n, p) => n + p.done, 0), total = progress.reduce((n, p) => n + p.total, 0);
  document.getElementById('rec-title').textContent = rec.title;
  document.getElementById('rec-icon').textContent = rec.icon;
  document.getElementById('rec-sub').textContent = !total ? `Evening recitations start at ${rec.eveningAt}`
    : done === total ? 'Completed, MashaAllah ✓' : 'Complete the challenge & earn hasanats';
  document.getElementById('rec-count').textContent = total ? `${done} / ${total} verses` : 'Nothing set right now';
  document.getElementById('rec-bar').style.width = `${total ? done / total * 100 : 0}%`;
  document.getElementById('rec-items').innerHTML = rec.items.map((item, i) => {
    const p = progress[i];
    return `<button class="rec-item" onclick="event.stopPropagation(); startGuide(${i})">
      <div><strong>${item.title}</strong><div style="font-size:11px; color:var(--muted);">${item.source}</div></div>
      <span style="font-size:12px; color:var(--accent-2); font-weight:700;">${p.done === p.total ? '✓' : p.done ? `${p.done}/${p.total}` : 'Read →'}</span></button>`;
  }).join('');
}
// ---------- Guided recitation: → plays the recommended list in order ----------
let guide = null;
function guideQueue(items) {
  const queue = [];
  items.forEach((item, itemIndex) => {
    // "3 times" repeats the whole set: 112, 113, 114, then again
    for (let pass = 0; pass < (item.times || 1); pass++) {
      item.parts.forEach(([surah, from, to]) => {
        for (let ayah = from; ayah <= to; ayah++) queue.push({ surah, ayah, pass, item, itemIndex });
      });
    }
  });
  return queue;
}
// itemIndex: start at that item. Without it: start at the first verse not yet recited.
async function startGuide(itemIndex) {
  const rec = getRecommendation(), log = state.recLog[rec.session] || {};
  const queue = guideQueue(rec.items);
  if (!queue.length) return showToast('Nothing set for this time');
  const start = itemIndex === undefined
    ? queue.findIndex(q => (log[`${q.surah}:${q.ayah}`] || 0) <= q.pass)
    : queue.findIndex(q => q.itemIndex === itemIndex);
  const previousMode = guide ? guide.previousMode : state.readerMode;
  guide = { queue, index: 0, counted: new Set(), previousMode, loading: false };
  state.readerMode = 'verse';
  if (!await showGuideStep(Math.max(0, start))) endGuide();
}
async function showGuideStep(index) {
  const run = guide, step = run.queue[index];
  run.loading = true;
  run.index = index;
  if (VERSES[0].surah === step.surah && document.getElementById('screen-reader').classList.contains('active')) {
    setIdx(step.ayah - 1); renderVerse(); window.scrollTo(0, 0);
  } else await loadSurah(step.surah, step.item.name, step.ayah, false, true);
  run.loading = false;
  const v = currentVerse();
  return v.surah === step.surah && v.ayah === step.ayah;
}
function countGuideStep() {
  if (guide.counted.has(guide.index)) return;
  guide.counted.add(guide.index);
  const v = currentVerse();
  sessionRead.delete(`${v.surah}:${v.ayah}`); // a repeat in the list is a new recitation
  markRead([v]);
}
async function moveGuide(delta) {
  if (guide.loading) return;
  const from = guide.index, to = from + delta;
  if (to < 0) return showToast('This is the start of the list');
  if (delta > 0) countGuideStep();
  if (to >= guide.queue.length) {
    switchScreen('home');
    return showToast('Recommended recitations completed ✓');
  }
  const run = guide;
  if (!await showGuideStep(to)) run.index = from; // could not load: stay where we were
  renderGuideBar();
}
function endGuide() {
  if (!guide) return;
  state.readerMode = guide.previousMode;
  guide = null;
  renderGuideBar();
}
function renderGuideBar() {
  const bar = document.getElementById('guide-bar');
  bar.style.display = guide ? 'block' : 'none';
  if (!guide) return;
  const step = guide.queue[guide.index];
  document.getElementById('guide-title').textContent = step.item.title.replace(', 3 times', step.item.times ? ` • round ${step.pass + 1} of 3` : '');
  document.getElementById('guide-step').textContent = `${guide.index + 1} / ${guide.queue.length}`;
  document.getElementById('guide-fill').style.width = `${(guide.index + 1) / guide.queue.length * 100}%`;
}
function logRecitation(key) {
  const { session } = getRecommendation();
  const log = state.recLog[session] || (state.recLog = { [session]: {} })[session];
  log[key] = (log[key] || 0) + 1;
}
function setMaghrib(value) { if (value) { state.maghrib = value; save(); renderRecommended(); } }
// Today's goal follows whichever Planner option was picked last
