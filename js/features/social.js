const COUNTRY_CODES = 'AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS XK YE YT ZA ZM ZW'.split(' ');
// Humble titles only: no names of Allah or honorifics of the Prophets and Companions
const TITLES = ['Seeker of Light', 'Seeker of Knowledge', 'Student of the Qur\'an', 'Night Reciter', 'Dawn Reader', 'Grateful Heart', 'Patient Heart', 'Hopeful Servant', 'Friend of Dhikr', 'Steady Reader', 'Gentle Soul', 'Traveller to Jannah'];

function countryName(code) {
  if (code === 'PS') return 'Palestine';
  try { return new Intl.DisplayNames(['en'], { type: 'region' }).of(code); } catch (e) { return code; }
}
function flagOf(code) { return /^[A-Z]{2}$/.test(code || '') ? String.fromCodePoint(...[...code].map(c => 127397 + c.charCodeAt(0))) : ''; }
function randomTitle() { return TITLES[Math.floor(Math.random() * TITLES.length)]; }
function isLive() { return !!(SOCIAL_CONFIG.supabaseUrl && SOCIAL_CONFIG.supabaseAnonKey); }

// Today's totals by UTC date, so everyone's leaderboard day matches
function utcToday() {
  const day = new Date().toISOString().slice(0, 10);
  if (state.utc.day !== day) state.utc = { day, verses: 0, hasanat: 0, seconds: 0 };
  return state.utc;
}
function myStats() {
  const u = utcToday();
  return { verses: u.verses, hasanat: u.hasanat, seconds: u.seconds, streak: state.streak, words: state.learnedWords.length };
}

// ----- Live server (Supabase) -----
let sbClient = null;
async function supabaseClient() {
  if (sbClient) return sbClient;
  await new Promise((resolve, reject) => {
    const tag = document.createElement('script');
    tag.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';
    tag.onload = resolve; tag.onerror = () => { tag.remove(); reject(new Error('No connection')); };
    document.head.appendChild(tag);
  });
  sbClient = window.supabase.createClient(SOCIAL_CONFIG.supabaseUrl, SOCIAL_CONFIG.supabaseAnonKey);
  return sbClient;
}
async function rpc(name, args) {
  const { data, error } = await (await supabaseClient()).rpc(name, args);
  if (error) throw new Error(error.message);
  return data;
}
const liveApi = {
  async signedIn() { return !!(await (await supabaseClient()).auth.getSession()).data.session; },
  async sendCode(email) { const { error } = await (await supabaseClient()).auth.signInWithOtp({ email }); if (error) throw error; },
  async verify(email, token) { const { error } = await (await supabaseClient()).auth.verifyOtp({ email, token, type: 'email' }); if (error) throw error; },
  async signInPassword(email, password) { const { error } = await (await supabaseClient()).auth.signInWithPassword({ email, password }); if (error) throw error; },
  async setPassword(password) { const { error } = await (await supabaseClient()).auth.updateUser({ password }); if (error) throw error; },
  async profile() { return (await rpc('my_profile'))[0] || null; },
  saveProfile: (name, country, consent) => rpc('save_profile', { p_name: name, p_country: country, p_consent: consent }),
  report: pid => rpc('report_user', { p_pid: pid }),
  addByCode: code => rpc('add_by_code', { p_code: code }),
  addByEmail: email => rpc('add_by_email', { p_email: email }),
  requests: () => rpc('list_requests'),
  respond: (id, accept) => rpc('respond_request', { p_id: id, p_accept: accept }),
  friends: () => rpc('list_friends'),
  remove: id => rpc('remove_friend', { p_id: id }),
  leaderboard: scope => rpc('leaderboard', { p_scope: scope }),
  leaderboard: (scope, period = 'today') => rpc(period === 'all' ? 'leaderboard_all_time' : 'leaderboard', { p_scope: scope }),
async submit(s) { await rpc('submit_stats', { p_day: utcToday().day, p_verses: s.verses, p_hasanat: s.hasanat, p_seconds: s.seconds, p_streak: s.streak, p_words: s.words }); },
  async submit(s) { await rpc('submit_stats', { p_day: utcToday().day, p_verses: s.verses, p_hasanat: s.hasanat, p_seconds: s.seconds, p_streak: s.streak, p_words: s.words }); },
  async signOut() { await (await supabaseClient()).auth.signOut(); },
  async deleteAccount() { await rpc('delete_account'); await this.signOut(); }
};

