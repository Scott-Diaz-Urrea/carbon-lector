/* Paleta de Colorín.
   - Barra: el color elegido + un color vivo por familia en orden de arcoíris + blanco
     y negro + botón "Más colores".
   - Hoja "Más colores": cada familia con 4 tonos (claro → oscuro), los últimos
     colores usados y un selector libre.
   - Libros "por números": la barra muestra los colores numerados de NUMBER_KEY. */
import { NUMBER_KEY } from './books.js';

export const FAMILIES = [
  { name: 'Rojo', shades: ['#FFCDD2', '#EF9A9A', '#E53935', '#B71C1C'] },
  { name: 'Naranjo', shades: ['#FFE0B2', '#FFB74D', '#FB8C00', '#E65100'] },
  { name: 'Amarillo', shades: ['#FFF9C4', '#FFF176', '#FFD600', '#F9A825'] },
  { name: 'Verde limón', shades: ['#F0F4C3', '#DCE775', '#C0CA33', '#827717'] },
  { name: 'Verde', shades: ['#C8E6C9', '#81C784', '#43A047', '#1B5E20'] },
  { name: 'Turquesa', shades: ['#B2DFDB', '#4DB6AC', '#00897B', '#004D40'] },
  { name: 'Celeste', shades: ['#B3E5FC', '#4FC3F7', '#039BE5', '#01579B'] },
  { name: 'Azul', shades: ['#C5CAE9', '#7986CB', '#3949AB', '#1A237E'] },
  { name: 'Morado', shades: ['#E1BEE7', '#BA68C8', '#8E24AA', '#4A148C'] },
  { name: 'Rosado', shades: ['#F8BBD0', '#F06292', '#D81B60', '#880E4F'] },
  { name: 'Café', shades: ['#D7CCC8', '#A1887F', '#6D4C41', '#3E2723'] },
  { name: 'Piel', shades: ['#FFE5CC', '#F2C094', '#C68642', '#8D5524'] },
  { name: 'Gris', shades: ['#ECEFF1', '#B0BEC5', '#78909C', '#37474F'] },
];
const BASIC = FAMILIES.map(function (f) { return { color: f.shades[2], name: f.name }; })
  .concat([{ color: '#FFFFFF', name: 'Blanco' }, { color: '#212121', name: 'Negro' }]);

const RKEY = 'colorin_recientes';
export function recents() { try { return JSON.parse(localStorage.getItem(RKEY)) || []; } catch (e) { return []; } }
export function pushRecent(c) {
  const r = recents().filter(function (x) { return x !== c; });
  r.unshift(c);
  try { localStorage.setItem(RKEY, JSON.stringify(r.slice(0, 8))); } catch (e) { /* sin espacio */ }
}

function nameOf(c) {
  for (const f of FAMILIES) { const i = f.shades.indexOf(c); if (i !== -1) return f.name + ' ' + ['claro', 'suave', '', 'oscuro'][i]; }
  const b = BASIC.find(function (x) { return x.color === c; });
  return b ? b.name : 'Color';
}

export function barHTML(current, numbered) {
  const items = numbered
    ? NUMBER_KEY.map(function (k) { return '<button class="sw num' + (k.color === current ? ' on' : '') + '" data-color="' + k.color + '" style="--sw:' + k.color + '" aria-label="' + k.n + ' ' + k.name + '"><b>' + k.n + '</b></button>'; }).join('')
    : BASIC.map(function (b) { return '<button class="sw' + (b.color === current ? ' on' : '') + '" data-color="' + b.color + '" style="--sw:' + b.color + '" aria-label="' + b.name + '"></button>'; }).join('');
  return '<div class="palette-bar' + (numbered ? ' numbered' : '') + '"><span class="current" style="--sw:' + current + '" aria-label="Color elegido"></span>' +
    '<div class="swatches">' + items + '</div>' +
    '<button class="more" data-act="more" aria-label="Más colores"><span class="rainbow"></span><small>Más</small></button></div>';
}

export function sheetHTML(current) {
  const rec = recents();
  const sw = function (c) { return '<button class="sw' + (c === current ? ' on' : '') + '" data-color="' + c + '" style="--sw:' + c + '" aria-label="' + nameOf(c) + '"></button>'; };
  return '<div class="sheet-back" data-act="close-sheet"></div><div class="sheet" role="dialog" aria-label="Más colores">' +
    '<div class="sheet-head"><b>Elige un color</b><button class="icon-btn small" data-act="close-sheet" aria-label="Cerrar">✕</button></div>' +
    (rec.length ? '<p class="sheet-label">Usados hace poco</p><div class="sheet-row">' + rec.map(sw).join('') + '</div>' : '') +
    '<p class="sheet-label">Todos los colores</p><div class="sheet-grid">' +
    FAMILIES.map(function (f) { return '<div class="fam" aria-label="' + f.name + '">' + f.shades.map(sw).join('') + '</div>'; }).join('') +
    '<div class="fam">' + sw('#FFFFFF') + sw('#212121') + '<label class="sw picker" aria-label="Otro color"><input type="color" value="#00BCD4"></label></div></div></div>';
}
