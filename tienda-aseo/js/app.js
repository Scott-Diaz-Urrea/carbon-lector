import { TIENDA, CATEGORIAS, MARCAS, PRODUCTOS, PACKS } from './datos.js';
import { envaseSVG, packSVG, logoSVG } from './arte.js';

// ---------------------------------------------------------------
// Utilidades
// ---------------------------------------------------------------
const $ = sel => document.querySelector(sel);
const fmt = new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 0 });
const peso = n => fmt.format(n);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const norm = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const prodById = id => PRODUCTOS.find(p => p.id === id);
const packById = id => PACKS.find(p => p.id === id);
const catById = id => CATEGORIAS.find(c => c.id === id);

const KEY = 'tienda_aseo_v1';
function cargar() {
  try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; }
}
const guardado = cargar();
const st = {
  filtro: { tipo: 'todo', valor: null }, // todo | cat | marca | ofertas | packs
  q: '',
  orden: 'destacados',
  marcaCat: null,
  carrito: Array.isArray(guardado.carrito) ? guardado.carrito : [],
  pedidos: Array.isArray(guardado.pedidos) ? guardado.pedidos : [],
  cliente: Object.assign({ nombre: '', entrega: '', comuna: '', direccion: '', retiro: 0, pago: 0, nota: '' }, guardado.cliente || {}),
};
function guardar() {
  try {
    localStorage.setItem(KEY, JSON.stringify({ carrito: st.carrito, pedidos: st.pedidos.slice(0, 5), cliente: st.cliente }));
  } catch { /* sin espacio: la tienda sigue funcionando igual */ }
}

function toast(txt) {
  const t = document.createElement('div');
  t.className = 'toast';
  t.textContent = txt;
  document.body.appendChild(t);
  requestAnimationFrame(() => t.classList.add('show'));
  setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 300); }, 2200);
}

const envaseDe = (p, f) => (/^[56] L|^[56],/.test(f.nombre) && ['botella', 'bidon'].includes(p.envase) ? 'bidon' : p.envase);
const simple = p => p.formatos.length === 1 && !p.aromas;
const enOferta = p => p.formatos.some(f => f.antes && f.antes > f.precio);

// Foto real si existe; si no (o si no carga), el dibujo del envase.
function fotoHTML(p, f, size) {
  const tipo = envaseDe(p, f);
  const foto = f.foto || p.foto;
  if (foto) {
    return `<img class="foto" src="img/productos/${esc(foto)}" alt="${esc(p.nombre)}" loading="lazy" ` +
      `data-tipo="${tipo}" data-color="${p.color}" data-size="${size}">`;
  }
  return envaseSVG(tipo, p.color, size);
}
document.addEventListener('error', e => {
  const img = e.target;
  if (img.tagName === 'IMG' && img.classList.contains('foto')) {
    const t = document.createElement('span');
    t.innerHTML = envaseSVG(img.dataset.tipo, img.dataset.color, +img.dataset.size);
    img.replaceWith(t.firstChild);
  }
}, true);

// ---------------------------------------------------------------
// Carrito
// ---------------------------------------------------------------
// Ítem de producto: {tipo:'p', id, f (índice formato), aroma, cant}
// Ítem de pack:     {tipo:'k', id, cant}
const claveItem = it => it.tipo === 'k' ? 'k:' + it.id : ['p', it.id, it.f, it.aroma || ''].join(':');

function packDisponible(k) {
  return k.items.every(([id, fi]) => { const p = prodById(id); return p && !p.agotado && p.formatos[fi]; });
}
function itemValido(it) {
  if (it.tipo === 'k') return !!packById(it.id) && packDisponible(packById(it.id));
  const p = prodById(it.id);
  return !!p && !p.agotado && !!p.formatos[it.f];
}
function precioItem(it) {
  return it.tipo === 'k' ? packById(it.id).precio : prodById(it.id).formatos[it.f].precio;
}
function nombreItem(it) {
  if (it.tipo === 'k') return packById(it.id).nombre;
  const p = prodById(it.id);
  return p.nombre + (it.aroma ? ' ' + it.aroma : '') + ' ' + p.formatos[it.f].nombre;
}
function agregar(it) {
  const k = claveItem(it);
  const ya = st.carrito.find(x => claveItem(x) === k);
  if (ya) ya.cant += it.cant; else st.carrito.push(it);
  guardar();
  pintarCarro();
}
function cambiarCant(clave, delta) {
  const i = st.carrito.findIndex(x => claveItem(x) === clave);
  if (i < 0) return;
  st.carrito[i].cant += delta;
  if (st.carrito[i].cant <= 0) st.carrito.splice(i, 1);
  guardar();
  pintarCarro();
}
const cantidadTotal = () => st.carrito.reduce((s, it) => s + it.cant, 0);
const subtotal = () => st.carrito.reduce((s, it) => s + precioItem(it) * it.cant, 0);
function costoDespacho() {
  if (st.cliente.entrega !== 'despacho') return 0;
  const c = TIENDA.comunas.find(c => c.nombre === st.cliente.comuna);
  if (!c) return 0;
  if (TIENDA.despachoGratisDesde && subtotal() >= TIENDA.despachoGratisDesde) return 0;
  return c.costo;
}
const valorSuelto = k => k.items.reduce((s, [id, fi]) => s + prodById(id).formatos[fi].precio, 0);

// ---------------------------------------------------------------
// Pantalla principal
// ---------------------------------------------------------------
function botonAgregar(p) {
  if (p.agotado) return '<span class="agotado-tag">Agotado</span>';
  if (simple(p)) {
    const clave = claveItem({ tipo: 'p', id: p.id, f: 0, aroma: null });
    const it = st.carrito.find(x => claveItem(x) === clave);
    if (it) {
      return `<div class="mini-stepper"><button data-menos="${clave}" aria-label="Uno menos">−</button>` +
        `<span>${it.cant}</span><button data-mas="${clave}" aria-label="Uno más">+</button></div>`;
    }
    return `<button class="btn-agregar" data-add="${p.id}">+ Agregar</button>`;
  }
  return `<button class="btn-agregar" data-prod="${p.id}">+ Agregar</button>`;
}

