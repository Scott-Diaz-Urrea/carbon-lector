/* Importador de láminas: convierte cualquier imagen (PNG/JPG, foto de un libro,
   lámina con color de referencia o con fondo "cuadriculado" horneado) en línea
   negra pura sobre blanco, que es lo que necesita el balde para pintar por zonas.
   Pasos: componer sobre blanco → umbral (oscuro Y poco saturado = línea, así se
   descartan los rellenos de color) → quitar puntitos sueltos (ruido de JPG) →
   opcionalmente engrosar 1px para sellar líneas cortadas. */

function loadFile(file) {
  return new Promise(function (resolve, reject) {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = function () { resolve(img); };
    img.onerror = function () { URL.revokeObjectURL(url); reject(new Error('imagen')); };
    img.src = url;
  });
}

/* Deja la lámina entre 1000 y 1600 px por el lado más largo (las chicas se agrandan
   para que se puedan pintar los detalles; las enormes se achican para que el relleno
   sea rápido en el celular). */
export async function readSource(file) {
  const img = await loadFile(file);
  const big = Math.max(img.naturalWidth, img.naturalHeight);
  const s = big > 1600 ? 1600 / big : big < 1000 ? 1000 / big : 1;
  const w = Math.round(img.naturalWidth * s), h = Math.round(img.naturalHeight * s);
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h);
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, w, h);
  URL.revokeObjectURL(img.src);
  return { w: w, h: h, data: ctx.getImageData(0, 0, w, h).data };
}

/* level: 0 (deja más líneas) .. 100 (más limpio). thick: engrosar líneas. */
export function cleanLines(src, level, thick) {
  const w = src.w, h = src.h, d = src.data, n = w * h;
  const t = 205 - level * 0.9; // umbral de oscuridad
  let ink = new Uint8Array(n);
  for (let p = 0; p < n; p++) {
    const i = p * 4, r = d[i], g = d[i + 1], b = d[i + 2];
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    const sat = Math.max(r, g, b) - Math.min(r, g, b);
    if ((lum < t && sat < 70) || lum < t * 0.42) ink[p] = 1;
  }
  /* Quitar manchitas sueltas (ruido): componentes de tinta muy pequeños. */
  const minArea = Math.max(5, Math.round(n / 250000));
  const seen = new Uint8Array(n), stack = [], comp = [];
  for (let p = 0; p < n; p++) {
    if (!ink[p] || seen[p]) continue;
    comp.length = 0; stack.length = 0; stack.push(p); seen[p] = 1;
    while (stack.length) {
      const q = stack.pop(); comp.push(q);
      const x = q % w;
      if (x > 0 && ink[q - 1] && !seen[q - 1]) { seen[q - 1] = 1; stack.push(q - 1); }
      if (x < w - 1 && ink[q + 1] && !seen[q + 1]) { seen[q + 1] = 1; stack.push(q + 1); }
      if (q >= w && ink[q - w] && !seen[q - w]) { seen[q - w] = 1; stack.push(q - w); }
      if (q < n - w && ink[q + w] && !seen[q + w]) { seen[q + w] = 1; stack.push(q + w); }
    }
    if (comp.length <= minArea) for (const q of comp) ink[q] = 0;
  }
  if (thick) {
    const out = new Uint8Array(n);
    for (let p = 0; p < n; p++) {
      if (ink[p]) { out[p] = 1; continue; }
      const x = p % w;
      if ((x > 0 && ink[p - 1]) || (x < w - 1 && ink[p + 1]) || (p >= w && ink[p - w]) || (p < n - w && ink[p + w])) out[p] = 1;
    }
    ink = out;
  }
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(w, h);
  for (let p = 0; p < n; p++) {
    const i = p * 4, v = ink[p] ? 20 : 255;
    img.data[i] = v; img.data[i + 1] = v; img.data[i + 2] = v; img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  return c;
}
