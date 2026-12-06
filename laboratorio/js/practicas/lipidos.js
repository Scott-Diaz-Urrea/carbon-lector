/* Práctica: Perfil lipídico (colesterol total, triglicéridos, HDL y LDL por Friedewald). Química Clínica.

   Fuentes (aula, Química Clínica 2025-2):
   - Guía de laboratorio "Perfil lipídico I y II" (TM.M Sc. Yanara Pavez): determinaciones en suero o plasma (EDTA de elección), ayuno de unos
     12 horas (en el plasma posprandial hay quilomicrones), HDL-C con el inserto (precipitación) y LDL con la fórmula de Friedewald,
     interpretación clínica del colesterol total, triglicéridos, HDL y LDL (basado en NCEP).
   - Insertos Human (leídos como imagen, son escaneos): Cholesterol liquicolor CHOD-PAP (10 µL de muestra + 1.000 µL de reactivo,
     blanco de reactivo, incubar 10 min a 20-25 °C o 5 min a 37 °C, 500 nm, C = 553 × ΔA mg/dL, lineal hasta 750 mg/dL con dilución 1 + 2
     y × 3, referencia en adultos ≤ 190 mg/dL); Triglycerides liquicolor mono GPO-PAP (estándar de 200 mg/dL, C = 200 × ΔA muestra / ΔA
     estándar, lineal hasta 1.000 mg/dL con dilución 1 + 4 y × 5, riesgo aterosclerótico sospechoso sobre 150 y elevado sobre 200 mg/dL);
     HDL Cholesterol (precipitación): 500 µL de muestra + 1.000 µL de precipitante, 10 min, centrifugar 2 min a 10.000 g, medir el
     sobrenadante con el reactivo de colesterol, a 500 nm C = 180 × ΔA mg/dL (macro, ya incluye la dilución), si el sobrenadante no es
     claro diluir 1:1 con NaCl 0,9 % y multiplicar por 2; HDL hombres > 55 pronóstico favorable, 35-55 riesgo estándar, < 35 indicador de
     riesgo; mujeres > 65, 45-65 y < 45; LDL = CT − HDL − TG/5 (mg/dL), sospechoso desde 150 y elevado desde 190 mg/dL.
   AMPLIACIÓN EXTERNA (avisada en pantalla): validez de Friedewald. Friedewald WT, Levy RI, Fredrickson DS, Clin Chem 1972;18:499-502 (el cálculo no es aplicable con
   triglicéridos ≥ 400 mg/dL; los laboratorios no informan LDL calculado y recurren a una medición directa o a ecuaciones alternativas como Martin/Hopkins);
   ver también Martin SS et al., JAMA 2013;310:2061 y Sampson M et al., JAMA Cardiol 2020;5:540 (PMID 32101259).
   Las absorbancias y los pacientes son simulados. */