// Tamaño que se muestra en la tarjeta: el que está en oferta (si hay); si no, el más barato.
const formatoVitrina = p => p.formatos.find(x => x.antes && x.antes > x.precio) || p.formatos.reduce((a, b) => (b.precio < a.precio ? b : a));

function tarjetaProducto(p) {
  const f = formatoVitrina(p);
  const ahorro = f.antes && f.antes > f.precio ? f.antes - f.precio : 0;
  const varios = p.formatos.length > 1;
  return `<article class="card${p.agotado ? ' agotado' : ''}">
    <button class="card-img" data-prod="${p.id}" aria-label="Ver ${esc(p.nombre)}">${fotoHTML(p, f, 78)}
      ${ahorro ? `<span class="tag-desc">-${Math.round(ahorro / f.antes * 100)}%</span>` : p.nuevo ? '<span class="tag-nuevo">Nuevo</span>' : ''}</button>
    <div class="card-accion">${botonAgregar(p)}</div>
    <span class="card-marca">${esc(p.marca)}</span>
    <div class="precio"><b>${peso(f.precio)}</b>${ahorro ? ` <s>${peso(f.antes)}</s>` : ''}</div>
    ${ahorro ? `<span class="ahorra">Ahorra ${peso(ahorro)}</span>` : ''}
    <button class="card-nombre" data-prod="${p.id}">${esc(p.nombre)} ${esc(f.nombre)}</button>
    ${varios ? `<span class="card-formatos">También en ${p.formatos.filter(x => x !== f).map(x => esc(x.nombre)).join(' · ')}</span>` : ''}
  </article>`;
}

function tarjetaPack(k) {
  const envs = k.items.map(([id, fi]) => { const p = prodById(id); return [envaseDe(p, p.formatos[fi]), p.color]; });
  const ok = packDisponible(k);
  const ahorro = valorSuelto(k) - k.precio;
  return `<article class="card pack${ok ? '' : ' agotado'}">
    <button class="card-img" data-pack="${k.id}" aria-label="Ver ${esc(k.nombre)}">${packArte(k, envs)}
      ${ahorro > 0 ? `<span class="tag-desc">-${Math.round(ahorro / valorSuelto(k) * 100)}%</span>` : ''}</button>
    <div class="card-accion">${ok ? `<button class="btn-agregar" data-addpack="${k.id}">+ Agregar</button>` : '<span class="agotado-tag">No disponible</span>'}</div>
    <span class="card-marca">Pack</span>
    <div class="precio"><b>${peso(k.precio)}</b> <s>${peso(valorSuelto(k))}</s></div>
    ${ahorro > 0 ? `<span class="ahorra">Ahorra ${peso(ahorro)}</span>` : ''}
    <button class="card-nombre" data-pack="${k.id}">${esc(k.nombre)}: ${esc(k.desc)}</button>
  </article>`;
}

// Pack: fotos de sus productos lado a lado (o dibujos si no hay fotos).
function packArte(k, envs) {
  const conFoto = k.items.filter(([id, fi]) => { const p = prodById(id); return p.formatos[fi].foto || p.foto; });
  if (!conFoto.length) return packSVG(envs, 120);
  return `<span class="pack-fotos">${k.items.map(([id, fi]) => { const p = prodById(id); return `<span>${fotoHTML(p, p.formatos[fi], 70)}</span>`; }).join('')}</span>`;
}

function textoEntrega() {
  const c = st.cliente;
  if (c.entrega === 'despacho' && c.comuna) return 'Despacho · ' + c.comuna;
  if (c.entrega === 'retiro') return 'Retiro · ' + (TIENDA.retiros[c.retiro] || TIENDA.retiros[0]).nombre;
  return 'Elige despacho o retiro';
}

function ultimoPedidoHTML() {
  const ped = st.pedidos[0];
  if (!ped) return '';
  const fecha = new Date(ped.fecha).toLocaleDateString('es-CL', { day: 'numeric', month: 'long' });
  const resumen = ped.items.map(it => it.cant + ' × ' + it.nombre).slice(0, 3).join(', ') + (ped.items.length > 3 ? '…' : '');
  return `<section class="repetir">
    <div><b>Tu último pedido</b> <span class="muted">(${esc(fecha)})</span><br><span class="muted small">${esc(resumen)}</span></div>
    <button class="btn" data-act="repetir">↻ Repetir</button>
  </section>`;
}

function filas(titulo, productos, carrusel, verTodo) {
  if (!productos.length) return '';
  return `<section class="bloque"><div class="sec-cab"><h2 class="sec">${titulo}</h2>${verTodo ? `<button class="ver-todo" ${verTodo}>Ver todo →</button>` : ''}</div>
    <div class="${carrusel ? 'carrusel' : 'grid'}">${productos.map(tarjetaProducto).join('')}</div></section>`;
}

function ordenar(lista) {
  const min = p => formatoVitrina(p).precio;
  const r = lista.slice();
  if (st.orden === 'menor') r.sort((a, b) => min(a) - min(b));
  else if (st.orden === 'mayor') r.sort((a, b) => min(b) - min(a));
  else r.sort((a, b) => (b.destacado ? 1 : 0) - (a.destacado ? 1 : 0));
  return r;
}

