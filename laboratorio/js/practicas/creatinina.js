/* Práctica: Creatinina (Jaffé compensado), urea/BUN UV y clearance de creatinina en el A15. Química Diagnóstica.

   Fuentes (aula, Química Diagnóstica 2026-1):
   - Guía de laboratorio N.º 4 "Cuantificación de creatinina y urea/BUN-UV" (equipo A15): protocolos desde los insertos,
     muestras de sangre y de orina, controles, orinas diluidas, interpretación fisiopatológica.
   - Inserto Biosystems Creatinina Jaffé (cód. 11502): picrato en medio alcalino; reactivo de trabajo = volúmenes iguales de
     A (hidróxido de sodio) y B (ácido pícrico), estable 1 mes a 2-8 °C; 1,0 mL de reactivo + 0,1 mL de patrón o muestra a
     37 °C; leer a 500 nm a los 30 s (A1) y 90 s (A2); orina fresca diluida 1/50 con agua destilada; patrón de creatinina
     2 mg/dL; cálculo suero/plasma [(A2−A1) muestra / (A2−A1) patrón] × 2 mg/dL (Jaffé no compensado) y −0,37 (compensado),
     orina × 100 mg/dL; referencias suero (compensado) hombres 0,7-1,2 y mujeres 0,5-0,9 mg/dL; linealidad 20 mg/dL y, sobre
     eso, diluir 1/2; estable 24 h a 2-8 °C.
   - Inserto Biosystems Urea/BUN UV (cód. 11516): ureasa/glutamato deshidrogenasa, el NADH que se consume se mide a 340 nm;
     reactivo de trabajo = un vial de B en un frasco de A (4 mL A + 1 mL B), estable 2 meses a 2-8 °C; 1,5 mL de reactivo +
     10 µL de patrón o muestra; A1 a 30 s y A2 a 90 s; orina diluida 1/50; patrón 50 mg/dL de urea (BUN 23,3 mg/dL);
     cálculo suero [(A1−A2) muestra / (A1−A2) patrón] × 50 mg/dL de urea, × 23,3 para BUN, orina × 2.500; referencia suero
     15-39 mg/dL de urea = 7-18 mg/dL de BUN; linealidad 300 mg/dL, sobre eso diluir 1/2; la hemólisis interfiere; el reactivo
     libera gases tóxicos con ácidos.
   - Clase de Función renal: clearance de creatinina normalizado C (mL/min) = U × V / P × 1,73 / SC (superficie corporal,
     de nomograma); valor de referencia mujer 88-125 y hombre 90-135 mL/min.
   - SINFEX (clearance de creatinina): se necesita el volumen total de orina de 24 h, el peso y la talla; sin esos datos no se informa.
   AMPLIACIÓN EXTERNA (avisada en pantalla): superficie corporal de DuBois y DuBois, Arch Intern Med 1916;17:863-871 (PMID 2520314): SC (m²) = 0,007184 × peso(kg)^0,425 × talla(cm)^0,725;
   la diapositiva de la clase solo trae los exponentes en forma logarítmica y remite al nomograma. La fórmula subestima la superficie bajo 0,7 m² (no aplica a este caso, adultos).
   Los patrones de absorbancia y los pacientes son simulados (la lectura cinética se simula con un ΔA proporcional). */

