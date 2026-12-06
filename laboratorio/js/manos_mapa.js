/* Qué gesto hacen las manos 3D en cada paso de cada estación (ver manos3d.js).
   Gestos: guantes, tomar, invertir, pipetear, presionar, escribir, frotar, hundir, depositar, girar, deslizar, desechar. */
const T = 'tomar', P = 'pipetear', E = 'escribir', Z = 'presionar', G = 'girar', D = 'depositar', F = 'frotar', S = 'deslizar', X = 'desechar', I = 'invertir';
export const MAPA = {
  hematocrito: { epp: 'guantes', id: T, homog: I, capilar: T,
    llenar: { g: 'llevar', de: 'capilares', a: 'tubo', prop: 'capilar', accion: 'tocar' },
    limpiar: { g: 'llevar', de: 'tubo', a: 'papel', prop: 'capilar', accion: 'frotar' },
    sellar: { g: 'llevar', de: 'papel', a: 'plastilina', prop: 'capilar', accion: 'hundir' },
    cargar: { g: 'llevar', de: 'plastilina', a: 'centrifuga', prop: 'capilar', accion: 'soltar' },
    centrifugar: G,
    leer: { g: 'llevar', de: 'centrifuga', a: 'lector', prop: 'capilar', accion: 'soltar' },
    informe: E,
    desecho: { g: 'llevar', de: 'lector', a: 'desecho', prop: 'capilar', accion: 'soltar' } },
  neubauer: { epp: 'guantes', id: T, homog: I, diluir: P, camara: T, cargar: P, objetivo: G, contar: Z, calcular: Z, informe: E },
  diferencial: { epp: 'guantes', id: T, cuantas: Z, zona: S, contar: Z, corregir: Z, absoluto: Z, interpretar: E, informe: E },
  antibiograma: { epp: 'guantes', id: T, medio: T, inoculo: P, discos: D, colocar: D, incubar: D, tecnica: T, medir: S, interpretar: E, informe: E },
  pp3: { epp: 'guantes', recepcion: T, procesar: S, lectura: Z, decidir: E, estudio: E, insumos: E, bitacora: E, informe: E },
  gel: { epp: 'guantes', id: T, agarosa: T, tampon: T, cargar: P, volumen: P, correr: Z, condiciones: G, uv: Z, tenir: T, leer: E, curva: E, informe: E },
  calculadoras: { tm: Z, ta: Z, copias: Z, extension: Z, dilmicro: Z, hbf: Z, mcf: Z, asa: Z, irc: Z, ipr: Z, iprint: E, traduccion: E, mutacion: E },
  hemoglobina: { epp: 'guantes', id: T, homog: I, observar: T, reactivo: T, vol: P, pipeta: F, enjuagar: P, tiempo: Z, blanco: G, factor: Z, hb: Z, informe: E, desecho: X },
  frotis: { epp: 'guantes', id: T, homog: I, porta: T, rotular: E, gota: P, angulo: T, vel: { g: 'deslizar', prop: 'porta' }, secar: T, evaluar: T, mg: P, buffer: P, giemsa: P, lavar: P, secar2: F, evtinc: G, zona: S, desecho: X },
  reticulocitos: { epp: 'guantes', id: T, homog: I, mezcla: P, incubar: D, frotis: S, objetivo: G, minimo: Z, identificar: G, pct: Z, irc: Z, ipr: Z, interpreta: E, desecho: X },
  microscopio: { transporte: T, partes: Z, ergonomia: T, luz: G, colocar: D, enfoque: G, aumento: Z, progresion: G, condensador: G, aceite: P, inmersion: G, limpieza: F, reposo: G },
  glucosa: { epp: 'guantes', id: T, muestra: T, dilest: Z, pipeteo: P, incubar: D, lectura: G, factor: Z, lineal: E, conc: Z, informe: E, desecho: X },
  westgard: { cv: Z, z: Z, regla: E, error: E, decision: E, registro: E },
};
