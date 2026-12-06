/* Qué gesto hacen las manos 3D en cada paso de cada estación (ver manos3d.js).
   Gestos: guantes, tomar, invertir, pipetear, presionar, escribir, frotar, hundir, depositar, girar, deslizar, desechar. */
const T = 'tomar', P = 'pipetear', E = 'escribir', Z = 'presionar', G = 'girar', D = 'depositar', F = 'frotar', S = 'deslizar', X = 'desechar', I = 'invertir';
export const MAPA = {
  hematocrito: { epp: 'guantes', id: T, homog: I, capilar: T,
    llenar: { g: 'llevar', de: 'capilares', a: 'tubo', prop: 'capilar', accion: 'tocar' },
    limpiar: { g: 'llevar', de: 'tubo', a: 'papel', prop: 'capilar', accion: 'frotar' },
    sellar: { g: 'llevar', de: 'papel', a: 'plastilina', prop: 'capilar', accion: 'hundir', queda: { x: -0.2, y: 0.35, z: 0, rx: -Math.PI / 2 } },
    cargar: { g: 'llevar', de: 'plastilina', a: 'centrifuga', prop: 'capilar', accion: 'soltar' },
    centrifugar: G,
    leer: { g: 'llevar', de: 'centrifuga', a: 'lector', prop: 'capilar', accion: 'soltar', queda: { x: -0.8, y: 0.2, z: -0.25, ry: Math.PI / 2 } },
    informe: E,
    desecho: { g: 'llevar', de: 'lector', a: 'desecho', prop: 'capilar', accion: 'soltar' } },
  neubauer: { epp: 'guantes', id: T, homog: I, diluir: { g: 'llevar', de: 'tubo', a: 'diluyente', prop: 'pipeta', accion: 'tocar' }, camara: T, cargar: { g: 'llevar', de: 'diluyente', a: 'camara', prop: 'pipeta', accion: 'tocar' }, objetivo: G, contar: Z, calcular: Z, informe: E },
  diferencial: { epp: 'guantes', id: T, cuantas: Z, zona: S, contar: Z, corregir: Z, absoluto: Z, interpretar: E, informe: E },
  antibiograma: { epp: 'guantes', id: T, medio: T, inoculo: { g: 'llevar', de: 'inoculo', a: 'medio', prop: 'hisopo', accion: 'frotar' }, discos: D, colocar: { g: 'llevar', de: 'discos', a: 'medio', prop: 'pinza', accion: 'soltar' }, incubar: { g: 'llevar', de: 'medio', a: 'incubadora', prop: 'placa', accion: 'soltar', queda: { x: 0, y: 1.72, z: 0, s: 1.1 } }, tecnica: T, medir: S, interpretar: E, informe: E },
  pp3: { epp: 'guantes', recepcion: T, procesar: { g: 'llevar', de: 'ordenes', a: 'mesa', prop: 'hisopo', accion: 'frotar' }, lectura: { g: 'llevar', de: 'mesa', a: 'lectura', prop: 'placa', accion: 'soltar', queda: { x: 0, y: 1.72, z: 0, s: 1.1 } }, decidir: E, estudio: { g: 'llevar', de: 'mesa', a: 'estudio', prop: 'pinza', accion: 'soltar' }, insumos: E, bitacora: E, informe: E },
  gel: { epp: 'guantes', id: T, agarosa: { g: 'llevar', de: 'gel', a: 'camara', prop: 'tubo', accion: 'soltar' }, tampon: { g: 'llevar', de: 'gel', a: 'camara', prop: 'tubo', accion: 'tocar' }, cargar: { g: 'llevar', de: 'gel', a: 'camara', prop: 'pipeta', accion: 'tocar' }, volumen: { g: 'llevar', de: 'gel', a: 'camara', prop: 'pipeta', accion: 'tocar' }, correr: Z, condiciones: G, uv: Z, tenir: { g: 'llevar', de: 'camara', a: 'uv', prop: 'porta', accion: 'soltar', queda: { x: 0, y: 0.76, z: 0, ry: Math.PI / 2 } }, leer: E, curva: E, informe: E },
  calculadoras: { tm: Z, ta: Z, copias: Z, extension: Z, dilmicro: Z, hbf: Z, mcf: Z, asa: Z, irc: Z, ipr: Z, iprint: E, traduccion: E, mutacion: E },
  hemoglobina: { epp: 'guantes', id: T, homog: I, observar: T, reactivo: T, vol: { g: 'llevar', de: 'tubo', a: 'drabkin', prop: 'pipeta', accion: 'tocar' }, pipeta: F, enjuagar: { g: 'llevar', de: 'tubo', a: 'drabkin', prop: 'pipeta', accion: 'tocar' }, tiempo: Z, blanco: G, factor: Z, hb: Z, informe: E, desecho: { g: 'llevar', de: 'drabkin', a: 'desecho', prop: 'tubo', accion: 'soltar' } },
  frotis: { epp: 'guantes', id: T, homog: I, porta: T, rotular: E, gota: { g: 'llevar', de: 'tubo', a: 'portas', prop: 'pipeta', accion: 'tocar' }, angulo: T, vel: { g: 'deslizar', prop: 'porta' }, secar: T, evaluar: T, mg: { g: 'llevar', de: 'colorante', a: 'portas', prop: 'pipeta', accion: 'tocar' }, buffer: { g: 'llevar', de: 'colorante', a: 'portas', prop: 'pipeta', accion: 'tocar' }, giemsa: { g: 'llevar', de: 'colorante', a: 'portas', prop: 'pipeta', accion: 'tocar' }, lavar: { g: 'llevar', de: 'colorante', a: 'portas', prop: 'pipeta', accion: 'tocar' }, secar2: F, evtinc: G, zona: S, desecho: { g: 'llevar', de: 'portas', a: 'desecho', prop: 'porta', accion: 'soltar' } },
  reticulocitos: { epp: 'guantes', id: T, homog: I, mezcla: { g: 'llevar', de: 'tubo', a: 'colorante', prop: 'pipeta', accion: 'tocar' }, incubar: { g: 'llevar', de: 'colorante', a: 'incubadora', prop: 'tubo', accion: 'soltar', queda: { x: 0.4, y: 1.72, z: 0, rx: Math.PI / 2 * 0 } }, frotis: { g: 'deslizar', prop: 'porta' }, objetivo: G, minimo: Z, identificar: G, pct: Z, irc: Z, ipr: Z, interpreta: E, desecho: { g: 'llevar', de: 'microscopio', a: 'desecho', prop: 'porta', accion: 'soltar' } },
  microscopio: { transporte: T, partes: Z, ergonomia: T, luz: G, colocar: D, enfoque: G, aumento: Z, progresion: G, condensador: G, aceite: { g: 'llevar', de: 'aceite', a: 'microscopio', prop: 'pipeta', accion: 'tocar' }, inmersion: G, limpieza: F, reposo: G },
  glucosa: { epp: 'guantes', id: T, muestra: T, dilest: Z, pipeteo: { g: 'llevar', de: 'tubo', a: 'estandares', prop: 'pipeta', accion: 'tocar' }, incubar: D, lectura: G, factor: Z, lineal: E, conc: Z, informe: E, desecho: { g: 'llevar', de: 'estandares', a: 'desecho', prop: 'tubo', accion: 'soltar' } },
  pp2: { muestra: E, hto: Z, conteo: Z, ret: Z, cte: Z, retabs: Z, ipr: Z, hbcalc: Z, ref: E, frotis: T, puesto: X },
  proteinas: { epp: 'guantes', id: T, muestra: T, calib: Z, z: Z, control: E, glob: Z, ag: Z, interpreta: E, patron: E, desecho: X },
  creatinina: { epp: 'guantes', id: T, datos: E, dil: P, reactivos: P, lectura: G, crea: Z, urea: Z, bun: Z, uri: Z, cl: Z, interpreta: E, desecho: X },
  westgard: { cv: Z, z: Z, regla: E, error: E, decision: E, registro: E },
};
