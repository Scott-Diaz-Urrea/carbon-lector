// Íconos de línea propios (24×24, trazo redondeado). Toman el color del texto (currentColor).
const P = {
  camion: '<path d="M2 6h11v10H2zM13 9h4.5l3.5 3.6V16h-8z"/><circle cx="6" cy="17.5" r="1.9"/><circle cx="17" cy="17.5" r="1.9"/>',
  chat: '<path d="M20 11.5a8 8 0 0 1-11.6 7.1L4 20l1.4-4.2A8 8 0 1 1 20 11.5z"/><path d="M8.5 11.5h.01M12 11.5h.01M15.5 11.5h.01"/>',
  bolsa: '<path d="M5 8h14l-1.2 12H6.2z"/><path d="M9 10V7a3 3 0 0 1 6 0v3"/>',
  etiqueta: '<path d="M3 12.6V4h8.6L21 13.4 13.4 21z"/><circle cx="7.5" cy="8.5" r="1.4"/>',
  llama: '<path d="M12 21c-3.9 0-6.5-2.6-6.5-6.2 0-3.6 3-5.6 3.5-9.3 2.4 1.4 3.6 3.7 3.4 6.2 1-.6 1.7-1.7 1.9-3 2 1.6 2.7 3.8 2.7 6.1 0 3.6-2.6 6.2-5 6.2z"/>',
  brillos: '<path d="M10 3l1.8 5.2L17 10l-5.2 1.8L10 17l-1.8-5.2L3 10l5.2-1.8z"/><path d="M18 14l.9 2.1L21 17l-2.1.9L18 20l-.9-2.1L15 17l2.1-.9z"/>',
  regalo: '<path d="M3 8h18v4H3zM5 12v9h14v-9M12 8v13"/><path d="M12 8C10 4 6.5 4.5 7 6.5S12 8 12 8zM12 8c2-4 5.5-3.5 5-1.5S12 8 12 8z"/>',
  estrella: '<path d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8 6.6 19.7l1.1-6.1L3.2 9.4l6.1-.8z"/>',
  compartir: '<circle cx="18" cy="5.5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="18.5" r="2.5"/><path d="M8.2 10.8l7.6-4.1M8.2 13.2l7.6 4.1"/>',
  alerta: '<path d="M12 3.5L22 20H2z"/><path d="M12 10v4.5M12 17.2h.01"/>',
  basura: '<path d="M4 7h16M9 7V4.5h6V7M6 7l1 13h10l1-13M10 11v6M14 11v6"/>',
  pin: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.6"/>',
  repetir: '<path d="M20 11a8 8 0 1 0-2.4 5.7"/><path d="M20 4v7h-7"/>',
  check: '<path d="M4.5 12.5l5 5L20 7"/>',
  cerrar: '<path d="M6 6l12 12M18 6L6 18"/>',
  carro: '<path d="M3 4h2l2.4 11h10.2L20 7H6.2"/><circle cx="9" cy="19.5" r="1.4"/><circle cx="17" cy="19.5" r="1.4"/>',
  flecha: '<path d="M6 9l6 6 6-6"/>',
};
export function ic(nombre, size = 20, cls = '') {
  return `<svg class="ic${cls ? ' ' + cls : ''}" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[nombre]}</svg>`;
}