// Vista de una lista con orden y, si hay varias marcas, filtro por marca.
function vistaLista(titulo, lista) {
  const marcas = [...new Set(lista.map(p => p.marca))];
  const visibles = ordenar(st.marcaCat && marcas.includes(st.marcaCat) ? lista.filter(p => p.marca === st.marcaCat) : lista);
  return `<section class="bloque">
    <div class="lista-cab">
      <div><h2 class="sec">${titulo}</h2><span class="muted small">${visibles.length} producto${visibles.length === 1 ? '' : 's'}</span></div>
      <label class="orden">Ordenar
        <select id="orden">
          <option value="destacados" ${st.orden === 'destacados' ? 'selected' : ''}>Destacados</option>
          <option value="menor" ${st.orden === 'menor' ? 'selected' : ''}>Menor precio</option>
          <option value="mayor" ${st.orden === 'mayor' ? 'selected' : ''}>Mayor precio</option>
        </select>
      </label>
    </div>
    ${marcas.length > 1 ? `<div class="chips-marca">
      <button class="chip-m${!st.marcaCat ? ' on' : ''}" data-marcacat="">Todas</button>
      ${marcas.map(m => `<button class="chip-m${st.marcaCat === m ? ' on' : ''}" data-marcacat="${esc(m)}">${esc(m)}</button>`).join('')}
    </div>` : ''}
    <div class="grid">${visibles.map(tarjetaProducto).join('')}</div>
  </section>`;
}

function fotoMarca(m) {
  const p = PRODUCTOS.find(x => x.marca === m && (x.foto || x.formatos.some(f => f.foto)));
  return p ? fotoHTML(p, p.formatos.find(f => f.foto) || p.formatos[0], 60) : '';
}

function portadaHTML() {
  const vitrina = PRODUCTOS.filter(p => p.destacado && p.foto).slice(0, 3);
  const beneficios = [
    ['🚚', 'Despacho a domicilio', TIENDA.despachoGratisDesde ? 'Gratis sobre ' + peso(TIENDA.despachoGratisDesde) : 'En tu comuna'],
    ['💬', 'Pide por WhatsApp', 'Te confirmamos al tiro'],
    ['🛍️', 'Retira en la feria', 'O donde te acomode'],
    ['🏷️', 'Marcas que conoces', 'Ofertas todas las semanas'],
  ];
  return `
    <section class="hero">
      <div class="hero-txt">
        <span class="hero-eyebrow">${esc(TIENDA.lema)}</span>
        <h1>Tu casa limpia,<br>sin salir de ella</h1>
        <p>Elige tus productos, envía el pedido por WhatsApp y te lo llevamos o lo retiras en la feria.</p>
        <div class="hero-btns">
          <button class="btn hero-btn" data-filtro="ofertas">Ver ofertas</button>
          <button class="btn hero-btn sec2" data-filtro="packs">Packs con descuento</button>
        </div>
      </div>
      <div class="hero-fotos">${vitrina.map((p, i) => `<button class="hero-foto f${i}" data-prod="${p.id}" aria-label="Ver ${esc(p.nombre)}">${fotoHTML(p, p.formatos[0], 120)}</button>`).join('')}</div>
    </section>
    <section class="beneficios">${beneficios.map(([ic, t, d]) => `<div class="benef"><span class="benef-ic">${ic}</span><span><b>${t}</b><small>${esc(d)}</small></span></div>`).join('')}</section>`;
}

