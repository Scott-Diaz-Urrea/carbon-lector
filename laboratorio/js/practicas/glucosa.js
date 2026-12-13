/* Práctica: Glucosa por método enzimático GOD-POD (Trinder) y curva de calibración. Química Clínica.

   Fuentes (cursos de Química Clínica 2025-2 y Química Diagnóstica 2026-1, UCEN):
   - Guía de laboratorio "Curva de calibración de glucosa" (15-10-2025): estándares a partir de una solución de
     glucosa de 2,0 mg/mL (200 mg/dL) con 0,2 / 0,4 / 0,6 / 0,8 / 1 mL de estándar y 0,8 / 0,6 / 0,4 / 0,2 / 0 mL de
     agua (total 1 mL), V1 × C1 = V2 × C2, blanco, control y muestras problema procesadas en las mismas
     condiciones, factor de calibración, comparación con la ecuación de la recta.
   - Inserto Human "Glucose liquicolor" (método GOD): oxidación por glucosa oxidasa, H2O2 con 4-aminoantipirina y
     fenol (peroxidasa) formando quinoneimina rojo-violeta; 500 nm (Hg 546), cubeta de 1 cm, 20-25 °C o 37 °C,
     lectura frente a un blanco de reactivo (uno por serie); macro: 20 µL de estándar o muestra + 2.000 µL de
     reactivo, blanco de 2.000 µL; mezclar, incubar 10 min a 20-25 °C o 5 min a 37 °C y leer antes de 60 min;
     c = estándar × ΔA muestra / ΔA estándar; lineal hasta 400 mg/dL (22,2 mmol/L): si es mayor, diluir 1 + 2 con
     agua destilada y multiplicar el resultado por 3; valores normales en suero/plasma en ayunas 75-115 mg/dL
     (4,2-6,2 mmol/L); 1 mg/dL = 0,0555 mmol/L; muestra estable 24 h a 2-8 °C si el suero se separa dentro de 30 min;
     sueros ictéricos interfieren y no pueden usarse; TG hasta 2.500 mg/dL, Hb hasta 500 mg/dL y ácido ascórbico
     hasta 20 mg/dL no interfieren; el reactivo R1 contiene azida de sodio y glucosa oxidasa (EUH208: puede causar
     reacción alérgica; H315/H319/H412) y es estable 2 semanas a 15-25 °C una vez abierto.
   AMPLIACIÓN EXTERNA (avisada en pantalla): criterios de la American Diabetes Association, Standards of Care in Diabetes (Diabetes Care, suplemento anual): glucosa plasmática en ayunas
   (sin ingesta calórica al menos 8 h) ≥ 126 mg/dL = diabetes (requiere confirmación salvo hiperglucemia inequívoca), 100-125 mg/dL = glucemia alterada en ayunas (prediabetes) y < 100 mg/dL normal;
   hipoglucemia de nivel 1 < 70 mg/dL. Ojo: el intervalo del inserto (75-115 mg/dL) es un intervalo de referencia del método, no un criterio diagnóstico.
   Lo que NO está en esas fuentes (y por eso no se pregunta): el rango del control comercial (su PDF es un escaneo); la absorbancia exacta de cada estándar la genera la app con una
   respuesta lineal y error de pipeteo de ±1,5 %, no es un dato real del curso. */

const NOMBRES = ['Camila Rojas', 'Javiera Muñoz', 'Valentina Soto', 'Fernanda Díaz', 'Catalina Pérez',
  'Matías González', 'Benjamín Silva', 'Joaquín Contreras', 'Tomás Morales', 'Diego Araya',
  'Rosa Fuentes', 'Pedro Vargas', 'Elena Castro', 'Luis Reyes', 'Ana Espinoza', 'Jorge Tapia'];
