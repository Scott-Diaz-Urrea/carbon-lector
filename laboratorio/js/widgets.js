/* Widgets genéricos de interacción. Cada paso de una práctica declara un `widget`
   con un `type`; aquí vive la mecánica, reutilizable por cualquier práctica futura.

   Contrato: run(step, ctx, mode, host, done)
   - host: elemento donde dibujar.
   - done({ errors:[{sev,msg}], end?:string, goto?:pasoId }) al terminar.
   - En modo "guiado" los errores se explican y se reintenta (no se registran). */

function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const val = (x, ctx) => typeof x === 'function' ? x(ctx) : x;
function warn(host, msg) {
  const el = host.querySelector('.wfb'); if (!el) return;
  el.innerHTML = '<div class="fb fb-bad">' + msg + '</div>';
}
const err = (sev, msg) => ({ sev, msg });

/* ---------- tap: una acción simple ---------- */
function tap(step, ctx, mode, host, done) {
  const w = step.widget;
  host.innerHTML = `<p>${val(w.texto, ctx)}</p><button class="btn btn-main" data-go>${w.boton}</button>`;
  host.querySelector('[data-go]').onclick = () => done({ errors: [] });
}

/* ---------- choice: elegir una opción ---------- */
function choice(step, ctx, mode, host, done, practica, cfg) {
  const w = cfg || step.widget;
  const opts = shuffle(val(w.options, ctx).slice());
  host.innerHTML = (val(w.intro, ctx) || '') + (w.pregunta ? `<p class="q">${w.pregunta}</p>` : '') +
    '<div class="opts">' + opts.map((o, i) => `<button class="opt" data-i="${i}">${o.label}</button>`).join('') + '</div><div class="wfb"></div>';
  host.querySelectorAll('.opt').forEach(b => b.onclick = () => {
    const o = opts[+b.dataset.i];
    if (!o.ok && mode === 'guiado') { b.classList.add('bad'); b.disabled = true; warn(host, o.msg); return; }
    if (o.effect) o.effect(ctx);
    done({ errors: o.ok ? [] : [Object.assign(err(o.sev || 'menor', o.msg), o.pts != null ? { pts: o.pts } : {})], end: o.end });
  });
}

/* ---------- quiz: varias preguntas seguidas ---------- */
function quiz(step, ctx, mode, host, done) {
  const preguntas = val(step.widget.preguntas, ctx).map(p => val(p, ctx));
  const errors = []; let i = 0;
  const next = () => {
    if (i >= preguntas.length) return done({ errors });
    const p = preguntas[i++];
    choice(step, ctx, mode, host, r => { errors.push(...r.errors); next(); }, null, p);
    host.insertAdjacentHTML('afterbegin', `<div class="qnum">Pregunta ${i} de ${preguntas.length}</div>`);
  };
  next();
}

/* ---------- count: invertir el tubo ---------- */
function count(step, ctx, mode, host, done) {
  const [min, max] = step.widget.objetivo;
  let n = 0;
  host.innerHTML = `
    <div class="invert"><div class="invert-tube" style="transform:rotate(0deg)">${tubeSVG()}</div></div>
    <p class="center">Inversiones: <b data-n>0</b>${mode === 'guiado' ? ` · objetivo ${min}–${max}` : ''}</p>
    <div class="row"><button class="btn btn-main" data-inv>↻ Invertir suavemente</button><button class="btn" data-shake>Agitar con fuerza</button></div>
    <button class="btn btn-ok" data-done>Listo</button><div class="wfb"></div>`;
  const tube = host.querySelector('.invert-tube');
  host.querySelector('[data-inv]').onclick = () => { n++; tube.style.transform = `rotate(${n * 180}deg)`; host.querySelector('[data-n]').textContent = n; };
  host.querySelector('[data-shake]').onclick = () => {
    const msg = 'Agitar con fuerza produce hemólisis in vitro y daña los eritrocitos, lo que baja falsamente el resultado. La sangre se mezcla con inversiones suaves.';
    if (mode === 'guiado') return warn(host, msg);
    ctx.agitado = true; tube.classList.add('shake'); setTimeout(() => tube.classList.remove('shake'), 500);
    ctx._shakeErr = err('mayor', msg);
  };
  host.querySelector('[data-done]').onclick = () => {
    const errors = ctx._shakeErr ? [ctx._shakeErr] : []; delete ctx._shakeErr;
    if (n < min) {
      const msg = `Solo ${n} ${n === 1 ? 'inversión' : 'inversiones'}: la sangre no queda homogénea y los eritrocitos que sedimentaron no se reparten bien.`;
      if (mode === 'guiado') return warn(host, msg + ' Sigue invirtiendo.');
      ctx.sinHomogeneizar = true; ctx.invPocas = n >= 4; errors.push(err(n >= 4 ? 'menor' : 'mayor', msg));
    }
    done({ errors });
  };
}
function tubeSVG() {
  return `<svg viewBox="0 0 40 110"><rect x="10" y="2" width="20" height="14" rx="3" fill="#8E5CC9" stroke="#4B2C7A" stroke-width="2"/>
    <path d="M12 16 V96 Q12 106 20 106 Q28 106 28 96 V16 Z" fill="#fff" stroke="#556" stroke-width="2"/>
    <path d="M13.5 34 V96 Q13.5 104.5 20 104.5 Q26.5 104.5 26.5 96 V34 Z" fill="#B3202F"/></svg>`;
}