function pintar() {
  const q = norm(st.q.trim());
  const fl = st.filtro;
  let cuerpo = '';

  if (q) {
    const r = PRODUCTOS.filter(p => norm(p.nombre + ' ' + p.marca + ' ' + p.desc + ' ' + (p.aromas || []).join(' ')).includes(q));
    cuerpo = r.length ? vistaLista(`Resultados para “${esc(st.q.trim())}”`, r)
      : `<p class="vacio">No encontramos “${esc(st.q)}”. Prueba con otra palabra o escríbenos por WhatsApp.</p>`;
  } else if (fl.tipo === 'cat') {
    cuerpo = vistaLista(esc(catById(fl.valor).nombre), PRODUCTOS.filter(p => p.cat === fl.valor));
  } else if (fl.tipo === 'marca') {
    cuerpo = vistaLista(esc(fl.valor), PRODUCTOS.filter(p => p.marca === fl.valor));
  } else if (fl.tipo === 'ofertas') {
    cuerpo = vistaLista('Ofertas', PRODUCTOS.filter(enOferta));
  } else if (fl.tipo === 'packs') {
    cuerpo = `<section class="bloque"><h2 class="sec">Packs con descuento</h2><div class="grid">${PACKS.map(tarjetaPack).join('')}</div></section>`;
  } else {
    cuerpo = `
      ${portadaHTML()}
      ${filas('🔥 Ofertas de la semana', PRODUCTOS.filter(enOferta), true, 'data-filtro="ofertas"')}
      <section class="bloque"><h2 class="sec">Nuestras marcas</h2>
        <div class="marcas">${MARCAS.filter(m => PRODUCTOS.some(p => p.marca === m)).map(m => `
          <button class="marca-card" data-marca="${esc(m)}"><span class="marca-foto">${fotoMarca(m)}</span><b>${esc(m)}</b><small>${PRODUCTOS.filter(p => p.marca === m).length} productos</small></button>`).join('')}</div>
      </section>
      ${filas('✨ Novedades', PRODUCTOS.filter(p => p.nuevo), true)}
      <section class="bloque"><div class="sec-cab"><h2 class="sec">🎁 Packs con descuento</h2><button class="ver-todo" data-filtro="packs">Ver todo →</button></div><div class="carrusel">${PACKS.map(tarjetaPack).join('')}</div></section>
      ${filas('⭐ Los más pedidos', PRODUCTOS.filter(p => p.destacado), true)}
      ${CATEGORIAS.map(c => filas(esc(c.nombre), PRODUCTOS.filter(p => p.cat === c.id), true, `data-cat="${c.id}"`)).join('')}`;
  }

  const activo = (tipo, valor) => fl.tipo === tipo && (valor == null || fl.valor === valor) && !q ? ' on' : '';
  $('#app').innerHTML = `
    <div class="cinta"><div class="cinta-in">
      <span>🚚 Despacho gratis sobre ${peso(TIENDA.despachoGratisDesde)}</span>
      <span>💬 Pide por WhatsApp</span>
      <span>🏷️ Ofertas todas las semanas</span>
    </div></div>
    <header class="cab">
      <div class="cab-in">
        <button class="logo" data-filtro="todo" aria-label="Inicio">
          <span class="logo-ic">${logoSVG(46)}</span>
          <span class="logo-txt"><b>${esc(TIENDA.nombre.split(' ')[0])}</b><small>${esc(TIENDA.nombre.split(' ').slice(1).join(' '))}</small></span>
        </button>
        <button class="entrega-pill" data-act="entrega">
          <span class="entrega-ic"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#0F7B6C" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M2 6h11v10H2zM13 9h4l3 3v4h-7z"/><circle cx="6" cy="17.5" r="1.8" fill="#fff"/><circle cx="17" cy="17.5" r="1.8" fill="#fff"/></svg></span>
          <span><b>¿Cómo quieres tus productos?</b><span class="entrega-sub">${esc(textoEntrega())}</span></span>
          <svg class="flecha" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>
        </button>
        <div class="cab-buscar"><input id="buscar" type="search" placeholder="¿Qué estás buscando?" value="${esc(st.q)}" autocomplete="off" aria-label="Buscar productos"></div>
        <button class="cab-carro" data-act="carrito" aria-label="Ver mi pedido">
          <span class="carro-ic"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 4h2l2.4 11h10.2L20 7H6.2"/><circle cx="9" cy="19.5" r="1.4" fill="#fff"/><circle cx="17" cy="19.5" r="1.4" fill="#fff"/></svg><span class="carro-n" id="carro-n"></span></span><span class="carro-txt"><small>Mi pedido</small><span class="carro-total" id="carro-total"></span></span>
        </button>
      </div>
    </header>
    <nav class="subnav"><div class="subnav-in">
      <button class="sn${activo('todo')}" data-filtro="todo">Inicio</button>
      ${CATEGORIAS.filter(c => PRODUCTOS.some(p => p.cat === c.id)).map(c => `<button class="sn${activo('cat', c.id)}" data-cat="${c.id}">${esc(c.nombre)}</button>`).join('')}
      <button class="sn${activo('ofertas')}" data-filtro="ofertas">Ofertas</button>
      <button class="sn${activo('packs')}" data-filtro="packs">Packs</button>
      <button class="sn" data-act="info">Dónde estamos</button>
    </div></nav>
    <div class="contenido">
      ${TIENDA.ejemplo ? '<div class="aviso-ejemplo">Tienda de prueba: precios y tamaños de ejemplo.</div>' : ''}
      ${ultimoPedidoHTML()}
      ${cuerpo}
      <section class="compartir-tienda">
        <div><b>¿Te gustó la tienda?</b><span>Compártela con tu familia y vecinos.</span></div>
        <button class="btn" data-act="compartir-tienda">📤 Compartir tienda</button>
      </section>
      <footer class="pie">
        <p>Pedidos por WhatsApp · Despacho a ${TIENDA.comunas.map(c => esc(c.nombre)).join(', ')}</p>
        ${TIENDA.despachoGratisDesde ? `<p>Despacho gratis sobre ${peso(TIENDA.despachoGratisDesde)}</p>` : ''}
      </footer>
    </div>`;

  const inp = $('#buscar');
  inp.addEventListener('input', () => {
    st.q = inp.value;
    const pos = inp.selectionStart;
    pintar();
    const n = $('#buscar'); n.focus(); n.setSelectionRange(pos, pos);
  });
  const ord = $('#orden');
  if (ord) ord.addEventListener('change', () => { st.orden = ord.value; pintar(); });
  pintarWA();
  pintarCarro();
}

// Actualiza contador del encabezado, barra inferior y botones de las tarjetas.
function pintarCarro() {
  const n = cantidadTotal();
  const cn = $('#carro-n'), ct = $('#carro-total');
  if (cn) { cn.textContent = n || ''; cn.hidden = !n; }
  if (ct) ct.textContent = n ? peso(subtotal()) : '';
  document.querySelectorAll('.card-accion').forEach(el => {
    const card = el.closest('.card');
    const b = card.querySelector('[data-prod]');
    if (b && !card.classList.contains('pack')) el.innerHTML = botonAgregar(prodById(b.dataset.prod));
  });
  let b = $('#barra');
  if (!n) { if (b) b.remove(); document.body.classList.remove('con-barra'); return; }
  if (!b) {
    b = document.createElement('button');
    b.id = 'barra';
    b.dataset.act = 'carrito';
    document.body.appendChild(b);
  }
  document.body.classList.add('con-barra');
  b.innerHTML = `<span class="barra-n">${n}</span><span>Ver mi pedido</span><b>${peso(subtotal())}</b>`;
  b.classList.remove('pulso'); void b.offsetWidth; b.classList.add('pulso');
}

// ---------------------------------------------------------------
// Hojas (bottom sheets) con soporte para el botón Atrás del celular
// ---------------------------------------------------------------
let hojaAbierta = null;
function abrirHoja(html, alMontar) {
  cerrarHojaDOM();
  const fondo = document.createElement('div');
  fondo.className = 'fondo';
  fondo.innerHTML = `<div class="hoja" role="dialog" aria-modal="true"><button class="cerrar" data-act="cerrar" aria-label="Cerrar">✕</button>${html}</div>`;
  document.body.appendChild(fondo);
  document.body.classList.add('sin-scroll');
  requestAnimationFrame(() => fondo.classList.add('ver'));
  fondo.addEventListener('click', e => { if (e.target === fondo) cerrarHoja(); });
  if (!(history.state && history.state.hoja)) history.pushState({ hoja: 1 }, '');
  hojaAbierta = fondo;
  if (alMontar) alMontar(fondo.querySelector('.hoja'));
}
function reemplazarHoja(html, alMontar) {
  if (!hojaAbierta) return abrirHoja(html, alMontar);
  const h = hojaAbierta.querySelector('.hoja');
  h.innerHTML = `<button class="cerrar" data-act="cerrar" aria-label="Cerrar">✕</button>${html}`;
  if (alMontar) alMontar(h);
}
function cerrarHojaDOM() {
  if (!hojaAbierta) return;
  const f = hojaAbierta;
  hojaAbierta = null;
  f.classList.remove('ver');
  setTimeout(() => f.remove(), 220);
  document.body.classList.remove('sin-scroll');
}
function cerrarHoja() {
  if (hojaAbierta && history.state && history.state.hoja) history.back();
  else cerrarHojaDOM();
}
window.addEventListener('popstate', () => cerrarHojaDOM());

