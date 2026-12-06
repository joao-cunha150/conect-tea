// ============================================================
// Chat com a Conect IA
// - respostas formatadas (listas, negrito, títulos, links)
// - sugestões de materiais da Biblioteca ligadas ao assunto
// - campo de texto que cresce conforme o usuário digita
// ============================================================
// Mensagem amigável quando o navegador só informa "Failed to fetch" (servidor de IA fora do ar).
function friendlyError(e, fallback) {
  const m = (e && e.message) || "";
  if (!m) return fallback;
  if (/failed to fetch|networkerror|load failed/i.test(m)) return DEMO_MODE ? "A IA está offline. Inicie o servidor de IA (npm run ai) e tente de novo." : "Não foi possível falar com a IA agora. Verifique a conexão e tente de novo.";
  return m;
}

(async function () {
  const user = await requireAuth();
  if (!user) return;
  renderTopNav(user, 'chat');

  const $ = (id) => document.getElementById(id);
  $('btn-new-chat').innerHTML = ICONS.plus + ' Nova conversa';
  $('chat-send').innerHTML = ICONS.send;

  // ---------- gaveta de conversas (≤ 900px: a lista fica numa gaveta aberta pelo botão "Conversas") ----------
  const side = $('chat-side'), backdrop = $('chat-backdrop'), drawerBtn = $('btn-conversations');
  const mqDrawer = window.matchMedia('(max-width: 1023px)');   // mesmo ponto de corte do chat.css
  function setDrawer(open, { restoreFocus = true } = {}) {
    side.classList.toggle('open', open); backdrop.hidden = !open;
    drawerBtn.setAttribute('aria-expanded', String(open));
    drawerBtn.setAttribute('aria-label', open ? 'Fechar conversas' : 'Abrir conversas');
    if (open) $('btn-new-chat').focus(); else if (restoreFocus) drawerBtn.focus();
  }
  const closeDrawerIfOpen = () => { if (side.classList.contains('open')) setDrawer(false); };
  drawerBtn.onclick = () => setDrawer(!side.classList.contains('open'));
  backdrop.onclick = () => setDrawer(false);
  document.addEventListener('keydown', (e) => {
    if (!side.classList.contains('open')) return;
    if (e.key === 'Escape') { e.preventDefault(); setDrawer(false); return; }
    if (e.key === 'Tab') { // mantém o foco dentro da gaveta (e do botão que a fecha) enquanto ela está aberta
      const f = [...side.querySelectorAll('button, input, [tabindex]:not([tabindex="-1"])')].filter((x) => x.offsetParent !== null);
      f.push(drawerBtn); const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  if (mqDrawer.addEventListener) mqDrawer.addEventListener('change', (e) => { if (!e.matches) setDrawer(false, { restoreFocus: false }); });

  // [ícone, tema da Biblioteca (rótulo e cor), pergunta]
  const suggestions = [
    ['bookOpen', 'entendendo', 'O que é TEA e quais características podem aparecer?'],
    ['messageCircle', 'comunicacao', 'Como posso me comunicar melhor com quem não fala?'],
    ['calendar', 'rotina', 'Como criar uma rotina visual em casa?'],
    ['shield', 'direitos', 'Quais direitos da pessoa autista existem no Brasil?'],
    ['volume', 'sensorial', 'Como reduzir estímulos durante uma sobrecarga?'],
    ['compass', '', 'Quais materiais do Conect TEA podem me ajudar?'],
  ];
  const themeInfo = (slug) => (typeof CATALOG_THEMES !== 'undefined' ? CATALOG_THEMES.find((t) => t.slug === slug) : null);

  let conversations = [];
  let conversationQuery = '';
  let activeId = null;
  let messages = [];
  let sending = false;
  let lastError = null;   // { msg, content }: falha da IA mostrada dentro da conversa, com "Tentar de novo"
  // Avaliação 👍/👎 (migração 011): o servidor diz se está disponível; sem ela os botões não aparecem.
  let ratingsAvailable = false;
  let leituraConversa = 0;   // invalida leituras da conversa que estavam a caminho quando a pessoa avaliou (evita mostrar a nota antiga)
  let askReasonFor = null;   // id da resposta que acabou de receber 👎 (mostra os motivos opcionais)
  const REASONS = [['incorreta', 'Informação incorreta'], ['confusa', 'Difícil de entender'], ['generica', 'Genérica demais'], ['longa', 'Longa demais'], ['outro', 'Outro motivo']];
  const setMessages = (data) => { messages = data.messages || []; ratingsAvailable = !!data.ratingsAvailable; };
  let library = [];

  const input = $('chat-input');
  const counter = $('chat-counter');

  // ---------- campo de texto ----------
  function autoGrow() { input.style.height = 'auto'; input.style.height = Math.min(input.scrollHeight, 190) + 'px'; }
  function updateCounter() {
    counter.textContent = `${input.value.length}/4000`;
    counter.classList.toggle('limit', input.value.length > 3800);
    autoGrow();
  }
  input.addEventListener('input', updateCounter);
  updateCounter();

  // ---------- status da IA ----------
  async function checkAI() {
    const status = $('ai-status');
    try {
      const r = await fetch(AI_HEALTH_URL, { cache: 'no-store' });
      const d = await r.json();
      if (r.ok && d.configured) { status.innerHTML = '<i class="online"></i><span>IA online</span>'; status.title = `${d.provider || 'IA'} · ${d.model || ''}`; }
      else status.innerHTML = '<i class="offline"></i><span>IA não configurada</span>';
    } catch (_) { const msg = DEMO_MODE ? 'IA offline — inicie o servidor (npm run ai)' : 'IA indisponível no momento'; status.innerHTML = `<i class="offline"></i><span>${msg}</span>`; status.title = msg; }
  }
  checkAI();

  // ---------- markdown seguro ----------
  function inline(s) {
    let t = escapeHtml(s);
    t = t.replace(/`([^`]+)`/g, '<code>$1</code>');
    t = t.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    t = t.replace(/(^|[^*\w])\*(?!\s)([^*\n]+?)\*(?!\w)/g, '$1<em>$2</em>');
    t = t.replace(/(https?:\/\/[^\s<]+[^\s<.,;:!?)])/g, '<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>');
    return t;
  }
  function renderMarkdown(text) {
    const lines = String(text || '').replace(/\r\n/g, '\n').split('\n');
    let html = ''; let list = null; let para = [];
    const flushPara = () => { if (para.length) { html += `<p>${para.map(inline).join('<br>')}</p>`; para = []; } };
    const closeList = () => { if (list) { html += `</${list}>`; list = null; } };
    for (const raw of lines) {
      const line = raw.trimEnd(); let m;
      if (!line.trim()) { flushPara(); closeList(); continue; }
      if ((m = line.match(/^\s*#{1,4}\s+(.*)$/))) { flushPara(); closeList(); html += `<h4>${inline(m[1])}</h4>`; continue; }
      if ((m = line.match(/^\s*[*\-•]\s+(.*)$/))) { flushPara(); if (list !== 'ul') { closeList(); html += '<ul>'; list = 'ul'; } html += `<li>${inline(m[1])}</li>`; continue; }
      if ((m = line.match(/^\s*\d+[.)]\s+(.*)$/))) { flushPara(); if (list !== 'ol') { closeList(); html += '<ol>'; list = 'ol'; } html += `<li>${inline(m[1])}</li>`; continue; }
      closeList(); para.push(line);
    }
    flushPara(); closeList();
    return html;
  }

  // ---------- nomes de ferramentas citados pela IA viram links ----------
  const TOOL_LINKS = [['Simulador de situações sociais', 'simulador.html'], ['Cartões de comunicação', 'configuracoes-ferramentas.html?modo=comunicacao'], ['Mapa do meu momento', 'configuracoes-ferramentas.html?modo=mapa'], ['O que estou precisando', 'configuracoes-ferramentas.html?modo=precisando'], ['Preparador de mudanças', 'configuracoes-ferramentas.html?modo=mudanca'], ['Meu ambiente ideal', 'configuracoes-ferramentas.html?modo=ambiente'], ['Meu kit de apoio', 'configuracoes-ferramentas.html?modo=kit'], ['Respiração guiada', 'configuracoes-ferramentas.html?modo=respiracao'], ['Agenda e lembretes', 'configuracoes-ferramentas.html?modo=agenda'], ['Agora e depois', 'configuracoes-ferramentas.html?modo=agora'], ['Modo crise', 'configuracoes-ferramentas.html?modo=crise'], ['Modo foco', 'configuracoes-ferramentas.html?modo=foco'], ['Cronômetro', 'configuracoes-ferramentas.html?modo=cronometro'], ['Checklist', 'configuracoes-ferramentas.html?modo=checklist'], ['Como estou', 'configuracoes-ferramentas.html?modo=estou']];
  function linkTools(html) {
    return TOOL_LINKS.reduce((h, [name, href]) => h.replace(new RegExp('<strong>(' + name + ')(:?)</strong>', 'gi'), '<strong><a class="cc-toollink" href="' + href + '">$1</a>$2</strong>'), html);
  }

  // ---------- materiais relacionados ----------
  const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const STOP = new Set(['para', 'como', 'sobre', 'autismo', 'autista', 'autistas', 'pessoa', 'pessoas', 'quais', 'qual', 'voce', 'tambem', 'muito', 'mais', 'isso', 'essa', 'esse', 'pode', 'podem', 'entre', 'apenas', 'quando', 'onde', 'minha', 'meu', 'fazer', 'forma', 'formas', 'ajudar', 'ajuda', 'tema', 'temas', 'materiais', 'material', 'conect', 'existem', 'posso', 'melhor', 'quem', 'caracteristicas', 'podem', 'ainda', 'coisa', 'depois', 'antes', 'cada', 'seja', 'tudo', 'esta', 'este', 'usar', 'aqui', 'sinto', 'sentir', 'travar', 'estou', 'preciso', 'precisa', 'queria', 'quero', 'ajudam', 'minha', 'ficar', 'fica', 'coisas', 'jeito', 'dicas', 'dica', 'devo', 'deve', 'vai', 'vou', 'estar', 'sobre', 'voltar', 'casa', 'depois']);
  const tokens = (s) => norm(s).split(/[^a-z0-9]+/).filter((w) => w.length >= 4 && !STOP.has(w));

  function relatedFor(question, answer) {
    const q = new Set(tokens(question)); const a = new Set(tokens(answer));
    if (!q.size) return [];
    const scored = library.map((r) => {
      let score = 0;
      new Set(tokens(r.title)).forEach((w) => { if (q.has(w)) score += 3; else if (a.has(w)) score += 1; });
      new Set(tokens(r.summary)).forEach((w) => { if (q.has(w)) score += 1.5; });
      tokens(r.category_name).forEach((w) => { if (q.has(w)) score += 2; });
      return { r, score };
    }).filter((x) => x.score >= 5).sort((x, y) => y.score - x.score);
    const picked = []; const types = new Set();
    for (const x of scored) { if (!types.has(x.r.type)) { picked.push(x.r); types.add(x.r.type); } if (picked.length === 3) break; }
    return picked;
  }

  // Materiais que a resposta da IA CITOU pelo título (conferidos pelo servidor: só materiais publicados da Biblioteca).
  function citedHtml(list) {
    if (!Array.isArray(list) || !list.length) return '';
    return `<div class="cc-related cc-cited"><span class="cc-related-label">Citados nesta resposta</span><div class="cc-related-list">${
      list.map((r) => { const meta = TYPE_META[r.type] || TYPE_META.artigo;
        return `<a class="cc-rel" style="--rel-color:${meta.color}" href="artigo.html?id=${Number(r.id)}">${meta.icon()}<span>${escapeHtml(r.title)}</span><span class="sr-only"> (abrir material)</span></a>`; }).join('')
    }</div></div>`;
  }

  // Temas da Central de Conhecimento e Situações do cotidiano que a resposta citou (o servidor só devolve o que
  // foi entregue à IA e citado pelo título; o href vem do servidor, mas só aceitamos páginas internas conhecidas).
  function conteudosHtml(list) {
    const ok = (Array.isArray(list) ? list : []).filter((c) => /^(conhecimento|situacoes).html#[a-z0-9/-]+$/.test(String(c.href || '')));
    if (!ok.length) return '';
    return `<div class="cc-related cc-cited"><span class="cc-related-label">Do Conect TEA</span><div class="cc-related-list">${
      ok.map((c) => `<a class="cc-rel" style="--rel-color:var(--brand)" href="${escapeHtml(c.href)}">${ICONS[c.tipo === 'situacao' ? 'compass' : 'lightbulb'] || ''}<span>${escapeHtml(c.titulo)}</span><span class="sr-only"> (${escapeHtml(c.onde || 'conteúdo do site')})</span></a>`).join('')
    }</div></div>`;
  }

  function relatedHtml(list) {
    if (!list.length) return '';
    return `<div class="cc-related"><span class="cc-related-label">Na Biblioteca</span><div class="cc-related-list">${
      list.map((r) => { const meta = TYPE_META[r.type] || TYPE_META.artigo;
        return `<a class="cc-rel" style="--rel-color:${meta.color}" href="artigo.html?id=${r.id}">${meta.icon()}<span>${escapeHtml(r.title)}</span></a>`; }).join('')
    }</div></div>`;
  }

  // ---------- conversas ----------
  async function loadConversations() {
    const data = await api.get('/chat/conversations');
    conversations = data.conversations; renderList(); return conversations;
  }

  // menus "⋯" das conversas: fecham ao clicar fora ou com Esc (o foco volta ao botão "⋯")
  function closeMenus(restoreFocus = false) {
    document.querySelectorAll('.cc-menu:not([hidden])').forEach((m) => {
      m.hidden = true; const b = m.parentElement.querySelector('.cc-item-more'); b.setAttribute('aria-expanded', 'false'); if (restoreFocus) b.focus();
    });
  }
  document.addEventListener('click', (e) => { if (!e.target.closest('.cc-menu')) closeMenus(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && document.querySelector('.cc-menu:not([hidden])')) { e.stopPropagation(); closeMenus(true); } }, true);

  // grupos da lista: Hoje, Ontem, Esta semana, Anteriores (usa a data da conversa; sem data, não agrupa)
  function groupOf(c) {
    const t = Date.parse(c.updated_at || c.updatedAt || c.created_at || '');
    if (!t) return '';
    const d0 = new Date(); d0.setHours(0, 0, 0, 0);
    const days = Math.floor((d0.getTime() - new Date(t).setHours(0, 0, 0, 0)) / 86400000);
    return days <= 0 ? 'Hoje' : days === 1 ? 'Ontem' : days < 7 ? 'Esta semana' : 'Anteriores';
  }

  function renderList() {
    const el = $('conversation-list');
    if (!conversations.length) { el.innerHTML = '<p class="cc-empty-list">Nenhuma conversa ainda.</p>'; return; }
    const visible = conversations.filter((c) => c.title.toLowerCase().includes(conversationQuery.toLowerCase()));
    if (!visible.length) { el.innerHTML = '<p class="cc-empty-list">Nenhuma conversa encontrada.</p>'; return; }
    // cada conversa: botão que abre + botão "⋯" que mostra Renomear / Excluir
    let lastGroup = null;
    el.innerHTML = visible.map((c) => { const g = groupOf(c); const head = g && g !== lastGroup ? `<p class="cc-group">${g}</p>` : ''; lastGroup = g || lastGroup; return head + `
      <div class="cc-item ${c.id === activeId ? 'active' : ''}" data-id="${c.id}">
        <button type="button" class="cc-open"${c.id === activeId ? ' aria-current="true"' : ''} title="${escapeHtml(c.title)}">${ICONS.messageCircle}<span class="title">${escapeHtml(c.title)}</span></button>
        <button type="button" class="cc-item-more" aria-haspopup="true" aria-expanded="false" aria-label="Opções da conversa: ${escapeHtml(c.title)}">${ICONS.more || '⋯'}</button>
        <div class="cc-menu" hidden>
          <button type="button" data-rename="${c.id}">${ICONS.pencil}<span>Renomear</span></button>
          <button type="button" class="danger" data-del="${c.id}">${ICONS.trash}<span>Excluir</span></button>
        </div>
      </div>`; }).join('');

    el.querySelectorAll('.cc-item').forEach((item) => item.addEventListener('click', (e) => {
      if (e.target.closest('.cc-item-more') || e.target.closest('.cc-menu')) return;
      closeMenus(); closeDrawerIfOpen();
      selectConversation(Number(item.dataset.id));
    }));
    el.querySelectorAll('.cc-item-more').forEach((btn) => btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const menu = btn.parentElement.querySelector('.cc-menu'); const open = menu.hidden;
      closeMenus(); menu.hidden = !open; btn.setAttribute('aria-expanded', String(open));
      if (open) menu.querySelector('button').focus();
    }));
    el.querySelectorAll('[data-rename]').forEach((btn) => btn.addEventListener('click', async (e) => {
      e.stopPropagation(); closeMenus();
      const id = Number(btn.dataset.rename); const conv = conversations.find((c) => c.id === id); if (!conv) return;
      const title = await promptConectTea({ title: 'Renomear conversa', message: 'Escolha um nome curto para identificar esta conversa.', value: conv.title, confirmText: 'Salvar nome' });
      if (title && title.trim()) { await api.put(`/chat/conversations/${id}`, { title: title.trim().slice(0, 60) }); await loadConversations(); }
    }));
    el.querySelectorAll('[data-del]').forEach((btn) => btn.addEventListener('click', async (e) => {
      e.stopPropagation(); closeMenus();
      const id = Number(btn.dataset.del);
      if (!(await confirmConectTea({ title: 'Excluir conversa?', message: 'Todas as mensagens desta conversa serão removidas e não poderão ser recuperadas.', confirmText: 'Excluir conversa', cancelText: 'Manter conversa', danger: true }))) return;
      await api.delete(`/chat/conversations/${id}`); await loadConversations();
      if (activeId === id) { activeId = conversations[0]?.id || null; messages = []; activeId ? await selectConversation(activeId) : renderMessages(); }
    }));
  }

  async function selectConversation(id) {
    activeId = id; lastError = null; renderList();
    askReasonFor = null;
    const pedido = ++leituraConversa;
    const data = await api.get(`/chat/conversations/${id}`);
    if (pedido !== leituraConversa) return;   // chegou depois de outra leitura ou de uma avaliação: está desatualizada
    setMessages(data); renderMessages();
  }

  async function createConversation() {
    closeDrawerIfOpen();
    const data = await api.post('/chat/conversations', {});
    activeId = data.conversation.id; messages = []; lastError = null; await loadConversations(); renderMessages(); input.focus();
  }

  // largura da barra de rolagem das mensagens: o campo de texto usa o mesmo valor para ficar alinhado à coluna
  function syncScrollbar() {
    const s = $('chat-messages'); if (!s) return;
    s.closest('.cc-panel').style.setProperty('--cc-sb', Math.max(0, s.offsetWidth - s.clientWidth) + 'px');
  }
  if (window.ResizeObserver) new ResizeObserver(syncScrollbar).observe($('chat-messages'));

  // ---------- mensagens ----------
  const aiAvatar = `<div class="cc-avatar" aria-hidden="true">${ICONS.star}</div>`;
  const errorHtml = () => (lastError ? `<div class="cc-row assistant cc-error" role="alert"><div class="cc-avatar cc-avatar-err" aria-hidden="true">${ICONS.alertCircle}</div><div class="cc-col"><div class="cc-bubble cc-bubble-err"><p><strong>A Conect IA não conseguiu responder.</strong></p><p>${escapeHtml(lastError.msg)}</p><div class="cc-tools"><button type="button" data-retry>Tentar de novo</button><button type="button" data-dismiss-error>Dispensar</button></div></div></div></div>` : '');
  function bindError(el) {
    const r = el.querySelector('[data-retry]'), d = el.querySelector('[data-dismiss-error]');
    if (r) r.onclick = () => { const c = lastError.content; lastError = null; input.value = ''; updateCounter(); sendMessage(c); };
    if (d) d.onclick = () => { lastError = null; renderMessages(); input.focus(); };
  }

  // ---------- avaliação das respostas (👍/👎) ----------
  // Só respostas já salvas (id numérico) e só quando o servidor tem a migração 011. Nada do texto é enviado: só a nota.
  const podeAvaliar = (m) => ratingsAvailable && m.role === 'assistant' && Number.isInteger(Number(m.id)) && Number(m.id) > 0;
  function rateHtml(m, i) {
    if (!podeAvaliar(m)) return '';
    const r = m.rating ? m.rating.rating : 0;
    return `<span class="cc-rate" role="group" aria-label="Avaliar esta resposta">
      <button type="button" class="cc-rate-btn${r === 1 ? ' is-on' : ''}" data-rate="up" data-i="${i}" aria-pressed="${r === 1}" aria-label="Resposta útil" title="Resposta útil">${ICONS.thumbsUp}</button>
      <button type="button" class="cc-rate-btn${r === -1 ? ' is-on' : ''}" data-rate="down" data-i="${i}" aria-pressed="${r === -1}" aria-label="Resposta não ajudou" title="Resposta não ajudou">${ICONS.thumbsDown}</button>
    </span>`;
  }
  function reasonHtml(m, i) {
    if (!podeAvaliar(m) || askReasonFor !== Number(m.id) || !m.rating || m.rating.rating !== -1) return '';
    const atual = m.rating.reason;
    return `<div class="cc-reasons" role="group" aria-labelledby="cc-reasons-h-${i}">
      <span class="cc-related-label" id="cc-reasons-h-${i}">O que não ajudou? (opcional)</span>
      <div class="cc-reasons-list">${REASONS.map(([k, l]) => `<button type="button" data-reason="${k}" data-i="${i}" aria-pressed="${atual === k}"${atual === k ? ' class="is-on"' : ''}>${escapeHtml(l)}</button>`).join('')}
        <button type="button" data-reason-skip>Pular</button></div>
    </div>`;
  }
  // Aviso para leitores de tela, sem tirar o foco do lugar.
  function announce(text) {
    let s = document.getElementById('cc-rate-status');
    if (!s) { s = document.createElement('p'); s.id = 'cc-rate-status'; s.className = 'sr-only'; s.setAttribute('role', 'status'); s.setAttribute('aria-live', 'polite'); document.body.appendChild(s); }
    s.textContent = ''; setTimeout(() => { s.textContent = text; }, 50);
  }
  let rating = false;
  async function rate(index, valor, reason) {
    const m = messages[index];
    if (!m || !podeAvaliar(m) || rating) return;
    const atual = m.rating ? m.rating.rating : 0;
    // clicar de novo no mesmo polegar desfaz a avaliação; escolher um motivo mantém o 👎
    const nova = reason ? 'down' : ((valor === 'up' && atual === 1) || (valor === 'down' && atual === -1) ? null : valor);
    const scroll = $('chat-messages').scrollTop;
    rating = true; leituraConversa++;
    try {
      const data = await api.put(`/chat/conversations/${activeId}/messages/${m.id}/rating`, { rating: nova, ...(reason ? { reason } : {}) });
      m.rating = data.rating;
      askReasonFor = nova === 'down' && !reason ? Number(m.id) : null;
      renderMessages({ keepScroll: scroll, refocus: askReasonFor ? `#cc-reasons-h-${index} + .cc-reasons-list button` : `[data-rate="${valor}"][data-i="${index}"]` });
      announce(!nova ? 'Avaliação removida.' : reason ? 'Obrigado. Motivo registrado.' : nova === 'up' ? 'Obrigado pela avaliação: resposta útil.' : 'Obrigado pela avaliação. Se quiser, diga o que não ajudou.');
    } catch (e) {
      if (e && e.status === 503) { ratingsAvailable = false; renderMessages({ keepScroll: scroll }); }
      showDemoToast?.(friendlyError(e, 'Não foi possível registrar a avaliação.'), 'error');
    } finally { rating = false; }
  }

  function renderMessages({ keepScroll = null, refocus = null } = {}) {
    const el = $('chat-messages');
    if (!messages.length && !sending) {
      el.innerHTML = `
        <div class="cc-welcome">
          <div class="cc-hero">
            <div class="cc-orb" aria-hidden="true">${window.Scene3D ? Scene3D.orb(120) : ICONS.star}</div>
            <h2>Como posso <em>ajudar</em>?</h2>
            <p>Converse sobre comunicação, rotina, sensorial, inclusão, direitos e sobre os materiais da Biblioteca.</p>
          </div>
          <div class="cc-suggest" role="group" aria-label="Sugestões de perguntas">${suggestions.map(([ic, slug, q]) => { const th = themeInfo(slug); return `<button type="button" class="cc-sg" data-q="${escapeHtml(q)}"${th ? ` style="--c:${th.color}"` : ''}><span class="cc-sg-ic" aria-hidden="true">${ICONS[ic]}</span><span class="cc-sg-q">${escapeHtml(q)}</span></button>`; }).join('')}</div>
        </div>`;
      el.querySelectorAll('.cc-sg').forEach((btn) => btn.onclick = () => sendMessage(btn.dataset.q));
      if (lastError) { el.insertAdjacentHTML('beforeend', errorHtml()); bindError(el); }
      syncScrollbar();
      return;
    }

    el.innerHTML = messages.map((m, i) => {
      if (m.role === 'user') {
        return `<div class="cc-row user"><div class="cc-col"><div class="cc-bubble">${escapeHtml(m.content).replace(/\n/g, '<br>')}</div></div></div>`;
      }
      const prevUser = [...messages.slice(0, i)].reverse().find((x) => x.role === 'user');
      return `<div class="cc-row assistant">${aiAvatar}<div class="cc-col">
        <div class="cc-bubble">${linkTools(renderMarkdown(m.content))}</div>
        ${citedHtml(m.sources)}
        ${conteudosHtml(m.conteudos)}
        ${relatedHtml(relatedFor(prevUser ? prevUser.content : '', m.content).filter((r) => !(m.sources || []).some((s) => Number(s.id) === Number(r.id))))}
        <div class="cc-tools"><button type="button" data-copy="${i}">Copiar</button><button type="button" data-regenerate="${i}">Regenerar</button>${rateHtml(m, i)}</div>
        ${reasonHtml(m, i)}
      </div></div>`;
    }).join('') + (sending ? `<div class="cc-row assistant">${aiAvatar}<div class="cc-col"><div class="cc-bubble"><span class="cc-typing" aria-label="Escrevendo"><span></span><span></span><span></span></span></div></div></div>` : '') + errorHtml();
    bindError(el);

    el.querySelectorAll('[data-copy]').forEach((btn) => btn.onclick = async () => {
      const msg = messages[Number(btn.dataset.copy)];
      try { await navigator.clipboard.writeText(msg.content); btn.textContent = 'Copiado ✓'; setTimeout(() => (btn.textContent = 'Copiar'), 1200); }
      catch (_) { showDemoToast?.('Não foi possível copiar.'); }
    });
    el.querySelectorAll('[data-regenerate]').forEach((btn) => btn.onclick = () => regenerate(Number(btn.dataset.regenerate)));
    el.querySelectorAll('[data-rate]').forEach((btn) => btn.onclick = () => rate(Number(btn.dataset.i), btn.dataset.rate));
    el.querySelectorAll('[data-reason]').forEach((btn) => btn.onclick = () => rate(Number(btn.dataset.i), 'down', btn.dataset.reason));
    el.querySelectorAll('[data-reason-skip]').forEach((btn) => btn.onclick = () => { askReasonFor = null; renderMessages(); announce('Obrigado pela avaliação.'); });
    if (keepScroll === null) el.scrollTop = el.scrollHeight; else el.scrollTop = keepScroll;
    if (refocus) { const alvo = el.querySelector(refocus); if (alvo) alvo.focus(); }
    syncScrollbar();
  }

  async function regenerate(index) {
    const target = messages[index];
    if (!target || target.role !== 'assistant' || sending) return;
    const previousUser = [...messages.slice(0, index)].reverse().find((m) => m.role === 'user');
    if (!previousUser) return showDemoToast?.('A regeneração da IA não está disponível.', 'error');
    sending = true; renderMessages();
    // API real: o servidor refaz a resposta com o histórico salvo no banco e GRAVA a nova versão (continua após recarregar).
    if (typeof DEMO_MODE !== 'undefined' && !DEMO_MODE && activeId && target.id) {
      try {
        const data = await api.post(`/chat/conversations/${activeId}/messages/${target.id}/regenerate`, {});
        setMessages(data); askReasonFor = null; loadConversations();
      } catch (e) { showDemoToast?.(friendlyError(e, 'Não foi possível regenerar.'), 'error'); }
      finally { sending = false; renderMessages(); }
      return;
    }
    if (typeof realAIReply !== 'function') { sending = false; renderMessages(); return showDemoToast?.('A regeneração da IA não está disponível.', 'error'); }
    try {
      const history = messages.slice(0, index).filter((m) => m.role === 'user' || m.role === 'assistant').slice(-10, -1);
      const reply = await realAIReply(previousUser.content, history);
      if (!reply) throw new Error('A IA não respondeu.');
      messages[index] = { ...target, content: reply, sources: [], conteudos: [], rating: null, created_at: new Date().toISOString() };   // citados antigos não valem para a resposta nova
    } catch (e) { showDemoToast?.(friendlyError(e, 'Não foi possível regenerar.'), 'error'); }
    finally { sending = false; renderMessages(); }
  }

  async function sendMessage(text) {
    const content = (text ?? input.value).trim();
    if (!content || sending) return;
    if (!activeId) { const data = await api.post('/chat/conversations', {}); activeId = data.conversation.id; }
    lastError = null;
    const tmpId = 'tmp-' + Date.now();
    messages.push({ id: tmpId, role: 'user', content });
    input.value = ''; updateCounter(); sending = true; $('chat-send').disabled = true; renderMessages();
    try {
      const data = await api.post(`/chat/conversations/${activeId}/messages`, { content });
      setMessages(data); loadConversations();
    } catch (err) {
      // devolve o texto ao campo para o usuário tentar de novo
      messages = messages.filter((m) => m.id !== tmpId);
      input.value = content; updateCounter();
      lastError = { msg: friendlyError(err, 'Não foi possível enviar a mensagem.'), content };
    } finally { sending = false; $('chat-send').disabled = false; renderMessages(); input.focus(); checkAI(); }
  }

  // ---------- eventos ----------
  $('btn-new-chat').onclick = createConversation;
  $('conversation-search').addEventListener('input', (e) => { conversationQuery = e.target.value; renderList(); });
  $('chat-form').addEventListener('submit', (e) => { e.preventDefault(); sendMessage(); });
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); sendMessage(); } });
  $('btn-clear-chat').onclick = async () => {
    if (!activeId || !messages.length) return;
    if (await confirmConectTea({ title: 'Limpar esta conversa?', message: 'Isso excluirá a conversa atual e todas as mensagens dela.', confirmText: 'Limpar', cancelText: 'Cancelar', danger: true })) {
      await api.delete(`/chat/conversations/${activeId}`); activeId = null; messages = []; await loadConversations(); renderMessages();
    }
  };
  $('btn-chat-help').onclick = () => showDemoToast?.('Dica: descreva a situação com contexto. Enter envia e Shift+Enter quebra linha. Abaixo de cada resposta aparecem materiais da Biblioteca sobre o assunto.');

  // ---------- início ----------
  // temas das sugestões (CATALOG_THEMES): o catálogo é carregado sob demanda, em paralelo com a lista de materiais
  const catalogo = window.ConectCatalogo ? ConectCatalogo.carregar().catch(() => {}) : Promise.resolve();
  try { library = (await api.get('/resources?limit=500')).resources; } catch (_) { library = []; }
  await catalogo;
  const convs = await loadConversations();
  const wanted = Number(qs('conversa'));   // ?conversa=ID abre essa conversa (usado pelo Painel)
  if (qs('novo')) await createConversation();
  else if (wanted && convs.some((c) => c.id === wanted)) await selectConversation(wanted);
  else if (convs.length) await selectConversation(convs[0].id);
  else renderMessages();

  const prefill = qs('pergunta');
  if (prefill) { input.value = prefill; updateCounter(); input.focus(); }
})();
