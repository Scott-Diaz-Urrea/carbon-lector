/* Práctica: Control de calidad interno (carta de Levey-Jennings y multirreglas de Westgard). Química Clínica / Diagnóstica.

   Fuentes (aula, cursos de Química Clínica 2025-2 y Química Diagnóstica 2026-1):
   - Instituto de Salud Pública de Chile, "Guía técnica de control de calidad para mediciones cuantitativas": carta de
     Levey-Jennings (resultados en el tiempo, eje Y la medición), media y desviación estándar de una operación estable
     (20 datos; la carta se usa desde el dato 21), CV = DE / media × 100, cinco reglas base 1-3s, 2-2s, R-4s, 4-1s y
     10x, y su tipo de error: 1-3s y R-4s aleatorio; 2-2s, 4-1s y 10x sistemático.
   - ISP, instructivo IT-222.26-002 "Uso de multirreglas de Westgard" (control de dos niveles, normal y patológico):
     1-3s: un control sobre ±3s; 2-2s: dos controles sobre ±2s (dos materiales de la misma serie o un material en dos
     series consecutivas); R-4s: diferencia de 4s entre dos controles; 4-1s: cuatro mediciones consecutivas sobre +1s o
     bajo −1s; 10x: diez mediciones consecutivas al mismo lado de la media (o 2 controles en 5 mediciones); todas son
     reglas de rechazo; los datos y no conformidades se registran (archivo de 5 años).
   Los valores de media y DE de los controles y cada punto de la carta los genera la app (no son datos reales del curso:
   los PDF de los controles Biosystems son escaneos). El tratamiento de la corrida rechazada (no informar y buscar la
   causa) es la práctica general de la guía; qué causa concreta corresponde a cada regla no se pregunta porque las
   fuentes no lo detallan. */

const r = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
const ri = (a, b) => Math.floor(r(a, b + 1));
const fx = (v, d = 1) => (Math.round(v * 10 ** d) / 10 ** d).toString().replace('.', ',');
const opt = (label, ok, msg, sev = 'mayor') => ok ? { label, ok: true } : { label, ok: false, sev, msg };

const ANALITOS = [
  { n: 'Glucosa', u: 'mg/dL', m1: 90, m2: 260, d: 0 },
  { n: 'Colesterol total', u: 'mg/dL', m1: 160, m2: 280, d: 0 },
  { n: 'Creatinina', u: 'mg/dL', m1: 1.0, m2: 4.2, d: 2 },
  { n: 'Albúmina', u: 'g/dL', m1: 3.2, m2: 4.8, d: 2 },
  { n: 'Proteínas totales', u: 'g/dL', m1: 5.4, m2: 7.9, d: 2 },
];
const REGLAS = { ok: 'Sin violación', r13s: '1-3s', r22s: '2-2s', rR4s: 'R-4s', r41s: '4-1s', r10x: '10x' };
const TIPO = { ok: 'ninguno', r13s: 'aleatorio', r22s: 'sistematico', rR4s: 'aleatorio', r41s: 'sistematico', r10x: 'sistematico' };

/* Reglas sobre dos series de z (nivel 1 y nivel 2); el último punto es la corrida de hoy. */
export function reglas(z1, z2) {
  const n = z1.length, L = n - 1, out = [];
  if (Math.abs(z1[L]) > 3 || Math.abs(z2[L]) > 3) out.push('r13s');
  const dos = (a, b) => (a > 2 && b > 2) || (a < -2 && b < -2);
  if (dos(z1[L], z2[L]) || dos(z1[L], z1[L - 1]) || dos(z2[L], z2[L - 1])) out.push('r22s');
  if ((z1[L] > 2 && z2[L] < -2) || (z1[L] < -2 && z2[L] > 2) || (z1[L] > 2 && z1[L - 1] < -2) || (z1[L] < -2 && z1[L - 1] > 2) || (z2[L] > 2 && z2[L - 1] < -2) || (z2[L] < -2 && z2[L - 1] > 2)) out.push('rR4s');
  const cuatro = arr => arr.every(v => v > 1) || arr.every(v => v < -1);
  if (cuatro([z1[L], z1[L - 1], z1[L - 2], z1[L - 3]]) || cuatro([z2[L], z2[L - 1], z2[L - 2], z2[L - 3]]) || cuatro([z1[L], z2[L], z1[L - 1], z2[L - 1]])) out.push('r41s');
  const diez = arr => arr.every(v => v > 0) || arr.every(v => v < 0);
  if (diez(z1.slice(-10)) || diez(z2.slice(-10)) || diez([...z1.slice(-5), ...z2.slice(-5)])) out.push('r10x');
  return out;
}

