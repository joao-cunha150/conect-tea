// ============================================================
// Chat com a Conect IA
// - respostas formatadas (listas, negrito, títulos, links)
// - sugestões de materiais da Biblioteca ligadas ao assunto
// - campo de texto que cresce conforme o usuário digita
// ============================================================
(async function () {
  const user = await requireAuth();
  if (!user) return;
  renderTopNav(user, 'chat');

  const $ = (id) => document.getElementById(id);
  $('btn-new-chat').innerHTML = ICONS.plus + ' Nova conversa';
  $('chat-send').innerHTML = ICONS.send;

  // ---------- gaveta de conversas (≤ 900px: a lista fica numa gaveta aberta pelo botão "Conversas") ----------
  const side = $('chat-side'), backdrop = $('chat-backdrop'), drawerBtn = $('btn-conversations');
  const mqDrawer = window.matchMedia('(max-width: 900px)');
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

  const suggestions = [
    ['bookOpen', 'O que é TEA e quais características podem aparecer?'],
    ['messageCircle', 'Como posso me comunicar melhor com quem não fala?'],
    ['calendar', 'Como criar uma rotina visual em casa?'],
    ['shield', 'Quais direitos da pessoa autista existem no Brasil?'],
    ['volume', 'Como reduzir estímulos durante uma sobrecarga?'],
    ['compass', 'Quais materiais do Conect TEA podem me ajudar?'],
  ];

  let conversations = [];
  let conversationQuery = '';
  let activeId = null;
  let messages = [];
  let sending = false;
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
      if (r.ok && d.configured) { status.innerHTML = '<i class="online"></i> IA online'; status.title = `${d.provider || 'IA'} · ${d.model || ''}`; }
      else status.innerHTML = '<i class="offline"></i> IA não configurada';
    } catch (_) { status.innerHTML = (DEMO_MODE ? '<i class="offline"></i> IA offline — inicie o servidor (npm run ai)' : '<i class="offline"></i> IA indisponível no momento'); }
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

  // ---------- materiais relacionados ----------
  const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const STOP = new Set(['para', 'como', 'sobre', 'autismo', 'autista', 'autistas', 'pessoa', 'pessoas', 'quais', 'qual', 'voce', 'tambem', 'muito', 'mais', 'isso', 'essa', 'esse', 'pode', 'podem', 'entre', 'apenas', 'quando', 'onde', 'minha', 'meu', 'fazer', 'forma', 'formas', 'ajudar', 'ajuda', 'tema', 'temas', 'materiais', 'material', 'conect', 'existem', 'posso', 'melhor', 'quem', 'caracteristicas', 'podem', 'ainda', 'coisa', 'depois', 'antes', 'cada', 'seja', 'tudo', 'esta', 'este']);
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
    }).filter((x) => x.score >= 3).sort((x, y) => y.score - x.score);
    const picked = []; const types = new Set();
    for (const x of scored) { if (!types.has(x.r.type)) { picked.push(x.r); types.add(x.r.type); } if (picked.length === 3) break; }
    return picked;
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

  function renderList() {
    const el = $('conversation-list');
    if (!conversations.length) { el.innerHTML = '<p class="cc-empty-list">Nenhuma conversa ainda.</p>'; return; }
    const visible = conversations.filter((c) => c.title.toLowerCase().includes(conversationQuery.toLowerCase()));
    if (!visible.length) { el.innerHTML = '<p class="cc-empty-list">Nenhuma conversa encontrada.</p>'; return; }
    el.innerHTML = visible.map((c) => `
      <div class="cc-item ${c.id === activeId ? 'active' : ''}" data-id="${c.id}">
        ${ICONS.messageCircle}
        <span class="title">${escapeHtml(c.title)}</span>
        <span class="cc-item-btn" data-rename="${c.id}" title="Renomear" role="button" aria-label="Renomear">${ICONS.pencil}</span>
        <span class="cc-item-btn" data-del="${c.id}" title="Excluir" role="button" aria-label="Excluir">${ICONS.trash}</span>
      </div>`).join('');

    el.querySelectorAll('.cc-item').forEach((item) => item.addEventListener('click', (e) => {
      if (e.target.closest('[data-del]') || e.target.closest('[data-rename]')) return;
      closeDrawerIfOpen();
      selectConversation(Number(item.dataset.id));
    }));
    el.querySelectorAll('[data-rename]').forEach((btn) => btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      const id = Number(btn.dataset.rename); const conv = conversations.find((c) => c.id === id); if (!conv) return;
      const title = await promptConectTea({ title: 'Renomear conversa', message: 'Escolha um nome curto para identificar esta conversa.', value: conv.title, confirmText: 'Salvar nome' });
      if (title && title.trim()) { await api.put(`/chat/conversations/${id}`, { title: title.trim().slice(0, 60) }); await loadConversations(); }
    }));
    el.querySelectorAll('[data-del]').forEach((btn) => btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      const id = Number(btn.dataset.del);
      if (!(await confirmConectTea({ title: 'Excluir conversa?', message: 'Todas as mensagens desta conversa serão removidas e não poderão ser recuperadas.', confirmText: 'Excluir conversa', cancelText: 'Manter conversa', danger: true }))) return;
      await api.delete(`/chat/conversations/${id}`); await loadConversations();
      if (activeId === id) { activeId = conversations[0]?.id || null; messages = []; activeId ? await selectConversation(activeId) : renderMessages(); }
    }));
  }

  async function selectConversation(id) {
    activeId = id; renderList();
    const data = await api.get(`/chat/conversations/${id}`); messages = data.messages; renderMessages();
  }

  async function createConversation() {
    closeDrawerIfOpen();
    const data = await api.post('/chat/conversations', {});
    activeId = data.conversation.id; messages = []; await loadConversations(); renderMessages(); input.focus();
  }

  // ---------- mensagens ----------
  const aiAvatar = `<div class="cc-avatar" aria-hidden="true">${ICONS.star}</div>`;

  function renderMessages() {
    const el = $('chat-messages');
    if (!messages.length && !sending) {
      el.innerHTML = `
        <div class="cc-welcome">
          <div class="cc-orb">${ICONS.star}</div>
          <span class="vx-eyebrow">Assistente do Conect TEA</span>
          <h3>Como posso ajudar?</h3>
          <p>Converse sobre comunicação, rotina, sensorial, inclusão, direitos e sobre os materiais da Biblioteca.</p>
          <span class="cc-safety">Conteúdo educativo. Não substitui avaliação, diagnóstico ou atendimento profissional.</span>
          <div class="cc-suggest">${suggestions.map(([ic, s]) => `<button type="button" class="cc-sg"><span class="cc-sg-ic">${ICONS[ic]}</span><span>${escapeHtml(s)}</span></button>`).join('')}</div>
        </div>`;
      el.querySelectorAll('.cc-sg').forEach((btn) => btn.onclick = () => sendMessage(btn.querySelector('span:last-child').textContent));
      return;
    }

    el.innerHTML = messages.map((m, i) => {
      if (m.role === 'user') {
        return `<div class="cc-row user"><div class="cc-col"><div class="cc-bubble">${escapeHtml(m.content).replace(/\n/g, '<br>')}</div></div></div>`;
      }
      const prevUser = [...messages.slice(0, i)].reverse().find((x) => x.role === 'user');
      return `<div class="cc-row assistant">${aiAvatar}<div class="cc-col">
        <div class="cc-bubble">${renderMarkdown(m.content)}</div>
        ${relatedHtml(relatedFor(prevUser ? prevUser.content : '', m.content))}
        <div class="cc-tools"><button type="button" data-copy="${i}">Copiar</button><button type="button" data-regenerate="${i}">Regenerar</button></div>
      </div></div>`;
    }).join('') + (sending ? `<div class="cc-row assistant">${aiAvatar}<div class="cc-col"><div class="cc-bubble"><span class="cc-typing" aria-label="Escrevendo"><span></span><span></span><span></span></span></div></div></div>` : '');

    el.querySelectorAll('[data-copy]').forEach((btn) => btn.onclick = async () => {
      const msg = messages[Number(btn.dataset.copy)];
      try { await navigator.clipboard.writeText(msg.content); btn.textContent = 'Copiado ✓'; setTimeout(() => (btn.textContent = 'Copiar'), 1200); }
      catch (_) { showDemoToast?.('Não foi possível copiar.'); }
    });
    el.querySelectorAll('[data-regenerate]').forEach((btn) => btn.onclick = () => regenerate(Number(btn.dataset.regenerate)));
    el.scrollTop = el.scrollHeight;
  }

  async function regenerate(index) {
    const target = messages[index];
    if (!target || target.role !== 'assistant' || sending) return;
    const previousUser = [...messages.slice(0, index)].reverse().find((m) => m.role === 'user');
    if (!previousUser || typeof realAIReply !== 'function') return showDemoToast?.('A regeneração da IA não está disponível.', 'error');
    sending = true; renderMessages();
    try {
      const history = messages.slice(0, index).filter((m) => m.role === 'user' || m.role === 'assistant').slice(-10, -1);
      const reply = await realAIReply(previousUser.content, history);
      if (!reply) throw new Error('A IA não respondeu.');
      messages[index] = { ...target, content: reply, created_at: new Date().toISOString() };
    } catch (e) { showDemoToast?.(e.message || 'Não foi possível regenerar.', 'error'); }
    finally { sending = false; renderMessages(); }
  }

  async function sendMessage(text) {
    const content = (text ?? input.value).trim();
    if (!content || sending) return;
    if (!activeId) { const data = await api.post('/chat/conversations', {}); activeId = data.conversation.id; }
    const tmpId = 'tmp-' + Date.now();
    messages.push({ id: tmpId, role: 'user', content });
    input.value = ''; updateCounter(); sending = true; $('chat-send').disabled = true; renderMessages();
    try {
      const data = await api.post(`/chat/conversations/${activeId}/messages`, { content });
      messages = data.messages; loadConversations();
    } catch (err) {
      // devolve o texto ao campo para o usuário tentar de novo
      messages = messages.filter((m) => m.id !== tmpId);
      input.value = content; updateCounter();
      showDemoToast?.(err.message || 'Não foi possível enviar a mensagem.', 'error');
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
  try { library = (await api.get('/resources?limit=500')).resources; } catch (_) { library = []; }
  const convs = await loadConversations();
  const wanted = Number(qs('conversa'));   // ?conversa=ID abre essa conversa (usado pelo Painel)
  if (qs('novo')) await createConversation();
  else if (wanted && convs.some((c) => c.id === wanted)) await selectConversation(wanted);
  else if (convs.length) await selectConversation(convs[0].id);
  else renderMessages();

  const prefill = qs('pergunta');
  if (prefill) { input.value = prefill; updateCounter(); input.focus(); }
})();
