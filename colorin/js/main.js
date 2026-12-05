/* Colorín — libros para colorear. Navegación por #hash (así el botón/gesto Atrás
   del celular funciona solo): #/  ·  #/libro/<id>  ·  #/pintar/<libro>/<página> */
import { BOOKS, bookById, bookPages, pageSrc } from './books.js';
import { Painter } from './painter.js';
import { keyOf, getPainting, putPainting, deletePainting, allKeys, askPersist, allLaminas, putLamina, deleteLamina } from './store.js';
import { barHTML, sheetHTML, pushRecent } from './palette.js';
import { readSource, cleanLines } from './importer.js';

const ZOOMS = [1, 1.5, 2, 3];

const ICON = {
  bucket: '<svg viewBox="0 0 24 24"><path d="M4 11l7-7 8 8-7 7z" fill="currentColor" opacity=".25"/><path d="M4 11l7-7 8 8-7 7zM11 4L8.5 1.5M20 15c1 1.6 1.5 2.7 1.5 3.5a1.5 1.5 0 0 1-3 0c0-.8.5-1.9 1.5-3.5z"/></svg>',
  pencil: '<svg viewBox="0 0 24 24"><path d="M4 20l1-5L16 4l4 4L9 19z"/><path d="M14 6l4 4"/></svg>',
  eraser: '<svg viewBox="0 0 24 24"><path d="M3 15l9-9 7 7-6 6H7z"/><path d="M8 10l7 7M7 19h14"/></svg>',
  move: '<svg viewBox="0 0 24 24"><path d="M12 2v20M2 12h20M12 2l-3 3M12 2l3 3M12 22l-3-3M12 22l3-3M2 12l3-3M2 12l3 3M22 12l-3-3M22 12l-3 3"/></svg>',
  undo: '<svg viewBox="0 0 24 24"><path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/></svg>',
  zin: '<svg viewBox="0 0 24 24"><circle cx="10" cy="10" r="7"/><path d="M15 15l6 6M7 10h6M10 7v6"/></svg>',
  zout: '<svg viewBox="0 0 24 24"><circle cx="10" cy="10" r="7"/><path d="M15 15l6 6M7 10h6"/></svg>',
  trash: '<svg viewBox="0 0 24 24"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>',
  save: '<svg viewBox="0 0 24 24"><path d="M12 3v12M7 10l5 5 5-5M4 19h16"/></svg>',
  print: '<svg viewBox="0 0 24 24"><path d="M7 8V3h10v5M6 17H3v-8h18v8h-3"/><path d="M7 14h10v7H7z"/></svg>',
  plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
  image: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/></svg>',
  left: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',
  right: '<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>',
};

const app = document.getElementById('app');
let painter = null, paintKey = null, saveTimer = null, color = '#E53935', tool = 'bucket', size = 2, zoomIdx = 0;
let thumbUrls = [], curBlank = false;

function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function toast(msg) {
  let t = document.querySelector('.toast');
  if (!t) { t = document.createElement('div'); t.className = 'toast'; document.body.appendChild(t); }
  t.textContent = msg; t.classList.add('show');
  clearTimeout(t._h); t._h = setTimeout(function () { t.classList.remove('show'); }, 2400);
}
function freeThumbs() { thumbUrls.forEach(function (u) { URL.revokeObjectURL(u); }); thumbUrls = []; }

/* ---------------- Guardado ---------------- */
function scheduleSave() { clearTimeout(saveTimer); saveTimer = setTimeout(saveNow, 700); }
async function saveNow() {
  clearTimeout(saveTimer); saveTimer = null;
  if (!painter || !paintKey || !painter.base) return;
  const blob = await painter.toBlob();
  if (blob) await putPainting(paintKey, blob);
}

