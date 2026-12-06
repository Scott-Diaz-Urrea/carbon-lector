/* Práctica: Electroforesis en gel de agarosa (visualizar y estimar el tamaño de productos de PCR).

   Fuentes (clases de Genética Molecular y Bioinformática, UCEN 2026):
   - "Manipulación de ácidos nucleicos y fraccionamiento electroforético" (Dr. Christian
     Palavecino): el gel de agarosa forma una trama que retrasa las moléculas de mayor tamaño;
     agarosa (polímero de galactosa) al 0,8-2 % (lo más frecuente 1 %) disuelta en tampón con sales
     (TAE: Tris, acetato y EDTA); el agua destilada no conduce la corriente; buffer de carga con
     glicerol y colorante; cámaras horizontales; el DNA no se ve con luz visible y se tiñe: el
     bromuro de etidio se intercala entre las bases (mejor en doble hebra; cadenas más largas
     intercalan más colorante y emiten con más intensidad), absorbe cerca de 300 nm y emite cerca
     de 580 nm (naranja); transiluminador con tubos UV (riesgo; las micas protectoras son opacas al
     UV); otros intercalantes (Sybr Green, Sybr Safe...); la escalera de la figura de la clase
     (100, 200, ... 1000, 1200, 1500, 2000, 3000 pb); el DNA de bacteriófago λ digerido con EcoRI
     (fragmentos de 21,2; 7,4; 5,8; 5,6; 4,9 y 3,5 kb; 5 sitios de corte, 6 fragmentos).
   - Cuestionarios de la clase: el buffer de corrida aporta electrolitos que conducen la corriente; al
     aumentar la concentración de agarosa se favorece la separación de fragmentos pequeños; el DNA
     tiene carga neta negativa a pH fisiológico (esqueleto de fosfatos) y por eso migra hacia el polo
     positivo (consecuencia de esa carga).

   Libro de apoyo (Voet, Fundamentos de Bioquímica, cap. 3 y 24): las moléculas con carga negativa
   migran hacia el ánodo; las más pequeñas se desplazan más rápido y migran más lejos; el tamaño
   se determina comparando la movilidad con fragmentos de tamaño conocido; el DNA de más de unos
   pocos miles de pb se separa en agarosa; la electroforesis convencional queda limitada a DNA
   < 100.000 pb (más grande migra a velocidad independiente del tamaño; para eso existe el campo
   pulsado, PFGE); la fluorescencia del etidio aumenta mucho al unirse al DNA (se detectan ~50 ng);
   el DNA de cadena simple y el RNA fluorescen menos que el de doble hebra.

   AMPLIACIÓN con fuentes externas al curso (se marcan así en pantalla y en los mensajes):
   - Condiciones de corrida: voltaje moderado (del orden de 1-5 V/cm entre electrodos) y detener la
     corrida cuando el frente del colorante llegó a ~2/3-3/4 del gel (Addgene "How to Run an Agarose
     Gel"; Thermo Fisher); voltajes muy altos calientan el gel (Hsieh et al., PMC4021863).
   - Volumen de carga: el mismo volumen en todos los carriles, sin burbujas, y los pocillos vacíos
     con agua o TE (Thermo Fisher, guía de geles no desnaturalizantes).
   - Curva patrón: la distancia migrada es aproximadamente lineal con el logaritmo del tamaño, de
     modo que el tamaño de una banda se interpola en escala semilogarítmica con las bandas de la
     escalera que la rodean (guías de laboratorio de Davidson College y Kenyon College; DNA
     electrophoresis, Wikipedia); deja de cumplirse con fragmentos muy grandes.
   Esta parte no es de tus clases: por eso se avisa y los descuentos asociados son leves.
   El dibujo es esquemático. */

const NOMBRES = ['Camila Rojas', 'Javiera Muñoz', 'Valentina Soto', 'Fernanda Díaz', 'Catalina Pérez',
  'Matías González', 'Benjamín Silva', 'Joaquín Contreras', 'Tomás Morales', 'Diego Araya',
  'Rosa Fuentes', 'Pedro Vargas', 'Elena Castro', 'Luis Reyes', 'Ana Espinoza', 'Jorge Tapia'];