function generar(esc) {
  for (let intento = 0; intento < 400; intento++) {
    const N = 12;
    const base = () => Array.from({ length: N }, () => Math.max(-1.45, Math.min(1.45, (Math.random() + Math.random() + Math.random() - 1.5) * 1.5)));
    const z1 = base(), z2 = base(), L = N - 1, s = Math.random() < 0.5 ? 1 : -1;
    if (esc === 'r13s') { z1[L] = s * r(3.2, 3.8); }
    if (esc === 'r22s') { z1[L] = s * r(2.2, 2.8); z2[L] = s * r(2.2, 2.8); }
    if (esc === 'rR4s') { z1[L] = s * r(2.3, 2.9); z2[L] = -s * r(2.3, 2.9); }
    if (esc === 'r41s') { [L, L - 1].forEach(i => { z1[i] = s * r(1.1, 1.8); z2[i] = s * r(1.1, 1.8); }); }
    if (esc === 'r10x') { for (let i = L - 4; i <= L; i++) { z1[i] = s * r(0.15, 0.95); z2[i] = s * r(0.15, 0.95); } }
    const v = reglas(z1, z2);
    if (esc === 'ok' ? v.length === 0 : (v.length === 1 && v[0] === esc)) return { z1, z2 };
  }
  return null;
}

function nuevoCaso(modo) {
  let esc, ser;
  do { esc = pick(['ok', 'ok', 'r13s', 'r22s', 'rR4s', 'r41s', 'r10x']); ser = generar(esc); } while (!ser);
  const a = pick(ANALITOS), cv = r(2.2, 4.5);
  const sd1 = a.m1 * cv / 100, sd2 = a.m2 * cv / 100;
  const val = (m, sd, z) => Math.round((m + z * sd) * 10 ** (a.d + 1)) / 10 ** (a.d + 1);
  const x1 = ser.z1.map(z => val(a.m1, sd1, z)), x2 = ser.z2.map(z => val(a.m2, sd2, z));
  return { esc, a, cv: Math.round(cv * 10) / 10, sd1, sd2, z1: ser.z1, z2: ser.z2, x1, x2, nombre: 'Corrida de ' + a.n + ' N-' + ri(100, 999) };
}

function cartaSVG(c) {
  const W = 340, H = 190, px = 34, py = 10, N = c.z1.length, X = i => px + i * ((W - px - 10) / (N - 1)), Y = z => py + (3.6 - z) / 7.2 * (H - 2 * py);
  const lin = [-3, -2, -1, 0, 1, 2, 3].map(z => `<line x1="${px}" x2="${W - 8}" y1="${Y(z)}" y2="${Y(z)}" stroke="${z === 0 ? '#2B3A4A' : Math.abs(z) === 3 ? '#C0392B' : Math.abs(z) === 2 ? '#E0A100' : '#B7C3CE'}" stroke-width="${z === 0 ? 1.6 : 1}" ${z === 0 ? '' : 'stroke-dasharray="4 3"'}/><text x="${px - 4}" y="${Y(z) + 3}" font-size="9" text-anchor="end" fill="#456">${z > 0 ? '+' + z : z}s</text>`).join('');
  const serie = (z, col) => `<polyline fill="none" stroke="${col}" stroke-width="1.4" points="${z.map((v, i) => `${X(i)},${Y(Math.max(-3.55, Math.min(3.55, v)))}`).join(' ')}"/>` + z.map((v, i) => `<circle cx="${X(i)}" cy="${Y(Math.max(-3.55, Math.min(3.55, v)))}" r="${i === N - 1 ? 5 : 3}" fill="${col}" ${i === N - 1 ? 'stroke="#222" stroke-width="1.6"' : ''}/>`).join('');
  return `<svg viewBox="0 0 ${W} ${H}" class="carta" role="img" aria-label="Carta de Levey-Jennings">${lin}${serie(c.z1, '#2F6FBF')}${serie(c.z2, '#E67E22')}
    <text x="${X(N - 1)}" y="${H - 1}" font-size="9" text-anchor="middle" fill="#222" font-weight="700">hoy</text></svg>
    <p class="small"><span style="color:#2F6FBF">●</span> Control nivel 1 (normal) &nbsp; <span style="color:#E67E22">●</span> Control nivel 2 (patológico) &nbsp; Eje: valor en desviaciones estándar (s) de la media.</p>`;
}

const tabla = c => `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Control</th><th>Media</th><th>DE</th><th>Valor de hoy</th></tr></thead><tbody>
  <tr><td>Nivel 1</td><td>${fx(c.a.m1, c.a.d)}</td><td>${fx(c.sd1, c.a.d + 1)}</td><td><b>${fx(c.x1[c.x1.length - 1], c.a.d + 1)}</b></td></tr>
  <tr><td>Nivel 2</td><td>${fx(c.a.m2, c.a.d)}</td><td>${fx(c.sd2, c.a.d + 1)}</td><td><b>${fx(c.x2[c.x2.length - 1], c.a.d + 1)}</b></td></tr></tbody></table></div><p class="small">${c.a.n} (${c.a.u})</p>`;

