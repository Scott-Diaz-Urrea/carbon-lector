import { TIENDA, CATEGORIAS, PRODUCTOS, PACKS } from './datos.js';
import { envaseSVG, packSVG } from './arte.js';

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

const KEY = 'tienda_aseo_v1';
function cargar() {
  try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; }
}
const guardado = cargar();
const st = {
  cat: 'todo',
  q: '',
  carrito: Array.isArray(guardado.carrito) ? guardado.carrito : [],
  pedidos: Array.isArray(guardado.pedidos) ? guardado.pedidos : [],
  cliente: Object.assign({ nombre: '', entrega: 'despacho', comuna: '', direccion: '', retiro: 0, pago: 0, nota: '' }, guardado.cliente || {}),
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

const envaseDe = (p, f) => (f.litros >= 5 ? 'bidon' : p.envase);
const desde = p => Math.min(...p.formatos.map(f => f.precio));

// ---------------------------------------------------------------
// Carrito
// ---------------------------------------------------------------
// Ítem de producto: {tipo:'p', id, f (índice formato), aroma, propio (bool), cant}
// Ítem de pack:     {tipo:'k', id, cant}
const claveItem = it => it.tipo === 'k' ? 'k:' + it.id : ['p', it.id, it.f, it.aroma || '', it.propio ? 1 : 0].join(':');

function itemValido(it) {
  if (it.tipo === 'k') return !!packById(it.id) && packDisponible(packById(it.id));
  const p = prodById(it.id);
  return !!p && !p.agotado && !!p.formatos[it.f];
}
function precioItem(it) {
  if (it.tipo === 'k') return packById(it.id).precio;
  const f = prodById(it.id).formatos[it.f];
  return it.propio && f.relleno != null ? f.relleno : f.precio;
}
function nombreItem(it) {
  if (it.tipo === 'k') return packById(it.id).nombre;
  const p = prodById(it.id), f = p.formatos[it.f];
  return p.nombre + (it.aroma ? ' ' + it.aroma.toLowerCase() : '') + ' ' + f.nombre.replace(' (relleno)', '') +
    (it.propio ? ' (traigo mi envase)' : '');
}
function agregar(it) {
  const k = claveItem(it);
  const ya = st.carrito.find(x => claveItem(x) === k);
  if (ya) ya.cant += it.cant; else st.carrito.push(it);
  guardar();
  pintarBarra();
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
function packDisponible(k) {
  return k.items.every(([id, fi]) => { const p = prodById(id); return p && !p.agotado && p.formatos[fi]; });
}
const valorSuelto = k => k.items.reduce((s, [id, fi]) => s + prodById(id).formatos[fi].precio, 0);

// ---------------------------------------------------------------
// Pantalla principal
// ---------------------------------------------------------------
function tarjetaProducto(p) {
  const f0 = p.formatos[0];
  return `<button class="card${p.agotado ? ' agotado' : ''}" data-prod="${p.id}">
    <div class="card-art" style="--tinte:${p.color}">${envaseSVG(envaseDe(p, f0), p.color, 70)}</div>
    ${p.agotado ? '<span class="badge gris">Agotado</span>' : p.formatos.some(f => f.relleno != null) ? '<span class="badge">♻ Rellenable</span>' : ''}
    <span class="card-nombre">${esc(p.nombre)}</span>
    <span class="card-formatos">${p.formatos.map(f => esc(f.nombre.replace(' (relleno)', ''))).join(' · ')}</span>
    <span class="card-precio">desde <b>${peso(desde(p))}</b></span>
  </button>`;
}

function tarjetaPack(k) {
  const envs = k.items.map(([id, fi]) => { const p = prodById(id); return [envaseDe(p, p.formatos[fi]), p.color]; });
  const ok = packDisponible(k);
  const ahorro = valorSuelto(k) - k.precio;
  return `<button class="pack${ok ? '' : ' agotado'}" data-pack="${k.id}">
    <div class="pack-art">${packSVG(envs, 120)}</div>
    <div class="pack-info">
      <span class="pack-nombre">${esc(k.nombre)}</span>
      <span class="pack-desc">${esc(k.desc)}</span>
      <span class="pack-precio"><b>${peso(k.precio)}</b>${ahorro > 0 ? ` <span class="ahorro">Ahorras ${peso(ahorro)}</span>` : ''}</span>
      ${ok ? '' : '<span class="badge gris">No disponible</span>'}
    </div>
  </button>`;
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

function pintar() {
  const q = norm(st.q.trim());
  const filtrados = PRODUCTOS.filter(p =>
    (q || st.cat === 'todo' || p.cat === st.cat) &&
    (!q || norm(p.nombre + ' ' + p.desc + ' ' + (p.aromas || []).join(' ')).includes(q)));
  const mostrarPacks = !q && (st.cat === 'todo');

  const secciones = st.cat === 'todo' && !q
    ? CATEGORIAS.map(c => {
      const ps = filtrados.filter(p => p.cat === c.id);
      return ps.length ? `<h2 class="sec">${c.icono} ${esc(c.nombre)}</h2><div class="grid">${ps.map(tarjetaProducto).join('')}</div>` : '';
    }).join('')
    : (filtrados.length
      ? `<div class="grid">${filtrados.map(tarjetaProducto).join('')}</div>`
      : `<p class="vacio">No encontramos “${esc(st.q)}”. Prueba con otra palabra o escríbenos por WhatsApp.</p>`);

  $('#app').innerHTML = `
    <header class="top">
      <div class="marca">
        <div class="logo">${envaseSVG('botella', '#5BC0BE', 30)}</div>
        <div><h1>${esc(TIENDA.nombre)}</h1><p>${esc(TIENDA.lema)}</p></div>
      </div>
      <button class="btn-info" data-act="info" aria-label="Dónde estamos y despachos">📍 Dónde estamos</button>
    </header>
    ${TIENDA.ejemplo ? '<div class="aviso-ejemplo">Maqueta con productos y precios de ejemplo.</div>' : ''}
    ${ultimoPedidoHTML()}
    <div class="buscar"><input id="buscar" type="search" placeholder="Buscar: lavaloza, cloro, lavanda…" value="${esc(st.q)}" autocomplete="off"></div>
    <nav class="chips">
      <button class="chip${st.cat === 'todo' ? ' on' : ''}" data-cat="todo">Todo</button>
      ${CATEGORIAS.map(c => `<button class="chip${st.cat === c.id ? ' on' : ''}" data-cat="${c.id}">${c.icono} ${esc(c.nombre)}</button>`).join('')}
    </nav>
    ${mostrarPacks ? `<h2 class="sec">✨ Packs con descuento</h2><div class="packs">${PACKS.map(tarjetaPack).join('')}</div>` : ''}
    ${secciones}
    <footer class="pie">
      <p>Pedidos por WhatsApp · Despacho ${TIENDA.comunas.map(c => esc(c.nombre)).join(', ')}</p>
      ${TIENDA.despachoGratisDesde ? `<p>Despacho gratis sobre ${peso(TIENDA.despachoGratisDesde)}</p>` : ''}
    </footer>`;

  const inp = $('#buscar');
  inp.addEventListener('input', () => {
    st.q = inp.value;
    const pos = inp.selectionStart;
    pintar();
    const n = $('#buscar'); n.focus(); n.setSelectionRange(pos, pos);
  });
  pintarBarra();
}

function pintarBarra() {
  let b = $('#barra');
  const n = cantidadTotal();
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
  if (!hojaAbierta) history.pushState({ hoja: 1 }, '');
  hojaAbierta = fondo;
  if (alMontar) alMontar(fondo.querySelector('.hoja'));
}
function reemplazarHoja(html, alMontar) {
  if (!hojaAbierta) return abrirHoja(html, alMontar);
  const h = hojaAbierta.querySelector('.hoja');
  h.innerHTML = `<button class="cerrar" data-act="cerrar" aria-label="Cerrar">✕</button>${html}`;
  h.scrollTop = 0;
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
  const sel = { f: 0, aroma: p.aromas ? p.aromas[0] : null, propio: false, cant: 1 };

  const html = () => {
    const f = p.formatos[sel.f];
    const puedePropio = f.relleno != null;
    if (!puedePropio) sel.propio = false;
    const unit = sel.propio ? f.relleno : f.precio;
    return `
    <div class="prod-cab">
      <div class="prod-art" style="--tinte:${p.color}">${envaseSVG(envaseDe(p, f), p.color, 96)}</div>
      <div><h2>${esc(p.nombre)}</h2><p class="muted">${esc(p.desc)}</p></div>
    </div>
    ${p.agotado ? '<p class="nota-agotado">Este producto está agotado por ahora. Pregunta por WhatsApp cuándo vuelve.</p>' : ''}
    ${p.aromas ? `<h3>Aroma</h3><div class="opciones">${p.aromas.map(a =>
      `<button class="op${sel.aroma === a ? ' on' : ''}" data-aroma="${esc(a)}">${esc(a)}</button>`).join('')}</div>` : ''}
    <h3>Tamaño</h3>
    <div class="opciones">${p.formatos.map((ff, i) =>
      `<button class="op tam${sel.f === i ? ' on' : ''}" data-f="${i}"><b>${esc(ff.nombre)}</b><span>${peso(ff.precio)}</span></button>`).join('')}</div>
    ${puedePropio ? `<label class="propio${sel.propio ? ' on' : ''}">
      <input type="checkbox" id="propio" ${sel.propio ? 'checked' : ''}>
      <span><b>♻ Traigo mi envase</b><br><span class="muted small">Lo rellenamos y pagas ${peso(f.relleno)} en vez de ${peso(f.precio)}.</span></span>
    </label>` : ''}
    <details class="adv"><summary>⚠ Precauciones de uso</summary><ul>${p.advertencias.map(a => `<li>${esc(a)}</li>`).join('')}</ul></details>
    <div class="agregar">
      <div class="stepper">
        <button data-paso="-1" aria-label="Uno menos">−</button><span>${sel.cant}</span><button data-paso="1" aria-label="Uno más">+</button>
      </div>
      <button class="btn grande" data-act="agregar" ${p.agotado ? 'disabled' : ''}>Agregar · ${peso(unit * sel.cant)}</button>
    </div>`;
  };

  const montar = h => {
    h.onclick = e => {
      const t = e.target.closest('button,input');
      if (!t) return;
      if (t.dataset.aroma) sel.aroma = t.dataset.aroma;
      else if (t.dataset.f) sel.f = +t.dataset.f;
      else if (t.id === 'propio') sel.propio = t.checked;
      else if (t.dataset.paso) sel.cant = Math.max(1, Math.min(50, sel.cant + +t.dataset.paso));
      else if (t.dataset.act === 'agregar') {
        agregar({ tipo: 'p', id: p.id, f: sel.f, aroma: sel.aroma, propio: sel.propio, cant: sel.cant });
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
    return `<li>${envaseSVG(envaseDe(p, f), p.color, 30)}<span>${esc(p.nombre)}${aroma ? ' ' + esc(aroma.toLowerCase()) : ''} <b>${esc(f.nombre.replace(' (relleno)', ''))}</b></span><s>${peso(f.precio)}</s></li>`;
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
// Hoja del carrito y datos de entrega
// ---------------------------------------------------------------
function htmlCarrito() {
  const c = st.cliente;
  if (!st.carrito.length) {
    return `<h2>Tu pedido</h2><p class="vacio">Todavía no agregas productos.</p>
      <button class="btn grande ancho" data-act="cerrar">Ver productos</button>`;
  }
  const items = st.carrito.map((it, i) => {
    let art;
    if (it.tipo === 'k') {
      const k = packById(it.id);
      art = packSVG(k.items.map(([id, fi]) => { const p = prodById(id); return [envaseDe(p, p.formatos[fi]), p.color]; }), 44);
    } else {
      const p = prodById(it.id);
      art = envaseSVG(envaseDe(p, p.formatos[it.f]), p.color, 34);
    }
    return `<li class="item">
      <div class="item-art">${art}</div>
      <div class="item-info"><span>${esc(nombreItem(it))}</span><b>${peso(precioItem(it) * it.cant)}</b></div>
      <div class="stepper chico">
        <button data-item="${i}" data-paso="-1" aria-label="Uno menos">${it.cant === 1 ? '🗑' : '−'}</button><span>${it.cant}</span><button data-item="${i}" data-paso="1" aria-label="Uno más">+</button>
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
    <div class="opciones dos">
      <button class="op${despacho ? ' on' : ''}" data-entrega="despacho">🚚 Despacho</button>
      <button class="op${!despacho ? ' on' : ''}" data-entrega="retiro">🛍️ Retiro</button>
    </div>
    ${despacho ? `
      <label class="campo">Comuna
        <select id="comuna"><option value="">Elige tu comuna</option>${TIENDA.comunas.map(x =>
          `<option ${x.nombre === c.comuna ? 'selected' : ''}>${esc(x.nombre)}</option>`).join('')}</select>
      </label>
      ${comuna ? `<p class="muted small">Despachamos los ${esc(comuna.dias)}. Costo: ${peso(comuna.costo)}.</p>` : ''}
      ${gratisFalta ? `<p class="falta">Te faltan ${peso(gratisFalta)} para el despacho gratis.</p>` : ''}
      <label class="campo">Dirección<input id="direccion" value="${esc(c.direccion)}" placeholder="Calle, número, depto." autocomplete="street-address"></label>
      <p class="muted small">¿Tu comuna no está? Escríbenos igual, a veces podemos llegar.</p>
    ` : `
      <label class="campo">¿Dónde lo retiras?
        <select id="retiro">${TIENDA.retiros.map((r, i) => `<option value="${i}" ${+c.retiro === i ? 'selected' : ''}>${esc(r.nombre)}</option>`).join('')}</select>
      </label>
      <p class="muted small">${esc((TIENDA.retiros[c.retiro] || TIENDA.retiros[0]).detalle)}</p>
    `}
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
      if (e.target.id === 'comuna') st.cliente.comuna = e.target.value;
      else if (e.target.id === 'retiro') st.cliente.retiro = +e.target.value;
      else return;
      guardar();
      reemplazarHoja(htmlCarrito(), montar);
    };
    h.onclick = e => {
      const t = e.target.closest('button');
      if (!t) return;
      if (t.dataset.item != null && t.dataset.paso) {
        const it = st.carrito[+t.dataset.item];
        it.cant += +t.dataset.paso;
        if (it.cant <= 0) st.carrito.splice(+t.dataset.item, 1);
        guardar(); pintarBarra();
      } else if (t.dataset.entrega) {
        leerCampos(); st.cliente.entrega = t.dataset.entrega; guardar();
      } else if (t.dataset.pago) {
        leerCampos(); st.cliente.pago = +t.dataset.pago; guardar();
      } else if (t.dataset.act === 'revisar') {
        leerCampos();
        const err = validar();
        if (err) { const p = h.querySelector('#error'); p.textContent = err; p.scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }
        hojaRevisar();
        return;
      } else return;
      reemplazarHoja(htmlCarrito(), montar);
    };
  };
  if (hojaAbierta) reemplazarHoja(htmlCarrito(), montar); else abrirHoja(htmlCarrito(), montar);
}

function validar() {
  const c = st.cliente;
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
        return p.nombre + (aroma ? ' ' + aroma.toLowerCase() : '') + ' ' + p.formatos[fi].nombre.replace(' (relleno)', '');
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
  if (st.carrito.some(it => it.propio)) lineas.push('Llevo mis envases para rellenar.');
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
    ${TIENDA.ejemplo ? '<p class="aviso-ejemplo">En esta maqueta el número de WhatsApp es de ejemplo: el mensaje se abrirá, pero no llegará a nadie.</p>' : ''}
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
        // Se guarda en "mis pedidos" para poder repetirlo, y se vacía el carrito.
        st.pedidos.unshift({
          fecha: Date.now(),
          items: st.carrito.map(it => ({ ...it, nombre: nombreItem(it) })),
          total: subtotal() + costoDespacho(),
        });
        st.carrito = [];
        guardar();
        setTimeout(() => { cerrarHojaDOM(); if (history.state && history.state.hoja) history.back(); pintar(); toast('¡Pedido enviado! Te responderemos por WhatsApp.'); }, 400);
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
    <ol class="pasos"><li>Elige tus productos y agrégalos.</li><li>Toca “Ver mi pedido” y completa la entrega.</li><li>Envía el pedido por WhatsApp y te confirmamos.</li></ol>
    <p class="muted small">♻ ¿Traes tus envases? En los productos rellenables pagas menos.</p>
    <a class="btn grande ancho wa" href="https://wa.me/${TIENDA.whatsapp}" target="_blank" rel="noopener">Escribir por WhatsApp</a>`);
}

// ---------------------------------------------------------------
// Eventos globales
// ---------------------------------------------------------------
document.addEventListener('click', e => {
  const t = e.target.closest('[data-cat],[data-prod],[data-pack],[data-act]');
  if (!t) return;
  if (t.closest('.hoja') && !['cerrar', 'carrito'].includes(t.dataset.act)) return; // las hojas manejan sus propios clics
  if (t.dataset.cat) { st.cat = t.dataset.cat; st.q = ''; pintar(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  else if (t.dataset.prod) hojaProducto(prodById(t.dataset.prod));
  else if (t.dataset.pack) hojaPack(packById(t.dataset.pack));
  else if (t.dataset.act === 'cerrar') cerrarHoja();
  else if (t.dataset.act === 'carrito') hojaCarrito();
  else if (t.dataset.act === 'repetir') repetirPedido();
  else if (t.dataset.act === 'info') hojaInfo();
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && hojaAbierta) cerrarHoja(); });

// Quita del carrito guardado lo que ya no existe o se agotó.
st.carrito = st.carrito.filter(itemValido);
pintar();

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
