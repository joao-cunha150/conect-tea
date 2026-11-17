// ============================================================
// Menu superior (topnav) — injetado em toda página protegida
// ============================================================
function renderTopNav(user, activePage) {
  const el = document.getElementById('topnav');
  if (!el) return;

  // Página atual: vem do parâmetro; se a página não informou (Favoritos, Histórico, Meu plano), deduz pelo endereço.
  const file = (location.pathname.split('/').pop() || '').replace('.html', '');
  const current = activePage || (file.startsWith('configuracoes') ? 'configuracoes' : file);
  const cls = (key) => (current === key ? 'active' : '');
  const isTools = file === 'configuracoes-ferramentas';
  document.body.classList.add('has-shell');

  el.innerHTML = `
    <aside class="sb" aria-label="Menu lateral">
      <a href="painel.html" class="sb-brand">${ICONS.logoPuzzle}<span>CONECT <b>TEA</b></span></a>
      <nav aria-label="Navegação principal">
        <div class="sb-group">
          <span>Principal</span>
          <a href="painel.html" class="sb-link ${cls('painel')}">${ICONS.home || ICONS.compass}<span>Início</span></a>
          <a href="explorar.html" class="sb-link ${cls('explorar')}">${ICONS.compass || ICONS.search}<span>Explorar</span></a>
          <a href="biblioteca.html" class="sb-link ${cls('biblioteca')}">${ICONS.bookOpen}<span>Biblioteca</span></a>
          <a href="chat.html" class="sb-link ${cls('chat')}">${ICONS.messageCircle}<span>Chat com IA</span></a>
        </div>
        <div class="sb-group">
          <span>Meu espaço</span>
          <a href="meu-plano.html" class="sb-link ${cls('meu-plano')}">${ICONS.target || ICONS.checkCircle}<span>Meu plano</span></a>
          <a href="favoritos.html" class="sb-link ${cls('favoritos')}">${ICONS.heart}<span>Favoritos</span></a>
          <a href="historico.html" class="sb-link ${cls('historico')}">${ICONS.history}<span>Histórico</span></a>
          <a href="configuracoes-ferramentas.html" class="sb-link ${isTools ? 'active' : ''}">${ICONS.timer || ICONS.wind}<span>Ferramentas</span></a>
        </div>
        <div class="sb-group">
          <span>Conta</span>
          <a href="configuracoes-perfil.html" class="sb-link ${current === 'configuracoes' && !isTools ? 'active' : ''}">${ICONS.settings || ICONS.target}<span>Configurações</span></a>
          ${user.role === 'admin' ? `<a href="admin.html" class="sb-link ${cls('admin')}">${ICONS.shield}<span>Administração</span></a>` : ''}
        </div>
      </nav>
      <div class="sb-foot">
        <button class="sb-crisis" id="btn-crisis-sb" type="button">${ICONS.lifebuoy}<span>Modo crise</span></button>
        <p class="sb-note">Conteúdo educativo. Não substitui avaliação, diagnóstico ou atendimento profissional.</p>
      </div>
    </aside>
    <header class="tb">
      <div class="tb-inner">
        <a href="painel.html" class="tb-brand">${ICONS.logoPuzzle}<span>CONECT <b>TEA</b></span></a>
        <button class="tb-search" id="btn-global-search" type="button" aria-label="Pesquisar em todo o Conect TEA">${ICONS.search}<span>Pesquisar no Conect TEA…</span></button>
        <div class="tb-actions">
          <button class="icon-btn notification-nav-btn" id="btn-notifications" aria-label="Notificações">${ICONS.bell || ICONS.lightbulb}<span class="notification-dot" id="notification-dot"></span></button>
          <button class="icon-btn tb-crisis" id="btn-crisis" aria-label="Modo crise">${ICONS.lifebuoy}</button>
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
              <button id="menu-logout" class="danger">${ICONS.logout} Sair</button>
            </div>
          </div>
        </div>
      </div>
    </header>
    <nav class="mobile-bottom-nav" aria-label="Navegação principal">
      <a href="painel.html" class="${cls('painel')}">${ICONS.home || ICONS.compass}<small>Início</small></a>
      <a href="explorar.html" class="${cls('explorar')}">${ICONS.compass || ICONS.search}<small>Explorar</small></a>
      <a href="biblioteca.html" class="${cls('biblioteca')}">${ICONS.bookOpen}<small>Biblioteca</small></a>
      <a href="chat.html" class="${cls('chat')}">${ICONS.messageCircle}<small>Chat</small></a>
      <a href="configuracoes-perfil.html" class="${['painel','explorar','biblioteca','chat'].includes(current) ? '' : 'active'}">${ICONS.user}<small>Perfil</small></a>
    </nav>`;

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
          ['Explorar','Descubra conteúdos, ferramentas e jornadas','explorar.html',ICONS.compass || ICONS.search],
          ['Respiração guiada','Ferramenta de regulação','configuracoes-ferramentas.html?modo=respiracao',ICONS.wind],
          ['Modo crise','Interface de baixo estímulo','configuracoes-ferramentas.html?modo=crise',ICONS.lifebuoy],
          ['Checklist','Organize tarefas em etapas','configuracoes-ferramentas.html?modo=checklist',ICONS.listChecks],
          ['Agenda e lembretes','Antecipe mudanças e compromissos','configuracoes-ferramentas.html?modo=agenda',ICONS.calendarClock],
        ].filter(x => (x[0]+' '+x[1]).toLowerCase().includes(q.toLowerCase()));
        const resourceHtml = (data.resources || []).slice(0,8).map(r => `<a class="global-result" href="artigo.html?id=${r.id}"><span class="result-icon">${ICONS.bookOpen}</span><span><strong>${escapeHtml(r.title)}</strong><small>${escapeHtml(r.summary || 'Recurso da Biblioteca')}</small></span><span class="result-kind">${escapeHtml(r.type || 'recurso')}</span></a>`).join('');
        const pageHtml = pages.map(t => `<a class="global-result" href="${t[2]}"><span class="result-icon">${t[3]}</span><span><strong>${t[0]}</strong><small>${t[1]}</small></span><span class="result-kind">atalho</span></a>`).join('');
        results.innerHTML = resourceHtml + pageHtml || '<div class="search-empty">Nenhum resultado encontrado.</div>';
      } catch (e) { results.innerHTML = '<div class="search-empty">Não foi possível pesquisar agora.</div>'; }
    };
  }

  function notificationItems() {
    const read = readIds();
    const progress = typeof ConectExperience !== 'undefined' ? ConectExperience.progress() : { percent: 0 };
    const items = [
      { id:'welcome', icon:ICONS.messageCircle, title:'Bem-vindo ao Conect TEA', text:'Explore a Biblioteca, o Chat e as ferramentas.', when:'Agora' },
      { id:'plan', icon:ICONS.checkCircle, title:'Seu plano pessoal', text: progress.percent ? `Sua jornada está em ${progress.percent}%.` : 'Escolha objetivos para criar uma jornada personalizada.', when:'Hoje', href:'meu-plano.html' },
      { id:'library', icon:ICONS.bookOpen, title:'Biblioteca disponível', text:'Use categorias e formatos para encontrar conteúdos com mais facilidade.', when:'Hoje', href:'biblioteca.html' },
      { id:'tip', icon:ICONS.lightbulb, title:'Leitura confortável', text:'Ajuste o tema, o tamanho do texto e a redução de movimento nas Preferências.', when:'Hoje', href:'configuracoes-notificacoes.html' },
    ];
    return items.map(i => ({...i, read: read.includes(i.id)}));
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

  function openNotifications() {
    closeExperienceOverlays();
    const items = notificationItems();
    const overlay = document.createElement('div');
    overlay.className = 'experience-overlay';
    overlay.innerHTML = `<div class="experience-modal notification-modal">
      <div class="experience-modal-head"><div><span class="eyebrow">CENTRAL</span><h3>Notificações</h3></div><button class="icon-btn" data-close>${ICONS.x || '×'}</button></div>
      <div class="notification-list">${items.map(n=>`<button class="notification-item ${n.read?'read':''}" data-notification="${n.id}" data-href="${n.href || ''}"><span class="notification-icon">${n.icon}</span><span><strong>${n.title}</strong><small>${n.text}</small><em>${n.when}</em></span></button>`).join('')}</div>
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
  document.getElementById('btn-notifications').onclick = openNotifications;
  window.addEventListener('conect:notif-pref', syncNotificationDot); // a tela de Preferências avisa quando o usuário liga/desliga
  syncNotificationDot();
  syncFromServer();

  const goCrisis = () => { location.href = 'configuracoes-ferramentas.html?modo=crise'; };
  document.getElementById('btn-crisis').onclick = goCrisis;
  document.getElementById('btn-crisis-sb').onclick = goCrisis;
  const menuBtn = document.getElementById('btn-profile-menu');
  const dropdown = document.getElementById('profile-dropdown');
  menuBtn.onclick = (e) => { e.stopPropagation(); dropdown.style.display = dropdown.style.display === 'none' ? 'flex' : 'none'; };
  document.addEventListener('click', () => { dropdown.style.display = 'none'; });

  document.getElementById('menu-perfil').onclick = () => location.href = 'configuracoes-perfil.html';
  document.getElementById('menu-plano').onclick = () => location.href = 'meu-plano.html';
  document.getElementById('menu-favoritos').onclick = () => location.href = 'favoritos.html';
  document.getElementById('menu-historico').onclick = () => location.href = 'historico.html';
  document.getElementById('menu-ferramentas').onclick = () => location.href = 'configuracoes-ferramentas.html';
  document.getElementById('menu-logout').onclick = logout;
  const adminBtn = document.getElementById('menu-admin');
  if (adminBtn) adminBtn.onclick = () => location.href = 'admin.html';
}
