/* Práctica: Uso y mantención del microscopio óptico.

   Fuente: clase "Manejo avanzado del microscopio óptico" (T.M. MBA Mg. Giovanna Gómez, UCEN 2026):
   tres sistemas (óptico: oculares 4×-20× y objetivos secos 10×, 20×, 40×, 60× e inmersión 100×;
   mecánico: soporte, platina, tornillos, revólver; iluminación: lámpara incandescente de tungsteno o LED,
   condensador y diafragma); aumento = objetivo × ocular; pasos de observación (reconocer controles,
   menor aumento en el eje, extendido con la parte teñida en el eje óptico); enfoque (encender, condensador a
   1-2 mm de la preparación con diafragma abierto hasta campo claro y homogéneo; acercar el objetivo mirando
   de lado hasta casi tocar, 3 mm; alejar lentamente con el macrométrico mirando por el ocular); ajuste fino
   con micrométrico y progresión 10× → 40×; inmersión (enfocar en 40×, revólver en posición intermedia,
   gota de aceite sin burbujas, lente frontal sumergida, nunca cambiar de objetivo mirando por los
   oculares, corregir solo con el micrométrico, distancia útil de ~0,1 mm); condensador más bajo en
   preparación fresca (contraste) y más alto en muestra fijada (resolución); limpieza (apagar la luz, paño
   suave sin pelusas con una pequeña cantidad de alcohol isopropílico; el exceso de solvente daña los lentes
   y el aceite seco forma una película difícil de eliminar); posición de reposo (centrado en la mesa,
   menor aumento, condensador arriba, lente auxiliar fuera, diafragma abierto, platina abajo, carro
   centrado y cerca de la columna, desconectado y con funda); ergonomía (silla y microscopio a altura,
   espalda recta, distancia interpupilar y corrección dióptrica, pausas); transporte con ambas manos,
   sin tocar con los dedos las superficies ópticas. */

