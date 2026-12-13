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
    id: 'nova-clasica', marca: 'Nova', cat: 'papel', nombre: 'Toalla de papel Nova Clásica',
    desc: 'Toalla de papel absorbente para la cocina.',
    color: '#FFFFFF', envase: 'rollo', foto: 'nova-clasica.webp',
    aromas: null,
    formatos: [{ nombre: '3 rollos', precio: 2990 }],
    advertencias: [],
  },
  {
    id: 'nova-ultra', marca: 'Nova', cat: 'papel', nombre: 'Toalla de papel Nova Ultra MegaRollo',
    desc: 'Toalla de papel Nova Ultra, más absorbente, en mega rollos.',
    color: '#FFFFFF', envase: 'rollo', foto: 'nova-ultra.webp',
    aromas: null,
    formatos: [{ nombre: '2 rollos', precio: 4490, antes: 4990 }],
    advertencias: [],
  },
  {
    id: 'swan-premium', marca: 'Swan', cat: 'papel', nombre: 'Papel higiénico Swan Premium doble hoja',
    desc: 'Papel higiénico Swan Premium, más suave, rollos de 50 m.',
    color: '#FFFFFF', envase: 'rollo', foto: 'swan-premium.webp',
    aromas: null,
    formatos: [{ nombre: '4 rollos', precio: 2990 }],
    advertencias: [],
  },
  {
    id: 'swan-rendidor', marca: 'Swan', cat: 'papel', nombre: 'Papel higiénico Swan Rendidor doble hoja',
    desc: 'Papel higiénico Swan Rendidor, doble hoja, rollos de 20 m.',
    color: '#FFFFFF', envase: 'rollo', foto: 'swan-rendidor.webp',
    aromas: null,
    formatos: [{ nombre: '6 rollos', precio: 2490 }],
    advertencias: [],
  },
  {
    id: 'swan-toalla-ultra', marca: 'Swan', cat: 'papel', nombre: 'Toalla de papel Swan Ultra',
    desc: 'Toalla de papel Swan Ultra doble hoja, rollo de 70 m.',
    color: '#FFFFFF', envase: 'rollo', foto: 'swan-toalla-ultra.webp',
    aromas: null,
    formatos: [{ nombre: '1 rollo 70 m', precio: 3490 }],
    advertencias: [],
  },

  {
    id: 'nova-gigante', marca: 'Nova', cat: 'papel', nombre: 'Toalla de papel Nova Doble Hoja Gigante',
    desc: 'Un solo rollo gigante de 100 m, doble hoja.',
    color: '#FFFFFF', envase: 'rollo', foto: 'nova-gigante.webp',
    aromas: null,
    formatos: [
      { nombre: '1 rollo 100 m', precio: 3990, antes: 4490 },
    ],
    advertencias: [],
  },
  {
    id: 'nova-evolution', marca: 'Nova', cat: 'papel', nombre: 'Toalla de papel Nova Evolution',
    desc: 'Toalla Nova Evolution, más absorción.',
    color: '#FFFFFF', envase: 'rollo', foto: 'nova-evolution.webp', nuevo: true,
    aromas: null,
    formatos: [
      { nombre: '3 rollos', precio: 2490 },
    ],
    advertencias: [],
  },
  {
    id: 'nova-extra-diseno', marca: 'Nova', cat: 'papel', nombre: 'Toalla de papel Nova Extra Diseño',
    desc: 'Toalla de papel doble hoja con diseño.',
    color: '#FFFFFF', envase: 'rollo', foto: 'nova-extra-diseno.webp',
    aromas: null,
    formatos: [
      { nombre: '3 rollos', precio: 2290 },
    ],
    advertencias: [],
  },
  {
    id: 'elite-panuelos', marca: 'Elite', cat: 'papel', nombre: 'Pañuelos faciales Elite doble hoja',
    desc: 'Tripack de cajas de pañuelos desechables, 90 unidades cada una.',
    color: '#FFFFFF', envase: 'rollo', foto: 'elite-panuelos-3.webp',
    aromas: null,
    formatos: [
      { nombre: '3 cajas', precio: 2590 },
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
      { nombre: '10 L', precio: 15990, antes: 16990, foto: 'quix-limon-10l.webp' },
    ],
    advertencias: [A.ninos, A.ojos],
  },
  {
    id: 'quix-ultra', marca: 'Quix', cat: 'cocina', nombre: 'Lavaloza Quix Ultra Concentrado',
    desc: 'Fórmula ultra concentrada: rinde 3 veces más.',
    color: '#2E5FD8', envase: 'botella', foto: 'quix-ultra-750.webp',
    aromas: null,
    formatos: [
      { nombre: '750 ml', precio: 4590, antes: 4990, foto: 'quix-ultra-750.webp' },
      { nombre: '300 ml', precio: 1990, foto: 'quix-ultra-300.webp' },
      { nombre: '450 ml recarga', precio: 2290, foto: 'quix-ultra-recarga-450.webp' },
    ],
    advertencias: [A.ninos, A.ojos],
  },

  {
    id: 'quix-ultra-yellow', marca: 'Quix', cat: 'cocina', nombre: 'Lavaloza Quix Ultra Yellow',
    desc: 'Lavaloza ultra concentrado: rinde 3 veces más.',
    color: '#F4C430', envase: 'botella', foto: 'quix-ultra-yellow-500.webp', nuevo: true,
    aromas: null,
    formatos: [
      { nombre: '500 ml', precio: 2290 },
    ],
    advertencias: [A.ninos, A.ojos],
  },
  {
    id: 'quix-pureza', marca: 'Quix', cat: 'cocina', nombre: 'Lavaloza Quix Pureza Esencial',
    desc: 'Lavaloza concentrado con bioactivos, suave con las manos.',
    color: '#C9E4A6', envase: 'botella', foto: 'quix-pureza-12l.webp',
    aromas: null,
    formatos: [
      { nombre: '1,2 L', precio: 4790, antes: 4990 },
    ],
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
    formatos: [
      { nombre: '2,7 kg', precio: 10990, antes: 12290, foto: 'omo-polvo-27kg.webp' },
      { nombre: '5 kg', precio: 17990, foto: 'omo-polvo-5kg.webp' },
    ],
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
    id: 'downy-brisa', marca: 'Downy', cat: 'ropa', nombre: 'Suavizante Downy Brisa Intenso',
    desc: 'Suavizante concentrado: ropa suave y perfumada.',
    color: '#5DB7E8', envase: 'botella', foto: 'downy-brisa-1l.webp',
    aromas: null,
    formatos: [
      { nombre: '500 ml', precio: 2490, foto: 'downy-brisa-500.webp' },
      { nombre: '1 L', precio: 4490, antes: 4990, foto: 'downy-brisa-1l.webp' },
    ],
    advertencias: [A.ninos, A.ingerir],
  },
  {
    id: 'downy-mistico', marca: 'Downy', cat: 'ropa', nombre: 'Suavizante Downy Místico concentrado',
    desc: 'Suavizante concentrado aroma Místico, rinde 3,6 L.',
    color: '#7B4FB3', envase: 'botella', foto: 'downy-mistico-900.webp',
    aromas: null,
    formatos: [{ nombre: '900 ml', precio: 4290 }],
    advertencias: [A.ninos, A.ingerir],
  },

  {
    id: 'omo-piel-sensible', marca: 'Omo', cat: 'ropa', nombre: 'Detergente líquido Omo Piel Sensible',
    desc: 'Detergente líquido para pieles sensibles.',
    color: '#E8B4C8', envase: 'botella', foto: 'omo-piel-sensible-3l.webp',
    aromas: null,
    formatos: [
      { nombre: '3 L botella', precio: 13490, antes: 13990, foto: 'omo-piel-sensible-3l.webp' },
      { nombre: '3 L recarga', precio: 10990, foto: 'omo-piel-sensible-recarga-3l.webp' },
    ],
    advertencias: [A.ninos, A.ojos, A.ingerir],
  },
  {
    id: 'omo-aloe', marca: 'Omo', cat: 'ropa', nombre: 'Detergente líquido Omo Aloe Vera',
    desc: 'Detergente líquido con aloe vera.',
    color: '#5BA05B', envase: 'botella', foto: 'omo-aloe-3l.webp',
    aromas: null,
    formatos: [
      { nombre: '3 L', precio: 11990 },
    ],
    advertencias: [A.ninos, A.ojos, A.ingerir],
  },
  {
    id: 'omo-polvo-aloe', marca: 'Omo', cat: 'ropa', nombre: 'Detergente en polvo Omo Aloe Vera',
    desc: 'Detergente en polvo con aloe vera.',
    color: '#5BA05B', envase: 'bidon', foto: 'omo-polvo-aloe-27kg.webp',
    aromas: null,
    formatos: [
      { nombre: '2,7 kg', precio: 9990, antes: 10990 },
    ],
    advertencias: [A.ninos, A.ojos, A.ingerir],
  },
  {
    id: 'omo-diluir', marca: 'Omo', cat: 'ropa', nombre: 'Detergente Omo Ultra Power para diluir',
    desc: 'Botella de 500 ml que se diluye en agua y rinde 3 L.',
    color: '#2E5FD8', envase: 'botella', foto: 'omo-diluir-500.webp', nuevo: true,
    aromas: null,
    formatos: [
      { nombre: '500 ml (rinde 3 L)', precio: 3990 },
    ],
    advertencias: [A.ninos, A.ojos, A.ingerir],
  },
  {
    id: 'omo-piel-diluir', marca: 'Omo', cat: 'ropa', nombre: 'Detergente Omo Piel Sensible para preparar',
    desc: 'Hipoalergénico. Botella de 500 ml que se diluye en agua y rinde 3 L.',
    color: '#E8B4C8', envase: 'botella', foto: 'omo-hipo-diluir-500.webp', nuevo: true,
    aromas: null,
    formatos: [
      { nombre: '500 ml (rinde 3 L)', precio: 3990 },
    ],
    advertencias: [A.ninos, A.ojos, A.ingerir],
  },
  {
    id: 'omo-profesional', marca: 'Omo', cat: 'ropa', nombre: 'Detergente líquido Omo Profesional',
    desc: 'Formato grande para lavanderías, negocios o familias numerosas.',
    color: '#2E5FD8', envase: 'bidon', foto: 'omo-profesional-5l.webp',
    aromas: null,
    formatos: [
      { nombre: '5 L', precio: 19990, antes: 21990 },
    ],
    advertencias: [A.ninos, A.ojos, A.ingerir],
  },
  {
    id: 'downy-brisa-verano', marca: 'Downy', cat: 'ropa', nombre: 'Suavizante Downy Brisa de Verano',
    desc: 'Suavizante concentrado, rinde 4 L.',
    color: '#5DB7E8', envase: 'botella', foto: 'downy-brisa-verano-1l.webp',
    aromas: null,
    formatos: [
      { nombre: '1 L', precio: 4490 },
    ],
    advertencias: [A.ninos, A.ingerir],
  },
  {
    id: 'downy-verano-tropical', marca: 'Downy', cat: 'ropa', nombre: 'Suavizante Downy Verano Tropical',
    desc: 'Suavizante concentrado aroma tropical.',
    color: '#F59E42', envase: 'botella', foto: 'downy-verano-tropical-500.webp', nuevo: true,
    aromas: null,
    formatos: [
      { nombre: '500 ml', precio: 2490 },
    ],
    advertencias: [A.ninos, A.ingerir],
  },

  // ---------- Aseo personal ----------
  {
    id: 'ballerina-fuerza', marca: 'Ballerina', cat: 'personal', nombre: 'Shampoo Ballerina Fuerza y Cuidado',
    desc: 'Shampoo con probiótico y biotina.',
    color: '#E58AC0', envase: 'dosificador', foto: 'ballerina-sh-fuerza.webp',
    aromas: null,
    formatos: [{ nombre: '750 ml', precio: 2490 }],
    advertencias: [A.ojos],
  },
  {
    id: 'ballerina-ac-fuerza', marca: 'Ballerina', cat: 'personal', nombre: 'Acondicionador Ballerina Fuerza y Cuidado',
    desc: 'Acondicionador con probiótico y biotina.',
    color: '#E58AC0', envase: 'dosificador', foto: 'ballerina-ac-fuerza.webp',
    aromas: null,
    formatos: [{ nombre: '750 ml', precio: 2490 }],
    advertencias: [A.ojos],
  },
  {
    id: 'ballerina-manzanilla', marca: 'Ballerina', cat: 'personal', nombre: 'Shampoo Ballerina Manzanilla',
    desc: 'Shampoo de manzanilla para un brillo luminoso.',
    color: '#F4D35E', envase: 'dosificador', foto: 'ballerina-sh-manzanilla.webp',
    aromas: null,
    formatos: [{ nombre: '750 ml', precio: 2290, antes: 2490 }],
    advertencias: [A.ojos],
  },
  {
    id: 'ballerina-brillo', marca: 'Ballerina', cat: 'personal', nombre: 'Shampoo Ballerina Brillo Total',
    desc: 'Shampoo de la línea Brillo Total.',
    color: '#F28B82', envase: 'dosificador', foto: 'ballerina-sh-brillo.webp',
    aromas: null,
    formatos: [{ nombre: '750 ml', precio: 2490 }],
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
    id: 'herbal-sh-coco', marca: 'Herbal Essences', cat: 'personal', nombre: 'Shampoo Herbal Essences Agua de Coco y Jazmín',
    desc: 'Shampoo hidratante con notas de agua de coco y jazmín.',
    color: '#A8D8E8', envase: 'dosificador', foto: 'herbal-sh-coco.webp',
    aromas: null,
    formatos: [{ nombre: '400 ml', precio: 4490, antes: 4990 }],
    advertencias: [A.ojos],
  },
  {
    id: 'herbal-sh-pitahaya', marca: 'Herbal Essences', cat: 'personal', nombre: 'Shampoo Herbal Essences Pitahaya y Menta',
    desc: 'Shampoo de limpieza refrescante con notas de pitahaya y menta.',
    color: '#C2185B', envase: 'dosificador', foto: 'herbal-sh-pitahaya.webp',
    aromas: null,
    formatos: [{ nombre: '400 ml', precio: 4490 }],
    advertencias: [A.ojos],
  },
  {
    id: 'herbal-ac-coco', marca: 'Herbal Essences', cat: 'personal', nombre: 'Acondicionador Herbal Essences Agua de Coco y Jazmín',
    desc: 'Acondicionador hidratante con notas de agua de coco y jazmín.',
    color: '#A8D8E8', envase: 'dosificador', foto: 'herbal-ac-coco.webp',
    aromas: null,
    formatos: [{ nombre: '400 ml', precio: 4490 }],
    advertencias: [A.ojos],
  },
  {
    id: 'herbal-ac-pitahaya', marca: 'Herbal Essences', cat: 'personal', nombre: 'Acondicionador Herbal Essences Pitahaya y Menta',
    desc: 'Acondicionador de hidratación refrescante con notas de pitahaya y menta.',
    color: '#C2185B', envase: 'dosificador', foto: 'herbal-ac-pitahaya.webp',
    aromas: null,
    formatos: [{ nombre: '400 ml', precio: 4490 }],
    advertencias: [A.ojos],
  },
  {
    id: 'venus-extra-suave', marca: 'Venus', cat: 'personal', nombre: 'Máquina de afeitar Venus Extra Suave Sensitive',
    desc: 'Máquina de afeitar recargable para mujer, para piel sensible.',
    color: '#A8E6CF', envase: 'navaja', foto: 'venus-extra-suave.webp',
    aromas: null,
    formatos: [{ nombre: '1 unidad', precio: 6990 }],
    advertencias: [A.filo],
  },
  {
    id: 'ballerina-repara', marca: 'Ballerina', cat: 'personal', nombre: 'Shampoo Ballerina Repara Hidrata',
    desc: 'Shampoo con aceites esenciales para cabello dañado.',
    color: '#D9534F', envase: 'dosificador', foto: 'ballerina-sh-repara.webp',
    aromas: null,
    formatos: [
      { nombre: '750 ml', precio: 2690 },
    ],
    advertencias: [A.ojos],
  },
  {
    id: 'ballerina-ac-repara', marca: 'Ballerina', cat: 'personal', nombre: 'Acondicionador Ballerina Repara Hidrata',
    desc: 'Acondicionador con aceites esenciales.',
    color: '#D9534F', envase: 'dosificador', foto: 'ballerina-ac-repara.webp',
    aromas: null,
    formatos: [
      { nombre: '750 ml', precio: 2690 },
    ],
    advertencias: [A.ojos],
  },
  {
    id: 'ballerina-maqui', marca: 'Ballerina', cat: 'personal', nombre: 'Shampoo Ballerina Maqui, Açaí y Té Verde',
    desc: 'Shampoo antioxidante con maqui, açaí y té verde.',
    color: '#6A3D8F', envase: 'dosificador', foto: 'ballerina-sh-maqui.webp',
    aromas: null,
    formatos: [
      { nombre: '750 ml', precio: 2290 },
    ],
    advertencias: [A.ojos],
  },
  {
    id: 'ballerina-ac-brillo', marca: 'Ballerina', cat: 'personal', nombre: 'Acondicionador Ballerina Brillo Total',
    desc: 'Acondicionador de la línea Brillo Total.',
    color: '#F28B82', envase: 'dosificador', foto: 'ballerina-ac-brillo.webp', nuevo: true,
    aromas: null,
    formatos: [
      { nombre: '750 ml', precio: 2490 },
    ],
    advertencias: [A.ojos],
  },
  {
    id: 'ballerina-crema-brillo', marca: 'Ballerina', cat: 'personal', nombre: 'Crema de tratamiento Ballerina Brillo Total',
    desc: 'Crema de tratamiento capilar Brillo Total.',
    color: '#F28B82', envase: 'dosificador', foto: 'ballerina-crema-brillo.webp', nuevo: true,
    aromas: null,
    formatos: [
      { nombre: '300 ml', precio: 2990 },
    ],
    advertencias: [A.ojos],
  },
  {
    id: 'venus-breeze', marca: 'Venus', cat: 'personal', nombre: 'Máquina de afeitar Venus Comfort Breeze',
    desc: 'Máquina de afeitar con barras de gel humectante incorporadas.',
    color: '#C9B6E4', envase: 'navaja', foto: 'venus-comfort-breeze.webp',
    aromas: null,
    formatos: [
      { nombre: '1 unidad', precio: 8990, antes: 9990 },
    ],
    advertencias: [A.filo],
  },
  {
    id: 'venus-snap', marca: 'Venus', cat: 'personal', nombre: 'Máquina de afeitar Venus Snap',
    desc: 'Máquina compacta, fácil de llevar.',
    color: '#F59E42', envase: 'navaja', foto: 'venus-snap.webp', nuevo: true,
    aromas: null,
    formatos: [
      { nombre: '1 unidad', precio: 4990 },
    ],
    advertencias: [A.filo],
  },
];

