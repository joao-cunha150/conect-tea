// ============================================================
// Ícones SVG simples (estilo outline), sem dependências externas
// ============================================================
function svgIcon(paths, size = 18) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;
}

const ICONS = {
  home: svgIcon('<path d="m3 11 9-8 9 8"/><path d="M5 10v10h14V10"/><path d="M9 20v-6h6v6"/>'),
  settings: svgIcon('<path d="M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-1.7 1.7-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.6v.1h-2.4v-.1a1.7 1.7 0 0 0-1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1L8 17l.1-.1A1.7 1.7 0 0 0 8.4 15a1.7 1.7 0 0 0-1.6-1H6.7v-2.4h.1a1.7 1.7 0 0 0 1.6-1 1.7 1.7 0 0 0-.3-1.9L8 8.6l1.7-1.7.1.1a1.7 1.7 0 0 0 1.9.3 1.7 1.7 0 0 0 1-1.6v-.1h2.4v.1a1.7 1.7 0 0 0 1 1.6 1.7 1.7 0 0 0 1.9-.3l.1-.1 1.7 1.7-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.6 1h.1V14h-.1a1.7 1.7 0 0 0-1.6 1Z"/>'),
  heart: svgIcon('<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8Z"/>'),
  heartFilled: svgIcon('<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8Z" fill="currentColor"/>'),
  history: svgIcon('<path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/><path d="M12 7v5l3 3"/>'),
  sun: svgIcon('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'),
  moon: svgIcon('<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/>'),
  chevronDown: svgIcon('<path d="m6 9 6 6 6-6"/>', 14),
  user: svgIcon('<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>'),
  logout: svgIcon('<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>'),
  shield: svgIcon('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/>'),
  lifebuoy: svgIcon('<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="4"/><path d="m4.9 4.9 4.2 4.2M14.9 14.9l4.2 4.2M19.1 4.9l-4.2 4.2M9.1 14.9l-4.2 4.2"/>'),
  search: svgIcon('<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>'),
  compass: svgIcon('<circle cx="12" cy="12" r="9"/><path d="m15 9-2 4-4 2 2-4 4-2Z"/>'),
  target: svgIcon('<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2"/>'),
  clock: svgIcon('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/>'),
  externalLink: svgIcon('<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>'),
  trash: svgIcon('<path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>'),
  plus: svgIcon('<path d="M12 5v14M5 12h14"/>'),
  play: svgIcon('<path d="m6 4 15 8-15 8V4Z" fill="currentColor"/>'),
  pause: svgIcon('<rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/>'),
  rotate: svgIcon('<path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/>'),
  send: svgIcon('<path d="m22 2-7 20-4-9-9-4 20-7Z"/>'),
  arrowLeft: svgIcon('<path d="M19 12H5"/><path d="m12 19-7-7 7-7"/>'),
  mail: svgIcon('<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m2 7 10 6 10-6"/>'),
  lock: svgIcon('<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>'),
  eye: svgIcon('<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>'),
  eyeOff: svgIcon('<path d="M10.6 10.6a2 2 0 0 0 2.8 2.8"/><path d="M9.9 4.2A9.6 9.6 0 0 1 12 4c6 0 10 7 10 7a13.2 13.2 0 0 1-2.7 3.6M6.6 6.6C4 8.3 2 11 2 11s4 7 10 7a9.6 9.6 0 0 0 4.2-.9"/><path d="M2 2l20 20"/>'),
  alertCircle: svgIcon('<circle cx="12" cy="12" r="9"/><path d="M12 8v5"/><path d="M12 16h.01"/>'),
  checkCircle: svgIcon('<circle cx="12" cy="12" r="9"/><path d="m8.5 12 2.5 2.5 5-5"/>'),
  bell: svgIcon('<path d="M6 9a6 6 0 0 1 12 0c0 5 2 6 2 6H4s2-1 2-6"/><path d="M10 21h4"/>'),
  volume: svgIcon('<path d="M4 9v6h4l5 4V5L8 9H4Z"/><path d="M17 8a5 5 0 0 1 0 8"/>'),
  smartphone: svgIcon('<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M11 18h2"/>'),
  globe: svgIcon('<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a14 14 0 0 1 0 18a14 14 0 0 1 0-18Z"/>'),
  puzzlePiece: svgIcon('<path d="M10 3h4v2.2a1.8 1.8 0 1 0 3.6 0V3H21v7h-2.2a1.8 1.8 0 1 0 0 3.6H21V21h-7v-2.2a1.8 1.8 0 1 0-3.6 0V21H3v-7h2.2a1.8 1.8 0 1 0 0-3.6H3V3h7Z"/>'),
  star: svgIcon('<path d="m12 2 3.1 6.6 7.1.9-5.3 4.9 1.5 7-6.4-3.6L5.6 21.4l1.5-7-5.3-4.9 7.1-.9L12 2Z"/>'),
  starFilled: svgIcon('<path d="m12 2 3.1 6.6 7.1.9-5.3 4.9 1.5 7-6.4-3.6L5.6 21.4l1.5-7-5.3-4.9 7.1-.9L12 2Z" fill="currentColor"/>'),
  lightbulb: svgIcon('<path d="M9 18h6"/><path d="M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.3 1 2.3h6c0-1 .4-1.8 1-2.3A7 7 0 0 0 12 2Z"/>'),
  users: svgIcon('<circle cx="9" cy="8" r="3"/><path d="M2 21c0-3.9 3-6 7-6s7 2.1 7 6"/><circle cx="18" cy="9" r="2.5"/><path d="M22 21c0-2.8-1.7-4.5-4-5.2"/>'),
  share: svgIcon('<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 10.6 6.8-3.8M8.6 13.4l6.8 3.8"/>'),
  pencil: svgIcon('<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5Z"/>'),
  phone: svgIcon('<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L8 10a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.7 2Z"/>'),
  calendar: svgIcon('<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>'),
  messageSquare: svgIcon('<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2Z"/>'),
  messageCircle: svgIcon('<path d="M21 11.5a8.5 8.5 0 0 1-12.4 7.6L3 21l1.9-5.6A8.5 8.5 0 1 1 21 11.5Z"/>'),
  bookOpen: svgIcon('<path d="M12 7C10 5 6.5 4 3 4v13c3.5 0 7 1 9 3 2-2 5.5-3 9-3V4c-3.5 0-7 1-9 3Z"/>'),
  bookX: svgIcon('<path d="M4 19.5V4.6A2.6 2.6 0 0 1 6.6 2H20v18"/><path d="M6.5 22A2.5 2.5 0 0 1 4 19.5V19a2 2 0 0 1 2-2h14v3a2 2 0 0 1-2 2H6.5Z"/><path d="m9.5 8 4 4m0-4-4 4"/>'),
  timer: svgIcon('<path d="M10 2h4"/><path d="M12 14 15 11"/><circle cx="12" cy="14" r="8"/>'),
  watch: svgIcon('<circle cx="12" cy="12" r="7"/><path d="M12 9v3l2 2"/><path d="M16.5 4.5 15 6M7.5 4.5 9 6"/>'),
  listChecks: svgIcon('<path d="m3 6 2 2 4-4"/><path d="m3 14 2 2 4-4"/><path d="M11 6h10M11 14h10M11 20h10"/>'),
  calendarClock: svgIcon('<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/><circle cx="16" cy="16" r="3.2"/><path d="M16 14.7V16l1 1"/>'),
  music: svgIcon('<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>'),
  wind: svgIcon('<path d="M3 8h11a3 3 0 1 0-3-3"/><path d="M3 16h15a3 3 0 1 1-3 3"/>'),
  facebook: svgIcon('<path d="M14 9h3V6h-3a3 3 0 0 0-3 3v2H8v3h3v7h3v-7h3l1-3h-4v-2a1 1 0 0 1 1-1Z"/>', 15),
  instagram: svgIcon('<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1"/>', 15),
  youtube: svgIcon('<rect x="2" y="5" width="20" height="14" rx="4"/><path d="m10 9 5 3-5 3V9Z" fill="currentColor"/>', 15),
  puzzle: '<svg width="30" height="30" viewBox="0 0 40 40"><rect x="3" y="3" width="16" height="16" rx="5" fill="var(--pillar-blue)"/><rect x="21" y="3" width="16" height="16" rx="5" fill="var(--pillar-amber)"/><rect x="3" y="21" width="16" height="16" rx="5" fill="var(--pillar-green)"/><rect x="21" y="21" width="16" height="16" rx="5" fill="var(--pillar-coral)"/><circle cx="20" cy="20" r="5.5" fill="var(--bg)"/></svg>',
  logoPuzzle: '<svg class="conect-logo-puzzle" width="34" height="34" viewBox="0 0 40 40" aria-hidden="true"><path d="M3 4.5A1.5 1.5 0 0 1 4.5 3H14c1.7 0 2.9 1.6 2.4 3.2-.2.6-.4 1.2-.4 1.8 0 2.1 1.8 3.8 4 3.8V20H11.5c0-2.2-1.7-4-3.8-4-.7 0-1.3.2-1.9.4C4.2 17 3 15.8 3 14V4.5Z" fill="var(--pillar-blue)"/><path d="M20 3h10c1.8 0 3 1.7 2.4 3.4-.2.5-.4 1.1-.4 1.6 0 2.2 1.8 4 4 4 .6 0 1.2-.2 1.7-.4.9-.4 1.9.3 1.9 1.3v7.6h-7.5c0-2.2-1.7-4-3.8-4-2.2 0-4 1.8-4 4H20v-8c2.2 0 4-1.7 4-3.8 0-.7-.2-1.3-.5-1.9C22.9 5.1 21.6 4 20 4V3Z" fill="var(--pillar-amber)"/><path d="M3 20h8c0 2.2 1.8 4 4 4 .7 0 1.3-.2 1.9-.5 1.6-.7 3.1.5 3.1 2.2V37h-9.5A1.5 1.5 0 0 1 9 35.5v-1.8c0-2-1.7-3.7-3.7-3.7-.6 0-1.2.2-1.7.4-.3.1-.6.2-.9.2H3V20Z" fill="var(--pillar-green)"/><path d="M20 20h8c0 2.2 1.8 4 4 4 .6 0 1.2-.2 1.7-.4 1.7-.7 3.3.6 3.3 2.4v9.1a1.5 1.5 0 0 1-1.5 1.5H20v-8c-2.2 0-4-1.8-4-4 0-.7.2-1.3.5-1.9.7-1.6-.5-3.1-2.2-3.1H20V20Z" fill="var(--pillar-coral)"/><path d="M19.8 11.8V20h8.1c0-2.2 1.8-4 4-4s4 1.8 4 4H20v8.1c-2.2 0-4-1.8-4-4s1.8-4 4-4h-8.1c0-2.2 1.8-4 4-4s4 1.8 4 4V11.8Z" fill="var(--surface)" opacity=".92"/></svg>',
  fileText: svgIcon('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6"/><path d="M9 13h6M9 17h6M9 9h1"/>'),
  mic: svgIcon('<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0"/><path d="M12 19v3M9 22h6"/>'),
  link2: svgIcon('<path d="M9 17H7a5 5 0 0 1 0-10h2"/><path d="M15 7h2a5 5 0 0 1 0 10h-2"/><path d="M8 12h8"/>'),
  bookMarked: svgIcon('<path d="M4 19.5V4.5A2.5 2.5 0 0 1 6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5Z"/><path d="M9 2v9l2.5-2 2.5 2V2"/>'),
  camera: svgIcon('<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h3l2-3h8l2 3h3a2 2 0 0 1 2 2Z"/><circle cx="12" cy="13" r="4"/>'),
  filmVideo: svgIcon('<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M2 8h4M2 16h4M18 8h4M18 16h4M10 4v16M14 4v16"/>'),
  volumeUp: svgIcon('<path d="M4 9v6h4l5 4V5L8 9H4Z"/><path d="M17 8a5 5 0 0 1 0 8M20 5a9 9 0 0 1 0 14"/>'),
};

