/* Motor de pintura de Colorín: un <canvas> con la lámina en línea negra.
   - Balde: relleno por inundación que se detiene en las líneas del dibujo.
   - Lápiz: trazo libre del color elegido.
   - Borrador: devuelve la zona a como estaba la lámina (nunca borra la línea original).
   - Deshacer, zoom y autoguardado.
   Las "paredes" del balde se calculan UNA vez desde la lámina original (no desde lo
   pintado): así un color oscuro (negro, café) nunca se convierte en pared y siempre
   se puede volver a pintar encima. */

const UNDO_MAX = 10;

export function hexToRgb(hex) {
  const v = parseInt(hex.slice(1), 16);
  return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
}

function loadImage(src) {
  return new Promise(function (resolve, reject) {
    const img = new Image();
    img.onload = function () { resolve(img); };
    img.onerror = reject;
    img.src = src;
  });
}

/* Píxeles oscuros de la lámina = pared, dilatada 1px para sellar cortes mínimos. */
/* Firma corta de las líneas de una lámina, para saber si cambió desde que se pintó. */
function wallSignature(wall) {
  let hsh = 2166136261, ones = 0;
  for (let p = 0; p < wall.length; p += 3) { const v = wall[p] === 1 ? 1 : 0; ones += v; hsh = Math.imul(hsh ^ (v + (p & 255)), 16777619); }
  return wall.length + ':' + ones + ':' + (hsh >>> 0).toString(36);
}

function buildWallMask(ctx, w, h) {
  const d = ctx.getImageData(0, 0, w, h).data;
  const raw = new Uint8Array(w * h);
  for (let p = 0; p < w * h; p++) {
    const i = p * 4;
    if (d[i + 3] > 40 && (d[i] + d[i + 1] + d[i + 2]) / 3 < 170) raw[p] = 1;
  }
  const mask = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const p = y * w + x;
      if (raw[p]) mask[p] = 1;
      else if ((x > 0 && raw[p - 1]) || (x < w - 1 && raw[p + 1]) || (y > 0 && raw[p - w]) || (y < h - 1 && raw[p + w])) mask[p] = 2;
    }
  }
  return mask; // 1 = línea, 2 = anillo claro pegado a la línea
}

/* Huecos diminutos dentro de la línea: píxeles claros encerrados por la línea que no
   tocan ninguna zona pintable de verdad (o zonas de menos de 6 píxeles, imposibles de
   tocar a propósito). Ningún balde llega a ellos y se veían como puntos blancos sueltos
   en medio del color; se vuelven parte de la línea. */
function sealPockets(ctx, wall, w, h) {
  const n = w * h, seen = new Uint8Array(n), stack = [], comp = [];
  const region = new Int32Array(n); // zona a la que pertenece cada píxel que no es línea
  let rid = 0;
  const img = ctx.getImageData(0, 0, w, h), d = img.data;
  let changed = false;
  for (let p = 0; p < n; p++) {
    if (wall[p] === 1 || seen[p]) continue;
    comp.length = 0; stack.length = 0; stack.push(p); seen[p] = 1;
    let open = 0;
    while (stack.length) {
      const q = stack.pop(); comp.push(q);
      if (!wall[q]) open++;
      const x = q % w;
      if (x > 0 && wall[q - 1] !== 1 && !seen[q - 1]) { seen[q - 1] = 1; stack.push(q - 1); }
      if (x < w - 1 && wall[q + 1] !== 1 && !seen[q + 1]) { seen[q + 1] = 1; stack.push(q + 1); }
      if (q >= w && wall[q - w] !== 1 && !seen[q - w]) { seen[q - w] = 1; stack.push(q - w); }
      if (q < n - w && wall[q + w] !== 1 && !seen[q + w]) { seen[q + w] = 1; stack.push(q + w); }
    }
    if (open < 6) {
      for (const q of comp) { const i = q * 4; d[i] = d[i + 1] = d[i + 2] = 20; d[i + 3] = 255; wall[q] = 1; }
      changed = true;
    } else {
      rid++;
      for (const q of comp) region[q] = rid;
    }
  }
  if (changed) ctx.putImageData(img, 0, 0);
  return region;
}

