function openReaderSettingsDrawer(backToApp = false) {
  const indopak = state.arabicScript === 'Indopak';
  const toggles = [
    ['showTajwid', 'Tajwid colors', 'Highlight rules in Arabic'],
    ['showTranslation', 'Translation', 'Sahih International'],
    ['vibrateOnTap', 'Haptic vibration', 'On reader taps']
  ];
  openDrawer(`
    <div class="card-row">
      <strong>Reader settings</strong>
      <button class="pill-btn" onclick="${backToApp ? 'openSettingsDrawer()' : 'closeReaderDrawer()'}">${backToApp ? '← All settings' : 'Done'}</button>
    </div>

    <div class="card" style="display:flex; flex-direction:column; gap:10px; padding:12px;">
      <div class="card-row">
        <strong style="font-size:12.5px;">Reading mode</strong>
        <button class="pill-btn" style="height:26px; font-size:11px;" onclick="openTajwidRulesDrawer()">🎨 Tajwid guide</button>
      </div>
      <div class="seg-tabs">
        ${[['verse','Verse'],['list','List'],['page','Page']].map(([id,lbl])=>`<button class="seg-btn ${state.readerMode===id?'active':''}" onclick="state.readerMode='${id}'; renderVerse(); openReaderSettingsDrawer(${backToApp});">${lbl}</button>`).join('')}
      </div>

      <strong style="font-size:12.5px; margin-top:2px;">Script font</strong>
      <div class="seg-tabs" style="grid-template-columns:repeat(4,1fr);">
        ${['Hafs','Naskh','Amiri','Indopak'].map(s=>`<button class="seg-btn ${state.arabicScript===s?'active':''}" onclick="state.arabicScript='${s}'; renderVerse(); openReaderSettingsDrawer(${backToApp});">${s}</button>`).join('')}
      </div>

      <div class="card-row" style="font-size:12px; color:var(--muted); margin-top:2px;">
        <span>Font size</span><strong id="size-label" style="color:var(--text);">${state.arabicSize}px</strong>
      </div>
      <input type="range" min="18" max="38" value="${state.arabicSize}" oninput="state.arabicSize=parseInt(this.value,10); document.getElementById('size-label').textContent=this.value+'px'; renderVerse(); save();" onchange="openReaderSettingsDrawer(${backToApp})" style="width:100%; accent-color:var(--accent);" />
    </div>

    <div class="card" style="display:flex; flex-direction:column; gap:10px; padding:12px;">
      ${toggles.map(([key,title,sub]) => {
        const on = !!state[key];
        return `
          <div class="card-row">
            <div><strong style="font-size:13px;">${title}</strong><div style="font-size:11px; color:var(--muted);">${sub}</div></div>
            <button class="toggle-pill ${on?'on':'off'}" onclick="state.${key}=!state.${key}; renderVerse(); openReaderSettingsDrawer(${backToApp});">${on?'On':'Off'}</button>
          </div>
        `;
      }).join('')}
    </div>

    <div class="card" style="text-align:center; background:#0d0c14; padding:12px;">
      <div style="font-family:${getActiveFont()}; font-weight:${indopak?'600':'400'}; font-size:${Math.min(32, indopak?state.arabicSize+4:state.arabicSize)}px; line-height:1.9;">${formatTajwid(BISMILLAH_TEXT)} <span class="r-ayah-mark">١</span></div>
      ${state.showTranslation ? `<div style="font-size:11.5px; color:#d1d5db; margin-top:4px;">In the name of Allah, the Entirely Merciful, the Especially Merciful.</div>` : ''}
    </div>
  `);
}

