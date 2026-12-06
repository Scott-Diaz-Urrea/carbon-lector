/* Práctica: Gases arteriales y equilibrio ácido-base. Química Diagnóstica.

   Fuentes (aula, Química Diagnóstica 2026-1): clase "Gases sanguíneos y equilibrio ácido-base" y "Preguntas de apoyo: gases y ácido-base":
   - Muestra: la arterial es la de elección para oxigenación y equilibrio ácido-base; la venosa sirve para ácido-base pero no para oxigenación;
     la capilar cuando la punción arterial es difícil o está contraindicada. Anticoagulante: heparina liofilizada balanceada (calcio, zinc o litio);
     no heparina sódica; no oxalatos, citratos ni EDTA. Eliminar las burbujas de inmediato y antes de mezclar con la heparina (alteran la pO2).
     Homogeneizar: invertir al menos 5 veces y rodar entre las palmas al menos 10 s. Transporte inmediato, en jeringa plástica con tapón y a
     temperatura ambiente, y analizar dentro de 30 min (el metabolismo celular continúa). Conservar en agua/hielo altera la pO2.
   - Control de calidad: al menos un control cada 8 h y tres niveles (bajo, normal, alto) cada día; revisarlos antes de informar pacientes.
   - Intervalos: pH 7,35-7,45; pCO2 35-45 mmHg; HCO3 22-26 mEq/L (la diapositiva del caso clínico usa 21-28: por eso los casos de la app evitan
     valores de borde); pO2 80-100 mmHg; SO2 95-99 %; lactato 0,5-2,2 mmol/L; anión gap 12 ± 4 mEq/L = Na − (Cl + HCO3).
   - Lógica: el CO2 es ácido y lo regula el pulmón; el HCO3 es alcalino y lo regula el riñón; la compensación respiratoria es rápida y la renal tardía.
     Causas de acidosis metabólica con anión gap aumentado: cetoacidosis, acidosis láctica, insuficiencia renal, rabdomiólisis.
   Los valores los genera la app a partir de la ecuación de Henderson-Hasselbalch (pH = 6,1 + log(HCO3 / (0,03 × pCO2))) para que cada caso sea
   coherente; esa ecuación no está en las diapositivas (conocimiento estándar). Caso base: el paciente con EPOC de la clase (pH 7,32, pCO2 63, HCO3 31). */

