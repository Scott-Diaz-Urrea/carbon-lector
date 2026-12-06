/* Motor de prácticas: mesón con objetos, orden de pasos, modos y puntaje.

   Modos:
   - guiado: muestra cada paso, marca el objeto que toca y no deja equivocarse
     (explica el error y se reintenta). Sin nota.
   - practica: sin instrucciones (hay botón "Pista"); los errores se explican al
     momento y tienen consecuencias en el resultado.
   - evaluacion: sin ayudas ni explicaciones hasta el final; nota de 1,0 a 7,0.
   - libre: cualquier equipo en cualquier orden y cuantas veces quieras; solo se
     exige lo físicamente necesario (no se centrifuga sin capilar). Los errores se
     explican pero no se califican. Al repetir un paso, se deshace lo que ese paso
     cambió antes (ownedKeys), así se puede experimentar con cada decisión.

   Orden: tocar un objeto abre su acción pendiente. Si te saltas pasos que se pueden
   olvidar en la vida real (guantes, identificación, homogeneizar, limpiar), quedan
   registrados como omitidos; los que son imposibles de saltar (no puedes centrifugar
   sin capilar) simplemente no se dejan. */

import { WIDGETS } from './widgets.js';
import { ART } from './art.js';
import { saveAttempt } from './store.js';
import { IMAGENES } from './imagenes.js';

export const MODOS = {
  guiado: { label: 'Guiado', desc: 'Te indico cada paso y no te deja equivocarte. Ideal la primera vez.' },
  practica: { label: 'Práctica', desc: 'Sin instrucciones. Si te equivocas, te explico por qué y ves la consecuencia en el resultado.' },
  evaluacion: { label: 'Evaluación', desc: 'Como un práctico real: sin ayudas, todo se revisa al final con nota.' },
  libre: { label: 'Libre', desc: 'Entrenamiento libre: usa cualquier equipo en el orden que quieras, repite pasos y mira cómo cambia el resultado. Sin nota.' },
};
const PESO = { menor: 5, mayor: 12, critico: 25 };
const SEV_TXT = { critico: 'Error crítico', mayor: 'Error mayor', menor: 'Error menor' };
const SEV_PLURAL = { critico: 'Errores críticos', mayor: 'Errores mayores', menor: 'Errores menores' };

