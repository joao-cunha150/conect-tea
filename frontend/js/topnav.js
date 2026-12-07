// ============================================================
// Menu superior (topnav) — injetado em toda página protegida
// ============================================================
function renderTopNav(user, activePage) {
  const el = document.getElementById('topnav');
  if (!el) return;

  // Página atual: vem do parâmetro; se a página não informou (Favoritos, Histórico, Meu plano), deduz pelo endereço.
  const file = (location.pathname.split('/').pop() || '').replace('.html', '');
  // Apelidos antigos de página (meu-plano.js chama com 'plano'): normaliza para o nome do arquivo, que é o que o menu compara.
  const APELIDOS = { plano: 'meu-plano' };
  const current0 = activePage || (file.startsWith('configuracoes') ? 'configuracoes' : file);
  const current = APELIDOS[current0] || current0;
  const cls = (key) => (current === key ? 'active' : '');
  const isTools = file === 'configuracoes-ferramentas' || file === 'ferramentas' || file === 'simulador';
  document.body.classList.add('has-shell');

  // Menu lateral recolhível (só neste navegador). "rail" = trilho de ícones com dicas.
  const SB_KEY = 'conectTea:sidebar';
  // Menu recolhido (trilho) por escolha da pessoa; sem escolha, ele recolhe sozinho em telas abaixo de 1360px para dar espaço ao conteúdo.
  const SB_AUTO_W = 1360;
  const sbGet = () => { try { if (localStorage.getItem(SB_KEY) === 'rail') return 'rail'; } catch (_) { /* sem armazenamento */ } return window.innerWidth < SB_AUTO_W ? 'rail' : 'open'; };
  const sbSet = (v) => { try { localStorage.setItem(SB_KEY, v); } catch (_) { /* sem armazenamento: vale só nesta página */ } document.documentElement.setAttribute('data-sb', v); };
  document.documentElement.setAttribute('data-sb', sbGet());
  // Número de materiais ao lado de "Biblioteca": o catálogo é carregado sob demanda (js/catalog-loader.js), então vale o último
  // total guardado neste navegador; sem ele, o número aparece assim que o catálogo carregar em segundo plano.
  const totalBiblioteca = window.ConectCatalogo ? ConectCatalogo.total() : (typeof CATALOG_RESOURCES !== 'undefined' ? CATALOG_RESOURCES.length : 0);

  // "Pular para o conteúdo": primeiro item do Tab em todas as páginas com o menu (pula o menu lateral e o topo).
  // Usa o id que o <main> já tiver (ou cria um) e não duplica se a página já tiver um link desses.
  (() => {
    const main = document.querySelector('main');
    if (!main || document.querySelector('.skip-link, .ac-skip, .lp-skip')) return;
    if (!main.id) main.id = 'conteudo-principal';
    if (!main.hasAttribute('tabindex')) main.setAttribute('tabindex', '-1');   // permite receber o foco ao pular
    const pular = document.createElement('a');
    pular.className = 'skip-link';
    pular.href = '#' + main.id;
    pular.textContent = 'Pular para o conteúdo';
    pular.addEventListener('click', (ev) => { ev.preventDefault(); main.focus(); main.scrollIntoView(); });
    document.body.prepend(pular);
  })();

  el.innerHTML = `
    <aside class="sb" aria-label="Menu lateral">
      <div class="sb-top">
        <a href="painel.html" class="sb-brand" aria-label="Conect TEA, ir para o Início">${ConectBrand.lockup()}</a>
        <button class="sb-collapse" id="sb-collapse" type="button" aria-label="Recolher o menu lateral" aria-pressed="false">${ICONS.chevronLeft || '‹'}</button>
      </div>
      <nav class="sb-nav" aria-label="Navegação principal">
        <div class="sb-group">
          <a href="painel.html" class="sb-link ${cls('painel')}" data-tip="Início">${ICONS.home || ICONS.compass}<span>Início</span></a>
          <a href="explorar.html" class="sb-link ${cls('explorar')}" data-tip="Explorar">${ICONS.compass || ICONS.search}<span>Explorar</span></a>
          <a href="chat.html" class="sb-link ${cls('chat')}" data-tip="Conect IA">${ICONS.messageCircle}<span>Conect IA</span><em class="sb-n" data-count="chat" hidden></em></a>
          <a href="biblioteca.html" class="sb-link ${cls('biblioteca')}" data-tip="Biblioteca">${ICONS.bookOpen}<span>Biblioteca</span><em class="sb-n" data-count="biblioteca"${totalBiblioteca ? ` aria-label="${totalBiblioteca} materiais"` : ' hidden'}>${totalBiblioteca || ''}</em></a>
        </div>
        <details class="sb-group" data-grupo="aprender">
          <summary>Aprender${ICONS.chevronDown}</summary>
          <a href="conhecimento.html" class="sb-link ${cls('conhecimento')}" data-tip="Central de Conhecimento">${ICONS.lightbulb}<span>Central de Conhecimento</span></a>
          <a href="familias-educadores.html" class="sb-link ${cls('familias-educadores')}" data-tip="Famílias e Educadores">${ICONS.users}<span>Famílias e Educadores</span></a>
          <a href="mundo-tea.html" class="sb-link ${cls('mundo-tea')}" data-tip="Mundo TEA">${ICONS.globe || ICONS.star}<span>Mundo TEA</span></a>
        </details>
        <details class="sb-group" data-grupo="dia">
          <summary>Dia a dia${ICONS.chevronDown}</summary>
          <a href="minha-rotina.html" class="sb-link ${cls('minha-rotina')}" data-tip="Minha Rotina">${ICONS.calendarClock || ICONS.clock}<span>Minha Rotina</span></a>
          <a href="ferramentas.html" class="sb-link ${isTools ? 'active' : ''}" data-tip="Ferramentas">${ICONS.timer || ICONS.wind}<span>Ferramentas</span></a>
          <a href="meu-plano.html" class="sb-link ${cls('meu-plano')}" data-tip="Meu plano">${ICONS.target || ICONS.checkCircle}<span>Meu plano</span></a>
        </details>
        <details class="sb-group" data-grupo="meu">
          <summary>Meu espaço${ICONS.chevronDown}</summary>
          <a href="evolucao.html" class="sb-link ${cls('evolucao')}" data-tip="Minha evolução">${ICONS.trendingUp || ICONS.target}<span>Minha evolução</span></a>
          <a href="favoritos.html" class="sb-link ${cls('favoritos')}" data-tip="Favoritos">${ICONS.heart}<span>Favoritos</span><em class="sb-n" data-count="favoritos" hidden></em></a>
          <a href="historico.html" class="sb-link ${cls('historico')}" data-tip="Histórico">${ICONS.history}<span>Histórico</span></a>
        </details>
        <details class="sb-group" data-grupo="conta">
          <summary>Conta e ajuda${ICONS.chevronDown}</summary>
          <a href="configuracoes-perfil.html" class="sb-link ${current === 'configuracoes' && !isTools ? 'active' : ''}" data-tip="Configurações">${ICONS.settings || ICONS.target}<span>Configurações</span></a>
          <a href="ajuda.html" class="sb-link ${cls('ajuda')}" data-tip="Central de ajuda">${ICONS.helpCircle || ICONS.lightbulb}<span>Central de ajuda</span></a>
          <a href="opiniao.html" class="sb-link ${cls('opiniao')}" data-tip="Opinião">${ICONS.messageSquare}<span>Opinião</span></a>
          ${['admin', 'professional'].includes(user.role) ? `<a href="publicacoes.html" class="sb-link ${cls('publicacoes')}" data-tip="Minhas publicações">${ICONS.pencil}<span>Minhas publicações</span></a>` : ''}
          ${user.role === 'admin' ? `<a href="admin.html" class="sb-link ${cls('admin')}" data-tip="Administração">${ICONS.shield}<span>Administração</span></a>` : ''}
        </details>
      </nav>
      <div class="sb-foot">
        <button class="sb-crisis" id="btn-crisis-sb" type="button" data-tip="Modo crise">${ICONS.lifebuoy}<span>Modo crise</span></button>
        <a class="sb-user" href="configuracoes-perfil.html" aria-label="Meu perfil: ${escapeHtml(user.name)}" data-tip="Meu perfil">
          <span class="topnav-avatar">${avatarInnerHtml(user)}</span>
          <div><strong>${escapeHtml(user.name)}</strong><small>${escapeHtml(user.email)}</small></div>
        </a>
        <p class="sb-note">Conteúdo educativo: não substitui atendimento profissional.</p>
      </div>
    </aside>
    <header class="tb">
      <div class="tb-inner">
        <a href="painel.html" class="tb-brand" aria-label="Conect TEA, ir para o Início">${ConectBrand.lockup()}</a>
        <button class="tb-search" id="btn-global-search" type="button" aria-label="Pesquisar em todo o Conect TEA">${ICONS.search}<span>Pesquisar no Conect TEA…</span></button>
        <div class="tb-actions">
          <span class="tb-comfort" id="tb-comfort"></span>
          <div class="tb-tools">
          <button class="theme-btn" id="tb-theme" type="button" aria-label="Alternar tema claro e escuro"><span id="theme-icon"></span></button>
          <button class="icon-btn notification-nav-btn" id="btn-notifications" aria-label="Notificações">${ICONS.bell || ICONS.lightbulb}<span class="notification-dot" id="notification-dot"></span></button>
          <a class="icon-btn tb-help" id="btn-help" href="ajuda.html" aria-label="Central de ajuda" title="Central de ajuda">${ICONS.helpCircle || ICONS.lightbulb}</a>
          <button class="icon-btn tb-crisis" id="btn-crisis" aria-label="Modo crise">${ICONS.lifebuoy}</button>
          </div>
          <div class="topnav-profile">
            <button class="topnav-avatar-btn" id="btn-profile-menu">
              <div class="topnav-avatar">${avatarInnerHtml(user)}</div>${ICONS.chevronDown}
            </button>
            <div class="topnav-dropdown" id="profile-dropdown" style="display:none">
              <div class="topnav-dropdown-head"><strong>${escapeHtml(user.name)}</strong><span>${escapeHtml(user.email)}</span></div>
              <button id="menu-perfil">${ICONS.user} Meu perfil</button>
              <button id="menu-plano">${ICONS.target || ICONS.checkCircle} Meu plano</button>
              <button id="menu-favoritos">${ICONS.heart} Favoritos</button>
              <button id="menu-historico">${ICONS.history} Histórico</button>
              <button id="menu-ferramentas">${ICONS.timer || ICONS.wind} Ferramentas</button>
              ${user.role === 'admin' ? `<button id="menu-admin">${ICONS.shield} Painel Admin</button>` : ''}
              <div class="dd-comfort"><span>Conforto sensorial</span><div id="dd-comfort"></div></div>
              <button id="menu-tema" type="button">${ICONS.sun} Alternar tema claro / escuro</button>
              <button id="menu-logout" class="danger">${ICONS.logout} Sair</button>
            </div>
          </div>
        </div>
      </div>
    </header>
    <nav class="mobile-bottom-nav" aria-label="Navegação principal">
      <a href="painel.html" class="${cls('painel')}" ${current === 'painel' ? 'aria-current="page"' : ''}>${ICONS.home || ICONS.compass}<small>Início</small></a>
      <a href="explorar.html" class="${cls('explorar')}" ${current === 'explorar' ? 'aria-current="page"' : ''}>${ICONS.compass || ICONS.search}<small>Explorar</small></a>
      <a href="chat.html" class="mb-ai ${cls('chat')}" aria-label="Chat com IA" ${current === 'chat' ? 'aria-current="page"' : ''}>${ICONS.messageCircle}</a>
      <a href="biblioteca.html" class="${cls('biblioteca')}" ${current === 'biblioteca' ? 'aria-current="page"' : ''}>${ICONS.bookOpen}<small>Biblioteca</small></a>
      <button type="button" class="mb-more ${['painel', 'explorar', 'biblioteca', 'chat'].includes(current) ? '' : 'active'}" id="mb-more" aria-haspopup="dialog" aria-expanded="false" aria-controls="mb-sheet">${ICONS.menu || ICONS.settings}<small>Mais</small></button>
    </nav>
    <div class="mb-sheet" id="mb-sheet" role="dialog" aria-modal="true" aria-label="Mais opções" hidden>
      <div class="mb-scrim" data-sheet-close></div>
      <div class="mb-card"><span class="mb-grab" aria-hidden="true"></span>
        <div class="mb-grid">
          <p class="mb-sec">Aprender</p>
          <a href="conhecimento.html" class="${cls('conhecimento')}">${ICONS.lightbulb}<span>Conhecimento</span></a>
          <a href="familias-educadores.html" class="${cls('familias-educadores')}">${ICONS.users}<span>Famílias e Educadores</span></a>
          <a href="mundo-tea.html" class="${cls('mundo-tea')}">${ICONS.globe || ICONS.star}<span>Mundo TEA</span></a>
          <p class="mb-sec">Dia a dia</p>
          <a href="minha-rotina.html" class="${cls('minha-rotina')}">${ICONS.calendarClock || ICONS.clock}<span>Minha Rotina</span></a>
          <a href="ferramentas.html" class="${isTools ? 'active' : ''}">${ICONS.timer || ICONS.wind}<span>Ferramentas</span></a>
          <a href="meu-plano.html" class="${cls('meu-plano')}">${ICONS.target || ICONS.checkCircle}<span>Meu plano</span></a>
          <p class="mb-sec">Meu espaço</p>
          <a href="favoritos.html" class="${cls('favoritos')}">${ICONS.heart}<span>Favoritos</span></a>
          <a href="historico.html" class="${cls('historico')}">${ICONS.history}<span>Histórico</span></a>
          <a href="evolucao.html" class="${cls('evolucao')}">${ICONS.trendingUp || ICONS.target}<span>Minha evolução</span></a>
          <p class="mb-sec">Conta</p>
          <a href="configuracoes-perfil.html" class="${current === 'configuracoes' && !isTools ? 'active' : ''}">${ICONS.settings || ICONS.target}<span>Configurações</span></a>
          ${['admin', 'professional'].includes(user.role) ? `<a href="publicacoes.html" class="${cls('publicacoes')}">${ICONS.pencil}<span>Minhas publicações</span></a>` : ''}
          ${user.role === 'admin' ? `<a href="admin.html" class="${cls('admin')}">${ICONS.shield}<span>Administração</span></a>` : ''}
          <button type="button" class="mb-sos" id="btn-crisis-sheet">${ICONS.lifebuoy}<span>Modo crise</span></button>
        </div>
        <button type="button" class="mb-close" data-sheet-close>Fechar</button>
      </div>
    </div>`;

  // ----- Acolhida 2: cada item do menu leva a cor do seu módulo (css/ui.css, [data-mod]) -----
  const MOD_DO_LINK = { 'painel.html': 'inicio', 'explorar.html': 'saber', 'chat.html': 'comunica', 'biblioteca.html': 'saber',
    'conhecimento.html': 'saber', 'familias-educadores.html': 'cotidiano', 'mundo-tea.html': 'brincar',
    'minha-rotina.html': 'rotina', 'ferramentas.html': 'rotina', 'meu-plano.html': 'rotina', 'evolucao.html': 'rotina' };
  el.querySelectorAll('.sb-link').forEach((a) => {
    a.dataset.mod = MOD_DO_LINK[a.getAttribute('href')] || 'neutro';
    const svg = a.querySelector(':scope > svg');
    if (svg) { const i = document.createElement('i'); i.className = 'sb-ic'; i.setAttribute('aria-hidden', 'true'); svg.replaceWith(i); i.appendChild(svg); }
  });
  // Contexto no topo ("Aprender › Central de Conhecimento"): só visual; o título da página continua sendo o h1.
  const ativo = el.querySelector('.sb-link.active');
  if (ativo) {
    const grupo = ativo.closest('details.sb-group');
    const secao = grupo ? (grupo.querySelector('summary').textContent || '').trim() : 'Conect TEA';
    const ctx = document.createElement('div'); ctx.className = 'tb-ctx'; ctx.setAttribute('aria-hidden', 'true'); ctx.dataset.mod = ativo.dataset.mod;
    ctx.innerHTML = `<i class="tb-ctx-ic">${ativo.querySelector('svg') ? ativo.querySelector('svg').outerHTML : ''}</i><span><small>${escapeHtml(secao)}</small><b>${escapeHtml(ativo.querySelector('span').textContent)}</b></span>`;
    el.querySelector('.tb-inner').insertBefore(ctx, el.querySelector('.tb-search'));
  }
  // Cabeçalho de página padrão: ícone do módulo ao lado do título (as páginas montam o cabeçalho depois, por isso o observador).
  const iconeDaPagina = ativo && ativo.querySelector('svg') ? ativo.querySelector('svg').outerHTML : '';
  const decorarCabecalhos = () => {
    document.querySelectorAll('.pg-hero:not([data-ph]), .bb-hero:not([data-ph]), .ct-head:not([data-ph])').forEach((h) => {
      h.dataset.ph = '1';
      const alvo = h.querySelector('.pg-copy, .bb-hero-copy') || h.firstElementChild;
      if (!iconeDaPagina || !alvo) return;
      const ic = document.createElement('span'); ic.className = 'ph-ic'; ic.setAttribute('aria-hidden', 'true'); ic.innerHTML = iconeDaPagina;
      alvo.prepend(ic); h.classList.add('has-ph-ic');
    });
  };
  decorarCabecalhos();
  const mainEl = document.querySelector('main');
  if (mainEl && 'MutationObserver' in window) new MutationObserver(decorarCabecalhos).observe(mainEl, { childList: true, subtree: true });

  // ----- identidade visual: cor e ilustração do módulo da página (css/identidade.css, body[data-modulo]) -----
  const MODULOS = { biblioteca: 'saber', conhecimento: 'saber', artigo: 'saber', explorar: 'saber', 'familias-educadores': 'cotidiano',
    chat: 'comunica', 'mundo-tea': 'brincar', simulador: 'brincar', 'minha-rotina': 'rotina', 'meu-plano': 'rotina', evolucao: 'rotina' };
  if (!document.body.dataset.modulo) { const m = isTools ? 'rotina' : MODULOS[current]; if (m) document.body.dataset.modulo = m; }
  const marcarRolagem = () => document.body.classList.toggle('scrolled', window.scrollY > 4);
  window.addEventListener('scroll', marcarRolagem, { passive: true }); marcarRolagem();

  // ----- grupos do menu lateral: lembra o que a pessoa abriu/fechou; o grupo da página atual sempre abre -----
  const GR_KEY = 'conectTea:sbGrupos';
  let grupos = {}; try { grupos = JSON.parse(localStorage.getItem(GR_KEY) || '{}') || {}; } catch (_) { grupos = {}; }
  const ABERTOS_PADRAO = { aprender: true, dia: true, meu: false, conta: false };
  const railAgora = () => document.documentElement.getAttribute('data-sb') === 'rail';
  document.querySelectorAll('.sb details.sb-group').forEach((d) => {
    const g = d.dataset.grupo;
    d.open = railAgora() || !!d.querySelector('.sb-link.active') || (g in grupos ? grupos[g] : ABERTOS_PADRAO[g]);
    d.addEventListener('toggle', () => {
      if (railAgora()) return;
      grupos[g] = d.open; try { localStorage.setItem(GR_KEY, JSON.stringify(grupos)); } catch (_) { /* só nesta página */ }
    });
  });
  const gruposNoTrilho = () => document.querySelectorAll('.sb details.sb-group').forEach((d) => {
    if (railAgora()) d.open = true; else d.open = !!d.querySelector('.sb-link.active') || (d.dataset.grupo in grupos ? grupos[d.dataset.grupo] : ABERTOS_PADRAO[d.dataset.grupo]);
  });

  // ----- menu lateral: recolher/expandir e dicas no modo trilho -----
  const sbBtn = document.getElementById('sb-collapse');
  const sbSync = () => {
    const rail = document.documentElement.getAttribute('data-sb') === 'rail';
    sbBtn.setAttribute('aria-pressed', rail ? 'true' : 'false');
    sbBtn.setAttribute('aria-label', rail ? 'Expandir o menu lateral' : 'Recolher o menu lateral');
    sbBtn.innerHTML = rail ? (ICONS.chevronRight || '›') : (ICONS.chevronLeft || '‹');
    document.querySelectorAll('.sb [data-tip]').forEach((a) => { rail ? a.setAttribute('aria-label', a.dataset.tip) : a.removeAttribute('aria-label'); });
    const me = document.querySelector('.sb-user'); if (me) me.setAttribute('aria-label', `Meu perfil: ${user.name}`);
    gruposNoTrilho();
  };
  let sbRz; window.addEventListener('resize', () => { clearTimeout(sbRz); sbRz = setTimeout(() => { const want = sbGet(); if (document.documentElement.getAttribute('data-sb') !== want) { document.documentElement.setAttribute('data-sb', want); sbSync(); } }, 150); });
  sbBtn.onclick = () => { sbSet(document.documentElement.getAttribute('data-sb') === 'rail' ? 'open' : 'rail'); sbSync(); hideTip(); };
  let tipEl = null;
  function showTip(a) {
    if (document.documentElement.getAttribute('data-sb') !== 'rail' || window.innerWidth < 1024) return;
    if (!tipEl) { tipEl = document.createElement('div'); tipEl.className = 'sb-tip'; tipEl.setAttribute('aria-hidden', 'true'); document.body.appendChild(tipEl); }
    const n = a.querySelector('.sb-n:not([hidden])');
    tipEl.textContent = a.dataset.tip + (n ? ` · ${n.textContent}` : '');
    const r = a.getBoundingClientRect(); tipEl.style.left = `${r.right + 14}px`; tipEl.style.top = `${r.top + r.height / 2}px`; tipEl.classList.add('on');
  }
  function hideTip() { if (tipEl) tipEl.classList.remove('on'); }
  document.querySelectorAll('.sb [data-tip]').forEach((a) => {
    a.addEventListener('mouseenter', () => showTip(a)); a.addEventListener('focus', () => showTip(a));
    a.addEventListener('mouseleave', hideTip); a.addEventListener('blur', hideTip);
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') hideTip(); });
  sbSync();

  // ----- celular: folha "Mais" (diálogo com foco preso, Esc e toque fora fecham) -----
  const sheet = document.getElementById('mb-sheet'), moreBtn = document.getElementById('mb-more');
  const sheetItems = () => [...sheet.querySelectorAll('a, button')].filter((x) => !x.hidden);
  function closeSheet() { if (sheet.hidden) return; sheet.hidden = true; moreBtn.setAttribute('aria-expanded', 'false'); document.body.classList.remove('mb-open'); moreBtn.focus(); }
  function openSheet() { sheet.hidden = false; moreBtn.setAttribute('aria-expanded', 'true'); document.body.classList.add('mb-open'); const f = sheetItems()[0]; if (f) f.focus(); }
  moreBtn.onclick = () => (sheet.hidden ? openSheet() : closeSheet());
  sheet.addEventListener('click', (e) => { if (e.target.closest('[data-sheet-close]')) closeSheet(); });
  sheet.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { e.stopPropagation(); closeSheet(); return; }
    if (e.key !== 'Tab') return;
    const its = sheetItems(); if (!its.length) return;
    const first = its[0], last = its[its.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
  window.addEventListener('resize', () => { if (window.innerWidth >= 1024) closeSheet(); });

  function closeExperienceOverlays() {
    document.querySelectorAll('.experience-overlay').forEach((n) => n.remove());
  }

  async function openGlobalSearch() {
    closeExperienceOverlays();
    const overlay = document.createElement('div');
    overlay.className = 'experience-overlay';
    overlay.innerHTML = `<div class="experience-modal global-search-modal">
      <div class="experience-modal-head"><div><span class="eyebrow">PESQUISA GLOBAL</span><h3>Encontre qualquer coisa</h3></div><button class="icon-btn" data-close>${ICONS.x || '×'}</button></div>
      <div class="global-search-box">${ICONS.search}<input id="global-search-input" placeholder="Ex.: comunicação, rotina, direitos..." autocomplete="off"></div>
      <div class="global-search-results" id="global-search-results"><div class="search-empty">Digite pelo menos 2 letras para pesquisar.</div></div>
    </div>`;
    document.body.appendChild(overlay);
    overlay.querySelector('[data-close]').onclick = closeExperienceOverlays;
    overlay.onclick = (e) => { if (e.target === overlay) closeExperienceOverlays(); };
    const input = overlay.querySelector('#global-search-input');
    const results = overlay.querySelector('#global-search-results');
    input.focus();
    input.oninput = async () => {
      const q = input.value.trim();
      if (q.length < 2) { results.innerHTML = '<div class="search-empty">Digite pelo menos 2 letras para pesquisar.</div>'; return; }
      try {
        const data = await api.get('/resources?limit=100&search=' + encodeURIComponent(q));
        const pages = [
          ['Meu plano','Defina objetivos e acompanhe seu progresso','meu-plano.html',ICONS.checkCircle],
          ['Simulador de situações sociais','Pratique conversas do dia a dia, sem certo ou errado','simulador.html',ICONS.users],
          ['Mundo TEA','Histórias interativas com personagens e situações do dia a dia','mundo-tea.html',ICONS.globe || ICONS.star],
          ['Minha Rotina','Rotina visual: atividades do dia em cartões, com horário, ícone e progresso','minha-rotina.html',ICONS.calendarClock || ICONS.clock],
          ['Central de Conhecimento','15 temas sobre autismo em linguagem simples, com fontes confiáveis','conhecimento.html',ICONS.lightbulb],
          ['Como agir no dia a dia','Guias da Central de Conhecimento: sobrecarga, escola, festas, consultas e mais','conhecimento.html?grupo=guias',ICONS.puzzlePiece || ICONS.compass],
          ['Famílias e Educadores','Orientações para apoiar sem tirar a autonomia, inclusão na escola e perguntas frequentes','familias-educadores.html',ICONS.users],
          ['Cartões de comunicação','Frases prontas para mostrar ou ouvir quando falar é difícil','configuracoes-ferramentas.html?modo=comunicacao',ICONS.messageSquare || ICONS.messageCircle],
          ['Central de ferramentas','Respiração, foco, checklist, agenda e simulador','ferramentas.html',ICONS.timer || ICONS.wind],
          ['Explorar','Descubra conteúdos, ferramentas e jornadas','explorar.html',ICONS.compass || ICONS.search],
          ['Respiração guiada','Ferramenta de regulação','configuracoes-ferramentas.html?modo=respiracao',ICONS.wind],
          ['Modo crise','Interface de baixo estímulo','configuracoes-ferramentas.html?modo=crise',ICONS.lifebuoy],
          ['Checklist','Organize tarefas em etapas','configuracoes-ferramentas.html?modo=checklist',ICONS.listChecks],
          ['Agenda e lembretes','Antecipe mudanças e compromissos','configuracoes-ferramentas.html?modo=agenda',ICONS.calendarClock],
          ['Como estou','Termômetro pessoal para perceber como você está','configuracoes-ferramentas.html?modo=estou',ICONS.heart],
          ['Cartões de comunicação','Frases para mostrar ou falar em voz alta','configuracoes-ferramentas.html?modo=comunicacao',ICONS.messageCircle],
          ['Agora e depois','Uma etapa de cada vez, na sua ordem','configuracoes-ferramentas.html?modo=agora',ICONS.clock],
          ['Modo foco','Disco de tempo para se concentrar','configuracoes-ferramentas.html?modo=foco',ICONS.timer],
        ].filter(x => foldQ(x[0]+' '+x[1]).includes(foldQ(q)));
        // temas e guias "Como agir" da Central de Conhecimento (arquivos carregados só quando a busca é usada)
        await carregarConteudosBusca();
        const conteudos = [
          ...(window.ConectConhecimento ? ConectConhecimento.buscar(q).slice(0, 4).map((t) => [t.titulo, t.resumo, 'conhecimento.html#tema/' + t.id, ICONS.lightbulb, 'tema']) : []),
          ...(window.ConectSituacoes ? ConectSituacoes.buscar(q).slice(0, 4).map((s) => [s.titulo, s.resumo, 'conhecimento.html#guia/' + s.id, ICONS.puzzlePiece || ICONS.compass, 'como agir']) : []),
        ];
        const conteudoHtml = conteudos.map(t => `<a class="global-result" href="${t[2]}"><span class="result-icon">${t[3]}</span><span><strong>${escapeHtml(t[0])}</strong><small>${escapeHtml(t[1])}</small></span><span class="result-kind">${t[4]}</span></a>`).join('');
        const resourceHtml = (data.resources || []).slice(0,8).map(r => `<a class="global-result" href="artigo.html?id=${r.id}"><span class="result-icon">${ICONS.bookOpen}</span><span><strong>${escapeHtml(r.title)}</strong><small>${escapeHtml(r.summary || 'Recurso da Biblioteca')}</small></span><span class="result-kind">${escapeHtml(r.type || 'recurso')}</span></a>`).join('');
        const pageHtml = pages.map(t => `<a class="global-result" href="${t[2]}"><span class="result-icon">${t[3]}</span><span><strong>${t[0]}</strong><small>${t[1]}</small></span><span class="result-kind">atalho</span></a>`).join('');
        if (input.value.trim() !== q) return;   // a pessoa já digitou outra coisa
        results.innerHTML = conteudoHtml + resourceHtml + pageHtml || '<div class="search-empty">Nenhum resultado encontrado.</div>';
      } catch (e) { results.innerHTML = '<div class="search-empty">Não foi possível pesquisar agora.</div>'; }
    };
  }

  // Busca global: ignora acentos e maiúsculas.
  function foldQ(s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }
  // Carrega (uma vez) os conteúdos da Central e das Situações para a busca global, sem pesar nas outras páginas.
  let promessaConteudos = null;
  function carregarConteudosBusca() {
    if (window.ConectConhecimento && window.ConectSituacoes) return Promise.resolve();
    promessaConteudos ||= Promise.all(['js/conhecimento-dados.js?v=1', 'js/situacoes-dados.js?v=1'].map((src) => new Promise((ok) => {
      const el = document.createElement('script'); el.src = src; el.onload = ok; el.onerror = ok; document.head.appendChild(el);
    })));
    return promessaConteudos;
  }

  // Sugestão do dia (js/daily-notifications.js): uma por dia, de tipos diferentes, usando os temas do Meu plano e materiais reais da Biblioteca.
  function notificationItems() {
    const read = readIds();
    const goals = typeof ConectExperience !== 'undefined' ? ConectExperience.getGoals() : [];
    const interests = typeof ConectMe !== 'undefined' ? ConectMe.goalsFor(ConectMe.cachedProfile()) : [];   // interesses dos Primeiros passos
    const items = typeof ConectDaily !== 'undefined' ? ConectDaily.items(user, goals, interests) : [];
    return items.map((i) => ({ ...i, icon: ICONS[{ organizacao: 'listChecks', biblioteca: 'bookOpen', comunicacao: 'messageCircle', pausa: 'wind', curiosidade: 'lightbulb', conquista: 'checkCircle', ferramenta: 'sparkles' }[i.kind]] || ICONS.lightbulb, title: escapeHtml(i.title), text: escapeHtml(i.text), read: read.includes(i.id) }));
  }

  // "Lida" = cache local POR USUÁRIO (chave com o id) + cópia no banco (API real). Se o servidor falhar,
  // o cache local continua valendo e é reenviado na próxima página que o usuário abrir.
  const readKey = `conectTea:readNotifications:${user.id}`;
  const readIds = () => { try { const v = JSON.parse(localStorage.getItem(readKey) || '[]'); return Array.isArray(v) ? v : []; } catch (_) { return []; } };
  const saveIds = (ids) => localStorage.setItem(readKey, JSON.stringify([...new Set(ids)]));
  const inDemo = typeof DEMO_MODE !== 'undefined' && DEMO_MODE;
  function persistRead(ids) {
    if (inDemo || !ids.length || typeof apiFetch !== 'function') return;
    // keepalive: a gravação não é cancelada se a página navegar logo em seguida (clique numa notificação com link)
    apiFetch('/notifications/read', { method: 'POST', body: JSON.stringify({ ids }), keepalive: true }).catch(() => {});
  }
  async function syncFromServer() {
    if (inDemo) return;
    try {
      const data = await api.get('/notifications');
      const local = readIds(); const server = Array.isArray(data.read) ? data.read : [];
      saveIds([...local, ...server]);
      if (data.persisted) persistRead(local.filter((id) => !server.includes(id))); // reenvia o que só existia no navegador
      const p = data.prefs || {};
      if (typeof p.internalNotifications === 'boolean') localStorage.setItem('conectTea:internalNotifications', p.internalNotifications ? '1' : '0');
      if (typeof p.dailyTips === 'boolean') localStorage.setItem('conectTea:dailyTips', p.dailyTips ? '1' : '0');
      if (typeof p.highContrast === 'boolean') {
        localStorage.setItem('conectTea:highContrast', p.highContrast ? '1' : '0');
        document.documentElement.classList.toggle('high-contrast', p.highContrast);
      }
      syncNotificationDot();
      const now = readIds();
      document.querySelectorAll('.notification-item').forEach((el) => el.classList.toggle('read', now.includes(el.dataset.notification)));
      refreshMarkAll();
    } catch (_) { /* sem servidor ou sem migração: segue com o cache local */ }
  }
  // O botão "Marcar todas" mostra quantas faltam e se desativa quando não há mais nenhuma.
  function refreshMarkAll() {
    const btn = document.getElementById('mark-all-read');
    if (!btn) return;
    const left = document.querySelectorAll('.notification-item:not(.read)').length;
    btn.disabled = left === 0;
    btn.textContent = left === 0 ? 'Todas as notificações estão lidas ✓' : `Marcar todas como lidas (${left})`;
  }

  function syncNotificationDot() {
    const dot = document.getElementById('notification-dot');
    if (!dot) return;
    const enabled = localStorage.getItem('conectTea:internalNotifications') !== '0';
    dot.style.display = enabled && notificationItems().some(n=>!n.read) ? 'block' : 'none';
  }

  function openNotifications(jaCarregou) {
    // Sugestão do dia de material da Biblioteca: se faltar o catálogo, carrega antes de abrir (uma vez; se falhar, abre sem ele).
    if (jaCarregou !== true && window.ConectCatalogo && !ConectCatalogo.pronto() && typeof ConectDaily !== 'undefined' && ConectDaily.precisaCatalogo && ConectDaily.precisaCatalogo(user)) {
      ConectCatalogo.carregar().catch(() => {}).then(() => openNotifications(true));
      return;
    }
    closeExperienceOverlays();
    const items = notificationItems();
    const overlay = document.createElement('div');
    overlay.className = 'experience-overlay';
    overlay.innerHTML = `<div class="experience-modal notification-modal">
      <div class="experience-modal-head"><div><span class="eyebrow">CENTRAL</span><h3>Notificações</h3></div><button class="icon-btn" data-close>${ICONS.x || '×'}</button></div>
      <div class="notification-list">${!items.length ? '<p class="notification-empty">As sugestões do dia estão desativadas. Você pode ligá-las em Configurações &gt; Preferências.</p>' : ''}${items.map(n=>`<button class="notification-item ${n.read?'read':''}" data-notification="${n.id}" data-href="${n.href || ''}"><span class="notification-icon">${n.icon}</span><span><strong>${n.title}</strong><small>${n.text}</small><em>${n.when}</em></span></button>`).join('')}</div>
      <button class="btn btn-ghost btn-block" id="mark-all-read">Marcar todas como lidas</button>
    </div>`;
    document.body.appendChild(overlay);
    overlay.querySelector('[data-close]').onclick = closeExperienceOverlays;
    overlay.onclick = (e) => { if (e.target === overlay) closeExperienceOverlays(); };
    overlay.querySelectorAll('[data-notification]').forEach(btn => btn.onclick = () => {
      const id = btn.dataset.notification;
      saveIds([...readIds(), id]); persistRead([id]);
      btn.classList.add('read'); syncNotificationDot(); refreshMarkAll();
      if (btn.dataset.href) location.href = btn.dataset.href;
    });
    overlay.querySelector('#mark-all-read').onclick = () => {
      const all = items.map(i=>i.id);
      saveIds([...readIds(), ...all]); persistRead(all);
      overlay.querySelectorAll('.notification-item').forEach(i=>i.classList.add('read')); syncNotificationDot(); refreshMarkAll();
      if (typeof showDemoToast === 'function') showDemoToast('Notificações marcadas como lidas.');
    };
    refreshMarkAll();
    syncFromServer(); // traz o que foi lido em outro navegador/aparelho e atualiza a lista aberta
  }

  document.getElementById('btn-global-search').onclick = openGlobalSearch;
  // Atalho de teclado da pesquisa (a barra mostra "Ctrl K")
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && String(e.key).toLowerCase() === 'k') { e.preventDefault(); if (!document.querySelector('.global-search-modal')) openGlobalSearch(); }
  });
  // Tema claro/escuro e conforto sensorial (mesmos controles da landing; guardados só neste navegador)
  const themeNow = () => (document.documentElement.getAttribute('data-theme') === 'light' ? ICONS.moon : ICONS.sun);
  const themeIconEl = document.getElementById('theme-icon'); if (themeIconEl) themeIconEl.innerHTML = themeNow();
  const tbTheme = document.getElementById('tb-theme'); if (tbTheme) tbTheme.onclick = () => { if (typeof toggleTheme === 'function') toggleTheme(); };
  const menuTema = document.getElementById('menu-tema'); if (menuTema) menuTema.onclick = (e) => { e.stopPropagation(); if (typeof toggleTheme === 'function') toggleTheme(); };
  if (window.ConectComfort) { ConectComfort.mount(document.getElementById('tb-comfort')); ConectComfort.mount(document.getElementById('dd-comfort')); }
  document.getElementById('btn-notifications').onclick = openNotifications;
  window.addEventListener('conect:notif-pref', syncNotificationDot); // a tela de Preferências avisa quando o usuário liga/desliga
  syncNotificationDot();
  syncFromServer();
  // Catálogo em segundo plano, só se fizer falta (total do menu desconhecido ou sugestão do dia ainda não calculada).
  if (window.ConectCatalogo && !ConectCatalogo.pronto() && (!ConectCatalogo.total() || (typeof ConectDaily !== 'undefined' && ConectDaily.precisaCatalogo && ConectDaily.precisaCatalogo(user)))) {
    ConectCatalogo.quandoOcioso(() => ConectCatalogo.carregar().then(syncNotificationDot).catch(() => {}));
  }
  // ajuda: leva à categoria da página em que a pessoa está
  const helpBtn = document.getElementById('btn-help');
  if (helpBtn) helpBtn.href = 'ajuda.html?de=' + encodeURIComponent(location.pathname.split('/').pop() + location.search);
  if (typeof ConectMe !== 'undefined') {
    ConectMe.syncAccess();            // espaçamentos e leitura simplificada salvos na conta valem em qualquer aparelho
    ConectMe.ensureOnboarding();      // conta recém-criada: leva aos Primeiros passos (dá para pular)
  }

  const goCrisis = () => { location.href = 'configuracoes-ferramentas.html?modo=crise'; };
  document.getElementById('btn-crisis').onclick = goCrisis;
  document.getElementById('btn-crisis-sb').onclick = goCrisis;
  document.getElementById('btn-crisis-sheet').onclick = goCrisis;
  const menuBtn = document.getElementById('btn-profile-menu');
  const dropdown = document.getElementById('profile-dropdown');
  menuBtn.onclick = (e) => { e.stopPropagation(); dropdown.style.display = dropdown.style.display === 'none' ? 'flex' : 'none'; };
  document.addEventListener('click', () => { dropdown.style.display = 'none'; });

  document.getElementById('menu-perfil').onclick = () => location.href = 'configuracoes-perfil.html';
  document.getElementById('menu-plano').onclick = () => location.href = 'meu-plano.html';
  document.getElementById('menu-favoritos').onclick = () => location.href = 'favoritos.html';
  document.getElementById('menu-historico').onclick = () => location.href = 'historico.html';
  document.getElementById('menu-ferramentas').onclick = () => location.href = 'ferramentas.html';
  document.getElementById('menu-logout').onclick = logout;
  const adminBtn = document.getElementById('menu-admin');
  if (adminBtn) adminBtn.onclick = () => location.href = 'admin.html';
}
