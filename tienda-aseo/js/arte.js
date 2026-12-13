// Dibujos de envases en SVG, hechos en código: sirven mientras no haya
// fotos reales de los productos. El color es el del líquido.

function oscurecer(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(v => Math.round(v * (1 - f)));
  return '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');
}

const ETIQUETA = (x, y, w, h, borde) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="#fff" fill-opacity=".92" stroke="${borde}" stroke-width="1.5"/>` +
  `<path d="M${x + w / 2} ${y + 7} q-7 9 -7 14 a7 7 0 0 0 14 0 q0 -5 -7 -14z" fill="${borde}" fill-opacity=".85"/>` +
  `<rect x="${x + 6}" y="${y + h - 9}" width="${w - 12}" height="3" rx="1.5" fill="${borde}" fill-opacity=".35"/>`;

const BRILLO = (x, y, h) =>
  `<rect x="${x}" y="${y}" width="5" height="${h}" rx="2.5" fill="#fff" fill-opacity=".45"/>`;

const FORMAS = {
  botella(c, b) {
    return `<rect x="37" y="7" width="26" height="15" rx="3" fill="${b}"/>` +
      `<path d="M31 112 Q25 112 25 105 L25 52 Q25 39 40 33 L40 22 L60 22 L60 33 Q75 39 75 52 L75 105 Q75 112 69 112 Z" fill="${c}" stroke="${b}" stroke-width="2.5"/>` +
      BRILLO(30, 52, 44) + ETIQUETA(32, 60, 36, 36, b);
  },
  gatillo(c, b) {
    return `<path d="M36 22 L66 22 Q70 22 70 26 L70 34 L54 34 L54 40 L46 40 L46 34 L36 34 Z" fill="${b}"/>` +
      `<rect x="20" y="24" width="18" height="7" rx="2" fill="${b}"/>` +
      `<path d="M44 34 L38 52 Q37 55 40 55 L44 55" fill="none" stroke="${b}" stroke-width="4" stroke-linecap="round"/>` +
      `<path d="M36 112 Q30 112 30 106 L30 58 Q30 46 44 42 L56 42 Q70 46 70 58 L70 106 Q70 112 64 112 Z" fill="${c}" stroke="${b}" stroke-width="2.5"/>` +
      BRILLO(35, 58, 40) + ETIQUETA(37, 64, 26, 34, b);
  },
  dosificador(c, b) {
    return `<rect x="47" y="16" width="6" height="18" fill="${b}"/>` +
      `<path d="M38 12 L66 12 Q71 12 71 15 L71 18 L38 18 Q36 18 36 15 Q36 12 38 12Z" fill="${b}"/>` +
      `<rect x="40" y="31" width="20" height="10" rx="2" fill="${b}"/>` +
      `<rect x="27" y="40" width="46" height="72" rx="12" fill="${c}" stroke="${b}" stroke-width="2.5"/>` +
      BRILLO(32, 50, 50) + ETIQUETA(34, 56, 32, 38, b);
  },
  bidon(c, b) {
    return `<rect x="22" y="12" width="18" height="14" rx="3" fill="${b}"/>` +
      `<path d="M52 30 L52 14 Q52 8 58 8 L76 8 Q82 8 82 14 L82 34" fill="none" stroke="${b}" stroke-width="6" stroke-linejoin="round"/>` +
      `<path d="M20 112 Q12 112 12 104 L12 38 Q12 26 24 26 L76 26 Q88 26 88 38 L88 104 Q88 112 80 112 Z" fill="${c}" stroke="${b}" stroke-width="2.5"/>` +
      BRILLO(18, 40, 56) + ETIQUETA(30, 50, 40, 44, b) +
      `<text x="50" y="106" text-anchor="middle" font-size="10" font-weight="800" fill="${b}" font-family="system-ui,sans-serif">5 L</text>`;
  },
  rollo(c, b) {
    const rol = (x, y) => `<circle cx="${x}" cy="${y}" r="15" fill="#fff" stroke="${b}" stroke-width="2"/>` +
      `<circle cx="${x}" cy="${y}" r="5" fill="#E7EDF3" stroke="${b}" stroke-width="1.5"/>`;
    return `<rect x="12" y="26" width="76" height="88" rx="12" fill="#EAF2FF" stroke="${b}" stroke-width="2.5"/>` +
      rol(33, 50) + rol(67, 50) + rol(33, 88) + rol(67, 88) +
      `<rect x="12" y="64" width="76" height="10" fill="#2E6BD8" fill-opacity=".85"/>`;
  },
  navaja(c, b) {
    return `<path d="M50 112 C46 92 48 70 56 48" fill="none" stroke="${c}" stroke-width="11" stroke-linecap="round"/>` +
      `<path d="M50 112 C46 92 48 70 56 48" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="3" stroke-linecap="round"/>` +
      `<rect x="30" y="24" width="52" height="20" rx="7" fill="${b}" transform="rotate(-8 56 34)"/>` +
      `<line x1="36" y1="34" x2="76" y2="28" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>`;
  },
};

// tipo: botella | gatillo | dosificador | bidon
export function envaseSVG(tipo, color, size = 80) {
  const borde = oscurecer(color, color.toLowerCase() > '#d0' ? 0.55 : 0.4);
  const forma = FORMAS[tipo] || FORMAS.botella;
  return `<svg viewBox="0 0 100 120" width="${size}" height="${size * 1.2}" aria-hidden="true">${forma(color, borde)}</svg>`;
}

// Dibujo de un pack: tres envases superpuestos.
export function packSVG(envases, size = 120) {
  const pos = [[0, 14, .78], [34, 0, .9], [70, 16, .74]];
  const partes = envases.slice(0, 3).map(([tipo, color], i) => {
    const [x, y, s] = pos[i];
    const borde = oscurecer(color, color.toLowerCase() > '#d0' ? 0.55 : 0.4);
    return `<g transform="translate(${x} ${y}) scale(${s})">${(FORMAS[tipo] || FORMAS.botella)(color, borde)}</g>`;
  }).join('');
  return `<svg viewBox="0 0 150 120" width="${size}" height="${size * 0.8}" aria-hidden="true">${partes}</svg>`;
}
