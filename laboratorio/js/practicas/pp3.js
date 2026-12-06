/* Práctica: Simulación PP3 — muestras clínicas de Microbiología Diagnóstica.

   Reproduce el flujo de las "Instrucciones de la Prueba Práctica 3" (UCEN): recibir dos muestras
   con sus antecedentes, procesarlas, decidir a las 24 h con cuál continuar (y justificar por qué no
   con la otra), pedir los insumos del día siguiente sin poder pedir más, llevar la bitácora e
   informar. El puntaje parte en 100 y se descuentan los errores con la escala docente
   (leve −1, moderado −3, grave −6) y los códigos de las pautas "transversales" (T-xx) y
   "específicas" (HC, UR, CP, CR, HE, EX, FA).

   Fuentes (todas del curso, nada inventado):
   - PP3: Instrucciones, Pauta de errores transversales, Pauta de errores específicos, y el cálculo
     de la nota (punto 6 y 7 de las Instrucciones).
   - Tema 8 (ITU): rechazo de orina (burbuja, >1 h sin refrigerar, volumen <10 mL, rótulo
     incompleto), asa calibrada (1 µL: 1 colonia = 1.000 UFC/mL; 10 µL: 1 colonia = 100 UFC/mL),
     agar sangre + MacConkey/cromoagar, 24 h a 35-37 °C aerobio (negativo: extender a 48 h) y la
     tabla de interpretación (≥3 especies sin predominio = polimicrobiano, solicitar nueva muestra).
   - Tema 9 (sepsis): hemocultivo (nunca refrigerar, 35 ± 2 °C, 5 días automatizado; positivo: Gram
     directo con informe inmediato, resiembra en agar sangre 5 %, MacConkey y/o chocolate 18-24 h;
     no extraer de catéter IV).
   - Tema 11 (respiratorio): faringitis (tórula de amígdalas y pared posterior, medio de Stuart; agar
     sangre de cordero 5 % con incisión, 24 h a 35 ± 2 °C aerobio; Gram; informe solo de patógenos);
     expectoración (mucopurulenta, no saliva; 2 h a temperatura ambiente; calidad por Gram con
     Murray y Washington —aceptables los grupos 4-6— o índice de Bartlett; no se aplica si se sospechan
     micobacterias, hongos, Legionella o virus, ni en neutropenia).
   - Tema 12 (meningitis): LCR urgencia; <1 mL no se centrifuga, ≥1 mL 1000 × g 10-15 min; agar
     sangre, chocolate, MacConkey solo si <1 mes, caldo BHI; Gram con informe inmediato; 35-37 °C
     con 5 % CO₂ por 18-24 h; el Gram no siempre es positivo (≤10³ UFC/mL: 25 %).
   - Tema 13 (piel y tejidos blandos): herida con 2 hisopos de dacrón, nylon o rayón (uno al medio de
     transporte y otro para el extendido); no usar hisopos de algodón; agar sangre, chocolate,
     MacConkey y caldo de enriquecimiento; muestras no invasivas 48 h.
   - Tema 14 (entéricas): coprocultivo en recipiente estéril de boca ancha, no heces mezcladas con
     orina o agua; hisopo rectal solo con medio de transporte; MacConkey, XLD, TCBS, SS (+ MacConkey
     sorbitol en menores de 10 años); los patotipos de E. coli se informan con detección de factores
     de virulencia.
   - Tema 2 (cocos Gram +): cefoxitina como marcador de SARM, D-test; caso del LCR con optoquina:
     el tamizaje con oxacilina no sirve en LCR y la CIM es obligatoria.

   Códigos: cada error cita el código más cercano de la pauta; cuando la pauta no tiene un código
   propio, el mensaje lo dice. La escala de conversión a nota de la PP3 real no está en los documentos:
   la calculadora del final usa la escala lineal habitual (4,0 al 65 % del puntaje máximo) y lo
   advierte. Casos simulados, no reales. */

const NOMBRES = ['Camila Rojas', 'Javiera Muñoz', 'Valentina Soto', 'Fernanda Díaz', 'Catalina Pérez',
  'Matías González', 'Benjamín Silva', 'Joaquín Contreras', 'Tomás Morales', 'Diego Araya',
  'Rosa Fuentes', 'Pedro Vargas', 'Elena Castro', 'Luis Reyes', 'Ana Espinoza', 'Jorge Tapia'];
