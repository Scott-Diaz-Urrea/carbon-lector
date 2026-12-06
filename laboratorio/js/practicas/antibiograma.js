/* Práctica: Antibiograma por difusión en disco (Kirby-Bauer).

   Fuentes (nada de esto está inventado):
   - CLSI M100, 36.ª edición (archivo del curso): Tabla 2A-1 (Enterobacterales, págs. 58-65),
     Tabla 2C (Staphylococcus spp., págs. 98-103): puntos de corte de zona en mm, medio, inóculo,
     incubación y comentarios generales (máx. 12 discos en placa de 150 mm, ≥24 mm entre centros,
     medir la zona de inhibición completa incluyendo el disco, fondo negro y luz reflejada).
   - CLSI M100 Tabla 3J (pág. 216): D-test en Staphylococcus: solo para aislamientos resistentes a
     eritromicina y sensibles o intermedios a clindamicina; discos de eritromicina 15 µg y clindamicina
     2 µg separados 15-26 mm borde a borde; achatamiento de la zona de clindamicina junto al disco de
     eritromicina (zona D) o crecimiento tenue dentro de su zona = resistencia inducible, y se informa
     "clindamicina resistente". En la placa simulada ERI y CLI quedan a 26 mm entre centros = 20 mm
     borde a borde (dentro del rango).
   - Clase "Resistencia en cocos Gram positivos" (Micro, Tema 2): cefoxitina 30 µg como marcador
     de SARM, D-test y resistencia inducible (MLSBi → clindamicina se informa R), casos clínicos.
   - Clase "Resistencia en bacilos Gram negativos" (Tema 3): sospecha de BLEE y confirmación con
     disco combinado con clavulanato (aumento > 5 mm).
   - Clase "Control de calidad" (Tema 21): medio Mueller-Hinton, McFarland 0,5 ≈ 1,5 × 10⁸ UFC/mL,
     cepa fresca (máx. 24 h) y pura.
   - Pautas docentes PP3 (UCEN): códigos T-10 a T-25 con descuentos leve −1 / moderado −3 / grave −6.
     La asignación de cada error del simulador a un código es aproximada.

   NO se afirma nada sobre el efecto numérico del inóculo en el halo ni se incluyen puntos de corte
   de otros grupos de microorganismos (no están en las clases). El dibujo de la placa es
   esquemático (no son fotos reales: las imágenes de las clases tienen derechos).
   Códigos de pauta: cada error cita el código T-xx más cercano; una categoría S/I/R mal asignada
   no tiene código propio en la pauta y se asimila a T-25 (se avisa en el mensaje). */

const NOMBRES = ['Camila Rojas', 'Javiera Muñoz', 'Valentina Soto', 'Fernanda Díaz', 'Catalina Pérez',
  'Matías González', 'Benjamín Silva', 'Joaquín Contreras', 'Tomás Morales', 'Diego Araya',
  'Rosa Fuentes', 'Pedro Vargas', 'Elena Castro', 'Luis Reyes', 'Ana Espinoza', 'Jorge Tapia'];

