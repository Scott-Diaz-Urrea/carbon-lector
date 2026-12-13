// ============================================================
// DATOS DE LA TIENDA — el único archivo que hay que editar para
// cambiar productos, precios, comunas o ferias.
// Marcas: las que vende el vendedor. Formatos y PRECIOS son de
// EJEMPLO hasta tener su lista real (ver LEEME.md).
// ============================================================

export const TIENDA = {
  nombre: 'Brillo de Feria',
  lema: 'Productos de aseo de marca para tu casa',
  // Número de WhatsApp con código de país, sin "+" ni espacios.
  // Número de PRUEBA mientras no tengamos el del vendedor.
  whatsapp: '56936147926',
  // Mientras sea true, la app avisa que los precios son de ejemplo.
  ejemplo: true,
  despachoGratisDesde: 20000,
  comunas: [
    { nombre: 'Maipú', costo: 2000, dias: 'martes y jueves' },
    { nombre: 'Cerrillos', costo: 2000, dias: 'martes y jueves' },
    { nombre: 'Estación Central', costo: 2500, dias: 'jueves' },
    { nombre: 'Pudahuel', costo: 2500, dias: 'martes' },
    { nombre: 'Santiago Centro', costo: 3000, dias: 'jueves' },
  ],
  retiros: [
    { nombre: 'Feria del sábado (ejemplo)', detalle: 'Sábados de 8:00 a 14:00, puesto 24' },
    { nombre: 'Feria del miércoles (ejemplo)', detalle: 'Miércoles de 8:00 a 14:00, puesto 7' },
    { nombre: 'En mi casa (ejemplo)', detalle: 'Lunes a viernes de 17:00 a 20:00, se coordina por WhatsApp' },
  ],
  pagos: ['Transferencia', 'Efectivo', 'Tarjeta (solo en la feria)'],
};

// color: fondo de la tarjeta de categoría. dibujo: envase que la ilustra.
export const CATEGORIAS = [
  { id: 'papel', nombre: 'Papel', color: '#DDEBFF', dibujo: ['rollo', '#FFFFFF'] },
  { id: 'cocina', nombre: 'Cocina', color: '#FFF1C7', dibujo: ['botella', '#F4C430'] },
  { id: 'ropa', nombre: 'Ropa', color: '#DFF5E8', dibujo: ['bidon', '#4A6FE3'] },
  { id: 'personal', nombre: 'Aseo personal', color: '#FBE0EE', dibujo: ['dosificador', '#E58AC0'] },
];

// Marcas en el orden en que se muestran.
export const MARCAS = ['Omo', 'Quix', 'Elite', 'Bio Frescura', 'Nova', 'Swan', 'Downy', 'Ballerina', 'Herbal Essences', 'Venus'];

const A = {
  ninos: 'Mantener fuera del alcance de los niños.',
  ojos: 'Evitar el contacto con los ojos. Si ocurre, lavar con abundante agua.',
  ingerir: 'No ingerir. Si se ingiere, consultar a un médico.',
  filo: 'Producto con hojas filosas: guardar lejos de los niños.',
};

