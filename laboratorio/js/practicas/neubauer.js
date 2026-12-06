/* Práctica: Recuento celular en cámara de Neubauer (eritrocitos y leucocitos).

   Fuente: clase de Hematología "INTRO LAB 03 — Recuento celular en cámara de Neubauer"
   (T.M. Mg. Fabián Muñoz, UCEN 2026). De ahí salen: materiales y líquidos de dilución
   (eritrocitos: Hayem I o suero fisiológico; leucocitos: Hayem II; plaquetas: citrato de sodio
   0,106 M), cubre cámara (nunca cubreobjeto), reposo de 3 a 5 min en cámara húmeda, objetivos
   (10× para ubicar, 40× para contar, NUNCA inmersión 100×), la regla de bordes (no considerar
   los elementos sobre 2 de los 4 bordes, 2 continuos, en cada cuadro de 1 × 1 mm o similar),
   y la fórmula
     X/µL = N × factor de dilución × 10 (altura 0,1 mm) × superficie total (n.º de cuadros)
            / superficie contada (n.º de cuadros)
   con eritrocitos: dilución 1/100 o 1/200, 25 cuadros totales, 5 contados;
   leucocitos: dilución 1/10 o 1/20, 16 cuadros totales, 64 contados (4 mm² de las esquinas).
   Con recuentos muy bajos se recomienda aumentar la superficie de conteo sin cambiar la dilución.

   Regla de bordes de la clase: se pueden elegir los 2 bordes (continuos) que no se cuentan. En cada
   caso la práctica usa una de las 4 combinaciones posibles y la muestra siempre en pantalla (es
   una convención, no una pregunta): superior+izquierdo, superior+derecho, inferior+izquierdo o
   inferior+derecho.
   Lo que no está en la clase y por eso no se pregunta: volumen exacto a cargar, rangos de
   referencia e interpretación clínica. Las inversiones del tubo (10 a 12) salen del Manual de
   Hematología Clínica (UCEN 2026). Los dibujos son esquemáticos, no fotos. */

const NOMBRES = ['Camila Rojas', 'Javiera Muñoz', 'Valentina Soto', 'Fernanda Díaz', 'Catalina Pérez',
  'Matías González', 'Benjamín Silva', 'Joaquín Contreras', 'Tomás Morales', 'Diego Araya',
  'Rosa Fuentes', 'Pedro Vargas', 'Elena Castro', 'Luis Reyes', 'Ana Espinoza', 'Jorge Tapia'];
