let circleRender = 0, pendingCode = '', signInEmail = '';
+let lbPeriod = 'today'; // 'today' | 'all'
const initials = name => escapeHtml(String(name).split(/\s+/).filter(w => /^\p{L}/u.test(w)).slice(0, 2).map(w => w[0]).join('').toUpperCase() || '☪');

+function switchLbPeriod(period) { lbPeriod = period; renderLeaderboard(); }
function switchLbTab(tab) { state.lbTab = tab; renderLeaderboard(); }
@@ -14,3 +15,3 @@
document.querySelectorAll('#screen-circle .seg-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === state.lbTab));

document.getElementById('lb-note').textContent = isLive() ? 'Resets daily at 00:00 UTC' : 'Preview mode: sample people, nothing is sent';

document.getElementById('lb-note').textContent = isLive() ? (lbPeriod === 'all' ? 'All-time totals' : 'Resets daily at 00:00 UTC') : 'Preview mode: sample people, nothing is sent';
show('Loading…');
@@ -22,3 +23,3 @@
const scope = state.lbTab;

const [rows, requests, friends] = await Promise.all([api.leaderboard(scope), scope === 'friends' ? api.requests() : [], scope === 'friends' ? api.friends() : []]);

const [rows, requests, friends] = await Promise.all([api.leaderboard(scope, lbPeriod), scope === 'friends' ? api.requests() : [], scope === 'friends' ? api.friends() : []]);
const periodToggle = `

 <button class="seg-btn ${lbPeriod === 'today' ? 'active' : ''}" onclick="switchLbPeriod('today')">Today</button>


 <button class="seg-btn ${lbPeriod === 'all' ? 'active' : ''}" onclick="switchLbPeriod('all')">All-Time</button>


show(head + board + manage);

show(periodToggle + head + board + manage);
const initials = name => escapeHtml(String(name).split(/\s+/).filter(w => /^\p{L}/u.test(w)).slice(0, 2).map(w => w[0]).join('').toUpperCase() || '☪');

let friendListOpen = false;
function toggleFriendList() { friendListOpen = !friendListOpen; renderLeaderboard(); }
function switchLbTab(tab) { state.lbTab = tab; renderLeaderboard(); }

// Runs an action, shows any error, then redraws
async function circleAction(work) {
  try { const message = await work(); if (message) showToast(message); }
  catch (e) { showToast(e.message || 'Something went wrong'); }
  renderLeaderboard();
}

async function renderLeaderboard() {
  const run = ++circleRender, box = document.getElementById('lb-list');
  const show = html => { if (run === circleRender) box.innerHTML = html; };
  document.querySelectorAll('#screen-circle .seg-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === state.lbTab));
  document.getElementById('lb-note').textContent = isLive() ? 'Resets daily at 00:00 UTC' : 'Preview mode: sample people, nothing is sent';
  show('<div class="card">Loading…</div>');
  try {
    const api = social();
    if (!await api.signedIn()) return show(signInCard());
    const me = await api.profile();
    document.getElementById('lb-avatar').textContent = me ? initials(me.name).replace('&amp;', '&') : '?';
    if (!me) return show(profileForm(null));
    if (isLive()) await api.submit(myStats());
    const scope = state.lbTab;
    const [rows, requests, friends] = await Promise.all([api.leaderboard(scope), scope === 'friends' ? api.requests() : [], scope === 'friends' ? api.friends() : []]);
    const head = scope === 'friends' ? friendsPanel(me, requests)
      : scope === 'region' ? `<div class="lb-caption">${flagOf(me.country)} ${escapeHtml(countryName(me.country))}</div>` : '';
    const board = rows.map(u => leaderRow(u, scope)).join('') || '<div class="card">No readers yet today.</div>';
    const manage = scope === 'friends' ? `<button class="btn-secondary" style="width:100%;" onclick="toggleFriendList()" aria-expanded="${friendListOpen}">${friendListOpen ? 'Hide' : 'Manage'} friends (${friends.length})</button>`
      + (friendListOpen ? friends.map(f => `<div class="lb-row"><strong>${escapeHtml(f.name)}</strong><button class="pill-btn" onclick="removeFriend(${Number(f.id)})">Delete</button></div>`).join('') || '<div class="card">No friends yet.</div>' : '') : '';
    show(head + board + manage);
  } catch (e) {
    show(`<div class="card">Couldn't reach the server. Check your connection.<button class="btn-secondary" style="margin-top:10px; width:100%;" onclick="renderLeaderboard()">Try again</button></div>`);
  }
}

