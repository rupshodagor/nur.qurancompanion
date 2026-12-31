// Tafsir: a small "!" under the translation (and in list mode). Loaded from the free spa5k/tafsir_api.
(function () {
  const EDITIONS = [
    ['en-tafisr-ibn-kathir', 'English: Ibn Kathir (abridged)'], // "tafisr" is the source's own spelling
    ['en-al-jalalayn', 'English: Al-Jalalayn'],
    ['bn-tafseer-ibn-e-kaseer', 'বাংলা: তাফসীর ইবনে কাসীর'],
    ['bn-tafsir-ahsanul-bayaan', 'বাংলা: আহসানুল বায়ান']
  ];
  const cache = {};
  let request = 0;
  const edition = () => { try { const e = localStorage.getItem('nur-tafsir'); if (EDITIONS.some(x => x[0] === e)) return e; } catch (e) {} return EDITIONS[0][0]; };

  async function load(slug, surah, ayah) {
    const key = `${slug}/${surah}/${ayah}`;
    if (key in cache) return cache[key];
    const res = await fetch(`https://cdn.jsdelivr.net/gh/spa5k/tafsir_api@main/tafsir/${key}.json`);
    if (res.status === 404) return (cache[key] = '');
    if (!res.ok) throw new Error('network');
    return (cache[key] = String((await res.json()).text || '').trim());
  }

  async function open(surah, ayah) {
    const run = ++request, slug = edition();
    openDrawer(`<div class="card-row"><strong>Tafsir ${Number(surah)}:${Number(ayah)}</strong><button class="pill-btn" onclick="closeReaderDrawer()">Close</button></div>
      <select id="tafsir-edition" class="field">${EDITIONS.map(([v, n]) => `<option value="${v}" ${v === slug ? 'selected' : ''}>${n}</option>`).join('')}</select>
      <div id="tafsir-note" style="font-size:12px; color:var(--muted);"></div>
      <div id="tafsir-text" style="white-space:pre-wrap; line-height:1.7; font-size:14px;">Loading…</div>`);
    const box = document.getElementById('tafsir-text'), note = document.getElementById('tafsir-note');
    document.getElementById('tafsir-edition').onchange = e => { try { localStorage.setItem('nur-tafsir', e.target.value); } catch (x) {} open(surah, ayah); };
    try {
      // Some tafsirs explain several ayahs together, filed under an earlier one
      let from = Number(ayah), text = await load(slug, surah, from);
      while (!text && from > 1 && ayah - from < 10) text = await load(slug, surah, --from);
      if (run !== request) return;
      box.textContent = text || 'No tafsir is available for this ayah in this edition.';
      if (text && from !== Number(ayah)) note.textContent = `Nothing filed under ayah ${ayah}. Showing the nearest earlier commentary (ayah ${from}).`;
    } catch (e) {
      if (run === request) box.textContent = "Couldn't load the tafsir. Check your connection and try again.";
    }
  }

  function button(label, onClick) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'tafsir-btn'; b.textContent = '!';
    b.setAttribute('aria-label', label); b.title = label; b.onclick = onClick;
    return b;
  }

  const style = document.createElement('style');
  style.textContent = `.tafsir-btn{display:block;margin:6px auto;width:26px;height:26px;border-radius:50%;border:1.5px solid #a78bfa;background:transparent;color:#a78bfa;font-weight:800;cursor:pointer;flex-shrink:0}
    #verse-translation[style*="none"] + .tafsir-btn{display:none}`;
  document.head.appendChild(style);

  // Verse mode: follows whichever ayah is on screen
  document.getElementById('verse-translation').after(button('Show tafsir', () => { const v = currentVerse(); if (v) open(v.surah, v.ayah); }));

  // List mode: one button per ayah, added again whenever the list is redrawn
  const list = document.getElementById('reader-list-view');
  new MutationObserver(() => {
    list.querySelectorAll('.r-list-row:not([data-tafsir])').forEach(row => {
      row.dataset.tafsir = '1';
      const m = row.querySelector('span')?.textContent.match(/(\d+):(\d+)\s*$/);
      if (m) row.appendChild(button(`Tafsir ${m[1]}:${m[2]}`, () => open(Number(m[1]), Number(m[2]))));
    });
  }).observe(list, { childList: true });
})();