/* ---------- hold: llenar el capilar manteniendo presionado ---------- */
function hold(step, ctx, mode, host, done) {
  const [lo, hi] = step.widget.objetivo;
  let level = 0, raf = 0, presses = 0, last = 0;
  host.innerHTML = `
    <div class="fill"><div class="fill-glass">${mode === 'guiado' ? `<div class="fill-band" style="left:${lo}%;width:${hi - lo}%"></div>` : ''}
      <div class="fill-blood" style="width:0%"></div></div>
      <div class="fill-labels"><span>0</span><span>3/4</span><span>lleno</span></div></div>
    <p class="center"><b data-lv>0</b> % del capilar</p>
    <button class="btn btn-main btn-hold" data-hold>Mantén presionado para llenar</button>
    <div class="row"><button class="btn" data-new>Capilar nuevo</button><button class="btn btn-ok" data-done>Listo</button></div><div class="wfb"></div>`;
  const blood = host.querySelector('.fill-blood'), lv = host.querySelector('[data-lv]'), btn = host.querySelector('[data-hold]');
  const draw = () => { blood.style.width = Math.min(100, level) + '%'; lv.textContent = Math.round(Math.min(100, level)); };
  const tick = (t) => { if (last) level += (t - last) / 1000 * 28; last = t; draw(); if (level < 100) raf = requestAnimationFrame(tick); };
  const start = (e) => { e.preventDefault(); presses++; last = 0; btn.classList.add('on'); raf = requestAnimationFrame(tick); };
  const stop = () => { cancelAnimationFrame(raf); btn.classList.remove('on'); };
  btn.addEventListener('pointerdown', start);
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => btn.addEventListener(ev, stop));
  host.querySelector('[data-new]').onclick = () => { level = 0; presses = 0; draw(); host.querySelector('.wfb').innerHTML = ''; };
  host.querySelector('[data-done]').onclick = () => {
    const errors = [];
    if (presses > 1 && level > 0) {
      const msg = 'Interrumpiste el llenado y lo retomaste: eso deja burbujas de aire en la columna, que alteran la lectura. Usa un capilar nuevo y llénalo de una sola vez.';
      if (mode === 'guiado') return warn(host, msg);
      errors.push(err('menor', msg));
    }
    if (level < lo) {
      const msg = `Llenaste solo ${Math.round(level)} %: el llenado insuficiente aparece entre las causas de error de la técnica. Se llena hasta ~3/4.`;
      if (mode === 'guiado') return warn(host, msg);
      errors.push(err('menor', msg));
    } else if (level > hi) {
      const msg = `Llenaste ${Math.round(Math.min(100, level))} %: sin espacio libre, la sangre se escapa al sellar y ensucia la plastilina. Se llena hasta ~3/4.`;
      if (mode === 'guiado') return warn(host, msg);
      errors.push(err('menor', msg));
    }
    ctx.llenado = Math.round(Math.min(100, level));
    done({ errors });
  };
}

/* ---------- slots: cargar el rotor ---------- */
function slots(step, ctx, mode, host, done) {
  const n = step.widget.n; const used = new Set(); let afuera = true;
  host.innerHTML = `
    <div class="rotor-wrap"><svg class="rotor" viewBox="-110 -110 220 220"></svg></div>
    <p class="center small">Toca una ranura para poner o quitar un capilar (usa 2, en ranuras opuestas, para balancear el rotor).</p>
    <div class="seg"><span>Extremo sellado:</span><button data-o="1" class="on">Hacia afuera</button><button data-o="0">Hacia el centro</button></div>
    <button class="btn btn-ok" data-done>Cerrar la tapa</button><div class="wfb"></div>`;
  const svg = host.querySelector('.rotor');
  const draw = () => {
    let h = '<circle r="104" fill="#C9D3DF" stroke="#556" stroke-width="3"/><circle r="26" fill="#9AA8B8" stroke="#556" stroke-width="2"/><circle r="6" fill="#556"/>';
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 - Math.PI / 2, c = Math.cos(a), s = Math.sin(a);
      const x1 = c * 34, y1 = s * 34, x2 = c * 96, y2 = s * 96;
      h += `<g class="slot" data-i="${i}"><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#7D8A99" stroke-width="13" stroke-linecap="round"/>
        <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="transparent" stroke-width="24"/>`;
      if (used.has(i)) {
        const so = afuera ? 0.86 : 0.14; // posición del sello a lo largo de la ranura
        const sx = x1 + (x2 - x1) * so, sy = y1 + (y2 - y1) * so;
        h += `<line x1="${x1 + c * 4}" y1="${y1 + s * 4}" x2="${x2 - c * 4}" y2="${y2 - s * 4}" stroke="#EAF6FF" stroke-width="7" stroke-linecap="round"/>
          <line x1="${x1 + (x2 - x1) * (afuera ? 0.3 : 0.25)}" y1="${y1 + (y2 - y1) * (afuera ? 0.3 : 0.25)}" x2="${x1 + (x2 - x1) * (afuera ? 0.8 : 0.72)}" y2="${y1 + (y2 - y1) * (afuera ? 0.8 : 0.72)}" stroke="#B3202F" stroke-width="5"/>
          <circle cx="${sx}" cy="${sy}" r="5" fill="#E8833A"/>`;
      }
      h += '</g>';
    }
    svg.innerHTML = h;
    svg.querySelectorAll('.slot').forEach(g => g.onclick = () => {
      const i = +g.dataset.i;
      if (used.has(i)) used.delete(i); else if (used.size < 2) used.add(i);
      draw();
    });
  };
  host.querySelectorAll('[data-o]').forEach(b => b.onclick = () => {
    afuera = b.dataset.o === '1';
    host.querySelectorAll('[data-o]').forEach(x => x.classList.toggle('on', x === b)); draw();
  });
  draw();
  host.querySelector('[data-done]').onclick = () => {
    const errors = []; const arr = [...used];
    if (arr.length === 0) return warn(host, 'Todavía no pusiste ningún capilar.');
    const balanced = arr.length === 2 && Math.abs(arr[0] - arr[1]) === n / 2;
    if (!balanced) {
      const msg = arr.length === 1 ? 'Un solo capilar deja el rotor desbalanceado: la carga debe quedar balanceada, con los capilares en ranuras opuestas.' : 'Los dos capilares no quedaron en ranuras opuestas: el rotor queda desbalanceado.';
      if (mode === 'guiado') return warn(host, msg);
      ctx.desbalance = msg;
    } else ctx.desbalance = null;
    if (!afuera) {
      const msg = 'El extremo sellado va en el borde exterior de la platina de la centrífuga (Manual de Hematología Clínica). Hacia el centro, la fuerza centrífuga empuja la sangre hacia el extremo abierto y se pierde.';
      if (mode === 'guiado') return warn(host, msg);
      ctx.alReves = true; errors.push(err('mayor', msg));
    } else ctx.alReves = false;
    done({ errors });
  };
}