// ---------------------------------------------------------------
// Hoja de producto
// ---------------------------------------------------------------
function hojaProducto(p) {
  const sel = { f: 0, aroma: p.aromas ? p.aromas[0] : null, cant: 1 };
  const html = () => {
    const f = p.formatos[sel.f];
    const ahorro = f.antes && f.antes > f.precio ? f.antes - f.precio : 0;
    return `
    <div class="prod-cab">
      <div class="prod-art">${fotoHTML(p, f, 100)}</div>
      <div>
        <span class="prod-marca">${esc(p.marca)}</span>
        <h2>${esc(p.nombre)}</h2>
        <p class="muted">${esc(p.desc)}</p>
        <div class="precio grande"><b>${peso(f.precio)}</b>${ahorro ? ` <s>${peso(f.antes)}</s> <span class="ahorra">Ahorra ${peso(ahorro)}</span>` : ''}</div>
      </div>
    </div>
    ${p.agotado ? '<p class="nota-agotado">Este producto está agotado por ahora. Pregunta por WhatsApp cuándo vuelve.</p>' : ''}
    ${p.aromas ? `<h3>Aroma</h3><div class="opciones">${p.aromas.map(a =>
      `<button class="op${sel.aroma === a ? ' on' : ''}" data-aroma="${esc(a)}">${esc(a)}</button>`).join('')}</div>` : ''}
    ${p.formatos.length > 1 ? `<h3>Tamaño</h3>
    <div class="opciones">${p.formatos.map((ff, i) =>
      `<button class="op tam${sel.f === i ? ' on' : ''}" data-f="${i}"><b>${esc(ff.nombre)}</b><span>${peso(ff.precio)}</span></button>`).join('')}</div>` : ''}
    <button class="compartir-prod" data-act="compartir-prod">📤 Compartir este producto</button>
    ${p.advertencias.length ? `<details class="adv"><summary>⚠ Precauciones de uso</summary><ul>${p.advertencias.map(a => `<li>${esc(a)}</li>`).join('')}</ul></details>` : ''}
    <div class="agregar">
      <div class="stepper">
        <button data-paso="-1" aria-label="Uno menos">−</button><span>${sel.cant}</span><button data-paso="1" aria-label="Uno más">+</button>
      </div>
      <button class="btn grande" data-act="agregar" ${p.agotado ? 'disabled' : ''}>Agregar · ${peso(f.precio * sel.cant)}</button>
    </div>`;
  };
  const montar = h => {
    h.onclick = e => {
      const t = e.target.closest('button');
      if (!t) return;
      if (t.dataset.aroma) sel.aroma = t.dataset.aroma;
      else if (t.dataset.f) sel.f = +t.dataset.f;
      else if (t.dataset.paso) sel.cant = Math.max(1, Math.min(50, sel.cant + +t.dataset.paso));
      else if (t.dataset.act === 'compartir-prod') {
        const f = p.formatos[sel.f];
        compartir(`${p.nombre} ${f.nombre}: ${peso(f.precio)}`, '#p=' + p.id);
        return;
      }
      else if (t.dataset.act === 'agregar') {
        agregar({ tipo: 'p', id: p.id, f: sel.f, aroma: sel.aroma, cant: sel.cant });
        toast('Agregado a tu pedido ✓');
        cerrarHoja();
        return;
      } else return;
      reemplazarHoja(html(), montar);
    };
  };
  abrirHoja(html(), montar);
}

function hojaPack(k) {
  const ok = packDisponible(k);
  const lista = k.items.map(([id, fi, aroma]) => {
    const p = prodById(id), f = p.formatos[fi];
    return `<li><span class="mini-art">${fotoHTML(p, f, 30)}</span><span>${esc(p.nombre)}${aroma ? ' ' + esc(aroma) : ''} <b>${esc(f.nombre)}</b></span><s>${peso(f.precio)}</s></li>`;
  }).join('');
  abrirHoja(`
    <h2>${esc(k.nombre)}</h2><p class="muted">${esc(k.desc)}</p>
    <ul class="pack-lista">${lista}</ul>
    <p class="pack-total">Por separado: <s>${peso(valorSuelto(k))}</s> → <b>${peso(k.precio)}</b></p>
    ${ok ? '' : '<p class="nota-agotado">Uno de los productos del pack está agotado.</p>'}
    <button class="btn grande ancho" data-act="agregar-pack" ${ok ? '' : 'disabled'}>Agregar pack · ${peso(k.precio)}</button>`,
  h => {
    h.onclick = e => {
      if (e.target.closest('[data-act="agregar-pack"]')) {
        agregar({ tipo: 'k', id: k.id, cant: 1 });
        toast('Pack agregado ✓');
        cerrarHoja();
      }
    };
  });
}

