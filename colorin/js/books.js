/* Catálogo de libros de Colorín. Solo láminas reales en línea negra (PNG):
   las que vienen incluidas en img/ y las que cada familia importa desde su
   teléfono o computador (se guardan en el dispositivo, ver store.js).
   Agregar una lámina incluida = copiar el PNG a img/ y sumar {id, title, image}.
   Usar siempre PNG con fondo blanco y líneas cerradas (el JPG trae ruido de
   compresión; si llega uno, pasarlo por el importador, que lo limpia).
   Las láminas creadas con generador/generar.py llegan por catalogo.js (archivo generado). */
import { CATALOGO } from './catalogo.js';

/* Clave de "colorear por números": el número impreso en la lámina = este color.
   Es la misma clave que pide el prompt maestro (PROMPTS.md), para que las láminas
   generadas calcen con la paleta numerada. */
export const NUMBER_KEY = [
  { n: 1, color: '#FFD600', name: 'Amarillo' },
  { n: 2, color: '#4FC3F7', name: 'Celeste' },
  { n: 3, color: '#F48FB1', name: 'Rosado' },
  { n: 4, color: '#FB8C00', name: 'Naranjo' },
  { n: 5, color: '#66BB6A', name: 'Verde' },
  { n: 6, color: '#8D6E63', name: 'Café' },
  { n: 7, color: '#AB47BC', name: 'Morado' },
  { n: 8, color: '#E53935', name: 'Rojo' },
  { n: 9, color: '#3949AB', name: 'Azul' },
  { n: 10, color: '#B0BEC5', name: 'Gris' },
];

export const BOOKS = [
  { id: 'peques', title: 'Para los más peques', age: '2 a 4 años', color: '#FFB74D',
    desc: 'Dibujos grandes y simples, fáciles de pintar con el dedo.', pages: [] },
  { id: 'tiernos', title: 'Animalitos tiernos', age: '4 a 7 años', color: '#F06292',
    desc: 'Animales y personajes tiernos con ojos grandes.', pages: [] },
  { id: 'numeros', title: 'Colorear por números', age: '4 a 8 años', color: '#4FC3F7', numbered: true,
    desc: 'Cada número es un color: busca el número en la paleta.', pages: [] },
  { id: 'aventuras', title: 'Aventuras y héroes', age: '6 a 10 años', color: '#81C784',
    desc: 'Héroes, autos, dinosaurios y escenas con más detalle.', pages: [
      { id: 'ciudad', title: 'Héroe en la ciudad', image: 'img/heroe-ciudad.png' },
      { id: 'carrera', title: 'Auto de carrera', image: 'img/auto-carrera.png' },
      { id: 'vintage', title: 'Auto antiguo', image: 'img/auto-vintage.png' },
    ] },
  { id: 'mandalas', title: 'Mandalas', age: '7 a 12 años', color: '#BA68C8',
    desc: 'Muchas piezas pequeñas para pintar con calma.', pages: [
      { id: 'mflor', title: 'Mandala flor', image: 'img/mandala-flor.png' },
      { id: 'mpetalos', title: 'Mandala pétalos', image: 'img/mandala-petalos.png' },
    ] },
  { id: 'paisajes', title: 'Paisajes', age: '8 a 12 años', color: '#26A69A',
    desc: 'Montañas, campo, bosque y playa con mucho detalle.', pages: [
      { id: 'bosque', title: 'Bosque', image: 'img/paisaje-bosque.png', horizon: true },
      { id: 'montana', title: 'Montaña', image: 'img/paisaje-montana.png' },
      { id: 'campo', title: 'Campo', image: 'img/paisaje-campo.png' },
      { id: 'playa', title: 'Playa y castillo', image: 'img/playa-castillo.png' },
    ] },
  { id: 'libre', title: 'Dibujo libre', age: 'Todas las edades', color: '#90A4AE', blank: true,
    desc: 'Una hoja en blanco para dibujar lo que quieras.', pages: [
      { id: 'hoja1', title: 'Hoja 1', blank: true },
      { id: 'hoja2', title: 'Hoja 2', blank: true },
      { id: 'hoja3', title: 'Hoja 3', blank: true },
    ] },
];

/* Láminas del generador, al final de cada libro (después de las incluidas a mano). */
CATALOGO.forEach(function (e) {
  const b = BOOKS.find(function (x) { return x.id === e.book; });
  if (b && !b.pages.some(function (p) { return p.id === e.id; })) b.pages.push({ id: e.id, title: e.title, image: e.image });
});

export function bookById(id) { return BOOKS.find(function (b) { return b.id === id; }); }

/* Páginas del libro: las incluidas + las importadas (que llegan desde store.js). */
export function bookPages(book, imported) {
  return book.pages.concat(imported.filter(function (l) { return l.book === book.id; }).map(function (l) {
    return { id: 'u' + l.id, title: l.title, blob: l.blob, imported: l.id };
  }));
}

const BLANK = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1300"><rect width="1000" height="1300" fill="#fff"/></svg>');
const blobUrls = new Map();
export function pageSrc(page) {
  if (page.blank) return BLANK;
  if (page.blob) {
    if (!blobUrls.has(page.blob)) blobUrls.set(page.blob, URL.createObjectURL(page.blob));
    return blobUrls.get(page.blob);
  }
  return page.image;
}