// ============================================================
// Quebra-cabeça da marca ("Encaixe") — peças planas encaixadas com folga.
// Cada peça = quadrado arredondado + "pinos" (círculos) − "encaixes" (círculos recortados por máscara).
//
// Cada desenho gerado leva seus PRÓPRIOS identificadores (máscara e gradiente): um SVG nunca depende das
// definições de outro. (Se dependesse e o primeiro estivesse oculto com display:none, o logotipo sumiria
// dos demais.) Por isso ICONS.logoPuzzle é um "getter": cada leitura gera um desenho novo.
//
// ConectPieces.piece() também é usado por js/art.js (ilustrações).
// ============================================================
(function () {
  let uid = 0;
  const PAD = 120;

  // p: { x, y, s, rx, fill: [cor1, cor2] | fillRaw, knobs: [[cx, cy, r]], notches: [[cx, cy, r]], gloss, rot, opacity }
  function piece(p) {
    const id = 'cp' + (++uid), s = p.s, rx = p.rx == null ? s * 0.13 : p.rx;
    const knobs = (p.knobs || []).map(([cx, cy, r]) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#fff"/>`).join('');
    const notches = (p.notches || []).map(([cx, cy, r]) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#000"/>`).join('');
    const paint = p.fillRaw ? `fill="${p.fillRaw}"` : `fill="url(#${id}g)"`;
    const grad = p.fillRaw ? '' : `<linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${p.fill[0]}"/><stop offset="1" stop-color="${p.fill[1]}"/></linearGradient>`;
    const glossDef = p.gloss ? `<linearGradient id="${id}s" x1="0" y1="0" x2="0.9" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="${p.gloss}"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/></linearGradient>` : '';
    const box = `x="${p.x - PAD}" y="${p.y - PAD}" width="${s + PAD * 2}" height="${s + PAD * 2}"`;
    const tr = p.rot ? ` transform="rotate(${p.rot} ${p.x + s / 2} ${p.y + s / 2})"` : '';
    const op = p.opacity ? ` opacity="${p.opacity}"` : '';
    return `<defs>${grad}${glossDef}<mask id="${id}" maskUnits="userSpaceOnUse" ${box}><rect x="${p.x}" y="${p.y}" width="${s}" height="${s}" rx="${rx}" fill="#fff"/>${knobs}${notches}</mask></defs>` +
      `<g${tr}${op}><rect ${box} ${paint} mask="url(#${id})"/>${p.gloss ? `<rect ${box} fill="url(#${id}s)" mask="url(#${id})"/>` : ''}</g>`;
  }

  // Logotipo: as 4 cores da marca (azul, âmbar, verde e coral), em peças planas encaixadas com folga.
  function logoSvg(size, cls) {
    const S = 100, G = 8, O = 10, K = 16, N = 19, RX = 18;
    const A = { x: 0, y: 0, s: S, rx: RX, fill: ['#3D7BFF', '#1F5FE0'], knobs: [[S + O, S / 2, K], [S / 2, S + O, K]] };
    const B = { x: S + G, y: 0, s: S, rx: RX, fill: ['#FFD27A', '#F2B84B'], notches: [[S + O, S / 2, N]], knobs: [[S + G + S / 2, S + O, K]] };
    const C = { x: 0, y: S + G, s: S, rx: RX, fill: ['#6AD3A0', '#3FAE7B'], notches: [[S / 2, S + O, N]], knobs: [[S + O, S + G + S / 2, K]] };
    const D = { x: S + G, y: S + G, s: S, rx: RX, fill: ['#FF9A86', '#EE6F5A'], notches: [[S + O, S + G + S / 2, N], [S + G + S / 2, S + O, N]] };
    return `<svg class="${cls}" viewBox="-4 -4 216 216" width="${size}" height="${size}" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">${[A, B, C, D].map(piece).join('')}</svg>`;
  }

  window.ConectPieces = { piece };
  window.conectPuzzleSvg = function (cls = 'conect-logo-puzzle') { return logoSvg(40, cls); };
  Object.defineProperty(ICONS, 'logoPuzzle', { enumerable: true, configurable: true, get() { return logoSvg(34, 'conect-logo-puzzle'); } });

  // Ícones novos (mesmo estilo de traço dos demais)
  Object.assign(ICONS, {
    x: svgIcon('<path d="M18 6 6 18M6 6l12 12"/>'),
    check: svgIcon('<path d="m5 12.5 4.5 4.5L19 7"/>'),
    sparkles: svgIcon('<path d="m12 3 1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 3v4M17 5h4"/>'),
    helpCircle: svgIcon('<circle cx="12" cy="12" r="9.5"/><path d="M9.4 9.2a2.7 2.7 0 0 1 5.2 1c0 1.8-2.6 2.2-2.6 3.8"/><path d="M12 17.6h.01"/>'),
    trendingUp: svgIcon('<path d="m3 17 6-6 4 4 8-8"/><path d="M15 7h6v6"/>'),
    menu: svgIcon('<path d="M4 7h16M4 12h16M4 17h16"/>'),
    more: svgIcon('<circle cx="5" cy="12" r="1.7" fill="currentColor"/><circle cx="12" cy="12" r="1.7" fill="currentColor"/><circle cx="19" cy="12" r="1.7" fill="currentColor"/>'),
    chevronRight: svgIcon('<path d="m9 6 6 6-6 6"/>'),
    chevronLeft: svgIcon('<path d="m15 6-6 6 6 6"/>'),
    arrowRight: svgIcon('<path d="M5 12h14M13 6l6 6-6 6"/>'),
    filter: svgIcon('<path d="M4 5h16l-6.2 7.4V19l-3.6 1.8v-8.4z"/>'),
    thumbsUp: svgIcon('<path d="M7 10v11"/><path d="M15 5.9 14 10h5.8a2 2 0 0 1 1.9 2.6l-2.3 7A2 2 0 0 1 17.5 21H4a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1h2.8a2 2 0 0 0 1.8-1.1L12 2a3.1 3.1 0 0 1 3 3.9z"/>'),
    thumbsDown: svgIcon('<path d="M17 14V3"/><path d="M9 18.1 10 14H4.2a2 2 0 0 1-1.9-2.6l2.3-7A2 2 0 0 1 6.5 3H20a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1h-2.8a2 2 0 0 0-1.8 1.1L12 22a3.1 3.1 0 0 1-3-3.9z"/>'),
  });
})();