// Cada producto:
//  marca: una de MARCAS.  foto: archivo en img/productos/ (null = se usa un dibujo).
//         Un formato puede tener su propia foto (p. ej. botella vs. bidón).
//  envase: dibujo de respaldo: botella | gatillo | dosificador | bidon | rollo | navaja
//  formatos: { nombre, precio, antes? (precio normal, para mostrar "Ahorra"), foto? }
//  aromas: lista o null.  agotado: true lo muestra sin poder pedirlo.
// Fotos: oficiales de cada marca (tiendas oficiales de Unilever y Elite en
// Mercado Libre, y el sitio de Bio Frescura). Ver LEEME.md.
export const PRODUCTOS = [
  // ---------- Papel ----------
  {
    id: 'elite-ultra', marca: 'Elite', cat: 'papel', nombre: 'Papel higiénico Elite Ultra doble hoja',
    desc: 'Papel higiénico Elite Ultra Suave, doble hoja, rollos de 40 m.',
    color: '#FFFFFF', envase: 'rollo', foto: 'elite-ultra-18.webp', destacado: true,
    aromas: null,
    formatos: [{ nombre: '18 rollos', precio: 12990, antes: 13990 }],
    advertencias: [],
  },
  {
    id: 'elite-servilletas', marca: 'Elite', cat: 'papel', nombre: 'Servilletas Elite una hoja',
    desc: 'Servilletas de mesa Elite, 33 × 33 cm.',
    color: '#FFFFFF', envase: 'rollo', foto: 'elite-servilletas-200.webp',
    aromas: null,
    formatos: [{ nombre: '200 unidades', precio: 2990 }],
    advertencias: [],
  },
  {
    id: 'nova-toalla', marca: 'Nova', cat: 'papel', nombre: 'Toalla de papel Nova',
    desc: 'Toalla de papel absorbente para la cocina.',
    color: '#FFFFFF', envase: 'rollo', foto: null,
    aromas: null,
    formatos: [
      { nombre: '3 rollos', precio: 2990 },
      { nombre: '6 rollos', precio: 5490, antes: 5990 },
    ],
    advertencias: [],
  },
  {
    id: 'swan-higienico', marca: 'Swan', cat: 'papel', nombre: 'Papel higiénico Swan doble hoja',
    desc: 'Papel higiénico de doble hoja, rendidor.',
    color: '#FFFFFF', envase: 'rollo', foto: null,
    aromas: null,
    formatos: [
      { nombre: '4 rollos', precio: 1990 },
      { nombre: '12 rollos', precio: 5490 },
    ],
    advertencias: [],
  },

  // ---------- Cocina ----------
  {
    id: 'quix-limon', marca: 'Quix', cat: 'cocina', nombre: 'Lavaloza Quix Limón',
    desc: 'Lavaloza concentrado con máximo poder desengrasante.',
    color: '#7AC74F', envase: 'botella', foto: 'quix-limon-750.webp', destacado: true,
    aromas: null,
    formatos: [
      { nombre: '500 ml', precio: 1890, foto: 'quix-limon-500.webp' },
      { nombre: '750 ml', precio: 2290, antes: 2590, foto: 'quix-limon-750.webp' },
      { nombre: '1,5 L recarga', precio: 4990, foto: 'quix-recarga-15l.webp' },
      { nombre: '5 L', precio: 8590, foto: 'quix-limon-5l.webp' },
    ],
    advertencias: [A.ninos, A.ojos],
  },
  {
    id: 'quix-ultra', marca: 'Quix', cat: 'cocina', nombre: 'Lavaloza Quix Ultra Concentrado',
    desc: 'Fórmula ultra concentrada: rinde 3 veces más.',
    color: '#2E5FD8', envase: 'botella', foto: 'quix-ultra-750.webp',
    aromas: null,
    formatos: [{ nombre: '750 ml', precio: 4590, antes: 4990 }],
    advertencias: [A.ninos, A.ojos],
  },

  // ---------- Ropa ----------
  {
    id: 'omo-liquido', marca: 'Omo', cat: 'ropa', nombre: 'Detergente líquido Omo Ultra Power',
    desc: 'Detergente líquido para lavadora, 5× tecnología en remoción de manchas.',
    color: '#2E5FD8', envase: 'botella', foto: 'omo-liquido-3l.webp', destacado: true,
    aromas: null,
    formatos: [
      { nombre: '3 L botella', precio: 11490, antes: 11990, foto: 'omo-liquido-3l.webp' },
      { nombre: '3 L recarga', precio: 8490, foto: 'omo-recarga-3l.webp' },
    ],
    advertencias: [A.ninos, A.ojos, A.ingerir],
  },
  {
    id: 'omo-polvo', marca: 'Omo', cat: 'ropa', nombre: 'Detergente en polvo Omo Ultra Power',
    desc: 'Detergente en polvo concentrado para lavadora y lavado a mano.',
    color: '#2E5FD8', envase: 'bidon', foto: 'omo-polvo-27kg.webp',
    aromas: null,
    formatos: [{ nombre: '2,7 kg', precio: 10990, antes: 12290 }],
    advertencias: [A.ninos, A.ojos, A.ingerir],
  },
  {
    id: 'bio-frescura', marca: 'Bio Frescura', cat: 'ropa', nombre: 'Detergente líquido Bio Frescura',
    desc: 'Detergente líquido para lavadora.',
    color: '#3FA34D', envase: 'bidon', foto: 'bio-frescura-3l.webp',
    aromas: ['Bosque Nativo', 'Campos de Hielo', 'Desierto Florido'],
    formatos: [
      { nombre: '3 L', precio: 5490 },
      { nombre: '6 L', precio: 8990, antes: 9990 },
    ],
    advertencias: [A.ninos, A.ojos, A.ingerir],
  },
  {
    id: 'downy-suavizante', marca: 'Downy', cat: 'ropa', nombre: 'Suavizante Downy concentrado',
    desc: 'Suavizante concentrado: ropa suave y perfumada.',
    color: '#5DB7E8', envase: 'botella', foto: null,
    aromas: ['Brisa Intenso', 'Místico', 'Lirios de Campo'],
    formatos: [
      { nombre: '500 ml', precio: 2490 },
      { nombre: '1 L', precio: 4490, antes: 4990 },
    ],
    advertencias: [A.ninos, A.ingerir],
  },

  // ---------- Aseo personal ----------
  {
    id: 'ballerina-shampoo', marca: 'Ballerina', cat: 'personal', nombre: 'Shampoo Ballerina doypack',
    desc: 'Shampoo en doypack económico, para toda la familia.',
    color: '#E58AC0', envase: 'dosificador', foto: null,
    aromas: ['Fuerza y Cuidado', 'Manzanilla'],
    formatos: [{ nombre: '750 ml', precio: 1390 }],
    advertencias: [A.ojos],
  },
  {
    id: 'ballerina-jabon', marca: 'Ballerina', cat: 'personal', nombre: 'Jabón líquido Ballerina doypack',
    desc: 'Jabón líquido en crema para rellenar tu dispensador.',
    color: '#F3D9B1', envase: 'dosificador', foto: null,
    aromas: ['Avena y Almendra', 'Piel Sensible'],
    formatos: [{ nombre: '750 ml', precio: 1390 }],
    advertencias: [A.ojos],
  },
  {
    id: 'ballerina-crema', marca: 'Ballerina', cat: 'personal', nombre: 'Crema para peinar Ballerina',
    desc: 'Crema para peinar, ondas y rizos definidos.',
    color: '#9B59D0', envase: 'dosificador', foto: null,
    aromas: null,
    formatos: [{ nombre: '200 ml', precio: 2990 }],
    advertencias: [A.ojos],
  },
  {
    id: 'herbal-shampoo', marca: 'Herbal Essences', cat: 'personal', nombre: 'Shampoo Herbal Essences',
    desc: 'Shampoo para uso diario.',
    color: '#7AC74F', envase: 'dosificador', foto: null,
    aromas: null,
    formatos: [{ nombre: '400 ml', precio: 4490, antes: 4990 }],
    advertencias: [A.ojos],
  },
  {
    id: 'herbal-acondicionador', marca: 'Herbal Essences', cat: 'personal', nombre: 'Acondicionador Herbal Essences',
    desc: 'Acondicionador para uso diario.',
    color: '#E58AC0', envase: 'dosificador', foto: null,
    aromas: null,
    formatos: [{ nombre: '400 ml', precio: 4490 }],
    advertencias: [A.ojos],
  },
  {
    id: 'venus-maquina', marca: 'Venus', cat: 'personal', nombre: 'Máquina de afeitar Venus',
    desc: 'Máquina de afeitar para mujer.',
    color: '#5BC0BE', envase: 'navaja', foto: null,
    aromas: null,
    formatos: [{ nombre: '1 unidad', precio: 5990 }],
    advertencias: [A.filo],
  },
];

// Packs: items = [producto, índice del formato, aroma (o null)]
export const PACKS = [
  {
    id: 'pack-ropa', nombre: 'Pack lavado',
    desc: 'Detergente Omo 3 L + suavizante Downy 1 L.',
    items: [['omo-liquido', 0, null], ['downy-suavizante', 1, 'Brisa Intenso']],
    precio: 14990,
  },
  {
    id: 'pack-cocina', nombre: 'Pack cocina',
    desc: 'Lavaloza Quix 750 ml + toallas Nova.',
    items: [['quix-limon', 1, null], ['nova-toalla', 0, null]],
    precio: 4990,
  },
  {
    id: 'pack-casa', nombre: 'Pack casa',
    desc: 'Papel higiénico Elite 18 rollos + servilletas Elite.',
    items: [['elite-ultra', 0, null], ['elite-servilletas', 0, null]],
    precio: 14990,
  },
  {
    id: 'pack-ballerina', nombre: 'Pack Ballerina',
    desc: 'Shampoo + jabón líquido Ballerina.',
    items: [['ballerina-shampoo', 0, 'Fuerza y Cuidado'], ['ballerina-jabon', 0, 'Avena y Almendra']],
    precio: 2490,
  },
];
