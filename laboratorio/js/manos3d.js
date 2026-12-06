/* Manos del laboratorista en el mesón 3D.

   Un par de manos (piel o guante azul) que entran al mesón cuando se completa un paso y hacen el gesto que
   corresponde: ponerse los guantes, invertir un tubo, pipetear, presionar teclas o botones, tomar y levantar un
   objeto, escribir en el informe. Una vez puestos los guantes, las manos quedan azules el resto de la práctica;
   si el alumno se saltó los guantes, las manos se ven sin ellos (se nota en la escena).

   Se maneja con eventos `lab:paso` {id, obj, ok, w} del motor y no modifica las prácticas. */

import { MAPA } from './manos_mapa.js';

const PIEL = '#E0AE8A', GUANTE = '#4FA8EA';

export function crearManos(B, k, scene, api) {
  const { mat, box, cyl } = k;
  const mp = mat(PIEL, { spec: '#443', pow: 16 }), mg = mat(GUANTE, { spec: '#BDF', pow: 70 });
  const root = new B.TransformNode('manos', scene);

  function mano(lado) {
    const n = new B.TransformNode('mano' + lado, scene); n.parent = root;
    const forma = (m, esc) => {
      const g = new B.TransformNode('forma', scene); g.parent = n; g.scaling.setAll(esc);
      box(0.62, 0.16, 0.62, 0, 0, 0, m, g);                                              // palma
      box(0.5, 0.15, 0.5, 0, 0, -0.5, m, g);                                             // muñeca/antebrazo
      box(0.52, 0.16, 0.9, 0, 0.02, -1.2, m, g);
      g.dedos = [-0.22, -0.075, 0.075, 0.22].map((x, i) => { const f = new B.TransformNode('dedo', scene); f.parent = g; f.position.set(x, 0, 0.31); box(0.115, 0.13, 0.52 + (i === 1 || i === 2 ? 0.1 : 0), 0, 0, 0.26 + (i === 1 || i === 2 ? 0.05 : 0), m, f); return f; });
      const p = new B.TransformNode('pulgar', scene); p.parent = g; p.position.set(lado * 0.34, 0, 0.0); p.rotation.y = lado * -0.7; box(0.12, 0.13, 0.4, 0, 0, 0.2, m, p); g.pulgar = p;
      return g;
    };
    n.piel = forma(mp, 1.0); n.guante = forma(mg, 1.14); n.guante.setEnabled(false);
    n.curl = c => [n.piel, n.guante].forEach(g => g.dedos.forEach((f, i) => { f.rotation.x = c * (1.2 - i * 0.05); }));
    return n;
  }
  const L = mano(-1), R = mano(1); const manos = [L, R];
  // objetos de mano: lápiz y pipeta
  const lapiz = cyl(0.07, 0.9, 0, 0, 0.3, mat('#F2C94C'), R, 8); lapiz.rotation.x = Math.PI / 2 - 0.5; lapiz.setEnabled(false);
  const pipeta = new B.TransformNode('pipeta', scene); pipeta.parent = R; pipeta.position.set(0.0, 0.1, 0.2); pipeta.setEnabled(false);
  cyl(0.18, 1.1, 0, 0, 0.3, mat('#F4F6F8', { spec: '#fff' }), pipeta, 14).rotation.x = Math.PI / 2;
  cyl(0.1, 0.45, 0, 0, 1.0, mat('#2F6FBF'), pipeta, 12).rotation.x = Math.PI / 2;
  cyl(0.04, 0.4, 0, 0, 1.4, mat('#EEF7FF', { alpha: 0.6 }), pipeta, 8, 0.015).rotation.x = Math.PI / 2;
  const prop = cyl(0.16, 0.7, 0, 0.05, 0.35, mat('#DDF1FF', { alpha: 0.7, spec: '#fff' }), R, 10); prop.rotation.x = Math.PI / 2; prop.setEnabled(false);
  // Forjas de props: la misma geometría sirve para el objeto en la mano y para el que queda en el destino.
  const forjas = {
    capilar: par => { const n = new B.TransformNode('pcap', scene); n.parent = par;
      cyl(0.09, 1.5, 0, 0.1, 0.7, mat('#EEF7FF', { alpha: 0.55, spec: '#fff' }), n, 10).rotation.x = Math.PI / 2;
      cyl(0.065, 0.95, 0, 0.1, 0.5, mat('#C41E2E'), n, 10).rotation.x = Math.PI / 2; return n; },
    porta: par => { const n = new B.TransformNode('pporta', scene); n.parent = par; box(0.55, 0.05, 1.2, 0, 0.12, 0.6, mat('#E6F2FA', { alpha: 0.7, spec: '#fff' }), n); return n; },
    tubo: par => { const n = new B.TransformNode('ptubo', scene); n.parent = par;
      cyl(0.3, 1.0, 0, 0.5, 0.5, mat('#DDF1FF', { alpha: 0.35, spec: '#fff' }), n, 14); cyl(0.26, 0.55, 0, 0.35, 0.5, mat('#C0623A', { alpha: 0.85 }), n, 14); cyl(0.34, 0.2, 0, 1.05, 0.5, mat('#2F6FBF'), n, 14); return n; },
    placa: par => { const n = new B.TransformNode('pplaca', scene); n.parent = par;
      cyl(0.95, 0.1, 0, 0.12, 0.55, mat('#DDF1FF', { alpha: 0.35, spec: '#fff' }), n, 28); cyl(0.85, 0.06, 0, 0.12, 0.55, mat('#E6CF8D'), n, 28); return n; },
    hisopo: par => { const n = new B.TransformNode('phisopo', scene); n.parent = par;
      cyl(0.045, 1.5, 0, 0.1, 0.7, mat('#D8C9A3'), n, 8).rotation.x = Math.PI / 2; k.sph(0.2, 0, 0.1, 1.45, mat('#FFFFFF'), n); return n; },
    pinza: par => { const n = new B.TransformNode('ppinza', scene); n.parent = par;
      [-0.05, 0.05].forEach(x => { const b = box(0.04, 0.05, 1.1, x, 0.1, 0.65, mat('#B9C2CC', { spec: '#fff' }), n); b.rotation.y = x * 0.6; }); return n; },
  };
  const pCap = forjas.capilar(R), pPorta = forjas.porta(R), pTubo = forjas.tubo(R), pPlaca = forjas.placa(R), pHisopo = forjas.hisopo(R), pPinza = forjas.pinza(R);
  [pCap, pPorta, pTubo, pPlaca, pHisopo, pPinza].forEach(n => n.setEnabled(false));
  const colocados = {};   // objetos que quedan en el destino: clave destino:prop
  const quitarColocado = (obj, prop) => { const c = colocados[obj + ':' + prop]; if (c) { c.dispose(); delete colocados[obj + ':' + prop]; } };
  const colocar = (obj, cfg) => { const dest = api.pos(obj); if (!dest || !cfg.queda || !forjas[cfg.prop]) return; quitarColocado(obj, cfg.prop);
    const q = cfg.queda, n = forjas[cfg.prop](dest); n.position.set(q.x || 0, q.y || 0, q.z || 0); n.rotation.set(q.rx || 0, q.ry || 0, 0); n.scaling.setAll(q.s || 1); colocados[obj + ':' + cfg.prop] = n; };
  const props = { generico: prop, capilar: pCap, porta: pPorta, pipeta, tubo: pTubo, placa: pPlaca, hisopo: pHisopo, pinza: pPinza };
  const ponerProp = n => Object.keys(props).forEach(k => props[k].setEnabled(k === n));
  root.setEnabled(false);

  let enguantado = false, cola = [], actual = null, t = 0;
  const pose = (m, x, y, z, pitch = 0.5, roll = 0, curl = 0) => { m.position.set(x, y, z); m.rotation.set(pitch, 0, roll); m.curl(curl); };
  const sm = a => { a = Math.max(0, Math.min(1, a)); return a * a * (3 - 2 * a); };
  const mez = (a, b, e) => a + (b - a) * e;
  const mostrar = (usarL, usarR, lapizOn, pipOn, propOn) => { L.setEnabled(usarL); R.setEnabled(usarR); lapiz.setEnabled(!!lapizOn); pipeta.setEnabled(!!pipOn); prop.setEnabled(!!propOn); manos.forEach(m => { m.piel.setEnabled(!enguantado); m.guante.setEnabled(enguantado); }); };

  const ent = p => (p.x > 1.5 ? -2.0 : 2.0);   // las manos entran por el lado del centro para no salirse del encuadre
  /* cada gesto devuelve {dur, ini(), f(t)} con coordenadas del mundo; `p` es la posición del objetivo */
  const GESTOS = {
    guantes: (p) => ({ dur: 4.6,
      ini() { mostrar(true, true); enguantado = false; manos.forEach(m => { m.piel.setEnabled(true); m.guante.setEnabled(false); }); },
      f(tt) {
        manos.forEach(m => { const l = m === L ? -1 : 1;
          const a = sm(tt / 0.9); pose(m, mez(p.x + l * 2.2, p.x + l * 0.8, a), mez(1.0, 2.0, a), mez(p.z - 5.5, p.z - 0.9, a), 0.9, l * -0.15, 0);
          if (tt > 0.9) { const c = sm((tt - 0.9) / 1.0); m.guante.setEnabled(c > 0.05); m.piel.setEnabled(c < 0.95); m.guante.scaling.setAll(mez(1.5, 1.14, c)); }
          if (tt > 2.0) { const w = 0.5 + 0.5 * Math.sin((tt - 2.0) * 9); m.curl(tt < 3.3 ? w : 0); }
          if (tt > 3.3) { const d = sm((tt - 3.3) / 1.0); m.position.x = mez(p.x + l * 0.8, p.x + l * 2.2, d); m.position.z = mez(p.z - 0.9, p.z - 5.5, d); m.position.y = mez(2.0, 1.0, d); }
        });
      },
      fin() { enguantado = true; } }),
    presionar: (p) => ({ dur: 2.4, ini() { mostrar(false, true); },
      f(tt) { const a = sm(tt / 0.6), s = tt > 0.6 && tt < 1.9 ? Math.abs(Math.sin((tt - 0.6) * 5)) : 0, b = tt > 1.9 ? sm((tt - 1.9) / 0.5) : 0;
        pose(R, mez(p.x + ent(p), p.x + 0.1, a) + b * ent(p), mez(1.0, 2.4 - s * 0.9, a), mez(p.z - 5.5, p.z - 0.6, a) - b * 5, 0.85, 0, 0.6); } }),
    tomar: (p, o) => ({ dur: 3.2, ini() { mostrar(true, true); },
      f(tt) { const a = sm(tt / 0.7), l = sm((tt - 0.7) / 0.5), h = sm((tt - 1.3) / 0.5), d = sm((tt - 2.0) / 0.5), b = sm((tt - 2.6) / 0.6);
        const alt = (l * (1 - d)) * 0.8;
        manos.forEach(m => { const s = m === L ? -1 : 1;
          pose(m, mez(p.x + s * 2.2, p.x + s * 0.75, a) + s * b * 1.6, mez(1.0, 1.3, a) + alt, mez(p.z - 5.5, p.z - 0.3, a) - b * 5.2, 0.35, s * -0.1 - s * 0.35 * a, mez(0, 0.35, a) * (1 - b)); });
        if (o) o(alt); } }),
    invertir: (p, o) => ({ dur: 3.8, ini() { mostrar(true, true); },
      f(tt) { const a = sm(tt / 0.6), b = sm((tt - 3.2) / 0.6), ang = tt > 0.6 && tt < 3.2 ? Math.PI * 0.9 * Math.abs(Math.sin((tt - 0.6) * 1.9)) : 0;
        manos.forEach(m => { const s = m === L ? -1 : 1;
          pose(m, mez(p.x + s * 2.2, p.x + s * 0.55, a) + s * b * 1.6, mez(1.0, 1.9, a), mez(p.z - 5.5, p.z - 0.3, a) - b * 5.2, 0.15, s * (-0.35 - ang * 0.5), 0.55 * (1 - b)); });
        if (o) o(0.35 * Math.sin(Math.min(1, a) * 1.5)); } }),
    escribir: (p) => ({ dur: 3.4, ini() { mostrar(false, true, true); },
      f(tt) { const a = sm(tt / 0.6), b = sm((tt - 2.8) / 0.6), ci = tt > 0.6 && tt < 2.8 ? (tt - 0.6) * 6 : 0;
        pose(R, mez(p.x + ent(p), p.x - 0.2, a) + Math.cos(ci) * 0.28 * (tt > 0.6 ? 1 : 0) + b * ent(p), mez(1.0, 0.75, a), mez(p.z - 5.5, p.z - 0.9, a) + Math.sin(ci) * 0.4 * (tt > 0.6 ? 1 : 0) - b * 5, 0.7, 0, 0.5); } }),
    pipetear: (p) => ({ dur: 3.6, ini() { mostrar(false, true, false, true); },
      f(tt) { const a = sm(tt / 0.7), b = sm((tt - 3.0) / 0.6), s = tt > 0.7 && tt < 2.7 ? Math.abs(Math.sin((tt - 0.7) * 2.4)) : 0;
        pose(R, mez(p.x + ent(p), p.x + 0.1, a) + b * ent(p), mez(1.0, 2.6 - s * 1.0, a), mez(p.z - 5.5, p.z - 0.7, a) - b * 5, 0.7, 0, 0.7); } }),
    llevar: (p, o, cfg, apiP) => { const A = apiP(cfg.de), Z = apiP(cfg.a), prof = cfg.accion === 'frotar' ? 0.35 : 0.9;
      let puesto = false;
      return { dur: 4.6, ini() { mostrar(false, true); ponerProp(null); quitarColocado(cfg.de, cfg.prop); },
        f(tt) {
          if (!puesto && tt >= 3.4) { puesto = true; colocar(cfg.a, cfg); }
          const e1 = sm(tt / 1.0), tr = sm((tt - 1.0) / 1.3), dip = sm((tt - 2.4) / 0.5) * (1 - sm((tt - 3.3) / 0.4)), sal = sm((tt - 3.8) / 0.8);
          let x, y, z;
          if (tt < 1.0) { x = mez(A.x + ent(A), A.x, e1); y = mez(1.0, 1.7, e1); z = mez(A.z - 5.5, A.z - 0.7, e1); }
          else { x = mez(A.x, Z.x, tr); z = mez(A.z, Z.z, tr) - 0.7; y = 1.7 + 0.8 * Math.sin(tr * Math.PI) - dip * prof; }
          if (cfg.accion === 'frotar' && tt > 2.4 && tt < 3.4) x += Math.sin((tt - 2.4) * 9) * 0.55;
          pose(R, x + sal * ent(Z), y, z - sal * 5, 0.35 + 0.5 * dip, 0, 0.5 * (1 - sm((tt - 3.3) / 0.4)));
          ponerProp(tt > 0.7 && tt < (cfg.accion === 'soltar' ? 3.4 : 3.8) ? cfg.prop : null);
        } };
    },
    frotar: (p) => ({ dur: 2.8, ini() { mostrar(false, true, false, false, false); },
      f(tt) { const a = sm(tt / 0.6), b = sm((tt - 2.3) / 0.5), sw = tt > 0.6 && tt < 2.3 ? Math.sin((tt - 0.6) * 7) * 0.8 : 0;
        pose(R, mez(p.x + ent(p), p.x, a) + sw + b * ent(p), mez(1.0, 1.55, a), mez(p.z - 5.5, p.z - 0.7, a) - b * 5, 0.9, 0, 0.5); } }),
    hundir: (p) => ({ dur: 2.8, ini() { mostrar(false, true, false, false, true); },
      f(tt) { const a = sm(tt / 0.7), s = tt > 0.7 && tt < 2.0 ? sm(Math.min(1, (tt - 0.7) / 0.4)) * (1 - sm((tt - 1.5) / 0.4)) : 0, b = sm((tt - 2.2) / 0.6);
        pose(R, mez(p.x + ent(p), p.x, a) + b * ent(p), mez(1.0, 2.5 - s * 1.2, a), mez(p.z - 5.5, p.z - 0.6, a) - b * 5, 0.5, 0, 0.55); } }),
    depositar: (p) => ({ dur: 3.4, ini() { mostrar(true, true, false, false, true); },
      f(tt) { const a = sm(tt / 0.7), d = sm((tt - 0.9) / 0.6), u = sm((tt - 1.9) / 0.5), b = sm((tt - 2.6) / 0.7);
        manos.forEach(m => { const s = m === L ? -1 : 1;
          pose(m, mez(p.x + s * 2.0, p.x + s * 0.7, a) + s * b * 1.6, mez(1.0, 2.4, a) - d * 1.0 + u * 0.7, mez(p.z - 5.5, p.z - 0.3, a) - b * 5.2, 0.35, s * -0.2, 0.5 * (1 - u)); });
        prop.setEnabled(tt < 1.7); } }),
    girar: (p) => ({ dur: 2.8, ini() { mostrar(false, true); },
      f(tt) { const a = sm(tt / 0.6), b = sm((tt - 2.3) / 0.5), ro = tt > 0.6 && tt < 2.3 ? Math.sin((tt - 0.6) * 3.2) * 0.9 : 0;
        pose(R, mez(p.x + ent(p), p.x + 0.1, a) + b * ent(p), mez(1.0, 2.1, a), mez(p.z - 5.5, p.z - 0.6, a) - b * 5, 0.9, ro, 0.6); } }),
    deslizar: (p, o, cfg) => ({ dur: 3.0, ini() { mostrar(false, true); if (cfg && cfg.prop) ponerProp(cfg.prop); },
      f(tt) { const a = sm(tt / 0.6), b = sm((tt - 2.5) / 0.5), x = tt > 0.6 && tt < 2.5 ? -0.9 + 1.8 * sm((tt - 0.6) / 1.9) : -0.9;
        pose(R, mez(p.x + ent(p), p.x + x, a) + b * ent(p), mez(1.0, 1.7, a), mez(p.z - 5.5, p.z - 0.5, a) - b * 5, 0.85, 0, 0.55); } }),
    desechar: (p) => ({ dur: 3.0, ini() { mostrar(false, true, false, false, true); },
      f(tt) { const a = sm(tt / 0.7), c = tt > 1.4 ? sm((tt - 1.4) / 0.4) : 0, b = sm((tt - 2.3) / 0.6);
        pose(R, mez(p.x + ent(p), p.x, a) + b * ent(p), mez(1.0, 2.6, a), mez(p.z - 5.5, p.z - 0.6, a) - b * 5, 0.5, 0, 0.55 * (1 - c)); prop.setEnabled(tt < 1.6); } }),
  };

  let cfgActual = null;
  function elegir(d, nodo) {
    let mapa = MAPA[d.prac] && MAPA[d.prac][d.id]; cfgActual = null; if (mapa && typeof mapa === 'object') { cfgActual = mapa; mapa = mapa.g; } if (mapa && GESTOS[mapa]) return mapa;
    if (d.id === 'epp') return 'guantes';
    const w = d.w;
    if (d.id === 'homog' || w === 'count') return 'invertir';
    if (/pipet|vol|mezcla|dilest|enjuagar|dispens|gota|aceite|reactivo|inocul|carga|siembra/i.test(d.id)) return 'pipetear';
    if (w === 'quiz' || /informe|registro|escrib|rotular|bitacora/i.test(d.id) || d.obj === 'informe') return 'escribir';
    if (w === 'calc' || w === 'tap' || /espectro|lectura|leer|factor|incub|centrifug|microscop|enfoque|zoom|blanco/i.test(d.id)) return 'presionar';
    return 'tomar';
  }

  return {
    onPaso(d) { const nodo = api.pos(d.obj); if (!nodo) return; cola.push({ d, nodo }); },
    tick(dt) {
      if (!actual && cola.length) {
        const { d, nodo } = cola.shift(), tipo = elegir(d, nodo), p = nodo.position;
        const g = GESTOS[tipo](p, tipo === 'tomar' || tipo === 'invertir' ? y => api.alzar(d.obj, y) : null, cfgActual, id => { const q = api.pos(id); return q ? q.position : p; });
        actual = { g, tipo, obj: d.obj }; t = 0; root.setEnabled(true); g.ini();
      }
      if (!actual) return;
      t += dt; actual.g.f(Math.min(t, actual.g.dur));
      if (t >= actual.g.dur) { if (actual.g.fin) actual.g.fin(); api.alzar(actual.obj, 0); actual = null; if (!cola.length) root.setEnabled(false); }
    },
    get enguantado() { return enguantado; },
  };
}
