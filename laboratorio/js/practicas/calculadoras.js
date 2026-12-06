/* Práctica: Calculadoras de laboratorio con casos generados.

   Cada calculadora usa la fórmula tal como está en las clases y manuales del curso (UCEN 2026):
   - PCR (clase "Manipulación de ácidos nucleicos y fraccionamiento electroforético", Dr. Palavecino):
       Tm = 2 (A + T) + 4 (G + C);  temperatura de annealing Ta = Tm del partidor con la Tm más
       baja − 3 a 5 °C (la Ta no es lo mismo que la Tm); n.º de copias = 2^n con n = ciclos;
       extensión a 72 °C a 2.000 nt por minuto (perfil: 30 s para ~1.000 nt).
   - Diluciones (Manual de Hematología Clínica, ver. 10, enero 2026): con micropipeta y tubo Kahn,
       dilución 1/10 o 1/20 (leucocitos) y 1/100 o 1/200 (eritrocitos) a un volumen final de 1.000 µL
       (1/F = 1 parte de muestra en F partes totales); % de hemoglobina fetal con diluciones 1:51 (Hb
       fetal) y 1:251 (Hb total): Abs Hb total × 251 → 100 %; Abs Hb fetal × 51 → X %.
   - McFarland y UFC (Tema 21 de Microbiología y Tema 8): 0,5 McFarland ≈ 1,5 × 10⁸ UFC/mL;
       asa calibrada de 1 µL: 1 colonia = 1.000 UFC/mL; de 10 µL: 1 colonia = 100 UFC/mL.
   - Reticulocitos (Manual de Hematología Clínica y recurso de aprendizaje de recuento reticulocitario):
       IRC = % de reticulocitos × Hto del paciente / 45; IPR = IRC / tiempo de maduración (Hto ≥ 40:
       1,0 día; 30-39,9: 1,5; 20-29,9: 2,5; 10-19,9: 3,0; < 10: 3,5); IPR ≥ 3,0 regenerativo,
       ≤ 2,0 hiporregenerativo, entre 2 y 3 reevaluar.
   - Traducción (clase de Síntesis de proteínas): código genético estándar (tabla 27-1 de la clase;
       64 codones; AUG inicia; UAA, UAG y UGA detienen); los tripletes se leen en marco; una deleción de
       1 nt pierde el marco y una inserción de 3 nt lo conserva.
   Casos simulados, sin pacientes reales. */