/* ---------------- Inicio ---------------- */
async function renderHome() {
  const keys = await allKeys();
  const lams = await allLaminas();
  app.innerHTML = '<header class="hero"><div class="hero-logo">' + logoSVG() + '</div><div class="hero-txt"><h1>Colorín</h1><p>Libros para colorear, para cada edad</p></div>' +
    '<button class="pill" data-act="import">' + ICON.plus + '<span>Agregar lámina</span></button></header>' +
    '<main class="books">' + BOOKS.map(function (b) {
      const pages = bookPages(b, lams);
      const first = pages[0];
      const cover = b.blank ? '<div class="cover-blank">' + ICON.pencil + '</div>'
        : first ? '<img src="' + pageSrc(first) + '" alt="" loading="lazy">' : '<div class="cover-blank">' + ICON.image + '</div>';
      const n = keys.filter(function (k) { return k.indexOf(b.id + '/') === 0; }).length;
      return '<a class="book" href="#/libro/' + b.id + '" style="--c:' + b.color + '"><div class="cover">' + cover + '</div><div class="book-info">' +
        '<span class="age">' + esc(b.age) + '</span><h2>' + esc(b.title) + '</h2><p>' + esc(b.desc) + '</p>' +
        (pages.length ? '<span class="progress"><span style="width:' + Math.round(100 * Math.min(n, pages.length) / pages.length) + '%"></span></span><small>' + Math.min(n, pages.length) + ' de ' + pages.length + ' pintados</small>'
          : '<small class="empty-note">Sin láminas todavía: agrégalas tú</small>') + '</div></a>';
    }).join('') + '</main>' +
    '<footer class="foot">Todo se guarda solo en este dispositivo. Para no perderlo, instala Colorín en la pantalla de inicio.</footer>';
  app.querySelector('[data-act="import"]').onclick = function () { openImporter(null); };
}

/* ---------------- Libro ---------------- */
async function renderBook(b) {
  freeThumbs();
  const keys = await allKeys();
  const pages = bookPages(b, await allLaminas());
  app.innerHTML = '<div class="topbar"><a class="icon-btn" href="#/" aria-label="Volver">' + ICON.left + '</a><div class="ttl">' + esc(b.title) + '<small>' + esc(b.age) + '</small></div>' +
    (!b.blank && pages.length ? '<button class="pill ghost" data-act="print-book">' + ICON.print + '<span>Imprimir</span></button>' : '') + '</div>' +
    (b.numbered ? '<p class="book-tip">En estas láminas cada zona tiene un número: elige ese número en la paleta y pinta.</p>' : '') +
    '<main class="pages" style="--c:' + b.color + '">' +
    (b.blank ? '' : '<button class="page add" data-act="import"><div class="thumb">' + ICON.plus + '<span>Agregar lámina</span></div><span>Desde tu teléfono o computador</span></button>') +
    pages.map(function (p) {
      const painted = keys.indexOf(keyOf(b.id, p.id)) !== -1;
      return '<div class="page"><a href="#/pintar/' + b.id + '/' + p.id + '"><div class="thumb"><img data-key="' + (painted ? keyOf(b.id, p.id) : '') + '" src="' + pageSrc(p) + '" alt="" loading="lazy">' +
        (painted ? '<span class="check">✓</span>' : '') + '</div><span>' + esc(p.title) + '</span></a>' +
        (p.imported ? '<button class="del" data-del="' + p.imported + '" aria-label="Quitar lámina">✕</button>' : '') + '</div>';
    }).join('') + '</main>' +
    (!b.blank && !pages.length ? '<div class="empty"><p><b>Este libro todavía no tiene láminas.</b></p><p>Agrega imágenes para colorear (línea negra sobre fondo blanco). Colorín las limpia solo y quedan listas para pintar con el balde.</p></div>' : '');
  app.querySelectorAll('img[data-key]').forEach(async function (img) {
    const k = img.getAttribute('data-key');
    if (!k) return;
    const blob = await getPainting(k);
    if (blob) { const u = URL.createObjectURL(blob); thumbUrls.push(u); img.src = u; }
  });
  const imp = app.querySelector('[data-act="import"]');
  if (imp) imp.onclick = function () { openImporter(b.id); };
  app.querySelectorAll('[data-del]').forEach(function (btn) {
    btn.onclick = async function () {
      if (!confirm('¿Quitar esta lámina del libro? También se borra lo que se haya pintado en ella.')) return;
      const id = btn.getAttribute('data-del');
      await deleteLamina(id);
      await deletePainting(keyOf(b.id, 'u' + id));
      renderBook(b);
    };
  });
  const pb = app.querySelector('[data-act="print-book"]');
  if (pb) pb.onclick = function () { printImages(pages.map(function (p) { return pageSrc(p); }), b.title); };
}

