function buildJourneyChartSVG(metric) {
  const dates = [4,3,2,1,0].map(n => addDays(new Date(), -n));
  const recs = dates.map(d => dayRecord(dateKey(d)));
  const series = (unit, icon, pick) => { const vals = recs.map(pick); return { unit, icon, vals, total: vals.reduce((a, b) => a + b, 0).toLocaleString() }; };
  const dataMap = {
    Hasanat: series('Hasanat', '💗', r => r.hasanat),
    Verses: series('Verses', '📖', r => r.verses),
    Pages: series('Pages', '📄', r => r.pages),
    Time: series('Minutes', '⏱️', r => Math.round(r.seconds / 60))
  };
  const cfg = dataMap[metric] || dataMap.Hasanat;
  const maxVal = Math.max(1, ...cfg.vals) * 1.12;
  const fmtY = v => {
    if (v === 0) return '0';
    if (metric === 'Hasanat') return v >= 1000 ? (v / 1000).toFixed(1) + 'K' : Math.round(v);
    return Number.isInteger(v) ? String(v) : v.toFixed(1);
  };
  const W = 320, H = 190, left = 40, right = 12, top = 12, bottom = 28;
  const chartW = W - left - right, chartH = H - top - bottom;
  const xs = [0,1,2,3,4].map(i => left + (i * chartW) / 4);
  const ys = cfg.vals.map(v => top + chartH - (v / maxVal) * chartH);
  const linePath = xs.map((x, i) => `${i===0?'M':'L'}${x.toFixed(1)},${ys[i].toFixed(1)}`).join(' ');
  const areaPath = `${linePath} L${xs[4].toFixed(1)},${(top+chartH).toFixed(1)} L${xs[0].toFixed(1)},${(top+chartH).toFixed(1)} Z`;
  const labels = dates.map(d => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }));
  const gridLines = [0, 0.2, 0.4, 0.6, 0.8, 1].map(frac => {
    const y = top + chartH - frac * chartH;
    const lbl = fmtY(frac * maxVal);
    return `<line x1="${left}" y1="${y.toFixed(1)}" x2="${W-right}" y2="${y.toFixed(1)}" stroke="rgba(255,255,255,0.14)" stroke-dasharray="4 4"/>` +
           `<text x="${left-6}" y="${(y+4).toFixed(1)}" fill="#a1a1aa" font-size="10" text-anchor="end">${lbl}</text>`;
  }).join('');
  const dots = xs.map((x, i) => `<circle cx="${x.toFixed(1)}" cy="${ys[i].toFixed(1)}" r="4" fill="#fb7185"/>`).join('');
  const xLabels = xs.map((x, i) => `<text x="${x.toFixed(1)}" y="${H-8}" fill="#d4d4d8" font-size="10" text-anchor="middle">${labels[i]}</text>`).join('');

  return {
    cfg,
    svg: `<svg viewBox="0 0 ${W} ${H}" style="width:100%; height:auto; display:block;">
      <defs><linearGradient id="jAreaGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#fb7185" stop-opacity="0.55"/>
        <stop offset="100%" stop-color="#fb7185" stop-opacity="0.02"/>
      </linearGradient></defs>
      ${gridLines}
      <path d="${areaPath}" fill="url(#jAreaGrad)"/>
      <path d="${linePath}" fill="none" stroke="#fb7185" stroke-width="2.2" stroke-linejoin="round"/>
      ${dots}
      ${xLabels}
    </svg>`
  };
}