function leaderRow(u, scope) {
  const flag = scope === 'friends' ? '' : ` <span title="${escapeHtml(countryName(u.country))}">${flagOf(u.country)}</span>`;
  const stat = (icon, value) => `<span>${icon} ${value}</span>`;
  return `<div class="lb-row ${u.is_me ? 'me' : ''}">
    <div class="avatar-wrap"><div class="avatar">${initials(u.name)}</div><div class="rank-badge">${Number(u.rank)}</div></div>
    <div style="flex:1; min-width:0;"><strong class="lb-name">${escapeHtml(u.name)}${flag}${u.is_me ? ' <small>(you)</small>' : ''}</strong>
      <div class="lb-stats-row">${stat('📖', Number(u.verses))}${stat('⏱️', formatDuration(Number(u.seconds)))}${stat('🔥', Number(u.streak))}${stat('🧠', Number(u.words))}</div></div>
    <div class="lb-hasanat-pill">💗 ${u.hasanat >= 1000 ? (u.hasanat / 1000).toFixed(1) + 'K' : Number(u.hasanat)}</div>
    ${u.is_me || scope === 'friends' ? '' : reportButton(u.pid)}
  </div>`;
}

function reportButton(pid) {
  // pid is a server-made id; anything unexpected gets no button
  return /^[\w-]+$/.test(pid || '') ? `<button class="report-btn" onclick="reportName('${pid}')" aria-label="Report this name">⚑</button>` : '';
}
function reportName(pid) {
  if (confirm('Report this username as offensive?')) circleAction(async () => { await social().report(pid); return 'Thank you. The report has been sent.'; });
}
function friendsPanel(me, requests) {
  const requestRows = requests.map(r => `<div class="lb-row"><div><strong>${escapeHtml(r.name)}</strong><div class="lb-caption">${r.incoming ? 'wants to be your friend' : 'request sent'}</div></div>
    <div style="display:flex; gap:6px;">${r.incoming ? `<button class="btn-primary" onclick="answerRequest(${Number(r.id)}, true)">Accept</button>` : ''}
    ${r.incoming ? reportButton(r.pid) : ''}
    <button class="pill-btn" onclick="answerRequest(${Number(r.id)}, false)">${r.incoming ? 'Decline' : 'Cancel'}</button></div></div>`).join('');
  return `<div class="card friend-card">
      <div class="card-row"><div><div class="lb-caption">Your friend code</div><strong class="friend-code">${escapeHtml(me.code)}</strong></div>
        <button class="pill-btn" onclick="copyInvite()">Copy</button></div>
      <button class="btn-primary whatsapp" onclick="inviteWhatsApp()">Invite on WhatsApp</button>
      <form onsubmit="event.preventDefault(); addFriend()">
        <input id="friend-search" class="field" placeholder="Friend's code or email" autocomplete="off" value="${escapeHtml(pendingCode)}" />
        <button class="btn-primary">Send request</button>
      </form>
      ${isLive() ? '' : '<div class="lb-caption">Preview: try the code NUR-SAMPLE02</div>'}
    </div>${requestRows ? `<div class="section-title">Friend requests</div>${requestRows}` : ''}`;
}

