// ============================================================
// DATOS DE LA TIENDA — este es el único archivo que hay que
// editar para cambiar productos, precios, comunas o ferias.
// Todo lo que hay aquí es de EJEMPLO (ver LEEME.md).
// ============================================================

export const TIENDA = {
  nombre: 'Brillo de Feria',
  lema: 'Productos de aseo para tu casa',
  // Número de WhatsApp con código de país, sin "+" ni espacios.
  // Número de PRUEBA mientras no tengamos el del vendedor.
  whatsapp: '56936147926',
  // Mientras sea true, la app avisa que los productos y precios son de ejemplo.
  ejemplo: true,
  // Despacho gratis desde este monto (0 = nunca gratis).
  despachoGratisDesde: 20000,
  comunas: [
    { nombre: 'Maipú', costo: 2000, dias: 'martes y jueves' },
    { nombre: 'Cerrillos', costo: 2000, dias: 'martes y jueves' },
    { nombre: 'Estación Central', costo: 2500, dias: 'jueves' },
    { nombre: 'Pudahuel', costo: 2500, dias: 'martes' },
    { nombre: 'Santiago Centro', costo: 3000, dias: 'jueves' },
  ],
  // Lugares donde se puede retirar el pedido.
  retiros: [
    { nombre: 'Feria del sábado (ejemplo)', detalle: 'Sábados de 8:00 a 14:00, puesto 24' },
    { nombre: 'Feria del miércoles (ejemplo)', detalle: 'Miércoles de 8:00 a 14:00, puesto 7' },
    { nombre: 'En mi casa (ejemplo)', detalle: 'Lunes a viernes de 17:00 a 20:00, se coordina por WhatsApp' },
  ],
  pagos: ['Transferencia', 'Efectivo', 'Tarjeta (solo en la feria)'],
};

export const CATEGORIAS = [
  { id: 'cocina', nombre: 'Cocina', icono: '🍽️' },
  { id: 'ropa', nombre: 'Ropa', icono: '👕' },
  { id: 'hogar', nombre: 'Baño y hogar', icono: '🏠' },
  { id: 'personal', nombre: 'Aseo personal', icono: '🧼' },
];

// Advertencias que se pueden repetir entre productos.
const A = {
  ninos: 'Mantener fuera del alcance de los niños.',
  mezclar: 'No mezclar con otros productos de limpieza: puede liberar gases tóxicos.',
  guantes: 'Usar guantes. Si cae en los ojos, lavar con abundante agua.',
  ingerir: 'No ingerir. Si se ingiere, no provocar el vómito y consultar a un médico.',
  ropa: 'Probar primero en una parte poco visible de la prenda.',
  ojos: 'Evitar el contacto con los ojos.',
};