/* ---------- dial: programar la centrífuga ---------- */
function dial(step, ctx, mode, host, done) {
  const w = step.widget; const [rmin, rmax] = w.rcf;
  host.innerHTML = `
    <div class="panel-cent">
      <div class="disp"><span data-rpm>8000</span><small>RPM</small></div>
      <div class="disp"><span data-min>3</span><small>min</small></div>
    </div>
    ${mode === 'guiado' ? '<p class="center">Fuerza: <b data-rcf></b> g</p>' : ''}
    <label class="sl">Velocidad <input type="range" min="3000" max="16000" step="500" value="8000" data-r></label>
    <label class="sl">Tiempo <input type="range" min="1" max="10" step="1" value="3" data-m></label>
    <p class="small center">Radio del rotor: ${w.radio} cm · RCF = 1,118 × 10⁻⁵ × r × RPM²</p>
    <div class="spin-wrap" hidden><div class="spin"></div><p class="center" data-st></p></div>
    <button class="btn btn-ok" data-go>Iniciar</button><div class="wfb"></div>`;
  const $ = s => host.querySelector(s);
  const rcf = () => Math.round(1.118e-5 * w.radio * Math.pow(+$('[data-r]').value, 2));
  const upd = () => { $('[data-rpm]').textContent = $('[data-r]').value; $('[data-min]').textContent = $('[data-m]').value; if ($('[data-rcf]')) $('[data-rcf]').textContent = rcf().toLocaleString('es-CL'); };
  $('[data-r]').oninput = upd; $('[data-m]').oninput = upd; upd();
  $('[data-go]').onclick = () => {
    const g = rcf(), m = +$('[data-m]').value; const errors = [];
    if (mode === 'guiado' && (g < rmin || g > rmax || m !== w.minutos)) {
      return warn(host, `Con ${$('[data-r]').value} RPM y radio ${w.radio} cm la fuerza es ${g.toLocaleString('es-CL')} g. Necesitas ${rmin.toLocaleString('es-CL')}–${rmax.toLocaleString('es-CL')} g durante ${w.minutos} min.`);
    }
    $('[data-go]').disabled = true; $('.spin-wrap').hidden = false;
    if (ctx.desbalance) {
      $('.spin').classList.add('wobble'); $('[data-st]').innerHTML = '<b class="alarm">⚠ Vibración excesiva: la centrífuga se detuvo</b>';
      const msg = ctx.desbalance + ' La centrífuga vibró y se detuvo; hubo que abrir y volver a cargar.';
      ctx.desbalance = null;
      setTimeout(() => done({ errors: [err('mayor', msg)], goto: 'cargar' }), 1800);
      return;
    }
    let t = 0; const total = 2200;
    const iv = setInterval(() => {
      t += 100; const left = Math.max(0, m * 60 - Math.round(m * 60 * t / total));
      $('[data-st]').textContent = `Centrifugando… ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
      if (t >= total) {
        clearInterval(iv);
        ctx.rcf = g; ctx.minutos = m;
        if (g < rmin) errors.push(err('mayor', `${g.toLocaleString('es-CL')} g es menos de los ${rmin.toLocaleString('es-CL')} g necesarios: los eritrocitos no se empaquetan del todo, queda plasma atrapado y el hematocrito sale falsamente alto.`));
        else if (g > rmax) errors.push(err('menor', `${g.toLocaleString('es-CL')} g supera el rango indicado (${rmin.toLocaleString('es-CL')}–${rmax.toLocaleString('es-CL')} g). No aporta y aumenta el riesgo de romper capilares.`));
        if (m < w.minutos) errors.push(err('mayor', `${m} min es menos de los ${w.minutos} min del micrométodo: el empaquetamiento queda incompleto y el resultado sale falsamente alto.`));
        else if (m > w.minutos) errors.push(err('menor', `El micrométodo usa ${w.minutos} min; más tiempo no mejora el resultado y calienta el equipo (sobre 40 °C puede haber hemólisis).`));
        done({ errors });
      }
    }, 100);
  };
}

/* ---------- read: leer el capilar en el lector ---------- */
function read(step, ctx, mode, host, done, practica) {
  const cap = practica.capilar(ctx);
  let pos = 50;
  const X0 = 30, X1 = 330; // 0 % y 100 % en coordenadas del SVG
  const px = p => X0 + (X1 - X0) * p / 100;
  host.innerHTML = `
    <div class="reader"><svg viewBox="0 0 360 120" data-svg></svg></div>
    <p class="center">Lectura: <b data-v>50</b> %</p>
    <div class="row"><button class="btn" data-m>− 1</button><button class="btn" data-p>+ 1</button></div>
    <p class="small center">Arrastra la línea azul o usa los botones. ${mode === 'guiado' ? 'La franja blanquecina sobre el rojo es la capa flogística.' : ''}</p>
    <button class="btn btn-ok" data-done>Registrar lectura</button><div class="wfb"></div>`;
  const svg = host.querySelector('[data-svg]');
  const draw = () => {
    let h = '';
    for (let i = 0; i <= 100; i += 5) h += `<line x1="${px(i)}" y1="12" x2="${px(i)}" y2="${i % 10 === 0 ? 30 : 24}" stroke="#556" stroke-width="${i % 10 === 0 ? 1.6 : 1}"/>` + (i % 20 === 0 ? `<text x="${px(i)}" y="44" font-size="10" text-anchor="middle" fill="#334">${i}</text>` : '');
    h += `<rect x="${X0 - 18}" y="62" width="${X1 - X0 + 50}" height="20" rx="8" fill="#EAF6FF" stroke="#2F6FD1" stroke-width="2"/>`;
    h += `<rect x="${X0 - 16}" y="64" width="16" height="16" fill="#E8833A"/>`;
    h += `<rect x="${X0}" y="64" width="${px(cap.rbc) - X0}" height="16" fill="#9E1B2A"/>`;
    h += `<rect x="${px(cap.rbc)}" y="64" width="${px(cap.rbc + cap.buffy) - px(cap.rbc)}" height="16" fill="#F2EEE6"/>`;
    h += `<rect x="${px(cap.rbc + cap.buffy)}" y="64" width="${X1 - px(cap.rbc + cap.buffy)}" height="16" fill="#F4CF6B"/>`;
    h += `<line x1="${px(pos)}" y1="50" x2="${px(pos)}" y2="100" stroke="#1C64F2" stroke-width="2.5"/><circle cx="${px(pos)}" cy="106" r="8" fill="#1C64F2"/>`;
    h += `<text x="${X0}" y="116" font-size="9" fill="#556" text-anchor="middle">fondo</text><text x="${X1}" y="116" font-size="9" fill="#556" text-anchor="middle">menisco</text>`;
    svg.innerHTML = h;
    host.querySelector('[data-v]').textContent = pos;
  };
  const setFrom = (e) => {
    const b = svg.getBoundingClientRect();
    const x = (e.clientX - b.left) / b.width * 360;
    pos = Math.max(0, Math.min(100, Math.round((x - X0) / (X1 - X0) * 100))); draw();
  };
  let drag = false;
  svg.addEventListener('pointerdown', e => { drag = true; svg.setPointerCapture(e.pointerId); setFrom(e); });
  svg.addEventListener('pointermove', e => { if (drag) setFrom(e); });
  svg.addEventListener('pointerup', () => { drag = false; });
  host.querySelector('[data-m]').onclick = () => { pos = Math.max(0, pos - 1); draw(); };
  host.querySelector('[data-p]').onclick = () => { pos = Math.min(100, pos + 1); draw(); };
  draw();
  host.querySelector('[data-done]').onclick = () => {
    const errors = []; const real = cap.rbc;
    if (Math.abs(pos - real) > 1.2) {
      const conBuffy = pos > real && pos <= real + cap.buffy + 1.2;
      const msg = conBuffy
        ? `Incluiste la capa flogística en la lectura. El tope de los eritrocitos estaba en ${Math.round(real)} %: sumar leucocitos y plaquetas sobreestima el hematocrito.`
        : `El límite superior de los eritrocitos estaba en ${Math.round(real)} % y leíste ${pos} %.`;
      if (mode === 'guiado') return warn(host, msg + ' Ajusta la línea.');
      errors.push(err('mayor', msg));
    }
    ctx.leido = pos; ctx.capFinal = cap;
    done({ errors });
  };
}

/* ---------- panel: elegir qué discos van en la placa ---------- */
function panel(step, ctx, mode, host, done) {
  const w = step.widget;
  const cands = shuffle(val(w.candidatos, ctx).slice());
  const sel = new Set();
  host.innerHTML = `<p class="small">Toca cada disco para ponerlo (o sacarlo) del panel.</p>
    <div class="chips pick">${cands.map((c, i) => `<button class="chip" data-i="${i}"><b>${c.label}</b><small>${c.sub || ''}</small></button>`).join('')}</div>
    <button class="btn btn-ok" data-done>Listo, preparar los discos</button><div class="wfb"></div>`;
  host.querySelectorAll('.chip').forEach(b => b.onclick = () => {
    const i = +b.dataset.i; if (sel.has(i)) sel.delete(i); else sel.add(i); b.classList.toggle('on', sel.has(i));
  });
  host.querySelector('[data-done]').onclick = () => {
    const faltan = cands.filter((c, i) => c.req && !sel.has(i));
    const sobran = cands.filter((c, i) => !c.req && sel.has(i));
    const errors = [];
    if (faltan.length) errors.push(err('mayor', w.msgFalta(faltan.map(c => c.label))));
    sobran.forEach(c => errors.push(err(c.sev || 'menor', c.motivo)));
    if (mode === 'guiado' && errors.length) return warn(host, errors.map(e => e.msg).join('<br><br>'));
    ctx.discosPuestos = cands.filter((c, i) => sel.has(i)).map(c => c.id);
    done({ errors });
  };
}

/* ---------- placa: placa de agar dibujada; medir cada halo con una regla ---------- */
function placa(step, ctx, mode, host, done, practica) {
  const discos = ctx.caso.discos;
  const cur = discos.map(() => ({ L: 14, ang: 0 })), reg = discos.map(() => null);
  let sel = 0;
  host.innerHTML = `
    <div class="plate"><svg viewBox="-80 -80 160 160" data-svg></svg></div>
    <p class="esq">Imagen esquemática (no es una fotografía real).</p>
    <p class="center"><b data-lbl></b> · regla: <b data-val></b> mm</p>
    <p class="small center">Arrastra desde el disco hacia el borde del halo (la regla pasa por el centro) o usa los botones. Mide el diámetro completo, incluido el disco.</p>
    <div class="row"><button class="btn" data-m>− 1 mm</button><button class="btn" data-p>+ 1 mm</button></div>
    <button class="btn btn-main" data-reg>Registrar medida de este disco</button>
    <div class="chips" data-chips></div>
    <button class="btn btn-ok" data-done>Entregar las mediciones</button><div class="wfb"></div>`;
  const svg = host.querySelector('[data-svg]');
  const rad = a => a * Math.PI / 180;
  const draw = () => {
    let h = `<defs><radialGradient id="agar"><stop offset="0" stop-color="#E6CC96"/><stop offset="1" stop-color="#D5B677"/></radialGradient></defs>
      <circle r="78" fill="#F6F8FA" stroke="#B8C3D0" stroke-width="1.2"/><circle r="75" fill="url(#agar)" stroke="#B59A5C" stroke-width=".8"/>
      <circle r="73" fill="#F6ECCB" opacity=".86"/>`;
    discos.forEach((d, i) => {
      const r = d.mm / 2;
      if (d.flat) {
        const a = d.flat.ang, c = d.flat.corte;
        h += `<g transform="translate(${d.x} ${d.y}) rotate(${a})"><clipPath id="cl${i}"><rect x="-60" y="-60" width="${60 + c}" height="120"/></clipPath>
          <circle r="${r}" fill="#DDBF86" stroke="#C4A15F" stroke-width=".35" clip-path="url(#cl${i})"/></g>`;
      } else h += `<circle cx="${d.x}" cy="${d.y}" r="${r}" fill="#DDBF86" stroke="#C4A15F" stroke-width=".35"/>`;
    });
    discos.forEach((d, i) => {
      h += `<g class="disc"><circle cx="${d.x}" cy="${d.y}" r="3" fill="#fff" stroke="${i === sel ? '#1C64F2' : '#9AA'}" stroke-width="${i === sel ? 1 : .4}"/>
        <text x="${d.x}" y="${d.y + 1}" font-size="2.9" text-anchor="middle" fill="#223" font-weight="800" letter-spacing="-.1">${d.id}</text></g>`;
      if (i === sel) h += `<circle cx="${d.x}" cy="${d.y}" r="5.6" fill="none" stroke="#1C64F2" stroke-width=".4" stroke-dasharray="1 1"/>`;
    });
    const d = discos[sel], c = cur[sel], a = rad(c.ang), hx = Math.cos(a) * c.L / 2, hy = Math.sin(a) * c.L / 2;
    const px = -Math.sin(a) * 1.8, py = Math.cos(a) * 1.8;
    h += `<line x1="${d.x - hx}" y1="${d.y - hy}" x2="${d.x + hx}" y2="${d.y + hy}" stroke="#1C64F2" stroke-width=".7"/>
      <line x1="${d.x - hx - px}" y1="${d.y - hy - py}" x2="${d.x - hx + px}" y2="${d.y - hy + py}" stroke="#1C64F2" stroke-width=".7"/>
      <line x1="${d.x + hx - px}" y1="${d.y + hy - py}" x2="${d.x + hx + px}" y2="${d.y + hy + py}" stroke="#1C64F2" stroke-width=".7"/>`;
    svg.innerHTML = h;
    host.querySelector('[data-lbl]').textContent = d.nombre + ' ' + d.carga;
    host.querySelector('[data-val]').textContent = c.L;
    host.querySelector('[data-chips]').innerHTML = discos.map((x, i) => `<button class="chip${i === sel ? ' sel' : ''}${reg[i] != null ? ' on' : ''}" data-k="${i}"><b>${x.id}</b><small>${reg[i] != null ? reg[i] + ' mm' : 'sin medir'}</small></button>`).join('');
    host.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { sel = +b.dataset.k; draw(); });
  };
  const pt = e => { const m = svg.getScreenCTM().inverse(); const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m); return p; };
  let drag = false;
  svg.addEventListener('pointerdown', e => {
    const p = pt(e);
    const hit = discos.findIndex((d, i) => i !== sel && Math.hypot(p.x - d.x, p.y - d.y) <= 5);
    if (hit >= 0) { sel = hit; return draw(); }
    drag = true; svg.setPointerCapture(e.pointerId); set(p);
  });
  svg.addEventListener('pointermove', e => { if (drag) set(pt(e)); });
  svg.addEventListener('pointerup', () => { drag = false; });
  const set = p => {
    const d = discos[sel], dx = p.x - d.x, dy = p.y - d.y, dist = Math.hypot(dx, dy);
    if (dist < 1) return;
    cur[sel].L = Math.max(1, Math.min(60, Math.round(dist * 2))); cur[sel].ang = Math.atan2(dy, dx) * 180 / Math.PI; draw();
  };
  host.querySelector('[data-m]').onclick = () => { cur[sel].L = Math.max(1, cur[sel].L - 1); draw(); };
  host.querySelector('[data-p]').onclick = () => { cur[sel].L = Math.min(60, cur[sel].L + 1); draw(); };
  host.querySelector('[data-reg]').onclick = () => {
    reg[sel] = cur[sel].L; host.querySelector('.wfb').innerHTML = '';
    const next = reg.findIndex(v => v == null); if (next >= 0) sel = next; draw();
  };
  draw();
  host.querySelector('[data-done]').onclick = () => {
    if (reg.some(v => v == null)) return warn(host, 'Faltan discos por medir: ' + discos.filter((d, i) => reg[i] == null).map(d => d.id).join(', ') + '.');
    const malos = [], flips = [];
    discos.forEach((d, i) => {
      if (d.flat && d.nominal === false) return;
      const dif = Math.abs(reg[i] - d.mm);
      const flip = practica.categoria(ctx.caso, d, reg[i]) !== practica.categoria(ctx.caso, d, Math.round(d.mm));
      if (flip) flips.push(`${d.id}: mediste ${reg[i]} mm y el halo real mide ~${Math.round(d.mm)} mm`);
      else if (dif > 1.5) malos.push(`${d.id} (${reg[i]} mm vs ~${Math.round(d.mm)} mm)`);
    });
    if (mode === 'guiado' && (malos.length || flips.length)) {
      return warn(host, 'Revisa estas medidas: ' + flips.concat(malos).join('; ') + '. Mide de borde a borde de la zona sin crecimiento, pasando por el centro del disco.');
    }
    const errors = [];
    if (flips.length) errors.push({ sev: 'critico', msg: '(T-15) Mediste mal y la medida cambia la categoría de susceptibilidad. ' + flips.join('; ') + '.' });
    if (malos.length) errors.push({ sev: 'mayor', msg: '(T-14) Medidas con error sobre 1,5 mm que no cambian la categoría: ' + malos.join('; ') + '.' });
    ctx.medidas = {}; discos.forEach((d, i) => { ctx.medidas[d.id] = reg[i]; });
    done({ errors });
  };
}

/* ---------- sir: asignar S / I (SDD) / R a cada disco con los puntos de corte ---------- */
function sir(step, ctx, mode, host, done, practica) {
  const discos = ctx.caso.discos, resp = {};
  host.innerHTML = `<p class="small">Con tus medidas y los puntos de corte del CLSI de <b>${ctx.caso.org.nombre}</b>, clasifica cada antimicrobiano. ${mode === 'guiado' ? '' : 'Los puntos de corte no se muestran: están en los fundamentos.'}</p>
    <div class="sir">${discos.map((d, i) => {
      const bp = practica.BP[ctx.caso.grupoBP][d.id];
      return `<div class="sir-row"><div class="sir-t"><b>${d.nombre}</b> <small>${d.carga}</small><span class="sir-mm">${ctx.medidas[d.id]} mm</span>${mode === 'guiado' ? `<small class="bpt">${practica.bpTexto(bp)}</small>` : ''}</div>
        <div class="sir-b" data-i="${i}">${['S', bp[2], 'R'].filter(Boolean).map(k => `<button data-k="${k}">${k}</button>`).join('')}</div></div>`;
    }).join('')}</div>
    <button class="btn btn-ok" data-done>Confirmar interpretación</button><div class="wfb"></div>`;
  host.querySelectorAll('.sir-b').forEach(g => g.querySelectorAll('button').forEach(b => b.onclick = () => {
    resp[+g.dataset.i] = b.dataset.k; g.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
  }));
  host.querySelector('[data-done]').onclick = () => {
    if (discos.some((d, i) => !resp[i])) return warn(host, 'Falta clasificar algún antimicrobiano.');
    const graves = [], mod = [];
    discos.forEach((d, i) => {
      const real = practica.categoria(ctx.caso, d, ctx.medidas[d.id]);
      if (resp[i] === real) return;
      const bp = practica.BP[ctx.caso.grupoBP][d.id];
      const txt = `${d.nombre} con ${ctx.medidas[d.id]} mm es ${real} (${practica.bpTexto(bp)}); informaste ${resp[i]}.`;
      const extremo = (resp[i] === 'S' && real === 'R') || (resp[i] === 'R' && real === 'S');
      (extremo || d.especie ? graves : mod).push({ txt, especie: d.especie });
    });
    if (mode === 'guiado' && (graves.length || mod.length)) {
      return warn(host, graves.concat(mod).map(x => x.txt).join('<br>'));
    }
    const errors = [];
    const esp = graves.filter(x => x.especie);
    if (esp.length) errors.push({ sev: 'critico', msg: '(T-17) Usaste el punto de corte de otra especie. ' + esp.map(x => x.txt).join(' ') });
    const otros = graves.filter(x => !x.especie);
    if (otros.length) errors.push({ sev: 'critico', msg: '(T-25, asimilado: la pauta no tiene un código propio para una categoría mal asignada) Cambiaste el significado clínico del resultado (S ↔ R). ' + otros.map(x => x.txt).join(' ') });
    if (mod.length) errors.push({ sev: 'mayor', msg: 'Categoría de susceptibilidad incorrecta. ' + mod.map(x => x.txt).join(' ') });
    ctx.reportado = {}; discos.forEach((d, i) => { ctx.reportado[d.id] = resp[i]; });
    done({ errors });
  };
}

/* ---------- campos: contar células en cuadros del retículo (tocar o arrastrar para marcar) ---------- */
function campos(step, ctx, mode, host, done, practica) {
  const BN = { t: 'superior', b: 'inferior', l: 'izquierdo', r: 'derecho' };
  const exTxt = ctx.caso.excluir.map(e => BN[e]).join(' y ');
  const cs = ctx.caso.campos, marks = cs.map(c => c.cells.map(() => false));
  let sel = 0, paint = null;
  host.innerHTML = `
    <p class="small">Toca una célula para contarla (o arrástrate para marcar varias). Toca otra vez para quitar la marca. Cuenta cada cuadro por separado.</p>
    <p class="orden-hoy"><b>Convención de hoy:</b> no cuentas las células sobre los bordes <b>${exTxt}</b> de cada cuadro (se cuentan las de los otros dos bordes).</p>
    <div class="chips" data-tabs></div>
    <div class="plate"><svg viewBox="-9 -9 118 118" data-svg></svg></div>
    <p class="esq">Imagen esquemática (no es una fotografía real).</p>
    <p class="center">Este cuadro: <b data-n>0</b> · Total contado: <b data-t>0</b></p>
    <button class="btn btn-ok" data-done>Entregar el recuento</button><div class="wfb"></div>`;
  const svg = host.querySelector('[data-svg]'), guiado = mode === 'guiado';
  const draw = () => {
    const c = cs[sel], ex = ctx.caso.excluir;
    let h = `<rect x="-9" y="-9" width="118" height="118" fill="#F6F8FA"/><rect x="0" y="0" width="100" height="100" fill="#FDFDFB" stroke="none"/>`;
    const L = (x1, y1, x2, y2, bad) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${guiado ? (bad ? '#D3343B' : '#2F9E57') : '#3C5A78'}" stroke-width="${guiado ? 1.4 : 1}" ${guiado && bad ? 'stroke-dasharray="3 2"' : ''}/>`;
    h += L(0, 0, 100, 0, ex.includes('t')) + L(0, 100, 100, 100, ex.includes('b')) + L(0, 0, 0, 100, ex.includes('l')) + L(100, 0, 100, 100, ex.includes('r'));
    c.cells.forEach((k, i) => {
      const on = marks[sel][i];
      h += `<circle cx="${k.x}" cy="${k.y}" r="${k.r}" fill="${c.tipo === 'leu' ? '#7C5BB5' : '#D9576C'}" stroke="${on ? '#1C9B4F' : '#8B3040'}" stroke-width="${on ? 1.6 : .4}" opacity=".95"/>`;
      if (c.tipo === 'eri') h += `<circle cx="${k.x}" cy="${k.y}" r="${k.r * .42}" fill="#F3B6C0" pointer-events="none"/>`;
      if (on) h += `<circle cx="${k.x}" cy="${k.y}" r="${k.r * .35}" fill="#1C9B4F" pointer-events="none"/>`;
    });
    svg.innerHTML = h;
    host.querySelector('[data-n]').textContent = marks[sel].filter(Boolean).length;
    host.querySelector('[data-t]').textContent = marks.reduce((s, m) => s + m.filter(Boolean).length, 0);
    host.querySelector('[data-tabs]').innerHTML = cs.map((x, i) => `<button class="chip${i === sel ? ' sel' : ''}${marks[i].some(Boolean) ? ' on' : ''}" data-k="${i}"><b>${x.nombre}</b><small>${marks[i].filter(Boolean).length} contadas</small></button>`).join('');
    host.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { sel = +b.dataset.k; draw(); });
  };
  const pt = e => new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
  const hit = (p) => {
    let best = -1, bd = 1e9;
    cs[sel].cells.forEach((k, i) => { const d = Math.hypot(p.x - k.x, p.y - k.y); if (d <= k.r + 1.5 && d < bd) { bd = d; best = i; } });
    return best;
  };
  const apply = (e) => { const i = hit(pt(e)); if (i >= 0 && marks[sel][i] !== paint) { marks[sel][i] = paint; draw(); } };
  svg.addEventListener('pointerdown', e => {
    const i = hit(pt(e)); if (i < 0) return;
    paint = !marks[sel][i]; svg.setPointerCapture(e.pointerId); apply(e);
  });
  svg.addEventListener('pointermove', e => { if (paint !== null) apply(e); });
  const end = () => { paint = null; };
  svg.addEventListener('pointerup', end); svg.addEventListener('pointercancel', end);
  draw();
  host.querySelector('[data-done]').onclick = () => {
    let malos = 0, faltan = 0, total = 0, real = 0;
    cs.forEach((c, ci) => c.cells.forEach((k, i) => {
      const m = marks[ci][i]; if (m) total++; if (!k.out) real++;
      if (m && k.out) malos++; if (!m && !k.out) faltan++;
    }));
    const toler = Math.max(2, Math.round(real * 0.03));
    if (guiado && (malos > 0 || faltan > toler)) {
      return warn(host, malos > 0 ? `Contaste ${malos} célula${malos > 1 ? 's' : ''} que toca${malos > 1 ? 'n' : ''} un borde que no se cuenta (${exTxt}). Quita esas marcas.` : `Te faltan unas ${faltan} células dentro de los cuadros. Revisa cada cuadro.`);
    }
    const errors = [];
    if (malos > 0) errors.push(err(malos >= 3 ? 'mayor' : 'menor', `Contaste ${malos} célula${malos > 1 ? 's' : ''} sobre los bordes que no se cuentan (${exTxt}): sobrestima el recuento. Regla: no se consideran los elementos sobre 2 de los 4 bordes (2 continuos), en cada cuadro.`));
    if (faltan > toler) errors.push(err('mayor', `Te faltaron ${faltan} células válidas (el valor real era ${real}, contaste ${total}): subestima el recuento.`));
    ctx.contado = total; ctx.contadoReal = real;
    done({ errors });
  };
}

/* ---------- calc: calcular la concentración con la fórmula ---------- */
function calc(step, ctx, mode, host, done, practica) {
  const w = step.widget;
  const info = w.info ? w.info(ctx, mode === 'guiado') : practica.calcInfo(ctx, mode === 'guiado');
  host.innerHTML = `${info}
    <label class="sl">${val(w.etiqueta, ctx) || 'Resultado (células/µL)'} <small class="small">(usa coma para los decimales)</small><input type="text" inputmode="decimal" data-v placeholder="${w.ejemplo || 'p. ej. 4500000'}" style="display:block;width:100%;margin-top:6px;padding:12px;border:2px solid var(--line);border-radius:12px;font-size:18px"></label>
    <button class="btn btn-ok" data-done>Confirmar resultado</button><div class="wfb"></div>`;
  host.querySelector('[data-done]').onclick = () => {
    const raw = host.querySelector('[data-v]').value.replace(/\s/g, '').replace(/[−–]/g, '-').replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.');
    const v = Number(raw);
    if (!raw || !isFinite(v)) return warn(host, 'Escribe un número.');
    const exp = w.esperado ? w.esperado(ctx) : practica.calcular(ctx.caso, ctx.contado);
    const expl = w.explica ? w.explica(ctx) : practica.calcExplica(ctx.caso, ctx.contado);
    const key = w.guardar || 'calculado';
    ctx[key] = v; ctx[key === 'calculado' ? 'esperado' : key + 'Esperado'] = exp;
    if (w.puntos) {                                   // puntaje por rangos (p. ej. pauta de la PP2)
      const r = w.puntos(v, exp, ctx);
      if (r && mode === 'guiado') return warn(host, 'Fuera del primer rango. ' + expl);
      return done({ errors: r ? [{ sev: r.sev || 'mayor', msg: r.msg + ' ' + expl, pts: r.pts }] : [] });
    }
    let ok;
    if (w.rango) { const [lo, hi] = w.rango(ctx); ok = v >= lo && v <= hi; }
    else ok = Math.abs(v - exp) <= Math.max(Math.abs(exp) * (w.tol === undefined ? 0.01 : w.tol), w.tolAbs || 0);
    if (!ok && mode === 'guiado') return warn(host, 'No coincide. ' + expl);
    done({ errors: ok ? [] : [err('mayor', (w.codigo || '') + 'Cálculo incorrecto. ' + expl)] });
  };
}

/* ---------- frotis: clasificar leucocitos en campos de un frotis dibujado (contador diferencial) ---------- */
function frotis(step, ctx, mode, host, done, practica) {
  const cs = ctx.caso.campos, TIPOS = practica.TIPOS, guiado = mode === 'guiado';
  const asg = cs.map(c => c.cells.map(() => null));
  let sel = 0, activo = null, revelar = false;
  host.innerHTML = `
    <p class="small">Elige un tipo de célula en el contador y toca las células para clasificarlas. Toca otra vez una célula clasificada para quitarle la marca. Cuenta <b>${ctx.caso.objetivo} leucocitos</b>; los eritroblastos se anotan aparte.</p>
    <div class="chips" data-tabs></div>
    <div class="plate"><svg viewBox="0 0 100 100" data-svg></svg></div>
    <div class="chips pick tipos" data-tipos></div>
    <p class="esq">Imagen esquemática (no es una fotografía real).</p>
    <p class="center">Leucocitos contados: <b data-n>0</b> / ${ctx.caso.objetivo}</p>
    <button class="btn btn-ok" data-done>Entregar el recuento</button><div class="wfb"></div>`;
  const svg = host.querySelector('[data-svg]');
  const total = () => cs.reduce((s, c, ci) => s + asg[ci].filter(a => a && a !== 'eri').length, 0);
  const draw = () => {
    const c = cs[sel];
    let h = `<rect width="100" height="100" fill="#F9E9E4"/>` + c.fondo.map(f => `<circle cx="${f.x}" cy="${f.y}" r="${f.r}" fill="#EFA9A6" stroke="#E08C8C" stroke-width=".3" opacity=".85"/><circle cx="${f.x}" cy="${f.y}" r="${f.r * .38}" fill="#F7CFCB" opacity=".8"/>`).join('');
    c.cells.forEach((k, i) => {
      h += practica.dibujo(k);
      const a = asg[sel][i];
      if (a) h += `<circle cx="${k.x}" cy="${k.y}" r="${k.r + 1.1}" fill="none" stroke="${revelar && a !== k.tipo ? '#D3343B' : '#1C9B4F'}" stroke-width="1"/><text x="${k.x}" y="${k.y - k.r - 1.8}" font-size="3.6" font-weight="800" text-anchor="middle" fill="${revelar && a !== k.tipo ? '#D3343B' : '#14703A'}" paint-order="stroke" stroke="#fff" stroke-width=".8">${TIPOS[a].ab}</text>`;
    });
    svg.innerHTML = h;
    host.querySelector('[data-n]').textContent = total();
    host.querySelector('[data-tabs]').innerHTML = cs.map((x, i) => `<button class="chip${i === sel ? ' sel' : ''}${asg[i].every(Boolean) ? ' on' : ''}" data-k="${i}"><b>Campo ${i + 1}</b><small>${asg[i].filter(Boolean).length}/${x.cells.length}</small></button>`).join('');
    host.querySelector('[data-tipos]').innerHTML = Object.entries(TIPOS).map(([id, t]) => {
      const n = cs.reduce((s, cc, ci) => s + asg[ci].filter(a => a === id).length, 0);
      return `<button class="chip${activo === id ? ' sel' : ''}" data-t="${id}"><b>${t.nombre}</b><small>${n}</small></button>`;
    }).join('');
    host.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { sel = +b.dataset.k; draw(); });
    host.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { activo = b.dataset.t; draw(); });
  };
  const pt = e => new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
  svg.addEventListener('pointerdown', e => {
    const p = pt(e); let best = -1, bd = 1e9;
    cs[sel].cells.forEach((k, i) => { const d = Math.hypot(p.x - k.x, p.y - k.y); if (d <= k.r + 1.8 && d < bd) { bd = d; best = i; } });
    if (best < 0) return;
    if (asg[sel][best] && (asg[sel][best] === activo || !activo)) asg[sel][best] = null;
    else if (!activo) return warn(host, 'Primero elige en el contador el tipo de célula.');
    else asg[sel][best] = activo;
    host.querySelector('.wfb').innerHTML = ''; draw();
  });
  draw();
  host.querySelector('[data-done]').onclick = () => {
    const sin = asg.reduce((s, a) => s + a.filter(x => !x).length, 0);
    if (sin) return warn(host, `Faltan ${sin} células por clasificar (revisa todos los campos).`);
    let mal = 0; const conf = {}; const cuenta = {}; Object.keys(TIPOS).forEach(t => cuenta[t] = 0);
    cs.forEach((c, ci) => c.cells.forEach((k, i) => { const a = asg[ci][i]; cuenta[a]++; if (a !== k.tipo) { mal++; const key = TIPOS[k.tipo].nombre.toLowerCase() + ' → ' + TIPOS[a].nombre.toLowerCase(); conf[key] = (conf[key] || 0) + 1; } }));
    const N = ctx.caso.objetivo, tol = Math.max(2, Math.round(N * 0.03));
    const top = Object.entries(conf).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k, n]) => `${k} (${n})`).join('; ');
    if (guiado && mal > tol) { revelar = true; draw(); return warn(host, `Hay ${mal} células mal clasificadas (marcadas en rojo). Repasa los criterios de la teoría. ${top ? 'Confusiones: ' + top + '.' : ''}`); }
    const errors = [];
    if (mal > tol) errors.push(err(mal > N * 0.1 ? 'critico' : 'mayor', `${mal} de ${cs.reduce((s, c) => s + c.cells.length, 0)} células mal clasificadas. Confusiones principales: ${top}. Una clasificación incorrecta cambia la fórmula leucocitaria.`));
    ctx.conteo = cuenta; ctx.malClasif = mal;
    done({ errors });
  };
}

export const WIDGETS = { tap, choice, quiz, count, hold, slots, dial, read, panel, placa, sir, campos, calc, frotis };
