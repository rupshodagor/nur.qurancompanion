const LEVELS = [[1,'Mubtadi','The Beginner'],[3,'Talib','The Seeker'],[5,'Qari','The Reciter'],[10,"Muta'allim",'The Learner'],[15,'Mutadabbir','The Reflector'],
  [20,"Muta'ammil",'The Contemplator'],[25,'Mukhlis','The Sincere One'],[30,'Raghib','The Eager Seeker'],[40,'Mushtaq','The Longing One'],[45,'Muwazib','The Consistent One'],
  [50,'Salik','The Traveller'],[55,'Mustarshid','The Guidance Seeker'],[60,'Mujtahid','The Diligent One'],[75,'Sabir','The Patient One'],[90,'Shakir','The Grateful One'],
  [120,"Khashi'",'The Humble One'],[150,'Thabit','The Steadfast One'],[180,'Muneeb','The Returning One'],[270,'Talib Al-Hikmah','Seeker of Wisdom'],[360,'Sahib Al-Quran','Companion of the Quran'],
  [361,'Taj Al-Noor','The Crown of Light']];
function levelFor(seconds) { return LEVELS.filter(l => seconds >= l[0] * 60).length; }
function levelGroup(n) { return n > 20 ? 'Ultimate Achievement' : n > 10 ? 'Path of Guidance' : 'Seeds of Iman'; }
function levelTime(min) { return min > 360 ? '6+ hours' : min < 60 ? `${min} min` : `${Math.floor(min / 60)}h${min % 60 ? ` ${min % 60}m` : ''}`; }
const LEVEL_ICONS = ['🌱','🔍','📖','📚','💭','🌙','🤍','🔥','💫','🔁',
  '🧭','🗺️','💪','⏳','🤲','🌾','⛰️','🕊️','💡','📿','👑'];
function renderStreakIcon() {
  const iconEl = document.getElementById('streak-icon');
  const btn = document.getElementById('streak-btn');
  if (!iconEl || !btn) return;
  const days = state.streak;
  const [icon, colour] = state.streakPaused ? ['❄️', '#7dd3fc']
    : days >= 365 ? ['👑', '#facc15']
    : days >= 100 ? ['🕌', '#34d399']
    : days >= 30 ? ['🌙', '#a78bfa']
    : days >= 7 ? ['🌟', '#fbbf24']
    : days >= 1 ? ['🔥', '#fb923c']
    : ['🕯️', ''];
  iconEl.textContent = icon;
  btn.style.borderColor = colour;
  btn.style.boxShadow = colour ? `0 0 10px ${colour}` : '';
}
function renderLevel() {
  const n = levelFor(dayRecord().seconds), l = LEVELS[n - 1], num = String(n).padStart(2, '0');
  const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
  const icon = LEVEL_ICONS[Math.max(0, n - 1)];
  set('lvl-num', num);
  set('r-lvl-num', num);
  set('lvl-icon', icon);
  set('r-lvl-icon', icon);
  set('lvl-group', levelGroup(n));
  set('lvl-title', l ? `${l[1]} • ${l[2]}` : '1m for Lvl 01');
  set('r-lvl-title', l ? `${l[1]} • ${l[2]}` : '1m for Lvl 01');
renderStreakIcon();
}
function openLevelsDrawer() {
  const now = levelFor(dayRecord().seconds);
  openDrawer(`<div class="card-row"><strong>21 Daily Levels</strong><button class="pill-btn" onclick="closeReaderDrawer()">Close</button></div>
    <div class="lb-caption">Based on today's reading time. Starts again each day.</div>` + LEVELS.map(([min, name, meaning], i) =>
    `${i % 10 === 0 ? `<div class="section-title">${levelGroup(i + 1)}</div>` : ''}<div class="rec-item"><div><strong>Lvl ${String(i + 1).padStart(2, '0')} • ${name}</strong><div style="font-size:11px; color:var(--muted);">${meaning} • ${levelTime(min)} daily</div></div>
      <span style="color:var(--green);">${i + 1 === now ? 'Current' : i + 1 < now ? '✓' : ''}</span></div>`).join(''));
}

// A page counts when you reach its last verse, or the end of a surah
function countPageEnd(rec, v) {
  if (!v.page) return; // page mode counts its own pages
  const list = surahCache[v.surah] || VERSES, next = list.find(x => x.surah === v.surah && x.ayah === v.ayah + 1);
  if (next && next.page === v.page) return;
  if (!sessionRead.has(`page:${v.page}`)) { sessionRead.add(`page:${v.page}`); rec.pages++; }
  if (next && !state.readPages.includes(v.page)) state.readPages.push(v.page);
}

// ---------- Cloud backup (only when the user turns it on) ----------
