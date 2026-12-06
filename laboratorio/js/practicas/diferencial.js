/* Práctica: Recuento diferencial leucocitario (fórmula de Schilling) en un frotis dibujado.

   Fuentes (clases de Hematología, UCEN 2026):
   - "Frotis sanguíneo y leucocitos normales" (T.M. Mg. Giovanna Gómez): descripción de cada célula,
     valores de referencia relativos y absolutos de adultos, y el ajuste de la fórmula en leucopenia:
     leucocitos > 3000/µL contar 100 células; 1500-3000, 50 células; 500-1500, 30 células;
     < 500, solo informe cualitativo (no transformar a porcentaje).
   - Manual de Morfología Hematológica 2026 (ISP 2023): contar y observar en la zona ideal o
     monocapa (final del cuerpo y comienzo de la zona fina); la zona gruesa tiene más linfocitos y
     la cola un exceso de granulocitos y monocitos; objetivo de inmersión 100×; eritroblastos:
     se anotan por 100 leucocitos y, si hay 1 o más, se corrige el recuento leucocitario con
     recuento corregido = recuento × 100 / (100 + n.º de eritroblastos).
   - Manual de Hematología Clínica (fórmula leucocitaria según Schilling): valores absolutos.

   Discrepancia del propio material, resuelta: la clase da segmentados 2000-6500/µL y el manual
   2200-6500/µL. Todos los demás rangos absolutos son exactamente el % de referencia aplicado a
   4000-10000 leucocitos/µL (p. ej. linfocitos 30 % x 4000 = 1200 y 40 % x 10000 = 4000); con
   segmentados 55 % x 4000 = 2200, así que el valor del manual (2200) es el coherente y es el que
   usa la práctica (el 2000 de la clase se trata como errata).
   Los dibujos de las células son esquemáticos (no fotos) y simplifican la morfología. */

const NOMBRES = ['Camila Rojas', 'Javiera Muñoz', 'Valentina Soto', 'Fernanda Díaz', 'Catalina Pérez',
  'Matías González', 'Benjamín Silva', 'Joaquín Contreras', 'Tomás Morales', 'Diego Araya',
  'Rosa Fuentes', 'Pedro Vargas', 'Elena Castro', 'Luis Reyes', 'Ana Espinoza', 'Jorge Tapia'];