/* ---------------- Importar láminas ---------------- */
function openImporter(bookId) {
  const books = BOOKS.filter(function (b) { return !b.blank; });
  const ov = document.createElement('div');
  ov.className = 'modal-back';
  ov.innerHTML = '<div class="modal" role="dialog" aria-label="Agregar lámina">' +
    '<div class="sheet-head"><b>Agregar lámina</b><button class="icon-btn small" data-x aria-label="Cerrar">✕</button></div>' +
    '<label class="drop"><input type="file" accept="image/*" hidden>' + ICON.image + '<b>Elegir imagen</b><small>PNG o JPG con un dibujo para colorear</small></label>' +
    '<div class="imp-body" hidden><div class="imp-preview"><canvas></canvas></div>' +
    '<label class="field">Limpieza<input type="range" min="0" max="100" value="40" data-level><small>Si faltan líneas, muévelo a la izquierda. Si quedan manchas, a la derecha.</small></label>' +
    '<label class="check-row"><input type="checkbox" data-thick checked> Líneas más gruesas (cierra huecos pequeños)</label>' +
    '<label class="field">Nombre<input type="text" maxlength="40" data-title placeholder="Ej: Unicornio"></label>' +
    '<label class="field">Libro<select data-book>' + books.map(function (b) { return '<option value="' + b.id + '"' + (b.id === bookId ? ' selected' : '') + '>' + esc(b.title) + ' (' + esc(b.age) + ')</option>'; }).join('') + '</select></label>' +
    '<button class="pill big" data-save>Guardar en el libro</button></div></div>';
  document.body.appendChild(ov);
  const close = function () { ov.remove(); };
  ov.querySelector('[data-x]').onclick = close;
  ov.addEventListener('click', function (e) { if (e.target === ov) close(); });
  let src = null, result = null, timer = null;
  const body = ov.querySelector('.imp-body'), prev = ov.querySelector('.imp-preview canvas');
  const levelEl = ov.querySelector('[data-level]'), thickEl = ov.querySelector('[data-thick]');
  const redraw = function () {
    if (!src) return;
    result = cleanLines(src, Number(levelEl.value), thickEl.checked);
    prev.width = result.width; prev.height = result.height;
    prev.getContext('2d').drawImage(result, 0, 0);
  };
  levelEl.oninput = function () { clearTimeout(timer); timer = setTimeout(redraw, 120); };
  thickEl.onchange = redraw;
  ov.querySelector('input[type=file]').onchange = async function (e) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    try {
      ov.querySelector('.drop b').textContent = 'Preparando…';
      src = await readSource(file);
      const t = ov.querySelector('[data-title]');
      if (!t.value) t.value = file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').slice(0, 40);
      ov.querySelector('.drop b').textContent = 'Cambiar imagen';
      body.hidden = false;
      redraw();
    } catch (err) { toast('No se pudo leer esa imagen'); ov.querySelector('.drop b').textContent = 'Elegir imagen'; }
  };
  ov.querySelector('[data-save]').onclick = function () {
    if (!result) return;
    const book = ov.querySelector('[data-book]').value;
    const title = ov.querySelector('[data-title]').value.trim() || 'Mi lámina';
    result.toBlob(async function (blob) {
      try {
        await putLamina({ id: Date.now().toString(36), book: book, title: title, blob: blob, at: Date.now() });
        close();
        toast('Lámina agregada');
        if (location.hash === '#/libro/' + book) route(); else location.hash = '#/libro/' + book;
      } catch (err) { toast('No hay espacio para guardar la lámina'); }
    }, 'image/png');
  };
}

