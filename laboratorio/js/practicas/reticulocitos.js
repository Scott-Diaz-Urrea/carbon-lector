/* Práctica: Recuento de reticulocitos (tinción vital) e índices IRC / IPR.

   Fuente: Manual de Hematología Clínica 1ª parte (UCEN, ver. 10, enero 2026), "Recuento de reticulocitos":
   reticulocitos = eritrocitos inmaduros con ARN que forma un retículo granulofilamentoso visible con colorantes
   vitales; sangre venosa con EDTA-K2 procesada antes de 2 horas; método azul de cresil brillante en solución
   fisiológica (iguales proporciones de colorante y sangre, 37 °C por 20 min, homogeneizar, frotis, secar rápido
   para evitar crenación, inmersión 100x, contar al menos 2.000 eritrocitos, 100-125 por campo como óptimo,
   porcentaje); intervalo de referencia adultos 0,5-1,5 %; causas de error (relación sangre/colorante
   insuficiente, menos de 2.000 eritrocitos, áreas mal distribuidas, confundir precipitados de ARN con cuerpos de
   Heinz, Howell-Jolly, Pappenheimer o precipitado del colorante); IRC = % ret × Hto / 45 e IPR = IRC / tiempo
   de maduración (tabla por Hto); IPR ≥ 3 regenerativo, ≤ 2 hiporregenerativo, entre 2 y 3 reevaluar.
   El IRC/IPR también se practica en "Calculadoras"; aquí se parte de un recuento real por campos. */

const NOMBRES = ['Camila Rojas', 'Javiera Muñoz', 'Valentina Soto', 'Fernanda Díaz', 'Catalina Pérez',
  'Matías González', 'Benjamín Silva', 'Joaquín Contreras', 'Tomás Morales', 'Diego Araya',
  'Rosa Fuentes', 'Pedro Vargas', 'Elena Castro', 'Luis Reyes', 'Ana Espinoza', 'Jorge Tapia'];
