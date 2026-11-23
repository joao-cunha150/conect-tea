// ============================================================
// Marca Conect TEA — símbolo, logotipo e versões (tudo vetorial, sem fontes nem imagens)
//
// Símbolo "Peça Fio": peça de quebra-cabeça clássica dividida por um fio de luz que atravessa a entrada da esquerda e chega ao pino da direita (a conexão),
// com o ponto âmbar no pino (a pessoa). Face de cima em azul claro, face de baixo em azul → ciano. Variantes: completa, plana (menus), pequena (favicon) e uma cor.
// Logotipo: letras monolineares geométricas desenhadas à mão (traços de pontas arredondadas).
//
// ConectBrand.mark(size, cls, opt)   símbolo isolado
// ConectBrand.word(cls, opt)         só o nome, "CONECT" + "TEA"
// ConectBrand.lockup(opt)            versão horizontal (símbolo + nome) para menus, topos e rodapés
// ConectBrand.stacked(opt)           versão empilhada/compacta (símbolo sobre o nome)
// ConectBrand.appIcon(opt)           ícone de aplicativo / favicon (fundo azul-marinho arredondado)
// opt.mode: 'auto' (usa as cores do tema da página) | 'dark' (para fundos escuros) | 'light' (para fundos claros) | 'mono' (uma cor só: currentColor)
// ============================================================
(function (root) {
  let uid = 0;
  const C = { blue: '#2F6BFF', blueLight: '#5B9BFF', blueDeep: '#1B49C4', cyan: '#3DD6F5', cyanDeep: '#0E8FB5', amber: '#F2B84B', navy: '#0A1B5E', ink: '#0B1B3A' };

  // ---------- geometria do símbolo: "Peça Fio" ----------
  // Uma peça de quebra-cabeça clássica (entradas em cima e à esquerda, pinos à direita e embaixo), dividida por uma linha de luz que atravessa
  // a entrada da esquerda e chega ao pino da direita: o fio da conexão. No fim do fio, no pino, fica o ponto âmbar: a pessoa (individualidade).
  // Face de cima em azul claro, face de baixo em azul → ciano. jigsaw(): contorno com cantos arredondados; cada pino tem pescoço, filetes suaves e cabeça circular.
  const PZ = { S: 56, rc: 6, n: 4.4, f: 3.4, h: 2.6, r: 8.6 };
  function jigsaw(x0, y0, sides, o = {}) {
    const { S, rc, n, f, h, r } = Object.assign({}, PZ, o);
    const corners = [[x0, y0], [x0 + S, y0], [x0 + S, y0 + S], [x0, y0 + S]];
    const outward = [[0, -1], [1, 0], [0, 1], [-1, 0]];
    const kinds = [sides.top, sides.right, sides.bottom, sides.left];
    const Le = S - 2 * rc, c = Le / 2;
    const R = (v) => +v.toFixed(2);
    let d = '';
    for (let i = 0; i < 4; i++) {
      const A = corners[i], B = corners[(i + 1) % 4];
      const dx = Math.sign(B[0] - A[0]), dy = Math.sign(B[1] - A[1]);
      const nx = outward[i][0], ny = outward[i][1];
      const sx = A[0] + dx * rc, sy = A[1] + dy * rc;
      const P = (u, v) => `${R(sx + dx * u + nx * v)} ${R(sy + dy * u + ny * v)}`;
      d += i === 0 ? `M${P(0, 0)}` : '';
      const k = kinds[i], g = k === 'out' ? 1 : -1;
      if (k === 'flat') d += `L${P(Le, 0)}`;
      else d += `L${P(c - n - f, 0)}Q${P(c - n, 0)} ${P(c - n, g * f)}L${P(c - n, g * h)}A${r} ${r} 0 1 ${g > 0 ? 1 : 0} ${P(c + n, g * h)}L${P(c + n, g * f)}Q${P(c + n, 0)} ${P(c + n + f, 0)}L${P(Le, 0)}`;
      const ni = (i + 1) % 4, N = corners[(ni + 1) % 4];
      const ndx = Math.sign(N[0] - B[0]), ndy = Math.sign(N[1] - B[1]);
      d += `A${rc} ${rc} 0 0 1 ${R(B[0] + ndx * rc)} ${R(B[1] + ndy * rc)}`;
    }
    return d + 'Z';
  }
  const PS = 60, PX = 10.1, PY = 10.1, PO = { S: PS, rc: 9, n: 5, f: 3.6, h: 2.8, r: 9.2 };
  const BODY = jigsaw(PX, PY, { top: 'in', right: 'out', bottom: 'out', left: 'in' }, PO);
  const SEAM_Y = +(PY + PS / 2).toFixed(2);                                                      // a linha passa pelo centro da entrada (esquerda) e do pino (direita)
  const KNOB = [+(PX + PS + PO.h + Math.sqrt(PO.r * PO.r - PO.n * PO.n)).toFixed(2), SEAM_Y];  // centro da cabeça do pino da direita

  // opt.mode: auto | dark | light | mono ; opt.flat (menus e tamanhos médios) ; opt.small (favicon: duas faces, sem linha e sem ponto)
  function mark(size = 40, cls = 'cb-mark', opt = {}) {
    const id = 'cbm' + (++uid), mode = opt.mode || 'auto', mono = mode === 'mono';
    const size2 = typeof size === 'number' ? ` width="${size}" height="${size}"` : '';
    const open = `<svg class="${cls}" viewBox="0 0 100 100"${size2} xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">`;
    const flat = opt.flat !== undefined ? opt.flat : (typeof size === 'number' && size < 56);
    const seamW = flat ? 2.4 : 1.8, dotR = flat ? 4.6 : 4.2;
    if (mono) {
      const cut = opt.small ? '' : `<path d="M0 ${SEAM_Y}H${KNOB[0]}" stroke="#000" stroke-width="2.6"/><circle cx="${KNOB[0]}" cy="${KNOB[1]}" r="${dotR + 1.2}" fill="#000"/>`;
      return open + `<defs><mask id="${id}m"><rect width="100" height="100" fill="#fff"/>${cut}</mask></defs><path d="${BODY}" fill="currentColor" mask="url(#${id}m)"/></svg>`;
    }
    const dark = mode === 'dark';
    const hi = dark ? '#8DB6FF' : '#6FA2FF', c1 = dark ? '#5B9BFF' : '#2F6BFF', c2 = dark ? '#35C2EA' : '#14B4D6';
    const stop = (v, dflt) => (mode === 'auto' ? `style="stop-color:var(${v},${dflt})"` : `stop-color="${dflt}"`);
    const hiStop = mode === 'auto' ? `style="stop-color:color-mix(in srgb, var(--cb-a1,${c1}) 62%, #ffffff)"` : `stop-color="${hi}"`;
    const defs = `<defs><clipPath id="${id}c"><path d="${BODY}"/></clipPath>` +
      `<linearGradient id="${id}t" x1="0" y1="0" x2="0" y2="1"><stop offset="0" ${hiStop}/><stop offset="1" ${stop('--cb-a1', c1)}/></linearGradient>` +
      `<linearGradient id="${id}b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" ${stop('--cb-a1', c1)}/><stop offset="1" ${stop('--cb-a2', c2)}/></linearGradient></defs>`;
    const seam = opt.small ? '' : `<path d="M0 ${SEAM_Y}H${KNOB[0]}" stroke="#ffffff" stroke-opacity=".7" stroke-width="${seamW}"/>`;
    const faces = `<g clip-path="url(#${id}c)"><rect x="0" y="0" width="100" height="${SEAM_Y}" fill="url(#${id}t)"/><rect x="0" y="${SEAM_Y}" width="100" height="${100 - SEAM_Y}" fill="url(#${id}b)"/>${seam}</g>`;
    return open + defs + faces + (opt.small ? '' : `<circle cx="${KNOB[0]}" cy="${KNOB[1]}" r="${dotR}" fill="${C.amber}"/>`) + '</svg>';
  }

  // ---------- logotipo: letras monolineares (altura 24, traço 3.4) ----------
  const G = {
    C: { w: 24, d: `M${(12 + 10.3 * Math.cos(40 * Math.PI / 180)).toFixed(2)} ${(12 - 10.3 * Math.sin(40 * Math.PI / 180)).toFixed(2)}A10.3 10.3 0 1 0 ${(12 + 10.3 * Math.cos(40 * Math.PI / 180)).toFixed(2)} ${(12 + 10.3 * Math.sin(40 * Math.PI / 180)).toFixed(2)}` },
    O: { w: 27, d: 'M12 1.7a10.3 10.3 0 1 0 .01 0Z' },
    N: { w: 26, d: 'M2.5 22.3V1.7L21.5 22.3V1.7' },
    E: { w: 24, d: 'M20 1.7H3.5V22.3H20M3.5 12H17' },
    T: { w: 24, d: 'M1.5 1.7H22.5M12 1.7V22.3' },
    A: { w: 24, d: 'M1.5 22.3L12 1.7L22.5 22.3M5.2 15H18.8' },
  };
  const LGAP = 4, SPACE = 14, STROKE = 3.4;

  function layout() {
    let x = 0; const out = [];
    for (const ch of 'CONECT TEA') {
      if (ch === ' ') { x += SPACE - LGAP; continue; }
      out.push({ ch, x, tea: out.length >= 6 }); x += G[ch].w + LGAP;
    }
    return { glyphs: out, width: x - LGAP };
  }
  const LAY = layout();
  const WORD_W = LAY.width;

  function word(cls = 'cb-word', opt = {}) {
    const mono = opt.mode === 'mono';
    const tea = mono ? 'currentColor' : (opt.mode === 'light' ? '#0B7FA3' : opt.mode === 'dark' ? '#62D9F5' : 'var(--cb-tea, #62D9F5)');
    const base = opt.mode === 'light' ? C.ink : opt.mode === 'dark' ? '#FFFFFF' : 'currentColor';
    const g = (list, color) => `<g fill="none" stroke="${color}" stroke-width="${STROKE}" stroke-linecap="round" stroke-linejoin="round">${list.map((l) => `<path transform="translate(${l.x} 0)" d="${G[l.ch].d}"/>`).join('')}</g>`;
    const pad = 2;
    return `<svg class="${cls}" viewBox="${-pad} ${-pad} ${WORD_W + pad * 2} ${24 + pad * 2}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Conect TEA" focusable="false">` +
      g(LAY.glyphs.filter((l) => !l.tea), base) + g(LAY.glyphs.filter((l) => l.tea), tea) + '</svg>';
  }

  function lockup(opt = {}) {
    // em menus e topos (tamanhos pequenos) usa a variante plana; opt.detail = true força a versão com profundidade
    return `<i class="cb-lock">${mark(null, 'cb-mark', Object.assign({ flat: !opt.detail }, opt))}${word('cb-word', opt)}</i>`;
  }

  // ---------- versões em arquivo (SVG autônomo, com tamanho próprio) ----------
  function standalone(kind, opt = {}) {
    const mode = opt.mode || 'light';
    const strip = (svg) => svg.replace(/^<svg class="[^"]*"/, '<svg').replace(/ aria-hidden="true"| focusable="false"| role="img"/g, '');
    const bgFill = opt.bg;
    if (kind === 'mark') return strip(mark(256, 'x', { mode }));
    if (kind === 'horizontal') {
      const mw = 56, mh = 56, ww = 150, wh = Math.round(ww * (24 + 4) / (WORD_W + 4));
      const w = mw + 18 + ww, h = mh;
      const m = strip(mark(null, 'x', { mode })).replace('<svg', `<svg x="0" y="0" width="${mw}" height="${mh}"`);
      const t = strip(word('x', { mode })).replace('<svg', `<svg x="${mw + 18}" y="${(mh - wh) / 2}" width="${ww}" height="${wh}"`);
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w * 4}" height="${h * 4}" role="img" aria-label="Conect TEA">${bgFill ? `<rect width="${w}" height="${h}" fill="${bgFill}"/>` : ''}${m}${t}</svg>`;
    }
    if (kind === 'stacked') {
      const mh = 84, mw2 = 84, ww = 150, wh = Math.round(ww * 28 / (WORD_W + 4)), w = 170, h = mh + 14 + wh;
      const m = strip(mark(null, 'x', { mode })).replace('<svg', `<svg x="${(w - mw2) / 2}" y="0" width="${mw2}" height="${mh}"`);
      const t = strip(word('x', { mode })).replace('<svg', `<svg x="${(w - ww) / 2}" y="${mh + 14}" width="${ww}" height="${wh}"`);
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w * 3}" height="${h * 3}" role="img" aria-label="Conect TEA">${bgFill ? `<rect width="${w}" height="${h}" fill="${bgFill}"/>` : ''}${m}${t}</svg>`;
    }
    return '';
  }

  // ícone de aplicativo / favicon: fundo azul-marinho arredondado com o símbolo (em tamanhos pequenos sem o ponto âmbar)
  function appIcon(opt = {}) {
    const id = 'cba' + (++uid), r = opt.round === false ? 0 : 22;
    const inner = mark(null, 'x', { mode: 'dark', small: !!opt.small }).replace(/^<svg class="x" viewBox="0 0 100 100"/, '<svg x="14" y="14" width="72" height="72" viewBox="0 0 100 100"').replace(/ aria-hidden="true" focusable="false"/, '');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="512" height="512" role="img" aria-label="Conect TEA"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#12307A"/><stop offset="1" stop-color="#050F2E"/></linearGradient></defs><rect width="100" height="100" rx="${r}" fill="url(#${id})"/>${inner}</svg>`;
  }

  const api = { mark, word, lockup, stacked: (opt = {}) => `<i class="cb-stack">${mark(null, 'cb-mark', Object.assign({ flat: !opt.detail }, opt))}${word('cb-word', opt)}</i>`, standalone, appIcon, colors: C };
  root.ConectBrand = api;

  // o símbolo substitui o antigo desenho de peças em todos os pontos do site que ainda o chamam
  if (typeof root.ICONS !== 'undefined') {
    Object.defineProperty(root.ICONS, 'logoPuzzle', { enumerable: true, configurable: true, get() { return mark(40, 'conect-logo-puzzle'); } });
    root.conectPuzzleSvg = (cls = 'conect-logo-puzzle') => mark(40, cls);
  }
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
