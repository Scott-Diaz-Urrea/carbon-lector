/* Práctica: Proteínas totales y albúmina en el analizador A15 (Biosystems). Química Diagnóstica.

   Fuentes (aula, Química Diagnóstica 2026-1):
   - Guía de laboratorio N.º 3 "Cuantificación de proteínas totales y albúmina" (equipo A15): protocolos a partir de los
     insertos, control de calidad con dos niveles y reglas de Westgard (acciones correctivas), cálculo de globulinas y del
     índice albúmina/globulinas, interpretación con elementos fisiopatológicos.
   - Inserto Biosystems Proteína total (biuret, cód. 12500): suero o plasma heparinizado, los anticoagulantes quelantes
     interfieren, estable 4 semanas a 4-8 °C; blanco de reactivo cada día y calibrar al menos cada 60 días, tras un cambio
     de lote o si lo exige el control de calidad; referencia en suero adulto ambulatorio 64-83 g/L y recostado 60-78 g/L;
     límite de linealidad 150 g/L; hiperproteinemia por deshidratación o por aumento de proteínas específicas
     (inmunoglobulinas, mieloma); hipoproteinemia por hemodilución, defecto de síntesis (malnutrición, hepatopatía,
     malabsorción) o pérdidas (enfermedad renal, quemaduras); reactivo corrosivo (H314).
   - Inserto Biosystems Albúmina (verde de bromocresol, cód. 12547): suero o plasma (EDTA, heparina o citrato), estable 3 días
     a 2-8 °C; blanco de reactivo diario y calibrar al menos cada 2 meses; referencia adultos 35-52 g/L y mayores de 60 años
     32-46 g/L; límite de linealidad 70 g/L; hipoalbuminemia por síntesis reducida (hepatopatía), malabsorción, catabolismo
     aumentado, distribución alterada o pérdidas (síndrome nefrótico, quemaduras); hiperalbuminemia casi solo en deshidratación.
   Globulinas = proteínas totales − albúmina; relación A/G = albúmina / globulinas. Los valores de los controles y de los
   pacientes los genera la app; el inserto de los controles Biosystems es un escaneo (no se pregunta su rango). El inserto no
   da intervalo de referencia de globulinas ni de la relación A/G.
   AMPLIACIÓN EXTERNA (avisada en pantalla): la relación A/G se interpreta con el rango orientativo que usan varios laboratorios (≈ 1,0-2,5; varía entre laboratorios y analizadores);
   una relación baja refleja albúmina baja o globulinas altas y una alta, albúmina alta o globulinas bajas (p. ej. deshidratación); un valor normal no descarta enfermedad (MedlinePlus,
   "Total protein and albumin/globulin (A/G) ratio"; Apollo Hospitals, "A/G ratio test"; resumen interpretativo de IDEXX). */

