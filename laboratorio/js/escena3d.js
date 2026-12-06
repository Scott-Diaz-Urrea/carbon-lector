/* Mesón 3D de LabVirtual (Babylon.js, cargado solo al usarlo).

   Capa de presentación: NO cambia las prácticas ni el motor. Cada objeto del mesón (practica.objetos)
   se dibuja como un modelo 3D construido con primitivas, y tocarlo equivale a tocar el botón 2D
   (que queda en el DOM, oculto, y es quien lleva el estado: pista, hecho). Si WebGL no está
   disponible o falla la carga, se queda la vista 2D de siempre.

   Babylon.js (Apache-2.0) vive en vendor/babylon.js y se descarga solo cuando se abre una práctica en 3D. */

let babylonP = null;
function cargarBabylon() {
  if (window.BABYLON) return Promise.resolve(window.BABYLON);
  if (!babylonP) babylonP = new Promise((ok, mal) => {
    const s = document.createElement('script'); s.src = 'vendor/babylon.js';
    s.onload = () => ok(window.BABYLON); s.onerror = () => { babylonP = null; mal(new Error('No se pudo cargar el motor 3D')); };
    document.head.appendChild(s);
  });
  return babylonP;
}

const PREF = 'labvirtual_3d';
export const prefer3D = () => { try { return localStorage.getItem(PREF) !== '0'; } catch { return true; } };
const setPref = v => { try { localStorage.setItem(PREF, v ? '1' : '0'); } catch { /* sin almacenamiento */ } };
function webglOk() { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; } }

/* ---------- materiales y primitivas ---------- */
function crearKit(B, scene) {
  const col = h => B.Color3.FromHexString(h);
  const cache = {};
  const mat = (hex, o = {}) => {
    const k = hex + JSON.stringify(o); if (cache[k]) return cache[k];
    const m = new B.StandardMaterial('m' + Object.keys(cache).length, scene);
    m.diffuseColor = col(hex); m.specularColor = col(o.spec || '#555555'); m.specularPower = o.pow || 48;
    if (o.alpha != null) { m.alpha = o.alpha; m.backFaceCulling = false; }
    if (o.emi) m.emissiveColor = col(o.emi);
    return (cache[k] = m);
  };
  const place = (m, x, y, z, parent) => { m.position.set(x, y, z); if (parent) m.parent = parent; return m; };
  const box = (w, h, d, x, y, z, m, p) => { const b = B.MeshBuilder.CreateBox('b', { width: w, height: h, depth: d }, scene); b.material = m; return place(b, x, y, z, p); };
  const cyl = (dia, h, x, y, z, m, p, tess = 28, diaTop) => { const c = B.MeshBuilder.CreateCylinder('c', { diameterBottom: dia, diameterTop: diaTop == null ? dia : diaTop, height: h, tessellation: tess }, scene); c.material = m; return place(c, x, y, z, p); };
  const sph = (dia, x, y, z, m, p, sy = 1) => { const s = B.MeshBuilder.CreateSphere('s', { diameter: dia, segments: 20 }, scene); s.scaling.y = sy; s.material = m; return place(s, x, y, z, p); };
  const tor = (dia, thick, x, y, z, m, p) => { const t = B.MeshBuilder.CreateTorus('t', { diameter: dia, thickness: thick, tessellation: 32 }, scene); t.material = m; return place(t, x, y, z, p); };
  return { mat, box, cyl, sph, tor, col, B };
}

const STEEL = '#B9C2CC', DARK = '#2B3340', WHITE = '#F4F7FA', RED = '#B8323C';

