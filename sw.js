/* Say my name : fonctionne hors connexion. Réseau d'abord (toujours la dernière version), cache en secours. */
const V = 'smn-v1', FONTS = 'smn-fonts';
const CORE = ['./', 'index.html', 'css/style.css', 'js/app.js', 'js/i18n.js', 'data/names.js', 'data/names.en.js', 'data/nicks.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V && k !== FONTS).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) {
    e.respondWith(caches.open(FONTS).then(c => c.match(r).then(hit => hit || fetch(r).then(res => { if (res.ok || res.type === 'opaque') c.put(r, res.clone()); return res; }))));
    return;
  }
  if (u.origin !== location.origin) return;
  const nav = r.mode === 'navigate', key = nav ? 'index.html' : r;
  e.respondWith(fetch(r).then(res => { if (res.ok && !u.search || res.ok && nav) { const cl = res.clone(); caches.open(V).then(c => c.put(key, cl)); } return res; })
    .catch(() => caches.match(key, { ignoreSearch: true }).then(m => m || caches.match('./'))));
});