const r = (a, b) => a + Math.random() * (b - a);
const ri = (a, b) => Math.floor(r(a, b + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const fx = (v, d = 1) => (Math.round(v * 10 ** d) / 10 ** d).toString().replace('.', ',');
const opt = (label, ok, msg, sev = 'mayor') => ok ? { label, ok: true } : { label, ok: false, sev, msg };
const NOMBRES = ['Camila Rojas', 'Javiera Muñoz', 'Valentina Soto', 'Fernanda Díaz', 'Catalina Pérez', 'Matías González', 'Benjamín Silva', 'Joaquín Contreras', 'Tomás Morales', 'Diego Araya', 'Rosa Fuentes', 'Pedro Vargas', 'Elena Castro', 'Luis Reyes', 'Ana Espinoza', 'Jorge Tapia'];

const PATRON = { normal: 'Proteínas y albúmina normales', hepato: 'Hipoproteinemia con hipoalbuminemia: síntesis reducida (p. ej. hepatopatía o malnutrición)', deshid: 'Hiperproteinemia con hiperalbuminemia: deshidratación', gamma: 'Hiperproteinemia por aumento de globulinas (p. ej. inmunoglobulinas)', renal: 'Hipoalbuminemia marcada con pérdida de proteínas (p. ej. enfermedad renal)' };

function nuevoCaso(modo) {
  const sexo = Math.random() < 0.5 ? 'M' : 'F';
  const nombre = pick(NOMBRES.filter(n => (sexo === 'M') === /^(Matías|Benjamín|Joaquín|Tomás|Diego|Pedro|Luis|Jorge)/.test(n)));
  const tipo = pick(['normal', 'normal', 'hepato', 'deshid', 'gamma', 'renal']);
  const rg = { normal: [68, 80, 38, 48], hepato: [52, 62, 20, 30], deshid: [86, 95, 54, 60], gamma: [90, 108, 30, 40], renal: [44, 54, 14, 24] }[tipo];
  const pt = ri(rg[0], rg[1]), alb = Math.min(ri(rg[2], rg[3]), pt - 8);
  const edad = Math.random() < 0.3 ? ri(61, 85) : ri(20, 59), postura = pick(['ambulatorio', 'recostado']);
  const muestra = modo !== 'guiado' && Math.random() < 0.15 ? 'edta' : pick(['suero', 'heparina']);
  const id = 'P-' + ri(10000, 99999), mismatch = modo !== 'guiado' && Math.random() < 0.08;
  const dias = ri(5, 95);
  // controles (un nivel por analito, hoy)
  const esc = pick(['ok', 'ok', 'r13s', 'r22s', 'rR4s']), s = Math.random() < 0.5 ? 1 : -1;
  let z1 = r(-1.2, 1.2), z2 = r(-1.2, 1.2);
  if (esc === 'r13s') z1 = s * r(3.2, 3.8); if (esc === 'r22s') { z1 = s * r(2.2, 2.7); z2 = s * r(2.2, 2.7); } if (esc === 'rR4s') { z1 = s * r(2.3, 2.8); z2 = -s * r(2.3, 2.8); }
  const m1 = 52, sd1 = 1.6, m2 = 78, sd2 = 2.2;
  return { sexo, nombre, tipo, pt, alb, edad, postura, muestra, id, idTubo: mismatch ? 'P-' + ri(10000, 99999) : id, mismatch, dias, esc, z1, z2, m1, sd1, m2, sd2, v1: Math.round((m1 + z1 * sd1) * 10) / 10, v2: Math.round((m2 + z2 * sd2) * 10) / 10 };
}
const glob = c => c.pt - c.alb;
const ag = c => c.alb / glob(c);
const refAlb = c => c.edad > 60 ? [32, 46] : [35, 52];
const refPt = c => c.postura === 'ambulatorio' ? [64, 83] : [60, 78];
const cls = (v, [a, b]) => v < a ? 'bajo' : v > b ? 'alto' : 'normal';

const orden = ctx => `<div class="orden"><div><b>Orden médica</b><br>${ctx.caso.nombre}<br>Código: <b>${ctx.caso.id}</b><br>Proteínas totales y albúmina</div>
  <div><b>Etiqueta del tubo</b><br>${ctx.caso.nombre}<br>Código: <b>${ctx.caso.idTubo}</b><br>${ctx.caso.muestra === 'suero' ? 'Suero' : ctx.caso.muestra === 'heparina' ? 'Plasma con heparina' : 'Plasma con EDTA'} · ${ctx.caso.edad} años · ${ctx.caso.postura}</div></div>`;

export default {
  id: 'proteinas', titulo: 'Proteínas totales y albúmina (A15)', area: 'Química Diagnóstica', minutos: '12–16 min', color: '#16A085',
  resumen: 'Muestra y anticoagulante, calibración y blanco, control de calidad del día, globulinas y relación albúmina/globulinas, e interpretación fisiopatológica con los intervalos de los insertos.',
  fuente: 'Guía N.º 3 de Química Diagnóstica 2026 e insertos Biosystems de proteína total y albúmina.',
  ordenTxt: 'orden de proteínas totales y albúmina', pasoResultado: 'patron',
  glob, ag, refAlb, refPt, PATRON,

  resultadoHTML(ctx) {
    const c = ctx.caso;
    return `<div class="tbl-wrap"><table class="tbl"><tbody>
      <tr><td>Proteínas totales</td><td>${c.pt} g/L (ref. ${refPt(c).join('–')} g/L, ${c.postura})</td></tr>
      <tr><td>Albúmina</td><td>${c.alb} g/L (ref. ${refAlb(c).join('–')} g/L)</td></tr>
      <tr><td>Globulinas (PT − Alb)</td><td>${glob(c)} g/L</td></tr>
      <tr><td>Relación A/G</td><td>${fx(ag(c), 2)}</td></tr>
      <tr><td>Patrón</td><td>${PATRON[c.tipo]}</td></tr></tbody></table></div>`;
  },

  teoria: [
    ['Métodos', '<b>Proteínas totales</b>: reacción de biuret (iones cobre II en medio alcalino); los anticoagulantes quelantes interfieren (suero o plasma heparinizado). <b>Albúmina</b>: verde de bromocresol en medio ácido; sirve suero o plasma con EDTA, heparina o citrato.'],
    ['Calibración y control', 'Blanco de reactivo <b>cada día</b>; calibrar al menos cada <b>60 días</b> (proteínas) o <b>2 meses</b> (albúmina), tras un cambio de lote o si lo exige el control de calidad. Si un control viola una regla de Westgard no se informan pacientes hasta corregir.'],
    ['Intervalos (inserto)', 'Proteína total en suero: <b>64–83 g/L</b> ambulatorio y <b>60–78 g/L</b> recostado. Albúmina: <b>35–52 g/L</b> adultos y <b>32–46 g/L</b> mayores de 60 años. Linealidad: 150 g/L (proteínas) y 70 g/L (albúmina).'],
    ['Cálculos e interpretación', '<b>Globulinas = proteínas totales − albúmina</b>; <b>A/G = albúmina / globulinas</b>. Hiperproteinemia: deshidratación o más inmunoglobulinas. Hipoproteinemia: hemodilución, menor síntesis (hepatopatía, malnutrición, malabsorción) o pérdidas (enfermedad renal, quemaduras).'],
  ],

  objetos: [
    { id: 'guantes', label: 'Guantes y bata', art: 'guantes' },
    { id: 'tubo', label: 'Muestra del paciente', art: 'tubo' },
    { id: 'a15', label: 'Analizador A15', art: 'calculadora' },
    { id: 'informe', label: 'Informe', art: 'informe' },
    { id: 'desecho', label: 'Desechos', art: 'desecho' },
  ],

  nuevoCaso,

  pasos: [
    { id: 'epp', obj: 'guantes', titulo: 'Ponerse guantes y bata', instruccion: 'El reactivo de proteínas es corrosivo: ponte los elementos de protección.', pista: 'El reactivo provoca quemaduras graves en la piel y lesiones oculares.', skippable: true,
      omit: { sev: 'critico', msg: 'Trabajaste sin protección: el reactivo de proteína total (hidróxido de sodio) provoca quemaduras graves en piel y ojos (H314) y el suero es potencialmente infeccioso.' },
      widget: { type: 'tap', texto: 'Te pones la bata abrochada, guantes y protección ocular.', boton: 'Ponerme la protección' } },
    { id: 'id', obj: 'tubo', titulo: 'Verificar identificación', instruccion: 'Compara la etiqueta con la orden.', pista: 'Código igual.', skippable: true,
      omit: { sev: 'critico', msg: 'No verificaste la identificación de la muestra.' },
      widget: { type: 'choice', intro: ctx => orden(ctx), options: ctx => ctx.caso.mismatch ? [{ label: 'Los códigos no coinciden: no procesar y pedir nueva muestra', ok: true, end: 'Rechazaste correctamente una muestra mal identificada.' }, opt('Coincide el nombre: seguir', false, 'El código del tubo no coincide con el de la orden.', 'critico')] : [{ label: 'Coinciden: continuar', ok: true }, opt('No hace falta revisar', false, 'La identificación siempre se verifica.', 'critico')] } },
    { id: 'muestra', obj: 'tubo', titulo: 'Tipo de muestra y anticoagulante', instruccion: 'Decide si la muestra sirve para cada determinación.', pista: 'Los anticoagulantes quelantes interfieren en las proteínas totales.',
      widget: { type: 'choice', intro: ctx => orden(ctx), options: ctx => ctx.caso.muestra === 'edta' ? [
        { label: 'Albúmina sí (acepta EDTA); proteínas totales no: los quelantes interfieren y hace falta suero o plasma con heparina', ok: true },
        opt('Procesar ambas determinaciones con el plasma con EDTA', false, 'El EDTA es un anticoagulante quelante: interfiere en las proteínas totales (biuret). La albúmina sí acepta plasma con EDTA.'),
        opt('Rechazar ambas determinaciones', false, 'La albúmina acepta suero o plasma con EDTA, heparina o citrato: solo las proteínas totales requieren otra muestra.', 'menor')] : [
        { label: 'Sirve para ambas determinaciones', ok: true },
        opt('No sirve: hay que pedir otro tipo de muestra', false, 'Suero o plasma heparinizado sirven para proteínas totales y albúmina.', 'menor')] } },
    { id: 'calib', obj: 'a15', titulo: 'Blanco y calibración', instruccion: 'Antes de medir, decide qué calibración corresponde.', pista: 'Blanco diario; calibrar al menos cada 60 días (proteínas) o 2 meses (albúmina).',
      widget: { type: 'choice', intro: ctx => `<p>Última calibración hace <b>${ctx.caso.dias} días</b>. Mismo lote de reactivo.</p>`,
        options: ctx => ctx.caso.dias > 60 ? [{ label: 'Blanco de reactivo hoy y recalibrar: pasaron más de 60 días', ok: true }, opt('Solo el blanco de reactivo: la calibración sigue vigente', false, `Pasaron ${ctx.caso.dias} días: se calibra al menos cada 60 días (proteínas) y cada 2 meses (albúmina).`), opt('No hace falta nada hoy', false, 'El blanco de reactivo se hace cada día.')]
          : [{ label: 'Solo el blanco de reactivo de hoy: la calibración está vigente', ok: true }, opt('Recalibrar de todos modos', false, `Con ${ctx.caso.dias} días la calibración sigue vigente (al menos cada 60 días, o con cambio de lote o por control de calidad).`, 'menor'), opt('No hace falta nada hoy', false, 'El blanco de reactivo se hace cada día.')] } },
    { id: 'z', obj: 'a15', titulo: 'Puntaje z del control nivel 2', instruccion: 'Calcula cuántas desviaciones estándar se aleja el control de nivel 2 de su media.', pista: 'z = (valor − media) / DE.',
      widget: { type: 'calc', guardar: 'rZ', etiqueta: 'z (en s)', ejemplo: 'p. ej. 1,2 o −2,5', tol: 0.04, tolAbs: 0.06,
        info: (ctx, g) => `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Control</th><th>Media</th><th>DE</th><th>Valor hoy</th></tr></thead><tbody><tr><td>Nivel 1 (proteínas)</td><td>${ctx.caso.m1}</td><td>${ctx.caso.sd1}</td><td><b>${fx(ctx.caso.v1, 1)}</b></td></tr><tr><td>Nivel 2 (proteínas)</td><td>${ctx.caso.m2}</td><td>${ctx.caso.sd2}</td><td><b>${fx(ctx.caso.v2, 1)}</b></td></tr></tbody></table></div><p class="small">g/L${g ? ' · z = (valor − media) / DE; el signo importa' : ''}</p>`,
        esperado: ctx => (ctx.caso.v2 - ctx.caso.m2) / ctx.caso.sd2,
        explica: ctx => `(${fx(ctx.caso.v2, 1)} − ${ctx.caso.m2}) / ${ctx.caso.sd2} = ${fx((ctx.caso.v2 - ctx.caso.m2) / ctx.caso.sd2, 2)} s.` } },
    { id: 'control', obj: 'a15', titulo: 'Decidir si se informan pacientes', instruccion: 'Evalúa los dos controles de hoy y decide.', pista: 'Una violación de 1-3s, 2-2s o R-4s rechaza la corrida.',
      widget: { type: 'choice', intro: ctx => `<p>Control nivel 1: z = <b>${fx((ctx.caso.v1 - ctx.caso.m1) / ctx.caso.sd1, 2)}</b> s · Control nivel 2: z = <b>${fx((ctx.caso.v2 - ctx.caso.m2) / ctx.caso.sd2, 2)}</b> s</p>`,
        options: ctx => { const a = (ctx.caso.v1 - ctx.caso.m1) / ctx.caso.sd1, b = (ctx.caso.v2 - ctx.caso.m2) / ctx.caso.sd2; const rech = Math.abs(a) > 3 || Math.abs(b) > 3 || (a > 2 && b > 2) || (a < -2 && b < -2) || (a > 2 && b < -2) || (a < -2 && b > 2);
          return rech ? [{ label: 'Rechazar la corrida: no informar pacientes, buscar la causa, corregir y repetir con los controles', ok: true }, opt('Informar pacientes y anotar la desviación', false, 'Una regla de rechazo (1-3s, 2-2s o R-4s) obliga a no informar y a corregir antes de repetir.', 'critico'), opt('Repetir solo el control hasta que dé bien', false, 'No se repite el control hasta que “pase”: se busca y corrige la causa.', 'mayor')]
            : [{ label: 'Controles dentro de los límites: informar los pacientes', ok: true }, opt('Rechazar la corrida', false, 'Ninguna regla de rechazo se viola con estos valores.', 'menor')]; } } },
    { id: 'glob', obj: 'informe', titulo: 'Globulinas', instruccion: 'Calcula las globulinas del paciente.', pista: 'Globulinas = proteínas totales − albúmina.',
      widget: { type: 'calc', guardar: 'rGlob', etiqueta: 'Globulinas (g/L)', ejemplo: 'p. ej. 30', tol: 0, tolAbs: 0.5,
        info: (ctx, g) => `<div class="orden"><div>Proteínas totales: <b>${ctx.caso.pt} g/L</b><br>Albúmina: <b>${ctx.caso.alb} g/L</b>${g ? '<br><small>Glob = PT − Alb</small>' : ''}</div></div>`,
        esperado: ctx => glob(ctx.caso), explica: ctx => `${ctx.caso.pt} − ${ctx.caso.alb} = ${glob(ctx.caso)} g/L.` } },
    { id: 'ag', obj: 'informe', titulo: 'Relación albúmina/globulinas', instruccion: 'Calcula el índice A/G.', pista: 'A/G = albúmina / globulinas.',
      widget: { type: 'calc', guardar: 'rAg', etiqueta: 'A/G', ejemplo: 'p. ej. 1,4', tol: 0.02, tolAbs: 0.03,
        info: (ctx, g) => `<div class="orden"><div>Albúmina: <b>${ctx.caso.alb} g/L</b><br>Globulinas: <b>${glob(ctx.caso)} g/L</b>${g ? '<br><small>A/G = Alb / Glob</small>' : ''}</div></div>`,
        esperado: ctx => ag(ctx.caso), explica: ctx => `${ctx.caso.alb} / ${glob(ctx.caso)} = ${fx(ag(ctx.caso), 2)}.` } },
    { id: 'interpreta', obj: 'informe', titulo: 'Comparar con los intervalos del inserto', instruccion: 'Clasifica cada resultado con el intervalo de referencia que corresponde.', pista: 'Proteínas: ambulatorio 64–83, recostado 60–78 g/L. Albúmina: adultos 35–52; mayores de 60 años 32–46 g/L.',
      widget: { type: 'quiz', preguntas: [
        ctx => { const c = ctx.caso, k = cls(c.pt, refPt(c)), m = `Con ${c.pt} g/L y una referencia de ${refPt(c).join('–')} g/L (${c.postura}), las proteínas totales están ${k === 'bajo' ? 'disminuidas' : k === 'alto' ? 'aumentadas' : 'normales'}.`;
          return { intro: `<p>Proteínas totales: <b>${c.pt} g/L</b> (paciente ${c.postura}).</p>`, pregunta: '¿Cómo están las proteínas totales?', options: [opt('Disminuidas', k === 'bajo', m), opt('Dentro del intervalo', k === 'normal', m), opt('Aumentadas', k === 'alto', m)] }; },
        ctx => { const c = ctx.caso, k = cls(c.alb, refAlb(c)), m = `Con ${c.alb} g/L y una referencia de ${refAlb(c).join('–')} g/L (${c.edad} años), la albúmina está ${k === 'bajo' ? 'disminuida' : k === 'alto' ? 'aumentada' : 'normal'}.`;
          return { intro: `<p>Albúmina: <b>${c.alb} g/L</b> · edad ${c.edad} años.</p>`, pregunta: '¿Cómo está la albúmina?', options: [opt('Disminuida', k === 'bajo', m), opt('Dentro del intervalo', k === 'normal', m), opt('Aumentada', k === 'alto', m)] }; },
        ctx => { const c = ctx.caso, v = ag(c), k = v < 1 ? 'bajo' : v > 2.5 ? 'alto' : 'normal', m = `Con A/G = ${fx(v, 2)}: ${k === 'bajo' ? 'menor de 1 (albúmina baja o globulinas altas)' : k === 'alto' ? 'mayor de 2,5' : 'dentro del rango orientativo 1,0–2,5'}.`;
          return { intro: `<p>A/G = <b>${fx(v, 2)}</b>. (Ampliación con fuentes externas: el rango varía entre laboratorios, la guía y los insertos no lo dan.)</p>`, pregunta: '¿Cómo es la relación albúmina/globulinas?', options: [opt('Menor de 1', k === 'bajo', m), opt('Entre 1,0 y 2,5 (rango orientativo)', k === 'normal', m), opt('Mayor de 2,5', k === 'alto', m)] }; },
      ] } },
    { id: 'patron', obj: 'informe', titulo: 'Interpretación fisiopatológica', instruccion: 'Elige la interpretación que mejor explica el patrón.', pista: 'Mira qué pasa con las proteínas totales, la albúmina y las globulinas.',
      widget: { type: 'choice', intro: ctx => `<div class="orden"><div>PT <b>${ctx.caso.pt}</b> g/L · Alb <b>${ctx.caso.alb}</b> g/L<br>Glob <b>${glob(ctx.caso)}</b> g/L · A/G <b>${fx(ag(ctx.caso), 2)}</b></div></div>`,
        options: ctx => Object.entries(PATRON).map(([k, label]) => k === ctx.caso.tipo ? { label, ok: true } : opt(label, false, `Con estos valores el patrón es: ${PATRON[ctx.caso.tipo].toLowerCase()}. (Hiperproteinemia: deshidratación o más inmunoglobulinas; hipoproteinemia: menor síntesis, hemodilución o pérdidas.)`)) } },
    { id: 'desecho', obj: 'desecho', titulo: 'Eliminar el material', instruccion: 'Descarta lo usado.', pista: 'El reactivo de proteínas es corrosivo.', skippable: true,
      omit: { sev: 'critico', msg: 'Dejaste reactivo corrosivo y muestras sin eliminar.' },
      widget: { type: 'choice', options: [{ label: 'Muestras y puntas a residuos biológicos; reactivo usado a residuos químicos según las normas locales', ok: true }, opt('Reactivo al lavamanos con agua', false, 'El reactivo con hidróxido de sodio es corrosivo: se elimina como residuo químico según las normas locales.', 'critico'), opt('Todo a la basura común', false, 'Son residuos biológicos y químicos: no van a la basura común.', 'critico')] } },
  ],
};