// Cada producto:
//  envase: dibujo para los formatos chicos: botella | gatillo | dosificador | bidon
//  formatos: tamaños. precio = con envase nuevo. relleno = precio si el
//            cliente trae su propio envase (null si no se rellena).
//            Los formatos de 5 L o más se dibujan como bidón.
//  aromas: lista o null.  agotado: true lo muestra sin poder pedirlo.
export const PRODUCTOS = [
  // ---------- Cocina ----------
  {
    id: 'lavaloza', cat: 'cocina', nombre: 'Lavaloza concentrado',
    desc: 'Corta la grasa de ollas y platos. Rinde mucho: basta un chorrito en la esponja.',
    color: '#F4C430', envase: 'botella', destacado: true,
    aromas: ['Limón', 'Manzana verde', 'Neutro'],
    formatos: [
      { nombre: '1 L', litros: 1, precio: 1500, relleno: 1200 },
      { nombre: '2 L', litros: 2, precio: 2700, relleno: 2300 },
      { nombre: '5 L', litros: 5, precio: 6000, relleno: 5300 },
    ],
    advertencias: [A.ninos, A.ojos],
  },
  {
    id: 'desengrasante', cat: 'cocina', nombre: 'Desengrasante de cocina',
    desc: 'Para campanas, cocinas y hornos. Rociar, esperar un minuto y pasar un paño húmedo.',
    color: '#E8742A', envase: 'gatillo',
    aromas: null,
    formatos: [
      { nombre: '500 ml', litros: 0.5, precio: 1800, relleno: null },
      { nombre: '1 L (relleno)', litros: 1, precio: 2600, relleno: 2200 },
    ],
    advertencias: [A.ninos, A.guantes, A.mezclar],
  },
  {
    id: 'multiuso', cat: 'cocina', nombre: 'Limpiador multiuso',
    desc: 'Para mesones, mesas y cubiertas. No deja aroma fuerte.',
    color: '#5BC0BE', envase: 'gatillo',
    aromas: ['Cítrico', 'Neutro'],
    formatos: [
      { nombre: '500 ml', litros: 0.5, precio: 1500, relleno: null },
      { nombre: '1 L (relleno)', litros: 1, precio: 2200, relleno: 1800 },
    ],
    advertencias: [A.ninos],
  },

  // ---------- Ropa ----------
  {
    id: 'detergente', cat: 'ropa', nombre: 'Detergente líquido',
    desc: 'Para lavadora y lavado a mano. Ropa blanca y de color.',
    color: '#4A6FE3', envase: 'botella', destacado: true,
    aromas: ['Lavanda', 'Floral', 'Bebé'],
    formatos: [
      { nombre: '1 L', litros: 1, precio: 2000, relleno: 1700 },
      { nombre: '3 L', litros: 3, precio: 5200, relleno: 4700 },
      { nombre: '5 L', litros: 5, precio: 8000, relleno: 7200 },
    ],
    advertencias: [A.ninos, A.ojos, A.ingerir],
  },
  {
    id: 'suavizante', cat: 'ropa', nombre: 'Suavizante',
    desc: 'Deja la ropa suave y perfumada. Se pone en el último enjuague.',
    color: '#E58AC0', envase: 'botella',
    aromas: ['Primavera', 'Lavanda', 'Talco'],
    formatos: [
      { nombre: '1 L', litros: 1, precio: 1500, relleno: 1200 },
      { nombre: '5 L', litros: 5, precio: 6500, relleno: 5800 },
    ],
    advertencias: [A.ninos, A.ingerir],
  },
  {
    id: 'quitamanchas', cat: 'ropa', nombre: 'Quitamanchas',
    desc: 'Para manchas de comida, pasto y cuello de camisa. Aplicar antes de lavar.',
    color: '#9B59D0', envase: 'gatillo',
    aromas: null,
    formatos: [
      { nombre: '500 ml', litros: 0.5, precio: 2200, relleno: null },
    ],
    advertencias: [A.ninos, A.ropa],
  },
  {
    id: 'cloro-ropa', cat: 'ropa', nombre: 'Cloro para ropa blanca',
    desc: 'Blanquea y quita manchas en ropa blanca. Nunca en ropa de color.',
    color: '#BFD7EA', envase: 'botella', agotado: true,
    aromas: null,
    formatos: [
      { nombre: '1 L', litros: 1, precio: 900, relleno: null },
      { nombre: '5 L', litros: 5, precio: 3500, relleno: null },
    ],
    advertencias: [A.ninos, A.mezclar, A.guantes, A.ropa],
  },

  // ---------- Baño y hogar ----------
  {
    id: 'limpiapisos', cat: 'hogar', nombre: 'Limpiapisos',
    desc: 'Para cerámica, porcelanato y flotante. Diluir media taza en un balde de agua.',
    color: '#3FA34D', envase: 'botella', destacado: true,
    aromas: ['Lavanda', 'Pino', 'Cítrico', 'Bebé'],
    formatos: [
      { nombre: '1 L', litros: 1, precio: 1200, relleno: 1000 },
      { nombre: '5 L', litros: 5, precio: 4800, relleno: 4200 },
    ],
    advertencias: [A.ninos, A.ingerir],
  },
  {
    id: 'cloro', cat: 'hogar', nombre: 'Cloro tradicional',
    desc: 'Para baños, pisos y desagües. Diluir en agua antes de usar.',
    color: '#E9EEF2', envase: 'botella',
    aromas: null,
    formatos: [
      { nombre: '1 L', litros: 1, precio: 800, relleno: null },
      { nombre: '5 L', litros: 5, precio: 3000, relleno: null },
    ],
    advertencias: [A.ninos, A.mezclar, A.guantes],
  },
  {
    id: 'limpiavidrios', cat: 'hogar', nombre: 'Limpiavidrios',
    desc: 'Para ventanas, espejos y vidrios de mesas. No deja marcas.',
    color: '#6EC6F0', envase: 'gatillo',
    aromas: null,
    formatos: [
      { nombre: '500 ml', litros: 0.5, precio: 1500, relleno: null },
      { nombre: '1 L (relleno)', litros: 1, precio: 2000, relleno: 1600 },
    ],
    advertencias: [A.ninos, A.ojos],
  },
  {
    id: 'bano', cat: 'hogar', nombre: 'Limpiador de baño antisarro',
    desc: 'Quita el sarro de llaves, lavamanos y tina. Dejar actuar 5 minutos.',
    color: '#2BB3A3', envase: 'gatillo',
    aromas: null,
    formatos: [
      { nombre: '500 ml', litros: 0.5, precio: 2000, relleno: null },
    ],
    advertencias: [A.ninos, A.guantes, A.mezclar],
  },

  // ---------- Aseo personal ----------
  {
    id: 'jabon-manos', cat: 'personal', nombre: 'Jabón líquido de manos',
    desc: 'Suave con la piel, con glicerina. Rellena tu dispensador.',
    color: '#F28B82', envase: 'dosificador', destacado: true,
    aromas: ['Frutilla', 'Coco', 'Avena'],
    formatos: [
      { nombre: '500 ml', litros: 0.5, precio: 1800, relleno: null },
      { nombre: '1 L (relleno)', litros: 1, precio: 2500, relleno: 2100 },
    ],
    advertencias: [A.ninos, A.ojos],
  },
  {
    id: 'shampoo', cat: 'personal', nombre: 'Shampoo familiar',
    desc: 'Para todo tipo de cabello, uso diario.',
    color: '#FFB347', envase: 'dosificador',
    aromas: ['Manzanilla', 'Coco'],
    formatos: [
      { nombre: '1 L', litros: 1, precio: 3000, relleno: 2600 },
    ],
    advertencias: [A.ninos, A.ojos],
  },
  {
    id: 'alcohol-gel', cat: 'personal', nombre: 'Alcohol gel',
    desc: 'Para limpiar las manos cuando no hay agua y jabón a mano.',
    color: '#A8E6CF', envase: 'dosificador',
    aromas: null,
    formatos: [
      { nombre: '500 ml', litros: 0.5, precio: 2000, relleno: null },
    ],
    advertencias: [A.ninos, A.ojos, 'Inflamable: mantener lejos del fuego.'],
  },
];

// Packs: combinan productos a un precio especial.
// items: [producto, índice del formato, aroma (o null)]
export const PACKS = [
  {
    id: 'pack-ropa', nombre: 'Pack ropa',
    desc: 'Todo para la lavadora.',
    items: [['detergente', 1, 'Lavanda'], ['suavizante', 0, 'Primavera'], ['quitamanchas', 0, null]],
    precio: 7900,
  },
  {
    id: 'pack-cocina', nombre: 'Pack cocina',
    desc: 'Platos limpios y cocina sin grasa.',
    items: [['lavaloza', 1, 'Limón'], ['desengrasante', 0, null], ['multiuso', 0, 'Cítrico']],
    precio: 5400,
  },
  {
    id: 'pack-casa', nombre: 'Pack casa limpia',
    desc: 'Pisos, baño y vidrios en un solo pedido.',
    items: [['limpiapisos', 1, 'Lavanda'], ['bano', 0, null], ['limpiavidrios', 0, null]],
    precio: 7500,
  },
];