const ri = (a, b) => Math.floor(a + Math.random() * (b - a + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];

const CFG = {
  eri: { nombre: 'eritrocitos', FD: 200, total: 25, contados: 5, r: 3.4, interior: [26, 92], tipo: 'eri', campos: ['Cuadro central', 'Esquina superior izquierda', 'Esquina superior derecha', 'Esquina inferior izquierda', 'Esquina inferior derecha'], liquido: 'Hayem I o suero fisiológico' },
  leu: { nombre: 'leucocitos', FD: 20, total: 16, contados: 64, r: 4.2, interior: [12, 60], tipo: 'leu', campos: ['Esquina 1', 'Esquina 2', 'Esquina 3', 'Esquina 4'], liquido: 'Hayem II' },
};
const PARES = [['t', 'l'], ['t', 'r'], ['b', 'l'], ['b', 'r']];

function calcular(caso, N) { const c = CFG[caso.tipo]; return N * c.FD * 10 * c.total / c.contados; }
function calcExplica(caso, N) {
  const c = CFG[caso.tipo];
  return `X/µL = N × FD × 10 × cuadros totales / cuadros contados = ${N} × ${c.FD} × 10 × ${c.total} / ${c.contados} = ${calcular(caso, N).toLocaleString('es-CL')} células/µL.`;
}

function celdas(cfg, EXCLUIR) {
  const cells = [], r = cfg.r, min = 2 * r + 0.7;
  const libre = (x, y) => cells.every(k => Math.hypot(k.x - x, k.y - y) >= min);
  const poner = (x, y, edge) => { if (!libre(x, y)) return false; cells.push({ x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10, r, out: edge ? EXCLUIR.includes(edge) : false, edge }); return true; };
  // Células sobre los bordes (las que ponen a prueba la regla).
  ['t', 'b', 'l', 'r'].forEach(e => {
    const n = ri(2, 4); let hechas = 0, tries = 0;
    while (hechas < n && tries++ < 200) {
      const along = r + 3 + Math.random() * (100 - 2 * r - 6), off = (Math.random() - 0.5) * r * 0.7;
      const ok = e === 't' ? poner(along, off, e) : e === 'b' ? poner(along, 100 + off, e) : e === 'l' ? poner(off, along, e) : poner(100 + off, along, e);
      if (ok) hechas++;
    }
  });
  const n = ri(cfg.interior[0], cfg.interior[1]); let hechas = 0, tries = 0;
  while (hechas < n && tries++ < 3000) if (poner(r + 1.5 + Math.random() * (100 - 2 * r - 3), r + 1.5 + Math.random() * (100 - 2 * r - 3), null)) hechas++;
  return cells;
}

function nuevoCaso(modo) {
  const tipo = Math.random() < 0.5 ? 'eri' : 'leu', cfg = CFG[tipo], excluir = pick(PARES);
  const hombre = Math.random() < 0.5;
  const nombre = pick(NOMBRES.filter(n => hombre === /^(Matías|Benjamín|Joaquín|Tomás|Diego|Pedro|Luis|Jorge)/.test(n)));
  const campos = cfg.campos.map(n => ({ nombre: n, tipo: cfg.tipo, cells: celdas(cfg, excluir) }));
  const N = campos.reduce((s, c) => s + c.cells.filter(k => !k.out).length, 0);
  const id = 'N-' + ri(10000, 99999), mismatch = modo !== 'guiado' && Math.random() < 0.12;
  const caso = { tipo, nombre, hombre, edad: ri(19, 80), id, idTubo: mismatch ? 'N-' + ri(10000, 99999) : id, mismatch, campos, excluir, N };
  caso.real = calcular(caso, N);
  return caso;
}

export default {
  id: 'neubauer',
  titulo: 'Recuento en cámara de Neubauer',
  area: 'Hematología',
  minutos: '10–15 min',
  color: '#B23A6B',
  resumen: 'Diluir, preparar y cargar la cámara, contar células aplicando la regla de bordes y calcular la concentración por µL.',
  fuente: 'Clase INTRO LAB 03 — Recuento celular en cámara de Neubauer (UCEN 2026). Dibujos esquemáticos.',
  ordenTxt: 'orden de recuento celular',
  pasoResultado: 'contar',
  calcular, calcExplica,

  calcInfo(ctx, guiado) {
    const c = CFG[ctx.caso.tipo];
    return `<div class="orden"><div><b>Datos del recuento</b><br>${c.nombre[0].toUpperCase() + c.nombre.slice(1)}<br>Dilución: 1/${c.FD}<br>Profundidad de la cámara: 0,1 mm<br>Retículo: ${c.total} cuadros = 1 mm²<br>Cuadros contados: ${c.contados}</div>
      <div><b>Tu conteo</b><br>N = <b>${ctx.contado}</b> células${guiado ? `<br><small>X/µL = N × FD × 10 (altura 0,1 mm) × cuadros totales / cuadros contados</small>` : ''}</div></div>`;
  },

  resultadoHTML(ctx) {
    const c = ctx.caso, cfg = CFG[c.tipo];
    if (ctx.contado == null) return `<p class="small pad">Cerraste la práctica antes de contar.</p>`;
    const fmt = v => Math.round(v).toLocaleString('es-CL');
    return `<p class="small pad">Recuento de <b>${cfg.nombre}</b> · dilución 1/${cfg.FD}.</p>
      <div class="res-box"><div><small>Células válidas reales</small><b>${c.N}</b></div><div><small>Tu conteo</small><b class="${Math.abs(ctx.contado - c.N) <= Math.max(2, c.N * 0.03) ? 'ok' : 'bad'}">${ctx.contado}</b></div><div><small>Concentración real</small><b>${fmt(c.real)}</b></div></div>
      ${ctx.calculado != null ? `<p class="small pad">Tu resultado: <b>${fmt(ctx.calculado)}</b> /µL. Con tu conteo la fórmula daba <b>${fmt(ctx.esperado)}</b> /µL. ${calcExplica(c, ctx.contado)}</p>` : ''}`;
  },

  teoria: [
    ['¿Para qué sirve?', 'Contar células (eritrocitos, leucocitos, plaquetas) en sangre, líquidos biológicos (LCR, sinovial, pleural, peritoneal...) y suspensiones celulares, con una cámara de volumen conocido (hemocitómetro) y un cubre cámara.'],
    ['Líquido de dilución', '<b>Eritrocitos:</b> Hayem I o suero fisiológico (dilución sugerida 1/100 o 1/200). <b>Leucocitos:</b> Hayem II (1/10 o 1/20). <b>Plaquetas:</b> citrato de sodio 0,106 M. Siempre con cubre cámara (nunca cubreobjeto) y en una cámara limpia y seca: una cámara sucia o seca puede redistribuir las células y falsear el resultado.'],
    ['Cargar y mirar', 'Después de cargar, reposo de <b>3 a 5 minutos</b> en una placa de Petri con cámara húmeda. Se ubica el retículo con <b>10×</b> y se cuenta con <b>40×</b>. <b>NUNCA</b> se usa aceite de inmersión (100×). Regula el condensador y el diafragma para ver bien las divisiones.'],
    ['Regla de bordes', 'En cada cuadro (1 × 1 mm o similar) <b>no se consideran las células que están sobre 2 de los 4 bordes</b> (2 continuos), porque se sobrestimaría el recuento. La clase permite elegir cuáles (siempre 2 continuos): en cada ejercicio se te indica la combinación del día.'],
    ['Fórmula', '<b>X/µL = N × factor de dilución × 10 × cuadros totales / cuadros contados</b>. El 10 sale de la profundidad de 0,1 mm. <b>Eritrocitos:</b> 25 cuadros totales (1 mm²), 5 contados (80 cuadritos de 400). <b>Leucocitos:</b> 16 cuadros por mm², 64 contados (los 4 mm² de las esquinas).'],
    ['Recuentos muy bajos', 'Se recomienda <b>aumentar la superficie de conteo</b> habitual, sin modificar los factores de dilución recomendados (y usar la superficie realmente contada en la fórmula).'],
  ],

  objetos: [
    { id: 'guantes', label: 'Guantes y bata', art: 'guantes' },
    { id: 'orden', label: 'Orden y muestra', art: 'informe' },
    { id: 'tubo', label: 'Tubo de sangre', art: 'tubo' },
    { id: 'diluyente', label: 'Líquido de dilución', art: 'inoculo' },
    { id: 'camara', label: 'Cámara y cubre cámara', art: 'camara' },
    { id: 'microscopio', label: 'Microscopio', art: 'microscopio' },
    { id: 'calc', label: 'Cálculo e informe', art: 'calculadora' },
  ],

  nuevoCaso,

  pasos: [
    {
      id: 'epp', obj: 'guantes', titulo: 'Ponerse guantes y bata',
      instruccion: 'Antes de tocar la muestra, ponte los elementos de protección personal.',
      pista: 'Toda sangre se trata como potencialmente infecciosa.',
      skippable: true,
      omit: { sev: 'critico', msg: 'Manipulaste sangre sin guantes ni bata. Toda muestra biológica se considera potencialmente infecciosa.' },
      widget: { type: 'tap', texto: 'Te pones la bata abrochada y guantes de procedimiento.', boton: 'Ponerme guantes y bata' },
    },
    {
      id: 'id', obj: 'orden', titulo: 'Verificar identificación',
      instruccion: 'Compara la etiqueta del tubo con la orden antes de procesar.',
      pista: 'Revisa que el código sea el mismo de la orden.',
      skippable: true,
      omit: { sev: 'critico', msg: 'No verificaste la identificación de la muestra: un error de identificación invalida el resultado.' },
      widget: {
        type: 'choice',
        intro: ctx => `<div class="orden"><div><b>Orden médica</b><br>${ctx.caso.nombre}<br>Código: <b>${ctx.caso.id}</b><br>Examen: recuento de ${CFG[ctx.caso.tipo].nombre}</div>
          <div><b>Etiqueta del tubo</b><br>${ctx.caso.nombre}<br>Código: <b>${ctx.caso.idTubo}</b><br>EDTA K2 · ${ctx.caso.edad} años</div></div>`,
        options: ctx => ctx.caso.mismatch ? [
          { label: 'Los códigos no coinciden: no proceso y pido una nueva muestra', ok: true, end: 'Rechazaste correctamente una muestra mal identificada.' },
          { label: 'Coincide el nombre: sigo con el recuento', ok: false, sev: 'critico', msg: 'El código del tubo no coincide con el de la orden. El nombre no basta: se pide una nueva muestra.' },
        ] : [
          { label: 'Coinciden: rotulo la dilución con el código', ok: true },
          { label: 'No hace falta revisar, el tubo viene de la toma de muestras', ok: false, sev: 'critico', msg: 'La identificación siempre se verifica.' },
        ],
      },
    },
    {
      id: 'homog', obj: 'tubo', titulo: 'Homogeneizar la muestra',
      instruccion: 'Invierte el tubo suavemente entre 10 y 12 veces antes de tomar la muestra.',
      pista: 'Las células sedimentan mientras el tubo espera.',
      skippable: true,
      omit: { sev: 'mayor', msg: 'No homogeneizaste el tubo: las células sedimentan y la alícuota no representa a la muestra.' },
      widget: { type: 'count', objetivo: [10, 12] },
    },
    {
      id: 'diluir', obj: 'diluyente', titulo: 'Elegir el líquido de dilución',
      instruccion: 'Elige el líquido con el que diluyes la muestra.',
      pista: 'Cada recuento tiene su propio diluyente.',
      widget: {
        type: 'choice',
        intro: ctx => `<p>Recuento de <b>${CFG[ctx.caso.tipo].nombre}</b>. Dilución <b>1/${CFG[ctx.caso.tipo].FD}</b>.</p>`,
        options: ctx => {
          const t = ctx.caso.tipo, o = [];
          o.push({ label: CFG[t].liquido, ok: true });
          o.push({ label: t === 'eri' ? 'Hayem II' : 'Hayem I', ok: false, sev: 'mayor', msg: t === 'eri' ? 'Hayem II es el líquido de dilución de los leucocitos; para eritrocitos se usa Hayem I o suero fisiológico.' : 'Hayem I es para eritrocitos; para leucocitos se usa Hayem II.' });
          o.push({ label: 'Citrato de sodio 0,106 M', ok: false, sev: 'mayor', msg: 'El citrato de sodio 0,106 M es el líquido de dilución del recuento de plaquetas.' });
          return o;
        },
      },
    },
    {
      id: 'camara', obj: 'camara', titulo: 'Preparar la cámara',
      instruccion: 'Deja lista la cámara de Neubauer antes de cargarla.',
      pista: 'Qué se pone encima y en qué estado debe estar la cámara.',
      widget: {
        type: 'choice',
        options: [
          { label: 'Cámara limpia y seca (paño suave) con el cubre cámara', ok: true },
          { label: 'Cubreobjetos común, porque es lo que hay en el mesón', ok: false, sev: 'mayor', msg: 'Nunca se reemplaza el cubre cámara por un cubreobjetos: cambia la altura de la cámara y todos los factores del cálculo quedan mal.' },
          { label: 'Usar la cámara tal cual está, aunque tenga restos de la vez anterior', ok: false, sev: 'menor', msg: 'Una cámara sucia o seca puede redistribuir las células del retículo y falsear el resultado.' },
        ],
      },
    },
    {
      id: 'cargar', obj: 'camara', titulo: 'Cargar y dejar reposar',
      instruccion: 'Carga la cámara con la dilución mezclada y decide qué haces antes de contar.',
      pista: 'Hay un tiempo de reposo y un lugar donde esperar.',
      widget: {
        type: 'choice',
        options: [
          { label: 'Reposo de 3 a 5 minutos en una placa de Petri con cámara húmeda', ok: true },
          { label: 'Contar de inmediato, mientras las células todavía se mueven', ok: false, sev: 'menor', msg: 'Se deja reposar de 3 a 5 minutos para que las células sedimenten sobre el retículo.' },
          { label: 'Dejar la cámara media hora destapada sobre el mesón', ok: false, sev: 'mayor', msg: 'La cámara debe reposar 3 a 5 minutos en cámara húmeda (placa de Petri); si se seca, las células se redistribuyen y falsea el resultado.' },
        ],
      },
    },
    {
      id: 'objetivo', obj: 'microscopio', titulo: 'Elegir el objetivo',
      instruccion: 'Ubica el retículo y elige con qué aumento cuentas.',
      pista: 'Hay un objetivo que nunca se usa en la cámara.',
      widget: {
        type: 'choice',
        options: [
          { label: 'Ubico el retículo con 10× y cuento con 40×', ok: true },
          { label: 'Cuento con 100× e inmersión, para ver mejor las células', ok: false, sev: 'critico', msg: 'NUNCA se usa aceite de inmersión (100×) en la cámara de Neubauer: dañaría la cámara y el objetivo.' },
          { label: 'Cuento con 4×, para abarcar más cuadros', ok: false, sev: 'menor', msg: 'Se ubica el retículo con 10× y se cuenta con 40×, que es donde se distinguen bien las células.' },
        ],
      },
    },
    {
      id: 'contar', obj: 'microscopio', titulo: 'Contar las células',
      instruccion: 'Cuenta las células de cada cuadro. La convención del día (qué 2 bordes no se cuentan) aparece sobre el cuadro; en modo guiado además se pintan en verde los bordes que sí cuentan y en rojo los que no.',
      pista: 'No se cuentan las células sobre 2 de los 4 bordes.',
      widget: { type: 'campos' },
    },
    {
      id: 'calcular', obj: 'calc', titulo: 'Calcular la concentración',
      instruccion: 'Calcula las células por µL con tu conteo.',
      pista: 'X/µL = N × FD × 10 × cuadros totales / cuadros contados.',
      widget: { type: 'calc' },
    },
    {
      id: 'informe', obj: 'calc', titulo: 'Control y conducta',
      instruccion: 'Responde sobre las reglas del recuento.',
      pista: 'Piensa qué pasa con los bordes y con los recuentos bajos.',
      widget: {
        type: 'quiz',
        preguntas: [
          () => ({
            pregunta: 'Si cuentas también las células que están sobre los cuatro bordes de cada cuadro, ¿qué ocurre?',
            options: [
              { label: 'Se sobrestima el recuento (se cuentan dos veces las de borde)', ok: true },
              { label: 'Se subestima el recuento', ok: false, sev: 'mayor', msg: 'Contar los elementos sobre los bordes de más sobrestima el recuento: por eso solo se consideran 2 de los 4 bordes.' },
              { label: 'No cambia nada: el factor de dilución lo corrige', ok: false, sev: 'mayor', msg: 'El factor de dilución no corrige un error de conteo: la sobrestimación pasa directo al resultado.' },
            ],
          }),
          () => ({
            pregunta: 'El recuento es MUY bajo. ¿Qué se recomienda?',
            options: [
              { label: 'Aumentar la superficie de conteo, sin modificar los factores de dilución recomendados', ok: true },
              { label: 'Cambiar la dilución a otra distinta y no avisar en el cálculo', ok: false, sev: 'mayor', msg: 'Con recuentos muy bajos se aumenta la superficie de conteo; los factores de dilución recomendados no se modifican.' },
              { label: 'Informar el valor tal cual, sin contar más superficie', ok: false, sev: 'menor', msg: 'Con pocas células el error de conteo es grande: se recomienda aumentar la superficie de conteo.' },
            ],
          }),
        ],
      },
    },
  ],
};
