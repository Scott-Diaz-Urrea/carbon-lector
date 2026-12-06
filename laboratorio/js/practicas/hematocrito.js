/* Práctica: Hematocrito por micrométodo (microhematocrito).

   Fuente: guías reales del curso de Hematología (UCEN 2026):
   - "INTRO LAB 02 — Hematocrito y hemoglobina" (clase práctica)
   - "Recurso de aprendizaje — INTRO LAB 02 — Hematocrito y hemoglobina" ver. 1.0
   De ahí salen: capilar de 75 mm y 1 mm de diámetro, azul sin aditivo para sangre
   con EDTA y rojo heparinizado para punción capilar; 10.000–15.000 g por 5 minutos;
   RCF = 1,118 × 10⁻⁵ × r × RPM²; plasma atrapado (1–3 %); errores (sellado
   defectuoso, incluir la capa flogística, fuerza insuficiente, EDTA mal proporcionado,
   homogeneización defectuosa, identificación); intervalos de referencia
   (hombre 47 ± 7 %, mujer 42 ± 5 %) y la regla Hb × 3 ± 3.

   Del Manual de Hematología Clínica (UCEN, ver. 10, enero 2026, micrométodo): llenar ~3/4 del
   capilar inclinando tubo y capilar, sellar un extremo y colocar el extremo sellado en el borde
   exterior de la platina de la centrífuga; sangre venosa con EDTA-K2 + capilar sin aditivo (azul).
   10-12 inversiones del tubo con anticoagulante (mismo manual).
   NO está en las guías (buena práctica, se avisa en el mensaje): limpiar el exterior del capilar.
   Convención de la app: cargar dos capilares en ranuras opuestas para balancear el rotor.

   Una práctica es un objeto de datos: objetos del mesón, pasos (cada uno con su
   widget genérico de engine/widgets.js) y funciones pequeñas que traducen las
   decisiones en el resultado medido. */

const NOMBRES = ['Camila Rojas', 'Javiera Muñoz', 'Valentina Soto', 'Fernanda Díaz', 'Catalina Pérez',
  'Matías González', 'Benjamín Silva', 'Joaquín Contreras', 'Tomás Morales', 'Diego Araya',
  'Rosa Fuentes', 'Pedro Vargas', 'Elena Castro', 'Luis Reyes', 'Ana Espinoza', 'Jorge Tapia'];

const REF = { M: { min: 40, max: 54, txt: '47 ± 7 %' }, F: { min: 37, max: 47, txt: '42 ± 5 %' } };

function r(a, b) { return a + Math.random() * (b - a); }
function ri(a, b) { return Math.floor(r(a, b + 1)); }
function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
const round1 = v => Math.round(v * 10) / 10;

/* Caso nuevo en cada intento: así no se aprende la respuesta de memoria. */
function nuevoCaso(modo) {
  const sexo = Math.random() < 0.5 ? 'M' : 'F';
  const nombre = pick(NOMBRES.filter(n => (sexo === 'M') === /^(Matías|Benjamín|Joaquín|Tomás|Diego|Pedro|Luis|Jorge)/.test(n)));
  const tipo = pick(['normal', 'normal', 'anemia', 'micro', 'policitemia', 'leucocitosis']);
  let hct, hb, buffy = r(0.6, 1.2);
  if (tipo === 'normal' || tipo === 'leucocitosis') hct = sexo === 'M' ? ri(42, 51) : ri(38, 45);
  if (tipo === 'anemia') hct = sexo === 'M' ? ri(29, 36) : ri(27, 33);
  if (tipo === 'micro') hct = ri(30, 35);
  if (tipo === 'policitemia') hct = sexo === 'M' ? ri(57, 62) : ri(50, 55);
  if (tipo === 'micro') hb = round1((hct - r(5.5, 8)) / 3);          // CHCM baja: la regla Hb×3 falla
  else hb = round1(hct / 3 + r(-0.4, 0.4));
  if (tipo === 'leucocitosis') buffy = r(3.5, 5);                     // capa flogística gruesa: trampa de lectura
  const id = 'H-' + ri(10000, 99999);
  // En práctica/evaluación, a veces el tubo no coincide con la orden.
  const mismatch = modo !== 'guiado' && Math.random() < 0.12;
  const idTubo = mismatch ? 'H-' + ri(10000, 99999) : id;
  return { tipo, sexo, nombre, edad: ri(19, 78), hct, hb, buffy, id, idTubo, mismatch };
}