/* Cada modelo se arma centrado en (0,0,0), apoyado sobre y = 0, de ~2 unidades de alto como máximo. */
const MODELOS = {
  guantes(k, r) {
    const { mat, box, cyl, sph, B } = k, g = mat('#5CB6F0', { spec: '#9CF' }), piel = mat('#E0AE8A', { spec: '#554', pow: 20 });
    const sc = r.getScene();
    box(1.5, 0.9, 1.0, 0, 0.45, 0, mat('#EAF0F5'), r);                                   // caja dispensadora
    box(1.2, 0.05, 0.12, 0, 0.92, 0, mat('#222'), r);
    box(0.8, 0.22, 0.4, -0.1, 1.05, 0.1, g, r);
    [-0.32, -0.1, 0.12, 0.34].forEach((x, i) => cyl(0.16, 0.7 + (i % 2) * 0.12, x, 1.45, 0.1, g, r, 16));
    cyl(0.17, 0.5, 0.6, 1.25, 0.1, g, r, 16).rotation.z = -0.9;
    // manos: dos manos (piel) con su guante encima, que se colocan al ponerse los guantes
    const mano = (lado, material, esc) => {
      const n = new B.TransformNode('mano', sc); n.parent = r; n.scaling.setAll(esc);
      box(0.62, 0.16, 0.62, 0, 0, 0, material, n);                                           // palma
      [-0.22, -0.075, 0.075, 0.22].forEach((x, i) => { const f = new B.TransformNode('dedo', sc); f.parent = n; f.position.set(x, 0, 0.31); const seg = box(0.115, 0.13, 0.5 + (i === 1 || i === 2 ? 0.08 : 0), 0, 0, 0.25 + (i === 1 || i === 2 ? 0.04 : 0), material, f); n['f' + i] = f; });
      const pulgar = new B.TransformNode('pulgar', sc); pulgar.parent = n; pulgar.position.set(lado * 0.34, 0, 0.0); pulgar.rotation.y = lado * -0.7; box(0.12, 0.13, 0.4, 0, 0, 0.2, material, pulgar); n.pulgar = pulgar;
      box(0.5, 0.15, 0.4, 0, 0, -0.45, material, n);                                         // muñeca
      return n;
    };
    const manos = [-1, 1].map(l => ({ l, piel: mano(l, piel, 1.15), guante: mano(l, g, 1.3) }));
    manos.forEach(h => { h.piel.setEnabled(false); h.guante.setEnabled(false); });
    let t = -1;
    const base = h => ({ x: h.l * 0.8, y: 1.9, z: -0.2 });
    return {
      onPaso(d) { if (d.id === 'epp') { t = 0; manos.forEach(h => { h.piel.setEnabled(true); h.guante.setEnabled(true); h.guante.scaling.setAll(1.3); h.guante.position.y = 4; }); } },
      tick(dt, tt) {
        if (t < 0) return; t += dt;
        manos.forEach(h => {
          const b = base(h);
          // 0-0,9 s: las manos suben desde la caja y se abren, mostrando la palma
          const a = Math.min(1, t / 0.9), e = a * a * (3 - 2 * a);
          h.piel.position.set(h.l * (1.1 - 0.15 * e), 0.9 + (b.y - 0.9) * e, 0.0 - 1.6 * e);
          h.piel.rotation.set(-1.25 * e, 0, h.l * -0.15 * e);
          // 0,9-2,1 s: el guante baja y se ajusta sobre la mano
          const c = Math.max(0, Math.min(1, (t - 0.9) / 1.2)), ec = c * c * (3 - 2 * c);
          h.guante.position.set(h.piel.position.x, h.piel.position.y + 1.1 * (1 - ec), h.piel.position.z);
          h.guante.rotation.copyFrom(h.piel.rotation);
          h.guante.scaling.setAll(1.15 + 0.15 * (1 - ec));
          h.guante.setEnabled(t > 0.9);
          h.piel.setEnabled(t < 2.1 || true);
          // 2,1-3,3 s: abren y cierran los dedos para ajustar
          const w = t > 2.1 ? Math.sin((t - 2.1) * 9) * 0.55 * (1 - Math.max(0, (t - 3.0) / 0.3)) : 0;
          [0, 1, 2, 3].forEach(i => { h.guante['f' + i].rotation.x = w * (i % 2 ? 1 : 0.8); h.piel['f' + i].rotation.x = w * (i % 2 ? 1 : 0.8); });
          // 3,3-4,0 s: bajan y quedan listas sobre el mesón
          const dsc = Math.max(0, Math.min(1, (t - 3.3) / 0.7));
          if (dsc > 0) { const ee = dsc * dsc; h.piel.position.y = b.y + (0.5 - b.y) * ee; h.guante.position.y = h.piel.position.y; h.piel.position.z = -1.6 + ee * 1.0; h.guante.position.z = h.piel.position.z; h.piel.rotation.x = -1.25 * (1 - ee); h.guante.rotation.x = h.piel.rotation.x; }
        });
        if (t > 4.6) { t = -1; manos.forEach(h => { h.piel.setEnabled(false); h.guante.setEnabled(false); }); }
      },
    };
  },
  tubo(k, r) {
    const { mat, box, cyl, sph } = k;
    box(1.9, 0.25, 1.1, 0, 0.12, 0, mat('#8A97A6'), r);                                  // gradilla
    const tubos = new k.B.TransformNode('tubos', r.getScene()); tubos.parent = r;
    [-0.55, 0.55].forEach((x, i) => {
      const g = new k.B.TransformNode('t' + i, r.getScene()); g.parent = i ? r : tubos; g.position.set(x, 0, 0);
      cyl(0.5, 1.6, 0, 1.05, 0, mat('#DDF1FF', { alpha: 0.28, spec: '#fff' }), g);
      cyl(0.44, 0.95, 0, 0.72, 0, mat(i ? '#9E1B27' : '#B8323C'), g);
      sph(0.44, 0, 0.27, 0, mat(i ? '#9E1B27' : '#B8323C'), g, 0.5);
      cyl(0.56, 0.36, 0, 1.9, 0, mat('#7B4BC4'), g);
      if (!i) { g.metadata = { mover: true }; }
    });
    const g0 = r.getChildTransformNodes(false).find(n => n.name === 't0');
    let giro = 0;
    return {
      onPaso(d) { if (d.id === 'homog') giro = 1; },
      tick(dt) { if (giro > 0 && g0) { giro = Math.max(0, giro - dt / 2.2); const a = (1 - giro) * Math.PI * 8; g0.rotation.z = Math.sin(a / 2) * 0 + (Math.PI) * Math.abs(Math.sin(a / 4)); g0.position.y = 0.35 * Math.sin((1 - giro) * Math.PI); if (!giro) { g0.rotation.z = 0; g0.position.y = 0; } } },
    };
  },
  capilares(k, r) {
    const { mat, box, cyl } = k;
    box(1.8, 0.2, 1.3, 0, 0.1, 0, mat('#E8E0CF'), r);
    const sangre = [];
    [['#3B7BD8', -0.4], ['#E04B4B', 0.0], ['#3B7BD8', 0.4]].forEach(([c, z], i) => {
      const t = cyl(0.12, 1.6, 0, 0.32, z, mat('#EEF7FF', { alpha: 0.5, spec: '#fff' }), r, 12); t.rotation.z = Math.PI / 2;
      const f = cyl(0.09, 1.0, -0.3, 0.32, z, mat('#C41E2E'), r, 12); f.rotation.z = Math.PI / 2; f.scaling.y = 0.05; sangre.push(f);
      const band = cyl(0.13, 0.12, 0.72, 0.32, z, mat(c), r, 12); band.rotation.z = Math.PI / 2;
    });
    let lleno = 0, objetivo = 0;
    return {
      onPaso(d) { if (d.id === 'llenar') objetivo = 0.75; },
      tick(dt) { lleno += (objetivo - lleno) * Math.min(1, dt * 2.5); sangre.forEach(f => { f.scaling.y = Math.max(0.05, lleno); f.position.x = -0.8 + (1.0 * Math.max(0.05, lleno)) / 2; }); },
    };
  },
  papel(k, r) {
    const { mat, box, cyl } = k;
    box(1.5, 0.75, 1.1, 0, 0.375, 0, mat(WHITE, { spec: '#222' }), r);
    for (let i = 0; i < 6; i++) box(1.5, 0.012, 1.1, 0.0, 0.2 + i * 0.1, 0, mat('#D7DEE6'), r);
    box(0.4, 0.05, 0.9, 0.5, 0.78, 0, mat('#fff'), r).rotation.z = 0.2;
  },
  plastilina(k, r) {
    const { mat, box, cyl } = k;
    box(1.8, 0.14, 1.3, 0, 0.07, 0, mat('#CFD8E0'), r);
    box(1.0, 0.5, 0.7, -0.2, 0.39, 0, mat('#F08A3C', { spec: '#222', pow: 12 }), r);
    cyl(0.5, 0.35, 0.6, 0.31, 0.2, mat('#3FA36B', { spec: '#222', pow: 12 }), r, 16);
  },
  centrifuga(k, r) {
    const { mat, box, cyl, sph } = k, st = mat(STEEL, { spec: '#fff', pow: 80 });
    const TN = r.getScene();
    cyl(2.2, 1.0, 0, 0.5, 0, mat('#E3E8EE'), r, 40);
    cyl(2.3, 0.08, 0, 1.04, 0, mat('#C9D1DA'), r, 40);
    cyl(1.9, 0.04, 0, 1.1, 0, mat('#8D99A6'), r, 40);                                    // cuba
    const rotor = new k.B.TransformNode('rotor', TN); rotor.parent = r; rotor.position.y = 1.14;
    cyl(1.5, 0.06, 0, 0, 0, st, rotor, 40);
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; const s2 = box(0.07, 0.08, 0.34, Math.cos(a) * 0.55, 0.05, Math.sin(a) * 0.55, mat(DARK), rotor); s2.rotation.y = -a + Math.PI / 2; }
    const caps = [];
    [0, 6].forEach(i => { const a = i / 12 * Math.PI * 2; const c = cyl(0.07, 0.62, Math.cos(a) * 0.55, 0.11, Math.sin(a) * 0.55, mat('#F2F7FB', { alpha: 0.6, spec: '#fff' }), rotor, 10); c.rotation.z = Math.PI / 2; c.rotation.y = -a + Math.PI / 2 - Math.PI / 2; c.rotation.x = 0; c.setEnabled(false); const f = cyl(0.05, 0.45, Math.cos(a) * 0.55, 0.11, Math.sin(a) * 0.55, mat('#C41E2E'), rotor, 10); f.rotation.z = Math.PI / 2; f.rotation.y = c.rotation.y; f.setEnabled(false); caps.push(c, f); });
    const pivote = new k.B.TransformNode('tapa', TN); pivote.parent = r; pivote.position.set(0, 1.05, 1.05);
    const dome = sph(2.1, 0, 0, -1.05, mat('#BBD3E6', { alpha: 0.55, spec: '#fff' }), pivote, 0.45);
    box(0.3, 0.1, 0.1, 0, 0.18, -2.05, mat(DARK), pivote);
    box(0.9, 0.3, 0.05, 0, 0.55, -1.08, mat('#10202B'), r);
    const led = box(0.7, 0.18, 0.02, 0, 0.55, -1.11, mat('#1EE08A', { emi: '#0B6' }), r);
    [-0.8, 0.8].forEach(x => cyl(0.22, 0.12, x, 0.06, -0.6, mat(DARK), r));
    const E = { abierta: 0, giro: 0, vel: 0, objetivo: 0, tiempoGiro: 0, cargado: false };
    pivote.rotation.x = 0;
    return {
      onPaso(d) {
        if (d.id === 'cargar' && d.ok) { E.abierta = 1; setTimeout(() => { caps.forEach(c => c.setEnabled(true)); }, 450); setTimeout(() => { E.abierta = 0; }, 1500); }
        if (d.id === 'cargar' && !d.ok) { E.abierta = 1; setTimeout(() => { caps.forEach(c => c.setEnabled(true)); E.abierta = 0; }, 450); }
        if (d.id === 'centrifugar') { E.abierta = 0; E.tiempoGiro = 3.6; }
      },
      sobre(v) { if (!E.tiempoGiro && !E.cargado) E.abre = v; },
      tick(dt, t, hint) {
        const objAb = (E.abierta || (hint && !caps[0].isEnabled()) ? 1 : 0);
        pivote.rotation.x += ((-1.75 * objAb) - pivote.rotation.x) * Math.min(1, dt * 6);
        E.vel += ((E.tiempoGiro > 0 ? 14 : 0) - E.vel) * Math.min(1, dt * 2);
        if (E.tiempoGiro > 0) { E.tiempoGiro -= dt; r.rotation.z = Math.sin(t * 60) * 0.004; } else r.rotation.z = 0;
        rotor.rotation.y += E.vel * dt;
      },
    };
  },
  lector(k, r) {
    const { mat, box } = k;
    box(2.0, 0.12, 1.3, 0, 0.06, 0, mat('#EDE7D6'), r);
    box(1.7, 0.03, 0.18, 0, 0.14, -0.1, mat('#F5F5F5'), r);
    for (let i = 0; i <= 20; i++) box(0.012, i % 5 ? 0.025 : 0.045, 0.09, -0.85 + i * 0.085, 0.16, -0.1 + (i % 5 ? 0.02 : 0), mat('#222'), r);
    box(1.0, 0.05, 0.14, -0.3, 0.2, 0.28, mat('#B8323C'), r);
    box(0.06, 0.18, 0.5, 0.1, 0.2, 0.0, mat('#222'), r);
  },
  informe(k, r) {
    const { mat, box } = k;
    box(1.4, 0.07, 1.9, 0, 0.035, 0, mat('#8A5A33', { spec: '#222' }), r);
    box(1.2, 0.03, 1.7, 0, 0.095, 0.02, mat(WHITE), r);
    for (let i = 0; i < 7; i++) box(0.9, 0.012, 0.045, 0, 0.115, -0.55 + i * 0.2, mat('#9AA7B5'), r);
    box(0.5, 0.1, 0.12, 0, 0.12, -0.92, mat('#9AA7B5', { spec: '#fff' }), r);
  },
  desecho(k, r) {
    const { mat, box, cyl } = k;
    cyl(1.0, 1.1, 0, 0.55, 0, mat('#F5C518', { spec: '#333' }), r, 24, 1.1);
    cyl(1.05, 0.14, 0, 1.15, 0, mat('#D32F2F'), r, 24);
    box(0.4, 0.05, 0.05, 0, 1.2, -0.42, mat('#111'), r);
    box(0.2, 0.2, 0.04, 0, 0.6, -0.5, mat('#222'), r).rotation.z = Math.PI / 4;
  },
  medio(k, r) {
    const { mat, cyl } = k;
    cyl(1.9, 0.12, 0, 0.06, 0, mat('#DDF1FF', { alpha: 0.35, spec: '#fff' }), r, 40);
    cyl(1.75, 0.07, 0, 0.09, 0, mat('#E6CF8D', { spec: '#444', pow: 20 }), r, 40);
    cyl(1.95, 0.18, 0, 0.2, 0, mat('#DDF1FF', { alpha: 0.18, spec: '#fff' }), r, 40);
  },
  inoculo(k, r) {
    const { mat, box, cyl, sph } = k;
    box(1.9, 0.25, 0.9, 0, 0.12, 0, mat('#8A97A6'), r);
    [-0.5, 0.0, 0.5].forEach((x, i) => { cyl(0.42, 1.5, x, 1.0, 0, mat('#DDF1FF', { alpha: 0.28, spec: '#fff' }), r); cyl(0.36, 0.7, x, 0.6, 0, mat(['#F2EFD8', '#E8E1B8', '#DCD39A'][i], { alpha: 0.85 }), r); cyl(0.46, 0.2, x, 1.82, 0, mat('#2F6FBF'), r); });
  },
  discos(k, r) {
    const { mat, cyl, box } = k;
    cyl(0.9, 1.1, 0, 0.55, 0, mat('#4A5A6A', { spec: '#fff' }), r, 24);
    cyl(1.0, 0.18, 0, 1.2, 0, mat('#2F6FBF'), r, 24);
    for (let i = 0; i < 5; i++) cyl(0.3, 0.02, -0.85 + i * 0.4, 0.02, 0.9, mat('#FFFFFF'), r, 20);
  },
  incubadora(k, r) {
    const { mat, box } = k;
    box(2.3, 1.7, 1.5, 0, 0.85, 0, mat('#DDE3EA'), r);
    box(1.9, 1.3, 0.05, 0, 0.9, 0.77, mat('#9FD2F2', { alpha: 0.45, spec: '#fff' }), r);
    [0.45, 0.95, 1.4].forEach(y => box(1.8, 0.04, 1.2, 0, y, 0, mat('#8D99A6'), r));
    box(0.6, 0.18, 0.04, 0.7, 1.55, 0.77, mat('#10202B'), r); box(0.4, 0.1, 0.02, 0.7, 1.55, 0.8, mat('#FF7043', { emi: '#B33' }), r);
  },
  regla(k, r) {
    const { mat, box } = k;
    box(2.2, 0.06, 0.55, 0, 0.03, 0, mat('#E7F0F7', { alpha: 0.85, spec: '#fff' }), r);
    for (let i = 0; i <= 22; i++) box(0.012, 0.02, i % 5 ? 0.14 : 0.24, -1.05 + i * 0.1, 0.07, -0.12 + (i % 5 ? 0.05 : 0), mat('#222'), r);
  },
  tabla(k, r) {
    const { mat, box } = k;
    box(1.4, 0.07, 1.9, 0, 0.035, 0, mat('#33577A', { spec: '#222' }), r);
    box(1.2, 0.03, 1.7, 0, 0.095, 0.02, mat(WHITE), r);
    for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) box(0.3, 0.012, 0.2, -0.4 + j * 0.4, 0.115, -0.6 + i * 0.32, mat(['#BFE3C9', '#F6E3A1', '#F4B6B6'][(i + j) % 3]), r);
  },
  camara(k, r) {
    const { mat, box } = k;
    box(2.0, 0.16, 1.1, 0, 0.08, 0, mat('#D9EEF8', { alpha: 0.7, spec: '#fff' }), r);
    box(1.0, 0.03, 0.8, 0, 0.18, 0, mat('#F2FAFF', { alpha: 0.9, spec: '#fff' }), r);
    for (let i = 0; i <= 4; i++) { box(0.9, 0.012, 0.012, 0, 0.2, -0.3 + i * 0.15, mat('#222'), r); box(0.012, 0.012, 0.6, -0.4 + i * 0.2, 0.2, 0, mat('#222'), r); }
    box(1.15, 0.06, 0.32, 0, 0.23, 0.45, mat('#DDF1FF', { alpha: 0.5 }), r);
  },
  microscopio(k, r) {
    const { mat, box, cyl, sph } = k, b = mat('#2B3A4A', { spec: '#9AB' }), st = mat(STEEL, { spec: '#fff', pow: 80 });
    box(1.9, 0.22, 1.7, 0, 0.11, 0, b, r);
    box(0.4, 2.1, 0.4, 0, 1.25, 0.65, b, r);                                             // columna al fondo
    box(0.4, 0.4, 1.35, 0, 2.2, 0.15, b, r);                                             // brazo hacia el usuario
    box(0.62, 0.55, 0.62, 0, 2.15, -0.55, mat('#1D2733'), r);                            // cabezal
    const oc = cyl(0.3, 1.0, 0, 2.62, -0.78, st, r, 20); oc.rotation.x = -0.6;          // oculares inclinados hacia el usuario
    cyl(0.34, 0.12, 0, 2.2, -0.55, st, r, 24).position.y = 1.82;                         // revólver
    [-0.18, 0.18].forEach((x, i) => cyl(0.17, 0.5 + i * 0.1, x, 1.5, -0.55, st, r, 14));
    box(1.3, 0.08, 1.1, 0, 0.98, -0.45, st, r);                                          // platina
    box(0.55, 0.03, 0.2, 0, 1.03, -0.45, mat('#DDF1FF', { alpha: 0.7 }), r);
    cyl(0.5, 0.12, 0, 0.35, -0.45, mat('#F4E27A', { emi: '#A98' }), r, 20);
    [-1, 1].forEach(s => cyl(0.3, 0.22, s * 0.3, 0.95, 0.65, st, r, 20).rotation.z = Math.PI / 2);   // tornillos de enfoque
  },
  calculadora(k, r) {
    const { mat, box } = k;
    box(1.5, 0.35, 1.9, 0, 0.18, 0, mat('#E4E9F0'), r);
    box(1.2, 0.05, 0.6, 0, 0.38, -0.55, mat('#0F1A24', { spec: '#9CF' }), r);
    box(1.0, 0.03, 0.4, 0, 0.405, -0.55, mat('#1EE08A', { emi: '#0A7' }), r);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) box(0.32, 0.08, 0.28, -0.4 + j * 0.4, 0.39, 0.1 + i * 0.38, mat('#B8C3D0', { spec: '#fff' }), r);
  },
  gel(k, r) {
    const { mat, box } = k;
    box(2.2, 0.28, 1.6, 0, 0.14, 0, mat('#DDE3EA'), r);
    box(1.9, 0.12, 1.3, 0, 0.3, 0, mat('#8FD0F0', { alpha: 0.6, spec: '#fff' }), r);
    for (let i = 0; i < 6; i++) box(0.2, 0.13, 0.12, -0.7 + i * 0.28, 0.32, -0.45, mat('#23415A', { alpha: 0.8 }), r);
    box(0.28, 0.2, 0.2, -1.05, 0.38, -0.78, mat('#D33'), r); box(0.28, 0.2, 0.2, 1.05, 0.38, -0.78, mat('#222'), r);
  },
  transiluminador(k, r) {
    const { mat, box } = k;
    box(2.2, 0.7, 1.6, 0, 0.35, 0, mat('#2B3A4A'), r);
    box(1.8, 0.04, 1.2, 0, 0.72, 0, mat('#8A5BE0', { emi: '#6A3BC0' }), r);
    box(2.2, 0.9, 0.06, 0, 1.15, -0.78, mat('#FFD76A', { alpha: 0.35 }), r).rotation.x = -0.2;
  },
  portaobjetos(k, r) {
    const { mat, box } = k;
    box(2.0, 0.1, 1.2, 0, 0.05, 0, mat('#CFD8E0'), r);
    for (let i = 0; i < 4; i++) { box(1.6, 0.04, 0.55, 0, 0.14 + i * 0.05, -0.2 + i * 0.12, mat('#E6F2FA', { alpha: 0.75, spec: '#fff' }), r); }
    box(0.4, 0.045, 0.5, -0.6, 0.35, 0.1, mat('#fff'), r);
    box(0.7, 0.02, 0.3, 0.1, 0.375, 0.1, mat('#B8323C', { alpha: 0.85 }), r);
  },
  colorante(k, r) {
    const { mat, box, cyl } = k;
    [[-0.6, '#6C4BB5', 1.4], [0.0, '#C0392B', 1.2], [0.6, '#2F6FBF', 1.0]].forEach(([x, c, h]) => {
      cyl(0.5, h, x, h / 2, 0, mat(c, { alpha: 0.9, spec: '#fff' }), r, 24);
      cyl(0.26, 0.28, x, h + 0.14, 0, mat('#2B3A4A'), r, 16);
      box(0.4, 0.36, 0.02, x, h / 2, 0.26, mat('#fff'), r);
    });
  },
  aceite(k, r) {
    const { mat, cyl, sph } = k;
    cyl(0.9, 1.1, 0, 0.55, 0, mat('#E4B93F', { alpha: 0.85, spec: '#fff' }), r, 24);
    cyl(0.4, 0.35, 0, 1.28, 0, mat('#2B2B2B'), r, 16);
    cyl(0.12, 0.5, 0, 1.7, 0, mat('#2B2B2B'), r, 12, 0.04);
    cyl(0.9, 0.35, 0, 0.55, 0.01, mat('#fff'), r, 24).scaling.set(1.01, 0.5, 1.01);
  },
};

