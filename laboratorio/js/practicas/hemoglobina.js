/* Práctica: Hemoglobina por el método de la cianmetahemoglobina (HiCN, método de referencia ICSH).

   Fuentes (curso de Hematología, UCEN 2026):
   - Manual de Hematología Clínica 1ª parte (ver. 10, enero 2026): fundamento (Drabkin: ferricianuro
     oxida Hb a metahemoglobina, el cianuro forma HiCN, máximo a 540 nm; detergente no iónico para lisar),
     técnica (5 mL de Drabkin, 20 µL de sangre con pipeta de Sahli o micropipeta, limpiar el exterior,
     enjuagar varias veces, mezclar, esperar el tiempo del inserto, leer con Drabkin como blanco,
     convertir con curva o factor de calibración), reactivo claro, amarillo pálido, pH 7,0-7,4 y lectura 0
     frente a agua a 540 nm, causas de error (lista), intervalo de referencia hombre 16 ± 2 y mujer 14 ± 2 g/dL.
   - Inserto Human (Hb colorimétrica): Hg 546 (540) nm, 1 cm, 20-25 °C; macro 5 mL + 20 µL; leer tras
     al menos 3 minutos; factor 36,8 × A (g/dL); color estable ~2 h protegido de la luz; el reactivo
     turbio o incoloro no se usa; se guarda en vidrio oscuro; sangre capilar o venosa EDTA.
   - Clase INTRO LAB 02 y su recurso (ver. 1.0): HiCN es el método de referencia (ICSH/CLSI); lipemia
     eleva falsamente la Hb y la CHCM; CHCM = Hb × 100 / Hto, > 36,5-37 g/dL es improbable
     e indica buscar interferencias; regla Hto ≈ Hb × 3 ± 3.
   Convención de la app (avisada): el patrón se mide en el mismo paso para calcular el factor; el factor
   36,8 del inserto es el valor "de fábrica" y el del patrón cae cerca (±1 %).
   AMPLIACIÓN EXTERNA (avisada en pantalla): manejo de la muestra lipémica. La turbidez por lípidos aumenta falsamente la hemoglobina; en hematología se corrige con sustitución del plasma
   por un volumen igual de solución salina (previa centrifugación) o midiendo la hemoglobina del plasma y restándola, y se informa la lipemia (ver Handling of lipemic samples in the clinical laboratory,
   Adv Lab Med 2023, doi 10.1515/almed-2023-0003, y Lipemia and hyperleukocytosis can lead to CBC errors, MLO). Esas fuentes se centran en analizadores automáticos; no se encontró una
   fuente específica del método manual de Drabkin, así que la pregunta se limita al principio de reemplazo de plasma y a anotar la observación. */

const NOMBRES = ['Camila Rojas', 'Javiera Muñoz', 'Valentina Soto', 'Fernanda Díaz', 'Catalina Pérez',
  'Matías González', 'Benjamín Silva', 'Joaquín Contreras', 'Tomás Morales', 'Diego Araya',
  'Rosa Fuentes', 'Pedro Vargas', 'Elena Castro', 'Luis Reyes', 'Ana Espinoza', 'Jorge Tapia'];
const REF = { M: { min: 14, max: 18, txt: '16 ± 2 g/dL' }, F: { min: 12, max: 16, txt: '14 ± 2 g/dL' } };
const FACTOR = 36.8;

