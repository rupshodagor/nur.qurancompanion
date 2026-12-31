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
  setInterval(renderRecommended, 60000);
  window.addEventListener('pagehide', save);
  document.addEventListener('visibilitychange', () => { if (document.hidden) save(); else { syncRamadanFromHijri(); updateHomeStats(); } });
}
init();
