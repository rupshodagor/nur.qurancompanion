// ---------- A clearer Recommended Recitations card ----------
// Add-on file: load it after the other scripts and before js/main.js.
(function setUpNightlyCard() {
  const card = document.getElementById('recommended-reading-card');
  if (!card) return;
  const $ = id => document.getElementById(id);
  const css = document.head.appendChild(document.createElement('style'));
  css.textContent = `
    #recommended-reading-card .progress-track { display:none; }
    .nc-steps { display:flex; gap:4px; margin-top:14px; }
    .nc-steps i { flex:1; height:6px; border-radius:3px; background:rgba(255,255,255,0.22); overflow:hidden; }
    .nc-steps b { display:block; height:100%; background:#fff; }
    .nc-next { display:flex; align-items:center; justify-content:space-between; gap:12px; margin-top:14px; padding:12px; border-radius:16px; background:rgba(0,0,0,0.25); }
    .nc-next small { display:block; font-size:11px; color:#d1d5db; }
    .nc-next strong { display:block; font-size:15px; line-height:1.35; margin:2px 0; }
    .nc-go { flex-shrink:0; border:none; border-radius:999px; background:#fff; color:#1e1b4b; font:800 13px inherit; font-family:inherit; padding:11px 16px; cursor:pointer; }
    #recommended-reading-card .rec-toggle { width:100%; padding:12px 0 0; font:700 12.5px inherit; font-family:inherit; }
    #recommended-reading-card .rec-item { gap:10px; justify-content:flex-start; text-align:left; }
    .nc-dot { width:26px; height:26px; flex-shrink:0; border-radius:50%; border:1.5px solid rgba(255,255,255,0.45); display:flex; align-items:center; justify-content:center; font-size:12px; font-weight:800; }
    .nc-dot.done { background:#10b981; border-color:#10b981; color:#fff; }
    .nc-name { flex:1; min-width:0; }
    .nc-name small { display:block; font-size:11px; color:var(--muted); }`;

  const steps = document.createElement('div'); steps.className = 'nc-steps';
  const next = document.createElement('div'); next.className = 'nc-next';
  $('rec-bar').parentElement.after(steps, next);
  // The verse counter row becomes a single, full-width "show the list" button
  const toggle = card.querySelector('.rec-toggle');
  $('rec-count').style.display = 'none';
  toggle.innerHTML = '<span id="nc-label"></span> <span id="rec-chevron">' + $('rec-chevron').textContent + '</span>';
  toggle.parentElement.style.justifyContent = 'center';

  const base = renderRecommended;
  renderRecommended = function () {
    base();
    const rec = getRecommendation(), log = state.recLog[rec.session] || {};
    const list = rec.items.map(item => ({ item, ...itemProgress(item, log) }));
    const finished = list.filter(p => p.done === p.total).length;
    const current = list.findIndex(p => p.done < p.total);
    $('rec-sub').textContent = !list.length ? `Evening recitations start at ${rec.eveningAt}`
      : current < 0 ? 'All done, MashaAllah ✓' : `${finished} of ${list.length} readings done`;
    steps.style.display = toggle.style.display = list.length ? '' : 'none';
    steps.innerHTML = list.map(p => `<i><b style="width:${(p.done / p.total) * 100}%"></b></i>`).join('');
    next.style.display = current < 0 ? 'none' : '';
    if (current >= 0) {
      const p = list[current], started = list.some(x => x.done);
      next.innerHTML = `<div><small>Up next</small><strong>${p.item.title}</strong><small>${p.done ? `${p.done} of ${p.total} verses read` : `${p.total} verse${p.total > 1 ? 's' : ''}`}</small></div>
        <button type="button" class="nc-go" onclick="event.stopPropagation(); startGuide()">▶ ${started ? 'Continue' : 'Start'}</button>`;
    }
    $('nc-label').textContent = `All ${list.length} readings`;
    $('rec-items').innerHTML = list.map((p, i) => `<button class="rec-item" onclick="event.stopPropagation(); startGuide(${i})">
      <span class="nc-dot ${p.done === p.total ? 'done' : ''}">${p.done === p.total ? '✓' : i + 1}</span>
      <span class="nc-name"><strong>${p.item.title}</strong><small>${p.done && p.done < p.total ? `${p.done}/${p.total} verses` : `${p.total} verse${p.total > 1 ? 's' : ''}`} • ${p.item.source}</small></span><span>›</span></button>`).join('');
  };
  renderRecommended();
})();