// ---------------------------------------------------------------
// Entrega (selector del encabezado y parte del pedido)
// ---------------------------------------------------------------
function htmlEntrega(enCarrito) {
  const c = st.cliente;
  const despacho = c.entrega === 'despacho', retiro = c.entrega === 'retiro';
  const comuna = TIENDA.comunas.find(x => x.nombre === c.comuna);
  return `
    <div class="entrega-ops">
      <button class="entrega-op${retiro ? ' on' : ''}" data-entrega="retiro"><span>🛍️</span>Retiro</button>
      <button class="entrega-op${despacho ? ' on' : ''}" data-entrega="despacho"><span>🚚</span>Despacho a domicilio</button>
    </div>
    ${despacho ? `
      <label class="campo">Comuna
        <select id="comuna"><option value="">Elige tu comuna</option>${TIENDA.comunas.map(x =>
          `<option ${x.nombre === c.comuna ? 'selected' : ''}>${esc(x.nombre)}</option>`).join('')}</select>
      </label>
      ${comuna ? `<p class="muted small">Despachamos los ${esc(comuna.dias)}. Costo: ${peso(comuna.costo)}${TIENDA.despachoGratisDesde ? `, gratis sobre ${peso(TIENDA.despachoGratisDesde)}` : ''}.</p>` : ''}
      ${enCarrito ? `<label class="campo">Dirección<input id="direccion" value="${esc(c.direccion)}" placeholder="Calle, número, depto." autocomplete="street-address"></label>` : ''}
      <p class="muted small">¿Tu comuna no está? Escríbenos igual, a veces podemos llegar.</p>
    ` : ''}
    ${retiro ? `<div class="retiros">${TIENDA.retiros.map((r, i) => `
      <button class="retiro${+c.retiro === i ? ' on' : ''}" data-retiro="${i}"><b>${esc(r.nombre)}</b><span>${esc(r.detalle)}</span></button>`).join('')}</div>` : ''}`;
}

function hojaEntrega() {
  const html = () => `<h2>¿Cómo quieres tus productos?</h2>${htmlEntrega(false)}
    ${st.cliente.entrega ? '<button class="btn grande ancho" data-act="cerrar">Listo</button>' : ''}`;
  const montar = h => {
    h.onchange = e => {
      if (e.target.id !== 'comuna') return;
      st.cliente.comuna = e.target.value; guardar(); reemplazarHoja(html(), montar); pintarEntrega();
    };
    h.onclick = e => {
      const t = e.target.closest('button');
      if (!t) return;
      if (t.dataset.entrega) st.cliente.entrega = t.dataset.entrega;
      else if (t.dataset.retiro) st.cliente.retiro = +t.dataset.retiro;
      else return;
      guardar(); reemplazarHoja(html(), montar); pintarEntrega();
    };
  };
  abrirHoja(html(), montar);
}
function pintarEntrega() {
  const s = document.querySelector('.entrega-sub');
  if (s) s.textContent = textoEntrega();
}

// ---------------------------------------------------------------
// Hoja del pedido
// ---------------------------------------------------------------
function htmlCarrito() {
  const c = st.cliente;
  if (!st.carrito.length) {
    return `<h2>Tu pedido</h2><p class="vacio">Todavía no agregas productos.</p>
      <button class="btn grande ancho" data-act="cerrar">Ver productos</button>`;
  }
  const items = st.carrito.map(it => {
    let art;
    if (it.tipo === 'k') {
      const k = packById(it.id);
      art = packSVG(k.items.map(([id, fi]) => { const p = prodById(id); return [envaseDe(p, p.formatos[fi]), p.color]; }), 44);
    } else {
      const p = prodById(it.id);
      art = fotoHTML(p, p.formatos[it.f], 34);
    }
    const k = claveItem(it);
    return `<li class="item">
      <div class="item-art">${art}</div>
      <div class="item-info"><span>${esc(nombreItem(it))}</span><b>${peso(precioItem(it) * it.cant)}</b></div>
      <div class="stepper chico">
        <button data-menos="${k}" aria-label="Uno menos">${it.cant === 1 ? '🗑' : '−'}</button><span>${it.cant}</span><button data-mas="${k}" aria-label="Uno más">+</button>
      </div>
    </li>`;
  }).join('');

  const despacho = c.entrega === 'despacho';
  const comuna = TIENDA.comunas.find(x => x.nombre === c.comuna);
  const envio = costoDespacho();
  const gratisFalta = despacho && comuna && TIENDA.despachoGratisDesde && subtotal() < TIENDA.despachoGratisDesde
    ? TIENDA.despachoGratisDesde - subtotal() : 0;

  return `<h2>Tu pedido</h2>
    <ul class="items">${items}</ul>
    <h3>¿Cómo lo recibes?</h3>
    ${htmlEntrega(true)}
    ${gratisFalta ? `<p class="falta">Te faltan ${peso(gratisFalta)} para el despacho gratis.</p>` : ''}
    <h3>¿Cómo pagas?</h3>
    <div class="opciones">${TIENDA.pagos.map((pg, i) => `<button class="op${+c.pago === i ? ' on' : ''}" data-pago="${i}">${esc(pg)}</button>`).join('')}</div>
    <label class="campo">Tu nombre<input id="nombre" value="${esc(c.nombre)}" placeholder="Para saber de quién es el pedido" autocomplete="given-name"></label>
    <label class="campo">Nota (opcional)<textarea id="nota" rows="2" placeholder="Ej: tocar el timbre del depto. 3">${esc(c.nota)}</textarea></label>
    <div class="totales">
      <div><span>Productos</span><span>${peso(subtotal())}</span></div>
      ${despacho ? `<div><span>Despacho</span><span>${comuna ? (envio ? peso(envio) : 'Gratis') : '—'}</span></div>` : ''}
      <div class="total"><span>Total</span><span>${peso(subtotal() + envio)}</span></div>
    </div>
    <p class="error" id="error"></p>
    <button class="btn grande ancho wa" data-act="revisar">Revisar y enviar por WhatsApp</button>`;
}

