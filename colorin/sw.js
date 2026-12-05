/* Service worker de Colorín: instalar como app y usarla sin internet.
   Red primero (las actualizaciones llegan solas) y, sin red, lo último guardado.
   Para forzar una descarga nueva en todos los dispositivos, subir VERSION. */
const VERSION = 'colorin-v6';
const CORE = ['./', 'index.html', 'styles.css', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png',
  'js/main.js', 'js/painter.js', 'js/books.js', 'js/store.js', 'js/palette.js', 'js/importer.js', 'js/catalogo.js'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) { return c.addAll(CORE); }).catch(function () {}).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== VERSION; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  // cache:'no-cache' revalida con el servidor (sin esto, la caché HTTP de GitHub Pages
  // puede entregar hasta 10 minutos la versión anterior, p. ej. del catálogo de láminas).
  const fresh = req.mode === 'navigate' ? fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' }) : fetch(req, { cache: 'no-cache' });
  e.respondWith(fresh.then(function (res) {
    if (res && res.ok) { const cp = res.clone(); caches.open(VERSION).then(function (c) { c.put(req, cp); }); }
    return res;
  }).catch(function () {
    return caches.match(req).then(function (hit) { return hit || (req.mode === 'navigate' ? caches.match('index.html') : undefined); });
  }));
});
