/* Práctica: Frotis sanguíneo y tinción de May-Grünwald-Giemsa.

   Fuentes (curso de Hematología, UCEN 2026):
   - Manual de Hematología Clínica 1ª parte (ver. 10, enero 2026), "Frotis o extensiones de sangre periférica"
     y "Técnica tinción May Grünwald-Giemsa": sangre capilar sin anticoagular o venosa con EDTA, portaobjetos
     limpios y desengrasados, gota cerca de un extremo, extensor a 45° delante de la gota, deslizar con
     velocidad uniforme sin sacudidas y sin perder contacto, secar al aire o a calor suave indirecto,
     tres zonas (cabeza, cuerpo, cola), rotular con lápiz grafito en la cabeza; requisitos de una buena
     extensión (más angosto y corto que el portaobjetos, homogéneo y sin escalones ni agujeros, extremo final
     neto, ni grueso -rápido y ángulo > 45°- ni delgado -lento y ángulo pequeño-); tinción: May-Grünwald
     3-6 min, igual cantidad de agua neutra o buffer pH 6,8-7,2, eliminar, Giemsa 1:9 en buffer preparado
     al momento 15-20 min, lavar hasta frotis rosado, lavado final con agua destilada, limpiar la pared
     posterior, secar al aire inclinado; frotis bien teñido: rosado en la parte delgada y azulado en la gruesa,
     sin precipitado.
   - Clase "Frotis sanguíneo y leucocitos normales": zona ideal de lectura = transición entre cuerpo y cola,
     eritrocitos en monocapa con halo central nítido y < 50 % en "pilas de monedas"; la cola distorsiona
     (pseudoesquistocitos, formas espiculadas) y la cabeza es gruesa.
   AMPLIACIÓN EXTERNA (avisada en pantalla): causas de un frotis demasiado azul o demasiado rosado en tinciones tipo Romanowsky (material docente de hematología, Tata Memorial Centre,
   "Romanowsky stain"; guías de laboratorio de hematología): demasiado azul → frotis grueso, exceso de tiempo de tinción, lavado insuficiente, buffer o colorante demasiado alcalino;
   demasiado rosado → buffer ácido (pH < 6,0), tiempo corto, lavado excesivo, frotis muy delgado o exceso de eosina. El pH del buffer recomendado en el manual del curso es 6,8–7,2.
   Lo que NO dicen las fuentes del curso y por eso no se pregunta en las etapas: el efecto exacto de cada desvío de tiempo en el color.
   Los desvíos de tiempo se marcan solo como "fuera del rango del manual" y dejan el frotis mal teñido. */

const NOMBRES = ['Camila Rojas', 'Javiera Muñoz', 'Valentina Soto', 'Fernanda Díaz', 'Catalina Pérez',
  'Matías González', 'Benjamín Silva', 'Joaquín Contreras', 'Tomás Morales', 'Diego Araya',
  'Rosa Fuentes', 'Pedro Vargas', 'Elena Castro', 'Luis Reyes', 'Ana Espinoza', 'Jorge Tapia'];