/* Algunas láminas (paisajes reales) no tienen un horizonte continuo: cielo y pasto
   quedan conectados. Se rastrea la altura de las lomitas ya dibujadas y se unen con
   una curva suave, para que cielo y piso se pinten por separado. */
function drawSyntheticHorizon(ctx, w, h) {
  const data = ctx.getImageData(0, 0, w, h).data;
  const dark = function (x, y) { const i = (y * w + x) * 4; return data[i + 3] > 40 && (data[i] + data[i + 1] + data[i + 2]) / 3 < 170; };
  const step = Math.max(8, Math.round(w / 64));
  const yMin = Math.floor(h * 0.42), yMax = Math.floor(h * 0.78);
  const pts = [];
  for (let x = 0; x < w; x += step) {
    let f = -1;
    for (let y = yMin; y <= yMax; y++) { if (dark(x, y)) { f = y; break; } }
    pts.push([x, f]);
  }
  pts.push([w - 1, -1]);
  let last = null;
  for (let i = 0; i < pts.length; i++) {
    if (pts[i][1] === -1) {
      let j = i + 1;
      while (j < pts.length && pts[j][1] === -1) j++;
      const a = last != null ? last : (pts[j] ? pts[j][1] : Math.round((yMin + yMax) / 2));
      const b = j < pts.length ? pts[j][1] : a;
      for (let k = i; k < j; k++) pts[k][1] = Math.round(a + (b - a) * ((k - i + 1) / (j - i + 1)));
      i = j - 1;
    } else last = pts[i][1];
  }
  ctx.save();
  ctx.strokeStyle = '#222';
  ctx.lineWidth = Math.max(3, Math.round(w / 450));
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) {
    const p = pts[i - 1], c = pts[i];
    ctx.quadraticCurveTo(p[0], p[1], (p[0] + c[0]) / 2, (p[1] + c[1]) / 2);
  }
  ctx.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]);
  ctx.stroke();
  ctx.restore();
}

function nearestOpen(x, y, wall, w, h) {
  if (x < 0 || y < 0 || x >= w || y >= h) return null;
  if (!wall[y * w + x]) return [x, y];
  for (let r = 1; r <= 7; r++) {
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
        const nx = x + dx, ny = y + dy;
        if (nx >= 0 && ny >= 0 && nx < w && ny < h && !wall[ny * w + nx]) return [nx, ny];
      }
    }
  }
  return null;
}

/* Relleno con pila explícita (nunca recursivo). Devuelve true si pintó algo. */
function floodFill(ctx, sx, sy, rgb, wall, region) {
  const w = ctx.canvas.width, h = ctx.canvas.height;
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  const i0 = (sy * w + sx) * 4;
  const tR = d[i0], tG = d[i0 + 1], tB = d[i0 + 2];
  const fr = rgb[0], fg = rgb[1], fb = rgb[2];
  if (Math.abs(tR - fr) + Math.abs(tG - fg) + Math.abs(tB - fb) < 10) return false;
  const tol = 60;
  const seen = new Uint8Array(w * h);
  const stack = [sx, sy];
  while (stack.length) {
    const y = stack.pop(), x = stack.pop();
    if (x < 0 || y < 0 || x >= w || y >= h) continue;
    const v = y * w + x;
    if (seen[v] || wall[v]) continue;
    const i = v * 4;
    if (Math.abs(d[i] - tR) > tol || Math.abs(d[i + 1] - tG) > tol || Math.abs(d[i + 2] - tB) > tol) continue;
    seen[v] = 1;
    d[i] = fr; d[i + 1] = fg; d[i + 2] = fb; d[i + 3] = 255;
    stack.push(x + 1, y, x - 1, y, x, y + 1, x, y - 1);
  }
  /* Los píxeles claros del borde de la línea (anillo, wall=2) de ESTA zona también se
     tiñen, para que no quede un halo ni puntos blancos entre el color y la línea (en
     puntas angostas, como las chispas de un helado, el anillo puede quedar lejos del
     relleno). `region` dice a qué zona pertenece cada píxel, así nunca se tiñe el borde
     de la zona vecina. */
  const rid = region ? region[sy * w + sx] : 0;
  for (let v = 0; v < w * h; v++) {
    if (wall[v] !== 2 || seen[v]) continue;
    if (rid ? region[v] !== rid : !((v % w > 0 && seen[v - 1]) || (v % w < w - 1 && seen[v + 1]) || (v >= w && seen[v - w]) || (v < w * h - w && seen[v + w]))) continue;
    const i = v * 4;
    const lum = (d[i] + d[i + 1] + d[i + 2]) / 3;
    const wasTarget = Math.abs(d[i] - tR) + Math.abs(d[i + 1] - tG) + Math.abs(d[i + 2] - tB) < 40;
    if (lum > 200 || wasTarget) { d[i] = fr; d[i + 1] = fg; d[i + 2] = fb; }
  }
  ctx.putImageData(img, 0, 0);
  return true;
}

