/* L'app n'est plus installable. Ce fichier remplace l'ancien service worker : il vide son cache et se désinstalle. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.map(k => caches.delete(k)))).then(() => self.registration.unregister())));