const r = (a, b) => a + Math.random() * (b - a);
const ri = (a, b) => Math.floor(r(a, b + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const fx = (v, d = 1) => (Math.round(v * 10 ** d) / 10 ** d).toString().replace('.', ',');

export function maduracion(hto) { return hto >= 40 ? 1 : hto >= 30 ? 1.5 : hto >= 20 ? 2.5 : hto >= 10 ? 3 : 3.5; }
const clasif = ipr => ipr >= 3 ? 'regenerativa' : ipr <= 2 ? 'hipo' : 'reevaluar';

function nuevoCaso(modo) {
  const tipo = pick(['normal', 'regenerativa', 'regenerativa', 'hipo']);
  let hto, pct;
  if (tipo === 'normal') { hto = ri(40, 47); pct = r(0.6, 1.4); }
  if (tipo === 'regenerativa') { hto = ri(14, 32); pct = r(7, 22); }
  if (tipo === 'hipo') { hto = ri(18, 32); pct = r(0.3, 1.2); }
  const campos = [];
  const n = 20;
  for (let i = 0; i < n; i++) {
    const rbc = ri(100, 125);
    campos.push({ rbc, ret: Math.max(0, Math.round(rbc * pct / 100 + r(-1.2, 1.2) * Math.sqrt(Math.max(rbc * pct / 100, 0.3)))) });
  }
  const totalRbc = campos.reduce((a, c) => a + c.rbc, 0), totalRet = campos.reduce((a, c) => a + c.ret, 0);
  const id = 'R-' + ri(10000, 99999);
  const mismatch = modo !== 'guiado' && Math.random() < 0.1;
  const viejo = modo !== 'guiado' && !mismatch && Math.random() < 0.12;
  const sexo = Math.random() < 0.5 ? 'M' : 'F';
  const nombre = pick(NOMBRES.filter(x => (sexo === 'M') === /^(Matías|Benjamín|Joaquín|Tomás|Diego|Pedro|Luis|Jorge)/.test(x)));
  return { tipo, hto, campos, totalRbc, totalRet, pct: Math.round(totalRet / totalRbc * 1000) / 10, nombre, edad: ri(19, 78), id, idTubo: mismatch ? 'R-' + ri(10000, 99999) : id, mismatch, horas: viejo ? ri(4, 8) : r(0.3, 1.5) };
}
const irc = c => c.pct * c.hto / 45;
const ipr = c => irc(c) / maduracion(c.hto);

const orden = ctx => `<div class="orden"><div><b>Orden médica</b><br>${ctx.caso.nombre}<br>Código: <b>${ctx.caso.id}</b><br>Examen: Recuento de reticulocitos</div>
  <div><b>Etiqueta del tubo</b><br>${ctx.caso.nombre}<br>Código: <b>${ctx.caso.idTubo}</b><br>EDTA K2 · extraída hace <b>${fx(ctx.caso.horas)} h</b></div></div>`;

const tablaCampos = c => {
  const mitad = c.campos.length / 2;
  const fila = i => `<td>${i + 1}</td><td>${c.campos[i].rbc}</td><td>${c.campos[i].ret}</td>`;
  return `<div class="tbl-wrap"><table class="tbl cod"><thead><tr><th>Campo</th><th>GR</th><th>Ret</th><th>Campo</th><th>GR</th><th>Ret</th></tr></thead><tbody>${
    Array.from({ length: mitad }, (_, i) => `<tr>${fila(i)}${fila(i + mitad)}</tr>`).join('')}</tbody></table></div>`;
};

const opt = (label, ok, msg, sev = 'mayor') => ok ? { label, ok: true } : { label, ok: false, sev, msg };

export default {
  id: 'reticulocitos',
  titulo: 'Recuento de reticulocitos',
  area: 'Hematología',
  minutos: '10–14 min',
  color: '#2980B9',
  resumen: 'Tinción vital con azul de cresil brillante, recuento por campos (al menos 2.000 eritrocitos), porcentaje, IRC, IPR e interpretación de la respuesta medular.',
  fuente: 'Manual de Hematología Clínica (ver. 10, 2026), UCEN.',
  ordenTxt: 'orden de recuento de reticulocitos',
  pasoResultado: 'interpreta',
  maduracion,

  resultadoHTML(ctx) {
    const c = ctx.caso;
    return `<div class="tbl-wrap"><table class="tbl"><tbody>
      <tr><td>Eritrocitos contados</td><td>${c.totalRbc}</td></tr>
      <tr><td>Reticulocitos contados</td><td>${c.totalRet}</td></tr>
      <tr><td>Reticulocitos (%)</td><td>${fx(c.pct)} %</td></tr>
      <tr><td>IRC (Hto ${c.hto} %)</td><td>${fx(irc(c), 2)}</td></tr>
      <tr><td>IPR (maduración ${fx(maduracion(c.hto))} d)</td><td>${fx(ipr(c), 2)}</td></tr></tbody></table></div>`;
  },

  teoria: [
    ['Qué es un reticulocito', 'Un eritrocito inmaduro con ARN (ribosomas) que forma un <b>retículo granulofilamentoso</b>, visible solo con colorantes <b>vitales</b> (azul de cresil brillante, azul de metileno nuevo). Valora indirectamente la actividad de la médula. Referencia en adultos: <b>0,5–1,5 %</b>.'],
    ['Técnica', 'Sangre venosa con EDTA-K2, procesada antes de <b>2 horas</b>. Azul de cresil brillante en solución fisiológica y sangre en <b>iguales proporciones</b>, <b>37 °C por 20 min</b>, homogeneizar, hacer el frotis y <b>secar rápido</b> (evita crenación). Contar con inmersión (100×) en zonas de eritrocitos bien distribuidos, <b>al menos 2.000 eritrocitos</b> (100–125 por campo).'],
    ['Errores', 'Poca sangre respecto del colorante (anemias intensas), contar menos de 2.000 eritrocitos, contar en áreas mal distribuidas y <b>confundir</b> el retículo con cuerpos de Heinz, de Howell-Jolly, de Pappenheimer o con precipitado del colorante.'],
    ['IRC e IPR', '<b>IRC = % retic × Hto / 45</b>. <b>IPR = IRC / tiempo de maduración</b> (Hto ≥ 40: 1,0 día; 30–39,9: 1,5; 20–29,9: 2,5; 10–19,9: 3,0; &lt; 10: 3,5). <b>IPR ≥ 3</b> regenerativo; <b>≤ 2</b> hiporregenerativo; entre 2 y 3, reevaluar al paciente.'],
  ],

  objetos: [
    { id: 'guantes', label: 'Guantes y bata', art: 'guantes' },
    { id: 'tubo', label: 'Tubo con sangre', art: 'tubo' },
    { id: 'colorante', label: 'Azul de cresil brillante', art: 'colorante' },
    { id: 'incubadora', label: 'Baño a 37 °C', art: 'incubadora' },
    { id: 'microscopio', label: 'Microscopio', art: 'microscopio' },
    { id: 'informe', label: 'Informe', art: 'informe' },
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
      id: 'id', obj: 'tubo', titulo: 'Verificar identificación y edad de la muestra',
      instruccion: 'Compara la etiqueta con la orden y revisa hace cuánto se extrajo la sangre.', pista: 'El código debe coincidir; la muestra debe procesarse antes de 2 horas.',
      skippable: true,
      omit: { sev: 'critico', msg: 'No verificaste la identificación ni la antigüedad de la muestra: un resultado con la muestra equivocada o vencida no sirve.' },
      widget: {
        type: 'choice', intro: ctx => orden(ctx),
        options: ctx => ctx.caso.mismatch ? [
          { label: 'Los códigos no coinciden: no procesar y pedir una nueva muestra', ok: true, end: 'Rechazaste correctamente una muestra mal identificada.' },
          { label: 'Coincide el nombre: seguir', ok: false, sev: 'critico', msg: 'El código del tubo no coincide con el de la orden. No se procesa.' },
        ] : ctx.caso.horas > 2 ? [
          { label: `Pasaron ${fx(ctx.caso.horas)} horas (más de 2): solicitar una nueva muestra`, ok: true, end: 'Rechazaste correctamente una muestra de más de 2 horas: el manual indica procesarla antes de ese plazo.' },
          { label: 'Está bien identificada: procesar igual', ok: false, sev: 'mayor', msg: 'La muestra para reticulocitos debe procesarse antes de las 2 horas de extraída.' },
        ] : [
          { label: 'Coinciden y está dentro de las 2 horas: continuar', ok: true },
          { label: 'No hace falta revisar', ok: false, sev: 'critico', msg: 'La identificación y la antigüedad de la muestra siempre se verifican.' },
        ],
      },
    },
    {
      id: 'homog', obj: 'tubo', titulo: 'Homogeneizar la muestra',
      instruccion: 'Invierte el tubo suavemente entre 10 y 12 veces.', pista: 'La sangre sedimenta mientras espera.',
      skippable: true,
      omit: { sev: 'mayor', msg: 'No homogeneizaste el tubo: la sangre que se toma no representa a la muestra.' },
      widget: { type: 'count', objetivo: [10, 12] },
    },
    {
      id: 'mezcla', obj: 'colorante', titulo: 'Mezclar sangre y colorante',
      instruccion: 'Prepara la mezcla con azul de cresil brillante en solución fisiológica.', pista: 'Iguales proporciones.',
      widget: {
        type: 'choice', options: [
          opt('Iguales proporciones de colorante y de sangre, y mezclar', true),
          opt('Una gota de sangre en 5 mL de colorante', false, 'La relación debe ser de iguales proporciones: con poca sangre respecto del colorante (relación insuficiente) hay pocos eritrocitos por campo y el recuento no es confiable.'),
          opt('Usar un colorante común (Giemsa) en lugar de uno vital', false, 'Los reticulocitos solo se ven con colorantes vitales (azul de cresil brillante o azul de metileno nuevo): el Giemsa no tiñe el retículo.'),
        ],
      },
    },
    {
      id: 'incubar', obj: 'incubadora', titulo: 'Incubar',
      instruccion: 'Incuba la mezcla en baño termorregulado.', pista: '37 °C por un tiempo fijo.',
      widget: {
        type: 'choice', options: [
          opt('37 °C durante 20 minutos', true),
          opt('37 °C durante 2 minutos', false, 'El método de azul de cresil brillante en solución fisiológica se incuba 20 minutos a 37 °C: con menos tiempo el ARN no se tiñe bien.'),
          opt('4 °C durante 20 minutos', false, 'La incubación es a 37 °C (baño termorregulado).'),
        ],
      },
    },
    {
      id: 'frotis', obj: 'colorante', titulo: 'Hacer el frotis',
      instruccion: 'Homogeneiza la mezcla, extiéndela en un portaobjetos y sécala.', pista: 'Secar rápido evita deformar los glóbulos.',
      widget: {
        type: 'choice', options: [
          opt('Homogeneizar, extender y secar rápidamente', true),
          opt('Dejar secar lentamente a temperatura ambiente cubierto', false, 'El secado debe ser rápido para evitar la deformación o crenación de los glóbulos.', 'menor'),
        ],
      },
    },
    {
      id: 'objetivo', obj: 'microscopio', titulo: 'Elegir el objetivo y la zona',
      instruccion: 'Decide cómo vas a observar.', pista: 'Inmersión, en un lugar donde los eritrocitos estén bien distribuidos.',
      widget: {
        type: 'choice', options: [
          opt('Objetivo de inmersión (100×) en una zona de eritrocitos bien distribuidos e individualizados', true),
          opt('Objetivo 10× en la cabeza del frotis', false, 'Se cuenta con inmersión (100×) y en áreas donde los eritrocitos están bien distribuidos e individualizados: las áreas gruesas o mal distribuidas dan error.'),
        ],
      },
    },
    {
      id: 'minimo', obj: 'microscopio', titulo: '¿Cuántos eritrocitos contar?',
      instruccion: 'Decide cuántos eritrocitos contar para que el recuento sea confiable.', pista: 'El manual da un mínimo.',
      widget: {
        type: 'choice', options: [
          opt('Al menos 2.000 (unos 20 campos de 100–125)', true),
          opt('500 eritrocitos (5 campos)', false, 'El manual exige al menos 2.000 eritrocitos: con menos, el error estadístico por el tamaño de la muestra es grande.'),
          opt('Hasta encontrar 100 reticulocitos', false, 'El recuento se hace sobre el número de eritrocitos (mínimo 2.000), no hasta alcanzar un número de reticulocitos.'),
        ],
      },
    },
    {
      id: 'identificar', obj: 'microscopio', titulo: 'Reconocer un reticulocito',
      instruccion: 'En un campo hay estructuras que se parecen. Decide cuál cuentas como reticulocito.', pista: 'El retículo es de ARN.',
      widget: {
        type: 'choice', options: [
          opt('El eritrocito con retículo granulofilamentoso azul (ARN)', true),
          opt('Un eritrocito con un punto basófilo único y redondo (cuerpo de Howell-Jolly)', false, 'Los cuerpos de Howell-Jolly no son ARN: confundirlos es una causa de error del recuento.'),
          opt('Un eritrocito con inclusiones pegadas a la membrana (cuerpos de Heinz)', false, 'Los cuerpos de Heinz no son reticulocitos: confundir el retículo con ellos es una causa de error.'),
          opt('Un precipitado de colorante sobre el eritrocito', false, 'El precipitado del propio colorante no se cuenta: es otra causa de error.'),
        ],
      },
    },
    {
      id: 'pct', obj: 'microscopio', titulo: 'Calcular el porcentaje',
      instruccion: 'Suma los campos contados y calcula el porcentaje de reticulocitos.', pista: '% = reticulocitos × 100 / eritrocitos.',
      widget: {
        type: 'calc', guardar: 'rPct', etiqueta: 'Reticulocitos (%)', ejemplo: 'p. ej. 1,2', tol: 0.03, tolAbs: 0.05,
        info: (ctx, g) => `<p class="small">20 campos con inmersión (GR = eritrocitos, Ret = reticulocitos).</p>${tablaCampos(ctx.caso)}${g ? '<small>% = (Σ Ret × 100) / Σ GR</small>' : ''}`,
        esperado: ctx => ctx.caso.totalRet * 100 / ctx.caso.totalRbc,
        explica: ctx => `Σ GR = ${ctx.caso.totalRbc}; Σ Ret = ${ctx.caso.totalRet}; ${ctx.caso.totalRet} × 100 / ${ctx.caso.totalRbc} = ${fx(ctx.caso.totalRet * 100 / ctx.caso.totalRbc, 2)} %.`,
      },
    },
    {
      id: 'irc', obj: 'informe', titulo: 'Índice reticulocitario corregido',
      instruccion: 'Corrige el porcentaje según el hematocrito del paciente.', pista: 'IRC = % × Hto / 45.',
      widget: {
        type: 'calc', guardar: 'rIrc', etiqueta: 'IRC', ejemplo: 'p. ej. 2,4', tol: 0.03, tolAbs: 0.05,
        info: (ctx, g) => `<div class="orden"><div><b>Datos</b><br>Reticulocitos: <b>${fx(ctx.caso.pct)} %</b><br>Hematocrito del paciente: <b>${ctx.caso.hto} %</b>${g ? '<br><small>IRC = % × Hto / 45</small>' : ''}</div></div>`,
        esperado: ctx => irc(ctx.caso),
        explica: ctx => `${fx(ctx.caso.pct)} × ${ctx.caso.hto} / 45 = ${fx(irc(ctx.caso), 2)}.`,
      },
    },
    {
      id: 'ipr', obj: 'informe', titulo: 'Índice de producción reticulocitaria',
      instruccion: 'Divide el IRC por el tiempo de maduración que corresponde al hematocrito.', pista: 'Mira la tabla de maduración.',
      widget: {
        type: 'calc', guardar: 'rIpr', etiqueta: 'IPR', ejemplo: 'p. ej. 2,0', tol: 0.03, tolAbs: 0.05,
        info: (ctx, g) => `<div class="orden"><div><b>IRC:</b> ${fx(irc(ctx.caso), 2)}<br><b>Hto:</b> ${ctx.caso.hto} %${g ? '<br><small>≥ 40: 1,0 · 30–39,9: 1,5 · 20–29,9: 2,5 · 10–19,9: 3,0 · &lt; 10: 3,5 días</small>' : ''}</div></div>`,
        esperado: ctx => ipr(ctx.caso),
        explica: ctx => `Con Hto ${ctx.caso.hto} % la maduración es ${fx(maduracion(ctx.caso.hto))} días: ${fx(irc(ctx.caso), 2)} / ${fx(maduracion(ctx.caso.hto))} = ${fx(ipr(ctx.caso), 2)}.`,
      },
    },
    {
      id: 'interpreta', obj: 'informe', titulo: 'Interpretar',
      instruccion: 'Interpreta el recuento y la respuesta medular.', pista: 'Referencia 0,5–1,5 %; IPR ≥ 3 regenerativo, ≤ 2 hiporregenerativo.',
      widget: {
        type: 'quiz',
        preguntas: [
          ctx => {
            const p = ctx.caso.pct, k = p < 0.5 ? 'bajo' : p > 1.5 ? 'alto' : 'normal';
            return {
              intro: `<p>Reticulocitos: <b>${fx(p)} %</b>. Referencia (adultos): <b>0,5–1,5 %</b>.</p>`,
              pregunta: '¿Cómo está el porcentaje?',
              options: [
                opt('Disminuido (reticulocitopenia)', k === 'bajo', `${fx(p)} % está ${k === 'alto' ? 'aumentado' : 'dentro del intervalo'} frente a 0,5–1,5 %.`),
                opt('Dentro del intervalo de referencia', k === 'normal', `${fx(p)} % está ${k === 'alto' ? 'aumentado' : 'disminuido'} frente a 0,5–1,5 %.`),
                opt('Aumentado (reticulocitosis)', k === 'alto', `${fx(p)} % está ${k === 'bajo' ? 'disminuido' : 'dentro del intervalo'} frente a 0,5–1,5 %.`),
              ],
            };
          },
          ctx => {
            const v = ipr(ctx.caso), k = clasif(v);
            const m = `Con un IPR de ${fx(v, 2)}: ≥ 3 se interpreta regenerativo; ≤ 2 hiporregenerativo; entre 2 y 3 sugiere reevaluar antes de clasificar.`;
            return {
              intro: `<p>IPR = <b>${fx(v, 2)}</b> (Hto ${ctx.caso.hto} %).</p>`,
              pregunta: '¿Qué indica sobre la médula?',
              options: [
                opt('Regenerativo (IPR ≥ 3): aumento de la actividad eritropoyética', k === 'regenerativa', m),
                opt('Hiporregenerativo (IPR ≤ 2): escasa actividad eritropoyética', k === 'hipo', m),
                opt('Entre 2 y 3: reevaluar al paciente antes de clasificar', k === 'reevaluar', m),
              ],
            };
          },
        ],
      },
    },
    {
      id: 'desecho', obj: 'desecho', titulo: 'Eliminar el material',
      instruccion: 'Desecha el material usado.', pista: 'Vidrio con sangre.',
      skippable: true,
      omit: { sev: 'critico', msg: 'Dejaste vidrio y material con sangre sin eliminar: va al contenedor de cortopunzantes.' },
      widget: {
        type: 'choice', options: [
          opt('Portaobjetos y puntas en el contenedor de cortopunzantes', true),
          opt('Basurero común', false, 'El vidrio con sangre es un residuo cortopunzante: nunca va a la basura común.', 'critico'),
        ],
      },
    },
  ],
};
