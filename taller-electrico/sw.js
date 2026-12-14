// Taller Eléctrico se movió a https://scott-diaz-urrea.github.io/taller-electrico/
// Este service worker reemplaza al antiguo: borra su caché y se da de baja.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('te-')).map(k => caches.delete(k))))
    .then(() => self.registration.unregister())
    .then(() => self.clients.matchAll()).then(cs => cs.forEach(c => c.navigate(c.url)))
));
