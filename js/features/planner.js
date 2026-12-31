function setDailyMinutes(m, isCustom = false) {
  const mins = Math.max(1, Math.min(120, m || 1)); state.dailyMinutes = mins;
  [1,3,5].forEach(x => { const e=document.getElementById('gm-'+x); if(e) e.textContent=(!isCustom&&x===mins)?'●':'○'; });
  const c=document.getElementById('gm-custom'); if(c) c.textContent=(isCustom||![1,3,5].includes(mins))?'●':'○';
  const l = mins * 19345;
  document.getElementById('yr-letters').textContent = l.toLocaleString();
  document.getElementById('yr-hasanat').textContent = (l * 10).toLocaleString() + ' hasanat';
  save();
}
function setKhatmDays(days, btn) {
  const c = Math.max(1, Math.min(365, parseInt(days,10)||30));
  document.getElementById('khatm-slider').value = c;
  document.querySelectorAll('#screen-planner .seg-btn').forEach(b=>b.classList.toggle('active', b.textContent === `${c}d`));
  state.khatmDays = c; save();
  const p = 604 / c;
  document.getElementById('khatm-target-label').textContent = `${c} ${c===1?'Day':'Days'}`;
  document.getElementById('khatm-pages-day').textContent = p.toFixed(1);
  document.getElementById('khatm-mins-day').textContent = `~${Math.round(p*3.5)}m`;
  document.getElementById('khatm-per-prayer').textContent = `~${(p/5).toFixed(1)} pages`;
}
function toggleDailyGoal() {
  state.dailyGoalEnabled = !state.dailyGoalEnabled;
  const b = document.getElementById('btn-goal-toggle');
  b.textContent = state.dailyGoalEnabled ? 'On' : 'Off';
  b.style.background = state.dailyGoalEnabled ? 'var(--green)' : 'var(--card-2)';
  b.style.color = state.dailyGoalEnabled ? '#042f2e' : 'var(--text)';
  updateHomeStats(); save();
}
function openManageStreak() { openDrawer(`<div class="card-row"><strong>Manage Streak</strong><button class="pill-btn" onclick="closeReaderDrawer()">Close</button></div><div class="card"><strong style="font-size:14px;">💧 Pause for menstruation</strong><p style="font-size:12.5px; color:var(--muted); margin:8px 0;">Days you pause never break your streak.</p><button class="btn-primary" onclick="toggleStreakPause()">${state.streakPaused?'Resume Streak':'⏸ Pause Streak'}</button></div>`); }

function toggleStreakPause() {
  state.streakPaused = !state.streakPaused;
  if (state.streakPaused) state.pauses.push({ from: dateKey(), to: null });
  else { const p = state.pauses[state.pauses.length - 1]; if (p) p.to = dateKey(addDays(new Date(), -1)); }
  showToast(state.streakPaused ? 'Streak paused' : 'Streak resumed');
  closeReaderDrawer(); updateHomeStats(); save();
}
