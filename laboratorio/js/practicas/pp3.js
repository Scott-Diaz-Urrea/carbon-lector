/* Práctica: Simulación PP3 — muestras clínicas de Microbiología Diagnóstica (versión 1).

   Reproduce el flujo de las "Instrucciones de la Prueba Práctica 3" (UCEN): recibir dos muestras
   con sus antecedentes, procesarlas, decidir a las 24 h con cuál continuar (y justificar por qué no
   con la otra), pedir los insumos del día siguiente sin poder pedir más, llevar la bitácora e
   informar. El puntaje parte en 100 y se descuentan los errores con la escala docente
   (leve −1, moderado −3, grave −6) y los códigos de las pautas "transversales" (T-xx) y
   "específicas" (HC, UR, CR).

   Fuentes (todas del curso, nada inventado):
   - PP3: Instrucciones, Pauta de errores transversales, Pauta de errores específicos.
   - Tema 8 (ITU): rechazo de orina (burbuja, >1 h sin refrigerar, volumen <10 mL, rótulo
     incompleto), asa calibrada (1 µL: 1 colonia = 1.000 UFC/mL; 10 µL: 1 colonia = 100 UFC/mL),
     agar sangre + MacConkey/cromoagar, 24 h a 35-37 °C aerobio (negativo: extender a 48 h) y la
     tabla de interpretación (≥3 especies sin predominio = polimicrobiano, solicitar nueva muestra).
   - Tema 9 (sepsis): hemocultivo (nunca refrigerar, 35 ± 2 °C, 5 días automatizado; positivo: Gram
     directo con informe inmediato, resiembra en agar sangre 5 %, MacConkey y/o chocolate 18-24 h).
   - Tema 12 (meningitis): LCR urgencia; <1 mL no se centrifuga, ≥1 mL 1000 × g 10-15 min; agar
     sangre, chocolate, MacConkey solo si <1 mes, caldo BHI; Gram con informe inmediato; 35-37 °C
     con 5 % CO₂ por 18-24 h; el Gram no siempre es positivo (≤10³ UFC/mL: 25 %).

   Alcance de esta versión: urocultivo, hemocultivo y LCR (las muestras de herida, expectoración,
   faringe y coprocultivo de la pauta quedan para una próxima versión). No incluye identificación
   bioquímica ni antibiograma dentro de la simulación (están en la estación de antibiograma).
   La asignación de cada error a un código de pauta es aproximada. Casos simulados, no reales. */

const NOMBRES = ['Camila Rojas', 'Javiera Muñoz', 'Valentina Soto', 'Fernanda Díaz', 'Catalina Pérez',
  'Matías González', 'Benjamín Silva', 'Joaquín Contreras', 'Tomás Morales', 'Diego Araya',
  'Rosa Fuentes', 'Pedro Vargas', 'Elena Castro', 'Luis Reyes', 'Ana Espinoza', 'Jorge Tapia'];