const ri = (a, b) => Math.floor(a + Math.random() * (b - a + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const fmt = (n, d = 0) => Number(n).toLocaleString('es-CL', { maximumFractionDigits: d });

/* ---- Código genético estándar (orden U, C, A, G en cada posición) ---- */
const BASES = 'UCAG';
const AA1 = 'FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG';
const AA3 = { F: 'Phe', L: 'Leu', S: 'Ser', Y: 'Tyr', C: 'Cys', W: 'Trp', P: 'Pro', H: 'His', Q: 'Gln', R: 'Arg', I: 'Ile', M: 'Met', T: 'Thr', N: 'Asn', K: 'Lys', V: 'Val', A: 'Ala', D: 'Asp', E: 'Glu', G: 'Gly', '*': 'Stop' };
const CODON = {}; for (let i = 0; i < 64; i++) CODON[BASES[(i >> 4) & 3] + BASES[(i >> 2) & 3] + BASES[i & 3]] = AA1[i];
const SINONIMOS = {}; Object.entries(CODON).forEach(([c, a]) => { (SINONIMOS[a] = SINONIMOS[a] || []).push(c); });
function traducir(mrna) {
  const i = mrna.indexOf('AUG'); if (i < 0) return [];
  const out = [];
  for (let k = i; k + 3 <= mrna.length; k += 3) { const a = CODON[mrna.substr(k, 3)]; if (a === '*') return out; out.push(a); }
  return out;
}
const pep = a => a.map(x => AA3[x]).join('-') || '(sin péptido)';
function tablaCodigoHTML() {
  let h = '<details class="teo"><summary>Tabla del código genético (la de la clase)</summary><div class="tbl-wrap"><table class="tbl cod"><thead><tr><th>1.ª</th>' + [...BASES].map(b => `<th>2.ª ${b}</th>`).join('') + '<th>3.ª</th></tr></thead><tbody>';
  for (const p of BASES) for (const t of BASES) {
    h += `<tr><td>${t === 'U' ? p : ''}</td>` + [...BASES].map(s => { const c = p + s + t; return `<td>${c} ${AA3[CODON[c]]}</td>`; }).join('') + `<td>${t}</td></tr>`;
  }
  return h + '</tbody></table></div></details>';
}

/* ---- Caso ---- */
function secuenciaPartidor() {
  const n = ri(18, 28), b = 'ACGT'; let s = '';
  for (let i = 0; i < n; i++) s += b[ri(0, 3)];
  return s;
}
const tmDe = s => { let at = 0, gc = 0; for (const c of s) (c === 'A' || c === 'T') ? at++ : gc++; return 2 * at + 4 * gc; };
function factorMaduracion(hto) { return hto >= 40 ? 1.0 : hto >= 30 ? 1.5 : hto >= 20 ? 2.5 : hto >= 10 ? 3.0 : 3.5; }

function construirMrna() {
  const sinStart = () => { let u; do { u = ''; const n = ri(3, 9); for (let i = 0; i < n; i++) u += 'ACGU'[ri(0, 3)]; } while ((u + 'AUG').indexOf('AUG') !== u.length); return u; };
  const aminos = Object.keys(AA3).filter(a => a !== '*' && a !== 'M');
  const n = ri(6, 9), cods = [];
  for (let i = 0; i < n; i++) cods.push(pick(SINONIMOS[pick(aminos)]));
  const stop = pick(['UAA', 'UAG', 'UGA']);
  return { utr: sinStart(), cods, stop, cola: 'GCAUCC'.slice(0, ri(3, 6)) };
}
const juntar = m => m.utr + 'AUG' + m.cods.join('') + m.stop + m.cola;

function mutacion(m) {
  for (let i = 0; i < 80; i++) { const r = mutacion1(m); if (r && clasificar(traducir(juntar(m)), traducir(r.mrna)) === ({ silenciosa: 'silenciosa', cambio: 'cambio', sin_sentido: 'truncada', delecion: 'marco', insercion: 'insercion' })[r.tipo]) return r; }
  return mutacion1Fallback(m);
}
function mutacion1Fallback(m) { const x = { ...m, cods: m.cods.slice() }; const pos = 1; let c; do { c = pick(Object.keys(CODON)); } while (CODON[c] === '*' || CODON[c] === CODON[m.cods[pos]] || c === 'AUG'); x.cods[pos] = c; return { tipo: 'cambio', mut: x, mrna: juntar(x), desc: `El codón ${pos + 2} (${m.cods[pos]}) cambia a ${c}.` }; }
function mutacion1(m) {
  const tipo = pick(['silenciosa', 'cambio', 'sin_sentido', 'delecion', 'insercion']);
  const x = { ...m, cods: m.cods.slice() };
  const pos = ri(1, m.cods.length - 2);               // un codón interno (no el primero ni el último)
  let desc = '';
  if (tipo === 'silenciosa') {
    const aa = CODON[m.cods[pos]], opts = SINONIMOS[aa].filter(c => c !== m.cods[pos]);
    if (!opts.length) return null;
    x.cods[pos] = pick(opts); desc = `El codón ${pos + 2} (${m.cods[pos]}) cambia a ${x.cods[pos]}.`;
  } else if (tipo === 'cambio') {
    let c; do { c = pick(Object.keys(CODON)); } while (CODON[c] === '*' || CODON[c] === CODON[m.cods[pos]] || c === 'AUG');
    x.cods[pos] = c; desc = `El codón ${pos + 2} (${m.cods[pos]}) cambia a ${c}.`;
  } else if (tipo === 'sin_sentido') {
    const s = pick(['UAA', 'UAG', 'UGA']); x.cods[pos] = s; desc = `El codón ${pos + 2} (${m.cods[pos]}) cambia a ${s}.`;
  } else if (tipo === 'delecion') {
    const c = m.cods[pos], k = ri(0, 2); x.cods[pos] = c.slice(0, k) + c.slice(k + 1);
    desc = `Se elimina 1 nucleótido (${c[k]}) del codón ${pos + 2} (${c}).`;
  } else {
    let c; do { c = pick(Object.keys(CODON)); } while (CODON[c] === '*');
    x.cods.splice(pos, 0, c); desc = `Se insertan 3 nucleótidos (${c}) antes del codón ${pos + 2}.`;
  }
  return { tipo, mut: x, mrna: juntar(x), desc };
}
function clasificar(p0, p1) {
  const igual = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
  if (igual(p0, p1)) return 'silenciosa';
  if (p1.length < p0.length && p1.every((v, i) => v === p0[i])) return 'truncada';
  if (p1.length === p0.length && p1.filter((v, i) => v !== p0[i]).length === 1) return 'cambio';
  if (p1.length === p0.length + 1) { for (let i = 0; i <= p0.length; i++) { const t = p0.slice(0, i).concat(['?'], p0.slice(i)); if (t.every((v, k) => v === '?' || v === p1[k])) return 'insercion'; } }
  return 'marco';
}

function nuevoCaso(modo) {
  const fw = secuenciaPartidor(), rv = secuenciaPartidor();
  const F = pick([10, 20, 100, 200]), V = pick([500, 1000, 1000]);
  const hto = ri(8, 42), ret = ri(2, 30);
  const m = construirMrna(), mu = mutacion(m);
  const absT = ri(450, 950) / 1000, fetal = ri(5, 120) / 1000;
  const mcfDil = pick([10, 100, 1000]), asa = pick([1, 10]);
  return {
    nombre: 'Caso de cálculo N-' + ri(1000, 9999),
    fw, rv, tmFw: tmDe(fw), tmRv: tmDe(rv), ciclos: ri(5, 12), largo: ri(3, 24) * 100,
    F, V, absT, absF: fetal,
    mcfDil, colonias: ri(8, 90), asa,
    hto, ret, mrna: m, mrnaTxt: juntar(m), mu,
  };
}

const pasos = {
  irc: c => c.ret * c.hto / 45,
  ipr: c => (c.ret * c.hto / 45) / factorMaduracion(c.hto),
  hbf: c => c.absF * 51 * 100 / (c.absT * 251),
};
function clasifIPR(v) { return v >= 3 ? 'regenerativa' : v <= 2 ? 'hipo' : 'reevaluar'; }

export default {
  id: 'calculadoras',
  titulo: 'Calculadoras de laboratorio',
  area: 'Cálculos del laboratorio',
  minutos: '10–15 min',
  color: '#2E8B6E',
  resumen: 'Tm y annealing de partidores, copias y extensión de la PCR, diluciones, % de hemoglobina fetal, McFarland y UFC, índice de producción reticulocitaria y traducción con mutaciones.',
  fuente: 'Clases de Genética Molecular (PCR, traducción), Manual de Hematología Clínica (diluciones, Hb fetal, reticulocitos) y clases de Microbiología (McFarland, asa calibrada), UCEN 2026.',
  ordenTxt: 'hoja de cálculos del laboratorio',
  pasoResultado: 'mutacion',
  pasos_calc: pasos,
  traducir, CODON, clasificar,

  resultadoHTML(ctx) {
    const c = ctx.caso;
    const f = (id, t, v) => `<tr><td>${t}</td><td>${v}</td></tr>`;
    const ipr = pasos.ipr(c);
    return `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Cálculo</th><th>Valor correcto</th></tr></thead><tbody>
      ${f(0, 'Tm del partidor Fw', c.tmFw + ' °C')}${f(0, 'Annealing (Tm menor − 3 a 5 °C)', (Math.min(c.tmFw, c.tmRv) - 5) + ' a ' + (Math.min(c.tmFw, c.tmRv) - 3) + ' °C')}
      ${f(0, 'Copias tras ' + c.ciclos + ' ciclos', fmt(Math.pow(2, c.ciclos)))}${f(0, 'Extensión de ' + c.largo + ' pb', fmt(c.largo / 2000 * 60, 1) + ' s')}
      ${f(0, 'Muestra en dilución 1/' + c.F + ' a ' + c.V + ' µL', fmt(c.V / c.F, 1) + ' µL')}${f(0, '% Hb fetal', fmt(pasos.hbf(c), 2) + ' %')}
      ${f(0, 'UFC/mL tras 1/' + c.mcfDil, fmt(1.5e8 / c.mcfDil))}${f(0, 'UFC/mL con asa de ' + c.asa + ' µL', fmt(c.colonias * (c.asa === 1 ? 1000 : 100)))}
      ${f(0, 'IRC', fmt(pasos.irc(c), 2))}${f(0, 'IPR', fmt(ipr, 2) + ' (' + ({ regenerativa: 'regenerativa', hipo: 'hiporregenerativa', reevaluar: 'reevaluar' })[clasifIPR(ipr)] + ')')}
      ${f(0, 'Péptido', pep(traducir(c.mrnaTxt)))}</tbody></table></div>`;
  },

  teoria: [
    ['PCR: Tm y annealing', '<b>Tm = 2 (A + T) + 4 (G + C)</b>. La temperatura de annealing (Ta) <b>no es lo mismo que la Tm</b>: se calcula restando 3 a 5 °C a la Tm del partidor con la Tm más baja. Perfil: desnaturación 95 °C, annealing 50-68 °C (según la Tm de los partidores), extensión 72 °C (<b>2.000 nt por minuto</b>; ~30 s para 1.000 nt). Número de copias = <b>2<sup>n</sup></b>, con n = ciclos.'],
    ['Diluciones', 'Una dilución <b>1/F</b> es 1 parte de muestra en F partes totales: con volumen final V, la muestra es <b>V / F</b> y el diluyente el resto. En el hemograma manual se usan 1/10 o 1/20 para leucocitos y 1/100 o 1/200 para eritrocitos (con micropipeta, tubo Kahn y 1.000 µL finales). <b>% Hb fetal</b>: dilución 1:51 de Hb fetal y 1:251 de Hb total; Abs Hb total × 251 equivale a 100 % y Abs Hb fetal × 51 a X %, de modo que X = (Abs fetal × 51 × 100) / (Abs total × 251).'],
    ['McFarland y UFC', '<b>0,5 McFarland ≈ 1,5 × 10⁸ UFC/mL</b>. Una dilución 1/D de esa suspensión tiene 1,5 × 10⁸ / D UFC/mL. Con asa calibrada: <b>1 µL → 1 colonia = 1.000 UFC/mL</b>; <b>10 µL → 1 colonia = 100 UFC/mL</b>.'],
    ['Reticulocitos', '<b>IRC = % de reticulocitos × Hto del paciente / 45</b> (hematocrito normal ideal 45 %). <b>IPR = IRC / tiempo de maduración</b>: Hto ≥ 40: 1,0 día; 30-39,9: 1,5; 20-29,9: 2,5; 10-19,9: 3,0; &lt; 10: 3,5. <b>IPR ≥ 3,0</b> regenerativo; <b>≤ 2,0</b> hiporregenerativo; entre 2 y 3, reevaluar al paciente.'],
    ['Traducción', 'Tres nucleótidos forman un codón (4³ = 64). <b>AUG</b> inicia (Met); <b>UAA, UAG y UGA</b> detienen. Los tripletes se leen en marco: una <b>deleción de 1 nucleótido pierde el marco</b>; una <b>inserción de 3 nucleótidos lo conserva</b> y agrega un aminoácido. Mutación silenciosa: mismo aminoácido; cambio de sentido: otro aminoácido; sin sentido: codón de término prematuro.'],
  ],

  objetos: [
    { id: 'pcr', label: 'PCR', art: 'calculadora' },
    { id: 'dil', label: 'Diluciones', art: 'papel' },
    { id: 'mcf', label: 'McFarland y UFC', art: 'inoculo' },
    { id: 'ret', label: 'Reticulocitos', art: 'tabla' },
    { id: 'trad', label: 'Traducción', art: 'informe' },
  ],

  nuevoCaso,

  pasos: [
    {
      id: 'tm', obj: 'pcr', titulo: 'Tm del partidor',
      instruccion: 'Calcula la Tm del partidor Fw con la fórmula de la clase.', pista: 'Tm = 2 (A + T) + 4 (G + C).',
      widget: {
        type: 'calc', guardar: 'rTm', etiqueta: 'Tm (°C)', ejemplo: 'p. ej. 62', tol: 0, tolAbs: 0.5,
        info: (ctx, g) => `<div class="orden"><div><b>Partidor Fw</b><br><span class="seq">5'-${ctx.caso.fw}-3'</span>${g ? '<br><small>Tm = 2 (A + T) + 4 (G + C)</small>' : ''}</div></div>`,
        esperado: ctx => ctx.caso.tmFw,
        explica: ctx => { const s = ctx.caso.fw, at = [...s].filter(x => x === 'A' || x === 'T').length, gc = s.length - at; return `A + T = ${at}; G + C = ${gc}; Tm = 2 × ${at} + 4 × ${gc} = ${ctx.caso.tmFw} °C.`; },
      },
    },
    {
      id: 'ta', obj: 'pcr', titulo: 'Temperatura de annealing',
      instruccion: 'Elige una temperatura de annealing válida: la Tm más baja menos 3 a 5 °C.', pista: 'La Ta no es la Tm: se parte de la menor.',
      widget: {
        type: 'calc', guardar: 'rTa', etiqueta: 'Ta (°C)', ejemplo: 'p. ej. 55', rango: ctx => [Math.min(ctx.caso.tmFw, ctx.caso.tmRv) - 5, Math.min(ctx.caso.tmFw, ctx.caso.tmRv) - 3],
        info: (ctx, g) => `<div class="orden"><div><b>Tm de los partidores</b><br>Fw: <b>${ctx.caso.tmFw} °C</b><br>Rv: <b>${ctx.caso.tmRv} °C</b>${g ? '<br><small>Ta = Tm menor − 3 a 5 °C</small>' : ''}</div></div>`,
        esperado: ctx => Math.min(ctx.caso.tmFw, ctx.caso.tmRv) - 4,
        explica: ctx => { const m = Math.min(ctx.caso.tmFw, ctx.caso.tmRv); return `La Tm más baja es ${m} °C; la Ta está entre ${m - 5} y ${m - 3} °C.`; },
      },
    },
    {
      id: 'copias', obj: 'pcr', titulo: 'Copias de la PCR',
      instruccion: 'Calcula cuántas copias hay tras los ciclos, partiendo de 1 molécula molde.', pista: 'N.º de copias = 2^n.',
      widget: {
        type: 'calc', guardar: 'rCop', etiqueta: 'Copias', ejemplo: 'p. ej. 1024', tol: 0, tolAbs: 0.5,
        info: (ctx, g) => `<div class="orden"><div><b>Ciclos</b><br><b>${ctx.caso.ciclos}</b> ciclos desde 1 molécula${g ? '<br><small>N.º de copias = 2ⁿ</small>' : ''}</div></div>`,
        esperado: ctx => Math.pow(2, ctx.caso.ciclos),
        explica: ctx => `2^${ctx.caso.ciclos} = ${fmt(Math.pow(2, ctx.caso.ciclos))} copias.`,
      },
    },
    {
      id: 'extension', obj: 'pcr', titulo: 'Tiempo de extensión',
      instruccion: 'Calcula cuántos segundos de extensión necesita el producto, a 2.000 nt por minuto.', pista: 'Tiempo (min) = largo / 2.000.',
      widget: {
        type: 'calc', guardar: 'rExt', etiqueta: 'Segundos', ejemplo: 'p. ej. 45', tol: 0.01, tolAbs: 0.6,
        info: (ctx, g) => `<div class="orden"><div><b>Producto esperado</b><br><b>${fmt(ctx.caso.largo)} pb</b>${g ? '<br><small>Extensión a 72 °C: 2.000 nt por minuto</small>' : ''}</div></div>`,
        esperado: ctx => ctx.caso.largo / 2000 * 60,
        explica: ctx => `${fmt(ctx.caso.largo)} / 2.000 = ${fmt(ctx.caso.largo / 2000, 2)} min = ${fmt(ctx.caso.largo / 2000 * 60, 1)} s.`,
      },
    },
    {
      id: 'dilmicro', obj: 'dil', titulo: 'Dilución con micropipeta',
      instruccion: 'Calcula cuántos µL de muestra hay que usar para la dilución pedida.', pista: 'Dilución 1/F: 1 parte de muestra en F partes totales.',
      widget: {
        type: 'calc', guardar: 'rDil', etiqueta: 'µL de muestra', ejemplo: 'p. ej. 50', tol: 0, tolAbs: 0.05,
        info: (ctx, g) => `<div class="orden"><div><b>Dilución pedida</b><br>1/${ctx.caso.F} a un volumen final de <b>${fmt(ctx.caso.V)} µL</b>${g ? '<br><small>Muestra = volumen final / F</small>' : ''}</div></div>`,
        esperado: ctx => ctx.caso.V / ctx.caso.F,
        explica: ctx => `${fmt(ctx.caso.V)} / ${ctx.caso.F} = ${fmt(ctx.caso.V / ctx.caso.F, 2)} µL de muestra (y ${fmt(ctx.caso.V - ctx.caso.V / ctx.caso.F, 2)} µL de diluyente).`,
      },
    },
    {
      id: 'hbf', obj: 'dil', titulo: '% de hemoglobina fetal',
      instruccion: 'Calcula el % de Hb fetal con las absorbancias a 540 nm y las diluciones de la técnica.', pista: 'Abs Hb total × 251 → 100 %; Abs Hb fetal × 51 → X %.',
      widget: {
        type: 'calc', guardar: 'rHbf', etiqueta: '% Hb fetal', ejemplo: 'p. ej. 3,2', tol: 0.03, tolAbs: 0.02,
        info: (ctx, g) => `<div class="orden"><div><b>Lecturas a 540 nm</b><br>Abs Hb total (dilución 1:251): <b>${ctx.caso.absT.toFixed(3).replace('.', ',')}</b><br>Abs Hb fetal (dilución 1:51): <b>${ctx.caso.absF.toFixed(3).replace('.', ',')}</b>${g ? '<br><small>% = (Abs fetal × 51 × 100) / (Abs total × 251)</small>' : ''}</div></div>`,
        esperado: ctx => pasos.hbf(ctx.caso),
        explica: ctx => `(${ctx.caso.absF.toFixed(3).replace('.', ',')} × 51 × 100) / (${ctx.caso.absT.toFixed(3).replace('.', ',')} × 251) = ${fmt(pasos.hbf(ctx.caso), 2)} %.`,
      },
    },
    {
      id: 'mcf', obj: 'mcf', titulo: 'UFC/mL desde 0,5 McFarland',
      instruccion: 'Calcula las UFC/mL de la dilución de una suspensión de 0,5 McFarland.', pista: '0,5 McFarland ≈ 1,5 × 10⁸ UFC/mL.',
      widget: {
        type: 'calc', guardar: 'rMcf', etiqueta: 'UFC/mL', ejemplo: 'p. ej. 1,5e6 o 1500000', tol: 0.01, tolAbs: 0,
        info: (ctx, g) => `<div class="orden"><div><b>Suspensión</b><br>0,5 McFarland diluida <b>1/${fmt(ctx.caso.mcfDil)}</b>${g ? '<br><small>0,5 McFarland ≈ 1,5 × 10⁸ UFC/mL</small>' : ''}</div></div>`,
        esperado: ctx => 1.5e8 / ctx.caso.mcfDil,
        explica: ctx => `1,5 × 10⁸ / ${fmt(ctx.caso.mcfDil)} = ${fmt(1.5e8 / ctx.caso.mcfDil)} UFC/mL.`,
      },
    },
    {
      id: 'asa', obj: 'mcf', titulo: 'UFC/mL con asa calibrada',
      instruccion: 'Calcula las UFC/mL de un urocultivo a partir del número de colonias.', pista: '1 µL: 1 colonia = 1.000 UFC/mL; 10 µL: 1 colonia = 100 UFC/mL.',
      widget: {
        type: 'calc', guardar: 'rAsa', etiqueta: 'UFC/mL', ejemplo: 'p. ej. 37000', tol: 0, tolAbs: 0.5,
        info: (ctx, g) => `<div class="orden"><div><b>Siembra</b><br>Asa calibrada de <b>${ctx.caso.asa} µL</b><br>Colonias contadas: <b>${ctx.caso.colonias}</b>${g ? '<br><small>1 µL → ×1.000 · 10 µL → ×100</small>' : ''}</div></div>`,
        esperado: ctx => ctx.caso.colonias * (ctx.caso.asa === 1 ? 1000 : 100),
        explica: ctx => `${ctx.caso.colonias} × ${ctx.caso.asa === 1 ? '1.000' : '100'} = ${fmt(ctx.caso.colonias * (ctx.caso.asa === 1 ? 1000 : 100))} UFC/mL.`,
      },
    },
    {
      id: 'irc', obj: 'ret', titulo: 'Índice reticulocitario corregido',
      instruccion: 'Calcula el IRC (primera corrección).', pista: 'IRC = % reticulocitos × Hto / 45.',
      widget: {
        type: 'calc', guardar: 'rIrc', etiqueta: 'IRC', ejemplo: 'p. ej. 6', tol: 0.02, tolAbs: 0.05,
        info: (ctx, g) => `<div class="orden"><div><b>Paciente</b><br>Reticulocitos: <b>${ctx.caso.ret} %</b><br>Hematocrito: <b>${ctx.caso.hto} %</b>${g ? '<br><small>IRC = % × Hto / 45</small>' : ''}</div></div>`,
        esperado: ctx => pasos.irc(ctx.caso),
        explica: ctx => `${ctx.caso.ret} × ${ctx.caso.hto} / 45 = ${fmt(pasos.irc(ctx.caso), 2)}.`,
      },
    },
    {
      id: 'ipr', obj: 'ret', titulo: 'Índice de producción reticulocitaria',
      instruccion: 'Calcula el IPR (segunda corrección) con el tiempo de maduración según el hematocrito.', pista: 'Tabla: ≥ 40: 1,0 · 30-39,9: 1,5 · 20-29,9: 2,5 · 10-19,9: 3,0 · < 10: 3,5.',
      widget: {
        type: 'calc', guardar: 'rIpr', etiqueta: 'IPR', ejemplo: 'p. ej. 2', tol: 0.02, tolAbs: 0.05,
        info: (ctx, g) => `<div class="orden"><div><b>IRC</b> = ${fmt(pasos.irc(ctx.caso), 2)}<br>Hematocrito: <b>${ctx.caso.hto} %</b>${g ? '<br><small>IPR = IRC / tiempo de maduración (Hto ≥ 40: 1,0 · 30-39,9: 1,5 · 20-29,9: 2,5 · 10-19,9: 3,0 · &lt; 10: 3,5)</small>' : ''}</div></div>`,
        esperado: ctx => pasos.ipr(ctx.caso),
        explica: ctx => `Con Hto ${ctx.caso.hto} % el tiempo de maduración es ${factorMaduracion(ctx.caso.hto).toString().replace('.', ',')} días: IPR = ${fmt(pasos.irc(ctx.caso), 2)} / ${factorMaduracion(ctx.caso.hto).toString().replace('.', ',')} = ${fmt(pasos.ipr(ctx.caso), 2)}.`,
      },
    },
    {
      id: 'iprint', obj: 'ret', titulo: 'Interpretar el IPR',
      instruccion: 'Clasifica la respuesta de la médula con el IPR.', pista: 'IPR ≥ 3 regenerativa; ≤ 2 hiporregenerativa; entre 2 y 3 reevaluar.',
      widget: {
        type: 'choice',
        intro: ctx => `<p>IPR del paciente: <b>${fmt(pasos.ipr(ctx.caso), 2)}</b>.</p>`,
        options: ctx => {
          const k = clasifIPR(pasos.ipr(ctx.caso)), v = fmt(pasos.ipr(ctx.caso), 2);
          const o = { regenerativa: 'Regenerativa (IPR ≥ 3,0): la médula responde a la anemia', hipo: 'Hiporregenerativa (IPR ≤ 2,0): escasa actividad eritropoyética', reevaluar: 'Entre 2 y 3: se sugiere reevaluar al paciente antes de clasificar' };
          return Object.entries(o).map(([key, label]) => key === k ? { label, ok: true } : { label, ok: false, sev: 'mayor', msg: `Con IPR ${v}: IPR ≥ 3,0 se interpreta regenerativo; ≤ 2,0 hiporregenerativo; entre 2 y 3 sugiere reevaluar antes de clasificar.` });
        },
      },
    },
    {
      id: 'traduccion', obj: 'trad', titulo: 'Traducir el mRNA',
      instruccion: 'Traduce el mRNA desde el primer AUG hasta el codón de término.', pista: 'Busca el primer AUG, lee de a tres y detente en UAA, UAG o UGA.',
      widget: {
        type: 'choice',
        intro: ctx => `<p>mRNA (5'→3'):</p><p class="seq">${ctx.caso.mrnaTxt}</p>${tablaCodigoHTML()}`,
        options: ctx => {
          const m = ctx.caso.mrnaTxt, p0 = traducir(m), i = m.indexOf('AUG');
          const cand = [];
          cand.push([pep(p0), true]);
          const corr = m.slice(i + 1), p1 = traducirDesde(corr, 0); cand.push([pep(p1), false]);   // marco corrido +1 desde el A
          const p2 = traducirTodo(m.slice(i), 3); cand.push([pep(p2), false]);                    // ignora el codón de término
          const p3 = p0.slice(1); cand.push([pep(p3), false]);                                     // sin la Met inicial
          const vistos = new Set(), res = [];
          cand.forEach(([l, ok]) => { if (!vistos.has(l)) { vistos.add(l); res.push(ok ? { label: l, ok: true } : { label: l, ok: false, sev: 'mayor', msg: `Se traduce desde el primer AUG (posición ${i + 1}), de a tres nucleótidos, hasta el primer codón de término: ${pep(p0)}.` }); } });
          while (res.length < 3) { const x = p0.slice(0, Math.max(1, p0.length - res.length)); const l = pep(x) + ' (truncado)'; if (!vistos.has(l)) { vistos.add(l); res.push({ label: l, ok: false, sev: 'mayor', msg: `El péptido completo es ${pep(p0)}.` }); } else break; }
          return res;
        },
      },
    },
    {
      id: 'mutacion', obj: 'trad', titulo: 'Efecto de la mutación',
      instruccion: 'Traduce el mRNA mutado y decide qué le pasa a la proteína.', pista: 'Compara el péptido nuevo con el original.',
      widget: {
        type: 'choice',
        intro: ctx => `<p>Original: <span class="seq">${ctx.caso.mrnaTxt}</span></p><p>Mutación: ${ctx.caso.mu.desc}</p><p>Mutado: <span class="seq">${ctx.caso.mu.mrna}</span></p>${tablaCodigoHTML()}`,
        options: ctx => {
          const p0 = traducir(ctx.caso.mrnaTxt), p1 = traducir(ctx.caso.mu.mrna), k = clasificar(p0, p1);
          const E = {
            silenciosa: 'La proteína no cambia (mutación silenciosa: mismo aminoácido)',
            cambio: 'Cambia un solo aminoácido (cambio de sentido)',
            truncada: 'La proteína queda truncada por un codón de término prematuro (sin sentido)',
            marco: 'Se pierde el marco de lectura: la secuencia cambia desde el sitio de la mutación',
            insercion: 'Se agrega un aminoácido y el resto queda igual (se conserva el marco)',
          };
          const orden = [k, ...shuffle(Object.keys(E).filter(x => x !== k)).slice(0, 3)];
          return shuffle(orden).map(key => key === k ? { label: E[key], ok: true } : { label: E[key], ok: false, sev: 'mayor', msg: `Original: ${pep(p0)}. Mutado: ${pep(p1)}. Por eso: ${E[k].toLowerCase()}.` });
        },
      },
    },
  ],
};

function traducirDesde(m, desde) { const out = []; for (let k = desde; k + 3 <= m.length; k += 3) { const a = CODON[m.substr(k, 3)]; if (a === '*') break; out.push(a); } return out; }
function traducirTodo(m, _x) { const out = []; for (let k = 0; k + 3 <= m.length; k += 3) { const a = CODON[m.substr(k, 3)]; out.push(a === '*' ? '*' : a); } return out.filter(a => a !== '*'); }
