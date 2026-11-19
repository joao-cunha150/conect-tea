// ============================================================
// scene3d.js — peças de quebra-cabeça em 3D (SVG gerado por código)
// ------------------------------------------------------------
// Sem imagens, sem biblioteca 3D: cada peça é um quadrado com pinos e encaixes
// projetado em perspectiva isométrica, com espessura (camadas) e luz no topo.
// Cada peça da cena é uma camada SVG própria, para a animação rodar na GPU
// (só transform). Nos modos Calmo e Mínimo (ou movimento reduzido) nada se move,
// e no Mínimo as peças ficam chapadas (sem espessura, sombra nem brilho).
// Nunca carrega informação: é sempre decorativo (aria-hidden).
// ============================================================
(function () {
  let uid = 0;
  const PAD = 160;
  const ISO = 'matrix(0.866 0.5 -0.866 0.5 0 0)';
  const hexToRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, t) => {
    const A = hexToRgb(a), B = hexToRgb(b);
    return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
  };
  const box = (p) => `x="${p.x - PAD}" y="${p.y - PAD}" width="${p.s + PAD * 2}" height="${p.s + PAD * 2}"`;

  function maskDef(p, id) {
    const rx = p.rx ?? p.s * 0.15;
    const k = (p.knobs || []).map(([cx, cy, r]) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#fff"/>`).join('');
    const n = (p.notches || []).map(([cx, cy, r]) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#000"/>`).join('');
    return `<mask id="${id}" maskUnits="userSpaceOnUse" x="${p.x - PAD}" y="${p.y - PAD}" width="${p.s + PAD * 2}" height="${p.s + PAD * 2}"><rect x="${p.x}" y="${p.y}" width="${p.s}" height="${p.s}" rx="${rx}" fill="#fff"/>${k}${n}</mask>`;
  }

  // Bloco com espessura. p: x,y,s,rx,knobs,notches,top:[c1,c2],side:[c1,c2] | sideVar:[v1,v2],depth,lift,glass,gloss
  function block(p) {
    const id = 'p3_' + (++uid);
    const depth = p.depth ?? 16;
    const lift = p.lift ?? 0;
    let layers = '';
    for (let k = depth; k >= 1; k--) {
      const t = k / depth;
      const fill = p.sideVar
        ? `style="fill:color-mix(in srgb,var(${p.sideVar[1]}) ${Math.round(t * 100)}%,var(${p.sideVar[0]}))"`
        : `fill="${mix(p.side[0], p.side[1], t)}"`;
      layers += `<g transform="translate(0 ${k})"><g transform="${ISO}"><rect ${box(p)} ${fill} mask="url(#${id})"/></g></g>`;
    }
    const topStops = p.topVar
      ? `<stop offset="0" style="stop-color:var(${p.topVar[0]})"/><stop offset="1" style="stop-color:var(${p.topVar[1]})"/>`
      : `<stop offset="0" stop-color="${p.top[0]}"/><stop offset="1" stop-color="${p.top[1]}"/>`;
    return `<defs>${maskDef(p, id)}<linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="1">${topStops}</linearGradient>` +
      `<linearGradient id="${id}s" x1="0" y1="0" x2=".8" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="${p.gloss ?? 0.38}"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>` +
      `<g transform="translate(0 ${-lift})"><g class="p3-depth">${layers}</g><g transform="${ISO}"><rect ${box(p)} fill="url(#${id}g)"${p.glass ? ' fill-opacity=".88"' : ''} mask="url(#${id})"/><rect class="p3-gloss" ${box(p)} fill="url(#${id}s)" mask="url(#${id})"/>${p.rim ? `<rect class="p3-gloss" x="${p.x}" y="${p.y}" width="${p.s}" height="${p.s}" rx="${p.rx ?? p.s * 0.15}" fill="none" stroke="#fff" stroke-opacity="${p.rim}" stroke-width="3.4" mask="url(#${id})"/>` : ''}</g></g>`;
  }

  function shadow(p, lift, op) {
    const id = 'p3s_' + (++uid);
    return `<defs>${maskDef(p, id)}</defs><g transform="translate(0 ${lift * 0.55})"><g transform="${ISO}"><rect ${box(p)} style="fill:var(--p3-shadow,#000);fill-opacity:${op ?? 0.38}" mask="url(#${id})"/></g></g>`;
  }

  function floorGrid(x0, y0, w, n) {
    let l = '';
    for (let i = 0; i <= n; i++) { const t = i * (w / n); l += `<path d="M${x0 + t} ${y0}V${y0 + w}M${x0} ${y0 + t}H${x0 + w}"/>`; }
    return `<g class="p3-grid" transform="${ISO}" fill="none" style="stroke:var(--p3-grid,#62D2F0)" stroke-width="1.2">${l}</g>`;
  }

  // Projeta o centro de uma peça no espaço da tela (para feixes e rótulos)
  const proj = (x, y) => [(x - y) * 0.866, (x + y) * 0.5];

  // Cena principal: laje, 4 peças que flutuam e uma peça âmbar chegando para se encaixar.
  // Retorna HTML: um contêiner com camadas SVG (a laje fixa e uma camada por peça).
  function scene(o = {}) {
    const W = o.w || 1040, H = o.h || 700;
    const S = 200, G = 14, K = 34, N = 40, O = 22;
    const L = o.lifts || [70, 126, 40, 94];
    const d = o.depth ?? 18;
    const A = { x: 0, y: 0, s: S, knobs: [[S + O, S / 2, K], [S / 2, S + O, K]], top: ['#78AEFF', '#2F6BFF'], side: ['#1E49C4', '#0A1B5E'], lift: L[0], depth: d };
    const B = { x: S + G, y: 0, s: S, notches: [[S + O, S / 2, N]], knobs: [[S + G + S / 2, S + O, K]], top: ['#B4F1FF', '#3DD6F5'], side: ['#12809F', '#073A5C'], lift: L[1], depth: d };
    const C = { x: 0, y: S + G, s: S, notches: [[S / 2, S + O, N]], knobs: [[S + O, S + G + S / 2, K]], top: ['#4E86E8', '#1D4BB0'], side: ['#12328A', '#071446'], lift: L[2], depth: d };
    const D = { x: S + G, y: S + G, s: S, notches: [[S + O, S + G + S / 2, N], [S + G + S / 2, S + O, N]], top: ['#2B4F8F', '#16305F'], side: ['#0E2147', '#050E26'], lift: L[3], depth: d, glass: true, gloss: 0.22 };
    const E = { x: 470, y: 30, s: 78, rx: 16, knobs: [[458, 69, 14]], top: ['#FFE19A', '#F2B84B'], side: ['#B97D14', '#6B4306'], lift: o.amberLift ?? 168, depth: 12 };
    const slab = { x: -70, y: -70, s: 2 * S + G + 140, rx: 46, topVar: ['--p3-slab-1', '--p3-slab-2'], sideVar: ['--p3-side-1', '--p3-side-2'], depth: 26, lift: 0, gloss: 0.12 };
    const ctr = S + G / 2;
    const cx = o.cx ?? W / 2, cy = o.cy ?? H * 0.47;
    const nodes = o.nodes ?? [[-300, -60], [330, -200], [380, 140], [-250, 170]];
    const id = ++uid;
    const open = `<svg class="s3d-l" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">`;
    const shift = `<g transform="translate(${cx} ${cy - ctr})">`;

    // Camada 0 (fixa): brilho, laje, grade, sombras, nós de conexão
    let base = open +
      `<defs><radialGradient id="s3g${id}" cx="50%" cy="50%" r="50%"><stop offset="0" style="stop-color:var(--p3-glow,#3DD6F5);stop-opacity:var(--p3-glow-a,.38)"/><stop offset=".55" stop-color="#2F6BFF" stop-opacity=".14"/><stop offset="1" stop-color="#2F6BFF" stop-opacity="0"/></radialGradient></defs>` +
      `<ellipse class="p3-halo" cx="${cx}" cy="${cy + 40}" rx="${W * 0.45}" ry="${H * 0.36}" fill="url(#s3g${id})"/>` + shift + block(slab) + floorGrid(-60, -60, 2 * S + G + 120, 10) +
      `<g class="p3-shadow">${[A, B, C, D].map((p) => shadow(p, p.lift)).join('')}</g></g>` +
      `<g class="p3-nodes" fill="none" stroke-linecap="round" style="stroke:var(--p3-line,#62D2F0)" stroke-opacity=".55" stroke-width="1.5">${nodes.map(([dx, dy], i) => `<path d="M${cx + dx * 0.55} ${cy + dy * 0.55} Q${cx + dx * 0.8} ${cy + dy * 1.1} ${cx + dx} ${cy + dy}" stroke-dasharray="${i % 2 ? '2 7' : 'none'}"/>`).join('')}</g>` +
      nodes.map(([dx, dy]) => `<g class="p3-nodes"><circle cx="${cx + dx}" cy="${cy + dy}" r="5" style="fill:var(--p3-line,#62D2F0)"/><circle cx="${cx + dx}" cy="${cy + dy}" r="14" fill="none" style="stroke:var(--p3-line,#62D2F0)" stroke-opacity=".4"/></g>`).join('') + '</svg>';

    // Uma camada SVG por peça (feixe de luz + bloco), animada por transform
    const beam = (p) => {
      const [sx, sy] = proj(p.x + p.s / 2, p.y + p.s / 2);
      return `<defs><linearGradient id="s3b${id}_${p.x | 0}_${p.y | 0}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#62D2F0" stop-opacity="0"/><stop offset="1" stop-color="#62D2F0" stop-opacity=".7"/></linearGradient></defs><rect class="p3-beam" x="${sx - 1}" y="${sy - p.lift}" width="2" height="${p.lift}" fill="url(#s3b${id}_${p.x | 0}_${p.y | 0})"/>`;
    };
    const layer = (p, i, withBeam) => open + shift + (withBeam ? beam(p) : '') + block(p) + '</g></svg>';
    const pieces = [[A, 0, true], [B, 1, true], [C, 2, true], [D, 3, false], [E, 4, false]]
      .map(([p, i, b]) => `<div class="s3d-p" style="--i:${i};--dur:${8 + i * 1.3}s;--amp:${i === 4 ? 12 : 8}px" data-p="${i}">${layer(p, i, b)}</div>`).join('');
    return `<div class="s3d" style="aspect-ratio:${W}/${H}" aria-hidden="true"><div class="s3d-base">${base}</div>${pieces}</div>`;
  }

  // Palco do painel: 5 peças (uma por área do sistema), luz no chão, feixes, órbitas e ligações com as etiquetas.
  // o.tags = [{ key, piece:'A'..'E', off:[dx,dy] }] -> devolve também a posição (em %) de cada etiqueta sobre a cena.
  const STAGE_COLORS = { A: '#2F6BFF', B: '#3DD6F5', C: '#54B27A', D: '#F2B84B', E: '#EE6F5A' };
  function stage(o = {}) {
    const W = 1100, H = 780, cx = 560, cy = 430, S = 200, G = 14, K = 34, N = 40, O = 22, d = 22, ctr = S + G / 2;
    const sideOf = (c) => [mix(c, '#000000', 0.42), mix(c, '#000000', 0.8)];
    const P = {
      A: { x: 0, y: 0, s: S, knobs: [[S + O, S / 2, K], [S / 2, S + O, K]], top: ['#8DBBFF', '#2F6BFF'], lift: 70, depth: d, rim: 0.5, side: sideOf('#2F6BFF') },
      B: { x: S + G, y: 0, s: S, notches: [[S + O, S / 2, N]], knobs: [[S + G + S / 2, S + O, K]], top: ['#BFF4FF', '#3DD6F5'], lift: 130, depth: d, rim: 0.55, side: sideOf('#12A5C4') },
      C: { x: 0, y: S + G, s: S, notches: [[S / 2, S + O, N]], knobs: [[S + O, S + G + S / 2, K]], top: ['#A9F0C8', '#3FAE7B'], lift: 40, depth: d, rim: 0.5, side: sideOf('#2E8F63') },
      D: { x: S + G, y: S + G, s: S, notches: [[S + O, S + G + S / 2, N], [S + G + S / 2, S + O, N]], top: ['#FFE6A6', '#F2B84B'], lift: 100, depth: d, rim: 0.55, side: sideOf('#C98A1A') },
      E: { x: 470, y: 36, s: 84, rx: 18, knobs: [[458, 78, 15]], top: ['#FFC0B3', '#EE6F5A'], lift: 205, depth: 13, rim: 0.55, side: sideOf('#C8412F') },
    };
    const keys = ['A', 'B', 'C', 'D', 'E'];
    const id = ++uid;
    const pos = (p) => { const [sx, sy] = proj(p.x + p.s / 2, p.y + p.s / 2); return { x: cx + sx, y: cy - ctr + sy - p.lift, gy: cy - ctr + sy }; };
    const open = `<svg class="s3d-l" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">`;
    const rgb = (h) => hexToRgb(h).join(',');
    let g = ''; for (let i = -12; i <= 12; i++) g += `<path d="M${i * 50} -600V600M-600 ${i * 50}H600"/>`;
    let base = open + `<defs><radialGradient id="stf${id}" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fff"/><stop offset=".6" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#000"/></radialGradient>` +
      `<mask id="stm${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><ellipse cx="${cx}" cy="${cy + 40}" rx="540" ry="300" fill="url(#stf${id})"/></mask>` +
      `<radialGradient id="sth${id}" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#3DD6F5" stop-opacity=".34"/><stop offset=".5" stop-color="#2F6BFF" stop-opacity=".16"/><stop offset="1" stop-color="#2F6BFF" stop-opacity="0"/></radialGradient></defs>` +
      `<ellipse class="p3-halo" cx="${cx}" cy="${cy + 60}" rx="560" ry="330" fill="url(#sth${id})"/>` +
      `<g class="p3-grid" mask="url(#stm${id})"><g transform="translate(${cx} ${cy - ctr + 80})"><g transform="matrix(0.866 0.5 -0.866 0.5 0 0)" fill="none" stroke="#62D2F0" stroke-width="1.2">${g}</g></g></g>` +
      `<g class="p3-orbit" fill="none" stroke="#62D2F0" stroke-opacity=".28" stroke-width="1.4"><ellipse cx="${cx}" cy="${cy + 70}" rx="500" ry="200"/><ellipse cx="${cx}" cy="${cy + 70}" rx="400" ry="150" stroke-dasharray="3 9" stroke-opacity=".4"/></g>` +
      `<g class="p3-orbit"><circle cx="${cx + 500}" cy="${cy + 70}" r="5" fill="#62D2F0"/><circle cx="${cx - 372}" cy="${cy + 117}" r="4" fill="#F2B84B"/><circle cx="${cx + 20}" cy="${cy + 270}" r="4" fill="#fff" fill-opacity=".8"/></g>`;
    keys.forEach((k, i) => {
      const p = P[k], q = pos(p), c = STAGE_COLORS[k], e = k === 'E';
      base += `<defs><radialGradient id="stg${id}${i}"><stop offset="0" stop-color="${c}" stop-opacity=".6"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient></defs>` +
        `<ellipse class="p3-halo" cx="${q.x}" cy="${q.gy + 6}" rx="${e ? 70 : 170}" ry="${e ? 30 : 74}" fill="url(#stg${id}${i})"/>`;
    });
    base += `<g class="p3-shadow" transform="translate(${cx} ${cy - ctr})">${keys.map((k) => shadow(P[k], P[k].lift, 0.42)).join('')}</g>`;
    let seed = 7; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
    let part = ''; for (let i = 0; i < 46; i++) { const x = 60 + rnd() * 980, y = 40 + rnd() * 640, r = 0.8 + rnd() * 1.8; part += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="${i % 3 ? '#fff' : '#62D2F0'}" fill-opacity="${(0.2 + rnd() * 0.5).toFixed(2)}"/>`; }
    base += `<g class="p3-part">${part}</g>`;
    const tagPos = [];
    base += '<g class="p3-nodes" fill="none" stroke-width="1.4">';
    (o.tags || []).forEach((t) => {
      const q = pos(P[t.piece]), tx = q.x + t.off[0], ty = q.y + t.off[1], c = STAGE_COLORS[t.piece];
      base += `<path d="M${q.x} ${q.y} L${tx} ${ty}" stroke="${c}" stroke-opacity=".7"${t.dash ? ' stroke-dasharray="3 5"' : ''}/><circle cx="${q.x}" cy="${q.y}" r="5" fill="${c}" stroke="#fff" stroke-opacity=".7"/>`;
      tagPos.push({ key: t.key, left: +(tx / W * 100).toFixed(2), top: +(ty / H * 100).toFixed(2) });
    });
    base += '</g></svg>';
    const layers = keys.map((k, i) => {
      const p = P[k], q = pos(p), c = STAGE_COLORS[k], e = k === 'E';
      const hw = e ? 36 : 96, fw = e ? 56 : 150;
      const beam = `<defs><linearGradient id="stb${id}${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c}" stop-opacity=".32"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></linearGradient></defs>` +
        `<path class="p3-beam" d="M${q.x - cx - hw} ${q.y + p.depth - (cy - ctr)} L${q.x - cx + hw} ${q.y + p.depth - (cy - ctr)} L${q.x - cx + fw} ${q.gy - (cy - ctr)} L${q.x - cx - fw} ${q.gy - (cy - ctr)}Z" fill="url(#stb${id}${i})"/>`;
      return `<div class="s3d-p" style="--i:${i};--dur:${8 + i * 1.3}s;--amp:${e ? 12 : 8}px">${open}<g transform="translate(${cx} ${cy - ctr})">${beam}${block(p)}</g></svg></div>`;
    }).join('');
    return { html: `<div class="s3d" style="aspect-ratio:${W}/${H}" aria-hidden="true"><div class="s3d-base">${base}</div>${layers}</div>`, tags: tagPos };
  }

  // Orbe do assistente: esfera com luz e anéis (estático)
  function orb(size = 240) {
    const i = ++uid;
    return `<svg class="orb3d" viewBox="0 0 240 240" width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false"><defs>
      <radialGradient id="o${i}" cx="36%" cy="30%" r="75%"><stop offset="0" stop-color="#C9F6FF"/><stop offset=".28" stop-color="#4FD0F2"/><stop offset=".62" stop-color="#2F6BFF"/><stop offset="1" stop-color="#0B1F63"/></radialGradient>
      <radialGradient id="oh${i}" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#3DD6F5" stop-opacity=".45"/><stop offset="1" stop-color="#3DD6F5" stop-opacity="0"/></radialGradient></defs>
      <circle class="p3-halo" cx="120" cy="120" r="118" fill="url(#oh${i})"/>
      <ellipse cx="120" cy="120" rx="108" ry="34" fill="none" stroke="#62D2F0" stroke-opacity=".45" transform="rotate(-24 120 120)"/>
      <ellipse cx="120" cy="120" rx="108" ry="34" fill="none" stroke="#62D2F0" stroke-opacity=".25" transform="rotate(34 120 120)"/>
      <circle cx="120" cy="120" r="66" fill="url(#o${i})"/>
      <ellipse class="p3-gloss" cx="100" cy="92" rx="26" ry="14" fill="#fff" fill-opacity=".38" transform="rotate(-28 100 92)"/>
      <circle cx="206" cy="86" r="6" fill="#62D2F0"/><circle cx="30" cy="150" r="5" fill="#F2B84B"/><circle cx="168" cy="204" r="4" fill="#fff" fill-opacity=".7"/></svg>`;
  }

  // Logotipo: quatro peças 3D (azul, âmbar, verde, coral)
  function logo(size = 40, cls = 'conect-logo-puzzle') {
    const S = 100, G = 8, K = 17, N = 20, O = 11;
    const A = { x: 0, y: 0, s: S, rx: 22, knobs: [[S + O, S / 2, K], [S / 2, S + O, K]], top: ['#7DB1FF', '#2F6BFF'], side: ['#1E49C4', '#0A1B5E'], depth: 10 };
    const B = { x: S + G, y: 0, s: S, rx: 22, notches: [[S + O, S / 2, N]], knobs: [[S + G + S / 2, S + O, K]], top: ['#FFE19A', '#F2B84B'], side: ['#B97D14', '#6B4306'], depth: 10 };
    const C = { x: 0, y: S + G, s: S, rx: 22, notches: [[S / 2, S + O, N]], knobs: [[S + O, S + G + S / 2, K]], top: ['#8BE3B8', '#3FAE7B'], side: ['#1F7A52', '#0B3D2A'], depth: 10 };
    const D = { x: S + G, y: S + G, s: S, rx: 22, notches: [[S + O, S + G + S / 2, N], [S + G + S / 2, S + O, N]], top: ['#FFA791', '#EE6F5A'], side: ['#B03A2B', '#5E1710'], depth: 10 };
    const c = S + G / 2;
    return `<svg class="${cls}" viewBox="-200 -125 400 340" width="${size}" height="${Math.round(size * 340 / 400)}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false"><g transform="translate(0 ${-c + 8})">${[A, B, C, D].map(block).join('')}</g></svg>`;
  }

  // Pausa a flutuação das cenas que saíram da tela (economiza bateria e CPU)
  function watch(root) {
    const els = (root || document).querySelectorAll('.s3d');
    if (!('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver((list) => list.forEach((e) => e.target.classList.toggle('s3d-off', !e.isIntersecting)), { rootMargin: '80px' });
    els.forEach((el) => io.observe(el));
  }

  window.Scene3D = { block, shadow, scene, stage, orb, logo, mix, watch };

  // O logotipo de todo o site passa a ser o 3D (cada uso gera ids próprios)
  if (typeof ICONS !== 'undefined') {
    Object.defineProperty(ICONS, 'logoPuzzle', { enumerable: true, configurable: true, get() { return logo(40, 'conect-logo-puzzle'); } });
    window.conectPuzzleSvg = (cls = 'conect-logo-puzzle') => logo(40, cls);
  }
})();