function modeloGenerico(k, r) { k.box(1.2, 1.2, 1.2, 0, 0.6, 0, k.mat('#8FA3B5'), r); }

/* ---------- escena ---------- */
export async function montar(root, practica) {
  const bench = root.querySelector('[data-bench]'), tog = root.querySelector('[data-3d]');
  if (!bench || !webglOk()) { if (tog) tog.hidden = true; return null; }
  let api = null, activo = false;
  const activar = async () => {
    if (activo) return; activo = true; bench.classList.add('cargando3d');
    try { api = await crearEscena(root, bench, practica); bench.classList.remove('cargando3d'); if (tog) { tog.textContent = '2D'; tog.setAttribute('aria-label', 'Cambiar a vista 2D'); } }
    catch (e) { console.warn('3D no disponible', e); activo = false; bench.classList.remove('cargando3d'); if (tog) tog.hidden = true; }
  };
  const desactivar = () => { if (api) api.dispose(); api = null; activo = false; bench.classList.remove('bench3d'); if (tog) { tog.textContent = '3D'; tog.setAttribute('aria-label', 'Cambiar a vista 3D'); } };
  if (tog) { tog.hidden = false; tog.onclick = () => { if (activo) { setPref(false); desactivar(); } else { setPref(true); activar(); } }; tog.textContent = prefer3D() ? '2D' : '3D'; }
  if (prefer3D()) activar();
  return { activar, desactivar };
}

