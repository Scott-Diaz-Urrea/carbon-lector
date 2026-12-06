/* Dibujos planos de los equipos del mesón (viewBox 0 0 100 100). */

const S = (body) => `<svg viewBox="0 0 100 100" aria-hidden="true">${body}</svg>`;

export const ART = {
  guantes: () => S(`
    <path d="M30 88 L30 52 Q30 46 34 46 L34 22 Q34 17 38 17 Q42 17 42 22 L42 40 L42 16 Q42 11 46 11 Q50 11 50 16 L50 40 L50 18 Q50 13 54 13 Q58 13 58 18 L58 42 L58 26 Q58 21 62 21 Q66 21 66 26 L66 60 Q66 76 58 82 L58 88 Z" fill="#7FC8F8" stroke="#2B6CB0" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M30 52 Q24 46 20 50 Q17 54 22 60 L30 70" fill="#7FC8F8" stroke="#2B6CB0" stroke-width="2.5" stroke-linejoin="round"/>
    <rect x="28" y="84" width="32" height="8" rx="2" fill="#5AA9E6" stroke="#2B6CB0" stroke-width="2.5"/>`),

  tubo: () => S(`
    <rect x="40" y="10" width="20" height="14" rx="3" fill="#8E5CC9" stroke="#4B2C7A" stroke-width="2.5"/>
    <path d="M42 24 L42 82 Q42 90 50 90 Q58 90 58 82 L58 24 Z" fill="#fff" stroke="#556" stroke-width="2.5"/>
    <path d="M43.5 40 L43.5 82 Q43.5 88.5 50 88.5 Q56.5 88.5 56.5 82 L56.5 40 Z" fill="#B3202F"/>
    <rect x="41" y="46" width="18" height="22" fill="#fff" stroke="#999" stroke-width="1"/>
    <line x1="44" y1="52" x2="56" y2="52" stroke="#555" stroke-width="1.5"/><line x1="44" y1="57" x2="54" y2="57" stroke="#555" stroke-width="1.5"/>
    <line x1="44" y1="62" x2="52" y2="62" stroke="#555" stroke-width="1.5"/>`),

  capilares: () => S(`
    <rect x="18" y="62" width="64" height="24" rx="4" fill="#E9EEF5" stroke="#556" stroke-width="2.5"/>
    ${[26, 34, 42].map(x => `<rect x="${x}" y="14" width="4" height="56" rx="1.5" fill="#EAF6FF" stroke="#2F6FD1" stroke-width="2"/><rect x="${x}" y="14" width="4" height="6" fill="#2F6FD1"/>`).join('')}
    ${[56, 64, 72].map(x => `<rect x="${x}" y="14" width="4" height="56" rx="1.5" fill="#FFF0F0" stroke="#D12F2F" stroke-width="2"/><rect x="${x}" y="14" width="4" height="6" fill="#D12F2F"/>`).join('')}`),

  papel: () => S(`
    <path d="M20 30 L70 22 L82 70 L32 78 Z" fill="#fff" stroke="#8899AA" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M24 36 L72 28 M27 48 L75 40 M30 60 L78 52" stroke="#DDE5EE" stroke-width="2"/>`),

  plastilina: () => S(`
    <rect x="14" y="56" width="72" height="26" rx="6" fill="#DADFE6" stroke="#556" stroke-width="2.5"/>
    <path d="M22 60 L78 60 L78 74 Q78 78 74 78 L26 78 Q22 78 22 74 Z" fill="#E8833A" stroke="#A4521A" stroke-width="2"/>
    ${[32, 44, 56, 68].map(x => `<circle cx="${x}" cy="68" r="2.3" fill="#A4521A"/>`).join('')}
    <rect x="47" y="18" width="5" height="40" rx="2" fill="#EAF6FF" stroke="#2F6FD1" stroke-width="2" transform="rotate(12 50 40)"/>`),

  centrifuga: () => S(`
    <rect x="12" y="34" width="76" height="52" rx="8" fill="#E9EEF5" stroke="#556" stroke-width="2.5"/>
    <ellipse cx="50" cy="38" rx="34" ry="12" fill="#C9D3DF" stroke="#556" stroke-width="2.5"/>
    <ellipse cx="50" cy="38" rx="24" ry="8" fill="#9AA8B8" stroke="#556" stroke-width="2"/>
    <circle cx="50" cy="38" r="3" fill="#556"/>
    <rect x="22" y="58" width="34" height="14" rx="3" fill="#1D2633"/>
    <text x="39" y="68.5" font-size="8" font-family="monospace" fill="#5BE37D" text-anchor="middle">11500</text>
    <circle cx="68" cy="65" r="6" fill="#3AAE5C" stroke="#226B38" stroke-width="2"/>`),

  lector: () => S(`
    <rect x="10" y="22" width="80" height="56" rx="8" fill="#F4F6F9" stroke="#556" stroke-width="2.5"/>
    ${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(i => `<line x1="${18 + i * 6.4}" y1="30" x2="${18 + i * 6.4}" y2="${i % 5 === 0 ? 40 : 36}" stroke="#556" stroke-width="1.5"/>`).join('')}
    <rect x="18" y="50" width="64" height="7" rx="3" fill="#EAF6FF" stroke="#2F6FD1" stroke-width="1.8"/>
    <rect x="19" y="51" width="28" height="5" fill="#B3202F"/><rect x="47" y="51" width="2" height="5" fill="#F5F0E6"/><rect x="49" y="51" width="24" height="5" fill="#F7D57A"/>
    <line x1="48" y1="44" x2="48" y2="66" stroke="#2F6FD1" stroke-width="2"/>`),

  informe: () => S(`
    <rect x="22" y="14" width="56" height="74" rx="6" fill="#fff" stroke="#556" stroke-width="2.5"/>
    <rect x="38" y="9" width="24" height="10" rx="3" fill="#9AA8B8" stroke="#556" stroke-width="2"/>
    <path d="M30 32 H70 M30 42 H66 M30 52 H70 M30 62 H58" stroke="#B8C3D0" stroke-width="3" stroke-linecap="round"/>
    <path d="M30 74 L36 80 L48 68" fill="none" stroke="#3AAE5C" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`),

  medio: () => S(`
    <circle cx="50" cy="52" r="38" fill="#EEF3F6" stroke="#8899AA" stroke-width="2.5"/>
    <circle cx="50" cy="52" r="32" fill="#E0C68C" stroke="#B59A5C" stroke-width="2"/>
    <circle cx="40" cy="42" r="9" fill="#EBD6A5" opacity=".7"/>
    <text x="50" y="94" font-size="9" font-weight="800" text-anchor="middle" fill="#334">150 mm</text>`),

  inoculo: () => S(`
    ${[[22, '#FFFDF2'], [50, '#F1E3B4'], [78, '#CBB27A']].map(([x, c]) => `<rect x="${x - 9}" y="16" width="18" height="12" rx="3" fill="#8E5CC9" stroke="#4B2C7A" stroke-width="2"/>
    <path d="M${x - 8} 28 V74 Q${x - 8} 84 ${x} 84 Q${x + 8} 84 ${x + 8} 74 V28 Z" fill="${c}" stroke="#556" stroke-width="2.2"/>`).join('')}
    <path d="M18 88 H82" stroke="#7D8A99" stroke-width="3"/>`),

  discos: () => S(`
    <rect x="14" y="40" width="72" height="34" rx="6" fill="#E9EEF5" stroke="#556" stroke-width="2.5"/>
    <rect x="22" y="22" width="56" height="22" rx="4" fill="#D5DEE8" stroke="#556" stroke-width="2.5"/>
    ${[30, 42, 54, 66].map(x => `<circle cx="${x}" cy="57" r="5" fill="#fff" stroke="#8899AA" stroke-width="1.8"/>`).join('')}
    <rect x="40" y="76" width="20" height="10" rx="3" fill="#B8C3D0" stroke="#556" stroke-width="2"/>`),

  incubadora: () => S(`
    <rect x="12" y="20" width="76" height="64" rx="8" fill="#E9EEF5" stroke="#556" stroke-width="2.5"/>
    <rect x="20" y="28" width="46" height="48" rx="4" fill="#CFE0EA" stroke="#556" stroke-width="2"/>
    <rect x="72" y="30" width="12" height="16" rx="2" fill="#1D2633"/><text x="78" y="41" font-size="6" font-family="monospace" fill="#5BE37D" text-anchor="middle">35.0</text>
    <circle cx="78" cy="62" r="5" fill="#3AAE5C" stroke="#226B38" stroke-width="2"/>`),

  regla: () => S(`
    <rect x="10" y="38" width="80" height="24" rx="4" fill="#F4E27A" stroke="#8A7A1C" stroke-width="2.5"/>
    ${Array.from({ length: 17 }, (_, i) => `<line x1="${16 + i * 4.4}" y1="38" x2="${16 + i * 4.4}" y2="${i % 5 === 0 ? 54 : 47}" stroke="#6B5E10" stroke-width="1.6"/>`).join('')}
    <circle cx="50" cy="82" r="10" fill="#222" stroke="#556" stroke-width="2"/><circle cx="50" cy="82" r="5" fill="#E0C68C"/>`),

  tabla: () => S(`
    <rect x="20" y="12" width="60" height="78" rx="6" fill="#fff" stroke="#556" stroke-width="2.5"/>
    ${[26, 38, 50, 62, 74].map((y, i) => `<line x1="28" y1="${y}" x2="72" y2="${y}" stroke="#B8C3D0" stroke-width="2"/><rect x="${58 + (i % 3) * 5}" y="${y - 8}" width="7" height="7" rx="1.5" fill="${['#3AAE5C', '#E0B400', '#D3343B'][i % 3]}"/>`).join('')}`),

  camara: () => S(`
    <rect x="8" y="30" width="84" height="44" rx="5" fill="#E9EEF5" stroke="#556" stroke-width="2.5"/>
    <rect x="20" y="40" width="60" height="24" rx="2" fill="#F8FBFD" stroke="#8899AA" stroke-width="2"/>
    ${[0, 1, 2, 3, 4, 5].map(i => `<line x1="${30 + i * 8}" y1="40" x2="${30 + i * 8}" y2="64" stroke="#7A8FA3" stroke-width="1"/>`).join('')}
    ${[0, 1, 2].map(i => `<line x1="20" y1="${48 + i * 8}" x2="80" y2="${48 + i * 8}" stroke="#7A8FA3" stroke-width="1"/>`).join('')}
    <rect x="14" y="26" width="72" height="8" rx="2" fill="#CFE3F0" opacity=".8" stroke="#7FA6C0" stroke-width="1.5"/>`),

  microscopio: () => S(`
    <rect x="26" y="84" width="48" height="8" rx="3" fill="#556" />
    <path d="M62 84 V44 Q62 20 44 18" fill="none" stroke="#7D8A99" stroke-width="8" stroke-linecap="round"/>
    <rect x="36" y="12" width="14" height="30" rx="3" fill="#2B3A4A" transform="rotate(-20 43 27)"/>
    <rect x="30" y="58" width="30" height="5" rx="2" fill="#B8C3D0" stroke="#556" stroke-width="2"/>
    <circle cx="45" cy="76" r="5" fill="#F4E27A" stroke="#8A7A1C" stroke-width="2"/>`),

  calculadora: () => S(`
    <rect x="24" y="12" width="52" height="76" rx="8" fill="#E9EEF5" stroke="#556" stroke-width="2.5"/>
    <rect x="31" y="20" width="38" height="14" rx="3" fill="#1D2633"/>
    ${[0, 1, 2].flatMap(r => [0, 1, 2].map(c => `<rect x="${31 + c * 13}" y="${42 + r * 13}" width="10" height="9" rx="2" fill="#B8C3D0" stroke="#556" stroke-width="1.2"/>`)).join('')}`),

  gel: () => S(`
    <rect x="10" y="30" width="80" height="48" rx="6" fill="#E9EEF5" stroke="#556" stroke-width="2.5"/>
    <rect x="18" y="38" width="64" height="32" rx="3" fill="#B8D8E8" stroke="#6AA" stroke-width="1.5"/>
    ${[0, 1, 2, 3, 4].map(i => `<rect x="${24 + i * 11}" y="40" width="7" height="4" fill="#335"/>`).join('')}
    <rect x="12" y="22" width="10" height="8" fill="#D33"/><rect x="78" y="22" width="10" height="8" fill="#222"/>`),

  transiluminador: () => S(`
    <rect x="12" y="52" width="76" height="34" rx="6" fill="#2B3A4A" stroke="#556" stroke-width="2.5"/>
    <rect x="22" y="58" width="56" height="22" rx="3" fill="#6C4BB5" opacity=".85"/>
    <path d="M18 52 L30 16 H70 L82 52 Z" fill="#FFD76A" opacity=".35" stroke="#B8962A" stroke-width="2"/>`),

  portaobjetos: () => S(`
    <rect x="12" y="34" width="76" height="30" rx="3" fill="#E6F2FA" stroke="#6A8CA6" stroke-width="2.5"/>
    <rect x="14" y="36" width="16" height="26" fill="#fff" stroke="#9BB" stroke-width="1"/>
    <path d="M34 50 Q52 44 70 50 Q52 56 34 50 Z" fill="#B8323C" opacity=".8"/>`),

  colorante: () => S(`
    <rect x="30" y="34" width="40" height="52" rx="6" fill="#6C4BB5" stroke="#3B2A78" stroke-width="2.5"/>
    <rect x="40" y="22" width="20" height="14" rx="3" fill="#2B3A4A" stroke="#556" stroke-width="2"/>
    <rect x="36" y="48" width="28" height="20" rx="3" fill="#fff" opacity=".85"/>
    <text x="50" y="62" font-size="10" font-weight="800" text-anchor="middle" fill="#3B2A78">MGG</text>`),

  aceite: () => S(`
    <rect x="34" y="36" width="32" height="50" rx="7" fill="#F2D88B" stroke="#8A6D1C" stroke-width="2.5"/>
    <rect x="42" y="20" width="16" height="18" rx="3" fill="#4B4B4B" stroke="#222" stroke-width="2"/>
    <path d="M50 8 V20" stroke="#4B4B4B" stroke-width="4" stroke-linecap="round"/>
    <rect x="38" y="52" width="24" height="16" rx="3" fill="#fff" opacity=".85"/>
    <text x="50" y="63" font-size="8" font-weight="800" text-anchor="middle" fill="#6a4a00">ACEITE</text>`),

  desecho: () => S(`
    <path d="M24 30 L76 30 L70 88 L30 88 Z" fill="#FFD43B" stroke="#8A6D00" stroke-width="2.5" stroke-linejoin="round"/>
    <rect x="20" y="22" width="60" height="10" rx="3" fill="#E03131" stroke="#8A1C1C" stroke-width="2.5"/>
    <path d="M50 46 L60 64 L40 64 Z" fill="none" stroke="#8A6D00" stroke-width="3" stroke-linejoin="round"/>
    <circle cx="50" cy="58" r="2" fill="#8A6D00"/>`),
};

export const LOGO = `<svg viewBox="0 0 100 100" aria-hidden="true">
  <circle cx="50" cy="50" r="48" fill="#0E7C86"/>
  <path d="M40 18 H60 M44 18 V44 L26 76 Q22 84 31 84 H69 Q78 84 74 76 L56 44 V18" fill="#fff" stroke="#fff" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>
  <path d="M33 66 H67 L73 77 Q75 81 69 81 H31 Q25 81 27 77 Z" fill="#E5484D"/>
  <circle cx="45" cy="58" r="3" fill="#7FD3DA"/><circle cx="55" cy="52" r="2" fill="#7FD3DA"/>
</svg>`;
