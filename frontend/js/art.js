// ============================================================
// Arte vetorial própria do Conect TEA ("Encaixe")
// ------------------------------------------------------------
// Tudo nasce da mesma peça de quebra-cabeça (js/icons.js → ConectPieces.piece): quadrado arredondado com
// pino e encaixe, sempre com folga visível. Daqui saem o hero, os emblemas dos temas e as ilustrações
// de estado vazio. As funções devolvem texto SVG (aria-hidden: é arte decorativa).
//
// Uso:  el.innerHTML = ConectArt.hero();   ConectArt.emblem('sensorial', 120);   ConectArt.empty('favoritos');
// Requer js/icons.js carregado antes. Não faz chamadas de rede e não anima nada.
// ============================================================
window.ConectArt = (function () {
  const P = (p) => window.ConectPieces.piece(p);
  const NS = 'xmlns="http://www.w3.org/2000/svg"';
  const INK = '#0F1E36';

  // Paleta das peças (claro → escuro do gradiente)
  const C = {
    blue: ['#3D7BFF', '#1F5FE0'], deep: ['#2F6BC4', '#16407A'], sky: ['#8BE0F5', '#4FC3E6'], amber: ['#FFD27A', '#F2B84B'],
    green: ['#6AD3A0', '#3FAE7B'], coral: ['#FF9A86', '#EE6F5A'], violet: ['#A794EC', '#7658D0'], paper: ['#FFFFFF', '#E9E4D8'],
  };
  const rect = (x, y, w, h, r, fill, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${extra}/>`;
  const circ = (cx, cy, r, fill, extra = '') => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" ${extra}/>`;
  const slab = (x, y, s, o = 12, rx) => P({ x: x + o, y: y + o * 1.5, s, rx, fillRaw: 'rgba(15,30,54,.16)' }); // sombra de placa (plana, sem blur)
  // Retângulo com degradê e identificador ÚNICO (nunca reaproveita definições de outro desenho)
  let gid = 0;
  const gr = (x, y, w, h, r, c, extra = '') => {
    const id = 'ag' + (++gid);
    return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c[0]}"/><stop offset="1" stop-color="${c[1]}"/></linearGradient></defs><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="url(#${id})" ${extra}/>`;
  };

  // ---------- HERO: rede de peças sobre fundo escuro ----------
  function hero(opts = {}) {
    const S = 280, G = 16, K = 45, N = 52, O = 28, X = 150, Y = 120;
    const A = { x: X, y: Y, s: S, fill: C.blue, gloss: .26, knobs: [[X + S + O, Y + S / 2, K], [X + S / 2, Y + S + O, K]] };
    const B = { x: X + S + G, y: Y, s: S, fill: C.sky, gloss: .30, notches: [[X + S + O, Y + S / 2, N]], knobs: [[X + S + G + S / 2, Y + S + O, K]] };
    const Cc = { x: X, y: Y + S + G, s: S, fill: C.deep, gloss: .20, notches: [[X + S / 2, Y + S + O, N]], knobs: [[X + S + O, Y + S + G + S / 2, K]] };
    const D = { x: X + S + G, y: Y + S + G, s: S, fillRaw: `rgba(255,255,255,${opts.ghost ?? .10})`, notches: [[X + S + O, Y + S + G + S / 2, N], [X + S + G + S / 2, Y + S + O, N]] };
    const E = { x: 770, y: 70, s: 100, fill: C.amber, gloss: .3, knobs: [[770 - 12, 120, 20]], rot: 12 };
    const line = 'fill="none" stroke="#62D2F0" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" stroke-opacity=".55"';
    const nodes = [[860, 160], [850, 650], [26, 610], [430, 24], [60, 130], [800, 440]];
    return `<svg viewBox="0 0 900 760" ${NS} aria-hidden="true">
      <g fill="none" stroke="#fff" stroke-opacity=".07" stroke-width="1.5"><circle cx="440" cy="410" r="310"/><circle cx="440" cy="410" r="390"/><circle cx="440" cy="410" r="470"/></g>
      <g ${line}><path d="M726 250H800V160H860"/><path d="M726 580H800V650H850"/><path d="M150 520H80V610H26"/><path d="M300 120V60H430V24"/><path d="M150 210H96V130H60"/><path d="M726 420H800V440"/></g>
      <g fill="#62D2F0">${nodes.map(([x, y]) => circ(x, y, 4.5)).join('')}</g>
      <g fill="none" stroke="#62D2F0" stroke-opacity=".5" stroke-width="1.4">${nodes.slice(0, 3).map(([x, y]) => circ(x, y, 11, 'none')).join('')}</g>
      ${[A, B, Cc].map(p => slab(p.x, p.y, p.s, 14, S * .13)).join('')}
      ${P(Cc)}${P(A)}${P(B)}${P(D)}
      <path d="M770 156C770 176 760 190 742 198" fill="none" stroke="#F2B84B" stroke-opacity=".6" stroke-width="1.6" stroke-dasharray="3 6" stroke-linecap="round"/>
      ${P(E)}
      ${P({ x: 74, y: 56, s: 34, fill: C.coral, rot: -14, rx: 9 })}${P({ x: 790, y: 560, s: 40, fill: C.green, rot: 10, rx: 10 })}
      ${circ(120, 700, 5, '#fff', 'fill-opacity=".5"')}${circ(150, 716, 3, '#fff', 'fill-opacity=".35"')}${circ(860, 330, 4, '#fff', 'fill-opacity=".4"')}
    </svg>`;
  }

  // ---------- EMBLEMAS DOS 9 TEMAS ----------
  const THEMES = [
    ['entendendo', 'Entendendo o TEA', '#5A93E0'], ['comunicacao', 'Comunicação', '#3BB3C4'], ['sensorial', 'Sensorial', '#F2B84B'],
    ['rotina', 'Rotina', '#54B27A'], ['direitos', 'Direitos', '#8B6FD6'], ['educacao', 'Educação', '#F0806B'],
    ['vida-adulta', 'Vida adulta', '#4C8DF0'], ['saude', 'Saúde e bem-estar', '#E26D9B'], ['familia', 'Família', '#E0A24A'],
  ];
  const LIGHT = ['#F2B84B', '#E0A24A', '#3BB3C4', '#54B27A'];   // cores claras: símbolo escuro
  const GLYPH = [
    `<circle cx="100" cy="102" r="34" fill="none" stroke="K" stroke-width="6"/><circle cx="100" cy="102" r="19" fill="none" stroke="K" stroke-width="6"/><circle cx="100" cy="102" r="6" fill="K"/>`,
    `<rect x="64" y="72" width="62" height="40" rx="14" fill="none" stroke="K" stroke-width="6"/><rect x="82" y="94" width="62" height="40" rx="14" fill="K"/>`,
    `<path d="M62 80q9-18 19 0t19 0t19 0t19 0" fill="none" stroke="K" stroke-width="6" stroke-linecap="round"/><path d="M62 102q9-18 19 0t19 0t19 0t19 0" fill="none" stroke="K" stroke-width="6" stroke-linecap="round"/><path d="M62 124q9-18 19 0t19 0t19 0t19 0" fill="none" stroke="K" stroke-width="6" stroke-linecap="round"/>`,
    `<rect x="62" y="110" width="26" height="26" rx="7" fill="K"/><rect x="87" y="88" width="26" height="26" rx="7" fill="K" opacity=".8"/><rect x="112" y="66" width="26" height="26" rx="7" fill="K" opacity=".6"/>`,
    `<path d="M100 66l32 12v26c0 20-14 32-32 40-18-8-32-20-32-40V78z" fill="none" stroke="K" stroke-width="6" stroke-linejoin="round"/><path d="M86 104l10 10 18-20" fill="none" stroke="K" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`,
    `<rect x="64" y="72" width="72" height="18" rx="9" fill="K"/><rect x="72" y="96" width="72" height="18" rx="9" fill="K" opacity=".8"/><rect x="60" y="120" width="72" height="18" rx="9" fill="K" opacity=".6"/>`,
    `<rect x="68" y="110" width="18" height="28" rx="5" fill="K"/><rect x="91" y="92" width="18" height="46" rx="5" fill="K" opacity=".85"/><rect x="114" y="70" width="18" height="68" rx="5" fill="K" opacity=".7"/>`,
    `<path d="M100 140C68 120 64 94 80 84c10-6 20-1 20 8 0-9 10-14 20-8 16 10 12 36-20 56z" fill="K"/>`,
    `<circle cx="100" cy="84" r="17" fill="K"/><circle cx="74" cy="114" r="13" fill="K" opacity=".8"/><circle cx="126" cy="114" r="13" fill="K" opacity=".8"/><path d="M86 96l-8 10M114 96l8 10" stroke="K" stroke-width="5" stroke-linecap="round"/>`,
  ];
  function themeIndex(key) {
    if (typeof key === 'number') return key;
    const k = String(key || '').toLowerCase();
    const byName = THEMES.findIndex(t => t[0] === k || t[1].toLowerCase() === k);
    if (byName >= 0) return byName;
    if (typeof CATALOG_THEMES !== 'undefined') { const i = CATALOG_THEMES.findIndex(t => t.slug === k || t.name.toLowerCase() === k); if (i >= 0) return i; }
    return 0;
  }
  function emblem(key, size = 120) {
    const i = themeIndex(key), color = THEMES[i][2], k = LIGHT.includes(color) ? INK : '#fff';
    return `<svg class="art-emblem" viewBox="0 0 200 200" width="${size}" height="${size}" ${NS} aria-hidden="true">
      ${P({ x: 56, y: 54, s: 118, rx: 28, fillRaw: color, opacity: .22, rot: 7 })}
      ${P({ x: 30, y: 36, s: 128, rx: 30, fill: [color, color], gloss: .3, knobs: [[170, 100, 22]] })}
      ${GLYPH[i].replaceAll('K', k)}${circ(150, 56, 4.5, k, 'fill-opacity=".75"')}</svg>`;
  }

  // ---------- ESTADOS VAZIOS (360 × 240) ----------
  const ink = (o) => `style="fill:var(--ink);fill-opacity:${o}"`;
  const plate = (x, y, w, h, r) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" ${ink(.07)}/>`;
  const EMPTY = {
    favoritos: () => `${slab(54, 70, 112, 8, 16)}${P({ x: 54, y: 70, s: 112, rx: 18, fill: C.blue, gloss: .3, knobs: [[176, 126, 18]] })}
      <rect x="196" y="70" width="112" height="112" rx="18" fill="none" stroke="var(--control-border)" stroke-width="2.5" stroke-dasharray="7 8"/>${circ(196, 126, 22, 'var(--surface-2)')}
      <path d="M252 78c-12-10-22 2-12 12l12 12 12-12c10-10 0-22-12-12z" fill="#EE6F5A" transform="translate(0 -34)"/>${circ(252, 38, 22, 'none', 'stroke="#EE6F5A" stroke-opacity=".25" stroke-width="2"')}
      ${circ(112, 200, 4, '#F2B84B')}${circ(300, 52, 3.5, '#62D2F0')}${circ(60, 44, 3, '#3FAE7B')}`,
    historico: () => `${rect(128, 52, 150, 100, 20, C.blue[0], 'opacity=".22" transform="rotate(5 203 102)"')}${rect(112, 74, 150, 100, 20, C.blue[0], 'opacity=".45" transform="rotate(2 187 124)"')}
      ${plate(98, 102, 150, 100, 20)}${gr(90, 94, 150, 100, 20, C.blue)}
      <rect x="108" y="116" width="70" height="9" rx="4.5" fill="#fff" fill-opacity=".9"/><rect x="108" y="136" width="104" height="9" rx="4.5" fill="#fff" fill-opacity=".55"/><rect x="108" y="156" width="84" height="9" rx="4.5" fill="#fff" fill-opacity=".35"/>
      ${circ(250, 164, 46, 'var(--surface)', 'style="stroke:var(--ink);stroke-width:5"')}<path d="M250 138v28l17 11" fill="none" stroke="#0F1E36" stroke-width="5" stroke-linecap="round" style="stroke:var(--ink)"/>${circ(250, 164, 5, '#EE6F5A')}`,
    conversas: () => `${gr(60, 56, 176, 92, 34, C.blue)}
      <path d="M92 148l-8 34 42-34z" fill="#1F5FE0"/>${circ(104, 102, 8, '#fff')}${circ(136, 102, 8, '#fff', 'fill-opacity=".8"')}${circ(168, 102, 8, '#fff', 'fill-opacity=".6"')}
      ${gr(148, 124, 156, 82, 30, C.sky)}<path d="M280 206l14 28-38-28z" fill="#4FC3E6"/>${rect(172, 150, 80, 9, 4.5, '#0B2447', 'fill-opacity=".55"')}${rect(172, 168, 56, 9, 4.5, '#0B2447', 'fill-opacity=".35"')}
      ${circ(298, 48, 5, '#F2B84B')}${circ(48, 190, 4, '#EE6F5A')}`,
    plano: () => `${[[46, 150, 62, C.green], [112, 122, 90, C.sky], [178, 92, 120, C.blue], [244, 62, 150, C.deep]].map(([x, y, h, c]) => gr(x, y, 58, h, 14, c)).join('')}
      <path d="M75 132Q120 70 160 98T250 44" fill="none" stroke="var(--control-border)" stroke-width="2" stroke-dasharray="3 7" stroke-linecap="round"/>
      <path d="M273 62V26" stroke="#0F1E36" style="stroke:var(--ink)" stroke-width="4" stroke-linecap="round"/><path d="M273 26l24 8-24 8z" fill="#F2B84B"/>${circ(75, 132, 5, '#F2B84B')}`,
    lembretes: () => `${plate(86, 52, 190, 150, 24)}${rect(78, 44, 190, 150, 24, 'var(--surface)', 'style="stroke:var(--border-strong);stroke-width:2"')}<path d="M78 90h190V68a24 24 0 0 0-24-24H102a24 24 0 0 0-24 24z" fill="#1F5FE0"/>
      ${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].map(i => circ(106 + (i % 7) * 25, 118 + Math.floor(i / 7) * 30, 5, i === 9 ? '#F2B84B' : 'var(--border-strong)')).join('')}${circ(206, 148, 14, 'none', 'stroke="#F2B84B" stroke-width="2.5"')}
      <rect x="112" y="30" width="8" height="26" rx="4" fill="#0B2447"/><rect x="226" y="30" width="8" height="26" rx="4" fill="#0B2447"/>
      ${circ(298, 170, 26, '#EE6F5A')}<path d="M298 154v18M298 180v1" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`,
    checklist: () => `${plate(66, 50, 230, 150, 24)}${rect(58, 42, 230, 150, 24, 'var(--surface)', 'style="stroke:var(--border-strong);stroke-width:2"')}
      ${[0, 1, 2].map(i => `${i < 2 ? rect(82, 66 + i * 40, 26, 26, 8, '#3FAE7B') + `<path d="M89 79l5 5 9-11" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>` : `<rect x="82" y="146" width="26" height="26" rx="8" fill="none" stroke="var(--control-border)" stroke-width="2.5" stroke-dasharray="5 5"/>`}${rect(124, 72 + i * 40, [120, 150, 100][i], 12, 6, 'var(--ink)', `fill-opacity="${i < 2 ? .18 : .1}"`)}`).join('')}
      ${P({ x: 262, y: 142, s: 58, rx: 14, fill: C.amber, gloss: .3, rot: 10, knobs: [[262 - 6, 171, 11]] })}`,
    busca: () => `${[[60, 56, 44, C.green], [250, 52, 40, C.coral], [262, 150, 48, C.sky], [58, 156, 36, C.amber]].map(([x, y, s, c], i) => P({ x, y, s, rx: 10, fill: c, opacity: .5, rot: [-10, 12, 8, -8][i] })).join('')}
      ${circ(176, 108, 62, 'rgba(255,255,255,.35)', 'stroke="#1F5FE0" stroke-width="12"')}${circ(176, 108, 62, 'none', 'stroke="#3D7BFF" stroke-opacity=".35" stroke-width="2" transform="translate(0 0)"')}
      <path d="M222 156l54 54" stroke="#0B2447" stroke-width="16" stroke-linecap="round" style="stroke:var(--ink)"/><path d="M150 90q14-18 38-6" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="5" stroke-linecap="round"/>`,
    erro: () => `${slab(62, 66, 120, 8, 18)}${P({ x: 62, y: 66, s: 120, rx: 20, fill: C.deep, gloss: .24, knobs: [[192, 126, 20]] })}
      <rect x="214" y="66" width="104" height="120" rx="18" fill="none" stroke="#EE6F5A" stroke-width="2.5" stroke-dasharray="4 7"/>
      <path d="M192 126h-0" stroke="#EE6F5A"/><path d="M206 126h8" stroke="#EE6F5A" stroke-width="3" stroke-linecap="round"/>
      ${circ(266, 126, 30, '#EE6F5A')}<path d="M266 110v20M266 140v1" stroke="#fff" stroke-width="6" stroke-linecap="round"/>${circ(40, 50, 4, '#F2B84B')}${circ(330, 210, 4, '#62D2F0')}`,
  };
  function empty(kind, opts = {}) {
    const draw = EMPTY[kind] || EMPTY.favoritos;
    return `<svg class="art-empty" viewBox="0 0 360 240" ${NS} aria-hidden="true">${draw()}</svg>`;
  }

  return { hero, emblem, empty, themes: THEMES.map(t => ({ key: t[0], name: t[1], color: t[2] })), kinds: Object.keys(EMPTY) };
})();
