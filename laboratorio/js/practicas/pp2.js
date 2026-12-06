/* Práctica evaluada: Segunda Prueba Práctica (PP2) de Hematología Clínica, informe de laboratorio.

   Fuente: "Indicaciones PP2 — UCEN 2026" (Hematología Clínica): informe de laboratorio de 22 puntos con exigencia 65 %
   (el resto de la PP2 son 6 puntos de prueba teórica, que no están aquí). Pauta de resultados con dos rangos:
   recuento leucocitario o eritrocitario 8 / 4 / 0 puntos; recuento de reticulocitos 6 / 3 / 0; hematocrito (lectura)
   2 / 1 / 0; cálculos: una constante hematológica 0,5, reticulocitos/µL 0,5, IPR 1,0 y hemoglobina 1,0; extendido
   (tres criterios macroscópicos de 1 punto: homogéneo y de grosor adecuado, tamaño (± 2/4 del portaobjetos) y centrado,
   borde final neto y rotulado con N.º de muestra y fecha en la cabeza); intervalos de referencia según el sexo.
   Descuentos: sin N.º de muestra → nota mínima; intervalo de referencia errado o ausente −1,0; sin tipo de muestra o
   errado −2,0; cálculos o comentarios fuera del espacio del informe −2,0; puesto sucio o microscopio sin dejar en reposo
   −4,0; resultados o intervalos sin unidad (o con unidad errada) se consideran incorrectos.
   Fórmulas (Manual de Hematología Clínica, ver. 10): VCM = Hto × 10 / millones de eritrocitos (90 ± 10 fL);
   CHbCM = Hb × 100 / Hto (34 ± 2 g/dL; sobre 37 es casi siempre un error analítico); Cont. HbCM = Hb × 10 / millones
   (29 ± 2 pg); eritrocitos en Neubauer X/µL = N × FD × 10 × cuadros totales / contados (FD 200, 25 totales, 5 contados;
   leucocitos FD 20, 16 totales, 64 contados); reticulocitos % = ret × 100 / eritrocitos (≥ 2.000 eritrocitos),
   IRC = % × Hto / 45, IPR = IRC / tiempo de maduración; Hb ≈ Hto / 3 (regla de tres); intervalos Hto hombre 47 ± 7 % y
   mujer 42 ± 5 %, Hb hombre 16 ± 2 y mujer 14 ± 2 g/dL, reticulocitos 0,5–1,5 %.
   NO está en las indicaciones y se supone aquí (avisado en pantalla): el ancho de los rangos. Se usa ±10 % (primer rango)
   y ±20 % (segundo) para recuentos celulares, ±15 % y ±30 % para reticulocitos y ±2 y ±4 puntos para el hematocrito.
   Los casos son simulados y el recuento se entrega ya como cifras por cuadro (la destreza de contar al microscopio se
   practica en las estaciones de Neubauer y reticulocitos). */