/* ---------------- Pintar ---------------- */
function toolBtn(t, label) { return '<button class="tool' + (tool === t ? ' on' : '') + '" data-tool="' + t + '" aria-label="' + label + '">' + ICON[t] + '<span>' + label + '</span></button>'; }

async function renderPaint(b, pages, idx) {
  const p = pages[idx];
  paintKey = keyOf(b.id, p.id);
  zoomIdx = 0;
  curBlank = !!b.blank;
  if (curBlank && tool === 'bucket') tool = 'pencil';
  const prev = idx > 0 ? '#/pintar/' + b.id + '/' + pages[idx - 1].id : null;
  const next = idx < pages.length - 1 ? '#/pintar/' + b.id + '/' + pages[idx + 1].id : null;
  app.innerHTML = '<div class="paint">' +
    '<div class="topbar"><a class="icon-btn" href="#/libro/' + b.id + '" aria-label="Volver al libro">' + ICON.left + '</a>' +
    '<div class="ttl">' + esc(p.title) + '<small>' + (idx + 1) + ' de ' + pages.length + ' · ' + esc(b.title) + '</small></div>' +
    '<a class="icon-btn' + (prev ? '' : ' off') + '" ' + (prev ? 'href="' + prev + '"' : '') + ' aria-label="Página anterior">' + ICON.left + '</a>' +
    '<a class="icon-btn' + (next ? '' : ' off') + '" ' + (next ? 'href="' + next + '"' : '') + ' aria-label="Página siguiente">' + ICON.right + '</a></div>' +
    '<div class="stage"><div class="canvas-wrap"><canvas id="cv"></canvas><div class="loading">Cargando…</div></div></div>' +
    '<div class="tools">' + toolBtn('bucket', 'Balde') + toolBtn('pencil', 'Lápiz') + toolBtn('eraser', 'Borrador') +
    '<span class="sizes"' + (tool === 'bucket' || tool === 'move' ? ' hidden' : '') + '>' + [1, 2, 3].map(function (s) { return '<button class="size' + (s === size ? ' on' : '') + '" data-size="' + s + '" aria-label="Grosor ' + s + '"><i style="width:' + (4 + s * 5) + 'px;height:' + (4 + s * 5) + 'px"></i></button>'; }).join('') + '</span>' +
    '<span class="sep"></span><button class="tool" data-act="undo" disabled aria-label="Deshacer">' + ICON.undo + '<span>Deshacer</span></button>' +
    '<button class="tool" data-act="zout" aria-label="Alejar">' + ICON.zout + '<span>Alejar</span></button><button class="tool" data-act="zin" aria-label="Acercar">' + ICON.zin + '<span>Acercar</span></button>' +
    '<span class="tool-move" hidden>' + toolBtn('move', 'Mover') + '</span>' +
    '<button class="tool" data-act="clear" aria-label="Empezar de nuevo">' + ICON.trash + '<span>De nuevo</span></button>' +
    '<button class="tool" data-act="save" aria-label="Guardar imagen">' + ICON.save + '<span>Guardar</span></button>' +
    '<button class="tool" data-act="print" aria-label="Imprimir">' + ICON.print + '<span>Imprimir</span></button></div>' +
    barHTML(color, !!b.numbered) + '</div>';

  const canvas = document.getElementById('cv');
  painter = new Painter(canvas, {
    onChange: scheduleSave,
    onUndoState: function (on) { const u = app.querySelector('[data-act="undo"]'); if (u) u.disabled = !on; },
  });
  painter.color = color; painter.size = size; painter.setTool(tool);
  const saved = await getPainting(paintKey);
  try { await painter.load(pageSrc(p), saved, !!p.horizon); } catch (e) { toast('No se pudo abrir el dibujo'); }
  const ld = app.querySelector('.loading'); if (ld) ld.remove();
  fitCanvas();
  bindPaintUI();
}