export class Painter {
  constructor(canvas, opts) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { willReadFrequently: true });
    this.tool = 'bucket';
    this.color = '#FFD54F';
    this.size = 2; // 1 fino, 2 medio, 3 grueso
    this.undo = [];
    this.onChange = (opts && opts.onChange) || function () {};
    this.onUndoState = (opts && opts.onUndoState) || function () {};
    this._bind();
  }

  /* src: lámina (línea negra). saved: Blob de una pintura anterior, opcional.
     savedSig: firma de las líneas con que se guardó esa pintura (si la lámina cambió
     después, por ejemplo al corregir sus números, se rehacen las líneas). */
  async load(src, saved, synthHorizon, savedSig) {
    const img = await loadImage(src);
    const c = this.canvas;
    c.width = img.naturalWidth;
    c.height = img.naturalHeight;
    const ctx = this.ctx;
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.drawImage(img, 0, 0, c.width, c.height);
    if (synthHorizon) drawSyntheticHorizon(ctx, c.width, c.height);
    this.wall = buildWallMask(ctx, c.width, c.height);
    this.region = sealPockets(ctx, this.wall, c.width, c.height);
    this.sig = wallSignature(this.wall);
    this._whiteBackground();
    this.base = document.createElement('canvas');
    this.base.width = c.width; this.base.height = c.height;
    this.base.getContext('2d').drawImage(c, 0, 0);
    if (saved) {
      try {
        const url = URL.createObjectURL(saved);
        const s = await loadImage(url);
        URL.revokeObjectURL(url);
        ctx.drawImage(s, 0, 0, c.width, c.height);
        if (savedSig !== this.sig && this._reconcile(!!savedSig)) setTimeout(this.onChange, 0);
      } catch (e) { /* pintura dañada: se parte en blanco */ }
    }
    this.undo = [];
    this.onUndoState(false);
  }

  /* La pintura guardada trae las líneas de una versión anterior de la lámina: se ponen
     las líneas nuevas y cada zona conserva el color que más tenía. Sin firma guardada
     (pinturas antiguas) solo se hace si las líneas actuales no calzan con las guardadas.
     Devuelve true si cambió algo. */
  _reconcile(known) {
    const c = this.canvas, w = c.width, h = c.height, n = w * h;
    const img = this.ctx.getImageData(0, 0, w, h), d = img.data;
    const base = this.base.getContext('2d').getImageData(0, 0, w, h).data;
    const wall = this.wall, region = this.region;
    const dark = function (i) { const r = d[i], g = d[i + 1], b = d[i + 2]; return r < 90 && g < 90 && b < 90 && Math.max(r, g, b) - Math.min(r, g, b) < 40; };
    if (!known) {
      let lines = 0, ok = 0;
      for (let p = 0; p < n; p++) if (wall[p] === 1) { lines++; if (dark(p * 4)) ok++; }
      if (!lines || ok / lines >= 0.985) return false;
    }
    const counts = new Map();
    for (let p = 0; p < n; p++) {
      if (wall[p] === 1 || !region[p] || dark(p * 4)) continue;
      const i = p * 4, col = (d[i] << 16) | (d[i + 1] << 8) | d[i + 2];
      let m = counts.get(region[p]); if (!m) { m = new Map(); counts.set(region[p], m); }
      m.set(col, (m.get(col) || 0) + 1);
    }
    const best = new Map();
    counts.forEach(function (m, r) { let bc = 0xffffff, bn = -1; m.forEach(function (k, col) { if (k > bn) { bn = k; bc = col; } }); best.set(r, bc); });
    for (let p = 0; p < n; p++) {
      const i = p * 4;
      if (wall[p] === 1) { d[i] = base[i]; d[i + 1] = base[i + 1]; d[i + 2] = base[i + 2]; }
      else if (dark(i)) { const col = best.has(region[p]) ? best.get(region[p]) : 0xffffff; d[i] = col >> 16; d[i + 1] = (col >> 8) & 255; d[i + 2] = col & 255; }
      d[i + 3] = 255;
    }
    this.ctx.putImageData(img, 0, 0);
    return true;
  }

  /* Láminas con fondo "cuadriculado" horneado: se pinta el fondo de blanco desde los bordes. */
  _whiteBackground() {
    const c = this.canvas, w = c.width, h = c.height;
    const seeds = [[1, 1], [w - 2, 1], [1, h - 2], [w - 2, h - 2], [w >> 1, 1], [w >> 1, h - 2], [1, h >> 1], [w - 2, h >> 1]];
    for (const s of seeds) {
      const p = nearestOpen(s[0], s[1], this.wall, w, h);
      if (p) floodFill(this.ctx, p[0], p[1], [255, 255, 255], this.wall, this.region);
    }
  }

  _pushUndo() {
    const c = this.canvas;
    this.undo.push(this.ctx.getImageData(0, 0, c.width, c.height));
    if (this.undo.length > UNDO_MAX) this.undo.shift();
    this.onUndoState(true);
  }

  undoLast() {
    const snap = this.undo.pop();
    if (!snap) return;
    this.ctx.putImageData(snap, 0, 0);
    this.onUndoState(this.undo.length > 0);
    this.onChange();
  }

  clearAll() {
    if (!this.base) return;
    this._pushUndo();
    this.ctx.drawImage(this.base, 0, 0);
    this.onChange();
  }

  setTool(t) {
    this.tool = t;
    this.canvas.style.cursor = t === 'move' ? 'grab' : 'crosshair';
  }

  brush() {
    const w = this.canvas.width;
    if (this.tool === 'eraser') return Math.max(14, w * [0, 0.025, 0.045, 0.075][this.size]);
    return Math.max(4, w * [0, 0.007, 0.014, 0.026][this.size]);
  }

  toBlob() {
    const c = this.canvas;
    return new Promise(function (resolve) { c.toBlob(resolve, 'image/png'); });
  }

  _xy(e) {
    const r = this.canvas.getBoundingClientRect();
    return [Math.floor((e.clientX - r.left) * (this.canvas.width / r.width)), Math.floor((e.clientY - r.top) * (this.canvas.height / r.height))];
  }

  _erase(x0, y0, x1, y1, rad) {
    const c = this.canvas, w = c.width, h = c.height;
    const minX = Math.max(0, Math.floor(Math.min(x0, x1) - rad)), maxX = Math.min(w, Math.ceil(Math.max(x0, x1) + rad) + 1);
    const minY = Math.max(0, Math.floor(Math.min(y0, y1) - rad)), maxY = Math.min(h, Math.ceil(Math.max(y0, y1) + rad) + 1);
    const rw = maxX - minX, rh = maxY - minY;
    if (rw <= 0 || rh <= 0) return;
    const live = this.ctx.getImageData(minX, minY, rw, rh);
    const base = this.base.getContext('2d').getImageData(minX, minY, rw, rh);
    const dx = x1 - x0, dy = y1 - y0, len = (dx * dx + dy * dy) || 1, r2 = rad * rad;
    for (let ly = 0; ly < rh; ly++) {
      for (let lx = 0; lx < rw; lx++) {
        const x = minX + lx, y = minY + ly;
        let t = ((x - x0) * dx + (y - y0) * dy) / len;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = x - (x0 + t * dx), ey = y - (y0 + t * dy);
        if (ex * ex + ey * ey <= r2) {
          const i = (ly * rw + lx) * 4;
          live.data[i] = base.data[i]; live.data[i + 1] = base.data[i + 1]; live.data[i + 2] = base.data[i + 2]; live.data[i + 3] = 255;
        }
      }
    }
    this.ctx.putImageData(live, minX, minY);
  }

  _line(x0, y0, x1, y1) {
    const ctx = this.ctx;
    ctx.strokeStyle = this.color;
    ctx.fillStyle = this.color;
    ctx.lineWidth = this.brush();
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath();
    if (x0 === x1 && y0 === y1) { ctx.arc(x0, y0, this.brush() / 2, 0, Math.PI * 2); ctx.fill(); return; }
    ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
  }

  /* Un segundo dedo (pellizco para hacer zoom) anula el trazo que empezó el primero. */
  cancelStroke() {
    this._tap = null;
    if (this._drawing) {
      this._drawing = false;
      const snap = this.undo.pop();
      if (snap) this.ctx.putImageData(snap, 0, 0);
      this.onUndoState(this.undo.length > 0);
    }
  }

  _fill(p) {
    const c = this.canvas;
    const s = nearestOpen(p[0], p[1], this.wall, c.width, c.height);
    if (!s) return;
    const snap = this.ctx.getImageData(0, 0, c.width, c.height);
    if (floodFill(this.ctx, s[0], s[1], hexToRgb(this.color), this.wall, this.region)) {
      this.undo.push(snap);
      if (this.undo.length > UNDO_MAX) this.undo.shift();
      this.onUndoState(true);
      this.onChange();
    }
  }

  _bind() {
    const c = this.canvas;
    let lx = 0, ly = 0, pid = null;
    const self = this;
    this.gesture = false; // lo activa main.js mientras hay pellizco o arrastre de la vista
    this._drawing = false;
    c.addEventListener('pointerdown', function (e) {
      if (!c.width || !self.base || self.gesture || self.tool === 'move') return;
      if (e.button !== undefined && e.button > 0) return;
      if (self.tool === 'bucket') {
        /* El balde pinta al soltar (si el dedo no se movió): así un pellizco no rellena nada. */
        self._tap = { id: e.pointerId, x: e.clientX, y: e.clientY };
        return;
      }
      if (self._drawing) return;
      e.preventDefault();
      const p = self._xy(e);
      self._pushUndo();
      self._drawing = true; pid = e.pointerId;
      lx = p[0]; ly = p[1];
      if (self.tool === 'eraser') self._erase(lx, ly, lx, ly, self.brush() / 2);
      else self._line(lx, ly, lx, ly);
      try { c.setPointerCapture(e.pointerId); } catch (err) { /* sin captura */ }
    });
    c.addEventListener('pointermove', function (e) {
      if (self._tap && self._tap.id === e.pointerId && Math.hypot(e.clientX - self._tap.x, e.clientY - self._tap.y) > 12) self._tap = null;
      if (!self._drawing || e.pointerId !== pid || self.gesture) return;
      e.preventDefault();
      const p = self._xy(e);
      if (self.tool === 'eraser') self._erase(lx, ly, p[0], p[1], self.brush() / 2);
      else self._line(lx, ly, p[0], p[1]);
      lx = p[0]; ly = p[1];
    });
    const end = function (e) {
      if (self._tap && e && e.type === 'pointerup' && e.pointerId === self._tap.id && !self.gesture) {
        const t = self._tap; self._tap = null;
        self._fill(self._xy({ clientX: t.x, clientY: t.y }));
        return;
      }
      if (e && e.type !== 'pointerup') self._tap = null;
      if (!self._drawing || (e && e.pointerId !== undefined && e.pointerId !== pid)) return;
      self._drawing = false; pid = null;
      self.onChange();
    };
    c.addEventListener('pointerup', end);
    c.addEventListener('pointercancel', end);
    c.addEventListener('lostpointercapture', end);
    window.addEventListener('blur', function () { end(); });
  }
}