function hojaCarrito() {
  const montar = h => {
    const leerCampos = () => {
      const v = id => h.querySelector('#' + id);
      if (v('nombre')) st.cliente.nombre = v('nombre').value.slice(0, 60);
      if (v('direccion')) st.cliente.direccion = v('direccion').value.slice(0, 120);
      if (v('nota')) st.cliente.nota = v('nota').value.slice(0, 200);
      guardar();
    };
    h.oninput = leerCampos;
    h.onchange = e => {
      if (e.target.id !== 'comuna') return;
      leerCampos(); st.cliente.comuna = e.target.value; guardar(); pintarEntrega();
      reemplazarHoja(htmlCarrito(), montar);
    };
    h.onclick = e => {
      const t = e.target.closest('button');
      if (!t) return;
      if (t.dataset.menos || t.dataset.mas) {
        cambiarCant(t.dataset.menos || t.dataset.mas, t.dataset.menos ? -1 : 1);
      } else if (t.dataset.entrega) {
        leerCampos(); st.cliente.entrega = t.dataset.entrega; guardar(); pintarEntrega();
      } else if (t.dataset.retiro) {
        leerCampos(); st.cliente.retiro = +t.dataset.retiro; guardar(); pintarEntrega();
      } else if (t.dataset.pago) {
        leerCampos(); st.cliente.pago = +t.dataset.pago; guardar();
      } else if (t.dataset.act === 'revisar') {
        leerCampos();
        const err = validar();
        if (err) { const p = h.querySelector('#error'); p.textContent = err; p.scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }
        hojaRevisar();
        return;
      } else return;
      const top = h.scrollTop;
      reemplazarHoja(htmlCarrito(), montar);
      h.scrollTop = top;
    };
  };
  if (hojaAbierta) reemplazarHoja(htmlCarrito(), montar); else abrirHoja(htmlCarrito(), montar);
}

function validar() {
  const c = st.cliente;
  if (!c.entrega) return 'Elige si quieres despacho o retiro.';
  if (c.entrega === 'despacho') {
    if (!c.comuna) return 'Elige tu comuna para calcular el despacho.';
    if (c.direccion.trim().length < 4) return 'Escribe tu dirección para el despacho.';
  }
  if (c.nombre.trim().length < 2) return 'Escribe tu nombre.';
  return '';
}

function mensajePedido() {
  const c = st.cliente;
  const lineas = ['¡Hola! Quiero hacer este pedido:', ''];
  for (const it of st.carrito) {
    lineas.push(`• ${it.cant} × ${nombreItem(it)}: ${peso(precioItem(it) * it.cant)}`);
    if (it.tipo === 'k') {
      const cont = packById(it.id).items.map(([id, fi, aroma]) => {
        const p = prodById(id);
        return p.nombre + (aroma ? ' ' + aroma : '') + ' ' + p.formatos[fi].nombre;
      });
      lineas.push('   (' + cont.join(', ') + ')');
    }
  }
  lineas.push('', `Productos: ${peso(subtotal())}`);
  const envio = costoDespacho();
  if (c.entrega === 'despacho') {
    lineas.push(`Despacho a ${c.comuna}: ${envio ? peso(envio) : 'gratis'}`);
    lineas.push(`*Total: ${peso(subtotal() + envio)}*`, '');
    lineas.push(`Entrega: despacho a ${c.direccion.trim()}, ${c.comuna}`);
  } else {
    lineas.push(`*Total: ${peso(subtotal())}*`, '');
    lineas.push(`Entrega: retiro en ${(TIENDA.retiros[c.retiro] || TIENDA.retiros[0]).nombre}`);
  }
  lineas.push(`Pago: ${TIENDA.pagos[c.pago] || TIENDA.pagos[0]}`);
  lineas.push(`Nombre: ${c.nombre.trim()}`);
  if (c.nota.trim()) lineas.push(`Nota: ${c.nota.trim()}`);
  return lineas.join('\n');
}

function hojaRevisar() {
  const msg = mensajePedido();
  const url = 'https://wa.me/' + TIENDA.whatsapp + '?text=' + encodeURIComponent(msg);
  reemplazarHoja(`
    <h2>Así le llegará tu pedido</h2>
    <pre class="mensaje"></pre>
    ${TIENDA.ejemplo ? '<p class="aviso-ejemplo">Esta es una tienda de prueba: el pedido llega a un número de prueba, no al vendedor.</p>' : ''}
    <a class="btn grande ancho wa" href="${url}" target="_blank" rel="noopener" data-act="enviar">Enviar por WhatsApp</a>
    <div class="fila-btns">
      <button class="btn sec" data-act="copiar">Copiar texto</button>
      <button class="btn sec" data-act="carrito">← Volver</button>
    </div>`,
  h => {
    h.querySelector('.mensaje').textContent = msg;
    h.onclick = async e => {
      const t = e.target.closest('[data-act]');
      if (!t) return;
      if (t.dataset.act === 'copiar') {
        try { await navigator.clipboard.writeText(msg); toast('Texto copiado ✓'); }
        catch { toast('No se pudo copiar: mantén presionado el texto'); }
      } else if (t.dataset.act === 'enviar') {
        st.pedidos.unshift({
          fecha: Date.now(),
          items: st.carrito.map(it => ({ ...it, nombre: nombreItem(it) })),
          total: subtotal() + costoDespacho(),
        });
        st.carrito = [];
        guardar();
        setTimeout(() => { cerrarHoja(); pintar(); toast('¡Pedido enviado! Te responderemos por WhatsApp.'); }, 400);
      }
    };
  });
}

function repetirPedido() {
  const ped = st.pedidos[0];
  if (!ped) return;
  let faltan = 0;
  for (const it of ped.items) {
    const { nombre, ...limpio } = it;
    if (itemValido(limpio)) agregar(limpio); else faltan++;
  }
  hojaCarrito();
  if (faltan) toast(faltan === 1 ? 'Un producto ya no está disponible' : faltan + ' productos ya no están disponibles');
}