const ri = (a, b) => Math.floor(a + Math.random() * (b - a + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

const ESCALERA = [100, 200, 300, 400, 500, 600, 700, 800, 900, 1000, 1200, 1500, 2000, 3000];
const LAMBDA_ECORI = [21.2, 7.4, 5.8, 5.6, 4.9, 3.5];

const yDe = s => 52 + (Math.log10(3500) - Math.log10(s)) / (Math.log10(3500) - Math.log10(80)) * 245;
const cercana = s => ESCALERA.reduce((m, v) => Math.abs(Math.log(s / v)) < Math.abs(Math.log(s / m)) ? v : m, ESCALERA[0]);

/* Tamaño al azar que no quede cerca del punto medio entre dos bandas de la escalera (para que la respuesta sea inequívoca). */
function tamanoClaro(min, max) {
  for (let i = 0; i < 500; i++) {
    const s = Math.round(Math.exp(Math.log(min) + Math.random() * (Math.log(max) - Math.log(min))));
    let ok = true;
    for (let k = 0; k < ESCALERA.length - 1; k++) {
      const a = ESCALERA[k], b = ESCALERA[k + 1];
      if (s >= a * 0.97 && s <= b * 1.03) { const mid = Math.sqrt(a * b), gap = Math.log(b / a); if (Math.abs(Math.log(s / mid)) < 0.22 * gap) ok = false; if (Math.abs(Math.log(s / a)) < 0.12 * gap || Math.abs(Math.log(s / b)) < 0.12 * gap) { /* casi sobre una banda: aceptable */ } }
    }
    if (ok && s > 110 && s < 2800) return s;
  }
  return 450;
}

function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function shufR(a, r) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

function nuevoCaso(modo) {
  const hombre = Math.random() < 0.5;
  const nombre = pick(NOMBRES.filter(n => hombre === /^(Matías|Benjamín|Joaquín|Tomás|Diego|Pedro|Luis|Jorge)/.test(n)));
  const pequenos = Math.random() < 0.5;
  const esperado = pequenos ? tamanoClaro(130, 380) : tamanoClaro(550, 1800);
  // 6 carriles de muestra: producto del tamaño esperado, banda de otro tamaño o sin banda.
  const tipos = shuffle(['prod', 'prod', 'otro', 'otro', 'vacio', pick(['prod', 'otro', 'vacio'])]);
  const carriles = tipos.map(t => {
    if (t === 'prod') return { tipo: 'prod', size: Math.round(esperado * (1 + (Math.random() - 0.5) * 0.04)) };
    if (t === 'otro') { let s; do { s = tamanoClaro(110, 2700); } while (Math.abs(Math.log(s / esperado)) < 0.35); return { tipo: 'otro', size: s }; }
    return { tipo: 'vacio' };
  });
  return { nombre, hombre, edad: ri(19, 80), pequenos, esperado, carriles, id: 'G-' + ri(10000, 99999), seed: ri(1, 2e9) };
}

/* ---- Dibujo del gel (esquemático) ---- */
function gelSVG(caso, hi, revelar) {
  return `<button type="button" class="btn btn-sm gelzoom" onclick="this.parentElement.classList.toggle('zoom')">🔍 Ampliar / reducir el gel</button>` + gelSVGraw(caso, hi, revelar);
}
function gelSVGraw(caso, hi, revelar) {
  const n = caso.carriles.length + 1, W = 340, x0 = 28, paso = (W - x0 - 8) / n, ancho = Math.min(28, paso - 8);
  let h = `<svg viewBox="0 0 ${W} 330" class="gelsvg"><defs><filter id="glow"><feGaussianBlur stdDeviation="1.4"/></filter></defs>
    <rect width="${W}" height="330" rx="10" fill="#12151C"/>`;
  const lane = i => x0 + i * paso + (paso - ancho) / 2;
  for (let i = 0; i < n; i++) h += `<rect x="${lane(i)}" y="28" width="${ancho}" height="12" rx="2" fill="#2A2F3A"/><text x="${lane(i) + ancho / 2}" y="20" font-size="10" text-anchor="middle" fill="${hi === i ? '#FFD76A' : '#9AA6B8'}" font-weight="${hi === i ? 800 : 600}">${i === 0 ? 'M' : i}</text>`;
  if (hi != null && hi >= 0) h += `<rect x="${lane(hi) - 3}" y="42" width="${ancho + 6}" height="278" fill="#FFD76A" opacity=".07"/>`;
  const banda = (i, s, op, extra) => `<rect x="${lane(i)}" y="${yDe(s) - 2.5}" width="${ancho}" height="5" rx="2.5" fill="#FF9A3C" opacity="${op}" filter="url(#glow)"/><rect x="${lane(i)}" y="${yDe(s) - 1.6}" width="${ancho}" height="3.2" rx="1.6" fill="#FFB866" opacity="${Math.min(1, op + .15)}"/>${extra || ''}`;
  ESCALERA.forEach(s => { h += banda(0, s, 0.45 + 0.4 * (Math.log10(s) - 2) / 1.5) + `<text x="${lane(0) - 3}" y="${yDe(s) + 3}" font-size="8" text-anchor="end" fill="#9AA6B8">${s}</text>`; });
  caso.carriles.forEach((c, k) => {
    const i = k + 1;
    if (c.tipo !== 'vacio') h += banda(i, c.size, 0.5 + 0.45 * (Math.log10(c.size) - 2) / 1.5, revelar ? `<text x="${lane(i) + ancho / 2}" y="${yDe(c.size) - 6}" font-size="8" text-anchor="middle" fill="#fff">${c.size}</text>` : '');
  });
  return h + `<text x="${W / 2}" y="326" font-size="9" text-anchor="middle" fill="#6C7788">(−) pocillos arriba · migración hacia abajo (+) · imagen esquemática</text></svg>`;
}

/* Distancia (mm) de una banda desde el pocillo, según la posición dibujada. */
const mmDe = size => Math.round((yDe(size) - 40) * 0.2 * 10) / 10;
function preguntaCurva(c) {
  const L = c.carriles.map((x, i) => ({ ...x, n: i + 1 })).filter(x => x.tipo !== 'vacio');
  const r = rng(c.seed + 11), s = L[Math.floor(r() * L.length)];
  const k = Math.max(0, Math.min(ESCALERA.length - 2, ESCALERA.findIndex((v, i) => i < ESCALERA.length - 1 && s.size >= v && s.size <= ESCALERA[i + 1])));
  const lo = ESCALERA[k], hi = ESCALERA[k + 1];
  const dl = mmDe(lo), dh = mmDe(hi), ds = mmDe(s.size);
  const logI = Math.pow(10, Math.log10(lo) + (ds - dl) / (dh - dl) * (Math.log10(hi) - Math.log10(lo)));
  const linI = lo + (ds - dl) / (dh - dl) * (hi - lo);
  const r10 = v => Math.round(v / 10) * 10;
  const correcto = r10(logI);
  const cand = new Map(); cand.set(correcto, true);
  [r10(linI), lo, hi, r10((lo + hi) / 2), r10(lo * 1.1), r10(hi * 0.9)].forEach(v => { if (!cand.has(v) && cand.size < 4) cand.set(v, false); });
  return {
    intro: `<div class="gelbox">${gelSVG(c, s.n, false)}</div><p>Distancias desde el pocillo: banda de ${lo} pb = <b>${dl} mm</b>; banda de ${hi} pb = <b>${dh} mm</b>; banda del carril ${s.n} = <b>${ds} mm</b>.</p>`,
    pregunta: `¿Qué tamaño aproximado tiene la banda del carril ${s.n}? (la distancia es lineal con el logaritmo del tamaño)`,
    options: shufR([...cand.entries()], r).map(([v, ok]) => ok ? { label: `~${v} pb`, ok: true } : { label: `~${v} pb`, ok: false, sev: 'menor', msg: `(Ampliación, fuente externa: guías de laboratorio de Davidson y Kenyon; DNA electrophoresis) La distancia migrada es aproximadamente lineal con el logaritmo del tamaño, no con el tamaño: al interpolar entre ${lo} y ${hi} pb con ${ds} mm resulta ~${correcto} pb (el tamaño real del carril es ~${s.size} pb).` }),
  };
}

export default {
  id: 'gel',
  titulo: 'Electroforesis en gel de agarosa',
  area: 'Genética molecular',
  minutos: '8–12 min',
  color: '#C77A1E',
  resumen: 'Prepara el gel y el tampón, carga y corre las muestras, visualiza el DNA con intercalante y UV, y estima el tamaño de las bandas con la escalera.',
  fuente: 'Clase de Manipulación de ácidos nucleicos y fraccionamiento electroforético (Dr. C. Palavecino, UCEN 2026), cuestionarios de la asignatura y libro de apoyo (Voet, Fundamentos de Bioquímica). Los pasos de condiciones de corrida, volumen de carga y curva patrón son una ampliación con fuentes externas al curso, avisada en pantalla. Dibujo esquemático.',
  ordenTxt: 'orden de electroforesis de productos de PCR',
  pasoResultado: 'leer',
  ESCALERA, LAMBDA_ECORI, gelSVG,

  resultadoHTML(ctx) {
    const c = ctx.caso;
    return `<div class="gelbox">${gelSVG(c, -1, true)}</div>
      <p class="small pad">Producto esperado: <b>${c.esperado} pb</b>. Tamaños reales de cada carril sobre las bandas; los carriles sin tamaño no tenían banda. La escalera es la de la clase (100 a 1000 pb de a 100, y 1200, 1500, 2000 y 3000 pb).</p>`;
  },

  teoria: [
    ['¿Cómo separa el gel?', 'La agarosa (polímero de galactosa) forma una trama que <b>retrasa más a las moléculas de mayor tamaño</b>. El DNA tiene <b>carga neta negativa</b> (esqueleto de fosfatos), así que migra hacia el polo positivo. Los fragmentos pequeños llegan más lejos.'],
    ['Preparar el gel', 'Se prepara agarosa en polvo a una concentración de <b>0,8 a 2 %</b> (lo más frecuente, <b>1 %</b>) disuelta en un <b>tampón con sales (TAE: Tris, acetato y EDTA)</b>, que son los electrolitos que conducen la corriente: <b>el agua destilada no conduce</b>. Al <b>aumentar la concentración de agarosa se favorece separar fragmentos pequeños</b>.'],
    ['Carga', 'Las muestras se mezclan con el <b>buffer de carga (glicerol y colorante)</b>. Se carga también una <b>escalera o marcador de tamaños</b> en un carril, para comparar. Las cámaras más usadas son las horizontales.'],
    ['Ver el DNA', 'El DNA no se ve con luz visible: hay que teñirlo. El <b>bromuro de etidio</b> es una molécula plana que se <b>intercala entre las bases</b> (mejor en doble hebra); <b>cadenas más largas intercalan más colorante y emiten con más intensidad</b>. Absorbe cerca de 300 nm y emite cerca de 580 nm (naranja). Se observa en un <b>transiluminador de luz UV</b>, un equipo con riesgo: <b>las micas protectoras son opacas al UV</b> pero dejan pasar la luz visible. Hay otros intercalantes (Sybr Green, Sybr Safe, Sybr Gold...).'],
    ['Leer el tamaño', 'Se compara la banda de cada muestra con las de la <b>escalera</b>: la banda de la muestra queda a la altura de la banda del marcador que tiene su mismo tamaño aproximado. En la figura de la clase la escalera marca 100, 200, ..., 1000, 1200, 1500, 2000 y 3000 pb.'],
    ['Del libro de apoyo (Voet)', 'Las moléculas con carga negativa migran hacia el ánodo (+); las más pequeñas se desplazan más rápido y llegan más lejos; el tamaño se determina comparando la movilidad con fragmentos de tamaño conocido. El DNA de más de unos pocos miles de pb se separa en agarosa; la electroforesis convencional se limita a DNA &lt; 100.000 pb (más grande migra con velocidad independiente del tamaño; el <b>campo pulsado</b> lo resuelve). La fluorescencia del etidio aumenta mucho al unirse al DNA (se detectan ~50 ng); el DNA de cadena simple y el RNA fluorescen menos.'],
    ['Ampliación (fuentes externas al curso)', '<b>Condiciones:</b> campo moderado (del orden de 1-5 V/cm) y parar cuando el frente del colorante llegó a ~2/3-3/4 del gel (<a href="https://www.addgene.org/protocols/gel-electrophoresis/" target="_blank" rel="noopener">Addgene</a>); volumen de carga uniforme y pocillos vacíos con agua o TE (<a href="https://documents.thermofisher.com/TFS-Assets/LSG/manuals/MAN0012738_Nondenaturing_Agarose_Gel_UG.pdf" target="_blank" rel="noopener">Thermo Fisher</a>). <b>Curva patrón:</b> la distancia migrada es ~lineal con el logaritmo del tamaño (<a href="https://bio.davidson.edu/Molecular/Protocols/molwt.html" target="_blank" rel="noopener">Davidson College</a>); se interpola entre las dos bandas de la escalera que rodean a la muestra.'],
    ['Digestión con enzimas de restricción', 'El DNA del bacteriófago λ digerido con <b>EcoRI</b> da fragmentos de 21,2; 7,4; 5,8; 5,6; 4,9 y 3,5 kb (5 sitios de corte en un DNA lineal dan 6 fragmentos); con <b>BamHI</b> da otro patrón. Distintas enzimas, distintos patrones de bandas.'],
  ],

  objetos: [
    { id: 'guantes', label: 'Guantes y bata', art: 'guantes' },
    { id: 'orden', label: 'Orden y muestras', art: 'informe' },
    { id: 'gel', label: 'Agarosa y tampón', art: 'inoculo' },
    { id: 'camara', label: 'Cámara de electroforesis', art: 'gel' },
    { id: 'uv', label: 'Transiluminador UV', art: 'transiluminador' },
    { id: 'lectura', label: 'Imagen del gel', art: 'tabla' },
  ],

  nuevoCaso,

  pasos: [
    {
      id: 'epp', obj: 'guantes', titulo: 'Ponerse guantes y bata',
      instruccion: 'Antes de manipular el gel y las muestras, ponte los elementos de protección personal.',
      pista: 'Se trabaja con muestras y con un intercalante de DNA.',
      skippable: true,
      omit: { sev: 'critico', msg: 'Manipulaste muestras y un intercalante de DNA sin guantes ni bata.' },
      widget: { type: 'tap', texto: 'Te pones la bata abrochada y guantes de procedimiento.', boton: 'Ponerme guantes y bata' },
    },
    {
      id: 'id', obj: 'orden', titulo: 'Rotular y registrar el orden de carga',
      instruccion: 'Antes de cargar, deja registrado qué muestra va en cada carril.',
      pista: 'Sin registro no puedes saber de quién es cada banda.',
      skippable: true,
      omit: { sev: 'critico', msg: 'No registraste el orden de carga de los carriles: no se puede saber a qué paciente corresponde cada banda.' },
      widget: {
        type: 'choice',
        intro: ctx => `<div class="orden"><div><b>Orden</b><br>${ctx.caso.nombre} · ${ctx.caso.edad} años<br>Código: <b>${ctx.caso.id}</b><br>Productos de PCR esperados: <b>${ctx.caso.esperado} pb</b></div><div><b>Carriles</b><br>1 a 6: muestras<br>M: escalera de tamaños</div></div>`,
        options: [
          { label: 'Anoto qué muestra va en cada carril y dejo la escalera en un carril conocido', ok: true },
          { label: 'Cargo en cualquier orden y después averiguo de quién es cada banda', ok: false, sev: 'critico', msg: 'El orden de carga se registra antes de cargar: si no, las bandas no se pueden atribuir a cada muestra.' },
        ],
      },
    },
    {
      id: 'agarosa', obj: 'gel', titulo: 'Concentración de agarosa',
      instruccion: 'Elige la concentración del gel para este análisis.',
      pista: 'El rango habitual es 0,8-2 %; más agarosa favorece separar fragmentos pequeños.',
      widget: {
        type: 'choice',
        intro: ctx => `<p>Se esperan productos de unos <b>${ctx.caso.esperado} pb</b> (${ctx.caso.pequenos ? 'fragmentos pequeños' : 'fragmentos de tamaño habitual'}).</p>`,
        options: ctx => ctx.caso.pequenos ? [
          { label: 'Una concentración alta dentro del rango, por ejemplo 2 %, que favorece separar fragmentos pequeños', ok: true },
          { label: 'La más baja del rango (0,8 %), porque es la que menos retrasa', ok: false, sev: 'mayor', msg: 'Al aumentar la concentración de agarosa se favorece la separación de fragmentos relativamente pequeños: para productos de ~' + ctx.caso.esperado + ' pb conviene una concentración alta del rango.' },
          { label: 'Un 5 % para retrasar mucho todo', ok: false, sev: 'menor', msg: 'Los geles de agarosa gelifican entre 0,8 y 2 %; 5 % está fuera del rango habitual.' },
        ] : [
          { label: 'Agarosa al 1 %, la concentración más frecuente (rango 0,8-2 %)', ok: true },
          { label: 'Agarosa al 0,05 %, para que migre más rápido', ok: false, sev: 'mayor', msg: 'Con tan poca agarosa el gel no gelifica bien: el rango de uso es 0,8-2 %, y lo más frecuente 1 %.' },
          { label: 'Agarosa al 5 %, para retrasar mucho las bandas', ok: false, sev: 'menor', msg: 'Los geles de agarosa gelifican entre 0,8 y 2 %; 5 % está fuera del rango habitual.' },
        ],
      },
    },
    {
      id: 'tampon', obj: 'gel', titulo: 'Disolver la agarosa',
      instruccion: 'Elige en qué líquido disuelves la agarosa y con qué corres el gel.',
      pista: 'Se necesitan sales que conduzcan la corriente.',
      widget: {
        type: 'choice',
        options: [
          { label: 'En tampón TAE (Tris, acetato y EDTA), que aporta los electrolitos', ok: true },
          { label: 'En agua destilada, porque es más pura', ok: false, sev: 'critico', msg: 'El agua destilada no conduce la corriente: la agarosa se disuelve en un tampón con sales (TAE) que funciona como electrolito.' },
          { label: 'En el buffer de carga, porque ya trae glicerol y colorante', ok: false, sev: 'mayor', msg: 'El buffer de carga (glicerol y colorante) se mezcla con las muestras; el gel y la cámara usan un tampón de corrida como el TAE.' },
        ],
      },
    },
    {
      id: 'cargar', obj: 'camara', titulo: 'Cargar las muestras',
      instruccion: 'Decide qué cargas en los pocillos.',
      pista: 'Las muestras llevan buffer de carga y hace falta un marcador de tamaños.',
      widget: {
        type: 'choice',
        options: [
          { label: 'Cada muestra mezclada con buffer de carga (glicerol y colorante) y la escalera de tamaños en su propio carril', ok: true },
          { label: 'Las muestras solas, sin buffer de carga, y sin escalera para ahorrar un pocillo', ok: false, sev: 'mayor', msg: 'Sin escalera no se puede estimar el tamaño de las bandas; y las muestras se cargan con buffer de carga (glicerol y colorante).' },
          { label: 'Las muestras con buffer de carga, pero sin escalera: el tamaño se adivina por la posición', ok: false, sev: 'mayor', msg: 'Sin un marcador de tamaños no hay con qué comparar: la escalera va en un carril del mismo gel.' },
        ],
      },
    },
    {
      id: 'volumen', obj: 'camara', titulo: 'Volumen de carga',
      instruccion: 'Decide cómo cargas los volúmenes en los pocillos. (Ampliación: fuente externa al curso.)',
      pista: 'Uniformidad entre carriles y pocillos vacíos.',
      widget: {
        type: 'choice',
        options: [
          { label: 'El mismo volumen en todos los carriles, sin burbujas, y los pocillos que queden vacíos con agua o TE', ok: true },
          { label: 'Cada muestra con el volumen que sobró, y dejar vacíos los pocillos sin usar', ok: false, sev: 'menor', msg: '(Ampliación, fuente externa: guía de Thermo Fisher) Para una buena separación se mantiene un volumen de muestra uniforme entre carriles, evitando burbujas, y los pocillos vacíos se llenan con agua o TE.' },
        ],
      },
    },
    {
      id: 'correr', obj: 'camara', titulo: 'Conectar y correr el gel',
      instruccion: 'Conecta la cámara: decide hacia dónde debe migrar el DNA.',
      pista: 'El DNA tiene carga neta negativa a pH fisiológico.',
      widget: {
        type: 'choice',
        options: [
          { label: 'Pocillos del lado del polo negativo, para que el DNA migre hacia el polo positivo', ok: true },
          { label: 'Pocillos del lado del polo positivo, para que el DNA migre hacia el negativo', ok: false, sev: 'critico', msg: 'El DNA tiene carga neta negativa (esqueleto de fosfatos): migra hacia el polo positivo. Si los pocillos están junto al positivo, el DNA sale del gel por el lado equivocado.' },
          { label: 'Da lo mismo cómo se conecte: el DNA migra igual', ok: false, sev: 'mayor', msg: 'La polaridad importa: el DNA, con carga negativa, migra hacia el polo positivo.' },
        ],
      },
    },
    {
      id: 'condiciones', obj: 'camara', titulo: 'Voltaje y duración de la corrida',
      instruccion: 'Define las condiciones de la corrida. (Ampliación: fuente externa al curso.)',
      pista: 'Un voltaje moderado y parar antes de que las bandas salgan del gel.',
      widget: {
        type: 'choice',
        options: [
          { label: 'Voltaje moderado (del orden de 1-5 V/cm entre electrodos) y detener la corrida cuando el frente del colorante llegó a unos 2/3-3/4 del gel', ok: true },
          { label: 'El máximo voltaje del equipo, para terminar rápido, y dejarlo corriendo sin vigilar', ok: false, sev: 'menor', msg: '(Ampliación, fuente externa: Addgene, Thermo Fisher, PMC4021863) Un voltaje muy alto calienta el gel y deforma las bandas; se corre con un campo moderado y se detiene cuando el frente del colorante llegó a ~2/3-3/4 del gel, antes de que salgan las bandas pequeñas.' },
          { label: 'Una hora fija sin mirar el colorante, porque el tiempo no depende del gel', ok: false, sev: 'menor', msg: '(Ampliación, fuente externa) El tiempo depende del voltaje y de la concentración del gel: se controla con el frente del colorante (~2/3-3/4 del gel).' },
        ],
      },
    },
    {
      id: 'uv', obj: 'uv', titulo: 'Seguridad en el transiluminador',
      instruccion: 'Antes de encender la luz UV, define cómo te proteges.',
      pista: 'El transiluminador tiene tubos de luz UV.',
      widget: {
        type: 'choice',
        options: [
          { label: 'Usar la mica protectora, opaca al UV, y observar a través de ella (o con la cubierta cerrada)', ok: true },
          { label: 'Mirar directo el gel sin protección, solo un momento', ok: false, sev: 'critico', msg: 'El transiluminador tiene tubos de luz UV y es un equipo con riesgo: las micas protectoras son opacas al UV y permiten ver con luz visible.' },
          { label: 'Apagar las luces de la sala y mirar el gel sin mica para ver mejor', ok: false, sev: 'critico', msg: 'Apagar la luz no protege del UV del equipo: se usa la mica protectora (opaca al UV).' },
        ],
      },
    },
    {
      id: 'tenir', obj: 'uv', titulo: 'Visualizar el DNA',
      instruccion: 'Elige cómo haces visible el DNA del gel.',
      pista: 'El DNA no se observa con luz visible.',
      widget: {
        type: 'choice',
        options: [
          { label: 'Teñir con un intercalante fluorescente (p. ej. bromuro de etidio) y observarlo con luz UV: emite en naranja', ok: true },
          { label: 'Mirar el gel con luz visible: el DNA se ve solo', ok: false, sev: 'mayor', msg: 'El DNA no se observa en el rango de la luz visible: hay que pintarlo (intercalante fluorescente) y verlo con UV.' },
          { label: 'Teñir con un colorante que no se une al DNA', ok: false, sev: 'mayor', msg: 'El intercalante debe unirse al DNA: el bromuro de etidio se intercala entre las bases (mejor en doble hebra) y emite fluorescencia.' },
        ],
      },
    },
    {
      id: 'leer', obj: 'lectura', titulo: 'Leer los tamaños en el gel',
      instruccion: 'Compara las bandas de cada carril con la escalera.',
      pista: 'Las bandas más pequeñas migran más lejos.',
      widget: {
        type: 'quiz',
        preguntas: ctx => {
          const c = ctx.caso, lanes = c.carriles.map((x, i) => ({ ...x, n: i + 1 })).filter(x => x.tipo !== 'vacio');
          const r = rng(c.seed), elegidos = shufR(lanes, r).slice(0, 3);
          return elegidos.map(L => () => {
            const real = cercana(L.size), idx = ESCALERA.indexOf(real);
            const vec = [idx - 2, idx - 1, idx, idx + 1, idx + 2].filter(k => k >= 0 && k < ESCALERA.length).map(k => ESCALERA[k]);
            const ops = shufR(vec, r).slice(0, 4); if (!ops.includes(real)) ops[0] = real;
            return {
              intro: `<div class="gelbox">${gelSVG(c, L.n, false)}</div>`,
              pregunta: `La banda del carril ${L.n} queda a la altura de la banda de la escalera de…`,
              options: Array.from(new Set(ops)).map(v => v === real ? { label: `${v} pb`, ok: true } : { label: `${v} pb`, ok: false, sev: 'menor', msg: `La banda del carril ${L.n} es la más cercana a la de ${real} pb de la escalera (tamaño ~${L.size} pb, no ${v}).` }),
            };
          });
        },
      },
    },
    {
      id: 'curva', obj: 'lectura', titulo: 'Curva patrón: tamaño por interpolación',
      instruccion: 'Con las distancias medidas, estima el tamaño de una banda interpolando entre dos bandas de la escalera. (Ampliación: fuente externa al curso.)',
      pista: 'La distancia migrada es lineal con el logaritmo del tamaño, no con el tamaño.',
      widget: { type: 'quiz', preguntas: ctx => [() => preguntaCurva(ctx.caso)] },
    },
    {
      id: 'informe', obj: 'lectura', titulo: 'Interpretar el gel',
      instruccion: 'Decide qué carriles tienen el producto esperado y responde sobre la intensidad y la digestión con EcoRI.',
      pista: 'Producto esperado: mira el tamaño de cada banda.',
      widget: {
        type: 'quiz',
        preguntas: ctx => [
          () => {
            const c = ctx.caso, r2 = rng(c.seed + 7), buenos = c.carriles.map((x, i) => x.tipo === 'prod' ? i + 1 : 0).filter(Boolean);
            const todos = [1, 2, 3, 4, 5, 6];
            const set = a => a.length ? 'Carriles ' + a.join(', ') : 'Ningún carril';
            const cand = new Map(); cand.set(set(buenos), true);
            let tries = 0;
            while (cand.size < 4 && tries++ < 200) { const alt = todos.filter(k => r2() < 0.5); const lbl = set(alt); if (!cand.has(lbl)) cand.set(lbl, false); }
            return {
              intro: `<div class="gelbox">${gelSVG(c, -1, false)}</div><p>El producto de PCR esperado mide <b>${c.esperado} pb</b>.</p>`,
              pregunta: '¿En qué carriles hay una banda del tamaño esperado?',
              options: shufR([...cand.entries()], r2).map(([l, ok]) => ok ? { label: l, ok: true } : { label: l, ok: false, sev: 'mayor', msg: `Las bandas del tamaño esperado (~${c.esperado} pb) están en: ${set(buenos).toLowerCase()}. Un carril sin banda no tiene producto, y una banda de otro tamaño no es el producto buscado.` }),
            };
          },
          () => ({
            pregunta: 'Cargaste igual cantidad de masa de un fragmento largo y de uno corto. ¿Por qué la banda del largo se ve más intensa?',
            options: [
              { label: 'Las cadenas más largas intercalan más colorante y emiten con mayor intensidad', ok: true },
              { label: 'Porque migra más lejos y se concentra', ok: false, sev: 'menor', msg: 'Las cadenas más largas de DNA intercalan más colorante (bromuro de etidio) y por eso emiten con mayor intensidad; los fragmentos largos migran menos, no más.' },
              { label: 'Porque el bromuro de etidio solo se une a los fragmentos largos', ok: false, sev: 'menor', msg: 'El intercalante se une al DNA de cualquier tamaño (mejor en doble hebra); lo que cambia es cuánto colorante intercala cada cadena.' },
            ],
          }),
          () => ({
            pregunta: 'En un gel de agarosa convencional, ¿qué ocurre con fragmentos de DNA de mucho más de 100.000 pb?',
            options: [
              { label: 'Migran a una velocidad independiente de su tamaño; para separarlos se usa electroforesis de campo pulsado', ok: true },
              { label: 'Migran más lento cuanto más grandes sean, y se separan igual de bien', ok: false, sev: 'menor', msg: 'Según el libro de apoyo (Voet), la electroforesis convencional queda limitada a DNA < 100.000 pb: las moléculas más grandes se mueven a una velocidad independiente de su tamaño; el campo pulsado (PFGE) permite separarlas.' },
              { label: 'No entran al gel porque la agarosa solo separa proteínas', ok: false, sev: 'menor', msg: 'La agarosa sí separa DNA grande (el DNA de más de unos pocos miles de pb se separa en agarosa, no en poliacrilamida); lo que ocurre es que sobre ~100.000 pb la velocidad deja de depender del tamaño.' },
            ],
          }),
          () => ({
            intro: '<p>El DNA lineal del bacteriófago λ se digirió con <b>EcoRI</b> y se obtuvieron fragmentos de 21,2; 7,4; 5,8; 5,6; 4,9 y 3,5 kb.</p>',
            pregunta: '¿Qué fragmento llega más lejos en el gel?',
            options: [
              { label: 'El de 3,5 kb', ok: true },
              { label: 'El de 21,2 kb', ok: false, sev: 'mayor', msg: 'El gel retrasa más a las moléculas de mayor tamaño: el fragmento más pequeño (3,5 kb) es el que llega más lejos; el de 21,2 kb queda más cerca de los pocillos.' },
              { label: 'El de 7,4 kb', ok: false, sev: 'mayor', msg: 'Llega más lejos el más pequeño (3,5 kb), porque la trama del gel retrasa más a los fragmentos mayores.' },
            ],
          }),
        ],
      },
    },
  ],
};