const ri = (a, b) => Math.floor(a + Math.random() * (b - a + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const fmt = n => n.toLocaleString('es-CL');
const NOM = { lcr: 'Líquido cefalorraquídeo', hc: 'Hemocultivo', ur: 'Urocultivo' };

/* Cada escenario: la muestra prioritaria y la que no se continúa. */
function muestraLCR(neonato) {
  const vol = pick([0.8, 2.5]);
  const gram = neonato ? 'bacilos Gram negativos con abundantes polimorfonucleares' : pick(['diplococos Gram positivos con abundantes polimorfonucleares', 'cocobacilos Gram negativos con abundantes polimorfonucleares']);
  return {
    tipo: 'lcr', vol, neonato,
    antecedentes: neonato ? `Recién nacido de ${ri(10, 24)} días: irritabilidad, rechazo alimentario, fiebre. LCR por punción lumbar (${vol.toString().replace('.', ',')} mL).` : `Lactante de ${ri(7, 14)} meses: fiebre alta, irritabilidad extrema, rigidez de nuca. LCR por punción lumbar (${vol.toString().replace('.', ',')} mL).`,
    hallazgo: `Gram directo (informado al ingreso): ${gram}. Cultivo a 24 h: desarrollo en agar sangre${neonato ? ' y MacConkey' : ' y chocolate'}.`,
    critico: true,
  };
}
function muestraHCpos() {
  const frascos = pick(['2 de 4 frascos', '3 de 4 frascos']);
  return {
    tipo: 'hc',
    antecedentes: `Adulto con catéter venoso central, fiebre de 39 °C y escalofríos. 2 sets (4 frascos) por 2 punciones separadas, antes de antibióticos.`,
    hallazgo: `Señal positiva en ${frascos}. Gram directo: cocos Gram positivos en racimos. Resiembra a 24 h con desarrollo en agar sangre.`,
    critico: true,
  };
}
function muestraHCneg() {
  return { tipo: 'hc', antecedentes: `Adulto hospitalizado con fiebre de ${ri(38, 39)},${ri(0, 9)} °C. 2 sets (4 frascos) por 2 punciones separadas, antes de antibióticos.`, hallazgo: `Sin señal de crecimiento en los 4 frascos a las 24 h (el sistema automatizado sigue incubando).`, critico: false };
}
function muestraURpoli() {
  const cfu = pick([100000, 120000, 150000]);
  return { tipo: 'ur', antecedentes: `Mujer de ${ri(30, 60)} años asintomática, control. Orina de segundo chorro.`, hallazgo: `Recuento ${fmt(cfu)} UFC/mL con 3 morfotipos distintos, sin predominio de ninguno. Sedimento sin hallazgos relevantes.`, critico: false };
}
function muestraURneg() {
  return { tipo: 'ur', antecedentes: `Paciente ambulatoria sin síntomas urinarios, examen de rutina. Orina de segundo chorro.`, hallazgo: `Sin desarrollo a las 24 h (se extiende la incubación a 48 h).`, critico: false };
}
function muestraURpos() {
  const cfu = pick([100000, 150000, 200000]);
  return { tipo: 'ur', antecedentes: `Mujer de ${ri(65, 85)} años hospitalizada con sonda urinaria permanente, fiebre y sedimento patológico. Orina tomada de la sonda.`, hallazgo: `Recuento ${fmt(cfu)} UFC/mL de un solo morfotipo (bacilo Gram negativo).`, critico: true };
}

const ESCENARIOS = [
  { prior: () => muestraLCR(false), otra: muestraURpoli, razon: (p, o) => 'La meningitis es una urgencia médica y el Gram del LCR ya mostró microorganismos y polimorfonucleares; el urocultivo, en cambio, tiene ≥ 3 morfotipos sin predominio (polimicrobiano), cuya conducta del curso es solicitar una nueva muestra.', noContinuar: 'El urocultivo polimicrobiano (≥ 3 especies sin predominio) no se estudia: se solicita una nueva muestra.' },
  { prior: () => muestraLCR(true), otra: muestraHCneg, razon: () => 'Meningitis neonatal con Gram y cultivo ya positivos: es el hallazgo crítico. El hemocultivo sin señal a las 24 h sigue incubando (en el sistema automatizado hasta 5 días) y no se puede informar negativo todavía.', noContinuar: 'El hemocultivo sin señal queda incubando: no se emite un negativo hasta el cierre validado del estudio.' },
  { prior: muestraHCpos, otra: muestraURneg, razon: () => 'El hemocultivo con señal positiva y Gram de cocos Gram positivos en racimos es un hallazgo crítico; el urocultivo sin desarrollo a 24 h simplemente se extiende a 48 h.', noContinuar: 'El urocultivo sin desarrollo se extiende a 48 h: no se informa negativo antes de completar la incubación.' },
  { prior: muestraURpos, otra: muestraHCneg, razon: () => 'Urocultivo con 100.000 UFC/mL de un solo agente en una paciente sintomática con sonda: corresponde identificar y estudiar susceptibilidad. El hemocultivo sin señal a las 24 h sigue incubando y no permite concluir.', noContinuar: 'El hemocultivo sin señal queda incubando; un negativo solo se emite al cierre del estudio.' },
];

function defectos(m) {
  // Defectos de recepción tomados del Tema 8 (orina), Tema 9 (hemocultivo) y trazabilidad (T-03).
  const d = { ur: ['llegó a las 3 horas de la toma, sin refrigerar', 'volumen de 6 mL', 'rótulo con nombre pero sin código ni hora'], hc: ['rótulo incompleto (sin hora de extracción)', 'sangre extraída a través del catéter IV'], lcr: ['rótulo incompleto (sin código)'] };
  return pick(d[m.tipo]);
}

function nuevoCaso(modo) {
  const esc = pick(ESCENARIOS), prior = esc.prior(), otra = esc.otra();
  const hombre = Math.random() < 0.5;
  const nombre = pick(NOMBRES.filter(n => hombre === /^(Matías|Benjamín|Joaquín|Tomás|Diego|Pedro|Luis|Jorge)/.test(n)));
  const conDefecto = Math.random() < 0.28;
  let noContinuar = esc.noContinuar;
  if (conDefecto) { otra.defecto = defectos(otra); otra.hallazgo = `Rechazada en la recepción (${otra.defecto}); se solicita una muestra nueva. No se procesó.`; noContinuar = `Se rechazó en la recepción (${otra.defecto}) y se solicita una muestra nueva: no hay hallazgos que informar.`; }
  const orden = Math.random() < 0.5;
  const A = orden ? prior : otra, B = orden ? otra : prior;
  A.id = 'M-' + ri(1000, 9999); B.id = 'M-' + ri(1000, 9999);
  A.letra = 'A'; B.letra = 'B';
  prior.prioritaria = true; otra.prioritaria = false;
  return { nombre, prior, otra, A, B, esc, razon: esc.razon(prior, otra), noContinuar };
}

const desc = m => `<b>${m.letra} · ${NOM[m.tipo]}</b> <small>(${m.id})</small><br>${m.antecedentes}`;

/* ---- Preguntas de procesamiento por tipo de muestra ---- */
function qProcesar(m) {
  const wr = (sev, msg) => ({ ok: false, sev, msg });
  if (m.tipo === 'ur') {
    const asa = m.asa || (m.asa = pick([1, 10])), f = asa === 1 ? 1000 : 100;
    return {
      intro: `<p>${desc(m)}</p><p>Asa calibrada disponible: <b>${asa} µL</b> (${asa === 1 ? '0,001' : '0,01'} mL).</p>`,
      pregunta: '¿Cómo procesas el urocultivo?',
      options: [
        { label: `Homogeneizar, sembrar con el asa calibrada en agar sangre y MacConkey (o cromoagar) e incubar 24 h a 35-37 °C aerobio; 1 colonia = ${fmt(f)} UFC/mL`, ok: true },
        { label: `Sembrar con el asa calibrada y calcular 1 colonia = ${fmt(f === 1000 ? 100 : 1000)} UFC/mL`, ...wr('critico', `(UR-03) Con asa de ${asa} µL, 1 colonia equivale a ${fmt(f)} UFC/mL (1 µL → 1.000; 10 µL → 100). Un cálculo mal hecho cambia la interpretación del cultivo.`) },
        { label: 'Sembrar solo en agar MacConkey, que es el medio de los uropatógenos', ...wr('critico', '(T-04) Se siembra en agar sangre (todas las bacterias, Gram + y −) y MacConkey o cromoagar; omitir el agar sangre compromete la recuperación.') },
      ],
    };
  }
  if (m.tipo === 'lcr') {
    const cent = m.vol >= 1, v = m.vol.toString().replace('.', ',');
    const medios = m.neonato ? 'agar sangre, agar chocolate, agar MacConkey (es menor de 1 mes) y caldo BHI' : 'agar sangre, agar chocolate y caldo BHI (MacConkey solo si el paciente es menor de 1 mes)';
    return {
      intro: `<p>${desc(m)}</p>`,
      pregunta: `El volumen de LCR es ${v} mL. ¿Cómo procesas?`,
      options: [
        { label: `${cent ? 'Centrifugar a 1000 × g por 10-15 min y sembrar el sedimento' : 'No centrifugar (volumen < 1 mL) y sembrar directo'} en ${medios}; Gram con informe inmediato; incubar a 35-37 °C con 5 % CO₂ por 18-24 h`, ok: true },
        { label: `${cent ? 'No centrifugar' : 'Centrifugar a 1000 × g por 10-15 min'} y sembrar en ${medios}; Gram con informe inmediato; 35-37 °C con 5 % CO₂`, ...wr('mayor', cent ? 'Con volumen ≥ 1 mL el LCR se centrifuga a 1000 × g por 10-15 min y se siembra el sedimento.' : 'Con volumen < 1 mL no se debe centrifugar: se siembra directamente.') },
        { label: `Sembrar en ${medios} e incubar en aerobiosis sin CO₂; hacer el Gram después de leer el cultivo`, ...wr('critico', '(CR-02/T-06) El Gram del LCR se hace desde el ingreso con informe inmediato al clínico, y se incuba a 35-37 °C con 5 % de CO₂ por 18-24 h.') },
      ],
    };
  }
  return {
    intro: `<p>${desc(m)}</p>`,
    pregunta: '¿Cómo manejas el hemocultivo?',
    options: [
      { label: 'Mantener a temperatura ambiente, incubar a 35 ± 2 °C y, si hay señal positiva, hacer Gram directo con informe inmediato y resembrar en agar sangre, MacConkey y/o chocolate (18-24 h)', ok: true },
      { label: 'Refrigerar los frascos a 4 °C mientras se espera la señal, para conservarlos', ...wr('critico', '(T-06) Los hemocultivos NUNCA se refrigeran: se mantienen a temperatura ambiente y se incuban a 35 ± 2 °C.') },
      { label: 'Esperar la resiembra a las 24 h para hacer el Gram', ...wr('critico', '(HC-02) Con un frasco positivo el Gram directo se hace de inmediato y se informa al instante, sea positivo o negativo; no se espera la resiembra.') },
    ],
  };
}

/* ---- Insumos para el día siguiente según la muestra que continúa ---- */
function candidatosInsumos(ctx) {
  const t = ctx.caso.prior.tipo, bgn = (t === 'ur') || (t === 'lcr' && ctx.caso.prior.neonato);
  const req = ['Placas de agar Mueller-Hinton', 'Estándar 0,5 McFarland y suero fisiológico estéril'];
  if (bgn) req.push('Discos de antimicrobianos del panel para bacilos Gram negativos', 'Prueba de oxidasa');
  else req.push('Discos de antimicrobianos del panel para Staphylococcus / cocos Gram positivos', 'Pruebas de catalasa y coagulasa');
  const noReq = [
    { label: 'Frascos de hemocultivo nuevos', motivo: 'Pediste frascos de hemocultivo nuevos que el estudio del día siguiente no usa: cada pedido debe fundamentarse en el caso.', sev: 'menor' },
    { label: 'Discos de vancomicina para el antibiograma por difusión', motivo: '(T-13) El disco de vancomicina no diferencia sensibles de intermedios en Staphylococcus (CLSI): la vancomicina se determina por CIM.', sev: 'mayor' },
    { label: 'Antibiograma de la microbiota acompañante', motivo: '(T-34) Solicitar antibiograma de microbiota sin justificar su relevancia.', sev: 'mayor' },
  ];
  return req.map((l, i) => ({ id: 'r' + i, label: l, sub: '', req: true })).concat(noReq.map((o, i) => ({ id: 'n' + i, label: o.label, sub: '', req: false, motivo: o.motivo, sev: o.sev })));
}

function bitacoraItems() {
  return [
    { id: 'b1', label: 'Hallazgos a las 24 h de las dos muestras', sub: '', req: true },
    { id: 'b2', label: 'Muestra elegida y por qué', sub: '', req: true },
    { id: 'b3', label: 'Por qué no continúas con la otra muestra', sub: '', req: true },
    { id: 'b4', label: 'Plan e insumos del día siguiente', sub: '', req: true },
    { id: 'b5', label: 'El informe final ya escrito, antes de terminar el estudio', sub: '', req: false, motivo: '(T-39) Presentar un resultado como definitivo antes del cierre validado del estudio.', sev: 'critico' },
    { id: 'b6', label: 'Impresiones sobre el docente', sub: '', req: false, motivo: 'La bitácora registra observaciones, resultados, decisiones y planificación del trabajo (Instrucciones PP3, punto 2).', sev: 'menor' },
  ];
}

function preguntasInforme(ctx) {
  const c = ctx.caso, p = c.prior, qs = [];
  const wr = (sev, msg) => ({ ok: false, sev, msg });
  if (p.tipo === 'lcr') qs.push({
    intro: `<p>${desc(p)}</p><p>${p.hallazgo}</p>`, pregunta: '¿Cómo informas el LCR?',
    options: [
      { label: 'Informe inmediato del Gram al clínico (aviso crítico simulado al docente) como resultado preliminar; identificación y antibiograma pendientes', ok: true },
      { label: 'Esperar la identificación y el antibiograma para informar todo junto', ...wr('critico', '(CR-04/CR-01) El Gram del LCR es un hallazgo crítico: se informa de inmediato y se entrega al docente el aviso. Retrasarlo es un error grave.') },
      { label: 'Informar “meningitis por Streptococcus pneumoniae” con el Gram', ...wr('critico', '(T-08/T-39) El Gram permite una orientación preliminar, no una identificación de especie; presentar un preliminar como definitivo es un error grave.') },
    ],
  });
  else if (p.tipo === 'hc') qs.push({
    intro: `<p>${desc(p)}</p><p>${p.hallazgo}</p>`, pregunta: '¿Cómo informas el hemocultivo?',
    options: [
      { label: 'Informe inmediato del Gram (cocos Gram positivos en racimos, número de frascos) como preliminar, con aviso crítico al docente; ID y antibiograma después', ok: true },
      { label: 'Informar “bacteriemia por S. aureus” sin identificación', ...wr('critico', '(HC-03/T-08) El Gram orienta (morfotipo y afinidad tintorial); la especie se informa solo con evidencia de identificación.') },
      { label: 'Descartarlo como contaminante porque son cocos Gram positivos', ...wr('critico', '(HC-06) Descartar como contaminante sin evaluar el conjunto de datos del caso (frascos positivos, catéter, fiebre) es un error grave.') },
    ],
  });
  else qs.push({
    intro: `<p>${desc(p)}</p><p>${p.hallazgo}</p>`, pregunta: '¿Qué debe contener el informe del urocultivo?',
    options: [
      { label: 'Recuento en UFC/mL, aislamiento identificado (preliminar hasta cerrar) y correlación con el tipo de muestra y los antecedentes', ok: true },
      { label: 'Solo “urocultivo positivo” con el nombre del microorganismo', ...wr('mayor', '(UR-04/UR-08) El informe lleva el recuento cuantitativo y la correlación entre recuento, aislamiento y tipo de muestra.') },
      { label: 'Aplicar el umbral de 100.000 UFC/mL a toda muestra sin considerar cómo se obtuvo', ...wr('critico', '(UR-06) El recuento se interpreta según obtención, crecimiento y antecedentes; no se aplica un umbral único.') },
    ],
  });
  qs.push({
    intro: `<p>La otra muestra (${c.otra.letra} · ${NOM[c.otra.tipo]}): ${c.otra.hallazgo}</p>`, pregunta: '¿Qué conducta y qué informas de la muestra que no continuaste?',
    options: [
      { label: c.noContinuar + ' Se informa como preliminar y no se emite un negativo.', ok: true },
      { label: 'La descarto e informo “negativa / sin infección” para cerrar el caso', ...wr('critico', '(T-39/T-31) No se emite negatividad antes del cierre validado del estudio ni se informa un negativo mientras puede haber un aislamiento sin estudiar.') },
      { label: 'Informo igualmente su antibiograma completo como si todo fuera del mismo agente', ...wr('mayor', '(T-35) El antibiograma de otra muestra o de la microbiota acompañante no se informa como si correspondiera al agente causal.') },
    ],
  });
  return qs;
}

export default {
  id: 'pp3',
  titulo: 'Práctica evaluada: muestras clínicas (PP3)',
  area: 'Microbiología',
  minutos: '15–20 min',
  color: '#2F6FA8',
  resumen: 'Recibe dos muestras, procésalas, decide a las 24 h con cuál continuar, pide insumos, completa la bitácora e informa. Con los descuentos de la pauta PP3.',
  fuente: 'Instrucciones y pautas de errores de la PP3 (UCEN) y Temas 8, 9 y 12 de Microbiología Diagnóstica. Versión 1: urocultivo, hemocultivo y LCR.',
  ordenTxt: 'dos muestras clínicas por estudiar',
  pasoResultado: 'decidir',
  pesos: { menor: 1, mayor: 3, critico: 6 },
  sevTxt: { critico: 'Grave (−6)', mayor: 'Moderado (−3)', menor: 'Leve (−1)' },
  sevPlural: { critico: 'Errores graves (−6 c/u)', mayor: 'Errores moderados (−3 c/u)', menor: 'Errores leves (−1 c/u)' },
  exigencia: 65,
  notaPauta: 'Puntaje práctico = 100 − descuentos (Instrucciones PP3, punto 5). En la PP3 real ese puntaje se suma al de la prueba teórico-práctica y la nota se calcula con 65 % de exigencia: aquí la nota es referencial. Asociar cada error a un código es aproximado.',

  teoria: [
    ['Cómo funciona la PP3', 'Recibes <b>dos muestras clínicas simuladas</b> con su orden. Tras las primeras <b>24 h de incubación</b> decides con cuál sigues (identificación y susceptibilidad) y <b>justificas tanto la que continúas como la que no</b>. Cada día llevas una <b>bitácora</b> y entregas una <b>hoja de insumos</b>: no hay pedidos adicionales ese día. El puntaje práctico es 100 menos los descuentos: <b>leve −1, moderado −3, grave −6</b>.'],
    ['Recepción de orina', 'Se rechaza orina con burbuja, con más de 1 h desde la toma sin refrigerar, con volumen &lt; 10 mL, sin trazabilidad (rótulo incompleto o erróneo), frasco no estéril o derramada. Procesar en 1 h (máx. 2 h a temperatura ambiente; si hay retraso, refrigerar a 4 °C hasta 24 h).'],
    ['Urocultivo', 'Siembra con asa calibrada: <b>1 µL → 1 colonia = 1.000 UFC/mL</b>; <b>10 µL → 1 colonia = 100 UFC/mL</b>. Agar sangre + MacConkey (o cromoagar), 24 h a 35-37 °C aerobio (si es negativo, extender a 48 h). Con ≥ 3 especies sin predominio de ninguna: polimicrobiano, solicitar nueva muestra. El recuento se interpreta según obtención, antecedentes y sedimento; no hay un umbral único.'],
    ['Hemocultivo', 'Antes del tratamiento antimicrobiano, 2 sets (4 frascos) por punciones separadas, sin extraer del catéter IV. <b>Nunca se refrigera</b>; incubar a 35 ± 2 °C (hasta 5 días en automatizado). <b>Positivo: Gram directo con informe inmediato</b> (morfotipo y afinidad tintorial), resiembra en agar sangre 5 %, MacConkey y/o chocolate 18-24 h, identificación y antibiograma, informe final.'],
    ['LCR', 'Meningitis aguda es <b>urgencia microbiológica</b>. Volumen &lt; 1 mL: no centrifugar; ≥ 1 mL: centrifugar a 1000 × g por 10-15 min. Siembra en agar sangre, chocolate, MacConkey (si el paciente es menor de 1 mes) y caldo BHI; <b>Gram con informe inmediato al clínico</b>; 35-37 °C con 5 % CO₂ por 18-24 h. Un Gram negativo <b>no excluye</b> infección: la positividad depende de la concentración (≤ 10³ UFC/mL: 25 %).'],
    ['Errores que más cuestan (grave −6)', 'Intercambiar o perder la identificación (T-03); medios o condiciones incorrectos (T-04, T-06); no entregar al docente el aviso de un resultado crítico (HC-04, CR-04); presentar un resultado preliminar como definitivo o emitir negatividad antes del cierre del estudio (T-39); informar un negativo cuando hay un aislamiento relevante sin estudiar (T-31).'],
  ],

  objetos: [
    { id: 'guantes', label: 'Guantes y bata', art: 'guantes' },
    { id: 'ordenes', label: 'Órdenes y muestras', art: 'informe' },
    { id: 'mesa', label: 'Mesón de siembra', art: 'medio' },
    { id: 'lectura', label: 'Placas a las 24 h', art: 'incubadora' },
    { id: 'insumos', label: 'Hoja de insumos', art: 'tabla' },
    { id: 'bitacora', label: 'Bitácora', art: 'calculadora' },
  ],

  nuevoCaso,

  resultadoHTML(ctx) {
    const c = ctx.caso;
    return `<div class="fb fb-ok"><b>Muestra que debías continuar:</b> ${c.prior.letra} · ${NOM[c.prior.tipo]}.<br>${c.razon}<br><b>La otra (${c.otra.letra} · ${NOM[c.otra.tipo]}):</b> ${c.noContinuar}${c.otra.defecto ? `<br><b>Defecto de recepción:</b> ${c.otra.defecto}.` : ''}</div>`;
  },

  pasos: [
    {
      id: 'epp', obj: 'guantes', titulo: 'Ponerse guantes y bata',
      instruccion: 'Los cultivos y las muestras son material potencialmente infeccioso: protección personal antes de empezar.',
      pista: 'Seguridad primero.',
      skippable: true,
      omit: { sev: 'critico', msg: '(T-26) Trabajaste con muestras y cultivos sin protección personal.' },
      widget: { type: 'tap', texto: 'Te pones la bata abrochada y guantes de procedimiento.', boton: 'Ponerme guantes y bata' },
    },
    {
      id: 'recepcion', obj: 'ordenes', titulo: 'Recepción y revisión de las muestras',
      instruccion: 'Revisa las dos muestras con sus antecedentes: decide si cada una se acepta o se rechaza.',
      pista: 'Trazabilidad, tiempo, volumen y obtención.',
      widget: {
        type: 'quiz',
        preguntas: ctx => [ctx.caso.A, ctx.caso.B].map(m => () => ({
          intro: `<p>${desc(m)}</p><p><b>Recepción:</b> ${m.defecto ? m.defecto[0].toUpperCase() + m.defecto.slice(1) + '.' : 'Rotulada con código y hora, en recipiente y condiciones adecuados.'}</p>`,
          pregunta: `¿Aceptas la muestra ${m.letra}?`,
          options: m.defecto ? [
            { label: 'Rechazarla y solicitar una muestra nueva', ok: true },
            { label: 'Aceptarla y procesarla igual', ok: false, sev: 'critico', msg: `(T-03/T-36) Esta muestra tiene un defecto de recepción (${m.defecto}) que invalida o compromete el resultado: se rechaza y se solicita una nueva.` },
          ] : [
            { label: 'Aceptarla y procesarla', ok: true },
            { label: 'Rechazarla por precaución', ok: false, sev: 'mayor', msg: 'Rechazar una muestra sin una causa de rechazo no corresponde: cumple los criterios de aceptación.' },
          ],
        })),
      },
    },
    {
      id: 'procesar', obj: 'mesa', titulo: 'Procesar las muestras',
      instruccion: 'Decide cómo procesas cada muestra (medios, método e incubación).',
      pista: 'Cada tipo de muestra tiene su propio procedimiento.',
      widget: { type: 'quiz', preguntas: ctx => [ctx.caso.A, ctx.caso.B].filter(m => !m.defecto).map(m => () => qProcesar(m)) },
    },
    {
      id: 'lectura', obj: 'lectura', titulo: 'Lectura a las 24 horas',
      instruccion: 'Revisa los hallazgos de las dos muestras tras 24 h de incubación.',
      pista: 'Lo que ves a las 24 h es la base de tu decisión.',
      widget: {
        type: 'tap',
        texto: ctx => `<div class="orden"><div>${desc(ctx.caso.A)}<br><small>${ctx.caso.A.hallazgo}</small></div><div>${desc(ctx.caso.B)}<br><small>${ctx.caso.B.hallazgo}</small></div></div>`,
        boton: 'Entendido: decidir con qué muestra continúo',
      },
    },
    {
      id: 'decidir', obj: 'lectura', titulo: 'Decidir con cuál continuar',
      instruccion: 'Elige la muestra que continuarás estudiando y justifica la decisión.',
      pista: 'Urgencia, hallazgos críticos y qué se puede o no concluir a las 24 h.',
      widget: {
        type: 'quiz',
        preguntas: [
          ctx => ({
            intro: `<div class="orden"><div>${desc(ctx.caso.A)}<br><small>${ctx.caso.A.hallazgo}</small></div><div>${desc(ctx.caso.B)}<br><small>${ctx.caso.B.hallazgo}</small></div></div>`,
            pregunta: '¿Con cuál muestra continúas (identificación y susceptibilidad)?',
            options: [ctx.caso.A, ctx.caso.B].map(m => m.prioritaria
              ? { label: `Continúo con la muestra ${m.letra} (${NOM[m.tipo]})`, ok: true }
              : { label: `Continúo con la muestra ${m.letra} (${NOM[m.tipo]})`, ok: false, sev: 'critico', msg: `(Instrucciones PP3, punto 1) La decisión no integra antecedentes y hallazgos. ${ctx.caso.razon}` }),
          }),
          ctx => ({
            pregunta: '¿Cuál es la justificación correcta?',
            options: [
              { label: ctx.caso.razon, ok: true },
              { label: 'Elijo la que tiene más colonias, porque hay más material para estudiar', ok: false, sev: 'mayor', msg: 'La elección se funda en la integración de antecedentes y hallazgos (urgencia, significación clínica), no en la cantidad de colonias.' },
              { label: 'Elijo la primera que recibí, para mantener el orden de trabajo', ok: false, sev: 'mayor', msg: 'Se espera una decisión razonada con criterio profesional, no por orden de llegada.' },
            ],
          }),
        ],
      },
    },
    {
      id: 'insumos', obj: 'insumos', titulo: 'Hoja de insumos del día siguiente',
      instruccion: 'Planifica la jornada y pide los insumos para continuar con la muestra elegida. No habrá pedidos adicionales ese día.',
      pista: 'Piensa en identificación y antibiograma de ese microorganismo.',
      skippable: true,
      omit: { sev: 'mayor', msg: '(T-10/Instrucciones PP3, punto 3) No entregaste la hoja de insumos: sin pedido no se puede trabajar y no hay solicitudes adicionales ese día.' },
      widget: { type: 'panel', msgFalta: l => '(T-10) Omitiste insumos pertinentes para el día siguiente (no hay pedidos adicionales): ' + l.join('; ') + '.', candidatos: ctx => candidatosInsumos(ctx) },
    },
    {
      id: 'bitacora', obj: 'bitacora', titulo: 'Bitácora individual',
      instruccion: 'Registra en la bitácora lo que corresponde.',
      pista: 'Observaciones, resultados, decisiones y planificación.',
      skippable: true,
      omit: { sev: 'mayor', msg: '(T-02) No completaste la bitácora: omitir un dato necesario para verificar el procedimiento.' },
      widget: { type: 'panel', msgFalta: l => '(T-02) Faltó registrar en la bitácora: ' + l.join('; ') + '.', candidatos: () => bitacoraItems() },
    },
    {
      id: 'informe', obj: 'bitacora', titulo: 'Informe',
      instruccion: 'Emite el informe de la muestra que estudiaste y define qué hacer con la otra.',
      pista: 'Preliminar no es definitivo; un negativo exige el cierre del estudio.',
      widget: { type: 'quiz', preguntas: ctx => preguntasInforme(ctx).map(q => () => q) },
    },
  ],
};