export default {
  id: 'westgard',
  titulo: 'Control de calidad: Levey-Jennings y Westgard',
  area: 'Química Clínica · Calidad',
  minutos: '8–12 min',
  color: '#27AE60',
  resumen: 'Calcula el CV y el puntaje z de los controles, reconoce la regla de Westgard violada, el tipo de error y decide si se acepta la corrida.',
  fuente: 'Guía técnica de control de calidad del ISP e instructivo de multirreglas de Westgard (Química Clínica y Diagnóstica, UCEN).',
  ordenTxt: 'corrida de control de calidad',
  pasoResultado: 'decision',
  reglas, REGLAS,

  resultadoHTML(ctx) {
    const c = ctx.caso, v = reglas(c.z1, c.z2);
    return `${cartaSVG(c)}<p>Resultado correcto: <b>${v.length ? 'regla ' + REGLAS[v[0]] + ' violada: ' + (TIPO[v[0]] === 'aleatorio' ? 'error aleatorio' : 'error sistemático') + '; corrida rechazada' : 'ninguna regla violada; corrida aceptada'}</b>.</p>`;
  },

  teoria: [
    ['Carta de Levey-Jennings', 'Muestra en el tiempo los resultados del control: línea central en la media y límites a ±1s, ±2s y ±3s. La media y la desviación estándar salen de una operación estable (20 datos) y se usa desde el dato 21. <b>CV = DE / media × 100</b>.'],
    ['Reglas de Westgard (rechazo)', '<b>1-3s</b>: un control sobre ±3s. <b>2-2s</b>: dos controles sobre +2s o bajo −2s. <b>R-4s</b>: dos controles que difieren en 4s (uno sobre +2s y otro bajo −2s). <b>4-1s</b>: cuatro mediciones seguidas sobre +1s o bajo −1s. <b>10x</b>: diez mediciones seguidas al mismo lado de la media.'],
    ['Tipo de error', '<b>Aleatorio</b> (imprecisión): 1-3s y R-4s. <b>Sistemático</b> (saltos y tendencias): 2-2s, 4-1s y 10x.'],
    ['Qué hacer', 'Con una regla de rechazo <b>no se informan los resultados de pacientes</b> de esa corrida: se busca la causa, se corrige y se repite con los controles. Se registra la no conformidad y la acción correctiva.'],
  ],

  objetos: [
    { id: 'carta', label: 'Carta de control', art: 'tabla' },
    { id: 'calculadora', label: 'Calculadora', art: 'calculadora' },
    { id: 'informe', label: 'Registro de calidad', art: 'informe' },
  ],

  nuevoCaso,

  pasos: [
    {
      id: 'cv', obj: 'calculadora', titulo: 'Coeficiente de variación',
      instruccion: 'Calcula el CV del control de nivel 1 con su media y desviación estándar.', pista: 'CV = DE / media × 100.',
      widget: {
        type: 'calc', guardar: 'rCv', etiqueta: 'CV (%)', ejemplo: 'p. ej. 3,1', tol: 0.02, tolAbs: 0.05,
        info: (ctx, g) => `${tabla(ctx.caso)}${g ? '<small>CV = DE / media × 100</small>' : ''}`,
        esperado: ctx => ctx.caso.sd1 / ctx.caso.a.m1 * 100,
        explica: ctx => `${fx(ctx.caso.sd1, ctx.caso.a.d + 1)} / ${fx(ctx.caso.a.m1, ctx.caso.a.d)} × 100 = ${fx(ctx.caso.sd1 / ctx.caso.a.m1 * 100, 2)} %.`,
      },
    },
    {
      id: 'z', obj: 'calculadora', titulo: 'Puntaje z del control de hoy',
      instruccion: 'Expresa el valor de hoy del nivel 2 en desviaciones estándar de su media.', pista: 'z = (valor − media) / DE.',
      widget: {
        type: 'calc', guardar: 'rZ', etiqueta: 'z (en s)', ejemplo: 'p. ej. 1,8 o −2,4', tol: 0.04, tolAbs: 0.06,
        info: (ctx, g) => `${tabla(ctx.caso)}${g ? '<small>z = (valor − media) / DE; el signo importa</small>' : ''}`,
        esperado: ctx => ctx.caso.z2[ctx.caso.z2.length - 1],
        explica: ctx => `(${fx(ctx.caso.x2[ctx.caso.x2.length - 1], ctx.caso.a.d + 1)} − ${fx(ctx.caso.a.m2, ctx.caso.a.d)}) / ${fx(ctx.caso.sd2, ctx.caso.a.d + 1)} = ${fx(ctx.caso.z2[ctx.caso.z2.length - 1], 2)} s.`,
      },
    },
    {
      id: 'regla', obj: 'carta', titulo: 'Reconocer la regla violada',
      instruccion: 'Mira la carta (el último punto de cada nivel es el de hoy) y decide qué regla de Westgard se viola.', pista: 'Revisa los puntos de hoy y los de las corridas anteriores.',
      widget: {
        type: 'choice',
        intro: ctx => cartaSVG(ctx.caso),
        options: ctx => { const v = reglas(ctx.caso.z1, ctx.caso.z2), k = v[0] || 'ok';
          return Object.keys(REGLAS).map(key => key === k ? { label: key === 'ok' ? 'Ninguna: los controles están dentro de control' : `Regla ${REGLAS[key]}`, ok: true }
            : { label: key === 'ok' ? 'Ninguna: los controles están dentro de control' : `Regla ${REGLAS[key]}`, ok: false, sev: 'mayor', msg: `En esta corrida ${k === 'ok' ? 'no se viola ninguna regla' : 'se viola la regla ' + REGLAS[k]}. 1-3s: un control sobre ±3s; 2-2s: dos controles sobre ±2s; R-4s: diferencia de 4s entre dos controles; 4-1s: cuatro seguidos sobre +1s o bajo −1s; 10x: diez seguidos al mismo lado de la media.` }); },
      },
    },
    {
      id: 'error', obj: 'carta', titulo: 'Tipo de error',
      instruccion: 'Según la regla violada, ¿qué tipo de error indica?', pista: 'Aleatorio: 1-3s y R-4s. Sistemático: 2-2s, 4-1s y 10x.',
      widget: {
        type: 'choice', options: ctx => { const k = reglas(ctx.caso.z1, ctx.caso.z2)[0] || 'ok', t = TIPO[k];
          const E = { ninguno: 'Ninguno: no hay error detectado', aleatorio: 'Error aleatorio (aumento de la imprecisión)', sistematico: 'Error sistemático (salto o tendencia)' };
          return Object.keys(E).map(key => key === t ? { label: E[key], ok: true } : { label: E[key], ok: false, sev: 'mayor', msg: k === 'ok' ? 'No se violó ninguna regla: no hay error detectado.' : `La regla ${REGLAS[k]} indica un error ${t === 'aleatorio' ? 'aleatorio' : 'sistemático'} (1-3s y R-4s: aleatorio; 2-2s, 4-1s y 10x: sistemático).` }); },
      },
    },
    {
      id: 'decision', obj: 'carta', titulo: 'Decidir sobre la corrida',
      instruccion: 'Decide qué haces con los resultados de pacientes de esta corrida.', pista: 'Todas las reglas base son de rechazo.',
      widget: {
        type: 'choice', options: ctx => { const rech = reglas(ctx.caso.z1, ctx.caso.z2).length > 0;
          return rech ? [
            { label: 'Rechazar: no informar los resultados de pacientes, buscar la causa y repetir tras corregirla', ok: true },
            opt('Aceptar y informar: el control solo está un poco alto', false, 'Todas estas reglas son de rechazo: informar con el control fuera de control puede liberar resultados erróneos.', 'critico'),
            opt('Repetir solo el control hasta que dé dentro del límite y luego informar', false, 'Repetir el control hasta que “pase” oculta el problema: hay que buscar y corregir la causa antes de repetir la corrida.', 'mayor'),
          ] : [
            { label: 'Aceptar la corrida e informar los resultados', ok: true },
            opt('Rechazar la corrida por precaución', false, 'Ninguna regla se viola: la corrida está dentro de control y rechazarla sin motivo desperdicia reactivo y retrasa los resultados.', 'menor'),
          ]; },
      },
    },
    {
      id: 'registro', obj: 'informe', titulo: 'Registrar',
      instruccion: 'Deja constancia de lo ocurrido.', pista: 'Los datos del control interno se guardan y las no conformidades se registran.',
      widget: {
        type: 'choice', options: ctx => { const rech = reglas(ctx.caso.z1, ctx.caso.z2).length > 0;
          return rech ? [
            { label: 'Registrar el resultado del control, la regla violada, la no conformidad y la acción correctiva', ok: true },
            opt('No registrar nada porque se repitió la corrida', false, 'Los datos del control y las no conformidades se registran siempre (en manual o informático); el registro se conserva por años.', 'mayor'),
          ] : [
            { label: 'Registrar los valores del control en la carta para el seguimiento', ok: true },
            opt('No registrar porque no hubo problemas', false, 'Los datos del control interno se ingresan siempre a los registros: la carta se construye con ellos y permite ver tendencias.', 'mayor'),
          ]; },
      },
    },
  ],
};