const ri = (a, b) => Math.floor(a + Math.random() * (b - a + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const fmt = n => Math.round(n).toLocaleString('es-CL');

const TIPOS = {
  seg: { nombre: 'Segmentado', ab: 'Seg', rel: [55, 65], abs: [2200, 6500] },
  band: { nombre: 'Baciliforme', ab: 'Bac', rel: [3, 5], abs: [120, 500] },
  eos: { nombre: 'Eosinófilo', ab: 'Eos', rel: [2, 4], abs: [80, 400] },
  bas: { nombre: 'Basófilo', ab: 'Bas', rel: [0, 1], abs: [0, 100] },
  lin: { nombre: 'Linfocito', ab: 'Lin', rel: [30, 40], abs: [1200, 4000] },
  mon: { nombre: 'Monocito', ab: 'Mon', rel: [4, 8], abs: [160, 800] },
  eri: { nombre: 'Eritroblasto', ab: 'Eri', rel: null, abs: null },
};
const LEUC = ['seg', 'band', 'eos', 'bas', 'lin', 'mon'];

/* Perfiles de fórmula (porcentajes que suman 100). */
const PERFILES = {
  normal: { seg: [56, 64], band: [3, 5], eos: [2, 4], bas: [0, 1], lin: [30, 38], mon: [4, 7], titulo: 'Fórmula dentro de los valores de referencia', etiqueta: 'normal' },
  neutrofilia: { seg: [72, 80], band: [3, 5], eos: [1, 3], bas: [0, 1], lin: [10, 18], mon: [4, 7], titulo: 'Neutrofilia con linfocitos relativamente disminuidos', etiqueta: 'neutrofilia' },
  linfocitosis: { seg: [30, 38], band: [2, 4], eos: [2, 3], bas: [0, 1], lin: [48, 58], mon: [4, 7], titulo: 'Linfocitosis relativa', etiqueta: 'linfocitosis' },
  eosinofilia: { seg: [48, 56], band: [3, 5], eos: [9, 14], bas: [0, 1], lin: [24, 30], mon: [4, 7], titulo: 'Eosinofilia', etiqueta: 'eosinofilia' },
  monocitosis: { seg: [46, 54], band: [3, 5], eos: [1, 3], bas: [0, 1], lin: [26, 32], mon: [12, 16], titulo: 'Monocitosis relativa', etiqueta: 'monocitosis' },
  desvio: { seg: [44, 52], band: [11, 17], eos: [1, 3], bas: [0, 1], lin: [24, 30], mon: [4, 7], titulo: 'Aumento de baciliformes (desviación a la izquierda)', etiqueta: 'desvio' },
};

function composicion(perfil, N) {
  const p = PERFILES[perfil];
  for (let intento = 0; intento < 500; intento++) {
    const pct = {}; let suma = 0;
    ['band', 'eos', 'bas', 'lin', 'mon'].forEach(t => { pct[t] = ri(p[t][0], p[t][1]); suma += pct[t]; });
    pct.seg = 100 - suma;
    if (pct.seg < p.seg[0] - 1 || pct.seg > p.seg[1] + 1) continue;
    const cnt = {}; let tot = 0;
    LEUC.forEach(t => { cnt[t] = Math.round(pct[t] * N / 100); tot += cnt[t]; });
    cnt.seg += N - tot;
    return cnt;
  }
  const cnt = {}; let tot = 0; LEUC.forEach(t => { cnt[t] = Math.round((p[t][0] + p[t][1]) / 2 * N / 100); tot += cnt[t]; }); cnt.seg += N - tot; return cnt;
}

/* ---- Dibujo esquemático de una célula ---- */
const R = { seg: 4.3, band: 4.3, eos: 4.6, bas: 4.2, lin: 3.4, mon: 5.3, eri: 3.0 };
function dibujo(k) {
  const { x, y, r, tipo } = k, rot = k.rot || 0;
  let s = `<g transform="rotate(${rot} ${x} ${y})">`;
  const lobes = (n, col) => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 1.3 - 0.6; return `<circle cx="${x + Math.cos(a) * r * .42}" cy="${y + Math.sin(a) * r * .36}" r="${r * .27}" fill="${col}"/>`; }).join('');
  if (tipo === 'seg') s += `<circle cx="${x}" cy="${y}" r="${r}" fill="#EBD9E6"/>${lobes(k.lob || 3, '#5A3A92')}<path d="M${x - r * .4} ${y - r * .1} L${x + r * .35} ${y + r * .15}" stroke="#5A3A92" stroke-width="${r * .12}"/>`;
  else if (tipo === 'band') s += `<circle cx="${x}" cy="${y}" r="${r}" fill="#EBD9E6"/><path d="M${x - r * .55} ${y - r * .25} A${r * .55} ${r * .6} 0 0 0 ${x + r * .55} ${y - r * .25}" fill="none" stroke="#5A3A92" stroke-width="${r * .36}" stroke-linecap="round"/>`;
  else if (tipo === 'eos') s += `<circle cx="${x}" cy="${y}" r="${r}" fill="#F0DDD0"/>${lobes(2, '#5A3A92')}${Array.from({ length: 16 }, (_, i) => { const a = i * 2.4, d = r * (.35 + (i % 4) * .15); return `<circle cx="${x + Math.cos(a) * d}" cy="${y + Math.sin(a) * d}" r="${r * .11}" fill="#F08A2E"/>`; }).join('')}`;
  else if (tipo === 'bas') s += `<circle cx="${x}" cy="${y}" r="${r}" fill="#E4DCEB"/><circle cx="${x}" cy="${y}" r="${r * .55}" fill="#7C6BB0" opacity=".7"/>${Array.from({ length: 16 }, (_, i) => { const a = i * 2.1, d = r * (.1 + (i % 5) * .17); return `<circle cx="${x + Math.cos(a) * d}" cy="${y + Math.sin(a) * d}" r="${r * .14}" fill="#26308F"/>`; }).join('')}`;
  else if (tipo === 'lin') s += `<circle cx="${x}" cy="${y}" r="${r}" fill="#A9C3E8"/><circle cx="${x}" cy="${y}" r="${r * .78}" fill="#4F3A8C"/>`;
  else if (tipo === 'mon') s += `<circle cx="${x}" cy="${y}" r="${r}" fill="#B8C3D6"/><ellipse cx="${x - r * .08}" cy="${y}" rx="${r * .62}" ry="${r * .52}" fill="#6B55A6"/><circle cx="${x + r * .22}" cy="${y - r * .12}" r="${r * .26}" fill="#B8C3D6"/>`;
  else s += `<circle cx="${x}" cy="${y}" r="${r}" fill="#F2B7A0"/><circle cx="${x}" cy="${y}" r="${r * .68}" fill="#3B2A6E"/>`;
  return s + '</g>';
}