function addFriend() {
  const value = document.getElementById('friend-search').value.trim();
  if (!value) return showToast('Enter a code or email');
  circleAction(async () => {
    if (value.includes('@')) { await social().addByEmail(value); pendingCode = ''; return 'If they use NŪR, they will get your request'; }
    const code = value.toUpperCase().startsWith('NUR-') ? value : `NUR-${value}`;
    const result = await social().addByCode(code);
    if (result !== 'not_found') pendingCode = '';
    return { sent: 'Request sent', friends: 'You are friends', self: 'That is your own code', not_found: 'No one has that code' }[result];
  });
}
function answerRequest(id, accept) { circleAction(async () => { await social().respond(id, accept); return accept ? 'Friend added' : 'Request removed'; }); }
function removeFriend(id) { if (confirm('Delete this friend?')) circleAction(async () => { await social().remove(id); return 'Friend removed'; }); }

async function inviteText() {
  const me = await social().profile();
  const base = SOCIAL_CONFIG.appUrl || (location.protocol.startsWith('http') ? location.origin + location.pathname : '');
  return `Assalamu alaikum! Join me on NŪR to read the Qur'an together. My friend code is ${me.code}${base ? `\n${base}?add=${me.code}` : ''}`;
}
async function inviteWhatsApp() { window.open(`https://wa.me/?text=${encodeURIComponent(await inviteText())}`, '_blank', 'noopener'); }
async function copyInvite() {
  try { await navigator.clipboard.writeText(await inviteText()); showToast('Invite copied'); }
  catch (e) { showToast('Could not copy. Press and hold the code instead.'); }
}

// ----- Sign in (live mode only): a one-time code by email, no password -----
function signInCard() {
  return `<div class="card friend-card"><strong>Join the leaderboard</strong><div class="lb-caption">Reading works without an account. You need one for friends and backup.</div>
    <form onsubmit="event.preventDefault(); passwordSignIn()"><input id="auth-email" class="field" type="email" autocomplete="username" required placeholder="Your email" value="${escapeHtml(signInEmail)}" />
      <input id="auth-password" class="field" type="password" autocomplete="current-password" required placeholder="Password" /><button class="btn-primary">Sign in</button></form>
    <div class="lb-caption">New here, or forgot your password? Get a code by email, then set a password in Profile.</div>
    <button type="button" class="pill-btn" onclick="sendSignInCode()">Email me a code</button>
    ${signInEmail ? '<form onsubmit="event.preventDefault(); verifySignInCode()"><input id="auth-code" class="field" inputmode="numeric" autocomplete="one-time-code" required placeholder="Code from the email" /><button class="btn-primary">Verify code</button></form>' : ''}</div>`;
}
function passwordSignIn() {
  const email = document.getElementById('auth-email').value.trim(), password = document.getElementById('auth-password').value;
  circleAction(async () => { await social().signInPassword(email, password); signInEmail = ''; await restoreBackup(); return 'Signed in'; });
}
function savePassword() {
  const password = document.getElementById('new-password').value;
  if (password.length < 8) return showToast('Use at least 8 characters');
  circleAction(async () => { await social().setPassword(password); return 'Password saved'; });
}
function accountCards() {
  if (!isLive()) return '';
  return `<form class="card friend-card" onsubmit="event.preventDefault(); savePassword()"><strong>Password</strong>
      <input id="new-password" class="field" type="password" autocomplete="new-password" minlength="8" required placeholder="New password (8+ characters)" />
      <button class="btn-primary">Save password</button></form>
    <div class="card friend-card"><strong>Cloud backup: ${state.sync.on ? 'On ✓' : 'Off'}</strong>
      <div class="lb-caption">Keeps your reading history, bookmarks, favourites, notes and settings in your account, so you can restore them on any device. Other users can't see them.</div>
      ${state.sync.on ? '<button type="button" class="pill-btn" onclick="disableBackup()">Turn off and delete the copy</button>' : '<button type="button" class="btn-primary" onclick="enableBackup()">Turn on backup</button>'}</div>`;
}
function sendSignInCode() {
  const email = document.getElementById('auth-email').value.trim();
  circleAction(async () => { await social().sendCode(email); signInEmail = email; return 'Check your email'; });
}
function verifySignInCode() {
  const code = document.getElementById('auth-code').value.trim();
  circleAction(async () => { await social().verify(signInEmail, code); signInEmail = ''; await restoreBackup(); return 'Signed in'; });
}