// ----- Preview mode: sample people, saved only on this phone -----
const SAMPLES = [
  { id: 1, name: 'Zakariya', country: 'GB', code: 'NUR-SAMPLE01', verses: 14, seconds: 480, streak: 3, words: 6, hasanat: 4200 },
  { id: 2, name: 'Amina • Dawn Reader', country: 'PS', code: 'NUR-SAMPLE02', verses: 94, seconds: 2640, streak: 12, words: 14, hasanat: 29100 },
  { id: 3, name: 'Maryam', country: 'MY', code: 'NUR-SAMPLE03', verses: 40, seconds: 1200, streak: 7, words: 9, hasanat: 12400 },
  { id: 4, name: 'Seeker of Light', country: 'NG', code: 'NUR-SAMPLE04', verses: 22, seconds: 700, streak: 2, words: 3, hasanat: 6100 }
];
function demoData() { return state.demo || (state.demo = { profile: null, friends: [1], incoming: [3], sent: [] }); }
const person = id => SAMPLES.find(p => p.id === id);
SAMPLES.forEach(p => { p.pid = `sample-${p.id}`; });
const demoApi = {
  async signedIn() { return true; },
  async profile() { return demoData().profile; },
  async saveProfile(name, country) {
    const d = demoData();
    d.profile = { name, country, code: d.profile?.code || 'NUR-' + Math.random().toString(36).slice(2, 10).toUpperCase() };
    save();
  },
  async addByCode(code) {
    const d = demoData(), p = SAMPLES.find(x => x.code === code.trim().toUpperCase());
    if (code.trim().toUpperCase() === d.profile.code) return 'self';
    if (!p) return 'not_found';
    if (d.friends.includes(p.id)) return 'friends';
    if (d.incoming.includes(p.id)) { await demoApi.respond(p.id, true); return 'friends'; }
    if (!d.sent.includes(p.id)) d.sent.push(p.id);
    save(); return 'sent';
  },
  async addByEmail() { return 'sent'; },
  async report() {},
  async requests() {
    const d = demoData(), row = incoming => id => ({ id, name: person(id).name, country: person(id).country, incoming, pid: person(id).pid });
    return [...d.incoming.map(row(true)), ...d.sent.map(row(false))];
  },
  async respond(id, accept) {
    const d = demoData();
    d.incoming = d.incoming.filter(x => x !== id); d.sent = d.sent.filter(x => x !== id);
    if (accept && !d.friends.includes(id)) d.friends.push(id);
    save();
  },
  async friends() { return demoData().friends.map(id => ({ id, name: person(id).name })); },
  async remove(id) { const d = demoData(); d.friends = d.friends.filter(x => x !== id); save(); },
  async leaderboard(scope) {
    const d = demoData();
    const others = SAMPLES.filter(p => scope === 'friends' ? d.friends.includes(p.id) : scope === 'region' ? p.country === d.profile.country : true);
    return [...others, { ...d.profile, ...myStats(), is_me: true }].sort((a, b) => b.hasanat - a.hasanat).map((p, i) => ({ ...p, rank: i + 1 }));
  },
  async submit() {},
  async signOut() {},
  async deleteAccount() { state.demo = null; save(); }
};
const social = () => isLive() ? liveApi : demoApi;

async function syncStats() {
  if (!isLive()) return;
  try { if (await liveApi.signedIn() && await liveApi.profile()) await liveApi.submit(myStats()); } catch (e) { /* retried next time */ }
}

// ---------- Circle: profile, friends and leaderboards ----------
