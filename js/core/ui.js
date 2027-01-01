function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg; t.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2200);
}

function switchScreen(name) {
  if (name !== 'reader') { if (sessionRead.size) syncStats(); sessionRead.clear(); endGuide(); }
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  const target = document.getElementById('screen-' + name);
  if (target) target.classList.add('active');
  document.querySelectorAll('.bnav-btn').forEach(b => b.classList.toggle('active', b.dataset.screen === name));
  if (name === 'circle') renderLeaderboard();
  if (name === 'journal') renderJournal();
  if (name === 'home') updateHomeStats();
  window.scrollTo(0, 0);
}

function openDrawer(html) {
  const box = document.getElementById('reader-drawer-content'), wrap = document.getElementById('reader-drawer');
  const heading = () => box.querySelector('strong')?.textContent;
  const before = wrap.classList.contains('open') ? heading() : null, y = box.scrollTop;
  box.classList.remove('picker'); box.innerHTML = html; wrap.classList.add('open');
  box.scrollTop = before && before === heading() ? y : 0;
}
function closeReaderDrawer() { document.getElementById('reader-drawer').classList.remove('open'); updateHomeStats(); save(); }
function closeDayStatsModal() { document.getElementById('day-stats-modal').classList.remove('open'); }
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