async function crearEscena(root, bench, practica) {
  const B = await cargarBabylon();
  const host = document.createElement('div'); host.className = 's3-host';
  host.innerHTML = '<canvas class="s3-canvas" touch-action="none"></canvas><div class="s3-labels"></div><div class="s3-note">Arrastra para girar · toca un equipo para usarlo</div>';
  bench.classList.add('bench3d'); bench.prepend(host);
  const canvas = host.querySelector('canvas'), labelsEl = host.querySelector('.s3-labels');
  const lowEnd = (navigator.hardwareConcurrency || 4) <= 4 || (navigator.deviceMemory || 4) <= 2;
  const engine = new B.Engine(canvas, !lowEnd, { preserveDrawingBuffer: false, stencil: true, powerPreference: 'high-performance' }, true);
  engine.setHardwareScalingLevel(lowEnd ? 1.5 : Math.max(1, 1 / Math.min(window.devicePixelRatio || 1, 2)));
  const scene = new B.Scene(engine);
  scene.clearColor = new B.Color4(0.86, 0.92, 0.95, 1);
  scene.fogMode = B.Scene.FOGMODE_LINEAR; scene.fogColor = new B.Color3(0.86, 0.92, 0.95); scene.fogStart = 30; scene.fogEnd = 70;
  const k = crearKit(B, scene);

  // luces y sombras
  const hemi = new B.HemisphericLight('h', new B.Vector3(0, 1, 0.2), scene); hemi.intensity = 0.82; hemi.groundColor = new B.Color3(0.55, 0.6, 0.65);
  const sun = new B.DirectionalLight('d', new B.Vector3(-0.5, -1.2, 0.6), scene); sun.position = new B.Vector3(8, 14, -8); sun.intensity = 0.7;
  let sombra = null;
  if (!lowEnd) { sombra = new B.ShadowGenerator(1024, sun); sombra.usePercentageCloserFiltering = true; sombra.filteringQuality = B.ShadowGenerator.QUALITY_MEDIUM; sombra.darkness = 0.62; }

  // mesón (mesada con veta) y pared
  const veta = new B.DynamicTexture('veta', { width: 512, height: 512 }, scene);
  const vc = veta.getContext(); vc.fillStyle = '#C9D3DB'; vc.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 120; i++) { vc.fillStyle = `rgba(${150 + (i % 5) * 8},${165 + (i % 4) * 7},${175 + (i % 3) * 6},.10)`; vc.fillRect(0, (i * 53) % 512, 512, 2 + (i % 4)); }
  veta.update();
  const topMat = new B.StandardMaterial('top', scene); topMat.diffuseTexture = veta; topMat.specularColor = new B.Color3(0.35, 0.38, 0.42); topMat.specularPower = 64;
  topMat.diffuseTexture.uScale = 2; topMat.diffuseTexture.vScale = 2;
  const mesa = B.MeshBuilder.CreateBox('mesa', { width: 40, height: 0.4, depth: 22 }, scene); mesa.position.set(0, -0.2, 0); mesa.material = topMat; mesa.receiveShadows = true;
  const pared = B.MeshBuilder.CreateBox('pared', { width: 60, height: 20, depth: 0.4 }, scene); pared.position.set(0, 9.8, 11.2);
  const pm = new B.StandardMaterial('pm', scene); pm.diffuseColor = B.Color3.FromHexString('#EAF2F6'); pm.specularColor = B.Color3.Black(); pared.material = pm;
  const azul = B.MeshBuilder.CreateBox('franja', { width: 60, height: 1.2, depth: 0.45 }, scene); azul.position.set(0, 3.2, 11.0);
  const am = new B.StandardMaterial('am', scene); am.diffuseColor = B.Color3.FromHexString(practica.color || '#12A594'); am.specularColor = B.Color3.Black(); azul.material = am;

  // distribución de objetos
  const objs = practica.objetos, n = objs.length;
  const nodos = {}, labels = {};
  let cols = 3, camera;
  const hl = new B.HighlightLayer('hl', scene, { blurHorizontalSize: 0.7, blurVerticalSize: 0.7 });
  const dorado = B.Color3.FromHexString('#FFC61A');
  objs.forEach(o => {
    const r = new B.TransformNode('o_' + o.id, scene); r.metadata = { id: o.id };
    const an = (MODELOS[o.art] || modeloGenerico)(k, r);
    const malla = r.getChildMeshes();
    malla.forEach(m => { m.metadata = { id: o.id }; if (sombra) { sombra.addShadowCaster(m); } m.receiveShadows = true; });
    const aro = B.MeshBuilder.CreateTorus('aro', { diameter: 3.0, thickness: 0.07, tessellation: 48 }, scene); aro.parent = r; aro.position.y = 0.02; aro.isPickable = false;
    const am2 = new B.StandardMaterial('aro', scene); am2.emissiveColor = B.Color3.FromHexString('#12A56B'); am2.disableLighting = true; aro.material = am2; aro.setEnabled(false);
    nodos[o.id] = { root: r, malla, aro, base: 0, hover: 1, hint: false, done: false, an: an && typeof an === 'object' ? an : null };
    const lb = document.createElement('button'); lb.type = 'button'; lb.className = 's3-lbl'; lb.innerHTML = `<span>${o.label}</span><i>✓</i>`; lb.tabIndex = -1;
    lb.onclick = () => root.querySelector(`.obj[data-obj="${o.id}"]`)?.click();
    labelsEl.appendChild(lb); labels[o.id] = lb;
  });
  function acomodar() {
    const asp = canvas.clientWidth / Math.max(1, canvas.clientHeight);
    cols = asp < 0.8 ? 2 : (n > 9 ? 4 : 3); if (n <= 3) cols = n;
    const filas = Math.ceil(n / cols), sx = 3.5, sz = 3.5;
    objs.forEach((o, i) => { const c = i % cols, f = Math.floor(i / cols), enFila = f === filas - 1 ? n - f * cols : cols;
      const x = (c - (enFila - 1) / 2) * sx, z = ((filas - 1) / 2 - f) * sz; nodos[o.id].root.position.set(x, 0, z); nodos[o.id].aro.position.set(0, 0.02, 0); });
    const W = (cols - 1) * sx + 2.6, D = (filas - 1) * sz + 2.6;
    const fov = camera.fov, halfH = Math.tan(fov / 2);
    const rW = (W / 2) / (halfH * asp), rD = (D / 2 + 1.2) / halfH;
    const rad = Math.max(rW * 1.0, rD * 0.72) + 0.8;
    camera.radius = rad; camera.lowerRadiusLimit = rad * 0.55; camera.upperRadiusLimit = rad * 1.25;
  }
  camera = new B.ArcRotateCamera('cam', -Math.PI / 2, 0.92, 16, new B.Vector3(0, 0.3, 0.2), scene);
  camera.fov = 0.78; camera.lowerBetaLimit = 0.45; camera.upperBetaLimit = 1.3; camera.lowerAlphaLimit = -Math.PI / 2 - 0.7; camera.upperAlphaLimit = -Math.PI / 2 + 0.7;
  camera.panningSensibility = 0; camera.wheelDeltaPercentage = 0.01; camera.inertia = 0.85; camera.minZ = 0.3; camera.maxZ = 80;
  camera.attachControl(canvas, true);
  acomodar();

  // estado (pista / hecho) leído de los botones 2D: así el motor no cambia
  function leerEstado() {
    objs.forEach(o => { const b = root.querySelector(`.obj[data-obj="${o.id}"]`); const nd = nodos[o.id];
      nd.hint = !!b && b.classList.contains('hint'); nd.done = !!b && b.classList.contains('done');
      nd.aro.setEnabled(nd.done); labels[o.id].classList.toggle('hint', nd.hint); labels[o.id].classList.toggle('done', nd.done);
      nd.malla.forEach(m => { if (nd.hint) { try { hl.addMesh(m, dorado); } catch { /* ya agregado */ } } else { try { hl.removeMesh(m); } catch { /* no estaba */ } } }); });
  }
  const obs = new MutationObserver(leerEstado);
  root.querySelectorAll('.obj').forEach(b => obs.observe(b, { attributes: true, attributeFilter: ['class'] }));
  leerEstado();

  const onPaso = e => objs.forEach(o => { const nd = nodos[o.id]; if (nd.an && nd.an.onPaso) nd.an.onPaso(e.detail); });
  root.addEventListener('lab:paso', onPaso);

  // toques y cursor
  let hoverId = null;
  const idDe = pick => (pick && pick.hit && pick.pickedMesh && pick.pickedMesh.metadata) ? pick.pickedMesh.metadata.id : null;
  scene.onPointerObservable.add(pi => {
    if (pi.type === B.PointerEventTypes.POINTERTAP) { const id = idDe(pi.pickInfo); if (id) root.querySelector(`.obj[data-obj="${id}"]`)?.click(); }
    if (pi.type === B.PointerEventTypes.POINTERMOVE && pi.event.pointerType !== 'touch') { hoverId = idDe(scene.pick(scene.pointerX, scene.pointerY)); canvas.style.cursor = hoverId ? 'pointer' : 'grab'; }
  });

  // animación por cuadro
  let t = 0, vivo = true;
  scene.onBeforeRenderObservable.add(() => {
    t += engine.getDeltaTime() / 1000;
    objs.forEach(o => { const nd = nodos[o.id]; const obj = hoverId === o.id ? 1.07 : 1;
      nd.hover += (obj - nd.hover || 0) * 0.2; nd.root.scaling.setAll(nd.hover || 1);
      if (nd.an && nd.an.tick) nd.an.tick(engine.getDeltaTime() / 1000, t, nd.hint);
      nd.root.position.y = nd.hint ? 0.12 + Math.sin(t * 3) * 0.1 : 0; if (nd.hint) hl.blurHorizontalSize = 0.7 + Math.sin(t * 3) * 0.2; });
    const w = canvas.clientWidth, h = canvas.clientHeight, rw = engine.getRenderWidth(), rh = engine.getRenderHeight();
    const tm = scene.getTransformMatrix(), vp = camera.viewport.toGlobal(rw, rh);
    objs.forEach(o => { const nd = nodos[o.id]; const p = B.Vector3.Project(new B.Vector3(nd.root.position.x, 0.1, nd.root.position.z - 1.5), B.Matrix.IdentityReadOnly, tm, vp);
      const L = labels[o.id]; L.style.transform = `translate(${(p.x * w / rw).toFixed(1)}px,${(p.y * h / rh).toFixed(1)}px) translate(-50%,-50%)`; L.style.visibility = p.z < 1 ? 'visible' : 'hidden'; });
  });
  engine.runRenderLoop(() => { if (vivo && !host.isConnected) { liberar(); return; } if (vivo && !document.hidden) scene.render(); });
  const ro = new ResizeObserver(() => { engine.resize(); acomodar(); }); ro.observe(canvas);
  function liberar() { if (!vivo) return; vivo = false; try { root.removeEventListener('lab:paso', onPaso); obs.disconnect(); ro.disconnect(); engine.stopRenderLoop(); } catch { /* ya liberado */ } setTimeout(() => { try { scene.dispose(); engine.dispose(); } catch { /* ya liberado */ } }, 0); }
  engine.resize(); acomodar();
  return { dispose() { liberar(); host.remove(); } };
}
