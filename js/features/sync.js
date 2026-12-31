const SYNC_SKIP = ['sync', 'demo', 'downloaded', 'lbTab'];
let syncRunning = null, lastSent = '';
function backupData() { return Object.fromEntries(SAVED_FIELDS.filter(f => !SYNC_SKIP.includes(f)).map(f => [f, state[f]])); }
// Combines this device with the saved copy, so nothing already read is lost
function mergeBackup(remote) {
  const union = (a = [], b = []) => [...new Map([...a, ...b].map(x => [JSON.stringify(x), x])).values()];
  const most = (a, b) => {
    const out = { ...a, ...b };
    ['verses', 'hasanat', 'seconds', 'pages'].forEach(k => { out[k] = Math.max(a?.[k] || 0, b?.[k] || 0); });
    return out;
  };
  SAVED_FIELDS.filter(f => !SYNC_SKIP.includes(f) && remote[f] !== undefined).forEach(f => {
    const mine = state[f], theirs = remote[f];
    if (f === 'days') Object.entries(theirs).forEach(([k, d]) => { const m = dayRecord(k); state.days[k] = { ...most(m, d), read: union(m.read, d.read) }; });
    else if (f === 'utc') { if (mine.day === theirs.day) state.utc = most(mine, theirs); else if (!mine.day || theirs.day > mine.day) state.utc = theirs; }
    else if (f === 'firstUse') state.firstUse = [mine, theirs].filter(Boolean).sort()[0];
    else if (f === 'totalCompletions') state[f] = Math.max(mine, theirs);
    else if (Array.isArray(theirs)) state[f] = union(mine, theirs);
    else if (theirs && typeof theirs === 'object') state[f] = { ...mine, ...theirs };
    else state[f] = theirs;
  });
}
async function signedInUser() { return (await (await supabaseClient()).auth.getSession()).data.session?.user.id; }
function syncNow() {
  if (!isLive() || !state.sync.on) return Promise.resolve(true);
  return syncRunning || (syncRunning = runSync().finally(() => { syncRunning = null; }));
}
async function runSync() {
  try {
    const user = await signedInUser();
    if (!user || user !== state.sync.owner) return false;
    const row = (await rpc('load_data'))[0];
    if (!row && state.sync.rev) { state.sync.on = false; save(); return false; } // deleted from another device
    if (row && Number(row.rev) !== state.sync.rev) {
      if (document.getElementById('screen-reader').classList.contains('active')) return false; // wait until reading is finished
      mergeBackup(row.data); state.sync.rev = Number(row.rev); lastSent = ''; save(); updateHomeStats(); renderReadingCards();
    }
    const snapshot = JSON.stringify(backupData());
    if (row && snapshot === lastSent) return true;
    const rev = await rpc('save_data', { p_data: JSON.parse(snapshot), p_rev: row ? Number(row.rev) : 0 });
    if (rev === null) return false;
    state.sync.rev = Number(rev); lastSent = snapshot; save();
    return true;
  } catch (e) { return false; } // tried again shortly
}
async function startBackup() {
  const user = await signedInUser();
  if (state.sync.owner && state.sync.owner !== user && !confirm('This phone has progress from another account. Add it to this account?')) return false;
  state.sync = { on: true, owner: user, rev: 0 }; lastSent = '';
  return syncNow();
}
// After signing in: bring back an existing copy
async function restoreBackup() {
  if (!isLive()) return;
  try { if ((await rpc('load_data'))[0]) await startBackup(); } catch (e) { /* backup not set up yet */ }
}
async function enableBackup() {
  if (await startBackup()) showToast('Backed up');
  else { state.sync.on = false; save(); showToast("Backup didn't work. Has sync.sql been run?"); }
  editProfile();
}
async function disableBackup() {
  if (!confirm('Delete the saved copy? Progress on this phone stays.')) return;
  try { await rpc('delete_data'); state.sync.on = false; save(); showToast('Backup deleted'); } catch (e) { showToast('Could not delete. Try again.'); }
  editProfile();
}
