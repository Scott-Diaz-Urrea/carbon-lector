/* Guardado local en IndexedDB (las imágenes son demasiado grandes para localStorage).
   - "pinturas": lo pintado en cada página, clave "<libro>/<página>".
   - "laminas": láminas importadas por la familia ({id, book, title, blob, at}).
   Nada sale del dispositivo. */
const DB = 'colorin', PINT = 'pinturas', LAM = 'laminas';
let dbp = null;

function db() {
  if (!dbp) {
    dbp = new Promise(function (resolve, reject) {
      const req = indexedDB.open(DB, 2);
      req.onupgradeneeded = function () {
        const d = req.result;
        if (!d.objectStoreNames.contains(PINT)) d.createObjectStore(PINT);
        if (!d.objectStoreNames.contains(LAM)) d.createObjectStore(LAM, { keyPath: 'id' });
      };
      req.onsuccess = function () { resolve(req.result); };
      req.onerror = function () { reject(req.error); };
    });
  }
  return dbp;
}
function tx(store, mode, fn) {
  return db().then(function (d) {
    return new Promise(function (resolve, reject) {
      const t = d.transaction(store, mode);
      const r = fn(t.objectStore(store));
      t.oncomplete = function () { resolve(r && r.result); };
      t.onerror = function () { reject(t.error); };
    });
  });
}

export function keyOf(bookId, pageId) { return bookId + '/' + pageId; }
export function getPainting(key) { return getPaintingRec(key).then(function (v) { return v ? v.blob : null; }); }
/* {blob, at, sig}: sig = firma de las líneas de la lámina con que se pintó (ver Painter.sig). */
export function getPaintingRec(key) { return tx(PINT, 'readonly', function (s) { return s.get(key); }).then(function (v) { return v || null; }).catch(function () { return null; }); }
export function putPainting(key, blob, sig) { return tx(PINT, 'readwrite', function (s) { return s.put({ blob: blob, at: Date.now(), sig: sig || '' }, key); }).catch(function () {}); }
export function deletePainting(key) { return tx(PINT, 'readwrite', function (s) { return s.delete(key); }).catch(function () {}); }
export function allKeys() { return tx(PINT, 'readonly', function (s) { return s.getAllKeys(); }).then(function (k) { return k || []; }).catch(function () { return []; }); }

export function allLaminas() {
  return tx(LAM, 'readonly', function (s) { return s.getAll(); }).then(function (v) { return (v || []).sort(function (a, b) { return a.at - b.at; }); }).catch(function () { return []; });
}
export function putLamina(l) { return tx(LAM, 'readwrite', function (s) { return s.put(l); }); }
export function deleteLamina(id) { return tx(LAM, 'readwrite', function (s) { return s.delete(id); }).catch(function () {}); }

/* Pide al navegador no borrar los datos (Safari puede limpiar webs no instaladas). */
export function askPersist() { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {}); }
