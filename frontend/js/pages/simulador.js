// ============================================================
// Simulador de situações sociais
// - escolha de cenário · diálogo com ramificações · feedback acolhedor (sem "certo" ou "errado")
// - progresso por cenário guardado só neste navegador (localStorage)
// Conteúdo dos cenários: js/scenarios.js
// ============================================================
(async function () {
  const user = await requireAuth();
  if (!user) return;
  renderTopNav(user, 'simulador');
  try { if (typeof ConectDaily !== 'undefined') ConectDaily.markUsed(user.id, 'simulador'); if (typeof ConectMe !== 'undefined') ConectMe.logTool('simulador'); } catch (_) { /* ok */ }

  const root = document.getElementById('sim-root');
  const live = document.getElementById('sim-live');
  const esc = (s) => escapeHtml(String(s));
  const KEY = 'conectTea:sim:v1';
  const letters = ['A', 'B', 'C', 'D'];

  // ---------- progresso (só neste navegador) ----------
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (_) { return {}; } };
  const save = (d) => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (_) { /* sem armazenamento: vale só nesta visita */ } };
  let store = load();
  const rec = (id) => (store[id] ||= { explored: [], runs: 0 });
  const totalOptions = (sc) => Object.values(sc.nodes).reduce((n, node) => n + node.options.length, 0);
  const exploredCount = (sc) => rec(sc.id).explored.length;
  const isExplored = (sc, nodeId, i) => rec(sc.id).explored.includes(`${nodeId}:${i}`);
  const stepsOf = (sc) => Math.max(...Object.values(sc.nodes).map((n) => n.step));

  // ---------- peças e avatares ----------
  const pieceCache = {};
  function piece(color) {
    if (pieceCache[color]) return pieceCache[color];
    if (!window.Scene3D) return (pieceCache[color] = `<span class="sim-flat" style="background:${color}"></span>`);
    const p = { x: 0, y: 0, s: 84, rx: 18, knobs: [[96, 42, 15], [42, -12, 13]], top: [Scene3D.mix(color, '#ffffff', 0.5), color], side: [Scene3D.mix(color, '#000000', 0.42), Scene3D.mix(color, '#000000', 0.8)], depth: 11, lift: 12, rim: 0.5 };
    return (pieceCache[color] = `<svg viewBox="-34 -22 232 150" focusable="false" aria-hidden="true"><g transform="translate(40 26)">${Scene3D.shadow(p, p.lift, 0.35)}${Scene3D.block(p)}</g></svg>`);
  }
  const who = (sc, id) => sc.cast.find((c) => c.id === id) || { name: 'Você', color: sc.color, id: 'eu' };
  const initial = (n) => n.replace(/^Prof[ªa]?\.?\s+/i, '').replace(/^Tia\s+/i, '').trim()[0] || '?';
  const avatar = (c) => `<span class="sim-av" style="--ac:${c.color}" aria-hidden="true">${esc(initial(c.name))}</span>`;

  // ---------- contextos (filtro da lista) ----------
  const CONTEXTS = [['todos', 'Todos'], ['amizade', 'Amizades'], ['escola', 'Escola'], ['familia', 'Família'], ['publico', 'Lugares públicos'], ['limites', 'Limites pessoais'], ['eventos', 'Eventos']];
  const CTX_OF = { 'conhecer-pessoa': 'amizade', 'conversa-em-grupo': 'amizade', 'pedir-ajuda-professor': 'escola', 'pedir-pausa': 'familia', 'mudanca-de-planos': 'amizade', 'atividade-em-grupo': 'escola' };
  SIM_SCENARIOS.forEach((s) => { s.ctx = s.ctx || CTX_OF[s.id] || 'amizade'; });
  let ctxFilter = 'todos';
  const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('reduce-motion') || ['calm', 'minimal'].includes(document.documentElement.getAttribute('data-comfort'));

  // ---------- estado da conversa ----------
  let S = null; // { sc, nodeId, phase: 'choose' | 'wait' | 'reaction' | 'end', thread: [], trail: [], speaker, pick }
  let waitToken = 0;

  const announce = (t) => { live.textContent = ''; setTimeout(() => { live.textContent = t; }, 30); };
  const sceneEntries = (node) => node.scene.map(([w, text]) => ({ type: 'say', who: w, text }));

  function startScenario(id, { fresh = true } = {}) {
    const sc = SIM_SCENARIOS.find((s) => s.id === id);
    if (!sc) return showPicker();
    if (fresh) { rec(id).runs++; save(store); }
    const node = sc.nodes.a;
    S = { sc, nodeId: 'a', phase: 'choose', thread: sceneEntries(node), trail: [], speaker: node.scene[node.scene.length - 1][0], pick: null };
    renderPlay(true);
  }

  // ---------- seletor de cenários ----------
  function showPicker() {
    S = null;
    const done = SIM_SCENARIOS.filter((sc) => exploredCount(sc) > 0).length;
    root.innerHTML = `
      <header class="pg-hero pg-hero--compact">
        <div class="pg-copy">
          <span class="eyebrow">Ferramenta · Prática social</span>
          <h1>Simulador de <em>situações sociais</em></h1>
          <p>Treine conversas do dia a dia num lugar seguro. Em cada cenário você escolhe como responder, vê o que pode acontecer e conhece outras possibilidades. Não existe resposta certa ou errada: pessoas se comunicam de maneiras diferentes.</p>
        </div>
        <div class="pg-side"><div class="pg-stat"><b>${done}<small>/${SIM_SCENARIOS.length}</small></b><span>cenários explorados</span></div></div>
      </header>
      <div class="sim-filter" role="group" aria-label="Filtrar situações por contexto">
        ${CONTEXTS.map(([k, label]) => { const n = k === 'todos' ? SIM_SCENARIOS.length : SIM_SCENARIOS.filter((s) => s.ctx === k).length; return n ? `<button type="button" class="sim-chip" data-ctx="${k}" aria-pressed="${k === ctxFilter}">${label} <small>${n}</small></button>` : ''; }).join('')}
      </div>
      <ul class="sim-cards" role="list">
        ${SIM_SCENARIOS.filter((sc) => ctxFilter === 'todos' || sc.ctx === ctxFilter).map((sc) => {
          const total = totalOptions(sc), n = exploredCount(sc), pct = Math.round((n / total) * 100);
          const status = n === 0 ? 'Novo' : n >= total ? 'Tudo explorado' : 'Em exploração';
          return `<li><a class="sim-card" href="#${sc.id}" style="--c:${sc.color}" aria-label="${esc(sc.title)}. ${status}.">
            <span class="sim-card-art" aria-hidden="true">${sc.cast.slice(0, 3).map((c, i) => `<span class="sim-card-pc sim-pc${i}">${piece(c.color)}</span>`).join('')}</span>
            <span class="sim-card-ic" aria-hidden="true">${ICONS[sc.icon] || ICONS.users}</span>
            <span class="sim-card-body">
              <span class="sim-card-place">${esc(sc.place)}</span>
              <strong>${esc(sc.title)}</strong>
              <span class="sim-card-intro">${esc(sc.intro)}</span>
              <span class="sim-card-meta"><span>${sc.cast.length} ${sc.cast.length === 1 ? 'personagem' : 'personagens'}</span><span>${stepsOf(sc)} momentos</span><span>~${sc.minutes} min</span></span>
              <span class="sim-card-prog"><span class="sim-bar" aria-hidden="true"><i style="width:${pct}%"></i></span><small>${status}${n ? ` · ${n} de ${total} respostas` : ''}</small></span>
            </span>
            <span class="sim-card-go">${n ? 'Continuar' : 'Começar'} ${ICONS.arrowRight || ICONS.chevronRight || '→'}</span>
          </a></li>`;
        }).join('')}
      </ul>
      <p class="sim-note">${esc('Este simulador é educativo e não substitui o acompanhamento de profissionais. Seu progresso fica salvo apenas neste navegador.')}</p>`;
    document.title = 'Simulador de situações sociais — Conect TEA';
    root.querySelectorAll('.sim-chip').forEach((b) => { b.onclick = () => { ctxFilter = b.dataset.ctx; showPicker(); root.querySelector(`.sim-chip[data-ctx="${ctxFilter}"]`)?.focus(); }; });
  }

  // ---------- cenário ----------
  function threadHtml() {
    const sc = S.sc;
    return S.thread.map((e) => {
      if (e.type === 'step') return `<div class="sim-sep" role="separator"><span>Momento ${e.n}</span></div>`;
      if (e.type === 'me') return `<div class="sim-msg me"><div class="sim-bub"><span class="sim-who">Você</span>${esc(e.text)}</div></div>`;
      const c = who(sc, e.who);
      return `<div class="sim-msg"><span class="sim-av-wrap">${avatar(c)}</span><div class="sim-bub"><span class="sim-who">${esc(c.name)}${c.role ? ` <small>· ${esc(c.role)}</small>` : ''}</span>${esc(e.text)}</div></div>`;
    }).join('') + (S.phase === 'wait' ? `<div class="sim-msg" aria-hidden="true"><span class="sim-av-wrap">${avatar(who(sc, S.speaker))}</span><div class="sim-bub sim-typing"><span></span><span></span><span></span></div></div>` : '');
  }

  function panelHtml() {
    const { sc, nodeId, phase } = S, node = sc.nodes[nodeId];
    if (phase === 'choose') {
      return `<section class="sim-panel" aria-labelledby="sim-prompt">
        <h2 id="sim-prompt" tabindex="-1">${esc(node.prompt)}</h2>
        <p class="sim-hint">Escolha uma resposta. Você pode voltar e testar outra depois.</p>
        <ol class="sim-opts" role="list">${node.options.map((o, i) => `
          <li><button type="button" class="sim-opt" data-i="${i}"><span class="sim-key" aria-hidden="true">${letters[i]}</span><span class="sim-opt-t">${esc(o.t)}</span>${isExplored(sc, nodeId, i) ? '<span class="sim-seen" title="Você já explorou esta resposta">já explorada</span>' : ''}</button></li>`).join('')}
        </ol>
      </section>`;
    }
    if (phase === 'wait') {
      return `<section class="sim-panel sim-wait" aria-busy="true"><p class="sim-hint">${esc(who(sc, S.speaker).name)} está respondendo…</p></section>`;
    }
    if (phase === 'reaction') {
      const o = node.options[S.pick], last = o.next === 'fim';
      return `<section class="sim-panel sim-fb" aria-labelledby="sim-fb-h">
        <div class="sim-fb-head"><span class="sim-tone">Tom: ${esc(o.tone)}</span><h2 id="sim-fb-h" tabindex="-1">Como isso pode ser interpretado</h2></div>
        <p class="sim-why">${esc(o.why)}</p>
        <h3 class="sim-alt-h">Outras possibilidades</h3>
        <ul class="sim-alt">${o.alt.map((a) => `<li>${esc(a)}</li>`).join('')}</ul>
        <div class="sim-actions">
          <button type="button" class="vx-btn" data-act="back">${ICONS.arrowLeft || '←'} Testar outra resposta</button>
          <button type="button" class="vx-btn vx-btn-primary" data-act="next">${last ? 'Ver fechamento' : 'Continuar'} ${ICONS.arrowRight || ICONS.chevronRight || '→'}</button>
        </div>
      </section>`;
    }
    // fechamento
    const n = exploredCount(sc), total = totalOptions(sc), pct = Math.round((n / total) * 100);
    const idx = SIM_SCENARIOS.findIndex((s) => s.id === sc.id), nextSc = SIM_SCENARIOS[(idx + 1) % SIM_SCENARIOS.length];
    return `<section class="sim-panel sim-end" aria-labelledby="sim-end-h">
      <span class="sim-tone">${esc(sc.ending.title)}</span>
      <h2 id="sim-end-h" tabindex="-1">${esc(sc.title)}</h2>
      <p class="sim-why">${esc(sc.ending.text)}</p>
      <h3 class="sim-alt-h">Para levar com você</h3>
      <ul class="sim-alt">${sc.ending.takeaways.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
      <h3 class="sim-alt-h">O caminho que você fez</h3>
      <ol class="sim-trail">${S.trail.map((t, i) => `<li><span class="sim-trail-n">${i + 1}</span><span><b>${esc(t.tone)}</b> ${esc(t.text)}</span></li>`).join('')}</ol>
      <div class="sim-explored"><span class="sim-bar" aria-hidden="true"><i style="width:${pct}%"></i></span><small>Você já explorou ${n} de ${total} respostas deste cenário. ${n < total ? 'Ainda há outros caminhos.' : 'Você viu todas as respostas.'}</small></div>
      <div class="sim-actions">
        <button type="button" class="vx-btn" data-act="restart">${ICONS.rotate || '↻'} Repetir e explorar outros caminhos</button>
        <a class="vx-btn" href="#">Escolher outro cenário</a>
        <a class="vx-btn vx-btn-primary" href="#${nextSc.id}">Próximo: ${esc(nextSc.title)} ${ICONS.arrowRight || ICONS.chevronRight || '→'}</a>
      </div>
    </section>`;
  }

  function stageHtml() {
    const sc = S.sc;
    return `<aside class="sim-stage" aria-label="Cenário">
      <div class="sim-scene" aria-hidden="true"><span class="sim-scene-place">${esc(sc.place)}</span>
        <span class="sim-scene-ic">${ICONS[sc.icon] || ICONS.users}</span></div>
      <div class="sim-cast" role="list" aria-label="Personagens">${sc.cast.map((c) => `
        <div class="sim-cast-i ${S.speaker === c.id ? 'speaking' : ''}" role="listitem" style="--ac:${c.color}">
          <span class="sim-cast-pc">${piece(c.color)}<b>${esc(initial(c.name))}</b></span>
          <span class="sim-cast-n">${esc(c.name)}</span><small>${esc(c.role)}</small>
        </div>`).join('')}</div>
      <p class="sim-intro">${esc(sc.intro)}</p>
    </aside>`;
  }

  function progressInfo() {
    const sc = S.sc, steps = stepsOf(sc), cur = S.phase === 'end' ? steps : sc.nodes[S.nodeId].step;
    const done = S.phase === 'end' ? steps : (cur - 1) + (S.phase === 'reaction' ? 1 : 0);
    return { steps, cur, pct: Math.round((done / steps) * 100), label: S.phase === 'end' ? 'Concluído' : `Momento ${cur} de ${steps}` };
  }

  function renderPlay(initial = false) {
    const sc = S.sc, p = progressInfo();
    root.innerHTML = `<div class="sim-play" style="--c:${sc.color}">
      <header class="sim-top">
        <a class="sim-back" href="#" aria-label="Voltar para a lista de cenários">${ICONS.arrowLeft || '←'}<span>Cenários</span></a>
        <div class="sim-top-t"><span class="sim-top-k">Simulador de situações sociais</span><h1>${esc(sc.title)}</h1></div>
        <div class="sim-prog" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${p.pct}" aria-label="Progresso do cenário: ${p.label}">
          <div class="sim-prog-l"><span>${p.label}</span><b>${p.pct}%</b></div>
          <span class="sim-bar sim-bar-lg"><i style="width:${p.pct}%"></i></span>
        </div>
      </header>
      <div class="sim-layout">
        ${stageHtml()}
        <div class="sim-flow">
          <div class="sim-thread" id="sim-thread">${threadHtml()}</div>
          <div id="sim-panel-wrap">${panelHtml()}</div>
        </div>
      </div>
    </div>`;
    document.title = `${sc.title} — Simulador — Conect TEA`;
    wire();
    if (initial) window.scrollTo({ top: 0 });
  }

  function focusHeading() {
    const h = root.querySelector('#sim-prompt, #sim-fb-h, #sim-end-h');
    if (h) { h.focus({ preventScroll: true }); h.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }
  }

  function choose(i) {
    if (!S || S.phase !== 'choose') return;
    const { sc, nodeId } = S, o = sc.nodes[nodeId].options[i];
    const r = rec(sc.id), k = `${nodeId}:${i}`;
    if (!r.explored.includes(k)) { r.explored.push(k); save(store); }
    S.pick = i;
    S.trail.push({ nodeId, i, tone: o.tone, text: o.t });
    S.thread.push({ type: 'me', text: o.t });
    S.speaker = o.say[0][0];
    const reveal = () => {
      S.thread.push(...o.say.map(([w, text]) => ({ type: 'say', who: w, text })));
      S.speaker = o.say[o.say.length - 1][0]; S.phase = 'reaction';
      renderPlay(); focusHeading(); announce('Resposta registrada. Veja como ela pode ser interpretada.');
    };
    if (reduceMotion()) { reveal(); return; }
    // o personagem "digita" por um instante antes de responder, como numa conversa de verdade
    S.phase = 'wait'; const my = ++waitToken;
    renderPlay(); announce(`${who(sc, S.speaker).name} está respondendo.`);
    const last = root.querySelector('#sim-thread .sim-msg:last-child'); if (last) last.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    setTimeout(() => { if (S && S.phase === 'wait' && my === waitToken) reveal(); }, 700 + Math.min(900, o.say.reduce((n, [, t]) => n + t.length, 0) * 8));
  }

  function goBack() {
    // desfaz a última escolha para testar outra resposta no mesmo momento
    const o = S.sc.nodes[S.nodeId].options[S.pick];
    S.thread.splice(S.thread.length - (1 + o.say.length), 1 + o.say.length);
    S.trail.pop(); S.pick = null; S.phase = 'choose';
    const node = S.sc.nodes[S.nodeId]; S.speaker = node.scene[node.scene.length - 1][0];
    renderPlay(); focusHeading(); announce('Escolha outra resposta.');
  }

  function goNext() {
    const o = S.sc.nodes[S.nodeId].options[S.pick];
    if (o.next === 'fim') {
      S.phase = 'end'; S.pick = null; renderPlay(); focusHeading(); announce('Cenário concluído.'); return;
    }
    const node = S.sc.nodes[o.next];
    S.nodeId = o.next; S.phase = 'choose'; S.pick = null;
    S.thread.push({ type: 'step', n: node.step }, ...sceneEntries(node));
    S.speaker = node.scene[node.scene.length - 1][0];
    renderPlay(); focusHeading(); announce(`Momento ${node.step}. ${node.prompt}`);
  }

  function wire() {
    root.querySelectorAll('.sim-opt').forEach((b) => { b.onclick = () => choose(Number(b.dataset.i)); });
    root.querySelectorAll('[data-act]').forEach((b) => {
      b.onclick = () => ({ back: goBack, next: goNext, restart: () => startScenario(S.sc.id) }[b.dataset.act])();
    });
  }

  // atalhos: A/B/C ou 1/2/3 escolhem a resposta
  document.addEventListener('keydown', (e) => {
    if (!S || S.phase !== 'choose' || e.ctrlKey || e.metaKey || e.altKey) return;
    if (/^(input|textarea|select)$/i.test((e.target.tagName || ''))) return;
    const i = '123456789'.indexOf(e.key) >= 0 ? Number(e.key) - 1 : letters.findIndex((l) => l.toLowerCase() === e.key.toLowerCase());
    if (i >= 0 && i < S.sc.nodes[S.nodeId].options.length) { e.preventDefault(); choose(i); }
  });

  function route() {
    const id = decodeURIComponent((location.hash || '').replace(/^#/, ''));
    if (id && SIM_SCENARIOS.some((s) => s.id === id)) { if (!S || S.sc.id !== id) startScenario(id); }
    else showPicker();
    if (!S || !id) window.scrollTo({ top: 0 });
  }
  window.addEventListener('hashchange', route);
  route();
})();