const ri = (a, b) => Math.floor(a + Math.random() * (b - a + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

/* Antimicrobianos y carga del disco (CLSI M100 Tablas 2A-1 y 2C). */
const DROGA = {
  FOX: ['Cefoxitina', '30 µg'], ERI: ['Eritromicina', '15 µg'], CLI: ['Clindamicina', '2 µg'], GEN: ['Gentamicina', '10 µg'],
  SXT: ['Trimetoprim-sulfametoxazol', '1,25/23,75 µg'], TET: ['Tetraciclina', '30 µg'], CIP: ['Ciprofloxacino', '5 µg'],
  CRO: ['Ceftriaxona', '30 µg'], CAZ: ['Ceftazidima', '30 µg'], FEP: ['Cefepima', '30 µg'], MEM: ['Meropenem', '10 µg'],
  ETP: ['Ertapenem', '10 µg'], AMK: ['Amikacina', '30 µg'], VAN: ['Vancomicina', '30 µg'],
};
const AB = { FOX: 'FOX', ERI: 'ERI', CLI: 'CLI', GEN: 'GEN', SXT: 'SXT', TET: 'TET', CIP: 'CIP', CRO: 'CRO', CAZ: 'CAZ', FEP: 'FEP', MEM: 'MEM', ETP: 'ETP', AMK: 'AMK' };

/* [S ≥ , R ≤ , categoría intermedia]  (mm, a la unidad más cercana). */
const BP = {
  saureus: { FOX: [22, 21, null], ERI: [23, 13, 'I'], CLI: [21, 14, 'I'], GEN: [15, 12, 'I'], SXT: [16, 10, 'I'], TET: [19, 14, 'I'], CIP: [21, 15, 'I'] },
  sepi: { FOX: [25, 24, null], ERI: [23, 13, 'I'], CLI: [21, 14, 'I'], GEN: [15, 12, 'I'], SXT: [16, 10, 'I'], TET: [19, 14, 'I'], CIP: [21, 15, 'I'] },
  ent: { CRO: [23, 19, 'I'], CAZ: [21, 17, 'I'], FEP: [25, 18, 'SDD'], MEM: [23, 19, 'I'], ETP: [22, 18, 'I'], GEN: [18, 14, 'I'], AMK: [20, 16, 'I'] },
};
const PANEL = { saureus: ['FOX', 'ERI', 'CLI', 'GEN', 'SXT', 'TET', 'CIP'], sepi: ['FOX', 'ERI', 'CLI', 'GEN', 'SXT', 'TET', 'CIP'], ent: ['CRO', 'CAZ', 'FEP', 'MEM', 'ETP', 'GEN', 'AMK'] };

const ORGS = [
  { id: 'saureus', grupo: 'saureus', nombre: 'Staphylococcus aureus', gram: 'cocos Gram positivos en racimos; catalasa (+), coagulasa (+), manitol salado (+)', muestras: ['Hemocultivo', 'Herida quirúrgica', 'Punta de catéter venoso'] },
  { id: 'sepi', grupo: 'sepi', nombre: 'Staphylococcus epidermidis', gram: 'cocos Gram positivos en racimos; catalasa (+), coagulasa (−)', muestras: ['Hemocultivo', 'Punta de catéter venoso'] },
  { id: 'ecoli', grupo: 'ent', nombre: 'Escherichia coli', gram: 'bacilos Gram negativos; oxidasa (−), fermentador de lactosa', muestras: ['Urocultivo', 'Hemocultivo', 'Líquido peritoneal'] },
  { id: 'kpn', grupo: 'ent', nombre: 'Klebsiella pneumoniae', gram: 'bacilos Gram negativos; oxidasa (−), colonias mucoides', muestras: ['Urocultivo', 'Hemocultivo', 'Aspirado traqueal'] },
];
const PERFILES = { saureus: ['sasm', 'sasm', 'sarm', 'sarm', 'dpos', 'dneg'], sepi: ['sepi_s', 'sepi_r', 'sepi_r'], ecoli: ['salvaje', 'salvaje', 'blee', 'carba'], kpn: ['salvaje', 'blee', 'blee', 'carba'] };

function cat(bp, mm) { return mm >= bp[0] ? 'S' : mm <= bp[1] ? 'R' : bp[2]; }
function bpTexto(bp) {
  const mid = bp[2] ? `${bp[2]} ${bp[1] + 1}–${bp[0] - 1} mm; ` : '';
  return `S ≥ ${bp[0]} mm; ${mid}R ≤ ${bp[1]} mm`;
}

/* Halo (mm) para una categoría objetivo: a veces cerca del borde, que es donde se equivoca la gente. */
function halo(bp, objetivo) {
  const borde = Math.random() < 0.28;
  let mm;
  if (objetivo === 'S') mm = borde ? bp[0] + ri(0, 1) : bp[0] + ri(1, 10);
  else if (objetivo === 'R') mm = borde ? bp[1] - ri(0, 1) : ri(6, bp[1]);
  else mm = ri(bp[1] + 1, bp[0] - 1);
  mm = Math.max(6, mm);
  return mm + (mm > 6 ? (Math.random() - 0.5) * 0.6 : 0);
}
const azar = (...pares) => { const t = Math.random(); let a = 0; for (const [k, p] of pares) { a += p; if (t < a) return k; } return pares[pares.length - 1][0]; };

function objetivos(perfil, grupo) {
  const sec = () => azar(['S', 0.78], ['I', 0.07], ['R', 0.15]);
  const o = {};
  if (grupo === 'ent') {
    const aminos = () => azar(['S', 0.6], ['I', 0.1], ['R', 0.3]);
    if (perfil === 'salvaje') Object.assign(o, { CRO: 'S', CAZ: 'S', FEP: 'S', MEM: 'S', ETP: 'S', GEN: 'S', AMK: 'S' });
    if (perfil === 'blee') Object.assign(o, { CRO: 'R', CAZ: azar(['R', 0.7], ['I', 0.3]), FEP: azar(['SDD', 0.45], ['R', 0.55]), MEM: 'S', ETP: 'S', GEN: aminos(), AMK: 'S' });
    if (perfil === 'carba') Object.assign(o, { CRO: 'R', CAZ: 'R', FEP: 'R', MEM: azar(['R', 0.7], ['I', 0.3]), ETP: 'R', GEN: aminos(), AMK: aminos() });
    if (o.FEP === 'SDD') o.FEP = 'I'; // la intermedia de cefepima es SDD; se pide "mid" abajo
    return o;
  }
  const FOX = perfil === 'sarm' || perfil === 'sepi_r' ? 'R' : 'S';
  const ERI = perfil === 'dpos' || perfil === 'dneg' ? 'R' : FOX === 'R' ? azar(['R', 0.6], ['S', 0.4]) : 'S';
  const CLI = perfil === 'dpos' || perfil === 'dneg' ? 'S' : ERI === 'R' ? 'R' : 'S';
  Object.assign(o, { FOX, ERI, CLI, GEN: sec(), SXT: sec(), TET: sec(), CIP: sec() });
  return o;
}

/* Posiciones en la placa de 150 mm (mm desde el centro). Mínimo 24 mm entre centros. */
function distribuir(ids, cerca) {
  const n = ids.length, R = 46, pos = {};
  let ang;
  if (cerca) { // ERI y CLI a ~26 mm uno del otro (el D-test los pone enfrentados)
    const a = Math.asin(13 / R) * 180 / Math.PI;
    const resto = ids.filter(x => x !== 'ERI' && x !== 'CLI');
    ang = { CLI: -90 - a, ERI: -90 + a };
    const ini = -90 + a, fin = -90 - a + 360, paso = (fin - ini) / (resto.length + 1);
    resto.forEach((id, k) => { ang[id] = ini + paso * (k + 1); });
  } else {
    ang = {}; const rot = ri(0, 359);
    ids.forEach((id, k) => { ang[id] = rot + k * 360 / n; });
  }
  ids.forEach(id => { const r = ang[id] * Math.PI / 180; pos[id] = { x: Math.round(Math.cos(r) * R * 10) / 10, y: Math.round(Math.sin(r) * R * 10) / 10 }; });
  return pos;
}

function nuevoCaso(modo) {
  const org = pick(ORGS), perfil = pick(PERFILES[org.id]);
  const hombre = Math.random() < 0.5;
  const nombre = pick(NOMBRES.filter(n => hombre === /^(Matías|Benjamín|Joaquín|Tomás|Diego|Pedro|Luis|Jorge)/.test(n)));
  const bps = BP[org.grupo], ids = shuffle(PANEL[org.grupo]);
  const obj = objetivos(perfil, org.grupo);
  const dtest = perfil === 'dpos' || perfil === 'dneg';
  // Trampa de S. epidermidis: cefoxitina entre 22 y 24 mm (sensible en S. aureus, resistente en S. epidermidis).
  const pos = distribuir(ids, dtest);
  const discos = ids.map(id => {
    const bp = bps[id];
    let t = obj[id], mm = halo(bp, t === 'I' ? 'I' : t);
    if (id === 'FOX' && org.id === 'sepi' && t === 'R' && Math.random() < 0.55) mm = ri(22, 24) + (Math.random() - 0.5) * 0.5;
    const d = { id, nombre: DROGA[id][0], carga: DROGA[id][1], mm, x: pos[id].x, y: pos[id].y, especie: id === 'FOX' && org.id === 'sepi' };
    return d;
  });
  if (perfil === 'dpos') {
    const cli = discos.find(d => d.id === 'CLI'), eri = discos.find(d => d.id === 'ERI');
    cli.mm = ri(25, 30);
    const ang = Math.atan2(eri.y - cli.y, eri.x - cli.x) * 180 / Math.PI;
    cli.flat = { ang, corte: cli.mm * 0.35 }; cli.nominal = false; // zona achatada hacia ERI
  }
  const id = 'M-' + ri(10000, 99999);
  const mismatch = modo !== 'guiado' && Math.random() < 0.12;
  return {
    org, perfil, grupoBP: org.grupo, nombre, hombre, edad: ri(19, 82), id, idTubo: mismatch ? 'M-' + ri(10000, 99999) : id, mismatch,
    muestra: pick(org.muestras), discos,
  };
}

function categoria(caso, d, mm) { return cat(BP[caso.grupoBP][d.id], Math.round(mm)); }

/* Respuestas esperadas para el informe, según el perfil. */
function preguntasInforme(ctx) {
  const c = ctx.caso, o = c.org, P = c.perfil;
  const fox = c.discos.find(d => d.id === 'FOX');
  const medFox = fox ? ctx.medidas.FOX : null;
  const q = [];
  const wr = (sev, msg) => ({ sev, msg });
  if (o.grupo === 'saureus' || o.grupo === 'sepi') {
    const R = categoria(c, fox, medFox) === 'R';
    const regla = o.id === 'saureus' ? 'S. aureus: S ≥ 22 mm / R ≤ 21 mm' : 'S. epidermidis: S ≥ 25 mm / R ≤ 24 mm';
    q.push({
      intro: `<p>Cefoxitina 30 µg: <b>${medFox} mm</b> en <i>${o.nombre}</i> (${regla}).</p>`,
      pregunta: '¿Qué informas para los β-lactámicos?',
      options: [
        { label: R ? 'Resistente a meticilina: informo penicilinas, cefalosporinas (I a IV generación) y carbapenémicos como resistentes' : 'Sensible a meticilina: la cefoxitina permite informar oxacilina/β-lactámicos sin resistencia por mecA', ok: true },
        { label: R ? 'Sensible a meticilina: con cefoxitina ≥ 22 mm basta, sin importar la especie' : 'Resistente a meticilina: informo todos los β-lactámicos como resistentes', ...wr(o.id === 'sepi' ? 'critico' : 'critico', '(T-17/T-23) ' + (R ? `Con ${medFox} mm el criterio de ${o.nombre} es resistente (${regla}). En SARM la resistencia alcanza a penicilinas, cefalosporinas I-IV y carbapenémicos; solo la ceftarolina fue diseñada para unirse a PBP2a.` : `Con ${medFox} mm el aislamiento es sensible a meticilina (${regla}); informar resistencia a todos los β-lactámicos cambia el significado clínico.`)) },
        { label: R ? 'Resistente solo a penicilina; las cefalosporinas se informan sensibles' : 'Sensible a penicilina G y resistente a oxacilina', ...wr('critico', '(T-23) ' + (R ? 'Un aislamiento resistente a meticilina (mecA/PBP2a) es resistente a todos los β-lactámicos clásicos; no se informan cefalosporinas como sensibles.' : 'Esta cefoxitina indica sensibilidad a meticilina; no se inventa una resistencia parcial.')) },
      ],
    });
    if (P === 'dpos' || P === 'dneg') {
      const pos = P === 'dpos';
      q.push({
        intro: `<p>Eritromicina <b>${ctx.medidas.ERI} mm (R)</b> y clindamicina <b>${ctx.medidas.CLI} mm</b> (S ≥ 21): corresponde el D-test (eritromicina R y clindamicina sensible), con los discos a 20 mm borde a borde. En la placa, la zona de clindamicina ${pos ? 'está <b>achatada</b> hacia el disco de eritromicina (forma de “D”)' : 'es <b>redonda</b>, sin achatamiento'}.</p>`,
        pregunta: '¿Qué informas para clindamicina?',
        options: pos ? [
          { label: 'D-test positivo (fenotipo MLSBi, gen erm): informo clindamicina como RESISTENTE', ok: true },
          { label: 'Sensible, porque el halo mide ≥ 21 mm', ...wr('critico', '(T-33) El achatamiento revela resistencia inducible a clindamicina (MLSBi, mediada por erm). La clindamicina debe corregirse e informarse como resistente, aunque el halo sea ≥ 21 mm.') },
          { label: 'Sensible, pero agrego un comentario de que la eritromicina es resistente', ...wr('critico', '(T-33) No basta un comentario: con D-test positivo la clindamicina se informa resistente (puede fallar el tratamiento).') },
        ] : [
          { label: 'D-test negativo (resistencia por eflujo, p. ej. msrA): informo clindamicina SENSIBLE', ok: true },
          { label: 'Resistente, porque la eritromicina es resistente', ...wr('mayor', '(T-23) Sin achatamiento (D-test negativo) la clindamicina se informa según su halo: sensible. Eritromicina resistente por sí sola no implica resistencia a clindamicina.') },
          { label: 'No puedo informarla: hay que repetir el antibiograma', ...wr('menor', 'El D-test ya está hecho en esta misma placa: la zona redonda indica que no hay resistencia inducible.') },
        ],
      });
    }
  } else {
    const s = k => categoria(c, c.discos.find(d => d.id === k), ctx.medidas[k]);
    const resCarba = s('MEM') !== 'S' || s('ETP') !== 'S';
    const cefR = s('CRO') !== 'S' || s('CAZ') !== 'S';
    let ok, wrong1, wrong2, intro;
    intro = `<p>Ceftriaxona ${ctx.medidas.CRO} mm (${s('CRO')}), ceftazidima ${ctx.medidas.CAZ} mm (${s('CAZ')}), meropenem ${ctx.medidas.MEM} mm (${s('MEM')}), ertapenem ${ctx.medidas.ETP} mm (${s('ETP')}).</p>`;
    if (resCarba) {
      ok = 'Resistente a un carbapenémico: estudiar carbapenemasa (fenotípico o molecular) y mantener “sospecha” hasta confirmarla';
      wrong1 = ['Informar “carbapenemasa KPC confirmada” con este antibiograma', '(T-21) El halo solo permite sospechar el mecanismo; confirmar exige una prueba específica con sus controles. Informar un mecanismo confirmado a partir de una sospecha es un error grave.', 'critico'];
      wrong2 = ['Es solo resistencia a β-lactámicos: no requiere estudio adicional', '(T-20) El CLSI indica que los aislamientos resistentes a cualquier carbapenémico se prueben para carbapenemasa: es un patrón que exige estudio.', 'critico'];
    } else if (cefR) {
      ok = 'Resistente a cefalosporinas de 3.ª generación con carbapenémicos sensibles: sospecha de BLEE/AmpC; confirmar con disco combinado con clavulanato (aumento > 5 mm)';
      wrong1 = ['Informar “BLEE confirmada” sin más pruebas', '(T-21) Con este patrón solo se sospecha BLEE; se confirma con el disco combinado con clavulanato (aumento > 5 mm del halo). No se informa un mecanismo confirmado a partir de una sospecha.', 'critico'];
      wrong2 = ['Es un perfil esperado: no requiere estudio adicional', '(T-20) Ceftriaxona/ceftazidima resistentes con carbapenémicos sensibles es un patrón que exige revisión (sospecha de BLEE/AmpC).', 'critico'];
    } else {
      ok = 'Perfil sin resistencia a β-lactámicos de amplio espectro: no hay patrón que exija estudio de mecanismos';
      wrong1 = ['Sospecha de BLEE: pedir disco combinado con clavulanato', '(T-20) Con cefalosporinas de 3.ª generación y carbapenémicos sensibles no hay patrón que justifique estudiar BLEE.', 'mayor'];
      wrong2 = ['Sospecha de carbapenemasa: estudio molecular urgente', '(T-20) Meropenem y ertapenem son sensibles: no hay motivo para estudiar carbapenemasa.', 'mayor'];
    }
    q.push({ intro, pregunta: '¿Cuál es la conducta correcta con este patrón?', options: [{ label: ok, ok: true }, { label: wrong1[0], ...wr(wrong1[2], wrong1[1]) }, { label: wrong2[0], ...wr(wrong2[2], wrong2[1]) }] });
    const fep = c.discos.find(d => d.id === 'FEP');
    if (s('FEP') === 'SDD') {
      q.push({
        intro: `<p>Cefepima 30 µg: <b>${ctx.medidas.FEP} mm</b> (S ≥ 25; SDD 19–24; R ≤ 18).</p>`, pregunta: '¿Qué significa SDD?',
        options: [
          { label: 'Sensible dependiente de la dosis: la respuesta depende de usar el esquema de dosis alta', ok: true },
          { label: 'Sensible, sin condiciones: es lo mismo que S', ...wr('mayor', 'SDD (sensible dependiente de la dosis) no es lo mismo que S: la categoría depende del régimen de dosis.') },
          { label: 'Resistente: se informa como R', ...wr('mayor', 'SDD no es resistencia: indica sensibilidad que depende de la dosis (ver el CLSI M100).') },
        ],
      });
    }
  }
  return q;
}

export default {
  id: 'antibiograma',
  titulo: 'Antibiograma por difusión en disco',
  area: 'Microbiología',
  minutos: '10–15 min',
  color: '#7A4FB5',
  resumen: 'Preparar el inóculo, armar el panel de discos, medir los halos con la regla e interpretar S/I/R con el CLSI M100 y el patrón de resistencia.',
  fuente: 'CLSI M100 36.ª ed. (Tablas 2A-1 y 2C), clases de Microbiología Diagnóstica (Temas 2, 3 y 21) y pautas PP3 UCEN. Las placas son esquemáticas.',
  ordenTxt: 'orden de antibiograma',
  pasoResultado: 'medir',
  BP, categoria, bpTexto,
  pesos: { menor: 1, mayor: 3, critico: 6 },
  sevTxt: { critico: 'Grave (−6)', mayor: 'Moderado (−3)', menor: 'Leve (−1)' },
  sevPlural: { critico: 'Errores graves (−6 c/u)', mayor: 'Errores moderados (−3 c/u)', menor: 'Errores leves (−1 c/u)' },
  exigencia: 65,
  notaPauta: 'Descuentos y códigos T-xx de la pauta docente PP3 (leve −1, moderado −3, grave −6, sobre 100 puntos). La nota es referencial (65 % de exigencia): en la PP3 real el puntaje práctico se suma al de la prueba teórico-práctica. Asociar cada error a su código T-xx es aproximado.',

  teoria: [
    ['¿Qué es?', 'Método de difusión en disco (Kirby-Bauer): discos con una carga fija de antimicrobiano sobre una placa sembrada en césped. El antibiótico difunde y deja una <b>zona de inhibición</b> cuyo diámetro (mm) se compara con los puntos de corte del CLSI para clasificar el aislamiento en <b>S, I (o SDD) o R</b>.'],
    ['Condiciones (CLSI M100)', '<b>Medio: agar Mueller-Hinton</b>. <b>Inóculo: suspensión equivalente a 0,5 McFarland</b> (≈ 1,5 × 10⁸ UFC/mL) de una cepa fresca (máx. 24 h) y pura. <b>Incubación: 35 ± 2 °C, aire ambiente, 16-18 h</b>. Máximo <b>12 discos en una placa de 150 mm</b> (6 en una de 100 mm), a <b>≥ 24 mm de centro a centro</b>.'],
    ['Cómo se mide', 'Se mide el diámetro de la <b>zona de inhibición completa</b> (hasta donde no hay crecimiento visible a ojo desnudo), <b>incluyendo el diámetro del disco (6 mm)</b>, sobre un fondo negro con luz reflejada. Se ignora el crecimiento tenue (20 % o menos del césped). Las zonas se leen a la unidad de mm más cercana.'],
    ['Cefoxitina: SARM', 'Disco de <b>cefoxitina 30 µg</b>: marcador de resistencia a meticilina (mecA/PBP2a; también detecta mecC). <b>S. aureus: S ≥ 22 mm, R ≤ 21 mm</b>. <b>S. epidermidis: S ≥ 25 mm, R ≤ 24 mm</b> (¡punto de corte de cada especie!). Si es resistente, todos los β-lactámicos (penicilinas, cefalosporinas I-IV y carbapenémicos) se informan resistentes; la excepción es la ceftarolina.'],
    ['D-test', 'Se hace en <i>Staphylococcus</i> <b>resistentes a eritromicina y sensibles o intermedios a clindamicina</b>, con los discos de eritromicina 15 µg y clindamicina 2 µg <b>separados 15-26 mm borde a borde</b>. Si la zona de clindamicina se <b>achata junto al disco de eritromicina</b> (forma de D), o hay crecimiento tenue dentro de su zona, hay resistencia inducible (MLSBi, gen <i>erm</i>): la <b>clindamicina se informa R</b> (comentario: "se presume resistente por detección de resistencia inducible"). Con zona redonda (D-test negativo, p. ej. eflujo por <i>msrA</i>) se informa según su halo.'],
    ['Enterobacterales', 'Ceftriaxona y ceftazidima R con carbapenémicos S: <b>sospecha de BLEE/AmpC</b>; se confirma con disco combinado con clavulanato (aumento &gt; 5 mm). Resistencia a un carbapenémico: probar <b>carbapenemasa</b> (fenotípico o molecular). Un mecanismo solo sospechado no se informa como confirmado. <b>SDD</b> (cefepima): sensible dependiente de la dosis.'],
    ['Errores que cuestan puntos (PP3)', 'Inóculo no estandarizado dado por válido (T-12, grave); medio o condiciones no aplicables (T-13, grave); omitir un antimicrobiano pertinente (T-10, moderado); medir mal y cambiar la categoría (T-15, grave); punto de corte de otra especie (T-17, grave); no investigar resistencia inducible cuando corresponde (T-33, grave); informar un mecanismo confirmado solo por sospecha (T-21, grave).'],
  ],

  objetos: [
    { id: 'guantes', label: 'Guantes y bata', art: 'guantes' },
    { id: 'orden', label: 'Orden y aislamiento', art: 'informe' },
    { id: 'medio', label: 'Placas de agar', art: 'medio' },
    { id: 'inoculo', label: 'Suspensión bacteriana', art: 'inoculo' },
    { id: 'discos', label: 'Discos de antibiótico', art: 'discos' },
    { id: 'incubadora', label: 'Incubadora', art: 'incubadora' },
    { id: 'regla', label: 'Regla y placa', art: 'regla' },
    { id: 'resultados', label: 'Hoja de resultados', art: 'tabla' },
  ],

  nuevoCaso,

  resultadoHTML(ctx) {
    const c = ctx.caso;
    if (!ctx.medidas) return `<p class="small pad">Cerraste la práctica antes de medir. Caso real: <b>${c.org.nombre}</b>.</p>`;
    const filas = c.discos.map(d => {
      const real = categoria(c, d, d.mm), mid = ctx.medidas[d.id], rep = ctx.reportado && ctx.reportado[d.id];
      return `<tr><td><b>${d.id}</b> <small>${d.nombre}</small></td><td>${Math.round(d.mm)}</td><td class="${Math.abs(mid - d.mm) <= 1.5 ? 'ok' : 'bad'}">${mid}</td><td>${real}</td><td class="${rep ? (rep === categoria(c, d, mid) ? 'ok' : 'bad') : ''}">${rep || '—'}</td></tr>`;
    }).join('');
    const fen = { sasm: 'S. aureus sensible a meticilina', sarm: 'S. aureus resistente a meticilina (SARM)', dpos: 'S. aureus con D-test positivo (MLSBi)', dneg: 'S. aureus con eritromicina R y D-test negativo', sepi_s: 'S. epidermidis sensible a meticilina', sepi_r: 'S. epidermidis resistente a meticilina', salvaje: 'perfil sin mecanismos de resistencia relevantes', blee: 'perfil compatible con BLEE/AmpC', carba: 'perfil compatible con carbapenemasa' }[c.perfil];
    return `<p class="small pad"><b>${c.org.nombre}</b> · ${c.muestra} · ${fen}.</p>
      <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Disco</th><th>Halo real</th><th>Tu medida</th><th>Categoría real</th><th>Tu informe</th></tr></thead><tbody>${filas}</tbody></table></div>
      <p class="small pad">Las cifras de halo son del caso simulado. Los puntos de corte son los del CLSI M100 para el grupo de este aislamiento.</p>`;
  },

  pasos: [
    {
      id: 'epp', obj: 'guantes', titulo: 'Ponerse guantes y bata',
      instruccion: 'Los cultivos son material potencialmente infeccioso. Ponte los elementos de protección personal.',
      pista: 'Se trabaja con bacterias vivas.',
      skippable: true,
      omit: { sev: 'critico', msg: '(T-26) Manipulaste un aislamiento vivo sin guantes ni bata (seguridad).' },
      widget: { type: 'tap', texto: 'Te pones la bata abrochada y guantes de procedimiento.', boton: 'Ponerme guantes y bata' },
    },
    {
      id: 'id', obj: 'orden', titulo: 'Verificar identificación',
      instruccion: 'Compara el código de la placa con el aislamiento con la orden antes de procesar.',
      pista: 'Revisa que el código sea el mismo de la orden.',
      skippable: true,
      omit: { sev: 'critico', msg: '(T-03) No verificaste la identificación del aislamiento: intercambiar o perder la identificación de una muestra es un error grave.' },
      widget: {
        type: 'choice',
        intro: ctx => `<div class="orden"><div><b>Orden</b><br>${ctx.caso.nombre} · ${ctx.caso.edad} años<br>Muestra: ${ctx.caso.muestra}<br>Código: <b>${ctx.caso.id}</b><br>Examen: antibiograma</div>
          <div><b>Placa de aislamiento</b><br><i>${ctx.caso.org.nombre}</i><br>${ctx.caso.org.gram}<br>Código: <b>${ctx.caso.idTubo}</b></div></div>`,
        options: ctx => ctx.caso.mismatch ? [
          { label: 'Los códigos no coinciden: no proceso y aviso al docente', ok: true, end: 'Detuviste el estudio por una identificación discordante, como corresponde. Procesarlo habría informado el antibiograma de otro paciente.' },
          { label: 'El microorganismo es el esperado: sigo con el antibiograma', ok: false, sev: 'critico', msg: '(T-03) El código de la placa no coincide con el de la orden. El microorganismo plausible no basta: se detiene y se verifica.' },
        ] : [
          { label: 'Coinciden: rotulo las placas del antibiograma con el código', ok: true },
          { label: 'No hace falta revisar, la placa viene de la estación anterior', ok: false, sev: 'critico', msg: '(T-03) La identificación siempre se verifica.' },
        ],
      },
    },
    {
      id: 'medio', obj: 'medio', titulo: 'Elegir el medio de cultivo',
      instruccion: 'Elige la placa donde se hace el antibiograma por difusión en disco.',
      pista: 'El CLSI define un medio para esta prueba.',
      widget: {
        type: 'choice',
        options: [
          { label: 'Agar Mueller-Hinton', ok: true },
          { label: 'Agar MacConkey (el que usé para aislarlo)', ok: false, sev: 'critico', msg: '(T-13) Medio no aplicable al ensayo. La difusión en disco se estandariza en agar Mueller-Hinton (CLSI M100, Tabla 2).' },
          { label: 'Agar sangre, porque el microorganismo crece mejor', ok: false, sev: 'critico', msg: '(T-13) Medio no aplicable. Los puntos de corte de esta tabla son para agar Mueller-Hinton.' },
        ],
      },
    },
    {
      id: 'inoculo', obj: 'inoculo', titulo: 'Preparar el inóculo',
      instruccion: 'Elige cómo preparas la suspensión que sembrarás en césped.',
      pista: 'McFarland 0,5 ≈ 1,5 × 10⁸ UFC/mL, desde una cepa fresca y pura.',
      widget: {
        type: 'choice',
        intro: () => '<div class="mcf"><span style="--c:#FFFDF2">muy clara</span><span style="--c:#F1E3B4">0,5</span><span style="--c:#CBB27A">muy turbia</span></div>',
        options: [
          { label: 'Colonias de un cultivo de ≤ 24 h, ajustadas a 0,5 McFarland (≈ 1,5 × 10⁸ UFC/mL)', ok: true },
          { label: 'Usar la suspensión como quedó, sin comparar con el estándar', ok: false, sev: 'critico', msg: '(T-12) Inóculo no estandarizado dado por válido. El 0,5 McFarland (≈ 1,5 × 10⁸ UFC/mL) es lo que hace reproducibles los halos.' },
          { label: 'Ajustar a 0,5 McFarland, pero desde una cepa de 3 días', ok: false, sev: 'mayor', msg: 'La cepa debe ser fresca (máximo 24 h) y pura para preparar el inóculo estándar.' },
        ],
      },
    },
    {
      id: 'discos', obj: 'discos', titulo: 'Armar el panel de discos',
      instruccion: 'Elige los discos que corresponden a este microorganismo (CLSI M100).',
      pista: 'Las tablas 2A-1 y 2C no listan los mismos antimicrobianos.',
      widget: {
        type: 'panel',
        msgFalta: l => '(T-10) Omitiste antimicrobianos pertinentes: ' + l.join(', ') + '.',
        candidatos: ctx => {
          const o = ctx.caso.org, req = PANEL[o.grupo].map(k => ({ id: k, label: AB[k], sub: DROGA[k][0] + ' ' + DROGA[k][1], req: true }));
          const extra = o.grupo === 'ent'
            ? [{ id: 'VAN', label: 'VAN', sub: 'Vancomicina 30 µg', motivo: 'La Tabla 2A-1 (Enterobacterales) no tiene punto de corte para vancomicina: no hay criterio para interpretarla.', sev: 'mayor' },
              { id: 'CLI', label: 'CLI', sub: 'Clindamicina 2 µg', motivo: 'La Tabla 2A-1 (Enterobacterales) no tiene punto de corte para clindamicina: no hay criterio para interpretarla.', sev: 'mayor' }]
            : [{ id: 'VAN', label: 'VAN', sub: 'Vancomicina 30 µg', motivo: '(T-13) Método no aplicable: el CLSI indica que el disco de vancomicina no diferencia aislamientos sensibles de intermedios; la vancomicina en Staphylococcus se determina por CIM.', sev: 'critico' },
              { id: 'CRO', label: 'CRO', sub: 'Ceftriaxona 30 µg', motivo: 'En Staphylococcus la sensibilidad a cefalosporinas se deduce de la cefoxitina u oxacilina; no se prueba directamente (CLSI M100, comentario 12).', sev: 'mayor' }];
          return req.concat(extra);
        },
      },
    },
    {
      id: 'colocar', obj: 'discos', titulo: 'Colocar los discos en la placa',
      instruccion: 'Distribuye los discos sobre la placa de 150 mm sembrada.',
      pista: 'Límite de discos y distancia entre centros.',
      widget: {
        type: 'choice',
        options: [
          { label: 'Máximo 12 discos en la placa de 150 mm, a ≥ 24 mm de centro a centro', ok: true },
          { label: 'Poner 16 discos para aprovechar la placa; los halos que se toquen los mido igual', ok: false, sev: 'critico', msg: '(T-13) En una placa de 150 mm van como máximo 12 discos y a ≥ 24 mm de centro a centro: halos superpuestos impiden medir con exactitud.' },
          { label: 'Juntar los discos en el centro, tocándose, para ahorrar agar', ok: false, sev: 'mayor', msg: 'Los discos van separados por ≥ 24 mm de centro a centro; si se tocan, las zonas se superponen.' },
        ],
      },
    },
    {
      id: 'incubar', obj: 'incubadora', titulo: 'Incubar',
      instruccion: 'Elige las condiciones de incubación del antibiograma.',
      pista: 'Temperatura, atmósfera y horas.',
      widget: {
        type: 'choice',
        options: [
          { label: '35 ± 2 °C, aire ambiente, 16-18 horas', ok: true },
          { label: '37 °C con 5 % de CO₂ durante 48 horas', ok: false, sev: 'critico', msg: '(T-06) Condiciones de incubación incorrectas: el CLSI indica 35 ± 2 °C en aire ambiente por 16-18 h para difusión en disco con estos microorganismos.' },
          { label: '30 °C durante 8 horas, para informar el mismo día', ok: false, sev: 'critico', msg: '(T-06) Incubación incorrecta: temperatura y tiempo fuera de lo estandarizado (35 ± 2 °C, 16-18 h).' },
        ],
      },
    },
    {
      id: 'tecnica', obj: 'regla', titulo: 'Cómo medir la zona',
      instruccion: 'Elige el procedimiento de lectura correcto antes de medir.',
      pista: 'Qué incluye el diámetro y cómo se ilumina la placa.',
      widget: {
        type: 'choice',
        options: [
          { label: 'Diámetro de la zona de inhibición completa, incluyendo el disco, con la placa sobre fondo negro y luz reflejada', ok: true },
          { label: 'Medir desde el borde del disco hasta el borde de la zona (el radio)', ok: false, sev: 'critico', msg: '(T-15) El CLSI pide el diámetro de la zona incluyendo el diámetro del disco, no el radio: así todas las medidas quedan mal y cambian la categoría.' },
          { label: 'Medir hasta donde se vean colonias diminutas con lupa, aunque sean escasas', ok: false, sev: 'mayor', msg: 'El borde de la zona es donde deja de verse crecimiento evidente a ojo desnudo. Las colonias diminutas solo se ven con lupa en el borde, y se ignora el crecimiento tenue (≤ 20 % del césped).' },
        ],
      },
    },
    {
      id: 'medir', obj: 'regla', titulo: 'Medir los halos',
      instruccion: 'Mide el diámetro de cada zona con la regla virtual (arrastra desde el disco hasta el borde del halo).',
      pista: 'El diámetro incluye el disco de 6 mm. Un halo resistente puede medir apenas el disco.',
      widget: { type: 'placa' },
    },
    {
      id: 'interpretar', obj: 'resultados', titulo: 'Interpretar S / I / R',
      instruccion: 'Clasifica cada antimicrobiano con los puntos de corte del CLSI para este microorganismo.',
      pista: 'Los puntos de corte dependen de la especie.',
      widget: { type: 'sir' },
    },
    {
      id: 'informe', obj: 'resultados', titulo: 'Patrón de resistencia e informe',
      instruccion: 'Revisa el patrón completo y decide qué informar.',
      pista: 'Un mecanismo solo sospechado no se informa como confirmado.',
      widget: { type: 'quiz', preguntas: ctx => preguntasInforme(ctx) },
    },
  ],
};