const r = (a, b) => a + Math.random() * (b - a);
const ri = (a, b) => Math.floor(r(a, b + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const fx = (v, d = 1) => (Math.round(v * 10 ** d) / 10 ** d).toString().replace('.', ',');
const f3 = v => v.toFixed(3).replace('.', ',');
const opt = (label, ok, msg, sev = 'mayor') => ok ? { label, ok: true } : { label, ok: false, sev, msg };
const NOMBRES = ['Camila Rojas', 'Javiera Muñoz', 'Valentina Soto', 'Fernanda Díaz', 'Catalina Pérez', 'Matías González', 'Benjamín Silva', 'Joaquín Contreras', 'Tomás Morales', 'Diego Araya', 'Rosa Fuentes', 'Pedro Vargas', 'Elena Castro', 'Luis Reyes', 'Ana Espinoza', 'Jorge Tapia'];
const DSTD_TG = 0.300;

function nuevoCaso(modo) {
  const sexo = Math.random() < 0.5 ? 'M' : 'F';
  const nombre = pick(NOMBRES.filter(n => (sexo === 'M') === /^(Matías|Benjamín|Joaquín|Tomás|Diego|Pedro|Luis|Jorge)/.test(n)));
  const tipo = pick(['normal', 'normal', 'hipercol', 'mixta', 'hipoalfa', 'hipertg', 'tgmuyalto']);
  const hdlN = sexo === 'M' ? [56, 78] : [66, 88], hdlB = sexo === 'M' ? [26, 34] : [30, 44];
  let ct, tg, hdl;
  if (tipo === 'normal') { ct = ri(150, 188); tg = ri(60, 140); hdl = ri(...hdlN); }
  if (tipo === 'hipercol') { ct = ri(250, 330); tg = ri(80, 140); hdl = ri(...hdlN); }
  if (tipo === 'mixta') { ct = ri(240, 310); tg = ri(220, 380); hdl = ri(...hdlB); }
  if (tipo === 'hipoalfa') { ct = ri(160, 195); tg = ri(110, 190); hdl = ri(...hdlB); }
  if (tipo === 'tgmuyalto') { ct = ri(230, 330); tg = ri(430, 780); hdl = ri(sexo === 'M' ? 30 : 38, sexo === 'M' ? 44 : 55); }
  if (tipo === 'hipertg') { ct = ri(190, 250); tg = ri(260, 390); hdl = ri(sexo === 'M' ? 38 : 48, sexo === 'M' ? 52 : 62); }
  const ldl = ct - hdl - tg / 5;
  const noAyuno = modo !== 'guiado' && Math.random() < 0.12;
  const id = 'L-' + ri(10000, 99999), mismatch = modo !== 'guiado' && !noAyuno && Math.random() < 0.08;
  const n = () => 1 + r(-0.01, 0.01), dStd = DSTD_TG;
  return { sexo, nombre, tipo, ct, tg, hdl, ldl, edad: ri(25, 75), noAyuno, id, idTubo: mismatch ? 'L-' + ri(10000, 99999) : id, mismatch,
    dCt: Math.round(ct / 553 * n() * 1e4) / 1e4, dTg: Math.round(tg / 200 * dStd * n() * 1e4) / 1e4, dHdl: Math.round(hdl / 180 * n() * 1e4) / 1e4, dStd, lin: pick(['ct', 'tg']) };
}
const ct = c => c.dCt * 553, tg = c => c.dTg / c.dStd * 200, hdl = c => c.dHdl * 180, ldl = c => ct(c) - hdl(c) - tg(c) / 5;
const hdlCls = (c, v) => c.sexo === 'M' ? (v > 55 ? 'fav' : v >= 35 ? 'std' : 'riesgo') : (v > 65 ? 'fav' : v >= 45 ? 'std' : 'riesgo');
const orden = ctx => `<div class="orden"><div><b>Orden médica</b><br>${ctx.caso.nombre}<br>Código: <b>${ctx.caso.id}</b><br>Perfil lipídico</div><div><b>Etiqueta del tubo</b><br>${ctx.caso.nombre}<br>Código: <b>${ctx.caso.idTubo}</b><br>Suero · ${ctx.caso.edad} años · ${ctx.caso.noAyuno ? '<b>comió hace 2 horas</b>' : 'en ayunas de 12 horas'}</div></div>`;
const calc = (id, obj, titulo, instruccion, pista, etiqueta, ejemplo, info, esperado, explica, tolAbs = 0) => ({ id, obj, titulo, instruccion, pista, widget: { type: 'calc', guardar: 'r_' + id, etiqueta, ejemplo, tol: 0.015, tolAbs, info, esperado, explica } });

export default {
  id: 'lipidos', titulo: 'Perfil lipídico: CT, TG, HDL y LDL', area: 'Química Clínica', minutos: '14–18 min', color: '#E67E22',
  resumen: 'Ayuno y muestra, precipitación del HDL, esquema de pipeteo de los insertos Human, cálculo de colesterol, triglicéridos y HDL, LDL por Friedewald e interpretación según el riesgo.',
  fuente: 'Guía de perfil lipídico de Química Clínica 2025 (UCEN) e insertos Human de colesterol, triglicéridos y HDL.',
  ordenTxt: 'orden de perfil lipídico', pasoResultado: 'interpreta',
  ct, tg, hdl, ldl, hdlCls,

  resultadoHTML(ctx) {
    const c = ctx.caso;
    return `<div class="tbl-wrap"><table class="tbl"><tbody>
      <tr><td>Colesterol total</td><td>${c.ct} mg/dL (ref. ≤ 190)</td></tr>
      <tr><td>Triglicéridos</td><td>${c.tg} mg/dL (sospechoso &gt; 150, elevado &gt; 200)</td></tr>
      <tr><td>HDL-C</td><td>${c.hdl} mg/dL</td></tr>
      <tr><td>LDL-C (Friedewald)</td><td>${fx(c.ldl, 0)} mg/dL (sospechoso ≥ 150, elevado ≥ 190)</td></tr></tbody></table></div>`;
  },

  teoria: [
    ['Muestra', 'Suero o plasma (EDTA de elección según la guía). Ayuno de <b>unas 12 horas</b>: en el plasma posprandial hay quilomicrones y alteran los triglicéridos y el resto del perfil.'],
    ['Colesterol y triglicéridos', 'Ambos con <b>10 µL de muestra + 1.000 µL de reactivo</b> y un blanco de reactivo por serie, <b>10 min a 20–25 °C o 5 min a 37 °C</b>, 500 nm. <b>Colesterol = 553 × ΔA</b> mg/dL (lineal hasta 750; sobre eso diluir 1 + 2 y × 3). <b>Triglicéridos = 200 × ΔA muestra / ΔA estándar</b> (lineal hasta 1.000; diluir 1 + 4 y × 5).'],
    ['HDL y LDL', '<b>HDL</b>: 500 µL de muestra + 1.000 µL de precipitante, 10 min, centrifugar 2 min a 10.000 g y medir el sobrenadante con el reactivo de colesterol (<b>HDL = 180 × ΔA</b> a 500 nm). <b>LDL = CT − HDL − TG / 5</b> (Friedewald, mg/dL).'],
    ['Interpretación', 'CT deseable ≤ 190. TG sospechoso &gt; 150 y elevado &gt; 200. LDL sospechoso desde 150 y elevado desde 190. HDL hombres: &gt; 55 favorable, 35–55 riesgo estándar, &lt; 35 indicador de riesgo; mujeres: &gt; 65, 45–65 y &lt; 45.'],
  ],

  objetos: [
    { id: 'guantes', label: 'Guantes y bata', art: 'guantes' },
    { id: 'tubo', label: 'Suero del paciente', art: 'tubo' },
    { id: 'reactivos', label: 'Reactivos y precipitante', art: 'inoculo' },
    { id: 'espectro', label: 'Espectrofotómetro', art: 'calculadora' },
    { id: 'informe', label: 'Informe', art: 'informe' },
    { id: 'desecho', label: 'Desechos', art: 'desecho' },
  ],

  nuevoCaso,

  pasos: [
    { id: 'epp', obj: 'guantes', titulo: 'Ponerse guantes y bata', instruccion: 'Protégete antes de manipular suero y reactivos.', pista: 'Los reactivos pueden causar reacción alérgica e irritación ocular.', skippable: true,
      omit: { sev: 'critico', msg: 'Trabajaste sin protección: el suero es potencialmente infeccioso y los reactivos enzimáticos pueden causar reacción alérgica en la piel e irritación ocular grave.' },
      widget: { type: 'tap', texto: 'Te pones la bata abrochada y guantes de procedimiento.', boton: 'Ponerme guantes y bata' } },
    { id: 'id', obj: 'tubo', titulo: 'Verificar identificación y ayuno', instruccion: 'Compara la etiqueta con la orden y revisa las condiciones de la toma.', pista: 'Código igual y ayuno de unas 12 horas.', skippable: true,
      omit: { sev: 'critico', msg: 'No verificaste la identificación ni el ayuno de la muestra.' },
      widget: { type: 'choice', intro: ctx => orden(ctx), options: ctx => ctx.caso.mismatch ? [{ label: 'Los códigos no coinciden: no procesar y pedir una nueva muestra', ok: true, end: 'Rechazaste correctamente una muestra mal identificada.' }, opt('Coincide el nombre: seguir', false, 'El código del tubo no coincide con el de la orden.', 'critico')]
        : ctx.caso.noAyuno ? [{ label: 'No está en ayunas: pedir nueva muestra con ayuno de unas 12 horas', ok: true, end: 'Correcto: en el plasma posprandial hay quilomicrones y los lípidos no son interpretables sin ayuno de unas 12 horas.' }, opt('Procesarla igual y anotar que comió', false, 'La guía pide ayuno de unas 12 horas: en el plasma posprandial hay quilomicrones y el perfil no es confiable.', 'mayor')]
        : [{ label: 'Coinciden y está en ayunas: continuar', ok: true }, opt('No hace falta revisar', false, 'La identificación y el ayuno siempre se verifican.', 'critico')] } },
    { id: 'precip', obj: 'reactivos', titulo: 'Precipitar el HDL', instruccion: 'Prepara el sobrenadante para medir HDL.', pista: '500 µL de muestra + 1.000 µL de precipitante; luego centrifugar.',
      widget: { type: 'choice', options: [{ label: '500 µL de suero + 1.000 µL de precipitante; mezclar, 10 min, centrifugar 2 min a 10.000 g y usar el sobrenadante claro', ok: true },
        opt('10 µL de suero + 1.000 µL de precipitante; sin centrifugar', false, 'Para precipitar VLDL y LDL se usan 500 µL de muestra y 1.000 µL de precipitante y se centrifuga: el HDL queda en el sobrenadante.'),
        opt('Medir el HDL directamente en el suero, sin precipitar', false, 'El HDL se mide en el sobrenadante: antes hay que precipitar quilomicrones, VLDL y LDL con ácido fosfotúngstico y cloruro de magnesio.'),
        opt('500 µL de suero + 1.000 µL de precipitante y leer sin centrifugar', false, 'Hay que centrifugar (2 min a 10.000 g) y separar el sobrenadante claro: el precipitado no se mide.')] } },
    { id: 'pipeteo', obj: 'reactivos', titulo: 'Esquema de pipeteo', instruccion: 'Arma los tubos de colesterol y triglicéridos con el esquema del inserto.', pista: '10 µL de muestra o estándar + 1.000 µL de reactivo; un blanco de reactivo por serie.',
      widget: { type: 'choice', options: [{ label: 'Blanco: 1.000 µL de reactivo · Muestra y estándar: 10 µL + 1.000 µL de reactivo; incubar 10 min a 20–25 °C (o 5 min a 37 °C)', ok: true },
        opt('Muestra: 100 µL + 1.000 µL de reactivo; sin blanco', false, 'El inserto fija 10 µL de muestra o estándar con 1.000 µL de reactivo y un blanco de reactivo por serie.'),
        opt('Muestra: 10 µL + 1.000 µL de agua destilada', false, 'Sin el reactivo enzimático no se forma el color: el reactivo va en todos los tubos.'),
        opt('Muestra: 10 µL + 1.000 µL de reactivo y leer de inmediato', false, 'Hay que incubar 10 min a 20–25 °C o 5 min a 37 °C antes de medir (y medir antes de 60 min).', 'menor')] } },
    { id: 'lectura', obj: 'espectro', titulo: 'Condiciones de lectura', instruccion: 'Configura el espectrofotómetro.', pista: '500 nm (Hg 546), cubeta de 1 cm, cero con el blanco de reactivo.',
      widget: { type: 'choice', options: [{ label: '500 nm (Hg 546), cubeta de 1 cm, a cero con el blanco de reactivo', ok: true }, opt('340 nm, cubeta de 1 cm, a cero con agua', false, 'La quinoneimina se mide a 500 nm (Hg 546) frente al blanco de reactivo.'), opt('500 nm, a cero con aire, sin blanco', false, 'La lectura es frente a un blanco de reactivo por serie.', 'menor')] } },
    calc('ct', 'espectro', 'Colesterol total', 'Calcula el colesterol total con el factor del inserto (500 nm).', 'C (mg/dL) = 553 × ΔA.', 'Colesterol total (mg/dL)', 'p. ej. 180',
      (ctx, g) => `<div class="orden"><div>ΔA de la muestra: <b>${f3(ctx.caso.dCt)}</b>${g ? '<br><small>500 nm: C = 553 × ΔA</small>' : ''}</div></div>`, ctx => ct(ctx.caso), ctx => `553 × ${f3(ctx.caso.dCt)} = ${fx(ct(ctx.caso), 0)} mg/dL.`, 1),
    calc('tg', 'espectro', 'Triglicéridos', 'Calcula los triglicéridos con el estándar de 200 mg/dL.', 'C = 200 × ΔA muestra / ΔA estándar.', 'Triglicéridos (mg/dL)', 'p. ej. 120',
      (ctx, g) => `<div class="orden"><div>ΔA estándar (200 mg/dL): <b>${f3(ctx.caso.dStd)}</b><br>ΔA muestra: <b>${f3(ctx.caso.dTg)}</b>${g ? '<br><small>C = 200 × ΔA muestra / ΔA estándar</small>' : ''}</div></div>`, ctx => tg(ctx.caso), ctx => `200 × ${f3(ctx.caso.dTg)} / ${f3(ctx.caso.dStd)} = ${fx(tg(ctx.caso), 0)} mg/dL.`, 1),
    calc('hdl', 'espectro', 'HDL colesterol', 'Calcula el HDL del sobrenadante (macro, 500 nm).', 'C = 180 × ΔA (ya incluye la dilución de la precipitación).', 'HDL (mg/dL)', 'p. ej. 55',
      (ctx, g) => `<div class="orden"><div>ΔA del sobrenadante: <b>${f3(ctx.caso.dHdl)}</b>${g ? '<br><small>Macro, 500 nm: HDL = 180 × ΔA</small>' : ''}</div></div>`, ctx => hdl(ctx.caso), ctx => `180 × ${f3(ctx.caso.dHdl)} = ${fx(hdl(ctx.caso), 0)} mg/dL.`, 1),
    { id: 'valido', obj: 'informe', titulo: '¿Se puede calcular el LDL?', instruccion: 'Antes de usar la fórmula de Friedewald, revisa si corresponde con los triglicéridos de este paciente (ampliación con fuente externa: Friedewald 1972).', pista: 'La fórmula no es aplicable con triglicéridos de 400 mg/dL o más.',
      widget: { type: 'choice', intro: ctx => `<p>Triglicéridos: <b>${fx(tg(ctx.caso), 0)} mg/dL</b>. (Fuente de esta pregunta: Friedewald et al., Clin Chem 1972, no es material del curso.)</p>`,
        options: ctx => tg(ctx.caso) >= 400 ? [{ label: 'No: con triglicéridos ≥ 400 mg/dL no se informa LDL calculado; se mide el LDL directamente (o se usa otra ecuación validada)', ok: true, end: 'Correcto: la fórmula de Friedewald no es aplicable con triglicéridos ≥ 400 mg/dL; el LDL debe medirse directamente.' }, opt('Sí, se calcula igual con la fórmula', false, 'Con triglicéridos ≥ 400 mg/dL el cociente TG/5 deja de representar al colesterol de VLDL: la fórmula de Friedewald no es aplicable y el LDL se mide directamente.', 'mayor'), opt('Sí, pero se divide TG por 2', false, 'No se cambia el divisor: la fórmula pierde validez y se debe medir el LDL directamente.', 'mayor')]
          : [{ label: 'Sí: con triglicéridos < 400 mg/dL la fórmula de Friedewald es aplicable', ok: true }, opt('No: hay que medir el LDL directamente en todos los casos', false, 'Con triglicéridos < 400 mg/dL la fórmula de Friedewald es aplicable (la medición directa se reserva para triglicéridos altos).', 'menor')] } },
    calc('ldl', 'informe', 'LDL por Friedewald', 'Calcula el LDL con tus resultados.', 'LDL = CT − HDL − TG / 5.', 'LDL (mg/dL)', 'p. ej. 110',
      (ctx, g) => `<div class="orden"><div>CT: <b>${fx(ct(ctx.caso), 0)}</b> · HDL: <b>${fx(hdl(ctx.caso), 0)}</b> · TG: <b>${fx(tg(ctx.caso), 0)}</b> mg/dL${g ? '<br><small>LDL = CT − HDL − TG/5</small>' : ''}</div></div>`, ctx => ldl(ctx.caso), ctx => `${fx(ct(ctx.caso), 0)} − ${fx(hdl(ctx.caso), 0)} − ${fx(tg(ctx.caso), 0)}/5 = ${fx(ldl(ctx.caso), 0)} mg/dL.`, 1.5),
    { id: 'lineal', obj: 'espectro', titulo: 'Fuera de la linealidad', instruccion: 'Una muestra sale muy alta. Decide qué haces.', pista: 'Cada inserto da su límite y su dilución.',
      widget: { type: 'choice', intro: ctx => `<p>Resultado sobre el límite de linealidad de: <b>${ctx.caso.lin === 'ct' ? 'colesterol total' : 'triglicéridos'}</b>.</p>`,
        options: ctx => ctx.caso.lin === 'ct' ? [{ label: 'Diluir 1 + 2 con suero fisiológico (NaCl 0,9 %), repetir y multiplicar por 3 (lineal hasta 750 mg/dL)', ok: true }, opt('Diluir 1 + 4 y multiplicar por 5', false, 'Esa es la dilución de los triglicéridos (lineales hasta 1.000 mg/dL): el colesterol, lineal hasta 750 mg/dL, se diluye 1 + 2 y se multiplica por 3.'), opt('Informar el valor tal cual', false, 'Sobre el límite de linealidad (750 mg/dL) hay que diluir 1 + 2, repetir y multiplicar por 3.')]
          : [{ label: 'Diluir 1 + 4 con solución salina (0,9 %), repetir y multiplicar por 5 (lineal hasta 1.000 mg/dL)', ok: true }, opt('Diluir 1 + 2 y multiplicar por 3', false, 'Esa es la dilución del colesterol (lineal hasta 750 mg/dL): los triglicéridos, lineales hasta 1.000 mg/dL, se diluyen 1 + 4 y se multiplican por 5.'), opt('Informar el valor tal cual', false, 'Sobre el límite de linealidad (1.000 mg/dL) hay que diluir 1 + 4, repetir y multiplicar por 5.')] } },
    { id: 'interpreta', obj: 'informe', titulo: 'Interpretar el perfil', instruccion: 'Clasifica cada resultado con los intervalos de los insertos.', pista: 'TG: &gt;150 sospechoso, &gt;200 elevado. LDL: ≥150 sospechoso, ≥190 elevado. HDL según el sexo.',
      widget: { type: 'quiz', preguntas: [
        ctx => { const v = Math.round(ct(ctx.caso)), k = v <= 190 ? 'normal' : 'alto', m = `Con ${v} mg/dL y una referencia de ≤ 190 mg/dL, el colesterol total está ${k === 'alto' ? 'aumentado' : 'dentro del intervalo'}.`; return { intro: `<p>Colesterol total: <b>${v} mg/dL</b>.</p>`, pregunta: '¿Cómo está el colesterol total?', options: [opt('Dentro del intervalo (≤ 190)', k === 'normal', m), opt('Aumentado (> 190)', k === 'alto', m)] }; },
        ctx => { const v = Math.round(tg(ctx.caso)), k = v > 200 ? 'el' : v > 150 ? 'sosp' : 'ok', m = `Con ${v} mg/dL, los triglicéridos están ${k === 'el' ? 'elevados (sobre 200)' : k === 'sosp' ? 'en nivel sospechoso (sobre 150)' : 'bajo 150 mg/dL'}.`; return { intro: `<p>Triglicéridos: <b>${v} mg/dL</b>.</p>`, pregunta: '¿Qué nivel de riesgo indican los triglicéridos?', options: [opt('Hasta 150 mg/dL', k === 'ok', m), opt('Sospechoso (151–200)', k === 'sosp', m), opt('Elevado (sobre 200)', k === 'el', m)] }; },
        ctx => { const c = ctx.caso, v = Math.round(hdl(c)), k = hdlCls(c, v), m = `Para ${c.sexo === 'M' ? 'un hombre' : 'una mujer'}, ${v} mg/dL es ${k === 'fav' ? 'pronóstico favorable' : k === 'std' ? 'riesgo estándar' : 'indicador de riesgo'} (hombres: > 55 / 35–55 / < 35; mujeres: > 65 / 45–65 / < 45).`; return { intro: `<p>${c.sexo === 'M' ? 'Hombre' : 'Mujer'}. HDL: <b>${v} mg/dL</b>.</p>`, pregunta: '¿Cómo se clasifica el HDL?', options: [opt('Pronóstico favorable', k === 'fav', m), opt('Riesgo estándar', k === 'std', m), opt('Indicador de riesgo', k === 'riesgo', m)] }; },
        ctx => { const v = Math.round(ldl(ctx.caso)), k = v >= 190 ? 'el' : v >= 150 ? 'sosp' : 'ok', m = `Con LDL de ${v} mg/dL: ${k === 'el' ? 'elevado (desde 190)' : k === 'sosp' ? 'sospechoso (desde 150)' : 'bajo 150 mg/dL'}.`; return { intro: `<p>LDL calculado: <b>${v} mg/dL</b>.</p>`, pregunta: '¿Cómo está el LDL?', options: [opt('Bajo 150 mg/dL', k === 'ok', m), opt('Sospechoso (150–189)', k === 'sosp', m), opt('Elevado (≥ 190)', k === 'el', m)] }; },
      ] } },
    { id: 'desecho', obj: 'desecho', titulo: 'Eliminar el material', instruccion: 'Descarta lo usado.', pista: 'Los reactivos llevan azida de sodio.', skippable: true,
      omit: { sev: 'critico', msg: 'Dejaste reactivos con azida de sodio y suero sin eliminar.' },
      widget: { type: 'choice', options: [{ label: 'Suero y puntas a residuos biológicos; reactivos a residuos químicos según las normas locales', ok: true }, opt('Todo al lavamanos', false, 'Los reactivos contienen azida de sodio y el suero es biológico: no se vierten al desagüe (se eliminan según las regulaciones locales).', 'critico'), opt('Basurero común', false, 'Son residuos biológicos y químicos: no van a la basura común.', 'critico')] } },
  ],
};
