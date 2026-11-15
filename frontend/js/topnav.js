// ============================================================
// Menu superior (topnav) — injetado em toda página protegida
// ============================================================
function renderTopNav(user, activePage) {
  const el = document.getElementById('topnav');
  if (!el) return;

  el.innerHTML = `
    <header class="topnav">
      <div class="topnav-inner">
        <a href="painel.html" class="topnav-brand">${ICONS.logoPuzzle}<span>CONECT <b>TEA</b></span></a>
        <nav class="topnav-links" aria-label="Navegação principal">
          <a href="painel.html" class="topnav-link ${activePage === 'painel' ? 'active' : ''}">${ICONS.home || ICONS.compass}<span>Início</span></a>
          <a href="explorar.html" class="topnav-link ${activePage === 'explorar' ? 'active' : ''}">${ICONS.search}<span>Explorar</span></a>
          <a href="biblioteca.html" class="topnav-link ${activePage === 'biblioteca' ? 'active' : ''}">${ICONS.bookOpen}<span>Biblioteca</span></a>
          <a href="chat.html" class="topnav-link ${activePage === 'chat' ? 'active' : ''}">${ICONS.messageCircle}<span>Chat</span></a>
          <a href="configuracoes-perfil.html" class="topnav-link ${activePage === 'configuracoes' ? 'active' : ''}">${ICONS.settings || ICONS.target}<span>Configurações</span></a>
        </nav>
        <div class="topnav-actions">
          <button class="icon-btn" id="btn-global-search" aria-label="Pesquisar em todo o Conect TEA">${ICONS.search}</button>
          <button class="icon-btn notification-nav-btn" id="btn-notifications" aria-label="Notificações">${ICONS.bell || ICONS.lightbulb}<span class="notification-dot" id="notification-dot"></span></button>
          <button class="icon-btn crisis-icon-btn" id="btn-crisis" aria-label="Modo crise">${ICONS.lifebuoy}</button>
          <div class="topnav-profile">
            <button class="topnav-avatar-btn" id="btn-profile-menu">
              <div class="topnav-avatar">${avatarInnerHtml(user)}</div>${ICONS.chevronDown}
            </button>
            <div class="topnav-dropdown" id="profile-dropdown" style="display:none">
              <div class="topnav-dropdown-head"><strong>${escapeHtml(user.name)}</strong><span>${escapeHtml(user.email)}</span></div>
              <button id="menu-perfil">${ICONS.user} Meu perfil</button>
              <button id="menu-plano">${ICONS.target || ICONS.checkCircle} Meu plano</button>
              ${user.role === 'admin' ? `<button id="menu-admin">${ICONS.shield} Painel Admin</button>` : ''}
              <button id="menu-logout" class="danger">${ICONS.logout} Sair</button>
            </div>
          </div>
        </div>
      </div>
    </header>
    <nav class="mobile-bottom-nav" aria-label="Navegação principal">
      <a href="painel.html" class="${activePage === 'painel' ? 'active' : ''}">${ICONS.home || ICONS.compass}<small>Início</small></a>
      <a href="explorar.html" class="${activePage === 'explorar' ? 'active' : ''}">${ICONS.search}<small>Explorar</small></a>
      <a href="biblioteca.html" class="${activePage === 'biblioteca' ? 'active' : ''}">${ICONS.bookOpen}<small>Biblioteca</small></a>
      <a href="chat.html" class="${activePage === 'chat' ? 'active' : ''}">${ICONS.messageCircle}<small>Chat</small></a>
      <a href="configuracoes-perfil.html" class="${activePage === 'configuracoes' ? 'active' : ''}">${ICONS.user}<small>Perfil</small></a>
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
    const read = JSON.parse(localStorage.getItem('conectTea:readNotifications') || '[]');
    const progress = typeof ConectExperience !== 'undefined' ? ConectExperience.progress() : { percent: 0 };
    const items = [
      { id:'welcome', icon:ICONS.messageCircle, title:'Bem-vindo ao Conect TEA', text:'Explore a Biblioteca, o Chat e as ferramentas.', when:'Agora' },
      { id:'plan', icon:ICONS.checkCircle, title:'Seu plano pessoal', text: progress.percent ? `Sua jornada está em ${progress.percent}%.` : 'Escolha objetivos para criar uma jornada personalizada.', when:'Hoje', href:'meu-plano.html' },
      { id:'library', icon:ICONS.bookOpen, title:'Biblioteca disponível', text:'Use categorias e formatos para encontrar conteúdos com mais facilidade.', when:'Hoje', href:'biblioteca.html' },
      { id:'tip', icon:ICONS.lightbulb, title:'Dica do dia', text:'Você pode ativar ou desativar dicas nas Configurações.', when:'Hoje', href:'configuracoes-notificacoes.html' },
    ];
    return items.map(i => ({...i, read: read.includes(i.id)}));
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
      const read = new Set(JSON.parse(localStorage.getItem('conectTea:readNotifications') || '[]'));
      read.add(btn.dataset.notification); localStorage.setItem('conectTea:readNotifications', JSON.stringify([...read]));
      btn.classList.add('read'); syncNotificationDot();
      if (btn.dataset.href) location.href = btn.dataset.href;
    });
    overlay.querySelector('#mark-all-read').onclick = () => {
      localStorage.setItem('conectTea:readNotifications', JSON.stringify(items.map(i=>i.id)));
      overlay.querySelectorAll('.notification-item').forEach(i=>i.classList.add('read')); syncNotificationDot();
      if (typeof showDemoToast === 'function') showDemoToast('Notificações marcadas como lidas.');
    };
  }

  document.getElementById('btn-global-search').onclick = openGlobalSearch;
  document.getElementById('btn-notifications').onclick = openNotifications;
  syncNotificationDot();

  document.getElementById('btn-crisis').onclick = () => location.href = 'configuracoes-ferramentas.html?modo=crise';
  const menuBtn = document.getElementById('btn-profile-menu');
  const dropdown = document.getElementById('profile-dropdown');
  menuBtn.onclick = (e) => { e.stopPropagation(); dropdown.style.display = dropdown.style.display === 'none' ? 'flex' : 'none'; };
  document.addEventListener('click', () => { dropdown.style.display = 'none'; });

  document.getElementById('menu-perfil').onclick = () => location.href = 'configuracoes-perfil.html';
  document.getElementById('menu-plano').onclick = () => location.href = 'meu-plano.html';
  document.getElementById('menu-logout').onclick = logout;
  const adminBtn = document.getElementById('menu-admin');
  if (adminBtn) adminBtn.onclick = () => location.href = 'admin.html';
}