function openSettingsDrawer() {
  const hInfo = getHijriInfo(state.hijriOffset);
  openDrawer(`
    <div class="card-row"><strong>Settings</strong><button class="pill-btn" onclick="closeReaderDrawer()">Close</button></div>
    <div style="background:linear-gradient(135deg,#fde68a,#f5f3ff); color:#1c1917; border-radius:16px; padding:12px 14px; display:flex; align-items:center; justify-content:space-between;">
      <div><strong style="font-size:13.5px;">Help someone build a Qur’an habit</strong><div style="font-size:11px; opacity:0.8;">For less than a cup of coffee</div></div>
      <button style="background:#451a03; color:#fff; border:none; border-radius:999px; padding:7px 12px; font-size:11.5px; font-weight:700; cursor:pointer;" onclick="showToast('Donations are not set up yet')">Donate</button>
    </div>
    <div class="card" style="padding:6px; display:flex; flex-direction:column; gap:2px;">
      <div class="rec-item" style="border:none; background:transparent;" onclick="closeReaderDrawer(); editProfile();"><span>👤 Username &amp; country</span><span style="color:var(--muted);">›</span></div>
      <div class="rec-item" style="border:none; background:transparent;" onclick="openReaderSettingsDrawer(true)"><span>📖 Reader (mode, font, toggles)</span><span style="color:var(--muted);">›</span></div>
      <div class="rec-item" style="border:none; background:transparent;" onclick="openTajwidRulesDrawer()"><span>🎨 Tajwid rules</span><span style="color:var(--muted); font-size:12px;">${state.showTajwid?'On':'Off'} ›</span></div>
      <div class="rec-item" style="border:none; background:transparent;" onclick="closeReaderDrawer(); switchScreen('planner');"><span>🎯 Daily goal &amp; streak</span><span style="color:var(--muted);">›</span></div>
      <div class="rec-item" style="border:none; background:transparent;" onclick="openCompletionSettings()"><span>📚 Qur'an completion</span><span style="color:var(--accent-2); font-size:12px;">${completionPct()}% ›</span></div>
      <div class="rec-item" style="border:none; background:transparent;" onclick="showToast('Notifications are not built yet')"><span>🔔 Notifications</span><span style="color:var(--muted);">›</span></div>
    </div>
    <div class="lb-caption" style="text-align:center; line-height:1.7;">Qur'an text via alquran.cloud • Translation: Saheeh International<br><a href="privacy.html" target="_blank" rel="noopener" style="color:var(--accent-2);">Privacy policy</a> • <a href="delete-account.html" target="_blank" rel="noopener" style="color:var(--accent-2);">Delete account</a></div>
    <div class="card" style="display:flex; flex-direction:column; gap:10px;">
      <div class="card-row">
        <div>
          <strong style="font-size:13px;">🌙 Hijri Calendar Adjustment</strong>
          <div style="font-size:11px; color:var(--muted); margin-top:2px;">${hInfo.label}${hInfo.isRamadan ? ' • Ramadan' : ''}</div>
        </div>
        <div style="display:flex; align-items:center; gap:6px;">
          <button class="icon-btn" style="width:30px; height:30px;" onclick="adjustHijriOffset(-1)">−</button>
          <strong style="min-width:34px; text-align:center; font-size:12.5px;">${state.hijriOffset > 0 ? '+' : ''}${state.hijriOffset}d</strong>
          <button class="icon-btn" style="width:30px; height:30px;" onclick="adjustHijriOffset(1)">+</button>
        </div>
      </div>
      <div style="font-size:11px; color:var(--muted);">Ramadan mode turns on automatically when the adjusted Islamic month is Ramadan.</div>
    </div>
    <div class="card card-row">
      <div><strong style="font-size:13px;">🌇 Your Maghrib time</strong><div style="font-size:11px; color:var(--muted);">Sets when evening, night and Jumu'ah begin</div></div>
      <input type="time" value="${state.maghrib}" onchange="setMaghrib(this.value)" style="background:var(--card-2); color:var(--text); border:1px solid var(--border); border-radius:10px; padding:7px;" />
    </div>
  `);
}

function openTajwidRulesDrawer() {
  const rules = [
    ['#f59e0b', 'Ghunnah (غُنّة)', 'Nasal sound held for 2 counts on نّ or مّ with shaddah.'],
    ['#db2777', 'Ikhfa (إخفاء)', 'Lightly hide noon sakinah or tanween with a nasal hum before ikhfa letters.'],
    ['#0284c7', 'Qalqalah (قلقلة)', 'Gentle echoing bounce on ق ط ب ج د with sukoon.'],
    ['#16a34a', 'Idgham (إدغام)', 'Merge noon sakinah or tanween smoothly into ي ر م ل و ن.'],
    ['#0d9488', 'Iqlab (إقلاب)', 'Convert noon sakinah or tanween into a soft meem before ب.'],
    ['#9333ea', 'Madd (مدّ)', 'Elongate vowel sounds on madda or dagger alif.'],
    ['#94a3b8', 'Silent / Hamzatul Wasl', 'Greyed letters (like Lam Shamsiyyah) are skipped when continuing.']
  ];
  openDrawer(`
    <div class="card-row"><strong>Tajwid rules</strong><button class="pill-btn" onclick="openReaderSettingsDrawer()">← Back</button></div>
    <div class="card">
      <div class="card-row">
        <div><strong style="font-size:13.5px;">Color-coded Tajwid</strong><div style="font-size:11px; color:var(--muted);">Highlight rules directly inside Arabic text</div></div>
        <button class="toggle-pill ${state.showTajwid?'on':'off'}" onclick="state.showTajwid=!state.showTajwid; renderVerse(); openTajwidRulesDrawer();">${state.showTajwid?'On':'Off'}</button>
      </div>
    </div>
    <div style="display:flex; flex-direction:column; gap:8px;">
      ${rules.map(([color,title,desc]) => `
        <div class="card" style="display:flex; align-items:flex-start; gap:12px; padding:12px;">
          <span style="width:14px; height:14px; border-radius:50%; background:${color}; flex-shrink:0; margin-top:3px;"></span>
          <div><strong style="font-size:13.5px; color:${color};">${title}</strong><div style="font-size:12px; color:var(--muted); margin-top:2px; line-height:1.45;">${desc}</div></div>
        </div>
      `).join('')}
    </div>
  `);
}

function openCompletionSettings() {
  openDrawer(`
    <div class="card-row"><strong>Qur'an completion</strong><button class="pill-btn" onclick="openSettingsDrawer()">← Back</button></div>
    <div class="grid-2">
      <div class="card" style="text-align:center;"><div style="font-size:11px; color:var(--muted);">Total completions</div><div style="font-size:24px; font-weight:800; margin-top:4px;">${state.totalCompletions}</div></div>
      <div class="card" style="text-align:center;"><div style="font-size:11px; color:var(--muted);">Current progress</div><div style="font-size:24px; font-weight:800; color:var(--green); margin-top:4px;">${completionPct()}%</div></div>
    </div>
    <button class="rec-item" onclick="showToast('Progress import coming soon')"><span>📖 Import progress</span><span>›</span></button>
    <button class="btn-secondary" onclick="state.readPages=[]; save(); showToast('Current progress reset'); openCompletionSettings();">↺ Reset current progress</button>
  `);
}

// ---------- Server settings: fill these in to go live (see server/SETUP.md) ----------
