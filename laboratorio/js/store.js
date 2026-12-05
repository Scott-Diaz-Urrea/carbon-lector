/* Historial de intentos en localStorage (sin cuentas ni servidor). */
const KEY = 'labvirtual_v1';

function load() {
  try { const d = JSON.parse(localStorage.getItem(KEY)); return d && Array.isArray(d.intentos) ? d : { intentos: [] }; }
  catch (e) { return { intentos: [] }; }
}

export function saveAttempt(a) {
  const d = load();
  d.intentos.unshift(a);
  d.intentos = d.intentos.slice(0, 60);
  try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { /* sin espacio: se ignora */ }
}

export function attempts(practicaId) { return load().intentos.filter(a => a.practica === practicaId); }

export function best(practicaId) {
  const l = attempts(practicaId).filter(a => a.modo === 'evaluacion');
  return l.length ? Math.max(...l.map(a => a.nota)) : null;
}