// Packs: items = [producto, índice del formato, aroma (o null)]
export const PACKS = [
  {
    id: 'pack-ropa', nombre: 'Pack lavado',
    desc: 'Detergente Omo 3 L + suavizante Downy 1 L.',
    items: [['omo-liquido', 0, null], ['downy-brisa', 1, null]],
    precio: 14990,
  },
  {
    id: 'pack-cocina', nombre: 'Pack cocina',
    desc: 'Lavaloza Quix 750 ml + toallas Nova.',
    items: [['quix-limon', 1, null], ['nova-clasica', 0, null]],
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
    desc: 'Shampoo + acondicionador Ballerina Fuerza y Cuidado.',
    items: [['ballerina-fuerza', 0, null], ['ballerina-ac-fuerza', 0, null]],
    precio: 4490,
  },
  {
    id: 'pack-preparar', nombre: 'Pack Omo para preparar',
    desc: 'Omo Ultra Power + Omo Piel Sensible para preparar: rinden 6 L.',
    items: [['omo-diluir', 0, null], ['omo-piel-diluir', 0, null]],
    precio: 6990,
  },
  {
    id: 'pack-quix', nombre: 'Pack Quix',
    desc: 'Quix Limón 750 ml + recarga Quix Ultra 450 ml.',
    items: [['quix-limon', 1, null], ['quix-ultra', 2, null]],
    precio: 3990,
  },
];