const PT = p => Math.round(p * 100 / 22 * 10) / 10;                 // puntos de la pauta → escala de 100
const r = (a, b) => a + Math.random() * (b - a);
const ri = (a, b) => Math.floor(r(a, b + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const fx = (v, d = 1) => (Math.round(v * 10 ** d) / 10 ** d).toString().replace('.', ',');
const opt = (label, ok, msg, sev = 'mayor', pts) => ok ? { label, ok: true } : { label, ok: false, sev, msg, pts };
const NOMBRES = ['Camila Rojas', 'Javiera Muñoz', 'Valentina Soto', 'Fernanda Díaz', 'Catalina Pérez', 'Matías González', 'Benjamín Silva', 'Joaquín Contreras', 'Tomás Morales', 'Diego Araya', 'Rosa Fuentes', 'Pedro Vargas', 'Elena Castro', 'Luis Reyes', 'Ana Espinoza', 'Jorge Tapia'];
const REF = { M: { hto: '47 ± 7 %', hb: '16 ± 2 g/dL' }, F: { hto: '42 ± 5 %', hb: '14 ± 2 g/dL' } };
const CONST = {
  vcm: { n: 'VCM', u: 'fL', ref: '90 ± 10 fL', f: c => c.hto * 10 / c.rbc, form: 'Hto × 10 / millones de eritrocitos' },
  chbcm: { n: 'CHbCM', u: 'g/dL', ref: '34 ± 2 g/dL', f: c => c.hbDada * 100 / c.hto, form: 'Hb × 100 / Hto' },
  hbcm: { n: 'Cont. HbCM', u: 'pg', ref: '29 ± 2 pg', f: c => c.hbDada * 10 / c.rbc, form: 'Hb × 10 / millones de eritrocitos' },
};
export const maduracion = h => h >= 40 ? 1 : h >= 30 ? 1.5 : h >= 20 ? 2.5 : h >= 10 ? 3 : 3.5;

function nuevoCaso() {
  const sexo = Math.random() < 0.5 ? 'M' : 'F';
  const nombre = pick(NOMBRES.filter(n => (sexo === 'M') === /^(Matías|Benjamín|Joaquín|Tomás|Diego|Pedro|Luis|Jorge)/.test(n)));
  const tipo = pick(['normal', 'normal', 'anemia', 'regenerativa']);
  let hto = tipo === 'normal' ? (sexo === 'M' ? ri(42, 51) : ri(37, 45)) : tipo === 'anemia' ? ri(24, 34) : ri(22, 32);
  const vcm = tipo === 'anemia' ? r(70, 82) : r(84, 98);
  const rbc = Math.round(hto * 10 / vcm * 100) / 100;                       // millones/µL
  const hbDada = Math.round(hto / 3 * 10) / 10;
  const pctVerd = tipo === 'regenerativa' ? r(7, 16) : tipo === 'anemia' ? r(0.4, 1.1) : r(0.6, 1.4);
  const campos = [];
  for (let i = 0; i < 20; i++) { const g = ri(100, 125); campos.push({ g, ret: Math.max(0, Math.round(g * pctVerd / 100 + r(-1, 1) * Math.sqrt(Math.max(g * pctVerd / 100, 0.3)))) }); }
  const totG = campos.reduce((a, c) => a + c.g, 0), totR = campos.reduce((a, c) => a + c.ret, 0);
  const conteo = pick(['eri', 'leu']);
  const wbc = ri(4800, 11000);
  let cuadros;
  if (conteo === 'eri') { const N = Math.round(rbc * 1e6 / 10000); cuadros = Array.from({ length: 5 }, () => Math.round(N / 5 * r(0.9, 1.1))); }
  else { const N = Math.round(wbc / 50); cuadros = Array.from({ length: 4 }, () => Math.round(N / 4 * r(0.9, 1.1))); }
  const N = cuadros.reduce((a, b) => a + b, 0);
  const conc = conteo === 'eri' ? N * 200 * 10 * 25 / 5 : N * 20 * 10 * 16 / 64;
  const c = { sexo, nombre, tipo, hto, rbc: conteo === 'eri' ? Math.round(conc / 1e6 * 100) / 100 : rbc, hbDada, conteo, cuadros, N, conc, campos, totG, totR, pct: totR * 100 / totG,
    cte: pick(['vcm', 'chbcm', 'hbcm']), nMuestra: 'M-' + ri(100, 999), edad: ri(19, 78),
    fro: { homog: Math.random() < 0.6, tam: Math.random() < 0.6, borde: Math.random() < 0.6 } };
  // si se cuenta eritrocitos, el recuento medido manda para las constantes; si no, el docente entrega los millones
  return c;
}

const rango = (rel1, rel2, lbl, ptsMax) => (v, exp) => { const d = Math.abs(v - exp) / Math.abs(exp); if (d <= rel1) return null; return d <= rel2 ? { pts: PT(ptsMax / 2), msg: `${lbl} dentro del segundo rango (±${Math.round(rel2 * 100)} %): puntaje parcial.` } : { pts: PT(ptsMax), msg: `${lbl} fuera del segundo rango.` }; };
const absRango = (a1, a2, lbl, ptsMax) => (v, exp) => { const d = Math.abs(v - exp); if (d <= a1) return null; return d <= a2 ? { pts: PT(ptsMax / 2), msg: `${lbl} dentro del segundo rango (±${a2} puntos): puntaje parcial.` } : { pts: PT(ptsMax), msg: `${lbl} fuera del segundo rango.` }; };
const calcP = (pts, lbl) => (v, exp) => Math.abs(v - exp) <= Math.max(Math.abs(exp) * 0.015, 0.05) ? null : { pts: PT(pts), msg: `${lbl}: cálculo incorrecto.` };

function capilarSVG(h) {
  const w = 300, x0 = 20, L = w - 40, ye = 40;
  return `<svg viewBox="0 0 ${w} 96" class="carta" role="img" aria-label="Capilar para leer el hematocrito"><rect x="${x0}" y="${ye - 12}" width="${L}" height="24" rx="12" fill="#EEF7FF" stroke="#7B8794"/>
    <rect x="${x0}" y="${ye - 12}" width="${L * h / 100}" height="24" rx="12" fill="#B8323C"/><rect x="${x0 + L * h / 100}" y="${ye - 12}" width="6" height="24" fill="#EFE8D0"/>
    ${[0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100].map(v => `<line x1="${x0 + L * v / 100}" x2="${x0 + L * v / 100}" y1="${ye + 16}" y2="${ye + (v % 50 ? 22 : 28)}" stroke="#223"/><text x="${x0 + L * v / 100}" y="${ye + 40}" font-size="10" text-anchor="middle">${v}</text>`).join('')}</svg>
    <p class="esq">Imagen esquemática (no es una fotografía real). Escala del lector: porcentaje de la columna total.</p>`;
}

const tabla = c => `<div class="tbl-wrap"><table class="tbl cod"><thead><tr><th>Campo</th><th>GR</th><th>Ret</th><th>Campo</th><th>GR</th><th>Ret</th></tr></thead><tbody>${Array.from({ length: 10 }, (_, i) => `<tr><td>${i + 1}</td><td>${c.campos[i].g}</td><td>${c.campos[i].ret}</td><td>${i + 11}</td><td>${c.campos[i + 10].g}</td><td>${c.campos[i + 10].ret}</td></tr>`).join('')}</tbody></table></div>`;

export default {
  id: 'pp2', titulo: 'PP2 de Hematología: informe de laboratorio', area: 'Hematología · Evaluación', minutos: '20–30 min', color: '#C0392B',
  resumen: 'Réplica de la pauta del informe de la Segunda Prueba Práctica: recuento, hematocrito, reticulocitos, constante, IPR, hemoglobina, intervalos por sexo, extendido y puesto de trabajo, con puntaje por rangos.',
  fuente: 'Indicaciones y pauta de la PP2 de Hematología Clínica (UCEN 2026) y Manual de Hematología Clínica.',
  ordenTxt: 'informe de laboratorio de la PP2', pasoResultado: 'puesto', exigencia: 65, pesos: { critico: 100, mayor: 18, menor: 5 },
  notaPauta: 'Simulación del informe de laboratorio (22 puntos). Los anchos de los rangos (±10 % y ±20 % en recuentos, ±15 % y ±30 % en reticulocitos, ±2 y ±4 puntos en el hematocrito) son supuestos de la app: la pauta oficial no los publica. Los 6 puntos de la prueba teórica no están incluidos.',
  REF, CONST, PT, maduracion,

  resultadoHTML(ctx) {
    const c = ctx.caso, k = CONST[c.cte];
    return `<div class="tbl-wrap"><table class="tbl"><tbody>
      <tr><td>Hematocrito real</td><td>${c.hto} %</td></tr>
      <tr><td>Recuento de ${c.conteo === 'eri' ? 'eritrocitos' : 'leucocitos'}</td><td>${Math.round(c.conc).toLocaleString('es-CL')} /µL</td></tr>
      <tr><td>Reticulocitos</td><td>${fx(c.pct, 1)} % (${Math.round(c.pct * c.rbc * 1e6 / 100).toLocaleString('es-CL')} /µL)</td></tr>
      <tr><td>${k.n}</td><td>${fx(k.f(c), 1)} ${k.u}</td></tr>
      <tr><td>IPR</td><td>${fx(c.pct * c.hto / 45 / maduracion(c.hto), 2)}</td></tr>
      <tr><td>Hemoglobina (Hto / 3)</td><td>${fx(c.hto / 3, 1)} g/dL</td></tr></tbody></table></div>`;
  },

  teoria: [
    ['Cómo se corrige', 'Cada resultado tiene dos rangos: dentro del primero se obtiene el puntaje completo, dentro del segundo la mitad y fuera, cero. Los resultados e intervalos <b>sin unidad o con unidad errada se consideran incorrectos</b>.'],
    ['Constantes hematológicas', '<b>VCM</b> = Hto × 10 / millones de eritrocitos (90 ± 10 fL). <b>CHbCM</b> = Hb × 100 / Hto (34 ± 2 g/dL; sobre 37 es casi siempre un error analítico). <b>Cont. HbCM</b> = Hb × 10 / millones (29 ± 2 pg).'],
    ['Reticulocitos', '% = reticulocitos × 100 / eritrocitos (mínimo 2.000). Absolutos: % × eritrocitos/µL / 100. <b>IRC = % × Hto / 45</b>; <b>IPR = IRC / maduración</b> (Hto ≥ 40: 1,0; 30–39,9: 1,5; 20–29,9: 2,5; 10–19,9: 3,0; &lt; 10: 3,5).'],
    ['Referencia externa de comparación', 'No hay rangos oficiales publicados para la PP2. Como orientación, los límites de aceptación de la CLIA (pruebas de aptitud, vigentes desde 2024, para analizadores) son: eritrocitos ± 4 %, hematocrito ± 4 %, hemoglobina ± 4 % y leucocitos ± 10 % (CMS-3355-F; tabla en westgard.com/2024-clia-requirements.htm). Un recuento manual en cámara es menos preciso, por eso la app usa rangos más anchos (± 10 % y ± 20 %).'],
    ['Descuentos', 'Sin N.º de muestra: nota mínima. Intervalo de referencia errado o ausente: −1. Sin tipo de muestra o errado: −2. Cálculos o comentarios fuera del espacio del informe: −2. Puesto sucio o microscopio fuera de reposo: −4. Hematocrito por micrométodo y hemoglobina por la regla Hb ≈ Hto / 3.'],
  ],

  objetos: [
    { id: 'informe', label: 'Informe', art: 'informe' },
    { id: 'capilar', label: 'Capilar y lector', art: 'lector' },
    { id: 'camara', label: 'Cámara de Neubauer', art: 'camara' },
    { id: 'microscopio', label: 'Retículos (reticulocitos)', art: 'microscopio' },
    { id: 'calc', label: 'Calculadora', art: 'calculadora' },
    { id: 'portas', label: 'Tu extendido', art: 'portaobjetos' },
    { id: 'puesto', label: 'Puesto de trabajo', art: 'desecho' },
  ],

  nuevoCaso,

  pasos: [
    {
      id: 'muestra', obj: 'informe', titulo: 'Identificar la muestra en el informe',
      instruccion: 'Antes de anotar resultados, identifica la muestra en el informe.', pista: 'Se necesita el número de muestra y el tipo de muestra.',
      widget: {
        type: 'choice', intro: ctx => `<div class="orden"><div><b>Muestra sorteada</b><br>N.º <b>${ctx.caso.nMuestra}</b><br>Sangre venosa con EDTA<br>${ctx.caso.sexo === 'M' ? 'Hombre' : 'Mujer'}, ${ctx.caso.edad} años</div></div>`,
        options: ctx => [
          { label: `N.º ${ctx.caso.nMuestra} · sangre venosa con EDTA · ${ctx.caso.sexo === 'M' ? 'hombre' : 'mujer'}`, ok: true },
          opt(`Sangre venosa con EDTA, sin escribir el número de muestra`, false, 'Sin identificación del número de muestra la calificación es la nota mínima.', 'critico', 100),
          opt(`N.º ${ctx.caso.nMuestra} · sin indicar el tipo de muestra`, false, 'Sin identificar el tipo de muestra, o con uno errado, se descuentan 2,0 puntos.', 'mayor', PT(2)),
          opt(`N.º ${ctx.caso.nMuestra} · plasma citratado`, false, 'El tipo de muestra está errado (es sangre venosa con EDTA): descuento de 2,0 puntos.', 'mayor', PT(2)),
        ],
      },
    },
    {
      id: 'hto', obj: 'capilar', titulo: 'Hematocrito (lectura)',
      instruccion: 'Lee el hematocrito del capilar centrifugado, sin incluir la capa flogística.', pista: '2 puntos en el primer rango y 1 en el segundo.',
      widget: {
        type: 'calc', guardar: 'rHto', etiqueta: 'Hematocrito (%)', ejemplo: 'p. ej. 42', tol: 0, tolAbs: 0.5,
        info: (ctx, g) => capilarSVG(ctx.caso.hto) + (g ? '<small>Lee la altura de los eritrocitos (rojo) en la escala.</small>' : ''),
        esperado: ctx => ctx.caso.hto,
        explica: ctx => `El valor correcto es ${ctx.caso.hto} %.`,
        puntos: absRango(2, 4, 'Hematocrito', 2),
      },
    },
    {
      id: 'conteo', obj: 'camara', titulo: 'Recuento celular (Neubauer)',
      instruccion: 'Calcula la concentración del recuento que te correspondió con los conteos por cuadro.', pista: 'X/µL = N × FD × 10 × cuadros totales / contados.',
      widget: {
        type: 'calc', guardar: 'rConteo', etiqueta: 'Concentración (células/µL)', ejemplo: 'p. ej. 4500000', tol: 0, tolAbs: 0,
        info: (ctx, g) => { const c = ctx.caso, eri = c.conteo === 'eri'; return `<div class="orden"><div><b>${eri ? 'Eritrocitos' : 'Leucocitos'}</b><br>Dilución 1/${eri ? 200 : 20}<br>${eri ? '25 cuadros totales, 5 contados' : '16 cuadros totales, 64 contados (4 esquinas)'}<br>Profundidad: 0,1 mm</div><div><b>Conteo por ${eri ? 'cuadro' : 'esquina'}</b><br>${c.cuadros.map((n, i) => `${i + 1}: <b>${n}</b>`).join(' · ')}<br>N total = <b>${c.N}</b>${g ? '<br><small>X/µL = N × FD × 10 × totales / contados</small>' : ''}</div></div>`; },
        esperado: ctx => ctx.caso.conc,
        explica: ctx => `N = ${ctx.caso.N}: ${ctx.caso.N} × ${ctx.caso.conteo === 'eri' ? '200 × 10 × 25 / 5' : '20 × 10 × 16 / 64'} = ${Math.round(ctx.caso.conc).toLocaleString('es-CL')} /µL.`,
        puntos: rango(0.10, 0.20, 'Recuento', 8),
      },
    },
    {
      id: 'ret', obj: 'microscopio', titulo: 'Recuento de reticulocitos (%)',
      instruccion: 'Suma los 20 campos contados y calcula el porcentaje de reticulocitos.', pista: '% = reticulocitos × 100 / eritrocitos.',
      widget: {
        type: 'calc', guardar: 'rRet', etiqueta: 'Reticulocitos (%)', ejemplo: 'p. ej. 1,2', tol: 0, tolAbs: 0,
        info: (ctx, g) => `<p class="small">Campos con inmersión (GR = eritrocitos, Ret = reticulocitos).</p>${tabla(ctx.caso)}${g ? '<small>% = Σ Ret × 100 / Σ GR</small>' : ''}`,
        esperado: ctx => ctx.caso.pct,
        explica: ctx => `Σ GR = ${ctx.caso.totG}; Σ Ret = ${ctx.caso.totR}; ${ctx.caso.totR} × 100 / ${ctx.caso.totG} = ${fx(ctx.caso.pct, 2)} %.`,
        puntos: rango(0.15, 0.30, 'Reticulocitos', 6),
      },
    },
    {
      id: 'cte', obj: 'calc', titulo: 'Constante hematológica',
      instruccion: 'Calcula la constante que te corresponde (los datos que faltan los entrega el docente).', pista: 'Usa la fórmula del manual y escribe el resultado con su unidad en el informe.',
      widget: {
        type: 'calc', guardar: 'rCte', etiqueta: ctx => CONST[ctx.caso.cte].n + ' (' + CONST[ctx.caso.cte].u + ')', ejemplo: 'p. ej. 88', tol: 0,
        info: (ctx, g) => { const c = ctx.caso, k = CONST[c.cte]; return `<div class="orden"><div><b>Calcula el ${k.n}</b> (${k.u})<br>Hematocrito: <b>${c.hto} %</b><br>Hemoglobina: <b>${fx(c.hbDada, 1)} g/dL</b><br>Eritrocitos: <b>${fx(c.rbc, 2)} millones/µL</b>${g ? '<br><small>' + k.n + ' = ' + k.form + '</small>' : ''}</div></div>`; },
        esperado: ctx => CONST[ctx.caso.cte].f(ctx.caso),
        explica: ctx => `${CONST[ctx.caso.cte].n} = ${CONST[ctx.caso.cte].form} = ${fx(CONST[ctx.caso.cte].f(ctx.caso), 1)} ${CONST[ctx.caso.cte].u}.`,
        puntos: calcP(0.5, 'Constante'),
      },
    },
    {
      id: 'retabs', obj: 'calc', titulo: 'Reticulocitos por µL',
      instruccion: 'Expresa el recuento de reticulocitos en valor absoluto (por µL).', pista: '% × eritrocitos/µL / 100.',
      widget: {
        type: 'calc', guardar: 'rAbs', etiqueta: 'Reticulocitos (/µL)', ejemplo: 'p. ej. 50000', tol: 0,
        info: (ctx, g) => `<div class="orden"><div>Reticulocitos: <b>${fx(ctx.caso.pct, 1)} %</b><br>Eritrocitos: <b>${fx(ctx.caso.rbc, 2)} millones/µL</b>${g ? '<br><small>Ret/µL = % × GR/µL / 100</small>' : ''}</div></div>`,
        esperado: ctx => ctx.caso.pct * ctx.caso.rbc * 1e6 / 100,
        explica: ctx => `${fx(ctx.caso.pct, 2)} % × ${fx(ctx.caso.rbc * 1e6, 0)} / 100 = ${Math.round(ctx.caso.pct * ctx.caso.rbc * 1e6 / 100).toLocaleString('es-CL')} /µL.`,
        puntos: calcP(0.5, 'Reticulocitos absolutos'),
      },
    },
    {
      id: 'ipr', obj: 'calc', titulo: 'Índice de producción reticulocitaria',
      instruccion: 'Calcula el IPR (corrige por el hematocrito y por el tiempo de maduración).', pista: 'IRC = % × Hto / 45; IPR = IRC / maduración.',
      widget: {
        type: 'calc', guardar: 'rIpr', etiqueta: 'IPR', ejemplo: 'p. ej. 2,1', tol: 0,
        info: (ctx, g) => `<div class="orden"><div>Reticulocitos: <b>${fx(ctx.caso.pct, 1)} %</b><br>Hematocrito: <b>${ctx.caso.hto} %</b>${g ? '<br><small>≥ 40: 1,0 · 30–39,9: 1,5 · 20–29,9: 2,5 · 10–19,9: 3,0 · &lt; 10: 3,5 días</small>' : ''}</div></div>`,
        esperado: ctx => ctx.caso.pct * ctx.caso.hto / 45 / maduracion(ctx.caso.hto),
        explica: ctx => `IRC = ${fx(ctx.caso.pct, 2)} × ${ctx.caso.hto} / 45 = ${fx(ctx.caso.pct * ctx.caso.hto / 45, 2)}; maduración ${fx(maduracion(ctx.caso.hto))} d; IPR = ${fx(ctx.caso.pct * ctx.caso.hto / 45 / maduracion(ctx.caso.hto), 2)}.`,
        puntos: calcP(1, 'IPR'),
      },
    },
    {
      id: 'hbcalc', obj: 'calc', titulo: 'Hemoglobina (cálculo)',
      instruccion: 'Calcula la hemoglobina a partir del hematocrito con la regla de tres.', pista: 'Hto ≈ Hb × 3.',
      widget: {
        type: 'calc', guardar: 'rHb', etiqueta: 'Hemoglobina (g/dL)', ejemplo: 'p. ej. 14', tol: 0,
        info: (ctx, g) => `<div class="orden"><div>Hematocrito: <b>${ctx.caso.hto} %</b>${g ? '<br><small>Hb ≈ Hto / 3</small>' : ''}</div></div>`,
        esperado: ctx => ctx.caso.hto / 3,
        explica: ctx => `${ctx.caso.hto} / 3 = ${fx(ctx.caso.hto / 3, 1)} g/dL.`,
        puntos: calcP(1, 'Hemoglobina'),
      },
    },
    {
      id: 'ref', obj: 'informe', titulo: 'Intervalos de referencia según el sexo',
      instruccion: 'Anota los intervalos de referencia del hematocrito y la hemoglobina para el sexo de tu paciente.', pista: 'Hombre y mujer tienen intervalos distintos.',
      widget: {
        type: 'choice', intro: ctx => `<p>Paciente: <b>${ctx.caso.sexo === 'M' ? 'hombre' : 'mujer'}</b>.</p>`,
        options: ctx => { const o = ctx.caso.sexo === 'M' ? 'F' : 'M';
          return [{ label: `Hto ${REF[ctx.caso.sexo].hto} · Hb ${REF[ctx.caso.sexo].hb}`, ok: true },
            opt(`Hto ${REF[o].hto} · Hb ${REF[o].hb}`, false, 'Intervalo del otro sexo: errado, descuento de 1,0 punto.', 'mayor', PT(1)),
            opt(`Hto ${REF[ctx.caso.sexo].hto.replace(' %', '')} · Hb ${REF[ctx.caso.sexo].hb.replace(' g/dL', '')} (sin unidad)`, false, 'Un intervalo sin unidad se considera incorrecto: descuento de 1,0 punto.', 'mayor', PT(1)),
            opt('Sin anotar intervalos de referencia', false, 'Intervalo ausente: descuento de 1,0 punto.', 'mayor', PT(1))]; },
      },
    },
    {
      id: 'frotis', obj: 'portas', titulo: 'Evaluar tu extendido',
      instruccion: 'Evalúa los tres criterios macroscópicos de tu extendido.', pista: 'Homogéneo y grosor; tamaño y centrado; borde neto y rotulado.',
      widget: {
        type: 'quiz',
        preguntas: [
          ['homog', 'La extensión es homogénea en toda su extensión y tiene un grosor adecuado'],
          ['tam', 'La extensión tiene un tamaño adecuado (± 2/4 del portaobjetos) y está al centro'],
          ['borde', 'La extensión tiene borde final neto y está identificada (N.º de muestra y fecha) en la cabeza'],
        ].map(([k, txt]) => ctx => ({
          intro: `<p>Tu extendido (esquema): <b>${ctx.caso.fro[k] ? 'cumple el criterio' : 'no cumple el criterio'}</b>.</p>`,
          pregunta: txt + '. ¿Logrado?',
          options: [opt('Logrado', ctx.caso.fro[k], 'Este criterio no se logró: el puntaje es 0.', 'menor', PT(1)), opt('No logrado', !ctx.caso.fro[k], 'Este criterio sí se logró: lo marcaste como no logrado.', 'menor', PT(1))],
        })),
      },
    },
    {
      id: 'puesto', obj: 'puesto', titulo: 'Dejar el puesto de trabajo',
      instruccion: 'Cierra tu evaluación: deja el puesto como lo pide la pauta.', pista: 'Microscopio en reposo, preparados y material eliminados.',
      widget: {
        type: 'choice', options: [
          { label: 'Microscopio en posición de reposo, preparados y material contaminado eliminados, puesto limpio y ordenado', ok: true },
          opt('Dejar el microscopio con el preparado en la platina y el objetivo de inmersión', false, 'Un microscopio que no está en posición de reposo descuenta 4,0 puntos.', 'critico', PT(4)),
          opt('Dejar los capilares y portaobjetos con sangre sobre el mesón', false, 'Puesto sucio o con instrumental contaminado: descuento de 4,0 puntos.', 'critico', PT(4)),
        ],
      },
    },
  ],
};