/* Lo que de verdad queda en el capilar según cómo se trabajó. Todo en % del largo
   de la columna de sangre (0 = fondo sellado, 100 = menisco del plasma). */
function capilar(ctx) {
  const c = ctx.caso;
  let rbc = c.hct;
  const notas = [];
  if (ctx.agitado) { rbc -= 3; notas.push('hemólisis por agitar con fuerza'); }
  if (ctx.sinHomogeneizar) { rbc -= ctx.invPocas ? 3 : 6; notas.push('muestra no homogénea'); }
  if (ctx.rcf != null && (ctx.rcf < 10000 || ctx.minutos < 5)) {
    const falta = Math.max(0, (10000 - ctx.rcf) / 10000) * 6 + Math.max(0, 5 - ctx.minutos) * 1.2;
    rbc += Math.min(7, 1.5 + falta); notas.push('empaquetamiento incompleto (plasma atrapado)');
  }
  const fuga = ctx.malSellado || ctx.alReves;
  if (fuga) { rbc -= 8; notas.push('fuga de eritrocitos durante la centrifugación'); }
  return { rbc: Math.max(5, Math.min(80, rbc)), buffy: c.buffy, fuga, notas };
}

export default {
  id: 'hematocrito',
  titulo: 'Hematocrito por micrométodo',
  area: 'Hematología',
  minutos: '10–15 min',
  color: '#C62F45',
  resumen: 'Homogeneizar, llenar y sellar el capilar, cargar y programar la centrífuga, leer sin incluir la capa flogística e interpretar.',
  fuente: 'Guías del curso: INTRO LAB 02 — Hematocrito y hemoglobina (UCEN 2026).',

  teoria: [
    ['¿Qué es?', 'El hematocrito es la relación entre el volumen que ocupan los eritrocitos y el volumen total de la sangre (%). El ICSH llama <b>PCV</b> (<i>packed cell volume</i>) al que se mide por centrifugación.'],
    ['Micrométodo', 'Capilar de vidrio de 75 mm y 1 mm de diámetro interno, con ~50–70 µL de sangre. <b>Azul</b>: sin aditivo, para sangre ya anticoagulada con EDTA. <b>Rojo</b>: heparinizado, para punción capilar directa. Se centrifuga a <b>10.000–15.000 g por 5 minutos</b>.'],
    ['RPM no es lo mismo que g', 'La fuerza depende del radio del rotor: <b>RCF = 1,118 × 10⁻⁵ × r (cm) × RPM²</b>. Con fuerza o tiempo insuficientes queda más plasma atrapado y el hematocrito sale <b>falsamente alto</b>.'],
    ['Lectura', 'Se lee de inmediato al detener la centrífuga. La base de los eritrocitos es 0 % y el menisco del plasma es 100 %. El límite superior es el tope de los eritrocitos, <b>sin incluir la capa flogística</b> (leucocitos y plaquetas): incluirla sobreestima el resultado, sobre todo con leucocitosis.'],
    ['Errores frecuentes', 'Relación sangre/EDTA incorrecta (exceso de EDTA retrae eritrocitos: valor bajo), homogeneización defectuosa, sellado defectuoso (fuga: valor bajo), fuerza insuficiente (valor alto), muestras de más de 6 horas, error de identificación del capilar.'],
    ['Interpretación', 'Referencia en adultos: hombre <b>47 ± 7 %</b>, mujer <b>42 ± 5 %</b>. Control rápido en eritrocitos normocíticos normocrómicos: <b>Hct ≈ Hb × 3 ± 3</b>. Esta regla falla en anemias microcíticas o macrocíticas.'],
  ],

  objetos: [
    { id: 'guantes', label: 'Guantes y bata', art: 'guantes' },
    { id: 'tubo', label: 'Tubo con EDTA', art: 'tubo' },
    { id: 'capilares', label: 'Capilares', art: 'capilares' },
    { id: 'papel', label: 'Papel absorbente', art: 'papel' },
    { id: 'plastilina', label: 'Plastilina', art: 'plastilina' },
    { id: 'centrifuga', label: 'Centrífuga', art: 'centrifuga' },
    { id: 'lector', label: 'Lector de hematocrito', art: 'lector' },
    { id: 'informe', label: 'Hoja de informe', art: 'informe' },
    { id: 'desecho', label: 'Cortopunzantes', art: 'desecho' },
  ],

  nuevoCaso,
  capilar,
  REF,

  pasos: [
    {
      id: 'epp', obj: 'guantes', titulo: 'Ponerse guantes y bata',
      instruccion: 'Antes de tocar cualquier muestra biológica, ponte los elementos de protección personal.',
      pista: 'Toda sangre se trata como potencialmente infecciosa.',
      skippable: true,
      omit: { sev: 'critico', msg: 'Manipulaste sangre sin guantes ni bata. Toda muestra biológica se considera potencialmente infecciosa (precauciones estándar).' },
      widget: { type: 'tap', texto: 'Te pones la bata abrochada y guantes de procedimiento.', boton: 'Ponerme guantes y bata' },
    },
    {
      id: 'id', obj: 'tubo', titulo: 'Verificar identificación',
      instruccion: 'Compara la etiqueta del tubo con la orden médica antes de procesar.',
      pista: 'Revisa que el código del tubo sea el mismo de la orden.',
      skippable: true,
      omit: { sev: 'critico', msg: 'No verificaste la identificación de la muestra. Un error de identificación invalida cualquier resultado (las guías lo listan entre las causas de error de la técnica).' },
      widget: {
        type: 'choice',
        intro: ctx => `<div class="orden"><div><b>Orden médica</b><br>${ctx.caso.nombre}<br>Código: <b>${ctx.caso.id}</b><br>Examen: Hematocrito</div>
          <div><b>Etiqueta del tubo</b><br>${ctx.caso.nombre}<br>Código: <b>${ctx.caso.idTubo}</b><br>EDTA K2 · ${ctx.caso.edad} años</div></div>`,
        options: ctx => ctx.caso.mismatch ? [
          { label: 'Los códigos no coinciden: no procesar y solicitar una nueva muestra', ok: true, end: 'Rechazaste correctamente una muestra mal identificada. Procesarla habría generado un informe con el resultado de otra persona.' },
          { label: 'Coincide el nombre: rotular los capilares y seguir', ok: false, sev: 'critico', msg: 'El código del tubo no coincide con el de la orden. El nombre no basta: la muestra no se procesa y se pide una nueva.' },
        ] : [
          { label: 'Coinciden: rotular los capilares con el código', ok: true },
          { label: 'No hace falta revisar, el tubo viene de la toma de muestras', ok: false, sev: 'critico', msg: 'La identificación siempre se verifica: un error de identificación invalida el resultado.' },
        ],
      },
    },
    {
      id: 'homog', obj: 'tubo', titulo: 'Homogeneizar la muestra',
      instruccion: 'Invierte el tubo suavemente entre 10 y 12 veces para mezclar la sangre que sedimentó.',
      pista: 'La sangre con EDTA sedimenta mientras espera en la gradilla.',
      skippable: true,
      omit: { sev: 'mayor', msg: 'No homogeneizaste el tubo. Los eritrocitos sedimentan y la sangre que tomas no representa a la muestra (las guías: "la homogeneización defectuosa falsea el resultado").', effect: ctx => { ctx.sinHomogeneizar = true; } },
      widget: { type: 'count', objetivo: [10, 12] },
    },
    {
      id: 'capilar', obj: 'capilares', titulo: 'Elegir el capilar',
      instruccion: 'La muestra ya viene con EDTA. Elige el capilar que corresponde.',
      pista: 'Uno de los capilares trae anticoagulante y el otro no.',
      widget: {
        type: 'choice',
        intro: () => '<div class="capi-pick"><span class="cap cap-azul"></span> Azul · sin aditivo<span class="cap cap-rojo"></span> Rojo · heparinizado</div>',
        options: [
          { label: 'Capilar azul, sin aditivo', ok: true },
          { label: 'Capilar rojo, heparinizado', ok: false, sev: 'menor', msg: 'El capilar rojo (heparinizado) es para punción capilar directa. Esta sangre ya está anticoagulada con EDTA: corresponde el azul, sin aditivo.' },
        ],
      },
    },
    {
      id: 'llenar', obj: 'capilares', titulo: 'Llenar el capilar',
      instruccion: 'Inclina el tubo y deja que la sangre suba por capilaridad hasta unas 3/4 partes. Mantén presionado y suelta en la zona verde.',
      pista: 'Ni muy poco ni hasta el borde: hay que dejar espacio para sellar.',
      widget: { type: 'hold', objetivo: [70, 85] },
    },
    {
      id: 'limpiar', obj: 'papel', titulo: 'Limpiar el exterior',
      instruccion: 'Limpia la sangre que quedó por fuera del capilar con papel absorbente, sin tocar la punta.',
      pista: 'La sangre por fuera ensucia la plastilina y la centrífuga.',
      skippable: true,
      omit: { sev: 'menor', msg: 'No limpiaste el exterior del capilar: la sangre por fuera contamina la plastilina, la centrífuga y el lector. (Buena práctica de laboratorio: no es un paso escrito en las guías del curso.)' },
      widget: {
        type: 'choice', options: [
          { label: 'Pasar el papel por el costado del capilar, sin tocar la punta', ok: true },
          { label: 'Secar apoyando la punta del capilar en el papel', ok: false, sev: 'menor', msg: 'Si apoyas la punta, el papel absorbe sangre desde dentro del capilar por capilaridad. Se limpia solo el costado.' },
        ],
      },
    },
    {
      id: 'sellar', obj: 'plastilina', titulo: 'Sellar el capilar',
      instruccion: 'Sella el extremo seco del capilar con plastilina.',
      pista: 'Un mal sellado deja escapar eritrocitos al centrifugar.',
      widget: {
        type: 'choice', options: [
          { label: 'Clavar el extremo seco en la plastilina en posición vertical, girar y retirar', ok: true },
          { label: 'Tocar apenas la plastilina con la punta, para no desperdiciarla', ok: false, sev: 'mayor', msg: 'Un sellado superficial no es hermético: al centrifugar se escapan eritrocitos y el hematocrito sale falsamente bajo.', effect: ctx => { ctx.malSellado = true; } },
          { label: 'Sellar el extremo que tiene sangre', ok: false, sev: 'menor', msg: 'Se sella el extremo seco. Clavar el extremo con sangre empuja la columna hacia arriba y forma burbujas.' },
        ],
      },
    },
    {
      id: 'cargar', obj: 'centrifuga', titulo: 'Cargar la centrífuga',
      instruccion: 'Pon el capilar y su duplicado en ranuras <b>opuestas</b>, con el extremo sellado hacia afuera (contra el borde).',
      pista: 'El rotor tiene que quedar balanceado.',
      widget: { type: 'slots', n: 12 },
    },
    {
      id: 'centrifugar', obj: 'centrifuga', titulo: 'Programar y centrifugar',
      instruccion: 'Necesitas entre 10.000 y 15.000 g durante 5 minutos. Esta centrífuga tiene un radio de rotor de <b>8 cm</b>.',
      pista: 'RCF = 1,118 × 10⁻⁵ × r × RPM².',
      widget: { type: 'dial', radio: 8, rcf: [10000, 15000], minutos: 5 },
    },
    {
      id: 'leer', obj: 'lector', titulo: 'Leer el hematocrito',
      instruccion: 'Lee de inmediato. Mueve la línea hasta el límite superior de los eritrocitos, <b>sin incluir la capa flogística</b> (la franja blanquecina).',
      pista: 'La capa blanquecina son leucocitos y plaquetas, no eritrocitos.',
      widget: { type: 'read' },
    },
    {
      id: 'informe', obj: 'informe', titulo: 'Interpretar e informar',
      instruccion: 'Compara con el intervalo de referencia y revisa si el resultado es coherente con la hemoglobina.',
      pista: 'Hct ≈ Hb × 3 ± 3.',
      widget: {
        type: 'quiz',
        preguntas: [
          ctx => {
            const v = ctx.leido, ref = REF[ctx.caso.sexo];
            const ok = v < ref.min ? 'bajo' : v > ref.max ? 'alto' : 'normal';
            return {
              intro: `<p>${ctx.caso.sexo === 'M' ? 'Hombre' : 'Mujer'} de ${ctx.caso.edad} años. Tu lectura: <b>${v} %</b>. Referencia: <b>${ref.txt}</b>.</p>`,
              pregunta: '¿Cómo está el hematocrito?',
              options: [
                { label: 'Disminuido (compatible con anemia)', ok: ok === 'bajo' },
                { label: 'Dentro del intervalo de referencia', ok: ok === 'normal' },
                { label: 'Aumentado (compatible con poliglobulia)', ok: ok === 'alto' },
              ].map(o => o.ok ? o : { ...o, sev: 'mayor', msg: `Con ${v} % y una referencia de ${ref.txt} (${ref.min}–${ref.max} %), el resultado está ${ok === 'bajo' ? 'disminuido' : ok === 'alto' ? 'aumentado' : 'dentro del intervalo'}.` }),
            };
          },
          ctx => {
            const v = ctx.leido, hb = ctx.caso.hb;
            const lo = round1(hb * 3 - 3), hi = round1(hb * 3 + 3);
            const coherente = v >= lo && v <= hi;
            const extra = ctx.caso.tipo === 'micro' ? ' En una anemia microcítica la hemoglobina baja más que el volumen celular (CHCM baja), por eso la regla falla y hay que revisar el frotis.' : '';
            return {
              intro: `<p>Hemoglobina del mismo paciente: <b>${hb.toString().replace('.', ',')} g/dL</b>.</p>`,
              pregunta: `¿Tu hematocrito (${v} %) es coherente con esa hemoglobina?`,
              options: [
                { label: 'Sí, es coherente (Hb × 3 ± 3)', ok: coherente },
                { label: 'No, hay discrepancia: revisar frotis o investigar interferencias', ok: !coherente },
              ].map(o => o.ok ? o : { ...o, sev: 'menor', msg: `Hb × 3 ± 3 = ${lo.toString().replace('.', ',')} a ${hi.toString().replace('.', ',')} %. Con ${v} % ${coherente ? 'es coherente' : 'hay discrepancia'}.${extra}` }),
            };
          },
        ],
      },
    },
    {
      id: 'desecho', obj: 'desecho', titulo: 'Eliminar los capilares',
      instruccion: 'Desecha los capilares usados.',
      pista: 'Son de vidrio y tienen sangre.',
      skippable: true,
      omit: { sev: 'critico', msg: 'Dejaste los capilares sin eliminar. Son vidrio con sangre: van al contenedor de cortopunzantes.' },
      widget: {
        type: 'choice', options: [
          { label: 'Contenedor amarillo de cortopunzantes', ok: true },
          { label: 'Basurero común, envueltos en papel', ok: false, sev: 'critico', msg: 'Un capilar de vidrio con sangre es un residuo cortopunzante: nunca va a la basura común.' },
          { label: 'Bolsa de residuos especiales (sin contenedor rígido)', ok: false, sev: 'mayor', msg: 'El vidrio perfora la bolsa. Los cortopunzantes van en contenedor rígido.' },
        ],
      },
    },
  ],
};