const r = (a, b) => a + Math.random() * (b - a);
const ri = (a, b) => Math.floor(r(a, b + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const fx = (v, d = 1) => (Math.round(v * 10 ** d) / 10 ** d).toString().replace('.', ',');
const f3 = v => v.toFixed(3).replace('.', ',');
const opt = (label, ok, msg, sev = 'mayor', effect) => ok ? { label, ok: true } : { label, ok: false, sev, msg, effect };

const K = 0.0024;                                   // A por mg/dL (respuesta lineal simulada; 200 mg/dL ≈ 0,48)
const ESTANDARES = [[0.2, 40], [0.4, 80], [0.6, 120], [0.8, 160], [1.0, 200]];   // mL de estándar de 200 mg/dL en 1 mL → mg/dL

function nuevoCaso(modo) {
  const sexo = Math.random() < 0.5 ? 'M' : 'F';
  const nombre = pick(NOMBRES.filter(n => (sexo === 'M') === /^(Matías|Benjamín|Joaquín|Tomás|Diego|Pedro|Luis|Jorge)/.test(n)));
  let tipo = pick(['normal', 'normal', 'normal', 'baja', 'alta', 'alta', 'muyalta']);
  if (modo !== 'guiado' && Math.random() < 0.1) tipo = 'ictericia';
  const g = { normal: () => ri(78, 112), baja: () => ri(38, 68), alta: () => ri(130, 290), muyalta: () => ri(420, 560), ictericia: () => ri(85, 130) }[tipo]();
  const id = 'G-' + ri(10000, 99999), mismatch = modo !== 'guiado' && tipo !== 'ictericia' && Math.random() < 0.1;
  const ruido = () => 1 + r(-0.015, 0.015);
  const std = ESTANDARES.map(([ml, c]) => ({ ml, c, a: Math.round(K * c * ruido() * 1000) / 1000 }));
  const blancoA = 0;                                        // las lecturas ya vienen descontadas del blanco (ΔA)
  const dilucion = g > 400;
  const aMuestra = Math.round(K * (dilucion ? g / 3 : g) * ruido() * 1000) / 1000;
  const aSinDiluir = Math.round(K * g * ruido() * 1000) / 1000;
  const k = Math.floor(r(1, 5)), esp = std[k];              // estándar que se usa para el factor (no el de 40)
  return { sexo, nombre, tipo, g, id, idTubo: mismatch ? 'G-' + ri(10000, 99999) : id, mismatch, edad: ri(19, 80), std, blancoA, dilucion, aMuestra, aSinDiluir, esp, tuboEsp: k + 1, ctrl: pick([1, 2]) };
}
const factor = c => c.esp.c / c.esp.a;
const resultado = c => c.aMuestra * factor(c) * (c.dilucion ? 3 : 1);

const orden = ctx => `<div class="orden"><div><b>Orden médica</b><br>${ctx.caso.nombre}<br>Código: <b>${ctx.caso.id}</b><br>Examen: Glucosa (ayunas)</div>
  <div><b>Etiqueta del tubo</b><br>${ctx.caso.nombre}<br>Código: <b>${ctx.caso.idTubo}</b><br>Suero · ${ctx.caso.edad} años${ctx.caso.tipo === 'ictericia' ? '<br><b>Suero muy amarillo (ictérico)</b>' : ''}</div></div>`;

export default {
  id: 'glucosa',
  titulo: 'Glucosa GOD-POD y curva de calibración',
  area: 'Química Clínica',
  minutos: '12–16 min',
  color: '#D35400',
  resumen: 'Estándares por dilución, esquema de pipeteo del inserto, lectura a 500 nm contra el blanco, factor de calibración, muestras fuera de linealidad e interpretación del resultado.',
  fuente: 'Guía de laboratorio de curva de calibración de glucosa (Química Clínica 2025) e inserto Human Glucose liquicolor.',
  ordenTxt: 'orden de glucosa en ayunas',
  pasoResultado: 'informe',
  factor, resultado,

  resultadoHTML(ctx) {
    const c = ctx.caso;
    return `<div class="tbl-wrap"><table class="tbl"><tbody>
      <tr><td>Glucosa real del paciente</td><td>${c.g} mg/dL</td></tr>
      <tr><td>Factor de calibración (${c.esp.c} mg/dL ÷ ${f3(c.esp.a)})</td><td>${fx(factor(c), 1)} mg/dL por unidad de A</td></tr>
      <tr><td>Tu resultado con ese factor${c.dilucion ? ' (× 3 por la dilución 1 + 2)' : ''}</td><td>${fx(resultado(c), 0)} mg/dL</td></tr></tbody></table></div>`;
  },

  teoria: [
    ['Fundamento (Trinder)', 'La <b>glucosa oxidasa</b> oxida la glucosa y forma H₂O₂; la <b>peroxidasa</b> lo usa con 4-aminoantipirina y fenol y genera <b>quinoneimina</b>, de color rojo-violeta, cuya absorbancia a <b>500 nm</b> es proporcional a la glucosa.'],
    ['Esquema de pipeteo (macro)', '<b>20 µL</b> de estándar o muestra + <b>2.000 µL</b> de reactivo; blanco de reactivo de 2.000 µL (uno por serie). Mezclar, incubar <b>10 min a 20–25 °C o 5 min a 37 °C</b> y leer antes de 60 min en cubeta de 1 cm, frente al blanco.'],
    ['Cálculo', '<b>c = C estándar × ΔA muestra / ΔA estándar</b>. La curva con 5 estándares (40, 80, 120, 160 y 200 mg/dL a partir de 200 mg/dL) permite comprobar la linealidad; el <b>factor de calibración</b> es C / A.'],
    ['Linealidad, referencia e interferencias', 'Lineal hasta <b>400 mg/dL</b>: sobre eso, diluir <b>1 + 2</b> con agua destilada y multiplicar por 3. Referencia en ayunas: <b>75–115 mg/dL</b>. Un suero ictérico interfiere y no se usa; triglicéridos hasta 2.500, hemoglobina hasta 500 y ácido ascórbico hasta 20 mg/dL no interfieren.'],
  ],

  objetos: [
    { id: 'guantes', label: 'Guantes y bata', art: 'guantes' },
    { id: 'tubo', label: 'Suero del paciente', art: 'tubo' },
    { id: 'estandares', label: 'Estándares y reactivo', art: 'inoculo' },
    { id: 'espectro', label: 'Espectrofotómetro', art: 'calculadora' },
    { id: 'informe', label: 'Informe', art: 'informe' },
    { id: 'desecho', label: 'Desechos', art: 'desecho' },
  ],

  nuevoCaso,

  pasos: [
    {
      id: 'epp', obj: 'guantes', titulo: 'Ponerse guantes y bata',
      instruccion: 'Antes de tocar el suero y el reactivo, ponte los elementos de protección personal.', pista: 'El reactivo puede causar reacción alérgica e irritación.',
      skippable: true,
      omit: { sev: 'critico', msg: 'Trabajaste sin guantes ni bata: el suero es potencialmente infeccioso y el reactivo (con glucosa oxidasa y azida de sodio) irrita piel y ojos y puede causar una reacción alérgica.' },
      widget: { type: 'tap', texto: 'Te pones la bata abrochada y guantes de procedimiento.', boton: 'Ponerme guantes y bata' },
    },
    {
      id: 'id', obj: 'tubo', titulo: 'Verificar identificación y aspecto del suero',
      instruccion: 'Compara la etiqueta con la orden y mira el suero.', pista: 'Código igual; y un suero ictérico no se puede usar.',
      skippable: true,
      omit: { sev: 'critico', msg: 'No verificaste la identificación ni el aspecto de la muestra: un error de identificación invalida el resultado.' },
      widget: {
        type: 'choice', intro: ctx => orden(ctx),
        options: ctx => ctx.caso.mismatch ? [
          opt('Los códigos no coinciden: no procesar y pedir una nueva muestra', true),
          opt('Coincide el nombre: seguir', false, 'El código del tubo no coincide con el de la orden. No se procesa.', 'critico'),
        ].map(o => o.ok ? { ...o, end: 'Rechazaste correctamente una muestra mal identificada.' } : o)
        : ctx.caso.tipo === 'ictericia' ? [
          { label: 'Suero ictérico: según el inserto interfiere y no puede usarse; solicitar nueva muestra', ok: true, end: 'Correcto: el inserto indica que los sueros ictéricos interfieren en la prueba y no pueden ser usados como muestras.' },
          opt('Procesarlo igual y anotar que estaba amarillo', false, 'El inserto indica que los sueros ictéricos interfieren en la prueba y no pueden ser usados como muestras.', 'mayor'),
        ] : [
          opt('Coinciden y el suero es claro: continuar', true),
          opt('No hace falta revisar', false, 'La identificación y el aspecto del suero siempre se revisan.', 'critico'),
        ],
      },
    },
    {
      id: 'muestra', obj: 'tubo', titulo: 'Condiciones de la muestra',
      instruccion: 'Decide si la muestra sirve según cómo se obtuvo y guardó.', pista: 'Ayunas; suero separado rápido; refrigerado.',
      widget: {
        type: 'choice', options: [
          opt('Suero o plasma en ayunas, separado dentro de 30 min de la toma; estable 24 h a 2–8 °C', true),
          opt('Sangre total que lleva 6 horas sin separar a temperatura ambiente', false, 'La glucosa es estable 24 h a 2–8 °C solo si el suero o plasma se separó dentro de 30 minutos de la toma; si no, las células consumen glucosa y el resultado baja.'),
          opt('Suero separado hace 3 días y guardado a temperatura ambiente', false, 'El inserto garantiza 24 horas a 2–8 °C.'),
        ],
      },
    },
    {
      id: 'dilest', obj: 'estandares', titulo: 'Concentración del estándar',
      instruccion: 'Con la solución patrón de 2,0 mg/mL (200 mg/dL), calcula la concentración del estándar indicado.', pista: 'V1 × C1 = V2 × C2.',
      widget: {
        type: 'calc', guardar: 'rStd', etiqueta: 'Concentración (mg/dL)', ejemplo: 'p. ej. 120', tol: 0, tolAbs: 0.5,
        info: (ctx, g) => `<div class="orden"><div><b>Estándar ${ctx.caso.tuboEsp}</b><br>${fx(ctx.caso.esp.ml, 1)} mL de solución de 200 mg/dL + ${fx(1 - ctx.caso.esp.ml, 1)} mL de agua<br>Volumen total: 1 mL${g ? '<br><small>V1 × C1 = V2 × C2</small>' : ''}</div></div>`,
        esperado: ctx => ctx.caso.esp.c,
        explica: ctx => `${fx(ctx.caso.esp.ml, 1)} mL × 200 mg/dL = 1 mL × C2; C2 = ${ctx.caso.esp.c} mg/dL.`,
      },
    },
    {
      id: 'pipeteo', obj: 'estandares', titulo: 'Esquema de pipeteo',
      instruccion: 'Arma el blanco, el estándar y la muestra con la técnica macro del inserto.', pista: '20 µL de muestra o estándar y 2.000 µL de reactivo; el blanco solo lleva reactivo.',
      widget: {
        type: 'choice', options: [
          opt('Blanco: 2.000 µL de reactivo · Estándar y muestra: 20 µL + 2.000 µL de reactivo', true),
          opt('Estándar y muestra: 200 µL + 2.000 µL de reactivo; sin blanco', false, 'El inserto fija 20 µL de estándar o muestra con 2.000 µL de reactivo y exige un blanco de reactivo por serie.', 'mayor'),
          opt('Estándar y muestra: 20 µL + 2.000 µL de agua; blanco con reactivo', false, 'Sin el reactivo enzimático no se forma el color: el reactivo (R1) va en todos los tubos.', 'mayor'),
          opt('Estándar y muestra: 20 µL + 2.000 µL de reactivo; sin blanco', false, 'Se requiere un blanco de reactivo por serie: el equipo se lleva a cero con él.', 'mayor'),
        ],
      },
    },
    {
      id: 'incubar', obj: 'estandares', titulo: 'Mezclar e incubar',
      instruccion: 'Mezcla los tubos e incuba.', pista: 'Dos opciones de temperatura, con tiempos distintos.',
      widget: {
        type: 'choice', options: [
          opt('Mezclar e incubar 10 min a 20–25 °C (o 5 min a 37 °C)', true),
          opt('Leer de inmediato, sin incubar', false, 'La reacción necesita 10 min a 20–25 °C o 5 min a 37 °C; si lees antes, el color no está completo y la absorbancia sale baja.', 'mayor'),
          opt('Incubar 90 minutos antes de leer', false, 'El inserto pide medir antes de 60 minutos: pasado ese tiempo el color deja de ser estable.', 'menor'),
        ],
      },
    },
    {
      id: 'lectura', obj: 'espectro', titulo: 'Configurar y leer',
      instruccion: 'Elige longitud de onda, cubeta y blanco.', pista: '500 nm, cubeta de 1 cm, a cero con el blanco de reactivo.',
      widget: {
        type: 'choice', options: [
          opt('500 nm (Hg 546), cubeta de 1 cm, a cero con el blanco de reactivo', true),
          opt('340 nm, cubeta de 1 cm, a cero con agua', false, 'El color rojo-violeta de la quinoneimina se lee a 500 nm (Hg 546), frente al blanco de reactivo.', 'mayor'),
          opt('500 nm, a cero con aire, sin blanco', false, 'La lectura es frente a un blanco de reactivo; sin él se suma la absorbancia propia del reactivo.', 'menor'),
        ],
      },
    },
    {
      id: 'factor', obj: 'espectro', titulo: 'Factor de calibración',
      instruccion: 'Con la curva, calcula el factor de calibración usando el estándar indicado.', pista: 'Factor = concentración / absorbancia.',
      widget: {
        type: 'calc', guardar: 'rFac', etiqueta: 'Factor (mg/dL por unidad de A)', ejemplo: 'p. ej. 416', tol: 0.02,
        info: (ctx, g) => `<p class="small">Absorbancias de la curva (ya restado el blanco):</p><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Tubo</th><th>Concentración</th><th>A</th></tr></thead><tbody>${ctx.caso.std.map((s, i) => `<tr><td>${i + 1}</td><td>${s.c} mg/dL</td><td>${f3(s.a)}</td></tr>`).join('')}</tbody></table></div><p>Usa el <b>tubo ${ctx.caso.tuboEsp}</b>.${g ? '<br><small>Factor = C / A</small>' : ''}</p>`,
        esperado: ctx => factor(ctx.caso),
        explica: ctx => `${ctx.caso.esp.c} / ${f3(ctx.caso.esp.a)} = ${fx(factor(ctx.caso), 1)}. Los 5 puntos de la curva dan factores casi iguales: la respuesta es lineal.`,
      },
    },
    {
      id: 'lineal', obj: 'espectro', titulo: 'Linealidad de la muestra',
      instruccion: 'Lee la muestra y decide si el resultado cae dentro del rango lineal.', pista: 'La prueba es lineal hasta 400 mg/dL.',
      widget: {
        type: 'choice',
        intro: ctx => `<div class="orden"><div><b>Muestra de ${ctx.caso.nombre}</b><br>Absorbancia: <b>${f3(ctx.caso.aSinDiluir)}</b><br>Con tu factor: <b>${fx(ctx.caso.aSinDiluir * factor(ctx.caso), 0)} mg/dL</b></div></div>`,
        options: ctx => ctx.caso.dilucion ? [
          opt('Sobre 400 mg/dL: diluir 1 + 2 con agua destilada, repetir y multiplicar por 3', true),
          opt('Informar el valor tal cual', false, 'La prueba es lineal solo hasta 400 mg/dL (22,2 mmol/L): sobre eso hay que diluir la muestra 1 + 2 con agua destilada, repetir y multiplicar por 3.', 'mayor'),
          opt('Diluir 1 + 9 y multiplicar por 10', false, 'El inserto indica la dilución 1 + 2 y multiplicar por 3.', 'menor'),
        ] : [
          opt('Dentro del rango lineal: informar sin diluir', true),
          opt('Diluir 1 + 2 y multiplicar por 3', false, 'El valor está bajo 400 mg/dL: está dentro del rango lineal, no hace falta diluir.', 'menor'),
        ],
      },
    },
    {
      id: 'conc', obj: 'espectro', titulo: 'Concentración de la muestra',
      instruccion: 'Calcula la glucosa de la muestra con tu factor.', pista: 'C = A × factor' + ' (× 3 si diluiste).',
      widget: {
        type: 'calc', guardar: 'rGlu', etiqueta: 'Glucosa (mg/dL)', ejemplo: 'p. ej. 95', tol: 0.02, tolAbs: 1,
        info: (ctx, g) => `<div class="orden"><div><b>Muestra${ctx.caso.dilucion ? ' diluida 1 + 2' : ''}</b><br>Absorbancia: <b>${f3(ctx.caso.aMuestra)}</b><br>Factor: <b>${fx(factor(ctx.caso), 1)}</b>${g ? '<br><small>C = A × factor' + (ctx.caso.dilucion ? ' × 3' : '') + '</small>' : ''}</div></div>`,
        esperado: ctx => resultado(ctx.caso),
        explica: ctx => `${f3(ctx.caso.aMuestra)} × ${fx(factor(ctx.caso), 1)}${ctx.caso.dilucion ? ' × 3' : ''} = ${fx(resultado(ctx.caso), 0)} mg/dL.`,
      },
    },
    {
      id: 'informe', obj: 'informe', titulo: 'Interpretar e informar',
      instruccion: 'Compara con el intervalo de referencia en ayunas.', pista: 'Referencia: 75–115 mg/dL.',
      widget: {
        type: 'quiz',
        preguntas: [
          ctx => {
            const v = Math.round(resultado(ctx.caso)), k = v < 75 ? 'bajo' : v > 115 ? 'alto' : 'normal';
            const m = `Con ${v} mg/dL y una referencia de 75–115 mg/dL en ayunas, el resultado está ${k === 'bajo' ? 'disminuido' : k === 'alto' ? 'aumentado' : 'dentro del intervalo'}.`;
            return {
              intro: `<p>Tu resultado: <b>${v} mg/dL</b> (${fx(v * 0.0555, 1)} mmol/L, con 1 mg/dL = 0,0555 mmol/L).</p>`,
              pregunta: '¿Cómo está la glucosa?',
              options: [opt('Por debajo del intervalo de referencia', k === 'bajo', m), opt('Dentro del intervalo de referencia (75–115 mg/dL)', k === 'normal', m), opt('Por encima del intervalo de referencia', k === 'alto', m)],
            };
          },
          ctx => { const v = Math.round(resultado(ctx.caso)), k = v < 70 ? 'hipo' : v < 100 ? 'norm' : v < 126 ? 'pre' : 'dm', m = `Con ${v} mg/dL en ayunas, según ADA: ${k === 'hipo' ? 'por debajo de 70 (hipoglucemia nivel 1)' : k === 'norm' ? 'normal (< 100)' : k === 'pre' ? 'glucemia alterada en ayunas (100–125)' : '≥ 126: compatible con diabetes, a confirmar con otra prueba'}.`;
            return { intro: `<p>Tu resultado: <b>${v} mg/dL</b>. (Ampliación con fuente externa: criterios ADA en ayunas; el inserto solo da un intervalo de referencia del método, 75–115 mg/dL.)</p>`, pregunta: 'Según los criterios ADA, ¿cómo se clasifica?', options: [opt('Por debajo de 70 mg/dL (hipoglucemia nivel 1)', k === 'hipo', m), opt('Normal (< 100 mg/dL)', k === 'norm', m), opt('Glucemia alterada en ayunas (100–125 mg/dL)', k === 'pre', m), opt('≥ 126 mg/dL: compatible con diabetes, a confirmar', k === 'dm', m)] }; },
          ctx => ({
            intro: '<p>El control de calidad y la curva se procesaron en la misma serie que la muestra.</p>',
            pregunta: '¿Por qué la muestra problema se procesa junto con la curva, en las mismas condiciones?',
            options: [
              opt('Para que el factor y la muestra tengan el mismo reactivo, temperatura y tiempo de reacción', true),
              opt('Para ahorrar reactivo', false, 'El motivo es analítico: la curva y la muestra deben compartir reactivo, temperatura y tiempo para que el factor sea válido.'),
              opt('Porque así no hace falta blanco de reactivo', false, 'El blanco de reactivo es obligatorio en cada serie.'),
            ],
          }),
        ],
      },
    },
    {
      id: 'desecho', obj: 'desecho', titulo: 'Eliminar el material',
      instruccion: 'Desecha el material usado.', pista: 'El reactivo contiene azida de sodio; el suero es biológico.',
      skippable: true,
      omit: { sev: 'critico', msg: 'Dejaste reactivo con azida y suero sin eliminar: se descartan según las regulaciones locales de residuos.' },
      widget: {
        type: 'choice', options: [
          opt('Puntas y suero a residuos biológicos; reactivo usado a residuos químicos según las normas locales', true),
          opt('Todo al lavamanos', false, 'El reactivo contiene azida de sodio y el suero es biológico: no se vierten al desagüe, se eliminan según las regulaciones locales.', 'critico'),
          opt('Basurero común', false, 'Es residuo biológico y químico: no va a la basura común.', 'critico'),
        ],
      },
    },
  ],
};