const r = (a, b) => a + Math.random() * (b - a);
const ri = (a, b) => Math.floor(r(a, b + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const fx = (v, d = 1) => (Math.round(v * 10 ** d) / 10 ** d).toString().replace('.', ',');
const f3 = v => v.toFixed(3).replace('.', ',');
const opt = (label, ok, msg, sev = 'mayor') => ok ? { label, ok: true } : { label, ok: false, sev, msg };
const NOMBRES = ['Camila Rojas', 'Javiera Muñoz', 'Valentina Soto', 'Fernanda Díaz', 'Catalina Pérez', 'Matías González', 'Benjamín Silva', 'Joaquín Contreras', 'Tomás Morales', 'Diego Araya', 'Rosa Fuentes', 'Pedro Vargas', 'Elena Castro', 'Luis Reyes', 'Ana Espinoza', 'Jorge Tapia'];
const REF_CREA = { M: [0.7, 1.2], F: [0.5, 0.9] }, REF_UREA = [15, 39], REF_CL = { M: [90, 135], F: [88, 125] };
const DPAT_C = 0.050, DPAT_U = 0.120;       // ΔA de los patrones (simulados)

function nuevoCaso(modo) {
  const sexo = Math.random() < 0.5 ? 'M' : 'F';
  const nombre = pick(NOMBRES.filter(n => (sexo === 'M') === /^(Matías|Benjamín|Joaquín|Tomás|Diego|Pedro|Luis|Jorge)/.test(n)));
  const tipo = pick(['normal', 'normal', 'normal', 'reducida', 'severa']);
  const clTarget = tipo === 'normal' ? (sexo === 'M' ? r(95, 130) : r(92, 120)) : tipo === 'reducida' ? r(40, 75) : r(10, 30);
  const P = Math.round((tipo === 'normal' ? (sexo === 'M' ? r(0.75, 1.1) : r(0.55, 0.85)) : tipo === 'reducida' ? r(1.5, 2.6) : r(3.5, 7)) * 100) / 100;
  const urea = Math.round(tipo === 'normal' ? r(20, 36) : tipo === 'reducida' ? r(48, 90) : r(110, 230));
  const peso = ri(52, 95), talla = ri(150, 185), SC = Math.round(0.007184 * Math.pow(peso, 0.425) * Math.pow(talla, 0.725) * 100) / 100;
  const V = ri(1000, 2000);
  const U = Math.round(clTarget * P * 1440 / V * SC / 1.73 * 10) / 10;     // creatinina urinaria mg/dL
  const n = () => 1 + r(-0.01, 0.01);
  const dPatC = DPAT_C, dPatU = DPAT_U;
  const dSerC = Math.round(dPatC * ((P + 0.37) / 2) * n() * 1e4) / 1e4, dUriC = Math.round(dPatC * (U / 100) * n() * 1e4) / 1e4;
  const dSerU = Math.round(dPatU * (urea / 50) * n() * 1e4) / 1e4;
  const id = 'C-' + ri(10000, 99999), mismatch = modo !== 'guiado' && Math.random() < 0.08;
  return { sexo, nombre, tipo, P, urea, peso, talla, SC, V, U, edad: ri(22, 78), id, idTubo: mismatch ? 'C-' + ri(10000, 99999) : id, mismatch, dPatC, dPatU, dSerC, dUriC, dSerU };
}
const creaSuero = c => (c.dSerC / c.dPatC) * 2 - 0.37;
const creaOrina = c => (c.dUriC / c.dPatC) * 100;
const ureaSuero = c => (c.dSerU / c.dPatU) * 50;
const bun = c => ureaSuero(c) * 23.3 / 50;
const clearance = c => creaOrina(c) * c.V / (creaSuero(c) * 1440) * 1.73 / c.SC;
const cls = (v, [a, b]) => v < a ? 'bajo' : v > b ? 'alto' : 'normal';
const orden = ctx => `<div class="orden"><div><b>Orden médica</b><br>${ctx.caso.nombre}<br>Código: <b>${ctx.caso.id}</b><br>Creatinina, urea y clearance</div><div><b>Etiqueta</b><br>${ctx.caso.nombre}<br>Código: <b>${ctx.caso.idTubo}</b><br>Suero y orina de 24 h · ${ctx.caso.edad} años</div></div>`;
const calc = (id, obj, titulo, instruccion, pista, etiqueta, ejemplo, info, esperado, explica, tolAbs = 0) => ({ id, obj, titulo, instruccion, pista, widget: { type: 'calc', guardar: 'r_' + id, etiqueta, ejemplo, tol: 0.015, tolAbs, info, esperado, explica } });

export default {
  id: 'creatinina', titulo: 'Creatinina, urea y clearance (A15)', area: 'Química Diagnóstica', minutos: '14–18 min',
  color: '#2980B9',
  resumen: 'Reactivos de trabajo, orina diluida 1/50, lectura cinética A1/A2, creatinina por Jaffé compensado, urea y BUN, clearance normalizado e interpretación por sexo.',
  fuente: 'Guía N.º 4 de Química Diagnóstica 2026, insertos Biosystems de creatinina y urea/BUN UV y clase de Función renal.',
  ordenTxt: 'orden de función renal', pasoResultado: 'interpreta',
  REF_CREA, REF_UREA, REF_CL, creaSuero, creaOrina, ureaSuero, bun, clearance,

  resultadoHTML(ctx) {
    const c = ctx.caso;
    return `<div class="tbl-wrap"><table class="tbl"><tbody>
      <tr><td>Creatinina en suero (Jaffé compensado)</td><td>${fx(creaSuero(c), 2)} mg/dL (ref. ${REF_CREA[c.sexo].join('–')})</td></tr>
      <tr><td>Creatinina en orina diluida 1/50 → orina</td><td>${fx(creaOrina(c), 1)} mg/dL</td></tr>
      <tr><td>Urea / BUN en suero</td><td>${fx(ureaSuero(c), 0)} mg/dL / ${fx(bun(c), 1)} mg/dL (ref. urea 15–39)</td></tr>
      <tr><td>Clearance normalizado</td><td>${fx(clearance(c), 0)} mL/min/1,73 m² (ref. ${REF_CL[c.sexo].join('–')})</td></tr></tbody></table></div>`;
  },

  teoria: [
    ['Creatinina (Jaffé compensado)', 'La creatinina forma con el picrato alcalino un complejo coloreado y se mide la velocidad de formación (A1 a 30 s y A2 a 90 s, 500 nm, 37 °C). Reactivo de trabajo: <b>volúmenes iguales de A y B</b>. Suero: <b>[(A2−A1) muestra / (A2−A1) patrón] × 2 − 0,37</b> mg/dL; orina diluida 1/50: <b>× 100</b>.'],
    ['Urea / BUN UV', 'La urea consume NADH y se mide a <b>340 nm</b> (A1 y A2 a 30 y 90 s): urea = [(A1−A2) muestra / (A1−A2) patrón] × <b>50</b> mg/dL; <b>BUN = urea × 23,3 / 50</b>. Reactivo de trabajo: un vial de B en un frasco de A. La hemólisis interfiere.'],
    ['Orina y linealidad', 'La orina se diluye <b>1/50</b> con agua destilada. Lineal hasta 20 mg/dL de creatinina y 300 mg/dL de urea; sobre eso, diluir 1/2 y repetir.'],
    ['Clearance', '<b>C (mL/min) = U × V / (P × 1.440)</b> y normalizado: <b>× 1,73 / SC</b>. Hacen falta el volumen de 24 h, el peso y la talla. Referencia: mujer 88–125 y hombre 90–135 mL/min.'],
  ],

  objetos: [
    { id: 'guantes', label: 'Guantes y bata', art: 'guantes' },
    { id: 'tubo', label: 'Suero del paciente', art: 'tubo' },
    { id: 'orina', label: 'Orina de 24 h', art: 'inoculo' },
    { id: 'a15', label: 'Analizador A15', art: 'calculadora' },
    { id: 'informe', label: 'Informe', art: 'informe' },
    { id: 'desecho', label: 'Desechos', art: 'desecho' },
  ],

  nuevoCaso,

  pasos: [
    { id: 'epp', obj: 'guantes', titulo: 'Ponerse guantes y bata', instruccion: 'Los reactivos irritan piel y ojos: usa protección.', pista: 'Hidróxido de sodio y ácido pícrico; azida de sodio.', skippable: true,
      omit: { sev: 'critico', msg: 'Trabajaste sin protección: el reactivo A de creatinina irrita piel y ojos (H315/H319) y los reactivos de urea llevan azida de sodio.' },
      widget: { type: 'tap', texto: 'Te pones la bata, guantes y protección ocular.', boton: 'Ponerme la protección' } },
    { id: 'id', obj: 'tubo', titulo: 'Verificar identificación', instruccion: 'Compara las etiquetas con la orden.', pista: 'Código igual.', skippable: true,
      omit: { sev: 'critico', msg: 'No verificaste la identificación de las muestras.' },
      widget: { type: 'choice', intro: ctx => orden(ctx), options: ctx => ctx.caso.mismatch ? [{ label: 'Los códigos no coinciden: no procesar y pedir nuevas muestras', ok: true, end: 'Rechazaste correctamente muestras mal identificadas.' }, opt('Coincide el nombre: seguir', false, 'El código no coincide con el de la orden.', 'critico')] : [{ label: 'Coinciden: continuar', ok: true }, opt('No hace falta revisar', false, 'La identificación siempre se verifica.', 'critico')] } },
    { id: 'datos', obj: 'orina', titulo: 'Datos para el clearance', instruccion: 'Decide qué datos del paciente necesitas anotar para informar el clearance.', pista: 'Volumen de 24 h, peso y talla.',
      widget: { type: 'choice', options: [{ label: 'Volumen total de la orina de 24 h, peso y talla', ok: true }, opt('Solo el volumen de orina', false, 'Sin el peso y la talla (superficie corporal) no es posible informar el clearance normalizado.'), opt('Solo el peso y la talla', false, 'Falta el volumen total de la orina de 24 h: sin él no se informa el clearance.')] } },
    { id: 'dil', obj: 'orina', titulo: 'Diluir la orina', instruccion: 'Prepara la orina para medir creatinina y urea.', pista: 'Dilución 1/50 con agua destilada.',
      widget: { type: 'choice', options: [{ label: 'Dilución 1/50: 1 parte de orina + 49 de agua destilada', ok: true }, opt('1 parte de orina + 50 partes de agua (1/51)', false, 'Una dilución 1/50 es 1 parte de orina en 50 partes totales: 1 + 49.'), opt('Medirla sin diluir', false, 'Los insertos piden diluir la orina 1/50 con agua destilada antes de medir.'), opt('Diluir 1/5', false, 'El inserto indica 1/50: la orina es muy concentrada y no entraría en el rango lineal.')] } },
    { id: 'reactivos', obj: 'a15', titulo: 'Reactivos de trabajo', instruccion: 'Prepara los reactivos de trabajo de creatinina y de urea.', pista: 'Creatinina: A y B en partes iguales. Urea: un vial de B en un frasco de A.',
      widget: { type: 'choice', options: [{ label: 'Creatinina: A + B en volúmenes iguales · Urea: vaciar un vial de B en un frasco de A', ok: true }, opt('Creatinina: 4 de A + 1 de B · Urea: A + B en volúmenes iguales', false, 'Está al revés: creatinina usa volúmenes iguales de A y B; urea usa 4 mL de A + 1 mL de B (un vial de B en un frasco de A).'), opt('Usar los reactivos A y B por separado, sin mezclar', false, 'En ambos métodos se prepara un reactivo de trabajo mezclando A y B.')] } },
    { id: 'lectura', obj: 'a15', titulo: 'Condiciones de lectura', instruccion: 'Define la lectura cinética de cada analito.', pista: 'Creatinina 500 nm; urea 340 nm; A1 a 30 s y A2 a 90 s; 37 °C.',
      widget: { type: 'choice', options: [{ label: 'Creatinina a 500 nm y urea a 340 nm, ambas a 37 °C con A1 a 30 s y A2 a 90 s', ok: true }, opt('Creatinina a 340 nm y urea a 500 nm', false, 'La creatinina (picrato) se lee a 500 nm y la urea (NADH) a 340 nm.'), opt('Ambas a 500 nm, una sola lectura final', false, 'Son lecturas cinéticas: se mide A1 a 30 s y A2 a 90 s y se usa la diferencia.'), opt('Creatinina a 500 nm y urea a 340 nm, a temperatura ambiente y leyendo a los 10 minutos', false, 'Se trabaja a 37 °C con lectura cinética (30 y 90 s), no a punto final.')] } },
    calc('crea', 'a15', 'Creatinina en suero', 'Calcula la creatinina del suero con el método de Jaffé compensado.', '[(A2−A1) muestra / (A2−A1) patrón] × 2 − 0,37.', 'Creatinina (mg/dL)', 'p. ej. 0,9',
      (ctx, g) => `<div class="orden"><div>(A2−A1) patrón (2 mg/dL): <b>${f3(ctx.caso.dPatC)}</b><br>(A2−A1) suero: <b>${f3(ctx.caso.dSerC)}</b>${g ? '<br><small>× 2 − 0,37 (Jaffé compensado)</small>' : ''}</div></div>`,
      ctx => creaSuero(ctx.caso), ctx => `${f3(ctx.caso.dSerC)} / ${f3(ctx.caso.dPatC)} × 2 − 0,37 = ${fx(creaSuero(ctx.caso), 2)} mg/dL.`, 0.03),
    calc('urea', 'a15', 'Urea en suero', 'Calcula la urea del suero. Recuerda que el NADH se consume.', '[(A1−A2) muestra / (A1−A2) patrón] × 50.', 'Urea (mg/dL)', 'p. ej. 30',
      (ctx, g) => `<div class="orden"><div>(A1−A2) patrón (50 mg/dL): <b>${f3(ctx.caso.dPatU)}</b><br>(A1−A2) suero: <b>${f3(ctx.caso.dSerU)}</b>${g ? '<br><small>× 50 mg/dL de urea</small>' : ''}</div></div>`,
      ctx => ureaSuero(ctx.caso), ctx => `${f3(ctx.caso.dSerU)} / ${f3(ctx.caso.dPatU)} × 50 = ${fx(ureaSuero(ctx.caso), 1)} mg/dL.`, 0.4),
    calc('bun', 'a15', 'BUN', 'Expresa la urea como nitrógeno ureico (BUN).', 'BUN = urea × 23,3 / 50.', 'BUN (mg/dL)', 'p. ej. 14',
      (ctx, g) => `<div class="orden"><div>Urea: <b>${fx(ureaSuero(ctx.caso), 1)} mg/dL</b>${g ? '<br><small>El patrón de 50 mg/dL de urea equivale a 23,3 mg/dL de BUN</small>' : ''}</div></div>`,
      ctx => bun(ctx.caso), ctx => `${fx(ureaSuero(ctx.caso), 1)} × 23,3 / 50 = ${fx(bun(ctx.caso), 1)} mg/dL.`, 0.2),
    calc('uri', 'a15', 'Creatinina en orina', 'Calcula la creatinina de la orina (ya diluida 1/50).', '(A2−A1) orina / (A2−A1) patrón × 100.', 'Creatinina urinaria (mg/dL)', 'p. ej. 90',
      (ctx, g) => `<div class="orden"><div>(A2−A1) patrón: <b>${f3(ctx.caso.dPatC)}</b><br>(A2−A1) orina diluida 1/50: <b>${f3(ctx.caso.dUriC)}</b>${g ? '<br><small>× 100 (incluye la dilución 1/50)</small>' : ''}</div></div>`,
      ctx => creaOrina(ctx.caso), ctx => `${f3(ctx.caso.dUriC)} / ${f3(ctx.caso.dPatC)} × 100 = ${fx(creaOrina(ctx.caso), 1)} mg/dL.`, 0.5),
    calc('sc', 'informe', 'Superficie corporal', 'Calcula la superficie corporal para normalizar el clearance (ampliación con fuente externa: DuBois y DuBois, 1916).', 'SC = 0,007184 × peso^0,425 × talla^0,725 (kg y cm).', 'Superficie corporal (m²)', 'p. ej. 1,75',
      (ctx, g) => `<div class="orden"><div>Peso: <b>${ctx.caso.peso} kg</b> · talla: <b>${ctx.caso.talla} cm</b>${g ? '<br><small>DuBois y DuBois: SC = 0,007184 × P^0,425 × T^0,725</small>' : ''}</div></div>`,
      ctx => 0.007184 * Math.pow(ctx.caso.peso, 0.425) * Math.pow(ctx.caso.talla, 0.725), ctx => `0,007184 × ${ctx.caso.peso}^0,425 × ${ctx.caso.talla}^0,725 = ${fx(0.007184 * Math.pow(ctx.caso.peso, 0.425) * Math.pow(ctx.caso.talla, 0.725), 2)} m².`, 0.02),
    calc('cl', 'informe', 'Clearance de creatinina normalizado', 'Calcula el clearance con los datos de la recolección de 24 h.', 'C = U × V / (P × 1.440) × 1,73 / SC.', 'Clearance (mL/min/1,73 m²)', 'p. ej. 100',
      (ctx, g) => `<div class="orden"><div>U: <b>${fx(creaOrina(ctx.caso), 1)} mg/dL</b> · V: <b>${ctx.caso.V} mL/24 h</b><br>P: <b>${fx(creaSuero(ctx.caso), 2)} mg/dL</b><br>Peso ${ctx.caso.peso} kg · talla ${ctx.caso.talla} cm · SC <b>${fx(ctx.caso.SC, 2)} m²</b>${g ? '<br><small>C = U×V/(P×1.440) × 1,73/SC</small>' : ''}</div></div>`,
      ctx => clearance(ctx.caso), ctx => `${fx(creaOrina(ctx.caso), 1)} × ${ctx.caso.V} / (${fx(creaSuero(ctx.caso), 2)} × 1.440) × 1,73 / ${fx(ctx.caso.SC, 2)} = ${fx(clearance(ctx.caso), 0)} mL/min/1,73 m².`, 1),
    { id: 'interpreta', obj: 'informe', titulo: 'Interpretar con las referencias', instruccion: 'Compara con los intervalos de referencia según el sexo.', pista: 'Creatinina (compensado) H 0,7–1,2, M 0,5–0,9; urea 15–39; clearance M 88–125, H 90–135.',
      widget: { type: 'quiz', preguntas: [
        ctx => { const c = ctx.caso, v = Math.round(creaSuero(c) * 100) / 100, k = cls(v, REF_CREA[c.sexo]), m = `Con ${fx(v, 2)} mg/dL y una referencia de ${REF_CREA[c.sexo].join('–')} mg/dL (Jaffé compensado), la creatinina está ${k === 'bajo' ? 'disminuida' : k === 'alto' ? 'aumentada' : 'normal'}.`;
          return { intro: `<p>${c.sexo === 'M' ? 'Hombre' : 'Mujer'}, ${c.edad} años. Creatinina: <b>${fx(v, 2)} mg/dL</b>.</p>`, pregunta: '¿Cómo está la creatinina sérica?', options: [opt('Disminuida', k === 'bajo', m), opt('Dentro del intervalo', k === 'normal', m), opt('Aumentada', k === 'alto', m)] }; },
        ctx => { const c = ctx.caso, v = Math.round(ureaSuero(c)), k = cls(v, REF_UREA), m = `Con ${v} mg/dL y una referencia de 15–39 mg/dL de urea, está ${k === 'bajo' ? 'disminuida' : k === 'alto' ? 'aumentada' : 'normal'}.`;
          return { intro: `<p>Urea: <b>${v} mg/dL</b> (BUN ${fx(bun(c), 1)}).</p>`, pregunta: '¿Cómo está la urea?', options: [opt('Disminuida', k === 'bajo', m), opt('Dentro del intervalo', k === 'normal', m), opt('Aumentada', k === 'alto', m)] }; },
        ctx => { const c = ctx.caso, v = Math.round(clearance(c)), k = cls(v, REF_CL[c.sexo]), m = `Con ${v} mL/min y una referencia de ${REF_CL[c.sexo].join('–')} mL/min (${c.sexo === 'M' ? 'hombre' : 'mujer'}), el clearance está ${k === 'bajo' ? 'disminuido' : k === 'alto' ? 'aumentado' : 'normal'}.`;
          return { intro: `<p>Clearance normalizado: <b>${v} mL/min/1,73 m²</b>.</p>`, pregunta: '¿Cómo está la tasa de filtración (clearance)?', options: [opt('Disminuido', k === 'bajo', m), opt('Dentro del intervalo', k === 'normal', m), opt('Aumentado', k === 'alto', m)] }; },
      ] } },
    { id: 'desecho', obj: 'desecho', titulo: 'Eliminar el material', instruccion: 'Descarta lo usado.', pista: 'Los reactivos de urea liberan gases tóxicos en contacto con ácidos.', skippable: true,
      omit: { sev: 'critico', msg: 'Dejaste reactivos y muestras sin eliminar.' },
      widget: { type: 'choice', options: [{ label: 'Muestras a residuos biológicos; reactivos a residuos químicos, sin mezclar con ácidos', ok: true }, opt('Verter los reactivos al desagüe junto con el desinfectante ácido', false, 'Los reactivos de urea liberan gases tóxicos en contacto con ácidos (EUH031) y llevan azida: se eliminan como residuo químico según las normas locales.', 'critico'), opt('Basurero común', false, 'Son residuos biológicos y químicos: no van a la basura común.', 'critico')] } },
  ],
};
