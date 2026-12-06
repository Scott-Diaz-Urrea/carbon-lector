/* Práctica: Orina completa y sedimento urinario. Química Diagnóstica.

   Fuente (aula, Química Diagnóstica 2026-1): ISP, Departamento Laboratorio Biomédico Nacional y de Referencia,
   "Recomendaciones para el análisis de orina y sedimento urinario":
   - Preanalítica: identificar con nombre y RUT; analizar dentro de 2 h o refrigerar a 2-8 °C hasta 24 h (pueden precipitar uratos y
     fosfatos); atemperar a temperatura ambiente antes de analizar.
   - Examen químico con tira reactiva (lectura visual, sin centrifugar): referencias de pH (4,8-7,4; 5,5-6,5 primera orina), proteínas
     (< 10 mg/dL), glucosa (< 30 mg/dL), cetonas (< 5 mg/dL), bilirrubina (< 0,2 mg/dL), urobilinógeno (< 1 mg/dL), nitritos (negativo),
     leucocitos (< 10/µL), sangre (0-3 eritrocitos/µL) y densidad (1.016-1.022). Control de calidad interno cada 24 h con control de
     matriz parecida a la orina (no agua destilada) y no informar pacientes hasta verificarlo.
   - Sedimento: 10-12 mL de orina homogeneizada a temperatura ambiente, tubo cónico con tapa, 5 min a 400 g (RCF = 1,118 × 10⁻⁵ × r × N²),
     aspirar el sobrenadante dejando 0,5 mL (no invertir), resuspender suave (no vórtex), cámara o portaobjetos y cubreobjetos limpios.
     Ejemplo de estandarización del documento: 10 mL → 0,5 mL, 20 µL bajo un cubreobjetos de 24 × 24 mm, campo de 40× de 0,5 mm de
     diámetro: 1 elemento por campo = 6,02 elementos/µL (ej.: 4 leucocitos/campo = 24/µL). Examinar a 10× (cilindros) y a 40×
     (leucocitos, eritrocitos, cristales), al menos 10 campos, y relacionar con la tira (bacterias-nitritos, eritrocitos-sangre,
     cristales-pH, cilindros-proteínas).
   - Referencias del sedimento: eritrocitos < 5/µL o 0-3 por campo (40×), leucocitos < 10/µL o 0-5 por campo (40×), cilindros
     negativo o 0-2 hialinos por campo (10×), cristales negativo.
   Los casos, las lecturas de la tira y los recuentos los genera la app. El patrón por caso (infección urinaria, hematuria con proteinuria
   y cilindros, descompensación metabólica, ictericia) sigue las tres categorías del documento (renal/urogenital, metabólica, hepática y
   hemolítica); el documento no trae un listado de colores por causa más allá de bilirrubina (ámbar) y hematíes (rojo turbio). */