function openJourneyDrawer() {
  const m = state.journeyMetric || 'Hasanat';
  const expanded = !!state.journeyCalExpanded;
  const sel = state.journeySelectedDay || dateKey();
  const { cfg, svg } = buildJourneyChartSVG(m);
  const now = new Date();
  const month = new Date(now.getFullYear(), now.getMonth() + state.journeyMonthOffset, 1);
  const monthLabel = month.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
  const hijri = getHijriInfo(state.hijriOffset + Math.round((addDays(month, 14) - now) / 86400000));
  const head = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(n => `<div style="font-size:10.5px; color:#a1a1aa; font-weight:700; padding-bottom:4px;">${n}</div>`).join('');
  const cell = d => { const k = dateKey(d); return `<div class="cal-day ${dayClass(k)} ${k === sel ? 'selected' : ''}" onclick="state.journeySelectedDay='${k}'; openDayStats('${k}');">${d.getDate()}</div>`; };
  const monday = addDays(now, -((now.getDay() + 6) % 7));
  const length = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const cells = expanded
    ? '<div class="cal-day empty"></div>'.repeat((month.getDay() + 6) % 7) + Array.from({ length }, (_, i) => cell(addDays(month, i))).join('')
    : Array.from({ length: 7 }, (_, i) => cell(addDays(monday, i))).join('');
  const grid = `<div class="cal-grid" style="margin-top:10px;">${head}${cells}</div>`;

  openDrawer(`
    <div class="card-row">
      <button class="r-back-btn" onclick="closeReaderDrawer()" aria-label="Close">
        <svg viewBox="0 0 24 24"><polyline points="15 18 9 12 15 6"/></svg>
      </button>
      <strong style="font-size:17px;">My NŪR Journey</strong>
      <button class="icon-btn" style="border-radius:50%; width:32px; height:32px;" onclick="showToast('Tap any date in the calendar to view daily stats')">i</button>
    </div>

    <div class="j-streak-card">
      <div>
        <div style="font-size:28px; font-weight:800; line-height:1.1;">${state.streak}</div>
        <div style="font-size:13px; font-weight:600; opacity:0.95; margin-top:2px;">Streak Days</div>
      </div>
      <div style="font-size:40px; filter:drop-shadow(0 6px 12px rgba(255,255,255,0.35));">📖</div>
    </div>

    <div class="j-cal-card">
      <div class="card-row">
        <button style="background:none; border:none; color:#e5e7eb; font-size:18px; cursor:pointer; padding:2px 8px;" onclick="state.journeyMonthOffset--; state.journeyCalExpanded=true; openJourneyDrawer();">‹</button>
        <div style="text-align:center;">
          <div style="font-size:14.5px; font-weight:800;">${monthLabel}</div>
          <div style="font-size:11.5px; color:#a1a1aa; margin-top:1px;">${hijri.monthName} | ${hijri.year} AH</div>
        </div>
        <button style="background:none; border:none; color:#e5e7eb; font-size:18px; cursor:pointer; padding:2px 8px;" onclick="state.journeyMonthOffset++; state.journeyCalExpanded=true; openJourneyDrawer();">›</button>
      </div>
      ${grid}
    </div>
    <div style="text-align:center; margin-top:-6px;">
      <button class="j-view-more" onclick="state.journeyCalExpanded=!state.journeyCalExpanded; state.journeyMonthOffset=0; openJourneyDrawer();">
        <span style="width:18px; height:18px; border-radius:50%; border:1.5px solid #e5e7eb; display:inline-flex; align-items:center; justify-content:center; font-size:12px;">${expanded?'−':'+'}</span>
        <span>${expanded ? 'Show Week' : 'View More'}</span>
      </button>
    </div>

    <div class="j-chart-card">
      <div class="j-metric-tabs">
        ${['Hasanat','Verses','Pages','Time'].map(tab => `<button class="j-metric-btn ${m===tab?'active':''}" onclick="state.journeyMetric='${tab}'; openJourneyDrawer();">${tab}</button>`).join('')}
      </div>
      <div class="card-row" style="padding:2px 2px 6px; border-bottom:1px solid rgba(255,255,255,0.08);">
        <div>
          <div style="font-size:12px; color:#a1a1aa;">You have earned</div>
          <div style="font-size:19px; font-weight:800; margin-top:2px;">${cfg.total} ${cfg.unit}</div>
        </div>
        <span style="font-size:30px;">${cfg.icon}</span>
      </div>
      ${svg}
    </div>

    <div class="j-chart-card" style="gap:10px;">
      <div class="card-row">
        <strong style="font-size:14.5px;">Quran Completion</strong>
        <span style="width:20px; height:20px; border-radius:50%; border:1.5px solid #a1a1aa; display:inline-flex; align-items:center; justify-content:center; font-size:11px; color:#d4d4d8;">i</span>
      </div>
      <div style="border:1px solid rgba(255,255,255,0.12); border-radius:16px; padding:16px; text-align:center;">
        <div style="font-size:28px; margin-bottom:4px;">📚</div>
        <div style="font-size:12px; color:#a1a1aa; font-weight:600;">Your completions</div>
        <div style="font-size:20px; font-weight:800; margin-top:2px;">${state.totalCompletions}</div>
      </div>
    </div>
  `);
}

function openDayStats(key) {
  const d = dayRecord(key);
  const title = new Date(`${key}T12:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  const row = (label, val) => `<div class="rec-item"><span>${label}</span><strong>${val}</strong></div>`;
  document.getElementById('day-stats-box').innerHTML = `<h3 style="text-align:center;">${title}</h3>`
    + row('💗 Hasanat', d.hasanat.toLocaleString()) + row('📖 Verses', d.verses) + row('📄 Pages', d.pages) + row('⏱️ Time', formatDuration(d.seconds))
    + '<button class="btn-secondary" onclick="closeDayStatsModal()">Close</button>';
  document.getElementById('day-stats-modal').classList.add('open');
}
