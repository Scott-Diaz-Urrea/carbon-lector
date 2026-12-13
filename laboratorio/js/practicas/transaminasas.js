/* Práctica: Transaminasas ALT (GPT) y AST (GOT) por método cinético UV IFCC. Química Clínica (perfil hepático).

   Fuentes (aula, Química Clínica 2025-2):
   - Insertos Human "GPT (ALAT) IFCC mod. liquiUV" y "GOT (ASAT) IFCC mod. liquiUV" (escaneos leídos como imagen): suero o plasma con
     heparina o EDTA; ALT estable 4 días a 20-25 °C, 7 días a 4-8 °C y 3 meses a −20 °C; AST pierde ~8 % a 4 °C y ~10 % a 20-25 °C en 3 días;
     reactivo de trabajo = un vial de sustrato en un vial de tampón/enzima (estable 4 semanas a 2-8 °C y 5 días a 15-25 °C); lectura a
     334, 340 o 365 nm, camino óptico de 1 cm, 37 °C (± 0,5 °C), absorbancia decreciente; procedimiento de inicio de muestra: 100 µL de
     muestra + 1.000 µL de reactivo de trabajo, leer la absorbancia al minuto 1 (A0) y de nuevo a los 2 minutos exactos (A2);
     U/L = (A2 − A0)/2 × factor (inicio de muestra, 37 °C: 1.745 a 340 nm; 1.780 a 334; 3.235 a 365); intervalo analítico hasta 500 U/L
     (ALT) y 600 U/L (AST), sobre eso diluir 100 µL + 900 µL de solución fisiológica y multiplicar por 10; la hemólisis interfiere en
     AST (fuerte con hemoglobina sobre 50 mg/dL; ALT tolera hasta 500 mg/dL); valores de referencia ALT hombres < 45 y mujeres < 34 U/L;
     AST hombres < 35 y mujeres < 31 U/L; 1 U/L = 0,0167 µkat/L; la ALT es más sensible para enfermedad hepatobiliar y la AST también sube en
     infarto de miocardio y daño musculoesquelético.
   AMPLIACIÓN EXTERNA (avisada en pantalla): relación AST/ALT (índice de De Ritis). Botros M, Sikaris KA. The De Ritis ratio: the test of time. Clin Biochem Rev 2013;34:117-130
   (PMC3866949) y Sorbi D et al., Am J Gastroenterol 1999;94:1018 (PMID 10201476): una relación ≥ 2 es sugestiva de daño hepático alcohólico (en NASH ronda 0,9),
   < 1 se asocia a hepatitis viral o por hígado graso, y no es específica; se interpreta cuando las enzimas están aumentadas.
   Como la absorbancia disminuye, la app calcula con la diferencia A0 − A2 (positiva). Las lecturas son simuladas. La clase de perfil hepático no
   define un patrón de relación AST/ALT (lo deja como trabajo autónomo), por eso la interpretación se limita a lo que dicen los insertos. */