/* El lienzo entra completo en la pantalla (ancho o alto, lo que limite primero). */
function fitCanvas() {
  const c = document.getElementById('cv');
  if (!c || !c.width) return;
  const wrapEl = c.parentElement, stage = wrapEl.parentElement;
  const cs = getComputedStyle(stage);
  const maxW = stage.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
  const maxH = stage.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
  const ratio = c.width / c.height;
  const w = Math.min(maxW, maxH * ratio);
  wrapEl.style.width = Math.floor(w) + 'px';
  wrapEl.style.height = Math.floor(w / ratio) + 'px';
}

function setColor(c) {
  color = c;
  if (painter) painter.color = c;
  pushRecent(c);
  const root = app.querySelector('.paint');
  if (!root) return;
  root.querySelector('.current').style.setProperty('--sw', c);
  root.querySelectorAll('.palette-bar .sw').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-color') === c); });
  if (tool === 'eraser' || tool === 'move') root.querySelector('[data-tool="' + (curBlank ? 'pencil' : 'bucket') + '"]').click();
}

function openSheet() {
  const holder = document.createElement('div');
  holder.className = 'sheet-holder';
  holder.innerHTML = sheetHTML(color);
  document.body.appendChild(holder);
  requestAnimationFrame(function () { holder.classList.add('open'); });
  const close = function () { holder.classList.remove('open'); setTimeout(function () { holder.remove(); }, 200); };
  holder.querySelectorAll('[data-act="close-sheet"]').forEach(function (el) { el.onclick = close; });
  holder.querySelectorAll('[data-color]').forEach(function (btn) { btn.onclick = function () { setColor(btn.getAttribute('data-color')); close(); }; });
  const picker = holder.querySelector('.picker input');
  picker.onchange = function () { setColor(picker.value.toUpperCase()); close(); };
}

function bindPaintUI() {
  const root = app.querySelector('.paint');
  root.querySelectorAll('[data-tool]').forEach(function (btn) {
    btn.onclick = function () {
      tool = btn.getAttribute('data-tool');
      painter.setTool(tool);
      root.querySelectorAll('[data-tool]').forEach(function (b) { b.classList.toggle('on', b === btn); });
      root.querySelector('.sizes').hidden = tool === 'bucket' || tool === 'move';
    };
  });
  root.querySelectorAll('[data-size]').forEach(function (btn) {
    btn.onclick = function () {
      size = Number(btn.getAttribute('data-size')); painter.size = size;
      root.querySelectorAll('[data-size]').forEach(function (b) { b.classList.toggle('on', b === btn); });
    };
  });
  root.querySelectorAll('.palette-bar [data-color]').forEach(function (btn) { btn.onclick = function () { setColor(btn.getAttribute('data-color')); }; });
  root.querySelector('[data-act="more"]').onclick = openSheet;
  root.querySelector('[data-act="undo"]').onclick = function () { painter.undoLast(); };
  const zoomTo = function (i) {
    zoomIdx = Math.max(0, Math.min(ZOOMS.length - 1, i));
    painter.setZoom(ZOOMS[zoomIdx]);
    root.querySelector('.tool-move').hidden = zoomIdx === 0;
    if (zoomIdx === 0 && tool === 'move') root.querySelector('[data-tool="bucket"]').click();
  };
  root.querySelector('[data-act="zin"]').onclick = function () { zoomTo(zoomIdx + 1); };
  root.querySelector('[data-act="zout"]').onclick = function () { zoomTo(zoomIdx - 1); };
  root.querySelector('[data-act="clear"]').onclick = function () {
    if (!confirm('¿Borrar todos los colores de este dibujo? (Puedes deshacerlo con "Deshacer").')) return;
    painter.clearAll();
  };
  root.querySelector('[data-act="save"]').onclick = downloadImage;
  root.querySelector('[data-act="print"]').onclick = function () { printImages([painter.canvas.toDataURL('image/png')], 'Mi dibujo'); };
}

