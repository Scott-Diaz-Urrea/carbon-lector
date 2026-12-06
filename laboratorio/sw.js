/* Service worker de LabVirtual: instalar como app y usarla sin internet.
   Red primero y, sin red, lo último guardado. Para forzar una descarga nueva, subir VERSION. */
const VERSION = 'labvirtual-v37';
const CORE = ['./', 'index.html', 'styles.css', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png',
  'js/main.js', 'js/engine.js', 'js/widgets.js', 'js/art.js', 'js/escena3d.js', 'js/manos3d.js', 'js/manos_mapa.js', 'js/store.js', 'js/imagenes.js', 'js/practicas/hematocrito.js', 'js/practicas/antibiograma.js', 'js/practicas/neubauer.js', 'js/practicas/pp3.js', 'js/practicas/diferencial.js', 'js/practicas/gel.js', 'js/practicas/calculadoras.js', 'js/practicas/hemoglobina.js', 'js/practicas/frotis.js', 'js/practicas/reticulocitos.js', 'js/practicas/microscopio.js', 'js/practicas/glucosa.js', 'js/practicas/westgard.js', 'js/practicas/pp2.js', 'js/practicas/proteinas.js', 'js/practicas/creatinina.js', 'js/practicas/lipidos.js', 'js/practicas/transaminasas.js', 'js/practicas/orina.js', 'js/practicas/gases.js'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE)).catch(() => {}).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  const fresh = req.mode === 'navigate' ? fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' }) : fetch(req, { cache: 'no-cache' });
  e.respondWith(fresh.then(res => {
    if (res && res.ok) { const cp = res.clone(); caches.open(VERSION).then(c => c.put(req, cp)); }
    return res;
  }).catch(() => caches.match(req).then(hit => hit || (req.mode === 'navigate' ? caches.match('index.html') : undefined))));
});