const r = (a, b) => a + Math.random() * (b - a);
const ri = (a, b) => Math.floor(r(a, b + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const fx = (v, d = 1) => (Math.round(v * 10 ** d) / 10 ** d).toString().replace('.', ',');
const opt = (label, ok, msg, sev = 'mayor') => ok ? { label, ok: true } : { label, ok: false, sev, msg };
const NOMBRES = ['Camila Rojas', 'Javiera Muñoz', 'Valentina Soto', 'Fernanda Díaz', 'Catalina Pérez', 'Matías González', 'Benjamín Silva', 'Joaquín Contreras', 'Tomás Morales', 'Diego Araya', 'Rosa Fuentes', 'Pedro Vargas', 'Elena Castro', 'Luis Reyes', 'Ana Espinoza', 'Jorge Tapia'];

const PATRON = {
  normal: 'Orina normal: sin alteraciones relevantes',
  itu: 'Hallazgos de infección urinaria (nitritos y leucocitos positivos con bacterias y leucocituria)',
  glomerular: 'Hematuria con proteinuria y cilindros eritrocitarios (compromiso renal)',
  metabolico: 'Glucosuria y cetonuria con densidad alta (descompensación metabólica)',
  hepatico: 'Bilirrubinuria y urobilinógeno aumentado (patología hepática o hemolítica)',
};

function nuevoCaso(modo) {
  const sexo = Math.random() < 0.5 ? 'M' : 'F';
  const nombre = pick(NOMBRES.filter(n => (sexo === 'M') === /^(Matías|Benjamín|Joaquín|Tomás|Diego|Pedro|Luis|Jorge)/.test(n)));
  const tipo = pick(['normal', 'normal', 'itu', 'glomerular', 'metabolico', 'hepatico']);
  const id = 'O-' + ri(10000, 99999), mismatch = modo !== 'guiado' && Math.random() < 0.08;
  const edad = ri(18, 75);
  // conservación de la muestra
  let cons = 'fresca';
  if (modo !== 'guiado') cons = pick(['fresca', 'fresca', 'refri', 'tarde']);
  const horas = cons === 'fresca' ? ri(0, 1) : cons === 'refri' ? ri(6, 22) : ri(3, 6);
  // tira: [nombre, valor, alterado, referencia]
  const S = (n, v, alt, ref) => ({ n, v, alt, ref });
  const ph = tipo === 'itu' ? fx(r(7.5, 8.5), 1) : tipo === 'metabolico' ? fx(r(5, 5.5), 1) : fx(r(5.5, 6.5), 1);
  const phn = parseFloat(ph.replace(',', '.'));
  const tira = [
    S('pH', ph, phn < 4.8 || phn > 7.4, '4,8–7,4'),
    S('Proteínas', tipo === 'glomerular' ? '100 mg/dL (2+)' : tipo === 'itu' ? 'trazas' : 'negativo', tipo === 'glomerular' || tipo === 'itu', 'negativo (< 10 mg/dL)'),
    S('Glucosa', tipo === 'metabolico' ? '500 mg/dL (3+)' : 'negativo', tipo === 'metabolico', 'negativa (< 30 mg/dL)'),
    S('Cetonas', tipo === 'metabolico' ? '40 mg/dL (2+)' : 'negativo', tipo === 'metabolico', 'negativo (< 5 mg/dL)'),
    S('Bilirrubina', tipo === 'hepatico' ? '2 mg/dL (2+)' : 'negativo', tipo === 'hepatico', 'negativa (< 0,2 mg/dL)'),
    S('Urobilinógeno', tipo === 'hepatico' ? '4 mg/dL' : 'normal', tipo === 'hepatico', 'negativo (< 1 mg/dL)'),
    S('Nitritos', tipo === 'itu' ? 'positivo' : 'negativo', tipo === 'itu', 'negativo'),
    S('Leucocitos', tipo === 'itu' ? '125 /µL (3+)' : 'negativo', tipo === 'itu', 'negativo (< 10/µL)'),
    S('Sangre', tipo === 'glomerular' ? '200 /µL (3+)' : tipo === 'itu' ? '25 /µL (trazas)' : 'negativo', tipo === 'glomerular' || tipo === 'itu', 'negativa (0–3 eritrocitos/µL)'),
    S('Densidad', tipo === 'metabolico' ? '1.034' : fx(1 + ri(1016, 1022) / 1000, 3).replace(',', '.').replace('.', '.'), tipo === 'metabolico', '1.016–1.022'),
  ];
  const dens = tira[9]; if (tipo !== 'metabolico') dens.v = String(ri(1016, 1022)).replace(/^(\d)(\d{3})$/, '$1.$2');
  // color y aspecto
  const color = tipo === 'hepatico' ? 'ámbar' : tipo === 'glomerular' ? 'rojo turbio' : 'amarillo';
  const aspecto = tipo === 'itu' ? 'turbio' : tipo === 'glomerular' ? 'turbio' : 'límpido';
  // sedimento
  const sed = {
    leuC: tipo === 'itu' ? ri(20, 45) : ri(0, 3), eriC: tipo === 'glomerular' ? ri(18, 40) : ri(0, 2),
    cil: tipo === 'glomerular' ? ri(3, 6) : 0, cilTipo: tipo === 'glomerular' ? 'eritrocitarios' : 'ninguno',
    bact: tipo === 'itu' ? 'abundantes' : 'no se observan', crist: tipo === 'metabolico' ? 'no se observan' : 'no se observan',
  };
  // centrifuga y conversión
  const rad = pick([8, 10, 12, 14, 16]);
  const campoDe = tipo === 'glomerular' ? 'eritrocitos' : 'leucocitos';
  const n = campoDe === 'eritrocitos' ? sed.eriC : tipo === 'itu' ? sed.leuC : ri(2, 4);
  const alt0 = tira.map((t, i) => i).filter(i => tira[i].alt), nor0 = tira.map((t, i) => i).filter(i => !tira[i].alt);
  const tiraSel = [...new Set([pick(alt0.length ? alt0 : nor0), pick(nor0), ri(0, tira.length - 1)])];
  const cci = modo !== 'guiado' && Math.random() < 0.25 ? 'fuera' : 'ok';
  return { sexo, nombre, tipo, id, idTubo: mismatch ? 'O-' + ri(10000, 99999) : id, mismatch, edad, cons, horas, tira, color, aspecto, sed, rad, campoDe, n, cci, tiraSel };
}
const rpm400 = c => Math.sqrt(400 / (1.118e-5 * c.rad));
const orden = ctx => `<div class="orden"><div><b>Orden médica</b><br>${ctx.caso.nombre} · ${ctx.caso.edad} años<br>Código: <b>${ctx.caso.id}</b><br>Orina completa y sedimento</div>
  <div><b>Etiqueta del frasco</b><br>${ctx.caso.nombre}<br>Código: <b>${ctx.caso.idTubo}</b></div></div>`;
const tablaTira = c => `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Parámetro</th><th>Lectura</th></tr></thead><tbody>${c.tira.map(t => `<tr><td>${t.n}</td><td><b>${t.v}</b></td></tr>`).join('')}</tbody></table></div>`;

export default {
  id: 'orina', titulo: 'Orina completa y sedimento', area: 'Química Diagnóstica', minutos: '14–18 min', color: '#D4A017',
  resumen: 'Conservación de la muestra, examen físico, tira reactiva con control de calidad, sedimento (centrifugación, conversión a células por µL) e interpretación según las tres categorías del ISP.',
  fuente: 'ISP: Recomendaciones para el análisis de orina y sedimento urinario (Química Diagnóstica 2026).',
  ordenTxt: 'orden de orina completa', pasoResultado: 'patron',
  PATRON,

  resultadoHTML(ctx) {
    const c = ctx.caso;
    return `<div class="tbl-wrap"><table class="tbl"><tbody>
      <tr><td>Examen físico</td><td>${c.color}, ${c.aspecto}</td></tr>
      ${c.tira.filter(t => t.alt).map(t => `<tr><td>${t.n}</td><td>${t.v} (ref. ${t.ref})</td></tr>`).join('') || '<tr><td>Examen químico</td><td>Sin alteraciones</td></tr>'}
      <tr><td>Sedimento</td><td>Leucocitos ${c.sed.leuC}/campo · Eritrocitos ${c.sed.eriC}/campo · Cilindros ${c.sed.cil}/campo 10× (${c.sed.cilTipo}) · Bacterias ${c.sed.bact}</td></tr>
      <tr><td>Patrón</td><td>${PATRON[c.tipo]}</td></tr></tbody></table></div>`;
  },

  teoria: [
    ['Preanalítica', 'Identifica con <b>nombre y RUT</b>. Analiza en <b>2 horas</b> o refrigera a <b>2–8 °C hasta 24 h</b> (pueden precipitar uratos y fosfatos). Atempera a temperatura ambiente antes de procesar.'],
    ['Tira reactiva', 'Se sumerge brevemente en orina <b>sin centrifugar</b>, se escurre y se lee en el tiempo del fabricante. Controles cada 24 h, con matriz parecida a la orina (<b>nunca agua destilada</b>); no se informan pacientes hasta verificar el control.'],
    ['Referencias de la tira', 'pH 4,8–7,4 · proteínas < 10 mg/dL · glucosa < 30 mg/dL · cetonas < 5 mg/dL · bilirrubina < 0,2 mg/dL · urobilinógeno < 1 mg/dL · nitritos negativo · leucocitos < 10/µL · sangre 0–3 eritrocitos/µL · densidad 1.016–1.022.'],
    ['Sedimento', '10–12 mL, tubo cónico con tapa, <b>5 min a 400 g</b> (RCF = 1,118 × 10⁻⁵ × r × rpm²). Aspirar dejando <b>0,5 mL</b>, resuspender suave (sin vórtex). Referencias: eritrocitos 0–3/campo 40×, leucocitos 0–5/campo 40×, cilindros 0–2 hialinos/campo 10×, cristales negativos.'],
    ['Relaciones', 'Bacterias–nitritos · eritrocitos–sangre · cristales–pH · cilindros–proteínas. Con el método estandarizado del documento, <b>1 elemento por campo de 40× = 6,02/µL</b>.'],
  ],

  objetos: [
    { id: 'guantes', label: 'Guantes y bata', art: 'guantes' },
    { id: 'frasco', label: 'Frasco de orina', art: 'tubo' },
    { id: 'tira', label: 'Tira reactiva', art: 'papel' },
    { id: 'centri', label: 'Centrífuga', art: 'centrifuga' },
    { id: 'micro', label: 'Microscopio', art: 'microscopio' },
    { id: 'informe', label: 'Informe', art: 'informe' },
    { id: 'desecho', label: 'Desechos', art: 'desecho' },
  ],

  nuevoCaso,

  pasos: [
    { id: 'epp', obj: 'guantes', titulo: 'Ponerse guantes y bata', instruccion: 'Toda muestra es potencialmente infecciosa.', pista: 'El ISP pide protección personal para evitar exposición biológica.', skippable: true,
      omit: { sev: 'critico', msg: 'Trabajaste sin protección: todas las muestras de orina se consideran potencialmente infecciosas.' },
      widget: { type: 'tap', texto: 'Te pones la bata abrochada y guantes.', boton: 'Ponerme la protección' } },
    { id: 'id', obj: 'frasco', titulo: 'Verificar identificación', instruccion: 'Compara el frasco con la orden (nombre y código).', pista: 'Nombre y código deben coincidir.', skippable: true,
      omit: { sev: 'critico', msg: 'No verificaste la identificación de la muestra.' },
      widget: { type: 'choice', intro: ctx => orden(ctx), options: ctx => ctx.caso.mismatch ? [{ label: 'Los códigos no coinciden: no procesar y pedir nueva muestra', ok: true, end: 'Rechazaste correctamente una muestra mal identificada.' }, opt('Coincide el nombre: seguir', false, 'El código del frasco no coincide con el de la orden.', 'critico')] : [{ label: 'Coinciden: continuar', ok: true }, opt('No hace falta revisar', false, 'La identificación siempre se verifica.', 'critico')] } },
    { id: 'cons', obj: 'frasco', titulo: 'Condición de la muestra', instruccion: 'Decide si la muestra sirve según su tiempo y conservación.', pista: 'Dentro de 2 h, o refrigerada a 2–8 °C hasta 24 h.',
      widget: { type: 'choice', intro: ctx => `<p>${ctx.caso.cons === 'fresca' ? `Recolectada hace <b>${ctx.caso.horas} h</b>, a temperatura ambiente.` : ctx.caso.cons === 'refri' ? `Refrigerada a 2–8 °C desde hace <b>${ctx.caso.horas} h</b>.` : `Recolectada hace <b>${ctx.caso.horas} h</b> y dejada a temperatura ambiente, sin conservante.`}</p>`,
        options: ctx => ctx.caso.cons === 'fresca' ? [{ label: 'Sirve: procesar de inmediato', ok: true }, opt('Rechazar la muestra', false, 'Dentro de 2 h la muestra es válida.', 'menor')]
          : ctx.caso.cons === 'refri' ? [{ label: 'Sirve: atemperar a temperatura ambiente antes de procesar (puede haber precipitado uratos o fosfatos)', ok: true }, opt('Procesarla directamente fría', false, 'Se debe llevar a temperatura ambiente antes de analizar.'), opt('Rechazar la muestra', false, 'Refrigerada a 2–8 °C la orina se acepta hasta 24 h.', 'menor')]
            : [{ label: 'Rechazar y pedir una nueva muestra: pasaron más de 2 h sin refrigerar ni conservante', ok: true, end: 'Rechazaste correctamente una muestra con demora a temperatura ambiente.' }, opt('Procesarla igual', false, 'Pasadas 2 h a temperatura ambiente sin conservante, los elementos formes y las bacterias se alteran: no se procesa.', 'critico'), opt('Refrigerarla ahora y procesar mañana', false, 'La refrigeración debe hacerse dentro de las 2 horas, no después.', 'mayor')] } },
    { id: 'fisico', obj: 'frasco', titulo: 'Examen físico', instruccion: 'Observa el color y el aspecto e interprétalos.', pista: 'Ámbar sugiere bilirrubina; rojo turbio, hematíes.',
      widget: { type: 'choice', intro: ctx => `<p>Color: <b>${ctx.caso.color}</b> · Aspecto: <b>${ctx.caso.aspecto}</b>.</p>`,
        options: ctx => { const t = ctx.caso.tipo; const L = { b: 'Color ámbar: sugiere bilirrubina; confirmar con la tira', h: 'Color rojo turbio: sugiere hematíes; confirmar con la tira y el sedimento', n: 'Sin color anormal: continuar con la tira y el sedimento' };
          const ok = t === 'hepatico' ? 'b' : t === 'glomerular' ? 'h' : 'n';
          const msg = { b: 'Una orina ámbar orienta a bilirrubina.', h: 'Una orina rojo turbia orienta a presencia de hematíes.', n: 'El color amarillo no orienta a un pigmento anormal.' }[ok];
          return Object.keys(L).map(k => opt(L[k], k === ok, msg + (ctx.caso.aspecto === 'turbio' && k === 'n' ? ' El aspecto turbio se confirma luego con tira y sedimento.' : ''), 'menor')); } } },
    { id: 'cci', obj: 'tira', titulo: 'Control de calidad de la tira', instruccion: 'Revisa el control del día antes de leer pacientes.', pista: 'No se informan pacientes hasta verificar el control.',
      widget: { type: 'choice', intro: ctx => `<p>Control de matriz de orina (nivel normal y patológico): ${ctx.caso.cci === 'ok' ? '<b>dentro de los límites</b>.' : '<b>fuera de los límites</b> en uno de los parámetros.'}</p>`,
        options: ctx => ctx.caso.cci === 'ok' ? [{ label: 'Continuar con la lectura de pacientes', ok: true }, opt('Repetir el control con agua destilada', false, 'El agua destilada no sirve como control negativo: las reacciones están diseñadas para concentraciones iónicas parecidas a la orina.', 'menor')]
          : [{ label: 'No informar pacientes: preparar un nuevo frasco de control y repetir; si persiste, abrir otro frasco de tiras o lote y avisar a la jefatura', ok: true }, opt('Informar los pacientes y anotar la desviación', false, 'Los resultados de pacientes no se informan hasta verificar el control interno.', 'critico'), opt('Usar agua destilada como control negativo', false, 'El agua destilada no es un control válido para tiras de orina.', 'mayor')] } },
    { id: 'tira', obj: 'tira', titulo: 'Leer la tira reactiva', instruccion: 'Compara cada parámetro con su intervalo de referencia.', pista: 'Usa los intervalos del ISP (pH, proteínas, glucosa, cetonas, nitritos, leucocitos, sangre, densidad).',
      widget: { type: 'quiz', preguntas: ctx => {
        const c = ctx.caso, pr = c.tiraSel.map(i => c.tira[i]);
        return pr.map(t => () => ({ intro: `<p>${t.n}: <b>${t.v}</b>. Intervalo de referencia: <b>${t.ref}</b>.</p>`, pregunta: `¿Cómo es la lectura de ${t.n.toLowerCase()}?`,
          options: [opt('Dentro del intervalo', !t.alt, `${t.n} ${t.v} frente a ${t.ref}: está alterado.`), opt('Alterado', t.alt, `${t.n} ${t.v} está dentro del intervalo de referencia (${t.ref}).`)] })); } } },
    { id: 'rpm', obj: 'centri', titulo: 'Velocidad de la centrífuga', instruccion: 'Calcula las rpm necesarias para llegar a 400 g con el radio del rotor.', pista: 'RCF = 1,118 × 10⁻⁵ × r × rpm²; despeja rpm.',
      widget: { type: 'calc', guardar: 'rRpm', etiqueta: 'rpm', ejemplo: 'p. ej. 1700', tol: 0.015, tolAbs: 15,
        info: (ctx, g) => `<div class="orden"><div>Radio del rotor: <b>${ctx.caso.rad} cm</b><br>Objetivo: <b>400 g</b>${g ? '<br><small>rpm = √(400 / (1,118×10⁻⁵ × r))</small>' : ''}</div></div>`,
        esperado: ctx => rpm400(ctx.caso), explica: ctx => `√(400 / (1,118×10⁻⁵ × ${ctx.caso.rad})) = ${Math.round(rpm400(ctx.caso))} rpm.` } },
    { id: 'centrif', obj: 'centri', titulo: 'Condiciones de centrifugación', instruccion: 'Elige volumen, tubo, tiempo y fuerza.', pista: '10–12 mL, tubo cónico con tapa, 5 min a 400 g.',
      widget: { type: 'choice', intro: () => '<p>Orina bien homogeneizada y a temperatura ambiente.</p>',
        options: () => [{ label: '10–12 mL en tubo cónico con tapa, 5 minutos a 400 g', ok: true },
          opt('2 mL en tubo con fondo redondo, 1 minuto a 3.000 g', false, 'Se recomienda 10–12 mL, tubo cónico (separa mejor el sedimento) con tapa, 5 min a 400 g; más fuerza daña los elementos formes.'),
          opt('10–12 mL, sin tapar el tubo, 5 minutos a 400 g', false, 'Se centrifuga tapado para evitar derrames y aerosoles.', 'critico')] } },
    { id: 'sobrenad', obj: 'centri', titulo: 'Sobrenadante y resuspensión', instruccion: 'Prepara el sedimento para observar.', pista: 'Aspirar dejando 0,5 mL; no invertir ni usar vórtex.',
      widget: { type: 'choice', intro: () => '<p>Terminó la centrifugación.</p>',
        options: () => [{ label: 'Aspirar el sobrenadante dejando 0,5 mL y resuspender suavemente con pipeta o golpecitos', ok: true },
          opt('Eliminar el sobrenadante invirtiendo el tubo y agitar en vórtex', false, 'Invertir el tubo pierde sedimento y el vórtex altera los elementos formes: se aspira dejando 0,5 mL y se resuspende suavemente.'),
          opt('Aspirar casi todo y observar lo que queda', false, 'Debe quedar un volumen fijo de 0,5 mL para que el recuento sea comparable.', 'menor')] } },
    { id: 'cuenta', obj: 'micro', titulo: 'Observar y convertir a elementos por µL', instruccion: 'Con el método estandarizado, convierte el promedio por campo de 40× a elementos/µL.', pista: '1 elemento por campo de 40× = 6,02/µL.',
      widget: { type: 'calc', guardar: 'rCuenta', etiqueta: c => `${c.campoDe} /µL`, ejemplo: 'p. ej. 24', tol: 0.02, tolAbs: 0.5,
        info: (ctx, g) => `<div class="orden"><div>Promedio de 10 campos a 40×: <b>${ctx.caso.n}</b> ${ctx.caso.campoDe} por campo<br><small>10 mL → 0,5 mL; 20 µL bajo cubreobjetos de 24 × 24 mm${g ? '; × 6,02' : ''}</small></div></div>`,
        esperado: ctx => ctx.caso.n * 6.02, explica: ctx => `${ctx.caso.n} × 6,02 = ${fx(ctx.caso.n * 6.02, 1)} ${ctx.caso.campoDe}/µL.` } },
    { id: 'sed', obj: 'micro', titulo: 'Interpretar el sedimento', instruccion: 'Compara con las referencias y relaciona con la tira.', pista: 'Eritrocitos 0–3, leucocitos 0–5 por campo 40×; cilindros 0–2 hialinos por campo 10×.',
      widget: { type: 'quiz', preguntas: [
        ctx => { const s = ctx.caso.sed, k = s.leuC > 5, m = `Con ${s.leuC} leucocitos por campo y una referencia de 0–5, están ${k ? 'aumentados' : 'dentro del intervalo'}.`;
          return { intro: `<p>Leucocitos: <b>${s.leuC}</b> por campo (40×).</p>`, pregunta: '¿Cómo están los leucocitos?', options: [opt('Dentro del intervalo', !k, m), opt('Aumentados', k, m)] }; },
        ctx => { const s = ctx.caso.sed, k = s.eriC > 3, m = `Con ${s.eriC} eritrocitos por campo y una referencia de 0–3, están ${k ? 'aumentados' : 'dentro del intervalo'}.`;
          return { intro: `<p>Eritrocitos: <b>${s.eriC}</b> por campo (40×).</p>`, pregunta: '¿Cómo están los eritrocitos?', options: [opt('Dentro del intervalo', !k, m), opt('Aumentados', k, m)] }; },
        ctx => { const s = ctx.caso.sed, k = s.cil > 2 || s.cilTipo !== 'ninguno', m = `Se contaron ${s.cil} cilindros por campo (10×) ${s.cilTipo !== 'ninguno' ? 'de tipo ' + s.cilTipo : ''}; la referencia es negativo o 0–2 hialinos.`;
          return { intro: `<p>Cilindros: <b>${s.cil}</b> por campo a 10×${s.cilTipo !== 'ninguno' ? ' (' + s.cilTipo + ')' : ''}.</p>`, pregunta: '¿Cómo son los cilindros?', options: [opt('Dentro de lo normal', !k, m), opt('Alterados', k, m)] }; },
        ctx => { const t = ctx.caso.tipo, ok = t === 'itu' ? 'bact' : t === 'glomerular' ? 'cil' : 'crist';
          const q = { bact: 'Nitritos positivos en la tira', cil: 'Proteínas aumentadas en la tira', crist: `pH ${ctx.caso.tira[0].v} en la tira` }[ok];
          const m = 'El ISP pide relacionar: bacterias con nitritos, eritrocitos con sangre, cristales con pH y cilindros con proteínas.';
          return { intro: `<p>${q}.</p>`, pregunta: '¿Qué elemento del sedimento conviene buscar con más atención?', options: [opt('Bacterias', ok === 'bact', m), opt('Cilindros', ok === 'cil', m), opt('Cristales', ok === 'crist', m)] }; },
      ] } },
    { id: 'patron', obj: 'informe', titulo: 'Interpretación del conjunto', instruccion: 'Integra examen físico, tira y sedimento.', pista: 'El ISP agrupa los hallazgos en enfermedad renal/urogenital, metabólica y hepática/hemolítica.',
      widget: { type: 'choice', intro: ctx => `${tablaTira(ctx.caso)}<p class="small">Sedimento: leucocitos ${ctx.caso.sed.leuC}/campo, eritrocitos ${ctx.caso.sed.eriC}/campo, cilindros ${ctx.caso.sed.cil}/campo (${ctx.caso.sed.cilTipo}), bacterias ${ctx.caso.sed.bact}.</p>`,
        options: ctx => Object.entries(PATRON).map(([k, label]) => k === ctx.caso.tipo ? { label, ok: true } : opt(label, false, `Con estos hallazgos el patrón es: ${PATRON[ctx.caso.tipo].toLowerCase()}.`)) } },
    { id: 'desecho', obj: 'desecho', titulo: 'Eliminar el material', instruccion: 'Descarta lo usado y limpia el mesón.', pista: 'Material desechable a residuos biológicos; mesón con alcohol 70 % o hipoclorito 0,5 %.', skippable: true,
      omit: { sev: 'critico', msg: 'Dejaste muestras y material sin eliminar ni descontaminar.' },
      widget: { type: 'choice', options: [{ label: 'Orina, tubos y tiras a residuos biológicos; limpiar el mesón con alcohol al 70 % o hipoclorito al 0,5 % preparado en el día', ok: true }, opt('Orina al lavamanos y tubos a la basura común', false, 'Son residuos biológicos: se eliminan según el procedimiento del laboratorio.', 'critico'), opt('Dejar el mesón sin limpiar hasta mañana', false, 'El aseo y descontaminación diarios son fundamentales y se registran.', 'mayor')] } },
  ],
};