function campo(cells, tipos) {
  const posiciones = [], fondo = [];
  const libre = (x, y, r) => posiciones.every(p => Math.hypot(p.x - x, p.y - y) >= p.r + r + 1.2);
  const cs = tipos.map(t => {
    let r = R[t]; if (t === 'lin' && Math.random() < 0.35) r = 4.1;
    for (let i = 0; i < 400; i++) {
      const x = r + 2 + Math.random() * (96 - 2 * r), y = r + 6 + Math.random() * (94 - 2 * r - 6);
      if (libre(x, y, r)) { const k = { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10, r, tipo: t, rot: ri(0, 359), lob: t === 'seg' ? pick([2, 3, 3, 4, 5]) : 0 }; posiciones.push(k); return k; }
    }
    return null;
  }).filter(Boolean);
  for (let i = 0; i < 200; i++) { const r = 2.4; const x = Math.random() * 100, y = Math.random() * 100; if (posiciones.every(p => Math.hypot(p.x - x, p.y - y) >= p.r + r - 0.4) && fondo.every(f => Math.hypot(f.x - x, f.y - y) >= 4.2)) fondo.push({ x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10, r }); }
  return { cells: cs, fondo };
}

function leucocitos() {
  const t = Math.random();
  if (t < 0.58) return { wbc: ri(4000, 9800), objetivo: 100 };
  if (t < 0.74) return { wbc: ri(11000, 19000), objetivo: 100 };
  if (t < 0.88) return { wbc: ri(1600, 2900), objetivo: 50 };
  return { wbc: ri(600, 1400), objetivo: 30 };
}

function nuevoCaso(modo) {
  const hombre = Math.random() < 0.5;
  const nombre = pick(NOMBRES.filter(n => hombre === /^(Matías|Benjamín|Joaquín|Tomás|Diego|Pedro|Luis|Jorge)/.test(n)));
  const { wbc, objetivo } = leucocitos();
  const perfil = pick(['normal', 'normal', 'neutrofilia', 'linfocitosis', 'eosinofilia', 'monocitosis', 'desvio']);
  let cnt, intentos = 0;
  do { cnt = composicion(perfil, objetivo); } while (intentos++ < 200 && hallazgo({ conteo: cnt, caso: { objetivo } }) !== perfil);
  const eri = Math.random() < 0.35 ? ri(2, Math.max(3, Math.round(objetivo * 0.25))) : 0;
  const tipos = [];
  LEUC.forEach(t => { for (let i = 0; i < cnt[t]; i++) tipos.push(t); });
  for (let i = 0; i < eri; i++) tipos.push('eri');
  // Mezclar y repartir en campos de ~20 células.
  for (let i = tipos.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [tipos[i], tipos[j]] = [tipos[j], tipos[i]]; }
  const nCampos = Math.ceil(tipos.length / 22), campos = [];
  for (let c = 0; c < nCampos; c++) campos.push(campo(null, tipos.slice(Math.floor(c * tipos.length / nCampos), Math.floor((c + 1) * tipos.length / nCampos))));
  const id = 'D-' + ri(10000, 99999), mismatch = modo !== 'guiado' && Math.random() < 0.12;
  return { nombre, hombre, edad: ri(19, 80), wbc, objetivo, perfil, cnt, eri, campos, id, idLamina: mismatch ? 'D-' + ri(10000, 99999) : id, mismatch, absTipo: pick(['lin', 'mon', 'eos', 'seg']) };
}

