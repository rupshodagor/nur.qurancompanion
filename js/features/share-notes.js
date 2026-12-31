let includeShareTrans = true;
function getActiveVerseAndMeta() {
  const idx = Math.min(VERSES.length - 1, Math.max(0, state.isSeparateReading ? (state.activeReaderIdx || 0) : state.currentVerseIdx));
  const v = VERSES[idx] || VERSES[0];
  const titleNum = state.isSeparateReading ? (state.activeReaderSurahNum || state.sepSurahNum) : state.currentSurahNum;
  const titleName = state.isSeparateReading ? (state.activeReaderSurah || state.sepSurahName) : state.currentSurah;
  return { v, titleNum, titleName };
}

function openShareModal() {
  const { v, titleNum, titleName } = getActiveVerseAndMeta();
  openDrawer(`
    <div class="card-row">
      <strong>Share Verse</strong>
      <button class="pill-btn" onclick="closeReaderDrawer()">Close</button>
    </div>
    <div style="background:linear-gradient(160deg,#6d28d9 0%,#2e1065 55%,#0f0b1a 100%); border-radius:20px; padding:18px 14px; display:flex; flex-direction:column; gap:12px; align-items:center;">
      <div style="background:#fff; color:#0f172a; border-radius:18px; padding:16px; width:100%; display:flex; flex-direction:column; gap:10px; box-shadow:0 12px 28px rgba(0,0,0,0.35);">
        <div style="text-align:center;">
          <div style="font-size:13.5px; font-weight:800;">${titleNum}. ${titleName}</div>
          <div style="font-size:11px; color:#64748b;">Verse ${v.ayah} of ${VERSES.length}</div>
        </div>
        <div style="font-family:${getActiveFont()}; font-size:22px; line-height:1.95; text-align:center; direction:rtl; color:#0f172a;">${formatTajwid(v.ar)}</div>
        ${includeShareTrans ? `<div style="font-size:12px; line-height:1.5; color:#334155; text-align:center; border-top:1px solid #e2e8f0; padding-top:8px;">${v.en}</div>` : ''}
      </div>
      <div style="background:rgba(0,0,0,0.55); border:1px solid rgba(255,255,255,0.2); border-radius:999px; padding:5px 14px; font-size:12px; font-weight:700; color:#fff;">NŪR</div>
    </div>
    <div class="card-row" style="padding:2px 4px;">
      <span style="font-size:13px; font-weight:600;">Include translation</span>
      <button class="toggle-pill ${includeShareTrans ? 'on' : 'off'}" onclick="includeShareTrans=!includeShareTrans; openShareModal();">${includeShareTrans ? 'On' : 'Off'}</button>
    </div>
    <button class="btn-primary" style="width:100%; padding:13px; font-size:14px;" onclick="shareActiveVerse()">📤 Share via App (WhatsApp, etc.)</button>
    <div class="grid-2">
      <button class="btn-secondary" style="width:100%;" onclick="copyActiveVerseText()">📋 Copy Text</button>
      <button class="btn-secondary" style="width:100%;" onclick="downloadVerseCardPng()">🖼️ Save Image</button>
    </div>
  `);
}

function buildShareCardCanvas() {
  const { v, titleNum, titleName } = getActiveVerseAndMeta();
  const canvas = document.createElement('canvas');
  const W = 900, PAD = 60, cardW = W - PAD * 2, innerW = cardW - 88;
  const ctx = canvas.getContext('2d');
  const wrapLines = (text, font, maxW) => {
    ctx.font = font;
    const words = (text || '').split(/\s+/).filter(Boolean);
    const lines = [];
    let cur = '';
    for (const w of words) {
      const test = cur ? cur + ' ' + w : w;
      if (ctx.measureText(test).width > maxW && cur) { lines.push(cur); cur = w; }
      else cur = test;
    }
    if (cur) lines.push(cur);
    return lines;
  };
  const arFont = `400 44px ${getActiveFont()}`;
  const enFont = `400 24px Inter, sans-serif`;
  const arLines = wrapLines(v.ar, arFont, innerW);
  const enLines = includeShareTrans ? wrapLines(v.en, enFont, innerW) : [];
  const cardH = 115 + arLines.length * 76 + (enLines.length ? 36 + enLines.length * 36 : 0) + 48;
  const H = PAD + cardH + 92;
  canvas.width = W; canvas.height = H;

  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#6d28d9'); bg.addColorStop(0.55, '#2e1065'); bg.addColorStop(1, '#09080f');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

  const roundRect = (x, y, w, h, r) => {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
  };

  ctx.fillStyle = '#ffffff';
  roundRect(PAD, PAD, cardW, cardH, 34); ctx.fill();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#0f172a'; ctx.font = '800 30px Inter, sans-serif';
  ctx.fillText(`${titleNum}. ${titleName}`, W / 2, PAD + 56);
  ctx.fillStyle = '#64748b'; ctx.font = '600 22px Inter, sans-serif';
  ctx.fillText(`${v.ayah}/${VERSES.length}`, W / 2, PAD + 90);

  let y = PAD + 158;
  ctx.fillStyle = '#0f172a'; ctx.font = arFont; ctx.direction = 'rtl';
  arLines.forEach(line => { ctx.fillText(line, W / 2, y); y += 76; });
  ctx.direction = 'ltr';

  if (enLines.length) {
    ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(PAD + 48, y - 34); ctx.lineTo(W - PAD - 48, y - 34); ctx.stroke();
    y += 6;
    ctx.fillStyle = '#334155'; ctx.font = enFont;
    enLines.forEach(line => { ctx.fillText(line, W / 2, y); y += 36; });
  }

  const pillW = 240, pillH = 48, pillX = (W - pillW) / 2, pillY = PAD + cardH + 22;
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  roundRect(pillX, pillY, pillW, pillH, 24); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.font = '700 24px Inter, sans-serif';
  ctx.fillText('NŪR', W / 2, pillY + 32);
  return canvas;
}

