/* LabVirtual TM: laboratorio interactivo para estudiantes de Tecnología Médica.
   Navegación por #hash (el Atrás del celular funciona solo):
   #/                 inicio
   #/p/<id>           práctica: fundamentos + elegir modo
   #/p/<id>/<modo>    mesón de trabajo */

import { LOGO } from './art.js';
import { runPractice, MODOS } from './engine.js';
import { attempts, best } from './store.js';
import { IMAGENES } from './imagenes.js';
import hematocrito from './practicas/hematocrito.js';
import antibiograma from './practicas/antibiograma.js';
import neubauer from './practicas/neubauer.js';
import pp3 from './practicas/pp3.js';
import diferencial from './practicas/diferencial.js';
import gel from './practicas/gel.js';
import calculadoras from './practicas/calculadoras.js';
import hemoglobina from './practicas/hemoglobina.js';
import frotis from './practicas/frotis.js';
import reticulocitos from './practicas/reticulocitos.js';
import microscopio from './practicas/microscopio.js';
import glucosa from './practicas/glucosa.js';
import westgard from './practicas/westgard.js';
import pp2 from './practicas/pp2.js';
import proteinas from './practicas/proteinas.js';
import creatinina from './practicas/creatinina.js';
import lipidos from './practicas/lipidos.js';
import orina from './practicas/orina.js';
import gases from './practicas/gases.js';
import transaminasas from './practicas/transaminasas.js';

const PRACTICAS = [pp3, antibiograma, hematocrito, neubauer, diferencial, gel, calculadoras, hemoglobina, frotis, reticulocitos, microscopio, glucosa, westgard, pp2, proteinas, creatinina, lipidos, transaminasas, orina, gases];
// Próximas prácticas, todas con guía real del curso de Hematología ya disponible.
const PROXIMAS = [];

const app = document.getElementById('app');
const fmtNota = n => n.toFixed(1).replace('.', ',');

function home() {
  app.innerHTML = `
    <a class="back-repaso" href="https://claude.ai/artifact/1Zknjri5RM2oubcsy5BwhX" target="_blank" rel="noopener noreferrer">← Volver a Repaso TM</a>
    <header class="hero"><div class="hero-logo">${LOGO}</div>
      <div><h1>LabVirtual TM</h1><p>Practica las técnicas del laboratorio clínico cuando quieras, desde el celular o el computador.</p></div></header>
    <section class="cards">
      ${PRACTICAS.map(p => {
        const b = best(p.id);
        return `<a class="card" href="#/p/${p.id}" style="--c:${p.color}">
          <span class="tag">${p.area}</span><h2>${p.titulo}</h2><p>${p.resumen}</p>
          <div class="card-foot"><span>⏱ ${p.minutos}</span>${b != null ? `<span class="best">Mejor nota: ${fmtNota(b)}</span>` : '<span>Nueva</span>'}</div></a>`;
      }).join('')}
      ${PROXIMAS.map(([t, d]) => `<div class="card soon"><span class="tag">Próximamente</span><h2>${t}</h2><p>${d}</p></div>`).join('')}
    </section>
    <section class="how">
      <h3>Cómo funciona</h3>
      <p>Cada práctica es un mesón con los equipos y materiales reales de la técnica. Toca un objeto para usarlo. Hay tres modos: <b>Guiado</b> (paso a paso), <b>Práctica</b> (te equivocas y aprendes por qué) y <b>Evaluación</b> (nota de 1,0 a 7,0 con pauta de corrección). Cada intento trae un paciente distinto.</p>
      <p class="small">Contenido basado en las guías del curso. Entrena el procedimiento, las decisiones y la interpretación; la destreza manual se sigue aprendiendo en el laboratorio real.</p>
    </section>`;
}

function intro(p) {
  const hist = attempts(p.id).slice(0, 5);
  app.innerHTML = `
    <header class="topbar"><a class="icon-btn" href="#/" aria-label="Inicio">←</a><div class="tb-title"><b>${p.titulo}</b><small>${p.area}</small></div></header>
    <section class="pad">
      <h3>Elige un modo</h3>
      <div class="modes">${Object.entries(MODOS).map(([k, m]) => `<a class="mode" href="#/p/${p.id}/${k}"><b>${m.label}</b><span>${m.desc}</span></a>`).join('')}</div>
      <h3>Fundamentos</h3>
      ${p.teoria.map(([t, d], i) => `<details class="teo"${i === 0 ? ' open' : ''}><summary>${t}</summary><p>${d}</p></details>`).join('')}
      <p class="small">${p.fuente}</p>
      ${IMAGENES[p.id] ? `<h3>Imágenes de la clase</h3><p class="small">Láminas de las clases del curso, reproducidas como apoyo de estudio.</p><div class="gal">${IMAGENES[p.id].map(g => `<figure><a href="${g.src}" target="_blank" rel="noopener"><img src="${g.src}" alt="${g.titulo}" loading="lazy"></a><figcaption><b>${g.titulo}</b><br><small>${g.fuente}</small></figcaption></figure>`).join('')}</div>` : ''}
      ${hist.length ? `<h3>Tus últimos intentos</h3><ul class="hist">${hist.map(a => `<li><span>${MODOS[a.modo].label}</span><span>${new Date(a.fecha).toLocaleDateString('es-CL')}</span><b class="${a.aprobado ? 'ok' : 'bad'}">${fmtNota(a.nota)}</b></li>`).join('')}</ul>` : ''}
    </section>`;
}

function route() {
  const parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  const p = parts[0] === 'p' && PRACTICAS.find(x => x.id === parts[1]);
  if (!p) return home();
  if (parts[2] && MODOS[parts[2]]) return runPractice(p, parts[2], app, () => { location.hash = '#/p/' + p.id; });
  intro(p);
}
window.addEventListener('hashchange', () => { route(); window.scrollTo(0, 0); });
route();

if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