function pctDe(ctx, t) { return ctx.conteo[t] * 100 / ctx.caso.objetivo; }
function wbcCorregido(ctx) { const e = ctx.conteo.eri; return e >= 1 ? ctx.caso.wbc * 100 / (100 + e) : ctx.caso.wbc; }
function hallazgo(ctx) {
  let mejor = 'normal', exceso = 0;
  LEUC.forEach(t => { const [, hi] = TIPOS[t].rel; const ex = pctDe(ctx, t) - hi; if (t !== 'bas' && ex > 2.5 && ex > exceso) { exceso = ex; mejor = { seg: 'neutrofilia', band: 'desvio', eos: 'eosinofilia', lin: 'linfocitosis', mon: 'monocitosis' }[t]; } });
  return mejor;
}

export default {
  id: 'diferencial',
  titulo: 'Recuento diferencial leucocitario',
  area: 'Hematología',
  minutos: '10–15 min',
  color: '#8A4FB5',
  resumen: 'Cuenta la cantidad correcta de leucocitos en la zona ideal del frotis, clasifícalos, corrige por eritroblastos, calcula valores absolutos e interpreta la fórmula.',
  fuente: 'Clase "Frotis sanguíneo y leucocitos normales" (UCEN 2026) y manuales de Morfología y de Hematología Clínica. Células dibujadas de forma esquemática.',
  ordenTxt: 'orden de hemograma con fórmula leucocitaria',
  pasoResultado: 'contar',
  TIPOS, dibujo,

  resultadoHTML(ctx) {
    const c = ctx.caso;
    if (!ctx.conteo) return '<p class="small pad">Cerraste la práctica antes de contar.</p>';
    const filas = [...LEUC, 'eri'].map(t => `<tr><td>${TIPOS[t].nombre}</td><td>${c.cnt[t] || (t === 'eri' ? c.eri : 0)}</td><td class="${ctx.conteo[t] === (t === 'eri' ? c.eri : c.cnt[t]) ? 'ok' : 'bad'}">${ctx.conteo[t]}</td></tr>`).join('');
    return `<p class="small pad">Leucocitos del hemograma: <b>${fmt(c.wbc)}/µL</b> · cuadro: <b>${PERFILES[c.perfil].titulo.toLowerCase()}</b>. Debías contar ${c.objetivo} leucocitos.</p>
      <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Célula</th><th>Real</th><th>Tu conteo</th></tr></thead><tbody>${filas}</tbody></table></div>
      <p class="small pad">Valores de referencia relativos (adultos): segmentados 55-65 %, baciliformes 3-5 %, eosinófilos 2-4 %, basófilos 0-1 %, linfocitos 30-40 %, monocitos 4-8 %.</p>`;
  },

  teoria: [
    ['Fórmula leucocitaria', 'Es el recuento porcentual de las subpoblaciones de leucocitos en el frotis (fórmula de Schilling). Se informa en % (valor relativo) y se convierte a valor absoluto multiplicando el % por el recuento total de leucocitos por µL.'],
    ['Dónde y cómo contar', 'Se cuenta en la <b>zona ideal o monocapa</b> (final del cuerpo y comienzo de la zona fina), donde los eritrocitos están uno al lado del otro sin sobreponerse demasiado. En la <b>zona gruesa</b> hay más linfocitos y en la <b>cola</b> un exceso de granulocitos y monocitos: contar ahí sesga la fórmula. Para valorar la morfología leucocitaria (granulaciones, lóbulos), el manual indica observar en esa zona con el objetivo de inmersión (100×).'],
    ['Cuántas células contar', 'Depende del recuento de leucocitos del hemograma: <b>&gt; 3000/µL: 100 células</b>; <b>1500-3000: 50</b>; <b>500-1500: 30</b>; <b>&lt; 500: solo informe cualitativo</b> (no transformar a porcentaje; describir lo observado).'],
    ['Reconocer cada célula', '<b>Segmentado:</b> citoplasma abundante con finas granulaciones rosadas, núcleo de 2 a 5 lóbulos. <b>Baciliforme:</b> núcleo en bastón (estrangulación menor entre 1/2 y 1/3 del grosor). <b>Eosinófilo:</b> gruesas granulaciones naranjas, 2-3 lóbulos. <b>Basófilo:</b> gruesos gránulos azules sobre citoplasma y núcleo. <b>Linfocito:</b> pequeño (7-10 µm), núcleo redondo, alta relación N/C. <b>Monocito:</b> grande y pleomorfo, citoplasma gris-azulado, núcleo arriñonado.'],
    ['Valores de referencia (adultos)', 'Relativos: segmentados 55-65 %, baciliformes 3-5 %, eosinófilos 2-4 %, basófilos 0-1 %, linfocitos 30-40 %, monocitos 4-8 %. Absolutos (/µL): segmentados 2200-6500, linfocitos 1200-4000, monocitos 160-800, eosinófilos 80-400, basófilos 0-100, baciliformes 120-500 (equivalen al % de referencia aplicado a 4000-10000 leucocitos/µL).'],
    ['Eritroblastos', 'Se cuentan aparte, como <b>n.º de eritroblastos por 100 leucocitos</b>. Si hay 1 o más, el recuento de leucocitos se corrige antes de informarlo: <b>leucocitos corregidos = recuento × 100 / (100 + n.º de eritroblastos)</b>.'],
  ],

  objetos: [
    { id: 'guantes', label: 'Guantes y bata', art: 'guantes' },
    { id: 'orden', label: 'Orden y hemograma', art: 'informe' },
    { id: 'microscopio', label: 'Microscopio y frotis', art: 'microscopio' },
    { id: 'contador', label: 'Calculadora', art: 'calculadora' },
    { id: 'resultados', label: 'Informe', art: 'tabla' },
  ],

  nuevoCaso,

  pasos: [
    {
      id: 'epp', obj: 'guantes', titulo: 'Ponerse guantes y bata',
      instruccion: 'Antes de manipular la lámina de un paciente, ponte los elementos de protección personal.',
      pista: 'Las muestras de sangre se tratan como potencialmente infecciosas.',
      skippable: true,
      omit: { sev: 'critico', msg: 'Manipulaste material con sangre sin guantes ni bata.' },
      widget: { type: 'tap', texto: 'Te pones la bata abrochada y guantes de procedimiento.', boton: 'Ponerme guantes y bata' },
    },
    {
      id: 'id', obj: 'orden', titulo: 'Verificar identificación',
      instruccion: 'Compara el rótulo del frotis con la orden.',
      pista: 'Revisa que el código sea el mismo de la orden.',
      skippable: true,
      omit: { sev: 'critico', msg: 'No verificaste la identificación del frotis: un error de identificación invalida el resultado.' },
      widget: {
        type: 'choice',
        intro: ctx => `<div class="orden"><div><b>Orden</b><br>${ctx.caso.nombre} · ${ctx.caso.edad} años<br>Código: <b>${ctx.caso.id}</b><br>Hemograma con fórmula<br>Leucocitos (automatizado): <b>${fmt(ctx.caso.wbc)}/µL</b></div><div><b>Lámina</b><br>Frotis teñido (May-Grünwald-Giemsa)<br>Código: <b>${ctx.caso.idLamina}</b></div></div>`,
        options: ctx => ctx.caso.mismatch ? [
          { label: 'Los códigos no coinciden: no cuento y pido otro frotis', ok: true, end: 'Rechazaste correctamente un frotis mal identificado.' },
          { label: 'Es un frotis del mismo día: lo cuento igual', ok: false, sev: 'critico', msg: 'El código de la lámina no coincide con el de la orden: no se procesa y se verifica.' },
        ] : [
          { label: 'Coinciden: puedo contar', ok: true },
          { label: 'No hace falta revisar, la lámina viene del mismo mesón', ok: false, sev: 'critico', msg: 'La identificación siempre se verifica.' },
        ],
      },
    },
    {
      id: 'cuantas', obj: 'orden', titulo: '¿Cuántas células contar?',
      instruccion: 'Según el recuento de leucocitos del hemograma, define cuántas células cuentas.',
      pista: 'El ajuste depende del recuento total de leucocitos.',
      widget: {
        type: 'choice',
        intro: ctx => `<p>Leucocitos del hemograma automatizado: <b>${fmt(ctx.caso.wbc)}/µL</b>.</p>`,
        options: ctx => {
          const n = ctx.caso.objetivo, v = [{ n: 100, t: 'Contar 100 células (fórmula estándar)' }, { n: 50, t: 'Contar 50 células' }, { n: 30, t: 'Contar 30 células' }];
          return v.map(o => o.n === n ? { label: o.t, ok: true } : { label: o.t, ok: false, sev: 'mayor', msg: `Con ${fmt(ctx.caso.wbc)}/µL corresponde contar ${n} células (> 3000/µL: 100; 1500-3000: 50; 500-1500: 30; < 500: solo informe cualitativo).` });
        },
      },
    },
    {
      id: 'zona', obj: 'microscopio', titulo: 'Zona de lectura y objetivo',
      instruccion: 'Elige en qué zona del frotis cuentas y con qué objetivo observas la morfología de los leucocitos.',
      pista: 'Los leucocitos no se reparten igual en todo el frotis.',
      widget: {
        type: 'choice',
        options: [
          { label: 'En la zona ideal (monocapa, final del cuerpo y comienzo de la zona fina), observando la morfología con el objetivo de inmersión 100×', ok: true },
          { label: 'En la cola del frotis, donde las células están más separadas', ok: false, sev: 'mayor', msg: 'En la cola hay un exceso de granulocitos y monocitos: la fórmula queda sesgada. Se cuenta en la zona ideal (monocapa).' },
          { label: 'En la zona gruesa, porque hay más células por campo', ok: false, sev: 'mayor', msg: 'En la zona gruesa hay más linfocitos que en la proporción real: la fórmula queda sesgada.' },
        ],
      },
    },
    {
      id: 'contar', obj: 'microscopio', titulo: 'Clasificar los leucocitos',
      instruccion: 'Recorre los campos y clasifica cada leucocito con el contador. Los eritroblastos se cuentan aparte.',
      pista: 'Mira el núcleo y las granulaciones.',
      widget: { type: 'frotis' },
    },
    {
      id: 'corregir', obj: 'contador', titulo: 'Corregir el recuento por eritroblastos',
      instruccion: 'Calcula el recuento de leucocitos corregido (si no hubo eritroblastos, el mismo valor).',
      pista: 'Corregido = recuento × 100 / (100 + eritroblastos).',
      widget: {
        type: 'calc', guardar: 'wbcCorr', etiqueta: 'Leucocitos corregidos (/µL)', ejemplo: 'p. ej. 7200', tol: 0.01, tolAbs: 5,
        info: (ctx, g) => `<div class="orden"><div><b>Datos</b><br>Leucocitos automatizados: <b>${fmt(ctx.caso.wbc)}/µL</b><br>Eritroblastos contados: <b>${ctx.conteo.eri}</b> cada ${ctx.caso.objetivo} leucocitos${g ? '<br><small>Corregido = recuento × 100 / (100 + eritroblastos)</small>' : ''}</div></div>`,
        esperado: ctx => wbcCorregido(ctx),
        explica: ctx => `Con ${ctx.conteo.eri} eritroblastos: ${fmt(ctx.caso.wbc)} × 100 / (100 + ${ctx.conteo.eri}) = ${fmt(wbcCorregido(ctx))}/µL${ctx.conteo.eri < 1 ? ' (sin eritroblastos no se corrige)' : ''}.`,
      },
    },
    {
      id: 'absoluto', obj: 'contador', titulo: 'Valor absoluto',
      instruccion: 'Convierte el porcentaje a valor absoluto usando el recuento corregido.',
      pista: 'Absoluto = % × leucocitos / 100.',
      widget: {
        type: 'calc', guardar: 'absCalc', etiqueta: 'Valor absoluto (/µL)', ejemplo: 'p. ej. 2100', tol: 0.02, tolAbs: 5,
        info: (ctx, g) => { const t = ctx.caso.absTipo; return `<div class="orden"><div><b>${TIPOS[t].nombre}s</b><br>Contaste ${ctx.conteo[t]} de ${ctx.caso.objetivo} = <b>${(pctDe(ctx, t)).toFixed(1).replace('.', ',')} %</b><br>Leucocitos corregidos: <b>${fmt(wbcCorregido(ctx))}/µL</b>${g ? '<br><small>Absoluto = % × leucocitos / 100</small>' : ''}</div></div>`; },
        esperado: ctx => pctDe(ctx, ctx.caso.absTipo) * wbcCorregido(ctx) / 100,
        explica: ctx => `${pctDe(ctx, ctx.caso.absTipo).toFixed(1).replace('.', ',')} % × ${fmt(wbcCorregido(ctx))} / 100 = ${fmt(pctDe(ctx, ctx.caso.absTipo) * wbcCorregido(ctx) / 100)}/µL.`,
      },
    },
    {
      id: 'interpretar', obj: 'resultados', titulo: 'Interpretar la fórmula',
      instruccion: 'Compara tu fórmula con los valores de referencia.',
      pista: 'Busca la línea que sale del rango.',
      widget: {
        type: 'quiz',
        preguntas: ctx => [() => {
          const h = hallazgo(ctx), L = Object.values(PERFILES).map(p => p.etiqueta);
          const lista = LEUC.map(t => `${TIPOS[t].nombre} ${pctDe(ctx, t).toFixed(0)} % (ref. ${TIPOS[t].rel[0]}-${TIPOS[t].rel[1]})`).join(' · ');
          return {
            intro: `<p>Tu fórmula: ${lista}.</p>`, pregunta: '¿Qué describe mejor este resultado?',
            options: Object.entries(PERFILES).map(([k, p]) => k === h ? { label: p.titulo, ok: true } : { label: p.titulo, ok: false, sev: 'mayor', msg: `Con tus porcentajes, la línea que sale del intervalo de referencia corresponde a: ${PERFILES[h].titulo.toLowerCase()}.` }),
          };
        }],
      },
    },
    {
      id: 'informe', obj: 'resultados', titulo: 'Informe',
      instruccion: 'Responde sobre cómo informar.',
      pista: 'Repasa los casos de leucopenia y eritroblastos.',
      widget: {
        type: 'quiz',
        preguntas: ctx => [
          () => ({
            pregunta: 'Un hemograma da 400 leucocitos/µL. ¿Cómo informas la fórmula?',
            options: [
              { label: 'Solo informe cualitativo: describo lo observado, sin transformar a porcentaje', ok: true },
              { label: 'Cuento 30 células y las informo en porcentaje', ok: false, sev: 'mayor', msg: 'Con menos de 500 leucocitos/µL no se transforma a porcentaje: se describe lo observado en la zona de lectura (informe cualitativo).' },
              { label: 'Cuento 100 células recorriendo todo el frotis y las informo en porcentaje', ok: false, sev: 'mayor', msg: 'Con < 500/µL se hace solo informe cualitativo; el porcentaje no es representativo.' },
            ],
          }),
          () => ctx.conteo.eri >= 1 ? ({
            pregunta: `Contaste ${ctx.conteo.eri} eritroblastos. ¿Cómo los informas?`,
            options: [
              { label: `${ctx.conteo.eri} eritroblastos cada 100 leucocitos, y el recuento de leucocitos se informa corregido`, ok: true },
              { label: 'No se informan: se restan mentalmente y se informa el recuento original', ok: false, sev: 'mayor', msg: 'Los eritroblastos siempre se informan (n.º por 100 leucocitos) y, con 1 o más, el recuento leucocitario se corrige antes de informarlo.' },
              { label: 'Se suman a los linfocitos, porque son células pequeñas y redondas', ok: false, sev: 'mayor', msg: 'Los eritroblastos no son leucocitos: se cuentan aparte y se corrige el recuento total.' },
            ],
          }) : ({
            pregunta: 'Terminaste de contar y, al recorrer el extendido, ves un eritroblasto. ¿Qué haces?',
            options: [
              { label: 'Lo informo como “se observó 1 eritroblasto al recorrer el extendido”', ok: true },
              { label: 'Lo ignoro, porque la fórmula ya estaba terminada', ok: false, sev: 'menor', msg: 'Si terminada la fórmula se observan uno o más eritroblastos, se informa “se observaron X eritroblastos al recorrer el extendido”.' },
              { label: 'Rehago la fórmula contando 100 células más', ok: false, sev: 'menor', msg: 'No hace falta repetir la fórmula: se informa la presencia al recorrer el extendido.' },
            ],
          }),
        ],
      },
    },
  ],
};
