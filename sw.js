// Lets NŪR install and open without internet. Change VERSION when you release an update.
const VERSION = 'nur-20';
const SHELL = ["./", "styles.css", "manifest.webmanifest", "privacy.html", "delete-account.html", "icons/icon-192.png", "icons/icon-512.png", "js/config.js", "js/data/quran.js", "js/data/gems.js", "js/data/words.js", "js/core/state.js", "js/core/ui.js", "js/core/arabic.js", "js/core/hijri.js", "js/features/home.js", "js/features/reader.js", "js/features/share-notes.js", "js/features/planner.js", "js/features/journey.js", "js/features/gems.js", "js/features/vocab.js", "js/features/settings.js", "js/features/circle.js", "js/features/picker.js", "js/data/recitations.js", "js/features/recommended.js", "js/features/social.js", "js/features/levels.js", "js/features/sync.js", "js/main.js"];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  const fonts = url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
  // Account and Qur'an requests go straight to the network (downloaded surahs are stored by the app itself)
  if (e.request.method !== 'GET' || (url.origin !== location.origin && !fonts)) return;
  const fromNetwork = () => fetch(e.request).then(res => {
    if (res.ok || res.type === 'opaque') { const copy = res.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); }
    return res;
  });
  e.respondWith(fonts
    ? caches.match(e.request).then(hit => hit || fromNetwork())
    : fromNetwork().catch(() => caches.match(e.request, { ignoreSearch: true })));
});