const r = (a, b) => a + Math.random() * (b - a);
const ri = (a, b) => Math.floor(r(a, b + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];

function nuevoCaso(modo) {
  const id = 'F-' + ri(10000, 99999);
  const mismatch = modo !== 'guiado' && Math.random() < 0.12;
  const sexo = Math.random() < 0.5 ? 'M' : 'F';
  const nombre = pick(NOMBRES.filter(n => (sexo === 'M') === /^(Matías|Benjamín|Joaquín|Tomás|Diego|Pedro|Luis|Jorge)/.test(n)));
  return { nombre, edad: ri(19, 78), id, idTubo: mismatch ? 'F-' + ri(10000, 99999) : id, mismatch, muestra: pick(['venosa con EDTA', 'venosa con EDTA', 'capilar']) };
}

/* Qué frotis salió según las decisiones. */
function calidad(ctx) {
  if (ctx.portaSucio) return 'agujeros';
  if (ctx.sacudidas) return 'escalones';
  const g = (ctx.vel === 'rapida' ? 1 : ctx.vel === 'lenta' ? -1 : 0) + (ctx.ang === 'mayor' ? 1 : ctx.ang === 'menor' ? -1 : 0);
  return g > 0 ? 'grueso' : g < 0 ? 'delgado' : 'bueno';
}
const NOMBRE_CAL = { bueno: 'frotis bueno', grueso: 'frotis grueso', delgado: 'frotis delgado', agujeros: 'frotis con agujeros', escalones: 'frotis con escalones' };

function frotisSVG(q, tinto) {
  const col = tinto ? (tinto === 'mal' ? '#8E6FB0' : '#E6A5B0') : '#B8323C';
  const grosor = { bueno: [1, 0.72], grueso: [1, 1], delgado: [0.55, 0.35], agujeros: [1, 0.72], escalones: [1, 0.72] }[q];
  const w = q === 'delgado' ? 190 : q === 'grueso' ? 140 : 165;
  const holes = q === 'agujeros' ? [[70, 38], [110, 52], [145, 40], [95, 60]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#E6F2FA"/>`).join('') : '';
  const steps = q === 'escalones' ? '<path d="M70 20 v8 M100 20 v10 M130 20 v8 M70 70 v-8 M100 70 v-10" stroke="#E6F2FA" stroke-width="3"/>' : '';
  return `<svg viewBox="0 0 240 90" class="frotisSVG" role="img" aria-label="Frotis sobre el portaobjetos">
    <rect x="4" y="12" width="232" height="66" rx="4" fill="#E6F2FA" stroke="#6A8CA6" stroke-width="2"/>
    <rect x="8" y="16" width="26" height="58" fill="#fff" stroke="#9BB"/>
    <defs><linearGradient id="gF" x1="0" x2="1"><stop offset="0" stop-color="${col}" stop-opacity=".95"/><stop offset=".7" stop-color="${col}" stop-opacity="${grosor[1]}"/><stop offset="1" stop-color="${col}" stop-opacity=".25"/></linearGradient></defs>
    <path d="M38 22 H${38 + w} L${38 + w + 6} 30 L${38 + w - 4} 40 L${38 + w + 5} 52 L${38 + w - 3} 68 H38 Z" fill="url(#gF)"/>
    ${holes}${steps}
    <text x="21" y="49" font-size="8" text-anchor="middle" fill="#445" transform="rotate(-90 21 49)">cabeza</text>
  </svg>`;
}

const orden = ctx => `<div class="orden"><div><b>Orden médica</b><br>${ctx.caso.nombre}<br>Código: <b>${ctx.caso.id}</b><br>Examen: Frotis sanguíneo</div>
  <div><b>Etiqueta del tubo</b><br>${ctx.caso.nombre}<br>Código: <b>${ctx.caso.idTubo}</b><br>Sangre ${ctx.caso.muestra}</div></div>`;

const tincion = (id, titulo, instr, pista, opciones) => ({
  id, obj: 'colorante', titulo, instruccion: instr, pista,
  widget: { type: 'choice', options: opciones.map(([label, ok, msg]) => ok ? { label, ok: true } : { label, ok: false, sev: 'mayor', msg, effect: ctx => { ctx.malTenido = true; } }) },
});

export default {
  id: 'frotis',
  titulo: 'Frotis sanguíneo y tinción May-Grünwald-Giemsa',
  area: 'Hematología',
  minutos: '10–14 min',
  color: '#8E44AD',
  resumen: 'Extender la sangre (ángulo, velocidad, secado), teñir con May-Grünwald-Giemsa, evaluar el frotis y elegir la zona de lectura.',
  fuente: 'Manual de Hematología Clínica (ver. 10, 2026) y clase "Frotis sanguíneo y leucocitos normales", UCEN.',
  ordenTxt: 'orden de frotis sanguíneo',
  pasoResultado: 'zona',
  calidad,

  resultadoHTML(ctx) {
    const q = calidad(ctx);
    return `<p class="small">Así quedó tu frotis (esquema):</p>${frotisSVG(q, ctx.malTenido ? 'mal' : 'ok')}
      <p>Extendido: <b>${NOMBRE_CAL[q]}</b>. Tinción: <b>${ctx.malTenido ? 'fuera de los tiempos o proporciones del manual' : 'según el manual'}</b>.</p>`;
  },

  teoria: [
    ['Extensión', 'Una gota cerca de un extremo del portaobjetos <b>limpio y desengrasado</b>; el extensor a <b>45°</b> se acerca hasta tocar la gota, la sangre sube por capilaridad y se desliza con <b>velocidad uniforme</b>, sin sacudidas y sin perder contacto. Se seca al aire o con calor suave indirecto. Zonas: cabeza, cuerpo y cola. Se rotula con <b>lápiz grafito</b> en la cabeza.'],
    ['Una buena extensión', 'Más angosta y corta que el portaobjetos, homogénea, sin escalones ni agujeros y con el extremo final neto. <b>Gruesa</b>: rápida y con ángulo mayor de 45°. <b>Delgada</b>: lenta y con ángulo pequeño.'],
    ['Tinción MGG', '<b>May-Grünwald</b> puro 3–6 min (fija); igual cantidad de agua neutra o buffer pH 6,8–7,2; eliminar; <b>Giemsa 1:9</b> en buffer, preparado en el momento, 15–20 min; lavar hasta frotis rosado y enjuagar con agua destilada; limpiar la pared posterior y secar al aire inclinado. Bien teñido: <b>rosado en la parte delgada y azulado en la gruesa</b>, sin precipitado.'],
    ['Zona de lectura', 'La <b>transición entre cuerpo y cola</b>: eritrocitos en monocapa, halo central nítido y menos de 50 % en pilas de monedas. La cola distorsiona (pseudoesquistocitos, formas espiculadas) y la cabeza es demasiado gruesa.'],
  ],

  objetos: [
    { id: 'guantes', label: 'Guantes y bata', art: 'guantes' },
    { id: 'tubo', label: 'Tubo con sangre', art: 'tubo' },
    { id: 'portas', label: 'Portaobjetos', art: 'portaobjetos' },
    { id: 'colorante', label: 'Colorantes MGG', art: 'colorante' },
    { id: 'microscopio', label: 'Microscopio', art: 'microscopio' },
    { id: 'desecho', label: 'Desechos', art: 'desecho' },
  ],

  nuevoCaso,

  pasos: [
    {
      id: 'epp', obj: 'guantes', titulo: 'Ponerse guantes y bata',
      instruccion: 'Antes de tocar la muestra, ponte los elementos de protección personal.', pista: 'Toda sangre es potencialmente infecciosa.',
      skippable: true,
      omit: { sev: 'critico', msg: 'Manipulaste sangre sin guantes ni bata. Toda muestra biológica se considera potencialmente infecciosa.' },
      widget: { type: 'tap', texto: 'Te pones la bata abrochada y guantes de procedimiento.', boton: 'Ponerme guantes y bata' },
    },
    {
      id: 'id', obj: 'tubo', titulo: 'Verificar identificación',
      instruccion: 'Compara la etiqueta del tubo con la orden médica.', pista: 'El código del tubo debe ser el mismo de la orden.',
      skippable: true,
      omit: { sev: 'critico', msg: 'No verificaste la identificación de la muestra: un frotis de otra persona produce un informe equivocado.' },
      widget: {
        type: 'choice', intro: ctx => orden(ctx),
        options: ctx => ctx.caso.mismatch ? [
          { label: 'Los códigos no coinciden: no procesar y pedir una nueva muestra', ok: true, end: 'Rechazaste correctamente una muestra mal identificada.' },
          { label: 'Coincide el nombre: seguir', ok: false, sev: 'critico', msg: 'El código del tubo no coincide con el de la orden. No se procesa.' },
        ] : [
          { label: 'Coinciden: continuar', ok: true },
          { label: 'No hace falta revisar', ok: false, sev: 'critico', msg: 'La identificación siempre se verifica.' },
        ],
      },
    },
    {
      id: 'homog', obj: 'tubo', titulo: 'Homogeneizar la muestra',
      instruccion: 'Invierte el tubo suavemente entre 10 y 12 veces.', pista: 'La sangre con EDTA sedimenta mientras espera.',
      skippable: true,
      omit: { sev: 'mayor', msg: 'No homogeneizaste el tubo: la gota que extiendes no representa a la muestra.' },
      widget: { type: 'count', objetivo: [10, 12] },
    },
    {
      id: 'porta', obj: 'portas', titulo: 'Elegir el portaobjetos',
      instruccion: 'Tienes tres portaobjetos. Usa el adecuado.', pista: 'Deben estar perfectamente limpios y desengrasados.',
      widget: {
        type: 'choice', options: [
          { label: 'Limpio y desengrasado, tomado por los bordes', ok: true },
          { label: 'Con huellas de dedos en la superficie', ok: false, sev: 'mayor', msg: 'Un portaobjetos sucio o engrasado deja agujeros en la extensión (el manual pide portaobjetos perfectamente limpios y desengrasados).', effect: ctx => { ctx.portaSucio = true; } },
          { label: 'Con restos de un frotis anterior', ok: false, sev: 'mayor', msg: 'Un portaobjetos sucio o engrasado deja agujeros y contamina la extensión.', effect: ctx => { ctx.portaSucio = true; } },
        ],
      },
    },
    {
      id: 'rotular', obj: 'portas', titulo: 'Rotular la lámina',
      instruccion: 'Identifica la lámina antes de extender.', pista: 'Se escribe sobre la cabeza del frotis.',
      skippable: true,
      omit: { sev: 'critico', msg: 'La lámina quedó sin identificar: no se puede asociar el frotis al paciente (el manual recomienda escribir con lápiz grafito, sobre la cabeza, nombre y fecha).' },
      widget: {
        type: 'choice', options: [
          { label: 'Escribir nombre y fecha con lápiz grafito sobre la cabeza del frotis', ok: true },
          { label: 'Rotular solo el sobre donde se guardará', ok: false, sev: 'mayor', msg: 'La lámina misma debe llevar los datos del paciente: el sobre se pierde o se confunde.' },
        ],
      },
    },
    {
      id: 'gota', obj: 'portas', titulo: 'Colocar la gota',
      instruccion: 'Coloca una gota de sangre sobre el portaobjetos, apoyado en una superficie lisa y firme.', pista: 'Cerca de uno de los extremos.',
      widget: {
        type: 'choice', options: [
          { label: 'Una gota cerca de un extremo (la cabeza)', ok: true },
          { label: 'Una gota grande en el centro', ok: false, sev: 'menor', msg: 'La gota va cerca de un extremo, para que quede espacio de extensión; en el centro no se logra un extendido completo.' },
        ],
      },
    },
    {
      id: 'angulo', obj: 'portas', titulo: 'Ángulo del extensor',
      instruccion: 'Coloca el extensor sobre el portaobjetos, delante de la gota, y acércalo hasta tocarla.', pista: 'El manual da un ángulo de referencia.',
      widget: {
        type: 'choice', options: [
          { label: '45° delante de la gota', ok: true, effect: ctx => { ctx.ang = 'ok'; } },
          { label: 'Más de 45° (más parado)', ok: false, sev: 'menor', msg: 'Con un ángulo mayor de 45° el frotis sale grueso.', effect: ctx => { ctx.ang = 'mayor'; } },
          { label: 'Menos de 45° (más acostado)', ok: false, sev: 'menor', msg: 'Con un ángulo pequeño el frotis sale delgado.', effect: ctx => { ctx.ang = 'menor'; } },
        ],
      },
    },
    {
      id: 'vel', obj: 'portas', titulo: 'Deslizar el extensor',
      instruccion: 'La sangre ya subió por capilaridad. Desliza el extensor.', pista: 'Velocidad uniforme y sin perder contacto.',
      widget: {
        type: 'choice', options: [
          { label: 'Velocidad uniforme, sin sacudidas ni perder contacto con el portaobjetos', ok: true, effect: ctx => { ctx.vel = 'ok'; } },
          { label: 'Rápido', ok: false, sev: 'menor', msg: 'Una extensión rápida deja el frotis grueso.', effect: ctx => { ctx.vel = 'rapida'; } },
          { label: 'Lento', ok: false, sev: 'menor', msg: 'Una extensión lenta deja el frotis delgado.', effect: ctx => { ctx.vel = 'lenta'; } },
          { label: 'A tirones, levantando el extensor a mitad de camino', ok: false, sev: 'mayor', msg: 'Las sacudidas o perder contacto dejan escalones en la extensión.', effect: ctx => { ctx.sacudidas = true; } },
        ],
      },
    },
    {
      id: 'secar', obj: 'portas', titulo: 'Secar el frotis',
      instruccion: 'Seca el extendido.', pista: 'Al aire o con calor suave e indirecto.',
      widget: {
        type: 'choice', options: [
          { label: 'Al aire, o con calor suave indirecto', ok: true },
          { label: 'Directo sobre la llama del mechero', ok: false, sev: 'mayor', msg: 'El manual indica secar al aire o con calor suave indirecto: el calor directo daña las células.', effect: ctx => { ctx.malTenido = true; } },
          { label: 'Soplando con fuerza con la boca', ok: false, sev: 'mayor', msg: 'Soplar sobre una muestra de sangre contamina la lámina y es un riesgo biológico: se seca al aire.' },
        ],
      },
    },
    {
      id: 'evaluar', obj: 'portas', titulo: 'Evaluar el extendido',
      instruccion: 'Mira tu frotis antes de teñir y decide cómo quedó.', pista: 'Compara con los requisitos de una buena extensión.',
      widget: {
        type: 'choice',
        intro: ctx => frotisSVG(calidad(ctx)),
        options: ctx => {
          const q = calidad(ctx);
          const E = { bueno: 'Bueno: homogéneo, de ancho uniforme y con el extremo neto', grueso: 'Grueso: los elementos aparecen muy juntos y alterados', delgado: 'Delgado: los leucocitos quedan mal distribuidos', agujeros: 'Con agujeros: portaobjetos sucio o engrasado', escalones: 'Con escalones: velocidad irregular' };
          return Object.entries(E).map(([k, label]) => k === q ? { label, ok: true } : { label, ok: false, sev: 'menor', msg: `Tu frotis salió ${NOMBRE_CAL[q].replace('frotis ', '')}: ${E[q]}.` });
        },
      },
    },
    tincion('mg', 'May-Grünwald', 'Cubre el frotis con May-Grünwald, contando las gotas.', 'El colorante fija la sangre al vidrio.', [
      ['May-Grünwald puro, de 3 a 6 minutos', true],
      ['May-Grünwald puro, 30 segundos', false, 'El manual indica de 3 a 6 minutos: con menos tiempo la fijación no es la esperada.'],
      ['May-Grünwald puro, 15 minutos', false, 'El manual indica de 3 a 6 minutos; 15 está fuera del rango.'],
    ]),
    tincion('buffer', 'Agregar el buffer', 'Agrega sobre el May-Grünwald una solución para diferenciar.', 'Igual cantidad que de colorante.', [
      ['Igual cantidad de agua neutra o buffer pH 6,8–7,2', true],
      ['Giemsa puro', false, 'Sobre el May-Grünwald va igual cantidad de agua neutra o buffer pH 6,8–7,2.'],
      ['Agua ácida (pH 4)', false, 'El buffer debe tener pH entre 6,8 y 7,2.'],
    ]),
    tincion('giemsa', 'Giemsa diluido', 'Elimina la mezcla (puedes enjuagar con buffer) y prepara el Giemsa.', 'Una parte de Giemsa por nueve de buffer, preparado en el momento.', [
      ['Giemsa 1:9 en buffer preparado justo antes, 15–20 minutos', true],
      ['Giemsa 1:9 preparado hace una hora, 15–20 minutos', false, 'El manual pide prepararlo inmediatamente antes de teñir.'],
      ['Giemsa 1:9 en buffer, 2 minutos', false, 'El manual indica de 15 a 20 minutos para el Giemsa.'],
    ]),
    tincion('lavar', 'Lavar', 'Elimina el colorante y termina el lavado.', 'Hasta que el frotis esté rosado.', [
      ['Diluir con buffer hasta que el frotis esté rosado y un lavado final suave con agua destilada', true],
      ['Un chorro fuerte de agua de la llave hasta que se vea transparente', false, 'Se elimina por dilución con buffer o agua neutra hasta que el frotis esté rosado, con un lavado final suave con agua destilada.'],
    ]),
    {
      id: 'secar2', obj: 'colorante', titulo: 'Limpiar y secar',
      instruccion: 'Termina la tinción.', pista: 'La pared posterior se limpia con algodón húmedo.',
      widget: {
        type: 'choice', options: [
          { label: 'Limpiar la pared posterior con algodón húmedo y secar al aire, inclinado', ok: true },
          { label: 'Dejar la lámina plana, con colorante en la cara posterior', ok: false, sev: 'menor', msg: 'Se limpia la pared posterior con algodón húmedo y se seca al aire inclinado (o con calor suave indirecto).' },
        ],
      },
    },
    {
      id: 'evtinc', obj: 'microscopio', titulo: 'Evaluar la tinción',
      instruccion: 'Revisa el color del frotis y decide si sirve.', pista: 'Rosado en la zona delgada, azulado en la gruesa, sin precipitado.',
      widget: {
        type: 'choice',
        intro: ctx => frotisSVG(calidad(ctx), ctx.malTenido ? 'mal' : 'ok'),
        options: ctx => ctx.malTenido ? [
          { label: 'Mal teñido: no es el color esperado; repetir la tinción ajustando tiempos y proporciones', ok: true },
          { label: 'Bien teñido: rosado en la zona delgada y azulado en la gruesa', ok: false, sev: 'mayor', msg: 'Hubo desvíos de la técnica (tiempos, proporciones o secado) y el frotis no tiene el color esperado. El manual recomienda ajustar proporciones y tiempos hasta lograrlo.' },
        ] : [
          { label: 'Bien teñido: rosado en la zona delgada y azulado en la gruesa', ok: true },
          { label: 'Mal teñido: hay que repetir la tinción', ok: false, sev: 'menor', msg: 'Seguiste el manual y el frotis queda rosado en la zona delgada y azulado en la gruesa, sin precipitado: está bien teñido.' },
        ],
      },
    },
    {
      id: 'causas', obj: 'microscopio', titulo: 'Causas de una mala tinción', instruccion: 'Si un frotis sale demasiado azul o demasiado rosado, ¿qué causa buscarías? (Ampliación con fuentes externas: material docente de hematología.)', pista: 'El pH del buffer y el tiempo de tinción mandan.',
      widget: { type: 'quiz', preguntas: [
        () => ({ intro: '<p>Fuente de esta pregunta: material docente sobre tinciones Romanowsky (no es del curso).</p>', pregunta: 'El frotis quedó demasiado azul. ¿Cuál es una causa probable?', options: [
          { label: 'Buffer demasiado alcalino, tinción prolongada o frotis demasiado grueso', ok: true },
          { label: 'Buffer ácido y lavado excesivo', ok: false, sev: 'menor', msg: 'Un buffer ácido y el lavado excesivo dejan el frotis rosado, no azul. Azul: buffer alcalino, tiempo excesivo, lavado insuficiente o frotis grueso.' },
          { label: 'Tinción muy corta y frotis muy delgado', ok: false, sev: 'menor', msg: 'Un tiempo corto y un frotis delgado dan un frotis pálido o rosado. Azul: buffer alcalino, exceso de tiempo, lavado insuficiente o frotis grueso.' }] }),
        () => ({ pregunta: 'El frotis quedó demasiado rosado. ¿Cuál es una causa probable?', options: [
          { label: 'Buffer ácido (pH < 6,0), tinción corta o lavado excesivo', ok: true },
          { label: 'Buffer alcalino y tinción prolongada', ok: false, sev: 'menor', msg: 'Un buffer alcalino y el exceso de tiempo dejan el frotis azul. Rosado: buffer ácido, tiempo corto, lavado excesivo o exceso de eosina.' },
          { label: 'Frotis demasiado grueso', ok: false, sev: 'menor', msg: 'Un frotis grueso suele verse demasiado azul; el rosado se asocia a buffer ácido, tiempo corto o lavado excesivo.' }] }),
      ] },
    },
    {
      id: 'zona', obj: 'microscopio', titulo: 'Elegir la zona de lectura',
      instruccion: 'Decide en qué parte del frotis se hace el recuento diferencial.', pista: 'Los eritrocitos deben estar en una sola capa, con halo central nítido.',
      widget: {
        type: 'choice', options: [
          { label: 'La transición entre el cuerpo y la cola (monocapa)', ok: true },
          { label: 'La cabeza, donde hay más células', ok: false, sev: 'mayor', msg: 'La cabeza es gruesa y de densidad celular alta: las células se superponen y no se pueden reconocer.' },
          { label: 'La cola, donde hay más leucocitos', ok: false, sev: 'mayor', msg: 'La cola tiene la mayor distorsión mecánica: aparecen pseudoesquistocitos y formas espiculadas que no son patología.' },
          { label: 'Cualquier zona, da lo mismo', ok: false, sev: 'mayor', msg: 'La zona de lectura es una sola: la transición cuerpo-cola es el único lugar válido para la fórmula diferencial y la morfología real.' },
        ],
      },
    },
    {
      id: 'desecho', obj: 'desecho', titulo: 'Eliminar el material',
      instruccion: 'Desecha lo usado.', pista: 'Portaobjetos y extensores son de vidrio con sangre.',
      skippable: true,
      omit: { sev: 'critico', msg: 'Dejaste vidrio con sangre sin eliminar: va al contenedor de cortopunzantes.' },
      widget: {
        type: 'choice', options: [
          { label: 'Contenedor de cortopunzantes', ok: true },
          { label: 'Basurero común', ok: false, sev: 'critico', msg: 'El vidrio con sangre es un residuo cortopunzante: nunca va a la basura común.' },
        ],
      },
    },
  ],
};