export function runPractice(practica, modo, root, onExit) {
  const pasos = practica.pasos;
  // Cada práctica puede traer su propia escala (p. ej. la pauta PP3: leve −1, moderado −3, grave −6).
  const pesos = practica.pesos || PESO;
  const sevTxt = practica.sevTxt || SEV_TXT;
  const sevPlural = practica.sevPlural || SEV_PLURAL;
  const exigencia = practica.exigencia || 60;
  const pasoRes = practica.pasoResultado || 'leer';
  const ctx = { caso: practica.nuevoCaso(modo) };
  const estado = pasos.map(() => 'pend');
  const errores = [];
  let idx = 0, pistas = 0, terminado = false;
  const libre = modo === 'libre';
  const hecho = new Set();          // libre: pasos hechos al menos una vez
  const owned = {};                 // libre: claves de ctx que escribió cada paso
  let omitOwned = new Set();

  root.innerHTML = `
    <div class="run">
      <header class="topbar">
        <button class="icon-btn" data-back aria-label="Salir">←</button>
        <div class="tb-title"><b>${practica.titulo}</b><small>${MODOS[modo].label} · ${ctx.caso.nombre}</small></div>
        ${IMAGENES[practica.id] && modo !== 'evaluacion' ? '<button class="icon-btn" data-gal aria-label="Imágenes de la clase">📷</button>' : ''}
        <button class="icon-btn tog3d" data-3d hidden aria-label="Cambiar a vista 3D">3D</button>
        <div class="prog" data-prog></div>
      </header>
      <div class="guide" data-guide></div>
      <div class="bench" data-bench>
        ${practica.objetos.map(o => `<button class="obj" data-obj="${o.id}"><span class="obj-art">${ART[o.art]()}</span><span class="obj-lbl">${o.label}</span><span class="obj-check">✓</span></button>`).join('')}
      </div>
      <div class="finish" data-finish hidden><button class="btn btn-ok" data-end>Terminar práctica</button></div>
    </div>
    <div class="sheet-back" data-sheetback hidden><div class="sheet" role="dialog" aria-modal="true">
      <div class="sheet-head"><h3 data-stitle></h3><button class="icon-btn" data-sclose aria-label="Cerrar">✕</button></div>
      <div class="sheet-inst" data-sinst></div>
      <div class="sheet-body" data-sbody></div>
    </div></div>
    <div class="toast" data-toast></div>`;

  const $ = s => root.querySelector(s);
  const sheetBack = $('[data-sheetback]');
  let toastT = 0;
  const toast = (msg) => { const t = $('[data-toast]'); t.innerHTML = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2600); };
  const closeSheet = () => { sheetBack.hidden = true; $('[data-sbody]').innerHTML = ''; };
  $('[data-sclose]').onclick = closeSheet;
  sheetBack.onclick = e => { if (e.target === sheetBack) closeSheet(); };
  $('[data-back]').onclick = () => { if (terminado || idx === 0 || confirm('¿Salir de la práctica? Se pierde el avance.')) onExit(); };
  $('[data-end]').onclick = () => finish();
  const galBtn = $('[data-gal]');
  if (galBtn) galBtn.onclick = () => {
    $('[data-stitle]').textContent = 'Imágenes de la clase'; $('[data-sinst]').innerHTML = '<p class="small">Láminas de las clases del curso, como apoyo. Toca una para verla en grande.</p>';
    $('[data-sbody]').innerHTML = '<div class="gal">' + IMAGENES[practica.id].map(g => `<figure><a href="${g.src}" target="_blank" rel="noopener"><img src="${g.src}" alt="${g.titulo}" loading="lazy"></a><figcaption><b>${g.titulo}</b><br><small>${g.fuente}</small></figcaption></figure>`).join('') + '</div>';
    sheetBack.hidden = false;
  };

  const objDone = (id) => pasos.every((p, i) => p.obj !== id || estado[i] !== 'pend');

  function refresh() {
    $('[data-prog]').textContent = `${Math.min(idx, pasos.length)}/${pasos.length}`;
    const cur = pasos[idx];
    root.querySelectorAll('.obj').forEach(b => {
      b.classList.toggle('hint', modo === 'guiado' && cur && cur.obj === b.dataset.obj);
      b.classList.toggle('done', objDone(b.dataset.obj));
    });
    const g = $('[data-guide]');
    if (modo === 'guiado') g.innerHTML = cur ? `<div class="step-n">Paso ${idx + 1} de ${pasos.length}</div><b>${cur.titulo}</b><p>${cur.instruccion}</p>` : '';
    else if (modo === 'practica') g.innerHTML = `<div class="g-row"><span>Paciente: <b>${ctx.caso.nombre}</b> · ${practica.ordenTxt || 'orden de hematocrito'}.</span><button class="btn btn-sm" data-hint>💡 Pista</button></div><div data-hinttxt></div>`;
    else if (libre) g.innerHTML = `<div class="g-row"><span>Modo libre: usa los equipos en el orden que quieras. Paciente: <b>${ctx.caso.nombre}</b>.</span>${hecho.has(pasoRes) ? '<button class="btn btn-sm" data-ver>Ver resultado</button>' : ''}</div>`;
    else g.innerHTML = `<div class="g-row"><span>Evaluación sin ayudas. Paciente: <b>${ctx.caso.nombre}</b>.</span></div>`;
    const vb = g.querySelector('[data-ver]'); if (vb) vb.onclick = () => finish();
    const hb = g.querySelector('[data-hint]');
    if (hb) hb.onclick = () => { pistas++; g.querySelector('[data-hinttxt]').innerHTML = cur ? `<p class="hint-txt">${cur.pista}</p>` : ''; };
    const iInf = pasos.findIndex(p => p.id === 'informe');
    $('[data-finish]').hidden = libre || !(idx > iInf && idx < pasos.length);
  }

  function onObject(objId) {
    if (terminado) return;
    if (libre) {
      const todos = pasos.map((p, i) => ({ p, i })).filter(x => x.p.obj === objId);
      return todos.length === 1 ? tryStep(todos[0].i) : openMenu(objId, todos);
    }
    const pend = pasos.map((p, i) => ({ p, i })).filter(x => x.p.obj === objId && estado[x.i] === 'pend' && x.i >= idx);
    if (!pend.length) return toast(objDone(objId) ? 'Ya terminaste con esto.' : 'No lo necesitas por ahora.');
    if (modo === 'guiado') {
      if (pend[0].i !== idx) return toast('Primero: <b>' + pasos[idx].titulo + '</b>');
      return openStep(idx);
    }
    if (pend.length === 1) return tryStep(pend[0].i);
    // Varias acciones posibles con este objeto: elegir cuál.
    openMenu(objId, pend);
  }

  function openMenu(objId, pend) {
    const o = practica.objetos.find(x => x.id === objId);
    $('[data-stitle]').textContent = o.label; $('[data-sinst]').innerHTML = '';
    $('[data-sbody]').innerHTML = '<p>¿Qué quieres hacer?</p><div class="opts">' + pend.map(x => `<button class="opt" data-k="${x.i}">${x.p.titulo}${libre && hecho.has(x.p.id) ? ' <small class="small">(hecho · repetir)</small>' : ''}</button>`).join('') + '</div>';
    sheetBack.hidden = false;
    $('[data-sbody]').querySelectorAll('[data-k]').forEach(b => b.onclick = () => tryStep(+b.dataset.k));
  }

  function tryStep(k) {
    if (libre) {
      const falta = pasos.slice(0, k).find(p => !p.skippable && !hecho.has(p.id));
      if (falta) { closeSheet(); return toast('Primero necesitas: <b>' + falta.titulo.toLowerCase() + '</b>.'); }
      // Deshacer lo que este paso cambió antes y recalcular los olvidos (p. ej. no homogeneizar).
      (owned[pasos[k].id] || []).forEach(key => delete ctx[key]);
      omitOwned.forEach(key => delete ctx[key]);
      const antes = { ...ctx };
      pasos.slice(0, k).forEach(p => { if (p.skippable && !hecho.has(p.id) && p.omit.effect) p.omit.effect(ctx); });
      omitOwned = new Set(Object.keys(ctx).filter(key => ctx[key] !== antes[key]));
      return openStep(k);
    }
    const salto = pasos.slice(idx, k);
    const bloqueante = salto.find(p => !p.skippable);
    if (bloqueante) {
      closeSheet();
      return toast(modo === 'practica' ? 'Todavía no: antes necesitas <b>' + bloqueante.titulo.toLowerCase() + '</b>.' : 'Todavía no puedes hacer eso.');
    }
    salto.forEach((p, j) => {
      estado[idx + j] = 'omit';
      errores.push({ paso: p.titulo, sev: p.omit.sev, msg: p.omit.msg, omitido: true });
      if (p.omit.effect) p.omit.effect(ctx);
    });
    if (salto.length && modo === 'practica') toast('Te saltaste: <b>' + salto.map(p => p.titulo.toLowerCase()).join(', ') + '</b>');
    idx = k;
    openStep(k);
  }

  function openStep(k) {
    const p = pasos[k];
    const o = practica.objetos.find(x => x.id === p.obj);
    $('[data-stitle]').textContent = modo === 'guiado' ? p.titulo : o.label + ' · ' + p.titulo;
    $('[data-sinst]').innerHTML = modo === 'guiado' ? `<p>${p.instruccion}</p>` : '';
    sheetBack.hidden = false;
    const body = $('[data-sbody]');
    body.scrollTop = 0;
    const snap = { ...ctx };
    WIDGETS[p.widget.type](p, ctx, libre ? 'practica' : modo, body, res => {
      if (libre) { owned[p.id] = Object.keys(ctx).filter(key => ctx[key] !== snap[key]); hecho.add(p.id); }
      complete(k, res);
    }, practica);
  }

  function complete(k, res) {
    const p = pasos[k];
    const errs = (res.errors || []).map(e => ({ paso: p.titulo, ...e }));
    if (!libre) errores.push(...errs);
    estado[k] = errs.length ? 'err' : 'ok';
    root.dispatchEvent(new CustomEvent('lab:paso', { detail: { id: p.id, obj: p.obj, ok: !errs.length, w: p.widget.type, prac: practica.id } }));
    if (res.goto) {
      const g = pasos.findIndex(x => x.id === res.goto);
      for (let i = g; i < pasos.length; i++) estado[i] = 'pend';
      idx = g;
    } else idx = libre ? idx : k + 1;
    if (libre && res.goto) hecho.delete(res.goto);
    const after = () => {
      closeSheet(); refresh();
      if (res.end) return finish(res.end);
      if (res.goto) toast('Vuelve a cargar la centrífuga.');
      else if (!libre && idx >= pasos.length) finish();
      else if (libre && !errs.length) toast('✓ ' + p.titulo);
      else if (modo === 'guiado') toast('✓ ' + p.titulo);
    };
    if ((modo === 'practica' || libre) && (errs.length || res.goto)) {
      $('[data-sbody]').innerHTML = errs.map(e => `<div class="fb fb-${e.sev}"><b>${sevTxt[e.sev]}</b><br>${e.msg}</div>`).join('') + '<button class="btn btn-main" data-cont>Continuar</button>';
      $('[data-cont]').onclick = after;
    } else after();
  }

  function finish(finTemprano) {
    if (terminado) return;
    // Lo que quedó sin hacer al terminar (solo pasos omitibles, p. ej. desechar).
    pasos.forEach((p, i) => {
      if (!libre && estado[i] === 'pend' && !finTemprano && p.skippable) { estado[i] = 'omit'; errores.push({ paso: p.titulo, sev: p.omit.sev, msg: p.omit.msg, omitido: true }); }
    });
    terminado = true; closeSheet();
    const puntaje = Math.max(0, 100 - errores.reduce((s, e) => s + (e.pts != null ? e.pts : pesos[e.sev]), 0) - pistas * 2);
    const critico = !practica.pesos && errores.some(e => e.sev === 'critico');
    const nota = puntaje >= exigencia ? 4 + 3 * (puntaje - exigencia) / (100 - exigencia) : 1 + 3 * puntaje / exigencia;
    const aprobado = !critico && puntaje >= exigencia;
    if (modo !== 'guiado' && !libre) saveAttempt({ practica: practica.id, modo, puntaje, nota: Math.round(nota * 10) / 10, aprobado, fecha: Date.now() });
    renderResult({ puntaje, nota, aprobado, critico, finTemprano });
  }

  function renderResult(r) {
    const c = ctx.caso, cap = ctx.capFinal;
    const notaTxt = r.nota.toFixed(1).replace('.', ',');
    const ref = practica.REF && practica.REF[c.sexo];
    let resultado = '';
    if (practica.resultadoHTML) resultado = practica.resultadoHTML(ctx);
    else if (ctx.leido != null) {
      const dif = Math.round((ctx.leido - c.hct) * 10) / 10;
      resultado = `<div class="res-box">
        <div><small>Tu lectura</small><b>${ctx.leido} %</b></div>
        <div><small>Valor real del paciente</small><b>${c.hct} %</b></div>
        <div><small>Diferencia</small><b class="${Math.abs(dif) <= 1.5 ? 'ok' : 'bad'}">${dif > 0 ? '+' : ''}${String(dif).replace('.', ',')}</b></div>
      </div>
      <p class="small">Referencia (${c.sexo === 'M' ? 'hombre' : 'mujer'}): ${ref.txt}. ${cap && cap.notas.length ? 'Lo que alteró el capilar: ' + cap.notas.join('; ') + '.' : 'La técnica no alteró el capilar.'}</p>`;
    }
    const grupos = ['critico', 'mayor', 'menor'].map(sev => {
      const l = errores.filter(e => e.sev === sev); if (!l.length) return '';
      return `<h4 class="sev-${sev}">${l.length > 1 ? sevPlural[sev] : sevTxt[sev]} (${l.length})</h4>` + l.map(e => `<div class="fb fb-${sev}"><b>${e.paso}${e.omitido ? ' · omitido' : ''}</b><br>${e.msg}</div>`).join('');
    }).join('');
    const titulo = r.finTemprano ? 'Práctica cerrada' : libre ? 'Resultado del entrenamiento' : modo === 'guiado' ? '¡Práctica completada!' : r.aprobado ? '¡Aprobado!' : 'No aprobado';
    root.innerHTML = `
      <div class="result">
        <header class="topbar"><button class="icon-btn" data-back aria-label="Volver">←</button><div class="tb-title"><b>${practica.titulo}</b><small>${MODOS[modo].label}</small></div></header>
        <div class="res-head ${modo === 'guiado' || libre || r.aprobado ? 'good' : 'badh'}">
          <h2>${titulo}</h2>
          ${libre ? '<p>En modo libre no hay nota. Compara tu lectura con el valor real y prueba otras decisiones para ver cómo cambian el resultado.</p>' : modo === 'guiado' ? '<p>En modo guiado no hay nota. Cuando quieras, prueba el modo Práctica.</p>'
            : `<div class="score"><div><small>Puntaje</small><b>${r.puntaje}</b></div><div><small>Nota</small><b>${notaTxt}</b></div></div>
               ${r.critico ? '<p>Un error crítico reprueba la práctica aunque el puntaje alcance.</p>' : ''}${pistas ? `<p class="small">Usaste ${pistas} pista${pistas > 1 ? 's' : ''} (−2 cada una).</p>` : ''}`}
          ${r.finTemprano ? `<p>${r.finTemprano}</p>` : ''}
        </div>
        ${resultado}
 ${grupos ? '<h3>Pauta de corrección</h3>' + grupos : (modo !== 'guiado' && !libre ? '<p class="fb fb-ok">Sin errores. ¡Técnica impecable!</p>' : '')}
        ${practica.notaPauta && modo !== 'guiado' && !libre ? `<p class="small pad">${practica.notaPauta}</p>` : ''}
        <div class="row res-actions">
          <button class="btn btn-main" data-again>Repetir con otro paciente</button>
          <button class="btn" data-exit>Volver a la práctica</button>
        </div>
      </div>`;
    root.querySelector('[data-back]').onclick = onExit;
    root.querySelector('[data-exit]').onclick = onExit;
    root.querySelector('[data-again]').onclick = () => runPractice(practica, modo, root, onExit);
    if (practica.afterResult) practica.afterResult(root, ctx, r);
    window.scrollTo(0, 0);
  }

  root.querySelectorAll('.obj').forEach(b => b.onclick = () => onObject(b.dataset.obj));
  import('./escena3d.js').then(m => m.montar(root, practica)).catch(() => { const t = root.querySelector('[data-3d]'); if (t) t.hidden = true; });
  refresh();
}
