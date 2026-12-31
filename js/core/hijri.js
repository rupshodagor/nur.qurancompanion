const HIJRI_MONTHS = [
  '', 'Muharram', 'Safar', 'Rabi al-Awwal', 'Rabi al-Thani',
  'Jumada al-Ula', 'Jumada al-Thani', 'Rajab', 'Sha\'ban',
  'Ramadan', 'Shawwal', 'Dhu al-Qi\'dah', 'Dhu al-Hijjah'
];

function getHijriInfo(offsetDays = state.hijriOffset || 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  let day, month, year;
  try {
    const parts = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', {
      day: 'numeric', month: 'numeric', year: 'numeric'
    }).formatToParts(d);
    month = parseInt((parts.find(p => p.type === 'month') || {}).value, 10);
    day = parseInt((parts.find(p => p.type === 'day') || {}).value, 10);
    year = parseInt((parts.find(p => p.type === 'year') || {}).value, 10);
  } catch (e) {}

  if (!month || month < 1 || month > 12 || !day || !year) {
    const jd = Math.floor(d.getTime() / 86400000) + 2440588;
    let l = jd - 1948440 + 10632;
    const n = Math.floor((l - 1) / 10631);
    l = l - 10631 * n + 354;
    const j = (Math.floor((10985 - l) / 5316)) * (Math.floor((50 * l) / 17719))
            + (Math.floor(l / 5670)) * (Math.floor((43 * l) / 15238));
    l = l - (Math.floor((30 - j) / 15)) * (Math.floor((17719 * j) / 50))
          - (Math.floor(j / 16)) * (Math.floor((15238 * j) / 43)) + 29;
    month = Math.floor((24 * l) / 709);
    day = l - Math.floor((709 * month) / 24);
    year = 30 * n + j - 30;
  }

  const monthName = HIJRI_MONTHS[month] || HIJRI_MONTHS[1];
  return {
    day, month, year, monthName,
    label: `${day} ${monthName} ${year} AH`,
    isRamadan: month === 9
  };
}

function updateHomeDates() {
  const now = new Date();
  const engEl = document.getElementById('home-eng-date');
  const hijriEl = document.getElementById('home-hijri-date');
  if (engEl) {
    engEl.textContent = now.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
  }
  if (hijriEl) {
    const h = getHijriInfo(state.hijriOffset);
    hijriEl.textContent = h.label;
  }
}

function syncRamadanFromHijri() {
  const info = getHijriInfo(state.hijriOffset);
  state.ramadan = info.isRamadan;
  const btn = document.getElementById('btn-ramadan');
  if (btn) btn.innerHTML = `🌙 <span>${state.ramadan ? 'On' : 'Off'}</span>`;
  updateHomeDates();
  return info;
}

function adjustHijriOffset(delta) {
  state.hijriOffset = Math.max(-3, Math.min(3, (state.hijriOffset || 0) + delta));
  const info = syncRamadanFromHijri();
  showToast(`${info.label}${info.isRamadan ? ' — Ramadan mode On' : ''}`);
  openSettingsDrawer();
}

function toggleRamadan() {
  state.ramadan = !state.ramadan;
  document.getElementById('btn-ramadan').innerHTML = `🌙 <span>${state.ramadan ? 'On' : 'Off'}</span>`;
  showToast(state.ramadan ? 'Ramadan mode enabled' : 'Ramadan mode off');
}