const r = (a, b) => a + Math.random() * (b - a);
const ri = (a, b) => Math.floor(r(a, b + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuf = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(p => p[1]);
const opt = (label, ok, msg, sev = 'mayor') => ok ? { label, ok: true } : { label, ok: false, sev, msg };

const PARTES = [
  ['El revólver portaobjetivos', 'mecánico'], ['La platina', 'mecánico'], ['El tornillo micrométrico', 'mecánico'], ['El soporte (brazo y base)', 'mecánico'],
  ['Los oculares', 'óptico'], ['Los objetivos de 10× y 40×', 'óptico'], ['El objetivo de inmersión 100×', 'óptico'],
  ['El condensador', 'iluminación'], ['El diafragma', 'iluminación'], ['La lámpara LED o de tungsteno', 'iluminación'],
];
const SIST = { 'óptico': 'sistema óptico', 'mecánico': 'sistema mecánico', 'iluminación': 'sistema de iluminación' };

const REPOSO = ['En el centro de la mesa', 'Objetivo de menor aumento en el eje óptico', 'Condensador en la posición más alta', 'Lente auxiliar fuera del eje óptico', 'Diafragma completamente abierto', 'Platina en su posición más baja', 'Carro centrado y cerca de la columna', 'Desconectado y cubierto con su funda'];
const REPOSO_MAL = { 'En el centro de la mesa': 'Al borde de la mesa', 'Objetivo de menor aumento en el eje óptico': 'Objetivo de inmersión en el eje óptico', 'Condensador en la posición más alta': 'Condensador en la posición más baja', 'Lente auxiliar fuera del eje óptico': 'Lente auxiliar en el eje óptico', 'Diafragma completamente abierto': 'Diafragma cerrado', 'Platina en su posición más baja': 'Platina subida', 'Carro centrado y cerca de la columna': 'Carro hacia el extremo derecho', 'Desconectado y cubierto con su funda': 'Encendido y sin funda' };

function nuevoCaso() {
  const oc = pick([5, 10, 15, 20]), ob = pick([10, 20, 40, 100]);
  return { nombre: 'Frotis N-' + ri(1000, 9999), oc, ob, preparacion: pick(['fresca', 'fijada']), partes: shuf(PARTES).slice(0, 3), mal: pick(REPOSO) };
}

export default {
  id: 'microscopio',
  titulo: 'Uso y mantención del microscopio óptico',
  area: 'Hematología · Morfología',
  minutos: '8–12 min',
  color: '#34495E',
  resumen: 'Reconocer los sistemas, enfocar desde el menor aumento hasta la inmersión sin dañar el equipo, ajustar el condensador, limpiar y dejar el microscopio en reposo.',
  fuente: 'Clase "Manejo avanzado del microscopio óptico" (T.M. Mg. Giovanna Gómez, UCEN 2026).',
  ordenTxt: 'hoja de observación al microscopio',
  pasoResultado: 'reposo',

  resultadoHTML(ctx) {
    const c = ctx.caso;
    return `<p>Preparación: <b>${c.preparacion}</b>. Aumento total máximo usado: <b>${c.oc} × ${c.ob} = ${c.oc * c.ob}×</b>.</p>`;
  },

  teoria: [
    ['Sistemas', '<b>Óptico</b> (oculares y objetivos), <b>mecánico</b> (soporte, platina, tornillos, revólver) e <b>iluminación</b> (lámpara, condensador y diafragma). Aumento total = <b>aumento del objetivo × aumento del ocular</b>.'],
    ['Enfocar', 'Con el menor aumento, condensador a 1–2 mm de la preparación y diafragma abierto hasta un campo claro y homogéneo. Acerca el objetivo <b>mirando de lado</b> hasta casi tocar (3 mm) y luego <b>aléjalo mirando por el ocular</b> con el macrométrico. Afina con el micrométrico y avanza 10× → 40×.'],
    ['Inmersión', 'Enfoca en 40×, gira el revólver a una posición intermedia, pon <b>una gota pequeña de aceite sin burbujas</b>, lleva el 100× al eje (lente frontal sumergida) y corrige solo con el micrométrico. <b>Nunca cambies de objetivo mirando por los oculares</b>: la distancia de trabajo es de ~0,1 mm.'],
    ['Cuidado', 'Al terminar, apaga la luz y limpia el objetivo con un paño suave sin pelusas y <b>poco</b> alcohol isopropílico (el exceso daña los lentes; el aceite seco forma una película opaca). Nunca toques con los dedos las superficies ópticas. Transporta con <b>ambas manos</b>.'],
  ],

  objetos: [
    { id: 'microscopio', label: 'Microscopio', art: 'microscopio' },
    { id: 'aceite', label: 'Aceite de inmersión', art: 'aceite' },
    { id: 'papel', label: 'Paño y alcohol', art: 'papel' },
    { id: 'informe', label: 'Hoja de observación', art: 'informe' },
  ],

  nuevoCaso,

  pasos: [
    {
      id: 'transporte', obj: 'microscopio', titulo: 'Transportar el microscopio',
      instruccion: 'Llevas el microscopio a tu puesto de trabajo.', pista: 'Dos manos.',
      widget: {
        type: 'choice', options: [
          opt('Con ambas manos: una en el brazo o asa y la otra bajo la base; sobre una superficie firme, lejos del borde', true),
          opt('Con una mano, tomándolo del tubo ocular', false, 'Se transporta siempre con ambas manos: una sujetando el brazo o asa y la otra dando soporte bajo la base.'),
        ],
      },
    },
    {
      id: 'partes', obj: 'microscopio', titulo: 'Reconocer las partes',
      instruccion: 'Ubica cada parte en el sistema al que pertenece.', pista: 'Óptico, mecánico o iluminación.',
      widget: {
        type: 'quiz',
        preguntas: ctx => ctx.caso.partes.map(([parte, sis]) => () => ({
          pregunta: `${parte}: ¿a qué sistema pertenece?`,
          options: Object.keys(SIST).map(k => opt(SIST[k][0].toUpperCase() + SIST[k].slice(1), k === sis, `${parte.charAt(0).toLowerCase() + parte.slice(1)} pertenece al ${SIST[sis]}.`)),
        })),
      },
    },
    {
      id: 'ergonomia', obj: 'microscopio', titulo: 'Ajustar la postura y los oculares',
      instruccion: 'Antes de mirar, prepara tu posición y el equipo.', pista: 'Silla, espalda, distancia interpupilar y dioptrías.',
      widget: {
        type: 'choice', options: [
          opt('Altura de silla y microscopio, espalda recta, pies apoyados, distancia interpupilar y corrección dióptrica ajustadas', true),
          opt('Encorvarse hacia los oculares y usar un solo ojo todo el tiempo', false, 'La ergonomía previene la fatiga: espalda recta, pies apoyados, y regular la distancia interpupilar y la corrección dióptrica para ver nítido con ambos ojos.', 'menor'),
        ],
      },
    },
    {
      id: 'luz', obj: 'microscopio', titulo: 'Iluminar',
      instruccion: 'Enciende la lámpara y ajusta el condensador y el diafragma.', pista: 'Condensador cerca de la preparación; campo claro y homogéneo.',
      widget: {
        type: 'choice', options: [
          opt('Condensador a 1–2 mm de la preparación y diafragma abierto hasta un campo claro y homogéneo', true),
          opt('Condensador lo más bajo posible y diafragma casi cerrado', false, 'Para empezar, el condensador se lleva a 1–2 mm de la preparación y el diafragma se abre hasta obtener un campo claro y homogéneo.'),
        ],
      },
    },
    {
      id: 'colocar', obj: 'microscopio', titulo: 'Colocar el extendido',
      instruccion: 'Pon el objetivo y la preparación en posición.', pista: 'Menor aumento y parte teñida en el eje óptico.',
      widget: {
        type: 'choice', options: [
          opt('Objetivo de menor aumento en el eje y la parte teñida del extendido en el eje óptico, con la orientación correcta', true),
          opt('Objetivo de inmersión desde el inicio', false, 'Se parte siempre con el objetivo de menor aumento (lupa) en el eje óptico.'),
        ],
      },
    },
    {
      id: 'enfoque', obj: 'microscopio', titulo: 'Enfocar por primera vez',
      instruccion: 'Lleva el objetivo cerca de la preparación y busca el foco.', pista: 'Acercar mirando de lado; alejar mirando por el ocular.',
      widget: {
        type: 'choice', options: [
          opt('Acercar mirando de lado con el macrométrico hasta casi tocar (3 mm) y luego alejar lentamente mirando por el ocular hasta el foco', true),
          opt('Acercar mirando por el ocular hasta que se vea', false, 'Mirando por el ocular se puede chocar el objetivo con la preparación: se acerca mirando de lado y se aleja mirando por el ocular.'),
        ],
      },
    },
    {
      id: 'aumento', obj: 'informe', titulo: 'Calcular el aumento total',
      instruccion: 'Calcula el aumento con el que estás observando.', pista: 'Objetivo × ocular.',
      widget: {
        type: 'calc', guardar: 'rAum', etiqueta: 'Aumento total (×)', ejemplo: 'p. ej. 400', tol: 0, tolAbs: 0.5,
        info: (ctx, g) => `<div class="orden"><div><b>Equipo</b><br>Ocular: <b>${ctx.caso.oc}×</b><br>Objetivo: <b>${ctx.caso.ob}×</b>${g ? '<br><small>Aumento = objetivo × ocular</small>' : ''}</div></div>`,
        esperado: ctx => ctx.caso.oc * ctx.caso.ob,
        explica: ctx => `${ctx.caso.ob} × ${ctx.caso.oc} = ${ctx.caso.oc * ctx.caso.ob}×.`,
      },
    },
    {
      id: 'progresion', obj: 'microscopio', titulo: 'Subir de aumento',
      instruccion: 'Pasa del objetivo de 10× al de 40×.', pista: 'Afinar con el micrométrico.',
      widget: {
        type: 'choice', options: [
          opt('Girar el revólver al 10×, enfocar fino con el micrométrico; luego al 40× y enfocar fino de nuevo', true),
          opt('Girar al 40× y subir la platina con el macrométrico para enfocar', false, 'Con aumentos mayores se enfoca solo con el micrométrico: el macrométrico puede hacer chocar el objetivo con la preparación.'),
        ],
      },
    },
    {
      id: 'condensador', obj: 'microscopio', titulo: 'Posición del condensador',
      instruccion: 'Adapta el condensador al tipo de preparación.', pista: 'Fresca: contraste; fijada: resolución.',
      widget: {
        type: 'choice',
        intro: ctx => `<p>Preparación: <b>${ctx.caso.preparacion}</b>.</p>`,
        options: ctx => ctx.caso.preparacion === 'fresca' ? [
          opt('Condensador en la posición más baja, para aumentar el contraste', true),
          opt('Condensador en la posición más alta', false, 'En una preparación fresca el condensador se usa en la posición más baja, para aumentar el contraste.'),
        ] : [
          opt('Condensador en la posición más alta, para optimizar la resolución', true),
          opt('Condensador en la posición más baja', false, 'En una muestra fijada el condensador suele usarse en la posición más alta, para optimizar la resolución.'),
        ],
      },
    },
    {
      id: 'aceite', obj: 'aceite', titulo: 'Poner el aceite de inmersión',
      instruccion: 'Ya enfocaste en 40×. Prepara el paso a inmersión.', pista: 'Revólver intermedio, gota pequeña, sin burbujas.',
      widget: {
        type: 'choice', options: [
          opt('Girar el revólver a una posición intermedia y colocar una pequeña gota de aceite sobre el círculo iluminado, sin burbujas', true),
          opt('Poner aceite con el objetivo de 40× en el eje', false, 'El aceite no debe tocar el objetivo seco de 40×: se gira primero a una posición intermedia y se pone la gota sobre el círculo iluminado.'),
          opt('Poner abundante aceite para asegurar que cubra', false, 'Basta una pequeña gota, sin burbujas; el exceso ensucia el equipo.', 'menor'),
        ],
      },
    },
    {
      id: 'inmersion', obj: 'microscopio', titulo: 'Pasar al objetivo de inmersión',
      instruccion: 'Lleva el objetivo de 100× al eje óptico.', pista: 'Nunca cambies de objetivo mirando por los oculares.',
      widget: {
        type: 'choice', options: [
          opt('Retirar la vista de los oculares, girar al 100× (lente frontal sumergida en el aceite) y corregir el foco solo con el micrométrico', true),
          opt('Girar al 100× mirando por los oculares para ver el cambio', false, 'Nunca se cambia de objetivo mirando por los oculares: la distancia útil de trabajo en inmersión es de apenas 0,1 mm y la lente puede chocar y dañarse.', 'critico'),
          opt('Corregir el foco con el macrométrico', false, 'En inmersión el foco se corrige únicamente con el micrométrico.'),
        ],
      },
    },
    {
      id: 'limpieza', obj: 'papel', titulo: 'Limpiar el aceite',
      instruccion: 'Terminaste de observar. Deja limpio el objetivo.', pista: 'Apagar la luz, paño suave sin pelusas, poco alcohol.',
      skippable: true,
      omit: { sev: 'mayor', msg: 'Dejaste aceite en el objetivo: se seca formando una película opaca muy difícil de eliminar y deteriora la lente.' },
      widget: {
        type: 'choice', options: [
          opt('Apagar la luz y limpiar con un paño suave sin pelusas con una pequeña cantidad de alcohol isopropílico', true),
          opt('Empapar el objetivo con alcohol', false, 'El exceso de solvente daña e inutiliza las lentes y otras partes: solo una pequeña cantidad.'),
          opt('Limpiar con un papel de cocina o con el dedo', false, 'Nunca se tocan con los dedos las superficies ópticas (la grasa de la piel daña los recubrimientos) y el papel común con pelusas las raya: se usa un paño suave sin pelusas.'),
        ],
      },
    },
    {
      id: 'reposo', obj: 'microscopio', titulo: 'Dejar en posición de reposo',
      instruccion: 'Guarda el microscopio. Identifica la configuración correcta de reposo.', pista: 'Menor aumento, platina abajo, desconectado y con funda.',
      widget: {
        type: 'choice',
        options: ctx => {
          const mal = ctx.caso.mal, otros = shuf(REPOSO.filter(x => x !== mal)).slice(0, 2);
          const buena = REPOSO.slice();
          const mk = bad => buena.map(x => x === bad ? REPOSO_MAL[x] : x).join(' · ');
          return shuf([
            opt(buena.join(' · '), true),
            opt(mk(mal), false, `La configuración de reposo exige: ${buena.join('; ').toLowerCase()}. Aquí falla: ${REPOSO_MAL[mal].toLowerCase()}.`),
            opt(mk(otros[0]), false, `La configuración de reposo exige: ${buena.join('; ').toLowerCase()}. Aquí falla: ${REPOSO_MAL[otros[0]].toLowerCase()}.`),
            opt(mk(otros[1]), false, `La configuración de reposo exige: ${buena.join('; ').toLowerCase()}. Aquí falla: ${REPOSO_MAL[otros[1]].toLowerCase()}.`),
          ]);
        },
      },
    },
  ],
};
