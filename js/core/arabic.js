function formatTajwid(text) {
  if (!state.showTajwid || !text) return text;
  const tokens = text.match(/[\u0621-\u064A\u066E-\u0671\u0672-\u06D3][\u064B-\u065F\u0670\u06D6-\u06ED]*|\s+|./g) || [];
  const has = (t, re) => re.test(t);
  const isNoonSakinOrTanween = t =>
    (t[0] === 'ن' && (t.includes('\u0652') || t.length === 1)) ||
    /[\u064B-\u064D]/.test(t);
  const nextLetter = idx => {
    for (let j = idx + 1; j < tokens.length; j++) {
      if (/[\u064B]/.test(tokens[idx]) && /^[\u0627\u0649]$/.test(tokens[j])) continue; // silent seat after fathatan
      if (/[\u0621-\u064A\u0671]/.test(tokens[j][0])) return tokens[j];
    }
    return '';
  };
  const wrap = (cls, str) => `<span class="${cls}">${str}</span>`;

  let out = '';
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    const base = t[0];
    if (!/[\u0621-\u064A\u0671]/.test(base)) {
      out += t;
      continue;
    }
    if (base === '\u0671') { out += wrap('tj-ham', t); continue; }
    if ((base === 'ن' || base === 'م') && t.includes('\u0651')) { out += wrap('tj-ghn', t); continue; }
    if ('قطبجد'.includes(base) && t.includes('\u0652')) { out += wrap('tj-qlq', t); continue; }
    const nxt = nextLetter(i);
    if (base === 'ل' && t.length === 1 && nxt && nxt.includes('\u0651') && 'تثدذرزسشصضطظلن'.includes(nxt[0])) { out += wrap('tj-ham', t); continue; }
    if (has(t, /[\u0653\u0670]/)) { out += wrap('tj-mad', t); continue; }
    if (isNoonSakinOrTanween(t) && nxt) {
      const nb = nxt[0];
      if (nb === 'ب') { out += wrap('tj-iqb', t); continue; }
      if ('يرملون'.includes(nb) && (/[\u064B-\u064D]/.test(t) || /\s/.test(tokens[i + 1] || ''))) { out += wrap('tj-idg', t); continue; }
      if ('تثجدذزسشصضطظفقك'.includes(nb)) { out += wrap('tj-ikh', t); continue; }
    }
    out += t;
  }
  return out;
}
const SCRIPT_FONTS = {
  Hafs: "'Scheherazade New', serif",
  Naskh: "'Noto Naskh Arabic', serif",
  Amiri: "'Amiri Quran', serif",
  Indopak: "'Lateef', 'Noto Naskh Arabic', serif"
};
function getActiveFont() { return SCRIPT_FONTS[state.arabicScript] || SCRIPT_FONTS.Amiri; }
function applyScriptStyle(el, baseSize) {
  if (!el) return;
  el.style.fontFamily = getActiveFont();
  if (state.arabicScript === 'Indopak') {
    el.style.fontSize = `${Math.round(baseSize * 1.18)}px`;
    el.style.fontWeight = '600';
    el.style.lineHeight = '1.85';
  } else {
    el.style.fontSize = `${baseSize}px`;
    el.style.fontWeight = '400';
    el.style.lineHeight = '';
  }
}

function toArabicDigits(num) { return String(num).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]); }
function stripLeadingBismillah(text, surahNum, ayahNum) {
  if (!text || ayahNum !== 1 || surahNum === 1 || surahNum === 9) return text;
  const trimmed = text.trim();
  const words = trimmed.split(/\s+/);
  if (words.length <= 4) return trimmed;
  const norm = w => w.replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, '').replace(/[إأآٱ]/g, 'ا');
  const w0 = norm(words[0]), w1 = norm(words[1]), w2 = norm(words[2]), w3 = norm(words[3]);
  if (w0 === 'بسم' && (w1 === 'الله' || w1 === 'لله') && w2.includes('رحم') && w3.includes('رحيم')) {
    return words.slice(4).join(' ').trim();
  }
  return trimmed;
}