const r = (a, b) => a + Math.random() * (b - a);
const ri = (a, b) => Math.floor(r(a, b + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const r1 = v => Math.round(v * 10) / 10;
const f1 = v => (Math.round(v * 10) / 10).toString().replace('.', ',');
const f3 = v => v.toFixed(3).replace('.', ',');

function nuevoCaso(modo) {
  const sexo = Math.random() < 0.5 ? 'M' : 'F';
  const nombre = pick(NOMBRES.filter(n => (sexo === 'M') === /^(Matías|Benjamín|Joaquín|Tomás|Diego|Pedro|Luis|Jorge)/.test(n)));
  const tipo = pick(['normal', 'normal', 'anemia', 'poliglobulia', 'lipemia']);
  let hb;
  if (tipo === 'normal') hb = sexo === 'M' ? r(14.5, 17.5) : r(12.5, 15.5);
  if (tipo === 'anemia') hb = sexo === 'M' ? r(8.5, 13) : r(7.5, 11.5);
  if (tipo === 'poliglobulia') hb = sexo === 'M' ? r(18.8, 21) : r(17, 19.5);
  if (tipo === 'lipemia') hb = sexo === 'M' ? r(14.5, 16.5) : r(12.5, 14.5);
  hb = r1(hb);
  const lip = tipo === 'lipemia' ? r1(r(1.5, 2.2)) : 0;          // aumento falso por turbidez (> 1 g/dL, manual)
  const hct = r1(hb * 100 / r(34, 35.5));          // Hto según una CHCM normal (34-35,5 g/dL)
  const id = 'H-' + ri(10000, 99999);
  const mismatch = modo !== 'guiado' && Math.random() < 0.12;
  const cStd = pick([12, 16, 20]);
  const aStd = Math.round(cStd / FACTOR * (1 + r(-0.01, 0.01)) * 1000) / 1000;
  return { tipo, sexo, nombre, edad: ri(19, 78), hb, lip, hct, id, idTubo: mismatch ? 'H-' + ri(10000, 99999) : id, mismatch, cStd, aStd };
}

/* Absorbancia de la muestra según cómo se trabajó. */
function absorbancia(ctx) {
  const c = ctx.caso;
  let hb = c.hb + c.lip;
  hb *= ctx.mult || 1;
  hb *= ctx.fraccion || 1;
  if (ctx.sinHomog) hb *= 0.93;
  return Math.max(0.01, Math.round(hb / FACTOR * 1000) / 1000);
}
const factorStd = c => Math.round(c.cStd / c.aStd * 10) / 10;

const orden = ctx => `<div class="orden"><div><b>Orden médica</b><br>${ctx.caso.nombre}<br>Código: <b>${ctx.caso.id}</b><br>Examen: Hemoglobina</div>
  <div><b>Etiqueta del tubo</b><br>${ctx.caso.nombre}<br>Código: <b>${ctx.caso.idTubo}</b><br>EDTA K2 · ${ctx.caso.edad} años</div></div>`;

export default {
  id: 'hemoglobina',
  titulo: 'Hemoglobina por cianmetahemoglobina',
  area: 'Hematología',
  minutos: '8–12 min',
  color: '#C0392B',
  resumen: 'Reactivo de Drabkin, dilución de la sangre, lectura a 540 nm contra el blanco, factor de calibración con el patrón e interpretación (incluida la lipemia y la CHCM).',
  fuente: 'Manual de Hematología Clínica (ver. 10, 2026), inserto del reactivo y clase INTRO LAB 02 (Hematocrito y hemoglobina), UCEN.',
  ordenTxt: 'orden de hemoglobina',
  pasoResultado: 'informe',
  REF, FACTOR,

  resultadoHTML(ctx) {
    const c = ctx.caso, a = absorbancia(ctx);
    return `<div class="tbl-wrap"><table class="tbl"><tbody>
      <tr><td>Hemoglobina real del paciente</td><td>${f1(c.hb)} g/dL</td></tr>
      <tr><td>Absorbancia de tu muestra</td><td>${f3(a)}</td></tr>
      <tr><td>Hemoglobina que da tu técnica (A × ${f1(FACTOR)})</td><td>${f1(a * FACTOR)} g/dL</td></tr>
      ${c.lip ? `<tr><td>Interferencia por lipemia</td><td>+${f1(c.lip)} g/dL</td></tr>` : ''}
      </tbody></table></div>`;
  },

  teoria: [
    ['Fundamento', 'Un detergente no iónico lisa los eritrocitos; el <b>ferricianuro de potasio</b> oxida la hemoglobina a metahemoglobina y el <b>cianuro</b> la convierte en <b>cianmetahemoglobina</b>, estable y con máximo a <b>540 nm</b>. Convierte Hb, carboxihemoglobina y metahemoglobina (no la sulfohemoglobina, una fracción mínima). Es el método de referencia del ICSH/OMS.'],
    ['Técnica', '<b>5 mL</b> de Drabkin + <b>20 µL</b> de sangre (pipeta de Sahli o micropipeta), exterior de la pipeta limpio, enjuagar varias veces, mezclar y leer tras <b>3 minutos o más</b> con <b>Drabkin como blanco</b>. El reactivo debe ser claro, amarillo pálido (pH 7,0–7,4) y dar lectura cero frente a agua a 540 nm. Va en vidrio oscuro; nunca congelado ni en polipropileno.'],
    ['Cálculo', 'Con el patrón: <b>factor = concentración / absorbancia</b>. Para la muestra: <b>Hb (g/dL) = A × factor</b> (el inserto da 36,8 para 5 mL + 20 µL).'],
    ['Referencia e interferencias', 'Hombre 16 ± 2 g/dL; mujer 14 ± 2 g/dL. Hiperlipidemia, proteínas anormales o leucocitosis sobre 50.000/µL pueden <b>aumentar falsamente</b> la Hb en más de 1 g/dL. <b>CHCM = Hb × 100 / Hto</b>: sobre 36,5–37 g/dL es improbable y obliga a buscar interferencias. Regla Hto ≈ Hb × 3 ± 3.'],
  ],

  objetos: [
    { id: 'guantes', label: 'Guantes y bata', art: 'guantes' },
    { id: 'tubo', label: 'Tubo con sangre', art: 'tubo' },
    { id: 'drabkin', label: 'Reactivo de Drabkin', art: 'medio' },
    { id: 'papel', label: 'Papel absorbente', art: 'papel' },
    { id: 'espectro', label: 'Espectrofotómetro', art: 'calculadora' },
    { id: 'informe', label: 'Informe', art: 'informe' },
    { id: 'desecho', label: 'Desechos', art: 'desecho' },
  ],

  nuevoCaso,

  pasos: [
    {
      id: 'epp', obj: 'guantes', titulo: 'Ponerse guantes y bata',
      instruccion: 'Antes de tocar la muestra, ponte los elementos de protección personal.', pista: 'Toda sangre es potencialmente infecciosa; además el reactivo contiene cianuro.',
      skippable: true,
      omit: { sev: 'critico', msg: 'Trabajaste sin guantes ni bata. La sangre es potencialmente infecciosa y el reactivo de Drabkin contiene cianuro (tóxico: no ingerir ni inhalar, evitar el contacto con la piel).' },
      widget: { type: 'tap', texto: 'Te pones la bata abrochada y guantes de procedimiento.', boton: 'Ponerme guantes y bata' },
    },
    {
      id: 'id', obj: 'tubo', titulo: 'Verificar identificación',
      instruccion: 'Compara la etiqueta del tubo con la orden médica.', pista: 'El código del tubo debe ser el mismo de la orden.',
      skippable: true,
      omit: { sev: 'critico', msg: 'No verificaste la identificación de la muestra. Un error de identificación invalida cualquier resultado.' },
      widget: {
        type: 'choice',
        intro: ctx => orden(ctx),
        options: ctx => ctx.caso.mismatch ? [
          { label: 'Los códigos no coinciden: no procesar y solicitar una nueva muestra', ok: true, end: 'Rechazaste correctamente una muestra mal identificada.' },
          { label: 'Coincide el nombre: seguir', ok: false, sev: 'critico', msg: 'El código del tubo no coincide con el de la orden. La muestra no se procesa y se pide una nueva.' },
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
      omit: { sev: 'mayor', msg: 'No homogeneizaste el tubo: la porción que pipeteas no representa a la muestra y la hemoglobina sale alterada.', effect: ctx => { ctx.sinHomog = true; } },
      widget: { type: 'count', objetivo: [10, 12] },
    },
    {
      id: 'observar', obj: 'tubo', titulo: 'Observar la muestra',
      instruccion: 'Mira el plasma del tubo antes de pipetear y decide cómo lo registras.', pista: 'La lipemia es una interferencia conocida de esta técnica.',
      widget: {
        type: 'choice',
        intro: ctx => `<p>Plasma del tubo: <b>${ctx.caso.tipo === 'lipemia' ? 'turbio, blanquecino' : 'claro, amarillo'}</b>.</p>`,
        options: ctx => ctx.caso.tipo === 'lipemia' ? [
          { label: 'Muestra lipémica: anotarlo, porque puede aumentar falsamente la Hb', ok: true },
          { label: 'Plasma normal, sin observaciones', ok: false, sev: 'mayor', msg: 'El plasma turbio y blanquecino es lipemia: dispersa la luz y eleva falsamente la absorbancia (manual: más de 1 g/dL). Debe registrarse.' },
        ] : [
          { label: 'Plasma normal, sin observaciones', ok: true },
          { label: 'Muestra lipémica: anotar una interferencia', ok: false, sev: 'menor', msg: 'El plasma es claro y amarillo: no hay lipemia.' },
        ],
      },
    },
    {
      id: 'reactivo', obj: 'drabkin', titulo: 'Elegir el reactivo de Drabkin',
      instruccion: 'Tienes cuatro frascos de reactivo. Usa el que corresponde.', pista: 'Claro, amarillo pálido, bien conservado, en vidrio oscuro.',
      widget: {
        type: 'choice',
        options: [
          { label: 'Claro, amarillo pálido, en frasco de vidrio oscuro', ok: true },
          { label: 'Turbio, guardado en vidrio oscuro', ok: false, sev: 'mayor', msg: 'Un reactivo turbio no se usa: el inserto exige que sea claro y amarillo pálido.', effect: ctx => { ctx.mult = (ctx.mult || 1) * 1.05; } },
          { label: 'Incoloro, en vidrio oscuro', ok: false, sev: 'mayor', msg: 'Un reactivo incoloro no se usa: debe ser amarillo pálido (el color indica que contiene el ferricianuro).', effect: ctx => { ctx.mult = (ctx.mult || 1) * 0.9; } },
          { label: 'Claro, guardado en un frasco de polipropileno', ok: false, sev: 'mayor', msg: 'En polipropileno se pierden grupos cianuro: se forma metahemoglobina en vez de HiCN y los valores salen falsamente disminuidos.', effect: ctx => { ctx.mult = (ctx.mult || 1) * 0.88; } },
        ],
      },
    },
    {
      id: 'vol', obj: 'drabkin', titulo: 'Dispensar el reactivo y la muestra',
      instruccion: 'Con el reactivo adecuado, define los volúmenes de la técnica macro del inserto.', pista: '5 mL de reactivo y 20 µL de sangre.',
      widget: {
        type: 'choice',
        options: [
          { label: '5 mL de Drabkin y 20 µL de sangre', ok: true },
          { label: '1 mL de Drabkin y 20 µL de sangre', ok: false, sev: 'mayor', msg: 'Con 1 mL la dilución es 1:51 y no 1:251: la absorbancia sale unas 5 veces mayor y el factor 36,8 ya no sirve.', effect: ctx => { ctx.mult = (ctx.mult || 1) * 251 / 51; } },
          { label: '5 mL de Drabkin y 5 µL de sangre', ok: false, sev: 'mayor', msg: 'Con 5 µL la dilución es 1:1001: la absorbancia sale cuatro veces menor y el factor 36,8 ya no sirve.', effect: ctx => { ctx.mult = (ctx.mult || 1) * 0.25; } },
        ],
      },
    },
    {
      id: 'pipeta', obj: 'papel', titulo: 'Limpiar la punta de la pipeta',
      instruccion: 'Tomaste 20 µL de sangre. Limpia y seca bien el exterior de la pipeta o de la punta antes de dispensar.', pista: 'El exceso de sangre por fuera es una causa de error del manual.',
      skippable: true,
      omit: { sev: 'mayor', msg: 'No limpiaste el exterior de la pipeta: la sangre adherida entra al reactivo y la hemoglobina sale falsamente aumentada (error listado en el manual).', effect: ctx => { ctx.mult = (ctx.mult || 1) * 1.06; } },
      widget: {
        type: 'choice', options: [
          { label: 'Pasar el papel por el costado, sin tocar la punta', ok: true },
          { label: 'Apoyar la punta en el papel para secarla', ok: false, sev: 'mayor', msg: 'El papel absorbe sangre desde dentro de la punta y el volumen medido deja de ser 20 µL.', effect: ctx => { ctx.mult = (ctx.mult || 1) * 0.9; } },
        ],
      },
    },
    {
      id: 'enjuagar', obj: 'drabkin', titulo: 'Dispensar y enjuagar',
      instruccion: 'Introduce la punta en el reactivo y deposita la sangre.', pista: 'La punta debe quedar sin sangre.',
      widget: {
        type: 'choice', options: [
          { label: 'Aspirar y expulsar varias veces hasta que la punta quede sin sangre, y mezclar', ok: true },
          { label: 'Expulsar una sola vez y retirar la punta', ok: false, sev: 'mayor', msg: 'Queda sangre en la punta: se dispensa menos de 20 µL y la dilución es incompleta (causas de error del manual). La hemoglobina sale baja.', effect: ctx => { ctx.fraccion = 0.9; } },
        ],
      },
    },
    {
      id: 'tiempo', obj: 'espectro', titulo: 'Esperar el tiempo de reacción',
      instruccion: 'Decide cuánto esperar antes de leer.', pista: 'El inserto fija un mínimo; el color se mantiene por un tiempo limitado.',
      widget: {
        type: 'choice', options: [
          { label: 'Esperar al menos 3 minutos (tiempo del inserto) y leer', ok: true },
          { label: 'Leer de inmediato', ok: false, sev: 'mayor', msg: 'Leer antes del tiempo mínimo de reacción es una causa de error: la conversión no ha terminado y la absorbancia sale baja.', effect: ctx => { ctx.fraccion = (ctx.fraccion || 1) * 0.8; } },
          { label: 'Dejar el tubo varias horas a la luz para estar seguro', ok: false, sev: 'menor', msg: 'El color es estable cerca de 2 horas y protegido de la luz; esperar más a la luz puede alterar la lectura.' },
        ],
      },
    },
    {
      id: 'blanco', obj: 'espectro', titulo: 'Configurar el espectrofotómetro',
      instruccion: 'Elige la longitud de onda y el blanco.', pista: 'Cubeta de 1 cm; el blanco es el propio reactivo.',
      widget: {
        type: 'choice', options: [
          { label: '540 nm, cubeta de 1 cm, blanco con solución de Drabkin', ok: true },
          { label: '620 nm, cubeta de 1 cm, blanco con solución de Drabkin', ok: false, sev: 'mayor', msg: 'La HiCN absorbe con máximo a 540 nm: a otra longitud de onda la lectura es menor y no corresponde al método.', effect: ctx => { ctx.mult = (ctx.mult || 1) * 0.5; } },
          { label: '540 nm, sin blanco (lectura directa)', ok: false, sev: 'mayor', msg: 'La lectura se hace frente al blanco de reactivo; sin él se incluye la absorbancia del propio reactivo.', effect: ctx => { ctx.mult = (ctx.mult || 1) * 1.03; } },
        ],
      },
    },
    {
      id: 'factor', obj: 'espectro', titulo: 'Factor de calibración con el patrón',
      instruccion: 'Lee el patrón de hemoglobina y calcula el factor de calibración.', pista: 'Factor = concentración del patrón / absorbancia del patrón.',
      widget: {
        type: 'calc', guardar: 'rFactor', etiqueta: 'Factor (g/dL por unidad de A)', ejemplo: 'p. ej. 36,8', tol: 0.01,
        info: (ctx, g) => `<div class="orden"><div><b>Patrón de hemoglobina</b><br>Concentración: <b>${ctx.caso.cStd} g/dL</b><br>Absorbancia (a 540 nm): <b>${f3(ctx.caso.aStd)}</b>${g ? '<br><small>Factor = concentración / absorbancia</small>' : ''}</div></div>`,
        esperado: ctx => factorStd(ctx.caso),
        explica: ctx => `${ctx.caso.cStd} / ${f3(ctx.caso.aStd)} = ${f1(factorStd(ctx.caso))} (el inserto da 36,8 para esta técnica).`,
      },
    },
    {
      id: 'hb', obj: 'espectro', titulo: 'Calcular la hemoglobina',
      instruccion: 'Lee la muestra y calcula la hemoglobina con tu factor.', pista: 'Hb = absorbancia × factor.',
      widget: {
        type: 'calc', guardar: 'rHb', etiqueta: 'Hemoglobina (g/dL)', ejemplo: 'p. ej. 14,5', tol: 0.02,
        info: (ctx, g) => `<div class="orden"><div><b>Muestra de ${ctx.caso.nombre}</b><br>Absorbancia: <b>${f3(absorbancia(ctx))}</b><br>Tu factor: <b>${f1(factorStd(ctx.caso))}</b>${g ? '<br><small>Hb = A × factor</small>' : ''}</div></div>`,
        esperado: ctx => absorbancia(ctx) * factorStd(ctx.caso),
        explica: ctx => `${f3(absorbancia(ctx))} × ${f1(factorStd(ctx.caso))} = ${f1(absorbancia(ctx) * factorStd(ctx.caso))} g/dL.`,
      },
    },
    {
      id: 'informe', obj: 'informe', titulo: 'Interpretar e informar',
      instruccion: 'Compara con el intervalo de referencia y revisa si el resultado es coherente con el hematocrito.', pista: 'CHCM = Hb × 100 / Hto; sobre 37 es improbable.',
      widget: {
        type: 'quiz',
        preguntas: ctx => [
          ctx => {
            const v = Math.round(absorbancia(ctx) * factorStd(ctx.caso) * 10) / 10, ref = REF[ctx.caso.sexo];
            const k = v < ref.min ? 'bajo' : v > ref.max ? 'alto' : 'normal';
            return {
              intro: `<p>${ctx.caso.sexo === 'M' ? 'Hombre' : 'Mujer'} de ${ctx.caso.edad} años. Tu resultado: <b>${f1(v)} g/dL</b>. Referencia: <b>${ref.txt}</b>.</p>`,
              pregunta: '¿Cómo está la hemoglobina?',
              options: [
                { label: 'Disminuida (compatible con anemia)', ok: k === 'bajo' },
                { label: 'Dentro del intervalo de referencia', ok: k === 'normal' },
                { label: 'Aumentada (compatible con poliglobulia)', ok: k === 'alto' },
              ].map(o => o.ok ? o : { ...o, sev: 'mayor', msg: `Con ${f1(v)} g/dL y una referencia de ${ref.txt} (${ref.min}–${ref.max}), el resultado está ${k === 'bajo' ? 'disminuido' : k === 'alto' ? 'aumentado' : 'dentro del intervalo'}.` }),
            };
          },
          ctx => {
            const v = Math.round(absorbancia(ctx) * factorStd(ctx.caso) * 10) / 10, hct = ctx.caso.hct, chcm = Math.round(v * 100 / hct * 10) / 10;
            const raro = chcm > 37;                       // clase: sobre 36,5-37 es improbable
            return {
              intro: `<p>Hematocrito del mismo paciente: <b>${f1(hct)} %</b>. CHCM = ${f1(v)} × 100 / ${f1(hct)} = <b>${f1(chcm)} g/dL</b>.</p>`,
              pregunta: '¿Qué concluyes de la CHCM?',
              options: [
                { label: 'Es biológicamente improbable (sobre 36,5–37): investigar interferencias, como lipemia', ok: raro },
                { label: 'Es coherente: la hemoglobina concuerda con el hematocrito', ok: !raro },
              ].map(o => o.ok ? o : { ...o, sev: 'mayor', msg: raro ? `Una CHCM de ${f1(chcm)} g/dL supera el límite de solubilidad de la hemoglobina en el eritrocito (36,5–37): hay que buscar interferencias (lipemia, turbidez).` : `Una CHCM de ${f1(chcm)} g/dL está dentro de lo esperable (hasta ~36,5): no hay discrepancia.` }),
            };
          },
          ctx => ({
              intro: '<p>La muestra era lipémica y tu lectura quedó aumentada. (Ampliación con fuentes externas: manejo de muestras lipémicas en hematología.)</p>',
              pregunta: '¿Cómo informas?',
              options: [
                { label: 'Reemplazar el plasma por un volumen igual de solución salina (previa centrifugación), repetir la determinación e informar con la observación de lipemia', ok: true },
                { label: 'Informar solo la observación de lipemia, sin corregir el resultado', ok: false, sev: 'menor', msg: 'Anotar la lipemia es necesario, pero en hematología se corrige la turbidez reemplazando el plasma por solución salina (o descontando la hemoglobina del plasma) y se repite la medición.' },
                { label: 'Informar el valor sin comentarios', ok: false, sev: 'mayor', msg: 'La lipemia puede aumentar la hemoglobina más de 1 g/dL: el informe debe advertirlo y el resultado corregirse para que el clínico no lo sobreestime.' },
              ],
          }),
        ].filter((p, i) => i < 2 || ctx.caso.lip),
      },
    },
    {
      id: 'desecho', obj: 'desecho', titulo: 'Eliminar el material',
      instruccion: 'El reactivo con sangre contiene cianuro. Elige dónde se elimina.', pista: 'Los reactivos con cianuro no van al desagüe común.',
      skippable: true,
      omit: { sev: 'critico', msg: 'Dejaste el reactivo y las puntas sin eliminar. Contienen cianuro y sangre: se descartan según las normas locales de residuos peligrosos.' },
      widget: {
        type: 'choice', options: [
          { label: 'Recipiente de residuos peligrosos para el reactivo con cianuro; puntas al cortopunzante', ok: true },
          { label: 'Desagüe del lavamanos con abundante agua', ok: false, sev: 'critico', msg: 'El inserto pide descartar según las regulaciones locales: el cianuro no va al desagüe (además, nunca ponerlo en contacto con ácidos).' },
          { label: 'Basurero común', ok: false, sev: 'critico', msg: 'Es un residuo peligroso y con sangre: no va a la basura común.' },
        ],
      },
    },
  ],
};