const r = (a, b) => a + Math.random() * (b - a);
const ri = (a, b) => Math.floor(r(a, b + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const fx = (v, d = 1) => (Math.round(v * 10 ** d) / 10 ** d).toString().replace('.', ',');
const f3 = v => v.toFixed(3).replace('.', ',');
const opt = (label, ok, msg, sev = 'mayor') => ok ? { label, ok: true } : { label, ok: false, sev, msg };
const NOMBRES = ['Camila Rojas', 'Javiera Muñoz', 'Valentina Soto', 'Fernanda Díaz', 'Catalina Pérez', 'Matías González', 'Benjamín Silva', 'Joaquín Contreras', 'Tomás Morales', 'Diego Araya', 'Rosa Fuentes', 'Pedro Vargas', 'Elena Castro', 'Luis Reyes', 'Ana Espinoza', 'Jorge Tapia'];
const FACTOR = 1745, REF = { alt: { M: 45, F: 34 }, ast: { M: 35, F: 31 } };
const PATRON = { normal: 'Transaminasas dentro del intervalo', alcohol: 'AST aumentada con relación AST/ALT ≥ 2: sugestivo de daño hepático alcohólico (no específico)', hepato: 'ALT y AST aumentadas, con ALT más alta: daño hepatocelular', ast: 'AST aumentada con ALT normal: origen no hepático (p. ej. muscular o cardíaco)', agudo: 'Aumento marcado de ALT y AST: daño hepatocelular agudo' };

function nuevoCaso(modo) {
  const sexo = Math.random() < 0.5 ? 'M' : 'F';
  const nombre = pick(NOMBRES.filter(n => (sexo === 'M') === /^(Matías|Benjamín|Joaquín|Tomás|Diego|Pedro|Luis|Jorge)/.test(n)));
  const tipo = pick(['normal', 'normal', 'hepato', 'ast', 'agudo', 'alcohol']);
  const lim = (k) => REF[k][sexo];
  let alt, ast;
  if (tipo === 'normal') { alt = ri(8, lim('alt') - 6); ast = ri(10, lim('ast') - 5); }
  if (tipo === 'hepato') { alt = ri(110, 380); ast = Math.round(alt * r(0.45, 0.8)); }
  if (tipo === 'ast') { alt = ri(12, lim('alt') - 8); ast = ri(90, 260); }
  if (tipo === 'agudo') { alt = ri(560, 900); ast = ri(420, 590); }
  if (tipo === 'alcohol') { alt = ri(Math.max(50, lim('alt') + 8), 110); ast = Math.round(alt * r(2.1, 3.0)); }
  const hemolisis = modo !== 'guiado' && Math.random() < 0.12;
  const id = 'T-' + ri(10000, 99999), mismatch = modo !== 'guiado' && !hemolisis && Math.random() < 0.08;
  const dilAlt = alt > 500, n = () => 1 + r(-0.008, 0.008);
  const a0 = () => Math.round(r(1.15, 1.45) * 1000) / 1000;
  const mk = (u, dil) => { const A0 = a0(), dA = (dil ? u / 10 : u) * n() * 2 / FACTOR; return { A0, A2: Math.round((A0 - dA) * 1000) / 1000 }; };
  return { sexo, nombre, tipo, alt, ast, edad: ri(20, 75), hemolisis, id, idTubo: mismatch ? 'T-' + ri(10000, 99999) : id, mismatch, dilAlt, lAlt: mk(alt, dilAlt), lAst: mk(ast, false), muest: pick(['suero', 'plasma con heparina', 'plasma con EDTA']) };
}
const dA = l => l.A0 - l.A2;
const altU = c => dA(c.lAlt) / 2 * FACTOR * (c.dilAlt ? 10 : 1);
const astU = c => dA(c.lAst) / 2 * FACTOR;
const orden = ctx => `<div class="orden"><div><b>Orden médica</b><br>${ctx.caso.nombre}<br>Código: <b>${ctx.caso.id}</b><br>Transaminasas (ALT y AST)</div><div><b>Etiqueta del tubo</b><br>${ctx.caso.nombre}<br>Código: <b>${ctx.caso.idTubo}</b><br>${ctx.caso.muest} · ${ctx.caso.edad} años${ctx.caso.hemolisis ? '<br><b>Suero rojizo (hemolizado)</b>' : ''}</div></div>`;
const calc = (id, obj, titulo, instruccion, pista, etiqueta, ejemplo, info, esperado, explica, tolAbs = 0) => ({ id, obj, titulo, instruccion, pista, widget: { type: 'calc', guardar: 'r_' + id, etiqueta, ejemplo, tol: 0.02, tolAbs, info, esperado, explica } });

export default {
  id: 'transaminasas', titulo: 'Transaminasas ALT y AST (IFCC UV)', area: 'Química Clínica · Perfil hepático', minutos: '12–16 min', color: '#8E44AD',
  resumen: 'Muestra y hemólisis, reactivo de trabajo, método cinético a 37 °C con lecturas A0 y A2, cálculo con el factor del inserto, dilución sobre el intervalo analítico e interpretación por sexo.',
  fuente: 'Insertos Human de GPT (ALAT) y GOT (ASAT) IFCC liquiUV (Química Clínica 2025, UCEN).',
  ordenTxt: 'orden de transaminasas', pasoResultado: 'patron',
  FACTOR, REF, PATRON, altU, astU,

  resultadoHTML(ctx) {
    const c = ctx.caso;
    return `<div class="tbl-wrap"><table class="tbl"><tbody>
      <tr><td>ALT (GPT)</td><td>${c.alt} U/L (ref. ${c.sexo === 'M' ? 'hombres' : 'mujeres'} &lt; ${REF.alt[c.sexo]})</td></tr>
      <tr><td>AST (GOT)</td><td>${c.ast} U/L (ref. &lt; ${REF.ast[c.sexo]})</td></tr>
      <tr><td>Patrón</td><td>${PATRON[c.tipo]}</td></tr></tbody></table></div>`;
  },

  teoria: [
    ['Método', 'Cinético UV (IFCC): se mide la <b>disminución de la absorbancia</b> (NADH que se consume) a 340 nm, 1 cm, <b>37 °C ± 0,5</b>. Inicio de muestra: <b>100 µL de muestra + 1.000 µL de reactivo de trabajo</b>; leer al minuto 1 (A0) y a los 2 minutos exactos (A2).'],
    ['Cálculo', '<b>U/L = (A0 − A2) / 2 × factor</b> (inicio de muestra, 37 °C: 1.745 a 340 nm; 1.780 a 334 nm; 3.235 a 365 nm). Intervalo analítico: ALT hasta 500 U/L y AST hasta 600 U/L; sobre eso, <b>100 µL de muestra + 900 µL de solución fisiológica</b> y multiplicar por 10.'],
    ['Referencia', 'ALT: hombres &lt; 45 y mujeres &lt; 34 U/L. AST: hombres &lt; 35 y mujeres &lt; 31 U/L. 1 U/L = 0,0167 µkat/L.'],
    ['Interferencias y estabilidad', 'La <b>hemólisis interfiere con fuerza en la AST</b> (hemoglobina sobre 50 mg/dL). ALT estable 4 días a 20–25 °C y 7 días a 4–8 °C. La ALT es más sensible para enfermedad hepatobiliar; la AST también sube en infarto de miocardio y daño musculoesquelético.'],
  ],

  objetos: [
    { id: 'guantes', label: 'Guantes y bata', art: 'guantes' },
    { id: 'tubo', label: 'Muestra del paciente', art: 'tubo' },
    { id: 'reactivos', label: 'Reactivos ALT y AST', art: 'inoculo' },
    { id: 'espectro', label: 'Espectrofotómetro 37 °C', art: 'calculadora' },
    { id: 'informe', label: 'Informe', art: 'informe' },
    { id: 'desecho', label: 'Desechos', art: 'desecho' },
  ],

  nuevoCaso,

  pasos: [
    { id: 'epp', obj: 'guantes', titulo: 'Ponerse guantes y bata', instruccion: 'Protégete antes de manipular la muestra y los reactivos.', pista: 'Los reactivos contienen azida de sodio.', skippable: true,
      omit: { sev: 'critico', msg: 'Trabajaste sin protección: la muestra es potencialmente infecciosa y los reactivos contienen azida de sodio (evitar el contacto con piel y ojos).' },
      widget: { type: 'tap', texto: 'Te pones la bata abrochada y guantes de procedimiento.', boton: 'Ponerme guantes y bata' } },
    { id: 'id', obj: 'tubo', titulo: 'Verificar identificación y aspecto', instruccion: 'Compara la etiqueta con la orden y mira la muestra.', pista: 'Código igual; una muestra hemolizada interfiere en la AST.', skippable: true,
      omit: { sev: 'critico', msg: 'No verificaste la identificación ni el aspecto de la muestra.' },
      widget: { type: 'choice', intro: ctx => orden(ctx), options: ctx => ctx.caso.mismatch ? [{ label: 'Los códigos no coinciden: no procesar y pedir una nueva muestra', ok: true, end: 'Rechazaste correctamente una muestra mal identificada.' }, opt('Coincide el nombre: seguir', false, 'El código del tubo no coincide con el de la orden.', 'critico')]
        : ctx.caso.hemolisis ? [{ label: 'Muestra hemolizada: interfiere con fuerza en la AST; solicitar una nueva muestra', ok: true, end: 'Correcto: la hemólisis (hemoglobina sobre 50 mg/dL) interfiere con fuerza en la AST según el inserto.' }, opt('Procesarla igual y anotar que estaba hemolizada', false, 'El inserto indica que la hemólisis interfiere con fuerza en la AST: se pide una nueva muestra.', 'mayor')]
        : [{ label: 'Coinciden y la muestra no está hemolizada: continuar', ok: true }, opt('No hace falta revisar', false, 'La identificación y el aspecto de la muestra siempre se revisan.', 'critico')] } },
    { id: 'reactivo', obj: 'reactivos', titulo: 'Reactivo de trabajo', instruccion: 'Prepara el reactivo de trabajo para el procedimiento de inicio de muestra.', pista: 'El sustrato se agrega al tampón con las enzimas.',
      widget: { type: 'choice', options: [{ label: 'Verter un vial de sustrato en un vial de tampón/reactivo enzimático y mezclar; estable 4 semanas a 2–8 °C', ok: true },
        opt('Usar el sustrato y el tampón por separado sin mezclar', false, 'Para el inicio de muestra se prepara un reactivo de trabajo: el vial de sustrato se vierte en el de tampón y se mezcla.'),
        opt('Mezclarlos y guardarlos 2 semanas a temperatura ambiente', false, 'El reactivo de trabajo es estable 4 semanas a 2–8 °C y solo 5 días a 15–25 °C.', 'menor')] } },
    { id: 'pipeteo', obj: 'reactivos', titulo: 'Pipetear', instruccion: 'Arma la cubeta con el procedimiento de inicio de muestra.', pista: '100 µL de muestra y 1.000 µL de reactivo de trabajo.',
      widget: { type: 'choice', options: [{ label: '100 µL de muestra + 1.000 µL de reactivo de trabajo a 37 °C', ok: true },
        opt('10 µL de muestra + 1.000 µL de reactivo', false, 'Ese es el volumen de los métodos colorimétricos (colesterol, glucosa): aquí son 100 µL de muestra con 1.000 µL de reactivo de trabajo.'),
        opt('100 µL de muestra + 250 µL de reactivo', false, 'Los 250 µL son del sustrato en el procedimiento de inicio del sustrato; en el de inicio de muestra se usan 1.000 µL de reactivo de trabajo.')] } },
    { id: 'lectura', obj: 'espectro', titulo: 'Condiciones de lectura', instruccion: 'Configura la lectura cinética.', pista: '340 nm, 37 °C (± 0,5), contra el aire, A0 al minuto 1 y A2 dos minutos después.',
      widget: { type: 'choice', options: [{ label: '340 nm, 1 cm, 37 °C ± 0,5; A0 al minuto 1 y A2 a los 2 minutos exactos siguientes', ok: true },
        opt('340 nm a temperatura ambiente, una sola lectura a los 10 minutos', false, 'Es un método cinético a 37 °C: se leen A0 y A2 con exactamente 2 minutos de diferencia, no una lectura final.'),
        opt('500 nm, 37 °C, A0 y A2', false, 'El NADH se mide a 334, 340 o 365 nm; a 500 nm se leen los métodos colorimétricos.')] } },
    calc('alt', 'espectro', 'ALT (GPT)', 'Calcula la actividad de ALT. La absorbancia disminuye con el tiempo.', 'U/L = (A0 − A2) / 2 × 1.745 (y × 10 si diluiste).', 'ALT (U/L)', 'p. ej. 25',
      (ctx, g) => `<div class="orden"><div>${ctx.caso.dilAlt ? '<b>Muestra diluida 1 + 9</b> (el resultado superaba 500 U/L)<br>' : ''}A0: <b>${f3(ctx.caso.lAlt.A0)}</b> · A2: <b>${f3(ctx.caso.lAlt.A2)}</b>${g ? '<br><small>340 nm, 37 °C: factor 1.745' + (ctx.caso.dilAlt ? ' · × 10 por la dilución' : '') + '</small>' : ''}</div></div>`,
      ctx => altU(ctx.caso), ctx => `(${f3(ctx.caso.lAlt.A0)} − ${f3(ctx.caso.lAlt.A2)}) / 2 × 1.745${ctx.caso.dilAlt ? ' × 10' : ''} = ${fx(altU(ctx.caso), 0)} U/L.`, 1.5),
    { id: 'lineal', obj: 'espectro', titulo: 'Intervalo analítico', instruccion: 'Revisa si el resultado de ALT se puede informar sin diluir.', pista: 'ALT es lineal hasta 500 U/L.',
      widget: { type: 'choice', intro: ctx => `<p>${ctx.caso.dilAlt ? 'La primera lectura de ALT dio un valor sobre 500 U/L.' : 'La lectura de ALT dio un valor bajo 500 U/L.'}</p>`,
        options: ctx => ctx.caso.dilAlt ? [{ label: 'Sobre 500 U/L: diluir 100 µL de muestra + 900 µL de solución fisiológica, repetir y multiplicar por 10', ok: true }, opt('Informarlo tal cual', false, 'El intervalo analítico de la ALT llega a 500 U/L: sobre eso se diluye 1 + 9 con solución fisiológica y se multiplica por 10.'), opt('Diluir 1 + 1 y multiplicar por 2', false, 'El inserto indica 100 µL de muestra + 900 µL de solución fisiológica y multiplicar por 10.')]
          : [{ label: 'Dentro del intervalo analítico: informar sin diluir', ok: true }, opt('Diluir 1 + 9 y multiplicar por 10', false, 'El resultado está dentro del intervalo analítico (hasta 500 U/L): no hace falta diluir.', 'menor')] } },
    calc('ast', 'espectro', 'AST (GOT)', 'Calcula la actividad de AST.', 'U/L = (A0 − A2) / 2 × 1.745.', 'AST (U/L)', 'p. ej. 30',
      (ctx, g) => `<div class="orden"><div>A0: <b>${f3(ctx.caso.lAst.A0)}</b> · A2: <b>${f3(ctx.caso.lAst.A2)}</b>${g ? '<br><small>340 nm, 37 °C: factor 1.745</small>' : ''}</div></div>`,
      ctx => astU(ctx.caso), ctx => `(${f3(ctx.caso.lAst.A0)} − ${f3(ctx.caso.lAst.A2)}) / 2 × 1.745 = ${fx(astU(ctx.caso), 0)} U/L.`, 1.5),
    { id: 'interpreta', obj: 'informe', titulo: 'Comparar con las referencias', instruccion: 'Clasifica ALT y AST con el intervalo del sexo de tu paciente.', pista: 'ALT: hombres < 45, mujeres < 34. AST: hombres < 35, mujeres < 31 U/L.',
      widget: { type: 'quiz', preguntas: [
        ctx => { const c = ctx.caso, v = Math.round(altU(c)), lim = REF.alt[c.sexo], k = v < lim ? 'normal' : 'alto', m = `Con ${v} U/L y una referencia de < ${lim} U/L (${c.sexo === 'M' ? 'hombres' : 'mujeres'}), la ALT está ${k === 'alto' ? 'aumentada' : 'normal'}.`; return { intro: `<p>${c.sexo === 'M' ? 'Hombre' : 'Mujer'}. ALT: <b>${v} U/L</b>.</p>`, pregunta: '¿Cómo está la ALT?', options: [opt('Dentro del intervalo', k === 'normal', m), opt('Aumentada', k === 'alto', m)] }; },
        ctx => { const c = ctx.caso, v = Math.round(astU(c)), lim = REF.ast[c.sexo], k = v < lim ? 'normal' : 'alto', m = `Con ${v} U/L y una referencia de < ${lim} U/L (${c.sexo === 'M' ? 'hombres' : 'mujeres'}), la AST está ${k === 'alto' ? 'aumentada' : 'normal'}.`; return { intro: `<p>AST: <b>${v} U/L</b>.</p>`, pregunta: '¿Cómo está la AST?', options: [opt('Dentro del intervalo', k === 'normal', m), opt('Aumentada', k === 'alto', m)] }; },
      ] } },
    { id: 'ratio', obj: 'informe', titulo: 'Relación AST/ALT (De Ritis)', instruccion: 'Calcula la relación AST/ALT. (Ampliación con fuentes externas: no está en las clases.)', pista: 'AST dividida por ALT.',
      widget: { type: 'calc', guardar: 'rRatio', etiqueta: 'AST / ALT', ejemplo: 'p. ej. 1,5', tol: 0.03, tolAbs: 0.05,
        info: (ctx, g) => `<div class="orden"><div>AST: <b>${Math.round(astU(ctx.caso))}</b> U/L · ALT: <b>${Math.round(altU(ctx.caso))}</b> U/L${g ? '<br><small>Índice de De Ritis = AST / ALT (se interpreta cuando las enzimas están aumentadas)</small>' : ''}</div></div>`,
        esperado: ctx => Math.round(astU(ctx.caso)) / Math.round(altU(ctx.caso)), explica: ctx => `${Math.round(astU(ctx.caso))} / ${Math.round(altU(ctx.caso))} = ${fx(Math.round(astU(ctx.caso)) / Math.round(altU(ctx.caso)), 2)}.` } },
    { id: 'ratioint', obj: 'informe', titulo: 'Interpretar la relación', instruccion: 'Decide qué indica la relación AST/ALT en este paciente (ampliación con fuentes externas).', pista: '≥ 2 sugiere alcohol; < 1 hepatitis viral o hígado graso; no es específica.',
      widget: { type: 'choice', intro: ctx => `<p>Fuente de esta pregunta: Botros y Sikaris, Clin Biochem Rev 2013 y Sorbi et al., Am J Gastroenterol 1999 (no son material del curso).</p>`,
        options: ctx => { const c = ctx.caso, rt = Math.round(astU(c)) / Math.round(altU(c)), alto = Math.round(altU(c)) >= REF.alt[c.sexo] || Math.round(astU(c)) >= REF.ast[c.sexo];
          const O = { na: 'No se interpreta: las enzimas están dentro del intervalo', alc: 'Relación ≥ 2: sugestiva de daño hepático alcohólico, aunque no es específica', viral: 'Relación < 1: se asocia a hepatitis viral o hígado graso, y tampoco es específica', inter: 'Entre 1 y 2: no orienta a una causa por sí sola' };
          const k = !alto ? 'na' : rt >= 2 ? 'alc' : rt < 1 ? 'viral' : 'inter';
          return Object.entries(O).map(([key, label]) => key === k ? { label, ok: true } : opt(label, false, `Con una relación de ${fx(rt, 2)}${alto ? '' : ' y enzimas normales'}: ${O[k].toLowerCase()}. La relación de De Ritis se interpreta cuando las enzimas están aumentadas y nunca es específica.`)); } } },
    { id: 'patron', obj: 'informe', titulo: 'Interpretación', instruccion: 'Elige la interpretación que corresponde al patrón.', pista: 'La ALT es más sensible para enfermedad hepatobiliar; la AST también sube en daño muscular y cardíaco.',
      widget: { type: 'choice', intro: ctx => `<div class="orden"><div>ALT <b>${Math.round(altU(ctx.caso))}</b> U/L · AST <b>${Math.round(astU(ctx.caso))}</b> U/L</div></div>`,
        options: ctx => Object.entries(PATRON).map(([k, label]) => k === ctx.caso.tipo ? { label, ok: true } : opt(label, false, `Con estos valores: ${PATRON[ctx.caso.tipo].toLowerCase()}. (La ALT es más sensible para enfermedad hepatobiliar; la AST también sube en infarto de miocardio y daño musculoesquelético.)`)) } },
    { id: 'desecho', obj: 'desecho', titulo: 'Eliminar el material', instruccion: 'Descarta lo usado.', pista: 'Los reactivos llevan azida de sodio.', skippable: true,
      omit: { sev: 'critico', msg: 'Dejaste reactivos con azida de sodio y muestras sin eliminar.' },
      widget: { type: 'choice', options: [{ label: 'Muestras y puntas a residuos biológicos; reactivos a residuos químicos según las normas locales', ok: true }, opt('Reactivos al lavamanos', false, 'Los reactivos contienen azida de sodio: se eliminan según las regulaciones locales, no por el desagüe.', 'critico'), opt('Basurero común', false, 'Son residuos biológicos y químicos: no van a la basura común.', 'critico')] } },
  ],
};