// ---------------------------------------------------------------
// Hoja "Dónde estamos"
// ---------------------------------------------------------------
function hojaInfo() {
  abrirHoja(`
    <h2>📍 Dónde estamos</h2>
    <h3>Retiro</h3>
    <ul class="lista-info">${TIENDA.retiros.map(r => `<li><b>${esc(r.nombre)}</b><br><span class="muted">${esc(r.detalle)}</span></li>`).join('')}</ul>
    <h3>Despacho a domicilio</h3>
    <ul class="lista-info">${TIENDA.comunas.map(c => `<li><b>${esc(c.nombre)}</b>: ${peso(c.costo)} <span class="muted">(${esc(c.dias)})</span></li>`).join('')}</ul>
    ${TIENDA.despachoGratisDesde ? `<p>Despacho gratis en pedidos sobre <b>${peso(TIENDA.despachoGratisDesde)}</b>.</p>` : ''}
    <h3>¿Cómo pedir?</h3>
    <ol class="pasos"><li>Agrega tus productos.</li><li>Toca “Ver mi pedido” y completa la entrega.</li><li>Envía el pedido por WhatsApp y te confirmamos.</li></ol>
    <a class="btn grande ancho wa" href="https://wa.me/${TIENDA.whatsapp}" target="_blank" rel="noopener">Escribir por WhatsApp</a>`);
}

// ---------------------------------------------------------------
// Compartir (sirve al vendedor para mandar productos a sus clientes)
// ---------------------------------------------------------------
const baseURL = () => location.href.split('#')[0];
async function compartir(texto, ancla = '') {
  const url = baseURL() + ancla;
  if (navigator.share) {
    try { await navigator.share({ title: TIENDA.nombre, text: texto, url }); return; } catch (e) { if (e && e.name === 'AbortError') return; }
  }
  window.open('https://wa.me/?text=' + encodeURIComponent(texto + '\n' + url), '_blank', 'noopener');
}
function pintarWA() {
  if ($('#wa-flotante')) return;
  const a = document.createElement('a');
  a.id = 'wa-flotante';
  a.href = 'https://wa.me/' + TIENDA.whatsapp;
  a.target = '_blank'; a.rel = 'noopener';
  a.setAttribute('aria-label', 'Escribir por WhatsApp');
  a.innerHTML = '<svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true"><path fill="#fff" d="M16 3a13 13 0 0 0-11.2 19.6L3 29l6.6-1.7A13 13 0 1 0 16 3zm0 23.6c-2 0-3.9-.5-5.6-1.5l-.4-.2-3.9 1 1-3.8-.3-.4A10.6 10.6 0 1 1 16 26.6zm5.8-7.9c-.3-.2-1.9-.9-2.2-1s-.5-.2-.7.2-.8 1-1 1.2-.4.2-.7.1a8.7 8.7 0 0 1-4.3-3.8c-.3-.6.3-.5.9-1.7.1-.2 0-.4 0-.5l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4s-1.2 1.1-1.2 2.8 1.2 3.2 1.4 3.4 2.4 3.6 5.7 5c2.1.9 2.9 1 4 .8.6-.1 1.9-.8 2.2-1.5s.3-1.3.2-1.5-.3-.2-.6-.4z"/></svg>';
  document.body.appendChild(a);
}
function abrirDesdeEnlace() {
  const m = location.hash.match(/^#p=([\w-]+)/);
  const p = m && prodById(m[1]);
  if (p) { history.replaceState(null, '', baseURL()); hojaProducto(p); }
}

// ---------------------------------------------------------------
// Eventos globales
// ---------------------------------------------------------------
function irA(filtro) {
  st.filtro = filtro; st.q = ''; st.marcaCat = null;
  pintar();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
document.addEventListener('click', e => {
  const mc = e.target.closest('[data-marcacat]');
  if (mc) { st.marcaCat = mc.dataset.marcacat || null; pintar(); return; }
  const t = e.target.closest('[data-cat],[data-marca],[data-filtro],[data-prod],[data-pack],[data-add],[data-addpack],[data-mas],[data-menos],[data-act]');
  if (!t) return;
  if (t.closest('.hoja') && !['cerrar', 'carrito'].includes(t.dataset.act)) return; // las hojas manejan sus clics
  if (t.dataset.cat) irA({ tipo: 'cat', valor: t.dataset.cat });
  else if (t.dataset.marca) irA({ tipo: 'marca', valor: t.dataset.marca });
  else if (t.dataset.filtro) irA({ tipo: t.dataset.filtro, valor: null });
  else if (t.dataset.add) { agregar({ tipo: 'p', id: t.dataset.add, f: 0, aroma: null, cant: 1 }); }
  else if (t.dataset.addpack) { agregar({ tipo: 'k', id: t.dataset.addpack, cant: 1 }); toast('Pack agregado ✓'); }
  else if (t.dataset.mas) cambiarCant(t.dataset.mas, 1);
  else if (t.dataset.menos) cambiarCant(t.dataset.menos, -1);
  else if (t.dataset.prod) hojaProducto(prodById(t.dataset.prod));
  else if (t.dataset.pack) hojaPack(packById(t.dataset.pack));
  else if (t.dataset.act === 'cerrar') cerrarHoja();
  else if (t.dataset.act === 'carrito') hojaCarrito();
  else if (t.dataset.act === 'repetir') repetirPedido();
  else if (t.dataset.act === 'info') hojaInfo();
  else if (t.dataset.act === 'compartir-tienda') compartir(`${TIENDA.nombre}: ${TIENDA.lema}. Pide por WhatsApp.`);
  else if (t.dataset.act === 'entrega') hojaEntrega();
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && hojaAbierta) cerrarHoja(); });

// Quita del carrito guardado lo que ya no existe o se agotó (p. ej. tras cambiar el catálogo).
st.carrito = st.carrito.filter(itemValido);
st.pedidos = st.pedidos.filter(p => Array.isArray(p.items));
pintar();
abrirDesdeEnlace();
window.addEventListener('hashchange', abrirDesdeEnlace);

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