const r = (a, b) => a + Math.random() * (b - a);
const ri = (a, b) => Math.floor(r(a, b + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const fx = (v, d = 1) => (Math.round(v * 10 ** d) / 10 ** d).toString().replace('.', ',');
const opt = (label, ok, msg, sev = 'mayor') => ok ? { label, ok: true } : { label, ok: false, sev, msg };
const NOMBRES = ['Camila Rojas', 'Javiera Muñoz', 'Valentina Soto', 'Fernanda Díaz', 'Catalina Pérez', 'Matías González', 'Benjamín Silva', 'Joaquín Contreras', 'Tomás Morales', 'Diego Araya', 'Rosa Fuentes', 'Pedro Vargas', 'Elena Castro', 'Luis Reyes', 'Ana Espinoza', 'Jorge Tapia'];

const TRASTORNO = {
  normal: 'Equilibrio ácido-base normal',
  acResp: 'Acidosis respiratoria',
  alResp: 'Alcalosis respiratoria',
  acMet: 'Acidosis metabólica',
  alMet: 'Alcalosis metabólica',
};
const CAUSA = {
  acResp: 'Hipoventilación (p. ej. EPOC): el CO2 se acumula',
  alResp: 'Hiperventilación: se elimina demasiado CO2',
  acMetAlto: 'Acidosis láctica por hipoxia tisular (anión gap aumentado)',
  acMetNormal: 'Pérdida de bicarbonato (anión gap normal)',
  alMet: 'Pérdida de ácido o retención excesiva de bicarbonato',
  normal: 'Sin trastorno',
};

function nuevoCaso(modo) {
  const sexo = Math.random() < 0.5 ? 'M' : 'F';
  const nombre = pick(NOMBRES.filter(n => (sexo === 'M') === /^(Matías|Benjamín|Joaquín|Tomás|Diego|Pedro|Luis|Jorge)/.test(n)));
  const tipo = pick(['normal', 'acResp', 'alResp', 'acMet', 'acMet', 'alMet']);
  let hco3, pco2, po2 = ri(85, 98), lact = fx(r(0.7, 1.9), 1), agAlto = false;
  if (tipo === 'normal') { hco3 = ri(23, 25); pco2 = ri(38, 42); }
  if (tipo === 'acResp') { hco3 = ri(28, 31); pco2 = ri(62, 70); po2 = ri(50, 65); }
  if (tipo === 'alResp') { hco3 = ri(22, 23); pco2 = ri(24, 30); }
  if (tipo === 'alMet') { hco3 = ri(36, 40); pco2 = ri(46, 48); }
  if (tipo === 'acMet') { agAlto = Math.random() < 0.55; hco3 = ri(10, 15); pco2 = Math.round(1.5 * hco3 + 8 + r(-1, 1)); if (agAlto) lact = fx(r(5, 9), 1); }
  const pH = Math.round((6.1 + Math.log10(hco3 / (0.03 * pco2))) * 100) / 100;
  const na = ri(137, 143);
  const ag = tipo === 'acMet' && agAlto ? ri(22, 30) : ri(8, 14);
  const cl = na - hco3 - ag;
  const so2 = po2 < 80 ? ri(84, 90) : ri(96, 99);
  const id = 'G-' + ri(10000, 99999), mismatch = modo !== 'guiado' && Math.random() < 0.08;
  const nog = modo !== 'guiado';
  const anticoag = nog && Math.random() < 0.2 ? pick(['edta', 'sodica']) : 'litio';
  const burbuja = nog && Math.random() < 0.25;
  const demora = nog && Math.random() < 0.2 ? ri(45, 90) : ri(5, 20);
  const qc = nog && Math.random() < 0.2 ? 'incompleto' : 'ok';
  return { sexo, nombre, tipo, agAlto, hco3, pco2, pH, po2, so2, lact, na, cl, ag, id, idTubo: mismatch ? 'G-' + ri(10000, 99999) : id, mismatch, anticoag, burbuja, demora, qc, edad: ri(25, 78) };
}
const k = (v, [a, b]) => v < a ? 'bajo' : v > b ? 'alto' : 'normal';
const compensa = c => c.tipo === 'acResp' || c.tipo === 'acMet' || c.tipo === 'alMet';
const orden = ctx => `<div class="orden"><div><b>Orden médica</b><br>${ctx.caso.nombre} · ${ctx.caso.edad} años<br>Código: <b>${ctx.caso.id}</b><br>Gases arteriales y equilibrio ácido-base</div>
  <div><b>Etiqueta de la jeringa</b><br>${ctx.caso.nombre}<br>Código: <b>${ctx.caso.idTubo}</b><br>Sangre arterial</div></div>`;
const tabla = c => `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Parámetro</th><th>Resultado</th><th>Intervalo</th></tr></thead><tbody>
  <tr><td>pH</td><td><b>${fx(c.pH, 2)}</b></td><td>7,35–7,45</td></tr><tr><td>pCO2</td><td><b>${c.pco2} mmHg</b></td><td>35–45</td></tr>
  <tr><td>HCO3</td><td><b>${c.hco3} mEq/L</b></td><td>22–26</td></tr><tr><td>pO2</td><td><b>${c.po2} mmHg</b></td><td>80–100</td></tr>
  <tr><td>SO2</td><td><b>${c.so2} %</b></td><td>95–99</td></tr><tr><td>Lactato</td><td><b>${c.lact} mmol/L</b></td><td>0,5–2,2</td></tr></tbody></table></div>`;

export default {
  id: 'gases', titulo: 'Gases arteriales y equilibrio ácido-base', area: 'Química Diagnóstica', minutos: '12–16 min', color: '#2E86C1',
  resumen: 'Toma y manejo de la muestra arterial (anticoagulante, burbujas, tiempo), control de calidad, lectura de pH, pCO2 y HCO3, compensación, anión gap y oxigenación.',
  fuente: 'Clase de gases sanguíneos y equilibrio ácido-base y preguntas de apoyo (Química Diagnóstica 2026).',
  ordenTxt: 'orden de gases arteriales', pasoResultado: 'trastorno',
  TRASTORNO, CAUSA,

  resultadoHTML(ctx) {
    const c = ctx.caso;
    return tabla(c) + `<div class="tbl-wrap"><table class="tbl"><tbody><tr><td>Anión gap</td><td>${c.na} − (${c.cl} + ${c.hco3}) = ${c.ag} mEq/L</td></tr>
      <tr><td>Interpretación</td><td>${TRASTORNO[c.tipo]}${compensa(c) ? ' con compensación' : ''}</td></tr></tbody></table></div>`;
  },

  teoria: [
    ['Muestra', '<b>Sangre arterial</b>: elección para oxigenación y equilibrio ácido-base. La venosa sirve para ácido-base (no para oxigenación) y la capilar si la punción arterial es difícil. Anticoagulante: <b>heparina balanceada</b> (litio, calcio o zinc); no heparina sódica ni EDTA, citrato u oxalato.'],
    ['Manejo preanalítico', 'Expulsar las <b>burbujas</b> de inmediato y antes de mezclar (suben la pO2). Mezclar: invertir ≥ 5 veces y rodar ≥ 10 s entre las palmas. Transporte inmediato en jeringa plástica tapada y a temperatura ambiente; analizar en <b>30 min</b> (el metabolismo celular sigue: baja pH y pO2, sube pCO2).'],
    ['Control de calidad', 'Al menos un control cada <b>8 h</b> y <b>3 niveles</b> (bajo, normal, alto) al día. Se revisan antes de informar pacientes.'],
    ['Interpretación', 'pH 7,35–7,45; pCO2 35–45; HCO3 22–26. El <b>CO2 es ácido</b> (pulmón); el <b>HCO3 es alcalino</b> (riñón). Cambio de pCO2 = trastorno respiratorio; cambio de HCO3 = metabólico. La compensación respiratoria es rápida y la renal, tardía.'],
    ['Anión gap', 'AG = Na − (Cl + HCO3); normal 12 ± 4 mEq/L. Aumentado en cetoacidosis, acidosis láctica, insuficiencia renal y rabdomiólisis; normal si la acidosis es por pérdida de bicarbonato.'],
  ],

  objetos: [
    { id: 'guantes', label: 'Guantes y bata', art: 'guantes' },
    { id: 'jeringa', label: 'Jeringa de gases', art: 'tubo' },
    { id: 'equipo', label: 'Analizador de gases', art: 'calculadora' },
    { id: 'informe', label: 'Informe', art: 'informe' },
    { id: 'desecho', label: 'Desechos', art: 'desecho' },
  ],

  nuevoCaso,

  pasos: [
    { id: 'epp', obj: 'guantes', titulo: 'Ponerse guantes y bata', instruccion: 'La sangre es potencialmente infecciosa.', pista: 'Protección personal antes de manipular la muestra.', skippable: true,
      omit: { sev: 'critico', msg: 'Trabajaste sin protección: la sangre arterial es potencialmente infecciosa.' },
      widget: { type: 'tap', texto: 'Te pones bata y guantes.', boton: 'Ponerme la protección' } },
    { id: 'id', obj: 'jeringa', titulo: 'Verificar identificación', instruccion: 'Compara la etiqueta con la orden.', pista: 'La muestra se etiqueta al tomarla; el código debe coincidir.', skippable: true,
      omit: { sev: 'critico', msg: 'No verificaste la identificación de la muestra.' },
      widget: { type: 'choice', intro: ctx => orden(ctx), options: ctx => ctx.caso.mismatch ? [{ label: 'Los códigos no coinciden: no procesar y avisar para una nueva muestra', ok: true, end: 'Rechazaste correctamente una muestra mal identificada.' }, opt('Coincide el nombre: seguir', false, 'El código de la jeringa no coincide con el de la orden.', 'critico')] : [{ label: 'Coinciden: continuar', ok: true }, opt('No hace falta revisar', false, 'La identificación siempre se verifica.', 'critico')] } },
    { id: 'muestra', obj: 'jeringa', titulo: 'Tipo de muestra', instruccion: 'Se pide evaluar la oxigenación y el equilibrio ácido-base.', pista: 'La arterial sirve para ambas cosas.',
      widget: { type: 'choice', intro: () => '<p>Se pidió estudiar <b>oxigenación</b> y <b>equilibrio ácido-base</b>.</p>',
        options: () => [{ label: 'Sangre arterial: sirve para oxigenación y ácido-base', ok: true },
          opt('Sangre venosa: sirve para ambas', false, 'La venosa es apta para ácido-base pero no para estudiar la oxigenación.'),
          opt('Capilar siempre, por ser menos invasiva', false, 'La capilar se usa cuando la punción arterial es difícil o está contraindicada (obesos, quemados, recién nacidos).', 'menor')] } },
    { id: 'anticoag', obj: 'jeringa', titulo: 'Anticoagulante', instruccion: 'Revisa con qué anticoagulante viene la jeringa.', pista: 'Heparina balanceada (litio, calcio o zinc).',
      widget: { type: 'choice', intro: ctx => `<p>La jeringa contiene <b>${{ litio: 'heparina de litio balanceada con calcio', edta: 'EDTA', sodica: 'heparina sódica' }[ctx.caso.anticoag]}</b>.</p>`,
        options: ctx => ctx.caso.anticoag === 'litio' ? [{ label: 'Es la adecuada: continuar', ok: true }, opt('Cambiar la muestra por otro anticoagulante', false, 'La heparina balanceada es el anticoagulante de elección.', 'menor')]
          : [{ label: 'No es adecuado: rechazar la muestra y pedir una con heparina balanceada', ok: true, end: 'Rechazaste correctamente una muestra con anticoagulante inadecuado.' }, opt('Procesarla igual', false, ctx.caso.anticoag === 'edta' ? 'Los quelantes (EDTA, citrato, oxalato) no se usan en gasometría.' : 'No se recomienda la heparina sódica en gasometría; se usa heparina balanceada.', 'critico')] } },
    { id: 'burbujas', obj: 'jeringa', titulo: 'Burbujas de aire', instruccion: 'Revisa si hay aire dentro de la jeringa.', pista: 'Incluso una burbuja pequeña sube la pO2.',
      widget: { type: 'choice', intro: ctx => `<p>${ctx.caso.burbuja ? 'Se ven <b>burbujas de aire</b> en la jeringa.' : 'No se ven burbujas de aire.'}</p>`,
        options: ctx => ctx.caso.burbuja ? [{ label: 'Expulsar el aire de inmediato, antes de mezclar con la heparina', ok: true }, opt('Mezclar primero y sacar el aire después', false, 'El aire se expulsa lo antes posible y antes de mezclar con la heparina.'), opt('Dejarlas: son muy pequeñas', false, 'Incluso burbujas pequeñas (0,5–1 % del volumen) alteran la pO2, normalmente aumentándola.', 'critico')]
          : [{ label: 'Sin burbujas: continuar', ok: true }, opt('Vaciar parte de la sangre por precaución', false, 'Sin burbujas no hay nada que expulsar.', 'menor')] } },
    { id: 'homog', obj: 'jeringa', titulo: 'Homogeneizar', instruccion: 'Mezcla la muestra antes de procesarla.', pista: '≥ 5 inversiones y ≥ 10 s rodando entre las palmas.', skippable: true,
      omit: { sev: 'mayor', msg: 'No homogeneizaste: la sangre sedimentada o con coágulos da resultados erróneos.' },
      widget: { type: 'choice', intro: () => '<p>Cómo mezclas la jeringa antes de ponerla en el equipo.</p>',
        options: () => [{ label: 'Invertir al menos 5 veces y rodar entre las palmas al menos 10 segundos', ok: true }, opt('Agitar con fuerza en vórtex', false, 'El procedimiento es invertir ≥ 5 veces y rodar ≥ 10 s entre las palmas.', 'menor'), opt('No mezclar si se tomó hace poco', false, 'Siempre se homogeneiza para distribuir la heparina y las células.')] } },
    { id: 'transp', obj: 'jeringa', titulo: 'Transporte y tiempo', instruccion: 'Decide si la muestra está en condiciones de analizarse.', pista: 'Analizar dentro de 30 min, a temperatura ambiente.',
      widget: { type: 'choice', intro: ctx => `<p>Han pasado <b>${ctx.caso.demora} minutos</b> desde la punción. Viajó a temperatura ambiente, en jeringa plástica tapada.</p>`,
        options: ctx => ctx.caso.demora <= 30 ? [{ label: 'Dentro de 30 min: analizar de inmediato', ok: true }, opt('Ponerla en hielo antes de analizar', false, 'El hielo altera la pO2; el transporte es a temperatura ambiente y se analiza de inmediato.', 'menor')]
          : [{ label: 'Pasó el tiempo: el metabolismo celular alteró pH, pO2 y pCO2; pedir una nueva muestra', ok: true, end: 'Rechazaste correctamente una muestra con demora excesiva.' }, opt('Analizarla igual', false, 'Pasados 30 min la glicólisis y el consumo de O2 cambian pH, pO2 y pCO2.', 'critico'), opt('Ponerla en hielo y analizar después', false, 'El hielo altera la pO2; hay que pedir una nueva muestra.', 'mayor')] } },
    { id: 'qc', obj: 'equipo', titulo: 'Control de calidad del equipo', instruccion: 'Revisa los controles antes de informar.', pista: '3 niveles al día y al menos un control cada 8 h.',
      widget: { type: 'choice', intro: ctx => `<p>Controles de hoy: ${ctx.caso.qc === 'ok' ? '<b>tres niveles (bajo, normal y alto)</b> aceptables, último control hace 5 h.' : 'solo se corrió el nivel <b>normal</b> y el último control fue hace 11 h.'}</p>`,
        options: ctx => ctx.caso.qc === 'ok' ? [{ label: 'Cumple: continuar con el paciente', ok: true }, opt('Repetir los controles de todos modos', false, 'Se exige al menos un control cada 8 h y tres niveles al día: ya se cumple.', 'menor')]
          : [{ label: 'No informar: completar los controles (3 niveles y uno cada 8 h) y revisarlos antes de validar', ok: true }, opt('Informar el paciente y correr los controles después', false, 'Los resultados del control se revisan antes de informar al paciente.', 'critico')] } },
    { id: 'lectura', obj: 'equipo', titulo: 'Leer pH, pCO2 y HCO3', instruccion: 'Clasifica cada parámetro frente a su intervalo.', pista: 'pH 7,35–7,45; pCO2 35–45; HCO3 22–26.',
      widget: { type: 'quiz', preguntas: [
        ctx => { const c = ctx.caso, v = k(c.pH, [7.35, 7.45]), m = `pH ${fx(c.pH, 2)} frente a 7,35–7,45: ${v === 'bajo' ? 'acidemia' : v === 'alto' ? 'alcalemia' : 'normal'}.`;
          return { intro: tabla(c), pregunta: '¿Cómo está el pH?', options: [opt('Ácido (bajo)', v === 'bajo', m), opt('Normal', v === 'normal', m), opt('Alcalino (alto)', v === 'alto', m)] }; },
        ctx => { const c = ctx.caso, v = k(c.pco2, [35, 45]), m = `pCO2 ${c.pco2} frente a 35–45 mmHg: ${v}.`;
          return { intro: `<p>pCO2: <b>${c.pco2} mmHg</b>.</p>`, pregunta: '¿Cómo está la pCO2?', options: [opt('Baja', v === 'bajo', m), opt('Normal', v === 'normal', m), opt('Alta', v === 'alto', m)] }; },
        ctx => { const c = ctx.caso, v = k(c.hco3, [22, 26]), m = `HCO3 ${c.hco3} frente a 22–26 mEq/L: ${v}.`;
          return { intro: `<p>HCO3: <b>${c.hco3} mEq/L</b>.</p>`, pregunta: '¿Cómo está el bicarbonato?', options: [opt('Bajo', v === 'bajo', m), opt('Normal', v === 'normal', m), opt('Alto', v === 'alto', m)] }; },
      ] } },
    { id: 'trastorno', obj: 'informe', titulo: 'Trastorno ácido-base', instruccion: 'Identifica el trastorno primario.', pista: 'El CO2 es ácido (pulmón); el HCO3 es alcalino (riñón).',
      widget: { type: 'choice', intro: ctx => tabla(ctx.caso),
        options: ctx => Object.entries(TRASTORNO).map(([key, label]) => key === ctx.caso.tipo ? { label, ok: true } : opt(label, false, `Con pH ${fx(ctx.caso.pH, 2)}, pCO2 ${ctx.caso.pco2} y HCO3 ${ctx.caso.hco3} el trastorno es: ${TRASTORNO[ctx.caso.tipo].toLowerCase()}. (Un cambio del CO2 es respiratorio; un cambio del HCO3, metabólico; si el pH baja es acidosis.)`)) } },
    { id: 'comp', obj: 'informe', titulo: 'Compensación', instruccion: '¿El otro sistema está compensando?', pista: 'Mira si el otro parámetro se movió en sentido contrario para llevar el pH hacia lo normal.',
      widget: { type: 'choice', intro: ctx => tabla(ctx.caso),
        options: ctx => { const c = ctx.caso; if (c.tipo === 'normal') return [{ label: 'No hay trastorno que compensar', ok: true }, opt('Hay compensación metabólica', false, 'Los valores son normales: no hay nada que compensar.', 'menor')];
          const msg = c.tipo === 'alResp' ? 'El bicarbonato está normal: la compensación renal es tardía y aún no se instala.' : c.tipo === 'acResp' ? 'El HCO3 elevado indica compensación metabólica (retención renal de bicarbonato), aunque el pH sigue bajo.' : c.tipo === 'acMet' ? 'La pCO2 baja indica compensación respiratoria (hiperventilación).' : 'La pCO2 elevada indica compensación respiratoria (hipoventilación).';
          return compensa(c) ? [{ label: 'Sí, hay compensación del otro sistema', ok: true }, opt('No hay compensación', false, msg)] : [{ label: 'No: el otro parámetro sigue normal (la compensación renal es tardía)', ok: true }, opt('Sí, hay compensación', false, msg)]; } } },
    { id: 'ag', obj: 'equipo', titulo: 'Anión gap', instruccion: 'Calcula el anión gap con los electrolitos.', pista: 'AG = Na − (Cl + HCO3).',
      widget: { type: 'calc', guardar: 'rAg', etiqueta: 'Anión gap (mEq/L)', ejemplo: 'p. ej. 12', tol: 0, tolAbs: 0.5,
        info: (ctx, g) => `<div class="orden"><div>Na: <b>${ctx.caso.na}</b> · Cl: <b>${ctx.caso.cl}</b> · HCO3: <b>${ctx.caso.hco3}</b> mEq/L${g ? '<br><small>AG = Na − (Cl + HCO3); normal 12 ± 4</small>' : ''}</div></div>`,
        esperado: ctx => ctx.caso.ag, explica: ctx => `${ctx.caso.na} − (${ctx.caso.cl} + ${ctx.caso.hco3}) = ${ctx.caso.ag} mEq/L.` } },
    { id: 'causa', obj: 'informe', titulo: 'Causa probable', instruccion: 'Elige la explicación que mejor calza con los datos.', pista: 'Anión gap, lactato y pO2 orientan la causa.',
      widget: { type: 'choice', intro: ctx => `${tabla(ctx.caso)}<p class="small">Anión gap ${ctx.caso.ag} mEq/L.</p>`,
        options: ctx => { const c = ctx.caso, key = c.tipo === 'acMet' ? (c.agAlto ? 'acMetAlto' : 'acMetNormal') : c.tipo;
          const L = [CAUSA.normal, CAUSA.acResp, CAUSA.alResp, CAUSA.acMetAlto, CAUSA.acMetNormal, CAUSA.alMet];
          return L.map(l => l === CAUSA[key] ? { label: l, ok: true } : opt(l, false, `Con estos datos la explicación es: ${CAUSA[key].toLowerCase()}. (Anión gap aumentado: cetoacidosis, acidosis láctica, insuficiencia renal, rabdomiólisis; normal: pérdida de bicarbonato.)`)); } } },
    { id: 'oxi', obj: 'informe', titulo: 'Oxigenación', instruccion: 'Evalúa pO2 y saturación.', pista: 'pO2 80–100 mmHg; SO2 95–99 %.',
      widget: { type: 'choice', intro: ctx => `<p>pO2 <b>${ctx.caso.po2} mmHg</b> · SO2 <b>${ctx.caso.so2} %</b></p>`,
        options: ctx => ctx.caso.po2 < 80 ? [{ label: 'Hipoxemia: pO2 y saturación bajas', ok: true }, opt('Oxigenación normal', false, 'pO2 bajo 80 mmHg y SO2 bajo 95 % indican hipoxemia.')] : [{ label: 'Oxigenación normal', ok: true }, opt('Hipoxemia', false, 'pO2 y SO2 están dentro de los intervalos.', 'menor')] } },
    { id: 'desecho', obj: 'desecho', titulo: 'Eliminar el material', instruccion: 'Descarta la jeringa y el material.', pista: 'La jeringa usada es cortopunzante.', skippable: true,
      omit: { sev: 'critico', msg: 'Dejaste material con sangre sin eliminar.' },
      widget: { type: 'choice', options: [{ label: 'Jeringa y aguja al contenedor cortopunzante; el resto a residuos biológicos', ok: true }, opt('Jeringa a la basura común', false, 'Es un residuo cortopunzante con sangre.', 'critico'), opt('Reencapuchar la aguja y dejarla en el mesón', false, 'No se reencapucha y no se deja material cortopunzante en el mesón.', 'critico')] } },
  ],
};
