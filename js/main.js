function init() {
  loadSaved();
  syncRamadanFromHijri();
  setDailyMinutes(state.dailyMinutes);
  setKhatmDays(state.khatmDays);
  document.getElementById('btn-goal-toggle').textContent = state.dailyGoalEnabled ? 'On' : 'Off';
  renderReadingCards();
  renderAyahOfDay();
  handleInviteLink();
  updateHomeStats();
  setInterval(save, 5000);
  syncNow();
  setInterval(syncNow, 30000);
  setInterval(renderRecommended, 60000);
  window.addEventListener('pagehide', save);
  document.addEventListener('visibilitychange', () => { if (document.hidden) { save(); syncNow(); } else { syncNow(); syncRamadanFromHijri(); updateHomeStats(); } });
<button
  type="button"
  class="pill-btn js-arabic-bold-toggle"
  aria-pressed="false"
  onclick="toggleArabicBold()"
>
  Arabic: Normal
</button>
}
init();