// ----- Profile: username and country -----
function profileForm(me) {
  const guess = me?.country || (navigator.language.split('-')[1] || '').toUpperCase();
  const options = COUNTRY_CODES.map(c => [countryName(c), c]).sort((a, b) => a[0].localeCompare(b[0]))
    .map(([name, c]) => `<option value="${c}" ${c === guess ? 'selected' : ''}>${flagOf(c)} ${escapeHtml(name)}</option>`).join('');
  return `<form class="card friend-card profile-form" onsubmit="event.preventDefault(); saveProfileForm()">
    <strong>${me ? 'Your profile' : 'Choose your name'}</strong>
    <div class="lb-caption">Others can see your name and country. Don't use your full real name.</div>
    <input id="pf-name" class="field" maxlength="30" minlength="2" required value="${escapeHtml(me?.name || randomTitle())}" />
    <div class="name-tools"><button type="button" class="pill-btn" onclick="useRandomTitle()">🎲 Random title</button>
      <button type="button" class="pill-btn" onclick="mixTitle()">✨ My word + title</button></div>
    <select id="pf-country" class="field" required><option value="">Choose your country</option>${options}</select>
    ${me ? '' : `<label class="consent"><input type="checkbox" id="pf-age" required /><span>I am 13 or over</span></label>
    <label class="consent"><input type="checkbox" id="pf-consent" required /><span>I agree that NŪR stores my name, country and reading totals, which can show my religious practice, and shows them to others. <a href="privacy.html" target="_blank" rel="noopener">Privacy policy</a></span></label>`}
    <button class="btn-primary">Save</button>
    ${me ? `<div class="name-tools">${isLive() ? '<button type="button" class="pill-btn" onclick="signOutUser()">Sign out</button>' : ''}<button type="button" class="pill-btn" onclick="deleteUser()">Delete account</button></div>` : ''}
  </form>`;
}
function useRandomTitle() { document.getElementById('pf-name').value = randomTitle(); }
function mixTitle() {
  const input = document.getElementById('pf-name');
  const word = input.value.split('•')[0].trim();
  if (!word || TITLES.includes(word)) { input.value = ''; input.focus(); return showToast('Type your word, then tap again'); }
  const title = randomTitle();
  input.value = `${word.slice(0, 27 - title.length).trim()} • ${title}`;
}
async function editProfile() {
  switchScreen('circle');
  const run = ++circleRender;
  try {
    const me = await social().signedIn() ? await social().profile() : null;
    if (me && run === circleRender) document.getElementById('lb-list').innerHTML = profileForm(me) + accountCards();
    else renderLeaderboard();
  } catch (e) { renderLeaderboard(); }
}
function saveProfileForm() {
  const name = document.getElementById('pf-name').value.trim(), country = document.getElementById('pf-country').value;
  if (name.length < 2 || !country) return showToast('Enter a name and choose a country');
  const boxes = ['pf-age', 'pf-consent'].map(id => document.getElementById(id)).filter(Boolean);
  if (boxes.some(b => !b.checked)) return showToast('Please tick both boxes');
  circleAction(async () => { await social().saveProfile(name, country, true); return 'Profile saved'; });
}
function signOutUser() { circleAction(async () => { await syncNow(); state.sync.on = false; save(); await social().signOut(); return 'Signed out'; }); }
function deleteUser() { if (confirm('Delete your account, friends and scores?')) circleAction(async () => { await social().deleteAccount(); state.sync = {}; save(); return 'Account deleted'; }); }

// An invite link looks like ...?add=NUR-XXXXXXXX
function handleInviteLink() {
  const code = new URLSearchParams(location.search).get('add');
  if (!code || !/^NUR-[A-Z0-9]{8}$/i.test(code)) return;
  pendingCode = code.toUpperCase(); state.lbTab = 'friends';
  switchScreen('circle');
  showToast('Tap "Send request" to add your friend');
}

// ---------- Daily levels, from today's reading time ----------