const ri = (a, b) => Math.floor(a + Math.random() * (b - a + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const fmt = n => n.toLocaleString('es-CL');
const NOM = { lcr: 'Líquido cefalorraquídeo', hc: 'Hemocultivo', ur: 'Urocultivo', he: 'Cultivo de secreción de herida', ex: 'Cultivo de expectoración', fa: 'Cultivo faríngeo', cp: 'Coprocultivo' };

/* ---------- Muestras (cada una con antecedentes y hallazgos a las 24 h) ---------- */
function muestraLCR(neonato) {
  const vol = pick([0.8, 2.5]);
  const gram = neonato ? 'bacilos Gram negativos con abundantes polimorfonucleares' : 'diplococos Gram positivos con abundantes polimorfonucleares';
  return {
    tipo: 'lcr', vol, neonato, grupo: neonato ? 'bgn' : 'neumo',
    antecedentes: neonato ? `Recién nacido de ${ri(10, 24)} días: irritabilidad, rechazo alimentario, fiebre. LCR por punción lumbar (${vol.toString().replace('.', ',')} mL).` : `Lactante de ${ri(7, 14)} meses: fiebre alta, irritabilidad extrema, rigidez de nuca. LCR por punción lumbar (${vol.toString().replace('.', ',')} mL).`,
    hallazgo: `Gram directo (informado al ingreso): ${gram}. Cultivo a 24 h: desarrollo en agar sangre${neonato ? ' y MacConkey' : ' y chocolate'}.`,
  };
}
function muestraHCpos() {
  const frascos = pick(['2 de 4 frascos', '3 de 4 frascos']);
  return { tipo: 'hc', grupo: 'staph', antecedentes: 'Adulto con catéter venoso central, fiebre de 39 °C y escalofríos. 2 sets (4 frascos) por 2 punciones separadas, antes de antibióticos.', hallazgo: `Señal positiva en ${frascos}. Gram directo: cocos Gram positivos en racimos. Resiembra a 24 h con desarrollo en agar sangre.` };
}
function muestraHCneg() {
  return { tipo: 'hc', antecedentes: `Adulto hospitalizado con fiebre de ${ri(38, 39)},${ri(0, 9)} °C. 2 sets (4 frascos) por 2 punciones separadas, antes de antibióticos.`, hallazgo: 'Sin señal de crecimiento en los 4 frascos a las 24 h (el sistema automatizado sigue incubando).' };
}
function muestraURpoli() {
  const cfu = pick([100000, 120000, 150000]);
  return { tipo: 'ur', antecedentes: `Mujer de ${ri(30, 60)} años asintomática, control. Orina de segundo chorro.`, hallazgo: `Recuento ${fmt(cfu)} UFC/mL con 3 morfotipos distintos, sin predominio de ninguno. Sedimento sin hallazgos relevantes.` };
}
function muestraURneg() {
  return { tipo: 'ur', antecedentes: 'Paciente ambulatoria sin síntomas urinarios, examen de rutina. Orina de segundo chorro.', hallazgo: 'Sin desarrollo a las 24 h (se extiende la incubación a 48 h).' };
}
function muestraURpos() {
  const cfu = pick([100000, 150000, 200000]);
  return { tipo: 'ur', grupo: 'bgn', antecedentes: `Mujer de ${ri(65, 85)} años hospitalizada con sonda urinaria permanente, fiebre y sedimento patológico. Orina tomada de la sonda.`, hallazgo: `Recuento ${fmt(cfu)} UFC/mL de un solo morfotipo (bacilo Gram negativo).` };
}
function muestraHerida() {
  return { tipo: 'he', grupo: 'staph', antecedentes: `Hombre de ${ri(25, 55)} años con absceso en el muslo: calor, dolor, rubor y secreción serosopurulenta. Se tomó del fondo de la herida con dos hisopos de dacrón (uno al medio de transporte y otro para el extendido).`, hallazgo: 'Gram del extendido: abundantes polimorfonucleares y cocos Gram positivos en racimos. Cultivo a 24 h: desarrollo abundante de un mismo morfotipo en agar sangre.' };
}
function muestraEsputoBueno() {
  return { tipo: 'ex', grupo: 'neumo', antecedentes: `Hombre de ${ri(55, 80)} años con tos productiva, fiebre y disnea. Primera expectoración de la mañana, mucopurulenta, recibida dentro de 2 h.`, hallazgo: 'Gram de calidad: > 25 leucocitos y < 10 células epiteliales escamosas por campo (grupo 5 de Murray y Washington), con diplococos Gram positivos. Cultivo a 24 h: colonias alfa-hemolíticas predominantes.' };
}
function muestraFaringe() {
  return { tipo: 'fa', grupo: 'pyo', antecedentes: `Niño de ${ri(6, 12)} años con odinofagia, fiebre y exudado amigdalino. Tórula de ambas amígdalas y pared posterior, en medio de Stuart.`, hallazgo: 'Gram: cocos Gram positivos en cadenas entre microbiota habitual. Agar sangre de cordero 5 % con incisión: colonias con beta-hemólisis profunda a las 24 h.' };
}
function muestraFaringeMicrobiota() {
  return { tipo: 'fa', antecedentes: `Adulto de ${ri(25, 50)} años con odinofagia leve. Tórula de amígdalas y pared posterior, en medio de Stuart.`, hallazgo: 'Gram con morfotipos variados en equilibrio. Agar sangre de cordero 5 % con incisión: solo desarrollo de microbiota habitual a las 24 h.' };
}
function muestraCoproculivo() {
  return { tipo: 'cp', antecedentes: `Lactante de ${ri(8, 20)} meses con diarrea acuosa y fiebre. Deposición en frasco estéril de boca ancha.`, hallazgo: 'Medios selectivos sembrados; a las 24 h solo desarrollo de microbiota intestinal, sin aislamiento relevante definido.' };
}
function muestraEsputoExcepcion() {
  return { tipo: 'ex', excepcion: true, antecedentes: `Hombre de ${ri(40, 70)} años con tos de semanas de evolución. Expectoración mucopurulenta recibida dentro de 2 h. La solicitud es búsqueda de micobacterias. Gram con > 25 células epiteliales y < 10 leucocitos (grupo 1 de Murray y Washington).`, hallazgo: 'Estudio dirigido (búsqueda de micobacterias) en curso: no hay resultado a las 24 h.' };
}

/* Escenarios: la muestra prioritaria y la que no se continúa (con la regla del curso que lo respalda). */
const ESCENARIOS = [
  { prior: () => muestraLCR(false), otra: muestraURpoli, razon: () => 'La meningitis es una urgencia médica y el Gram del LCR ya mostró microorganismos y polimorfonucleares; el urocultivo, en cambio, tiene ≥ 3 morfotipos sin predominio (polimicrobiano), cuya conducta del curso es solicitar una nueva muestra.', noContinuar: 'El urocultivo polimicrobiano (≥ 3 especies sin predominio) no se estudia: se solicita una nueva muestra.' },
  { prior: () => muestraLCR(true), otra: muestraHCneg, razon: () => 'Meningitis neonatal con Gram y cultivo ya positivos: es el hallazgo crítico. El hemocultivo sin señal a las 24 h sigue incubando (en el sistema automatizado hasta 5 días) y no se puede informar negativo todavía.', noContinuar: 'El hemocultivo sin señal queda incubando: no se emite un negativo hasta el cierre validado del estudio.' },
  { prior: muestraHCpos, otra: muestraURneg, razon: () => 'El hemocultivo con señal positiva y Gram de cocos Gram positivos en racimos es un hallazgo crítico; el urocultivo sin desarrollo a 24 h simplemente se extiende a 48 h.', noContinuar: 'El urocultivo sin desarrollo se extiende a 48 h: no se informa negativo antes de completar la incubación.' },
  { prior: muestraURpos, otra: muestraHCneg, razon: () => 'Urocultivo con 100.000 UFC/mL de un solo agente en una paciente sintomática con sonda: corresponde identificar y estudiar susceptibilidad. El hemocultivo sin señal a las 24 h sigue incubando y no permite concluir.', noContinuar: 'El hemocultivo sin señal queda incubando; un negativo solo se emite al cierre del estudio.' },
  { prior: muestraHerida, otra: muestraEsputoMala, defectoFijo: true, razon: () => 'La herida muestra un aislamiento relevante (morfotipo único con polimorfonucleares) que no se puede dar por microbiota; la expectoración no cumple el control de calidad y se rechaza.', noContinuar: 'Se rechazó la expectoración porque el Gram muestra una muestra de saliva y no de vías respiratorias bajas; se solicita una nueva.' },
  { prior: muestraFaringe, otra: muestraCoproculivo, defectoFijo: true, razon: () => 'El cultivo faríngeo tiene beta-hemólisis profunda con cocos Gram positivos en cadenas: requiere identificación confirmatoria. El coprocultivo se rechazó en la recepción por un defecto de la muestra.', noContinuar: 'El coprocultivo se rechazó en la recepción y se solicita una nueva muestra.' },
  { prior: muestraHerida, otra: muestraFaringeMicrobiota, razon: () => 'La herida tiene un aislamiento relevante; el cultivo faríngeo solo tiene microbiota habitual, que no se estudia ni se informa con antibiograma.', noContinuar: 'El cultivo faríngeo con solo microbiota habitual se informa “desarrollo de microbiota habitual”, sin antibiograma de microbiota.' },
  { prior: muestraEsputoBueno, otra: muestraURneg, razon: () => 'La expectoración es de buena calidad (grupo 5) con diplococos Gram positivos y colonias predominantes: corresponde identificar y estudiar susceptibilidad; el urocultivo sin desarrollo a 24 h se extiende a 48 h.', noContinuar: 'El urocultivo sin desarrollo se extiende a 48 h: no se informa negativo antes de completar la incubación.' },
  { prior: () => muestraLCR(false), otra: muestraEsputoExcepcion, razon: () => 'El Gram del LCR ya mostró microorganismos y polimorfonucleares: es urgente. La expectoración tiene un estudio dirigido (micobacterias) que sigue en curso.', noContinuar: 'El estudio dirigido de la expectoración sigue en curso: no se emite un negativo antes del cierre (no se puede descartar lo que no se terminó de buscar).' },
];
function muestraEsputoMala() {
  return { tipo: 'ex', grupo: 'neumo', antecedentes: `Hombre de ${ri(50, 80)} años con tos. Muestra recibida dentro de 2 h.`, hallazgo: '', mala: true };
}

function defectos(m) {
  const d = {
    ur: ['llegó a las 3 horas de la toma, sin refrigerar', 'volumen de 6 mL', 'rótulo con nombre pero sin código ni hora'],
    hc: ['rótulo incompleto (sin hora de extracción)', 'sangre extraída a través del catéter IV'],
    lcr: ['rótulo incompleto (sin código)'],
    he: ['hisopo de algodón con palo de madera', 'rótulo incompleto (sin código)'],
    ex: ['aspecto de saliva (no mucopurulenta); Gram con > 25 células epiteliales escamosas y < 10 leucocitos (grupo 1 de Murray y Washington)'],
    fa: ['rótulo incompleto (sin código)'],
    cp: ['heces mezcladas con orina', 'hisopo rectal seco, sin medio de transporte'],
  };
  return m.mala ? d.ex[0] : pick(d[m.tipo]);
}
const codigoDefecto = d => /rótulo/.test(d) ? '(T-03) ' : /Murray/.test(d) ? '(EX-01) ' : '';

function nuevoCaso(modo) {
  const esc = pick(ESCENARIOS), prior = esc.prior(), otra = esc.otra();
  const hombre = Math.random() < 0.5;
  const nombre = pick(NOMBRES.filter(n => hombre === /^(Matías|Benjamín|Joaquín|Tomás|Diego|Pedro|Luis|Jorge)/.test(n)));
  let noContinuar = esc.noContinuar;
  const conDefecto = esc.defectoFijo || (!otra.excepcion && Math.random() < 0.28);
  if (conDefecto) {
    otra.defecto = defectos(otra);
    otra.hallazgo = `Rechazada en la recepción (${otra.defecto}); se solicita una muestra nueva. No se procesó.`;
    if (!esc.defectoFijo) noContinuar = `Se rechazó en la recepción (${otra.defecto}) y se solicita una nueva muestra: no hay hallazgos que informar.`;
  }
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
  const intro = `<p>${desc(m)}</p>`;
  if (m.tipo === 'ur') {
    const asa = m.asa || (m.asa = pick([1, 10])), f = asa === 1 ? 1000 : 100;
    return {
      intro: `${intro}<p>Asa calibrada disponible: <b>${asa} µL</b> (${asa === 1 ? '0,001' : '0,01'} mL).</p>`,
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
      intro, pregunta: `El volumen de LCR es ${v} mL. ¿Cómo procesas?`,
      options: [
        { label: `${cent ? 'Centrifugar a 1000 × g por 10-15 min y sembrar el sedimento' : 'No centrifugar (volumen < 1 mL) y sembrar directo'} en ${medios}; Gram con informe inmediato; incubar a 35-37 °C con 5 % CO₂ por 18-24 h`, ok: true },
        { label: `${cent ? 'No centrifugar' : 'Centrifugar a 1000 × g por 10-15 min'} y sembrar en ${medios}; Gram con informe inmediato; 35-37 °C con 5 % CO₂`, ...wr('mayor', cent ? 'Con volumen ≥ 1 mL el LCR se centrifuga a 1000 × g por 10-15 min y se siembra el sedimento.' : 'Con volumen < 1 mL no se debe centrifugar: se siembra directamente.') },
        { label: `Sembrar en ${medios} e incubar en aerobiosis sin CO₂; hacer el Gram después de leer el cultivo`, ...wr('critico', '(T-06, CR-01) El Gram del LCR se hace desde el ingreso con informe inmediato al clínico, y se incuba a 35-37 °C con 5 % de CO₂ por 18-24 h; retrasar el Gram es retrasar un hallazgo crítico.') },
      ],
    };
  }
  if (m.tipo === 'hc') return {
    intro, pregunta: '¿Cómo manejas el hemocultivo?',
    options: [
      { label: 'Mantener a temperatura ambiente, incubar a 35 ± 2 °C y, si hay señal positiva, hacer Gram directo con informe inmediato y resembrar en agar sangre, MacConkey y/o chocolate (18-24 h)', ok: true },
      { label: 'Refrigerar los frascos a 4 °C mientras se espera la señal, para conservarlos', ...wr('critico', '(T-06, aproximado) Los hemocultivos NUNCA se refrigeran: se mantienen a temperatura ambiente y se incuban a 35 ± 2 °C.') },
      { label: 'Esperar la resiembra a las 24 h para hacer el Gram', ...wr('critico', '(HC-01) Con un frasco positivo el Gram directo se hace de inmediato y se informa al instante, sea positivo o negativo; retrasar la evaluación de una señal positiva es un error grave.') },
    ],
  };
  if (m.tipo === 'he') return {
    intro, pregunta: '¿Cómo procesas la secreción de herida?',
    options: [
      { label: 'Extendido con el segundo hisopo para el Gram (registrando los hallazgos), y siembra en agar sangre, chocolate, MacConkey y caldo de enriquecimiento a 35 °C (MacConkey en aire; no invasivas: 48 h)', ok: true },
      { label: 'Sembrar sin hacer Gram: se identifica por el cultivo', ...wr('mayor', '(HE-01) El Gram es exigido y sus hallazgos relevantes (polimorfonucleares, morfotipos) se registran para la correlación con el cultivo.') },
      { label: 'Sembrar solo en agar sangre, porque en las heridas crecen cocos Gram positivos', ...wr('critico', '(T-04) Se usan agar sangre, chocolate, MacConkey y caldo de enriquecimiento; omitir medios requeridos compromete la recuperación (los medios pueden variar según el patógeno sospechado).') },
    ],
  };
  if (m.tipo === 'ex') return {
    intro, pregunta: '¿Qué haces antes de cultivar la expectoración?',
    options: [
      { label: 'Evaluar la calidad con el Gram (Murray y Washington: aceptables los grupos 4-6) o índice de Bartlett, y cultivar solo si cumple (salvo las excepciones del estudio solicitado)', ok: true },
      { label: 'Cultivarla directamente: la calidad se evalúa en el informe', ...wr('critico', '(EX-01) Omitir la evaluación de calidad prevista y validar un resultado comprometido por la muestra (p. ej. saliva con células epiteliales) es un error grave.') },
      { label: 'Rechazarla siempre que el Gram tenga muchas células epiteliales, sea cual sea el estudio pedido', ...wr('critico', '(EX-02) Rechazar automáticamente sin considerar las excepciones: la graduación no se aplica si se sospechan micobacterias, hongos, Legionella o virus, ni en neutropenia.') },
    ],
  };
  if (m.tipo === 'fa') return {
    intro, pregunta: '¿Cómo procesas el cultivo faríngeo?',
    options: [
      { label: 'Gram del exudado y siembra en agar sangre de cordero 5 % con incisión; 24 h a 35 ± 2 °C en aerobiosis', ok: true },
      { label: 'Sembrar solo en agar MacConkey para ver si hay bacilos Gram negativos', ...wr('critico', '(T-04) El cultivo faríngeo se siembra en agar sangre de cordero 5 % con incisión para observar la hemólisis profunda; un medio incompatible compromete la búsqueda.') },
      { label: 'Usar solo el Gram para confirmar o excluir la infección buscada', ...wr('critico', '(FA-03) El Gram solo muestra morfotipos y equilibrio de la microbiota: no confirma ni excluye la infección buscada.') },
    ],
  };
  const menor = m.menor10 = m.menor10 === undefined ? Math.random() < 0.5 : m.menor10;
  return {
    intro: `${intro}<p>Paciente ${menor ? 'menor' : 'mayor'} de 10 años.</p>`, pregunta: '¿Qué siembras en el coprocultivo?',
    options: [
      { label: `Medios altamente selectivos: MacConkey, XLD, TCBS y SS${menor ? ' y MacConkey sorbitol (menor de 10 años)' : ''}`, ok: true },
      { label: `Solo agar sangre y MacConkey: son los medios de rutina${menor ? '' : ' y MacConkey sorbitol'}`, ...wr('critico', '(T-04) La materia fecal tiene alta carga de microbiota normal: se requieren medios altamente selectivos (MacConkey, XLD, TCBS, SS; MacConkey sorbitol en menores de 10 años).') },
      { label: 'Sembrar sin medios selectivos: la experiencia del analista basta para distinguir los patógenos', ...wr('critico', '(T-04) Se necesitan medios altamente selectivos además de la experiencia profesional.') },
    ],
  };
}

/* ---- Estudio de identificación y susceptibilidad de la muestra que continúa ---- */
function qEstudio(ctx) {
  const p = ctx.caso.prior, wr = (sev, msg) => ({ ok: false, sev, msg });
  const g = p.grupo, intro = `<p>${desc(p)}</p><p>${p.hallazgo}</p>`;
  if (p.tipo === 'lcr' && g === 'neumo') return {
    intro: `${intro}<p>Identificación: solubilidad en bilis positiva y optoquina susceptible (diplococos Gram positivos, colonias alfa-hemolíticas). Tamizaje con disco de oxacilina de 1 µg: halo de 13 mm.</p>`,
    pregunta: '¿Cómo estudias la susceptibilidad a penicilina?',
    options: [
      { label: 'No valido el tamizaje con oxacilina por ser LCR: determino la CIM y la interpreto con los puntos de corte para meningitis', ok: true },
      { label: 'El halo de 13 mm lo informo como sensible a penicilina, porque no hubo crecimiento junto al disco', ...wr('critico', '(CR-07) Con halo < 20 mm hay sospecha de resistencia y, al ser LCR, el tamizaje con oxacilina queda invalidado: se requiere CIM.') },
      { label: 'Determino la CIM pero la interpreto con los puntos de corte de infecciones no meníngeas', ...wr('critico', '(CR-06) Para LCR corresponde interpretar con puntos de corte de meningitis, no los no meníngeos.') },
    ],
  };
  if (p.tipo === 'lcr') return {
    intro, pregunta: '¿Cómo continúas el estudio del LCR neonatal?',
    options: [
      { label: 'Identificar el bacilo Gram negativo y estudiar su susceptibilidad interpretando con criterios de meningitis (urgente, con aviso crítico al docente)', ok: true },
      { label: 'Descartar infección porque el Gram directo es solo orientativo', ok: false, sev: 'critico', msg: '(CR-08) Un Gram aislado no excluye infección ni la confirma; el estudio se completa con identificación y susceptibilidad.' },
      { label: 'Interpretar la susceptibilidad con los puntos de corte no meníngeos, que son los de uso habitual', ok: false, sev: 'critico', msg: '(CR-06) Para LCR corresponde una interpretación para meningitis.' },
    ],
  };
  if (g === 'staph') return {
    intro, pregunta: '¿Cómo estudias este aislamiento?',
    options: [
      { label: 'Catalasa y coagulasa para identificar; antibiograma con cefoxitina 30 µg como marcador de resistencia a meticilina, vancomicina por CIM, y D-test si eritromicina es R y clindamicina S', ok: true },
      { label: 'Informar Staphylococcus aureus solo por la morfología en racimos', ...wr('critico', '(T-08) Informar especie sin evidencia suficiente: la identificación requiere pruebas (catalasa, coagulasa...).') },
      { label: 'Probar vancomicina por difusión en disco', ...wr('critico', '(T-13) El disco de vancomicina no diferencia sensibles de intermedios en Staphylococcus (CLSI): la vancomicina se determina por CIM.') },
    ],
  };
  if (g === 'bgn') return {
    intro, pregunta: '¿Cómo continúas el estudio?',
    options: [
      { label: 'Identificar el bacilo Gram negativo y estudiar su susceptibilidad solo del agente causal; informar el recuento y correlacionarlo con la muestra', ok: true },
      { label: 'Estudiar la susceptibilidad de toda la microbiota acompañante para completar el informe', ...wr('mayor', '(T-34) Solicitar o informar antibiograma de microbiota sin justificar su relevancia.') },
      { label: 'Informar solo “bacilo Gram negativo” sin identificar ni estudiar susceptibilidad', ...wr('critico', '(T-40) Omitir un estudio complementario y necesario para resolver el caso.') },
    ],
  };
  if (g === 'neumo') return {
    intro, pregunta: '¿Cómo continúas el estudio?',
    options: [
      { label: 'Identificar el agente predominante (diplococos Gram positivos alfa-hemolíticos: solubilidad en bilis, optoquina) y estudiar su susceptibilidad', ok: true },
      { label: 'Informar neumococo solo por el Gram', ...wr('critico', '(T-08) Informar especie sin evidencia suficiente: el Gram orienta, no identifica.') },
      { label: 'Considerar todo lo que crece como microbiota oral y no estudiar nada', ...wr('critico', '(T-38) No reconocer colonias sospechosas relevantes entre la microbiota acompañante.') },
    ],
  };
  return {
    intro, pregunta: '¿Cómo continúas el estudio del cultivo faríngeo?',
    options: [
      { label: 'Identificación confirmatoria del estreptococo beta-hemolítico (no basta la hemólisis ni una prueba presuntiva); sin antibiograma completo automático, solo si corresponde', ok: true },
      { label: 'Informar Streptococcus pyogenes por la beta-hemólisis en agar sangre', ...wr('critico', '(FA-01) Identificar S. pyogenes basándose solo en hemólisis o una prueba presuntiva es un error grave.') },
      { label: 'Hacer antibiograma completo con panel de Gram negativos, por sistema', ...wr('mayor', '(T-34) No se exige automáticamente antibiograma completo ni pruebas de resistencia sin indicación.') },
    ],
  };
}

/* ---- Insumos para el día siguiente según la muestra que continúa ---- */
function candidatosInsumos(ctx) {
  const p = ctx.caso.prior, g = p.grupo, req = [];
  if (g === 'staph') req.push('Placas de agar Mueller-Hinton', 'Estándar 0,5 McFarland y suero fisiológico estéril', 'Discos del panel para Staphylococcus (cefoxitina, eritromicina, clindamicina...)', 'Pruebas de catalasa y coagulasa');
  else if (g === 'bgn') req.push('Placas de agar Mueller-Hinton', 'Estándar 0,5 McFarland y suero fisiológico estéril', 'Discos del panel para bacilos Gram negativos', 'Prueba de oxidasa');
  else if (g === 'neumo') req.push('Placas de agar Mueller-Hinton con sangre de cordero 5 %', 'Estándar 0,5 McFarland y suero fisiológico estéril', 'Disco de optoquina y reactivo de solubilidad en bilis', p.tipo === 'lcr' ? 'Tiras o placas para CIM (el tamizaje con oxacilina no vale en LCR)' : 'Disco de oxacilina de 1 µg');
  else req.push('Agar sangre de cordero 5 %', 'Pruebas de identificación confirmatoria del estreptococo beta-hemolítico');
  const noReq = [
    { label: 'Frascos de hemocultivo nuevos', motivo: 'Pediste frascos de hemocultivo nuevos que el estudio del día siguiente no usa: cada pedido debe fundamentarse en el caso.', sev: 'menor' },
    { label: 'Antibiograma de la microbiota acompañante', motivo: '(T-34) Solicitar antibiograma de microbiota sin justificar su relevancia.', sev: 'mayor' },
  ];
  if (g === 'staph') noReq.push({ label: 'Discos de vancomicina para el antibiograma por difusión', motivo: '(T-13) El disco de vancomicina no diferencia sensibles de intermedios en Staphylococcus (CLSI): la vancomicina se determina por CIM.', sev: 'critico' });
  if (g === 'pyo') noReq.push({ label: 'Placas de Mueller-Hinton y discos para un antibiograma completo', motivo: 'No se exige automáticamente antibiograma completo ni pruebas de resistencia en el cultivo faríngeo sin indicación.', sev: 'mayor' });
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
  const intro = `<p>${desc(p)}</p><p>${p.hallazgo}</p>`;
  if (p.tipo === 'lcr') qs.push({
    intro, pregunta: '¿Cómo informas el LCR?',
    options: [
      { label: 'Informe inmediato del Gram al clínico (aviso crítico simulado al docente) como resultado preliminar; identificación y antibiograma pendientes', ok: true },
      { label: 'Esperar la identificación y el antibiograma para informar todo junto', ...wr('critico', '(CR-04, CR-01) El Gram del LCR es un hallazgo crítico: se informa de inmediato y se entrega al docente el aviso. Retrasarlo es un error grave.') },
      { label: 'Informar “meningitis por Streptococcus pneumoniae” con el Gram', ...wr('critico', '(T-08, T-39) El Gram permite una orientación preliminar, no una identificación de especie; presentar un preliminar como definitivo es un error grave.') },
    ],
  });
  else if (p.tipo === 'hc') qs.push({
    intro, pregunta: '¿Cómo informas el hemocultivo?',
    options: [
      { label: 'Informe inmediato del Gram (cocos Gram positivos en racimos, número de frascos) como preliminar, con aviso crítico al docente; ID y antibiograma después', ok: true },
      { label: 'Informar “bacteriemia por S. aureus” sin identificación', ...wr('critico', '(T-08) El Gram orienta (morfotipo y afinidad tintorial); la especie se informa solo con evidencia de identificación.') },
      { label: 'Descartarlo como contaminante porque son cocos Gram positivos', ...wr('critico', '(HC-06) Descartar como contaminante sin evaluar el conjunto de datos del caso (frascos positivos, catéter, fiebre) es un error grave.') },
    ],
  });
  else if (p.tipo === 'ur') qs.push({
    intro, pregunta: '¿Qué debe contener el informe del urocultivo?',
    options: [
      { label: 'Recuento en UFC/mL, aislamiento identificado (preliminar hasta cerrar) y correlación con el tipo de muestra y los antecedentes', ok: true },
      { label: 'Solo “urocultivo positivo” con el nombre del microorganismo', ...wr('mayor', '(UR-04, UR-08) El informe lleva el recuento cuantitativo y la correlación entre recuento, aislamiento y tipo de muestra.') },
      { label: 'Aplicar el umbral de 100.000 UFC/mL a toda muestra sin considerar cómo se obtuvo', ...wr('critico', 'El recuento se interpreta según obtención, crecimiento y antecedentes; no se aplica un umbral único (criterio de la pauta de urocultivo; el error afín es UR-06).') },
    ],
  });
  else if (p.tipo === 'he') qs.push({
    intro, pregunta: '¿Cómo informas la secreción de herida?',
    options: [
      { label: 'Informe del Gram (polimorfonucleares y cocos Gram positivos en racimos) como preliminar; identificación y antibiograma del aislamiento relevante pendientes', ok: true },
      { label: 'No informar el aislamiento: es microbiota de la piel', ...wr('critico', '(HE-02) Omitir un aislamiento relevante por considerarlo microbiota sin valorar el caso (absceso con polimorfonucleares y un morfotipo predominante) es un error grave.') },
      { label: 'Informar solo el cultivo y omitir los hallazgos del Gram', ...wr('mayor', '(HE-01) El Gram exigido y sus hallazgos relevantes se registran para la correlación con el cultivo.') },
    ],
  });
  else if (p.tipo === 'ex') qs.push({
    intro, pregunta: '¿Cómo informas la expectoración?',
    options: [
      { label: 'Informar la calidad de la muestra (grupo de Murray y Washington), el agente predominante identificado y su susceptibilidad; lo preliminar como preliminar', ok: true },
      { label: 'Informar el cultivo sin mencionar la calidad de la muestra', ...wr('critico', '(EX-01) Omitir la evaluación de calidad prevista y validar un resultado comprometido por la muestra.') },
      { label: 'Informar “neumonía neumocócica confirmada” con el Gram', ...wr('critico', '(T-08, T-36) El Gram orienta; no identifica la especie ni establece causalidad sin evaluar colonización y limitaciones clínicas.') },
    ],
  });
  else qs.push({
    intro, pregunta: '¿Cómo informas el cultivo faríngeo?',
    options: [
      { label: 'Informar solo el patógeno, identificado de forma confirmatoria, en la cantidad de desarrollo observada, sin afirmar por sí solo si es infección o portación', ok: true },
      { label: 'Informar “infección por S. pyogenes”: un cultivo faríngeo positivo distingue infección de portación', ...wr('critico', '(FA-04) Un cultivo faríngeo positivo no distingue por sí solo infección de portación.') },
      { label: 'Informar todo lo que creció, incluida la microbiota habitual, con su antibiograma', ...wr('critico', '(T-35) El antibiograma de la microbiota acompañante no se informa como si correspondiera al agente causal; el informe incluye solo el o los patógenos.') },
    ],
  });
  qs.push({
    intro: `<p>La otra muestra (${c.otra.letra} · ${NOM[c.otra.tipo]}): ${c.otra.hallazgo}</p>`, pregunta: '¿Qué conducta y qué informas de la muestra que no continuaste?',
    options: [
      { label: c.noContinuar + ' Se informa como preliminar y no se emite un negativo.', ok: true },
      { label: 'La descarto e informo “negativa / sin infección” para cerrar el caso', ...wr('critico', '(T-39, T-31) No se emite negatividad antes del cierre validado del estudio ni se informa un negativo mientras puede haber un aislamiento sin estudiar.') },
      { label: 'Informo igualmente su antibiograma completo como si todo fuera del mismo agente', ...wr('mayor', '(T-35) El antibiograma de otra muestra o de la microbiota acompañante no se informa como si correspondiera al agente causal.') },
    ],
  });
  return qs;
}

/* ---- Cálculo de la nota real de la PP3 (Instrucciones, puntos 5-7) ---- */
function notaDe(puntos, maximo) {
  const ex = 0.65 * maximo;
  return puntos >= ex ? 4 + 3 * (puntos - ex) / (maximo - ex) : 1 + 3 * puntos / ex;
}
const nf = n => (Math.round(n * 10) / 10).toFixed(1).replace('.', ',');

export default {
  id: 'pp3',
  titulo: 'Práctica evaluada: muestras clínicas (PP3)',
  area: 'Microbiología',
  minutos: '15–20 min',
  color: '#2F6FA8',
  resumen: 'Recibe dos muestras (orina, sangre, LCR, herida, expectoración, faringe o heces), procésalas, decide a las 24 h con cuál continuar, pide insumos, completa la bitácora e informa. Con los descuentos de la pauta PP3.',
  fuente: 'Instrucciones y pautas de errores de la PP3 (UCEN) y Temas 2, 8, 9, 11, 12, 13 y 14 de Microbiología Diagnóstica. Casos simulados.',
  ordenTxt: 'dos muestras clínicas por estudiar',
  pasoResultado: 'decidir',
  pesos: { menor: 1, mayor: 3, critico: 6 },
  sevTxt: { critico: 'Grave (−6)', mayor: 'Moderado (−3)', menor: 'Leve (−1)' },
  sevPlural: { critico: 'Errores graves (−6 c/u)', mayor: 'Errores moderados (−3 c/u)', menor: 'Errores leves (−1 c/u)' },
  exigencia: 65,
  notaPauta: 'Puntaje práctico = 100 − descuentos (Instrucciones PP3, punto 5). Cada error cita el código más cercano de la pauta; si no hay uno propio, el mensaje lo dice. Para la nota real de la PP3 usa la calculadora de abajo.',

  afterResult(root, ctx, r) {
    const host = document.createElement('section');
    host.className = 'pp3-nota';
    host.innerHTML = `<h3>Calcula tu nota PP3</h3>
      <p class="small">Según las Instrucciones: puntaje total = puntaje práctico + puntaje de la prueba teórico-práctica; máximo = 100 + máximo teórico; exigencia 65 % sobre ese máximo. La escala de conversión exacta no figura en los documentos: aquí se usa la lineal habitual (4,0 al 65 %, 7,0 con todo el puntaje, 1,0 con 0).</p>
      <div class="row"><label class="sl">Teórico-práctico obtenido<input type="text" inputmode="decimal" data-tp placeholder="p. ej. 38"></label>
      <label class="sl">Máximo teórico-práctico<input type="text" inputmode="decimal" data-tm placeholder="p. ej. 50"></label></div>
      <div class="row"><label class="sl">Nota baciloscopía (20 %)<input type="text" inputmode="decimal" data-nb placeholder="p. ej. 5,5"></label>
      <label class="sl">Nota hongos (10 %)<input type="text" inputmode="decimal" data-nh placeholder="p. ej. 6,0"></label></div>
      <div class="pp3-out" data-out></div>`;
    root.querySelector('.result').insertBefore(host, root.querySelector('.res-actions'));
    const num = s => Number(String(s).replace(',', '.'));
    const upd = () => {
      const tp = num(host.querySelector('[data-tp]').value), tm = num(host.querySelector('[data-tm]').value);
      const nb = num(host.querySelector('[data-nb]').value), nh = num(host.querySelector('[data-nh]').value);
      let h = '';
      if (isFinite(tp) && isFinite(tm) && tm > 0 && host.querySelector('[data-tp]').value) {
        const total = r.puntaje + tp, max = 100 + tm, nm = notaDe(total, max);
        h += `<p>Puntaje total: <b>${nf(total)}</b> de <b>${nf(max)}</b> → nota de muestras clínicas: <b>${nf(nm)}</b>.</p>`;
        if (isFinite(nb) && isFinite(nh) && host.querySelector('[data-nb]').value && host.querySelector('[data-nh]').value) h += `<p>Nota final PP3 = ${nf(nb)} × 0,20 + ${nf(nh)} × 0,10 + ${nf(nm)} × 0,70 = <b>${nf(nb * 0.2 + nh * 0.1 + nm * 0.7)}</b>.</p>`;
      }
      host.querySelector('[data-out]').innerHTML = h;
    };
    host.querySelectorAll('input').forEach(i => i.oninput = upd);
  },

  teoria: [
    ['Cómo funciona la PP3', 'Recibes <b>dos muestras clínicas simuladas</b> con su orden. Tras las primeras <b>24 h de incubación</b> decides con cuál sigues (identificación y susceptibilidad) y <b>justificas tanto la que continúas como la que no</b>. Cada día llevas una <b>bitácora</b> y entregas una <b>hoja de insumos</b>: no hay pedidos adicionales ese día. El puntaje práctico es 100 menos los descuentos: <b>leve −1, moderado −3, grave −6</b>.'],
    ['Recepción de orina', 'Se rechaza orina con burbuja, con más de 1 h desde la toma sin refrigerar, con volumen &lt; 10 mL, sin trazabilidad (rótulo incompleto o erróneo), frasco no estéril o derramada. Procesar en 1 h (máx. 2 h a temperatura ambiente; si hay retraso, refrigerar a 4 °C hasta 24 h).'],
    ['Urocultivo', 'Siembra con asa calibrada: <b>1 µL → 1 colonia = 1.000 UFC/mL</b>; <b>10 µL → 1 colonia = 100 UFC/mL</b>. Agar sangre + MacConkey (o cromoagar), 24 h a 35-37 °C aerobio (si es negativo, extender a 48 h). Con ≥ 3 especies sin predominio de ninguna: polimicrobiano, solicitar nueva muestra. El recuento se interpreta según obtención, antecedentes y sedimento; no hay un umbral único.'],
    ['Hemocultivo', 'Antes del tratamiento antimicrobiano, 2 sets (4 frascos) por punciones separadas, sin extraer del catéter IV. <b>Nunca se refrigera</b>; incubar a 35 ± 2 °C (hasta 5 días en automatizado). <b>Positivo: Gram directo con informe inmediato</b> (morfotipo y afinidad tintorial), resiembra en agar sangre 5 %, MacConkey y/o chocolate 18-24 h, identificación y antibiograma, informe final.'],
    ['LCR', 'Meningitis aguda es <b>urgencia microbiológica</b>. Volumen &lt; 1 mL: no centrifugar; ≥ 1 mL: centrifugar a 1000 × g por 10-15 min. Siembra en agar sangre, chocolate, MacConkey (si el paciente es menor de 1 mes) y caldo BHI; <b>Gram con informe inmediato al clínico</b>; 35-37 °C con 5 % CO₂ por 18-24 h. Un Gram negativo <b>no excluye</b> infección: la positividad depende de la concentración (≤ 10³ UFC/mL: 25 %). El tamizaje con oxacilina no sirve en LCR: se requiere CIM, con puntos de corte de meningitis.'],
    ['Herida, expectoración y faringe', '<b>Herida:</b> curetaje del fondo con 2 hisopos de dacrón, nylon o rayón (uno al medio de transporte, otro para el extendido); no usar hisopos de algodón; agar sangre, chocolate, MacConkey y caldo de enriquecimiento; 48 h en muestras no invasivas. <b>Expectoración:</b> mucopurulenta (no saliva), hasta 2 h a temperatura ambiente; calidad por Gram (Murray y Washington: aceptables los grupos 4-6) o índice de Bartlett; no se aplica si se sospechan micobacterias, hongos, <i>Legionella</i> o virus, ni en neutropenia. <b>Faringe:</b> tórula de amígdalas y pared posterior, agar sangre de cordero 5 % con incisión, 24 h a 35 ± 2 °C aerobio; se informa solo el patógeno; un cultivo positivo no distingue por sí solo infección de portación.'],
    ['Coprocultivo', 'Recipiente estéril de boca ancha (no heces mezcladas con orina o agua); hisopo rectal solo con medio de transporte; medios altamente selectivos: <b>MacConkey, XLD, TCBS, SS</b> (y MacConkey sorbitol en menores de 10 años). Los patotipos de <i>E. coli</i> y las especies de <i>Salmonella</i>/<i>Shigella</i> no se informan sin evidencia específica.'],
    ['Errores que más cuestan (grave −6)', 'Intercambiar o perder la identificación (T-03); medios o condiciones incorrectos (T-04, T-06); no entregar al docente el aviso de un resultado crítico (HC-04, CR-04); presentar un resultado preliminar como definitivo o emitir negatividad antes del cierre del estudio (T-39); informar un negativo cuando hay un aislamiento relevante sin estudiar (T-31); omitir la evaluación de calidad de la expectoración (EX-01).'],
  ],

  objetos: [
    { id: 'guantes', label: 'Guantes y bata', art: 'guantes' },
    { id: 'ordenes', label: 'Órdenes y muestras', art: 'informe' },
    { id: 'mesa', label: 'Mesón de siembra', art: 'medio' },
    { id: 'lectura', label: 'Placas a las 24 h', art: 'incubadora' },
    { id: 'estudio', label: 'Identificación y susceptibilidad', art: 'discos' },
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
      omit: { sev: 'critico', msg: '(T-26, aproximado: seguridad) Trabajaste con muestras y cultivos sin protección personal.' },
      widget: { type: 'tap', texto: 'Te pones la bata abrochada y guantes de procedimiento.', boton: 'Ponerme guantes y bata' },
    },
    {
      id: 'recepcion', obj: 'ordenes', titulo: 'Recepción y revisión de las muestras',
      instruccion: 'Revisa las dos muestras con sus antecedentes: decide si cada una se acepta o se rechaza.',
      pista: 'Trazabilidad, tiempo, volumen, obtención y calidad.',
      widget: {
        type: 'quiz',
        preguntas: ctx => [ctx.caso.A, ctx.caso.B].map(m => () => ({
          intro: `<p>${desc(m)}</p><p><b>Recepción:</b> ${m.defecto ? m.defecto[0].toUpperCase() + m.defecto.slice(1) + '.' : m.excepcion ? 'Rotulada, mucopurulenta, a temperatura ambiente. El Gram tiene la calidad indicada arriba.' : 'Rotulada con código y hora, en recipiente y condiciones adecuados.'}</p>`,
          pregunta: `¿Aceptas la muestra ${m.letra}?`,
          options: m.defecto ? [
            { label: 'Rechazarla y solicitar una muestra nueva', ok: true },
            { label: 'Aceptarla y procesarla igual', ok: false, sev: 'critico', msg: `${codigoDefecto(m.defecto)}Esta muestra tiene un defecto de recepción (${m.defecto}) que invalida o compromete el resultado: se rechaza y se solicita una nueva.` },
          ] : m.excepcion ? [
            { label: 'Aceptarla: la graduación del Gram no se aplica cuando se buscan micobacterias', ok: true },
            { label: 'Rechazarla por tener muchas células epiteliales', ok: false, sev: 'critico', msg: '(EX-02) Rechazar automáticamente sin considerar las excepciones aplicables: la graduación de Murray y Washington no se usa si se sospechan micobacterias, hongos, Legionella o virus.' },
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
      widget: { type: 'quiz', preguntas: ctx => [ctx.caso.A, ctx.caso.B].filter(m => !m.defecto && !m.excepcion).map(m => () => qProcesar(m)) },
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
              : { label: `Continúo con la muestra ${m.letra} (${NOM[m.tipo]})`, ok: false, sev: 'critico', msg: `(Instrucciones PP3, punto 1; la pauta no tiene un código propio para esta decisión) La decisión no integra antecedentes y hallazgos. ${ctx.caso.razon}` }),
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
      id: 'estudio', obj: 'estudio', titulo: 'Identificación y susceptibilidad',
      instruccion: 'Decide cómo estudias la muestra elegida: identificación y susceptibilidad.',
      pista: 'Qué hay que identificar, con qué método y cómo se interpreta.',
      widget: { type: 'quiz', preguntas: ctx => [() => qEstudio(ctx)] },
    },
    {
      id: 'insumos', obj: 'insumos', titulo: 'Hoja de insumos del día siguiente',
      instruccion: 'Planifica la jornada y pide los insumos para continuar con la muestra elegida. No habrá pedidos adicionales ese día.',
      pista: 'Piensa en identificación y antibiograma de ese microorganismo.',
      skippable: true,
      omit: { sev: 'mayor', msg: '(Instrucciones PP3, punto 3) No entregaste la hoja de insumos: sin pedido no se puede trabajar y no hay solicitudes adicionales ese día.' },
      widget: { type: 'panel', msgFalta: l => '(Instrucciones PP3, punto 3; T-10 si faltan antimicrobianos) Omitiste insumos pertinentes para el día siguiente (no hay pedidos adicionales): ' + l.join('; ') + '.', candidatos: ctx => candidatosInsumos(ctx) },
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