async function shareActiveVerse() {
  const { v, titleNum, titleName } = getActiveVerseAndMeta();
  const shortCaption = `Verse ${v.ayah}, Surah ${titleNum} shared via NŪR`;
  const shareText = `${titleNum}. ${titleName} — Verse ${v.ayah}\n\n${v.ar}${includeShareTrans ? `\n\n${v.en}` : ''}\n\nShared via NŪR`;
  if (navigator.share) {
    try {
      const canvas = buildShareCardCanvas();
      const blob = await new Promise(res => canvas.toBlob(res, 'image/png'));
      const file = blob ? new File([blob], `surah-${titleNum}-verse-${v.ayah}.png`, { type: 'image/png' }) : null;
      if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], text: shortCaption });
        return;
      }
      await navigator.share({ title: `${titleNum}. ${titleName} (${v.ayah})`, text: shareText });
      return;
    } catch (err) {
      if (err && err.name === 'AbortError') return;
    }
  }
  copyActiveVerseText();
}

async function copyActiveVerseText() {
  const { v, titleNum, titleName } = getActiveVerseAndMeta();
  const text = `${titleNum}. ${titleName} — Verse ${v.ayah}\n\n${v.ar}${includeShareTrans ? `\n\n${v.en}` : ''}\n\nShared via NŪR`;
  try { await navigator.clipboard.writeText(text); showToast('Verse copied'); }
  catch (e) { showToast('Could not copy verse'); }
}

function downloadVerseCardPng() {
  const { v, titleNum } = getActiveVerseAndMeta();
  const canvas = buildShareCardCanvas();
  const link = document.createElement('a');
  link.download = `surah-${titleNum}-verse-${v.ayah}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
  showToast('Verse card image saved');
}

function openNoteModal() {
  const v = VERSES[state.isSeparateReading?state.activeReaderIdx:state.currentVerseIdx]||VERSES[0];
  document.getElementById('day-stats-box').innerHTML = `<h3>Note for ${v.surah}:${v.ayah}</h3><textarea id="note-input" rows="4" placeholder="Write your reflection..." style="width:100%; background:#0f0d1a; color:#fff; border:1px solid var(--border); border-radius:12px; padding:10px;"></textarea><div style="display:flex; gap:8px;"><button class="btn-secondary" style="flex:1;" onclick="closeDayStatsModal()">Cancel</button><button class="btn-primary" style="flex:1;" onclick="saveNote()">Save</button></div>`;
  document.getElementById('day-stats-modal').classList.add('open');
}
function saveNote() {
  const val = (document.getElementById('note-input').value || '').trim(); if (!val) return;
  const v = VERSES[state.isSeparateReading?state.activeReaderIdx:state.currentVerseIdx]||VERSES[0];
  state.notes.unshift({ ref: `${state.activeReaderSurah} ${v.surah}:${v.ayah}`, text: val }); save();
  closeDayStatsModal(); showToast('Reflection saved to Journal');
}
function renderJournal() {
  const el = document.getElementById('journal-list'); if (!state.notes.length) return;
  el.innerHTML = state.notes.map(n => `<div style="background:var(--card-2); padding:12px; border-radius:12px; border:1px solid var(--border);"><strong style="font-size:12px; color:var(--accent-2);">${escapeHtml(n.ref)}</strong><p style="font-size:13px; margin-top:4px; white-space:pre-wrap;">${escapeHtml(n.text)}</p></div>`).join('');
}