async function downloadImage() {
  const blob = await painter.toBlob();
  if (!blob) return;
  const name = 'colorin-' + paintKey.replace('/', '-') + '.png';
  const file = typeof File !== 'undefined' ? new File([blob], name, { type: 'image/png' }) : null;
  /* En celular/tablet se abre la hoja de compartir (Guardar imagen en Fotos). */
  if (file && navigator.canShare && navigator.canShare({ files: [file] }) && matchMedia('(pointer:coarse)').matches) {
    try { await navigator.share({ files: [file], title: 'Mi dibujo' }); return; } catch (e) { if (e && e.name === 'AbortError') return; }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
  toast('Imagen guardada');
}

/* Imprime una o varias láminas, una por hoja. */
function printImages(srcs, title) {
  let area = document.getElementById('print-area');
  if (!area) { area = document.createElement('div'); area.id = 'print-area'; document.body.appendChild(area); }
  area.innerHTML = srcs.map(function (s) { return '<div class="print-page"><img src="' + s + '" alt=""></div>'; }).join('');
  toast('Preparando ' + (srcs.length > 1 ? srcs.length + ' páginas' : 'la página') + '…');
  const imgs = Array.from(area.querySelectorAll('img'));
  Promise.all(imgs.map(function (img) { return img.complete ? null : new Promise(function (r) { img.onload = img.onerror = r; }); })).then(function () {
    const old = document.title; document.title = title;
    window.print();
    document.title = old;
  });
}

function logoSVG() {
  return '<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="28" fill="#fff"/><circle cx="22" cy="22" r="6" fill="#E53935"/><circle cx="38" cy="18" r="6" fill="#FFD600"/>' +
    '<circle cx="46" cy="32" r="6" fill="#43A047"/><circle cx="20" cy="38" r="6" fill="#039BE5"/><circle cx="34" cy="44" r="6" fill="#8E24AA"/></svg>';
}

/* ---------------- Router ---------------- */
async function route() {
  if (painter) { await saveNow(); painter = null; paintKey = null; }
  document.querySelectorAll('.sheet-holder').forEach(function (s) { s.remove(); });
  window.scrollTo(0, 0);
  const parts = (location.hash || '#/').slice(2).split('/').map(decodeURIComponent);
  document.body.classList.toggle('painting', parts[0] === 'pintar');
  const b = bookById(parts[1]);
  if (parts[0] === 'libro' && b) return renderBook(b);
  if (parts[0] === 'pintar' && b) {
    const pages = bookPages(b, await allLaminas());
    const idx = pages.findIndex(function (p) { return p.id === parts[2]; });
    if (idx !== -1) return renderPaint(b, pages, idx);
  }
  freeThumbs();
  return renderHome();
}

window.addEventListener('hashchange', route);
window.addEventListener('resize', fitCanvas);
window.addEventListener('orientationchange', function () { setTimeout(fitCanvas, 250); });
document.addEventListener('visibilitychange', function () { if (document.hidden) saveNow(); });
window.addEventListener('pagehide', function () { saveNow(); });
/* Safari ignora user-scalable=no: se evita el zoom de pellizco sobre la app. */
['gesturestart', 'gesturechange'].forEach(function (ev) { document.addEventListener(ev, function (e) { e.preventDefault(); }); });

askPersist();
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(function () {});
route();
