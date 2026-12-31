function openGemsDrawer() {
  openDrawer(`<div class="card-row"><strong>Quranic Gems (${GEMS.length})</strong><button class="pill-btn" onclick="closeReaderDrawer()">Close</button></div><div class="grid-2">${GEMS.map(g=>`<div class="feature-card" style="border-top:3px solid ${g.color};" onclick="openGemTopicList('${g.title.replace(/'/g,"\\'")}')"><div class="feature-ico" style="background:${g.color}26; color:${g.color};">${g.icon}</div><h3>${g.title}</h3><p>${gemSearchCache[g.title] ? gemSearchCache[g.title].length + ' verses loaded' : 'Tap to load all'}</p></div>`).join('')}</div>`);
}
function openGemTopicList(title, curatedOnly = false) {
  const g = GEMS.find(x => x.title === title); if (!g) return;
  const safeTitle = g.title.replace(/'/g, "\\'");
  const loadedAll = gemSearchCache[g.title];
  if (!curatedOnly && !loadedAll) {
    loadAllGemVerses(title);
    return;
  }
  const curatedList = (g.verses.length >= 5 || !loadedAll)
    ? g.verses.slice(0, 5)
    : [...g.verses, ...loadedAll.filter(lv => !g.verses.some(cv => cv.s === lv.s && cv.a === lv.a))].slice(0, 5);
  const listVerses = curatedOnly ? curatedList : (loadedAll || curatedList);
  openDrawer(`
    <div class="card-row"><strong>${g.icon} ${g.title} (${listVerses.length})</strong><button class="pill-btn" onclick="openGemsDrawer()">← Topics</button></div>
    <div class="grid-2">
      <button class="btn-primary" style="width:100%;" onclick="openRandomGemVerse('${safeTitle}')">🎲 Random Verse</button>
      ${curatedOnly
        ? `<button class="btn-secondary" style="width:100%;" onclick="openGemTopicList('${safeTitle}', false)">📚 All (${loadedAll ? loadedAll.length : 'Load'})</button>`
        : `<button class="btn-secondary" style="width:100%;" onclick="openGemTopicList('${safeTitle}', true)">⭐ Curated (5)</button>`}
    </div>
    <div style="display:flex; flex-direction:column; gap:8px;">
      ${listVerses.map(v=>`<div class="rec-item" onclick="state.activeGemTopic='${safeTitle}'; closeReaderDrawer(); loadSurah(${v.s},'${v.n.replace(/'/g,"\\'")}',${v.a},true);"><div><strong>${v.n} ${v.s}:${v.a}</strong><div style="font-size:11.5px; color:var(--muted); margin-top:2px;">${v.en}</div></div><span style="color:var(--accent-2); font-size:12px; font-weight:700; flex-shrink:0;">Read →</span></div>`).join('')}
    </div>
  `);
}
async function loadAllGemVerses(title) {
  const g = GEMS.find(x => x.title === title); if (!g) return;
  const safeTitle = g.title.replace(/'/g, "\\'");
  const keyword = GEM_KEYWORDS[title] || title.toLowerCase();
  openDrawer(`
    <div class="card-row"><strong>${g.icon} ${g.title}</strong><button class="pill-btn" onclick="openGemsDrawer()">← Topics</button></div>
    <div class="card" style="text-align:center; padding:28px 16px;">
      <div style="font-size:24px; margin-bottom:8px;">🔎</div>
      <strong style="font-size:14px;">Searching the Qur'an for "${keyword}"...</strong>
      <div style="font-size:12px; color:var(--muted); margin-top:4px;">Fetching all matching verses from Al-Quran Cloud</div>
    </div>
  `);
  try {
    const res = await fetch(`https://api.alquran.cloud/v1/search/${encodeURIComponent(keyword)}/all/en.sahih`);
    const json = await res.json();
    if (json.code === 200 && json.data && Array.isArray(json.data.matches) && json.data.matches.length) {
      gemSearchCache[title] = json.data.matches.map(m => ({
        s: m.surah.number,
        n: m.surah.englishName || `Surah ${m.surah.number}`,
        a: m.numberInSurah,
        en: m.text
      }));
      showToast(`Loaded ${gemSearchCache[title].length} verses for ${title}`);
      openGemTopicList(title, false);
      return;
    }
    showToast(`No extra matches found for "${keyword}"`);
  } catch (err) {
    showToast('Could not fetch matching verses — check internet connection');
  }
  openGemTopicList(title, true);
}
function openRandomGemVerse(title) {
  const g = GEMS.find(x => x.title === title); if (!g) return;
  const pool = gemSearchCache[title] || g.verses;
  const v = pool[Math.floor(Math.random() * pool.length)];
  state.activeGemTopic = title;
  closeReaderDrawer();
  loadSurah(v.s, v.n, v.a, true);
}
function openLevelsDrawer() { openDrawer(`<div class="card-row"><strong>21 Daily Levels</strong><button class="pill-btn" onclick="closeReaderDrawer()">Close</button></div><div class="rec-item"><div><strong>Lvl 01 • Mubtadi</strong><div style="font-size:11px; color:var(--muted);">1 min daily</div></div><span style="color:var(--green);">Current</span></div>`); }
