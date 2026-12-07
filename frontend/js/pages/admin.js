(async function () {
  const user = await requireAuth();
  if (!user) return;
  requireAdmin(user);
  renderTopNav(user, null);

  // Lista de usuários: busca, filtro por papel e páginas de 20 (antes só aparecia a primeira página).
  const filtro = { page: 1, search: '', role: '' };
  const $ = (id) => document.getElementById(id);
  let espera;
  $('usr-busca').addEventListener('input', () => { clearTimeout(espera); espera = setTimeout(() => { filtro.search = $('usr-busca').value.trim(); filtro.page = 1; loadUsers(); }, 300); });
  $('usr-papel').addEventListener('change', () => { filtro.role = $('usr-papel').value; filtro.page = 1; loadUsers(); });
  $('usr-filtros').addEventListener('submit', (e) => { e.preventDefault(); filtro.search = $('usr-busca').value.trim(); filtro.page = 1; loadUsers(); });
  $('usr-ant').addEventListener('click', () => { if (filtro.page > 1) { filtro.page--; loadUsers(); } });
  $('usr-prox').addEventListener('click', () => { filtro.page++; loadUsers(); });

  async function load() {
    const stats = await api.get('/admin/stats');
    document.getElementById('admin-stats').innerHTML = `
      <div class="card dash-stat">${ICONS.users}<div class="num">${stats.users}</div><div class="lbl">Usuários</div></div>
      <div class="card dash-stat">${ICONS.bookOpen}<div class="num">${stats.resources}</div><div class="lbl">Recursos</div></div>
      <div class="card dash-stat">${ICONS.messageCircle}<div class="num">${stats.conversations}</div><div class="lbl">Conversas</div></div>
      <div class="card dash-stat">${ICONS.messageSquare}<div class="num">${stats.messages}</div><div class="lbl">Mensagens</div></div>`;
    await loadUsers();
  }

  async function loadUsers() {
    const qs = new URLSearchParams({ page: String(filtro.page), limit: '20' });
    if (filtro.search) qs.set('search', filtro.search);
    if (filtro.role) qs.set('role', filtro.role);
    const usersData = await api.get('/admin/users?' + qs);
    const total = Number(usersData.total ?? usersData.users.length);
    const pages = Number(usersData.pages || 1);
    if (filtro.page > pages && total > 0) { filtro.page = pages; return loadUsers(); }
    $('usr-resumo').textContent = total === 0 ? 'Nenhum usuário encontrado com esses filtros.'
      : `${total} ${total === 1 ? 'usuário encontrado' : 'usuários encontrados'}${filtro.search || filtro.role ? ' com esses filtros' : ''}.`;
    $('usr-pag').textContent = `Página ${filtro.page} de ${pages}`;
    $('usr-ant').disabled = filtro.page <= 1;
    $('usr-prox').disabled = filtro.page >= pages;
    $('usr-paginas').style.display = pages <= 1 ? 'none' : '';   // (.fbadm-tools usa display:flex, que anularia o atributo hidden)
    document.getElementById('users-tbody').innerHTML = usersData.users.map((u) => `
      <tr>
        <td data-label="Nome">${escapeHtml(u.name)}</td>
        <td data-label="Email">${escapeHtml(u.email)}</td>
        <td data-label="Papel">
          <select data-role="${u.id}" aria-label="Papel de ${escapeHtml(u.name)}" ${u.id === user.id ? 'disabled' : ''}>
            <option value="user" ${u.role === 'user' ? 'selected' : ''}>Usuário</option>
            <option value="professional" ${u.role === 'professional' ? 'selected' : ''}>Profissional</option>
            <option value="admin" ${u.role === 'admin' ? 'selected' : ''}>Admin</option>
          </select>
        </td>
        <td data-label="Criado em">${formatDate(u.created_at)}</td>
        <td class="admin-acts-cell" data-label="Ações">${u.id !== user.id ? `<div class="admin-acts"><button type="button" class="admin-act admin-act--danger admin-del" data-del-user="${u.id}" aria-label="Excluir ${escapeHtml(u.name)}">${ICONS.trash}<span aria-hidden="true">Excluir</span></button></div>` : '<span class="admin-you">Você</span>'}</td>
      </tr>`).join('');

    document.querySelectorAll('[data-role]').forEach((sel) => {
      sel.dataset.previous = sel.value;
      sel.onchange = async () => {
        const id = sel.getAttribute('data-role');
        const selected = sel.value;
        const labels = { user: 'Usuário', professional: 'Profissional', admin: 'Administrador' };
        const previous = sel.dataset.previous || sel.querySelector('option[selected]')?.value || 'user';
        if (!(await confirmConectTea({
          title: 'Alterar nível de acesso?',
          message: `O usuário passará a ter o perfil “${labels[selected]}”. Essa alteração afeta as permissões de acesso à plataforma.`,
          confirmText: 'Salvar alteração',
          cancelText: 'Voltar',
          icon: ICONS.shield,
        }))) { sel.value = previous; return; }
        await api.put(`/admin/users/${id}/role`, { role: selected });
        sel.dataset.previous = selected;
        showDemoToast('Permissões atualizadas com sucesso.');
        load();
      };
    });
    document.querySelectorAll('[data-del-user]').forEach((del) => {
      del.onclick = async () => {
        if (!(await confirmConectTea({
          title: 'Excluir usuário?',
          message: 'O usuário e os dados dele (favoritos, histórico, conversas, lembretes e checklist) serão removidos e a ação não poderá ser desfeita.',
          confirmText: 'Excluir usuário',
          cancelText: 'Manter usuário',
          danger: true,
        }))) return;
        await api.delete(`/admin/users/${del.getAttribute('data-del-user')}`);
        load();
      };
    });
  }

  // ---- opiniões recebidas (só com a API real; a rota exige papel de administrador no servidor) ----
  const KIND = { tool: 'Ferramenta', library: 'Biblioteca', general: 'Experiência geral', problem: 'Problema', suggestion: 'Sugestão' };
  async function loadFeedback() {
    const box = document.getElementById('fbadm');
    if (typeof DEMO_MODE !== 'undefined' && DEMO_MODE) return;
    box.hidden = false;
    const qs = new URLSearchParams(); const st = document.getElementById('fbadm-status').value, kd = document.getElementById('fbadm-kind').value;
    if (st) qs.set('status', st); if (kd) qs.set('kind', kd);
    let data; try { data = await api.get('/admin/feedback' + (qs.toString() ? '?' + qs : '')); } catch (e) { document.getElementById('fbadm-body').innerHTML = '<tr><td colspan="6">' + escapeHtml((e && e.message) || 'Não foi possível carregar as opiniões.') + '</td></tr>'; return; }
    const sum = data.summary || { byKind: [], byStatus: [] };
    document.getElementById('fbadm-sum').innerHTML = [...sum.byKind.map((k) => '<span>' + escapeHtml(KIND[k.kind] || k.kind) + ': ' + k.n + (k.avg_rating ? ' · média ' + k.avg_rating : '') + '</span>'), ...sum.byStatus.map((x) => '<span>' + ({ new: 'Novas', read: 'Lidas', done: 'Resolvidas' }[x.status] || x.status) + ': ' + x.n + '</span>')].join('');
    document.getElementById('fbadm-body').innerHTML = data.feedback.length ? data.feedback.map((f) => '<tr class="fbadm-item"><td data-label="Tipo">' + escapeHtml(KIND[f.kind] || f.kind) + '</td><td data-label="Recurso">' + escapeHtml([f.target, f.page].filter(Boolean).join(' · ') || '—') + '</td><td data-label="Nota">' + (f.rating || '—') + '</td><td data-label="Comentário"><p>' + (f.comment ? escapeHtml(f.comment) : '—') + '</p><small>' + escapeHtml(f.user || '') + '</small></td><td data-label="Quando">' + formatDate(f.at) + '</td><td data-label="Status"><select data-fbst="' + f.id + '" aria-label="Status da opinião ' + f.id + '">' + [['new', 'Nova'], ['read', 'Lida'], ['done', 'Resolvida']].map(([v, l]) => '<option value="' + v + '"' + (f.status === v ? ' selected' : '') + '>' + l + '</option>').join('') + '</select></td></tr>').join('') : '<tr><td colspan="6">Nenhuma opinião por aqui ainda.</td></tr>';
    document.querySelectorAll('[data-fbst]').forEach((sel) => { sel.onchange = async () => { try { await api.put('/admin/feedback/' + sel.dataset.fbst + '/status', { status: sel.value }); showDemoToast('Status atualizado.'); loadFeedback(); } catch (e) { showDemoToast((e && e.message) || 'Não foi possível atualizar.', 'error'); } }; });
  }
  ['fbadm-kind', 'fbadm-status'].forEach((id) => { const el = document.getElementById(id); if (el) el.onchange = loadFeedback; });

  // ---- temas (o servidor exige admin; tema com materiais só é removido transferindo-os para outro tema) ----
  const slugDe = (t) => String(t).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 100);
  $('tema-nome').addEventListener('input', () => { if (!$('tema-slug').dataset.mexeu) $('tema-slug').value = slugDe($('tema-nome').value); });
  $('tema-slug').addEventListener('input', () => { $('tema-slug').dataset.mexeu = '1'; });
  $('tema-novo').addEventListener('submit', async (e) => {
    e.preventDefault(); clearAlert('temas-alert');
    try {
      await api.post('/categories', { name: $('tema-nome').value.trim(), slug: $('tema-slug').value.trim(), color: $('tema-cor').value });
      $('tema-novo').reset(); delete $('tema-slug').dataset.mexeu; showAlert('temas-alert', 'success', 'Tema criado.'); loadTemas();
    } catch (err) { showAlert('temas-alert', 'error', err.message); }
  });
  // Diálogo para remover um tema COM materiais: obriga a escolher o tema de destino. Nada é excluído.
  function escolherDestino({ tema, total, publicados, conversas, outros }) {
    return new Promise((resolve) => {
      document.querySelectorAll('[data-tema-destino]').forEach((el) => el.remove());
      const root = document.createElement('div');
      root.className = 'confirm-modal-overlay'; root.setAttribute('data-tema-destino', 'true');
      const rasc = total - publicados;
      root.innerHTML = `
        <form class="confirm-modal tema-destino" role="dialog" aria-modal="true" aria-labelledby="td-titulo" aria-describedby="td-texto" novalidate>
          <button class="confirm-modal-close" type="button" aria-label="Fechar">${ICONS.x || '×'}</button>
          <div class="confirm-modal-content">
            <div class="confirm-modal-icon danger">${ICONS.trash}</div>
            <h3 id="td-titulo">Remover o tema “${escapeHtml(tema.name)}”?</h3>
            <div id="td-texto">
              <p>Este tema tem <b>${total} ${total === 1 ? 'material' : 'materiais'}</b> (${publicados} ${publicados === 1 ? 'publicado' : 'publicados'}${rasc ? `, ${rasc} ${rasc === 1 ? 'rascunho' : 'rascunhos'}` : ''})${conversas ? ` e ${conversas} ${conversas === 1 ? 'conversa' : 'conversas'} da Conect IA ligadas a ele` : ''}.</p>
              <p><b>Nenhum material será excluído.</b> Antes de remover o tema, tudo é transferido para o tema que você escolher abaixo.</p>
            </div>
            <label class="label" for="td-destino">Transferir para</label>
            <select class="input" id="td-destino" required>
              <option value="">Escolha um tema…</option>
              ${outros.map((c) => `<option value="${c.id}">${escapeHtml(c.name)} (${c.total} ${c.total === 1 ? 'material' : 'materiais'})</option>`).join('')}
            </select>
            <p class="field-hint" id="td-erro" role="alert"></p>
          </div>
          <div class="confirm-modal-actions">
            <button type="button" class="confirm-modal-btn cancel">Manter o tema</button>
            <button type="submit" class="confirm-modal-btn confirm danger">Transferir e remover</button>
          </div>
        </form>`;
      document.body.appendChild(root);
      let liberar = () => {};
      const fechar = (v) => { liberar(); root.remove(); resolve(v); };
      const form = root.querySelector('form'), sel = root.querySelector('#td-destino');
      root.querySelector('.cancel').onclick = () => fechar(null);
      root.querySelector('.confirm-modal-close').onclick = () => fechar(null);
      root.addEventListener('click', (e) => { if (e.target === root) fechar(null); });
      form.onsubmit = (e) => {
        e.preventDefault();
        if (!sel.value) { root.querySelector('#td-erro').textContent = 'Escolha para qual tema os materiais vão.'; sel.setAttribute('aria-invalid', 'true'); sel.focus(); return; }
        fechar(Number(sel.value));
      };
      liberar = ConectModal.ativar(form, { onEscape: () => fechar(null), foco: '#td-destino' });
    });
  }

  let temasCache = [];
  async function verMateriais(id, btn) {
    const linha = document.getElementById('tema-det-' + id), aberto = btn.getAttribute('aria-expanded') === 'true';
    if (aberto) { linha.hidden = true; btn.setAttribute('aria-expanded', 'false'); return; }
    linha.hidden = false; btn.setAttribute('aria-expanded', 'true');
    const box = linha.querySelector('.admin-tema-mats'); box.innerHTML = '<p class="muted-copy">Carregando materiais…</p>';
    try {
      const d = await api.get(`/admin/categories/${id}/resources`);
      box.innerHTML = (d.resources.length ? `<ul class="admin-tema-lista">${d.resources.map((r) => `<li>
          <span class="pub-sit ${r.published ? 'is-pub' : 'is-draft'}">${r.published ? 'Publicado' : 'Rascunho'}</span>
          ${r.published ? `<a href="artigo.html?id=${Number(r.id)}">${escapeHtml(r.title)}</a>` : `<span>${escapeHtml(r.title)}</span>`}
          <small>${escapeHtml(r.type || '')}${r.author_name ? ' · ' + escapeHtml(r.author_name) : ''}</small></li>`).join('')}</ul>` : '<p class="muted-copy">Nenhum material neste tema.</p>')
        + (d.conversas ? `<p class="muted-copy">${d.conversas} ${d.conversas === 1 ? 'conversa' : 'conversas'} da Conect IA também ${d.conversas === 1 ? 'está ligada' : 'estão ligadas'} a este tema.</p>` : '')
        + '<p class="muted-copy">Para mudar um material de tema, edite-o em <a href="publicacoes.html">Publicações</a>.</p>';
    } catch (err) { box.innerHTML = `<p class="muted-copy">${escapeHtml(err.message || 'Não foi possível carregar os materiais.')}</p>`; }
  }

  async function removerTema(id) {
    const c = temasCache.find((x) => Number(x.id) === Number(id)); if (!c) return;
    let d; try { d = await api.get(`/admin/categories/${id}/resources`); } catch (err) { showAlert('temas-alert', 'error', err.message); return; }
    const total = d.resources.length, publicados = d.resources.filter((r) => r.published).length;
    let url = `/categories/${id}`;
    if (total === 0) {
      const msg = 'O tema não tem materiais e deixa de aparecer na Biblioteca.' + (d.conversas ? ` ${d.conversas} ${d.conversas === 1 ? 'conversa da Conect IA ligada a ele fica' : 'conversas da Conect IA ligadas a ele ficam'} sem tema (nenhuma é apagada).` : '');
      if (!(await confirmConectTea({ title: `Remover o tema “${c.name}”?`, message: msg, confirmText: 'Remover tema', cancelText: 'Manter', danger: true }))) return;
    } else {
      const outros = temasCache.filter((x) => Number(x.id) !== Number(id));
      if (!outros.length) { showAlert('temas-alert', 'error', 'Crie outro tema antes: os materiais precisam de um tema de destino.'); return; }
      const destino = await escolherDestino({ tema: c, total, publicados, conversas: d.conversas, outros });
      if (!destino) return;
      url += `?transferirPara=${destino}`;
    }
    try {
      const r = await api.delete(url);
      const destinoNome = r && r.transferidoPara ? (temasCache.find((x) => Number(x.id) === Number(r.transferidoPara)) || {}).name : '';
      showAlert('temas-alert', 'success', r && r.transferidoPara ? `Tema removido. ${r.materiais} ${r.materiais === 1 ? 'material foi transferido' : 'materiais foram transferidos'} para “${destinoNome}”.` : 'Tema removido.');
      loadTemas();
    } catch (err) { showAlert('temas-alert', 'error', err.message); loadTemas(); }
  }

  async function loadTemas() {
    if (typeof DEMO_MODE !== 'undefined' && DEMO_MODE) { $('temas-sec').hidden = true; return; }
    let dados; try { dados = await api.get('/admin/categories'); } catch (err) { showAlert('temas-alert', 'error', err.message); return; }
    temasCache = dados.categories;
    $('temas-lista').innerHTML = dados.categories.map((c) => `<tr>
      <td data-label="Tema"><div class="admin-tema"><label class="sr-only" for="tc-${c.id}">Cor de ${escapeHtml(c.name)}</label><input type="color" class="admin-cor" id="tc-${c.id}" value="${/^#[0-9a-fA-F]{6}$/.test(c.color || '') ? c.color : '#5A93E0'}">
        <label class="sr-only" for="tn-${c.id}">Nome do tema</label><input class="input" id="tn-${c.id}" value="${escapeHtml(c.name)}" maxlength="100"></div></td>
      <td data-label="Endereço"><code>${escapeHtml(c.slug)}</code></td>
      <td data-label="Materiais"><button type="button" class="admin-link" data-tema-ver="${c.id}" aria-expanded="false" aria-controls="tema-det-${c.id}">${c.total} ${c.total === 1 ? 'material' : 'materiais'}${c.total ? ` <small>(${c.publicados} publ.${c.total - c.publicados ? `, ${c.total - c.publicados} rasc.` : ''})</small>` : ''}</button></td>
      <td class="admin-acts-cell" data-label="Ações"><div class="admin-acts"><button type="button" class="admin-act" data-tema-salvar="${c.id}" aria-label="Salvar o tema ${escapeHtml(c.name)}">${ICONS.check}<span>Salvar</span></button>
        <button type="button" class="admin-act admin-act--danger" data-tema-remover="${c.id}" aria-label="Remover o tema ${escapeHtml(c.name)}">${ICONS.trash}<span>Remover</span></button></div></td>
    </tr>
    <tr class="admin-tema-det" id="tema-det-${c.id}" hidden><td colspan="4"><div class="admin-tema-mats" aria-live="polite"></div></td></tr>`).join('');
    document.querySelectorAll('[data-tema-ver]').forEach((b) => b.onclick = () => verMateriais(b.dataset.temaVer, b));
    document.querySelectorAll('[data-tema-salvar]').forEach((b) => b.onclick = async () => {
      const id = b.dataset.temaSalvar;
      try { await api.put(`/categories/${id}`, { name: $('tn-' + id).value.trim(), color: $('tc-' + id).value }); showAlert('temas-alert', 'success', 'Tema atualizado.'); loadTemas(); }
      catch (err) { showAlert('temas-alert', 'error', err.message); }
    });
    document.querySelectorAll('[data-tema-remover]').forEach((b) => b.onclick = () => removerTema(b.dataset.temaRemover));
  }

  // ---- avaliações 👍/👎 da Conect IA (só contagens; a rota exige admin no servidor) ----
  const MOTIVOS = { incorreta: 'Informação incorreta', confusa: 'Difícil de entender', generica: 'Genérica demais', longa: 'Longa demais', outro: 'Outro motivo', sem_motivo: 'Sem motivo informado' };
  const pct = (a, t) => (t ? Math.round((a / t) * 100) + '%' : '—');
  async function loadAvaliacoes() {
    if (typeof DEMO_MODE !== 'undefined' && DEMO_MODE) return;
    const box = $('iaav-corpo');
    $('iaav').hidden = false;
    let d; try { d = await api.get('/admin/ai-ratings?dias=' + encodeURIComponent($('iaav-dias').value)); }
    catch (e) { box.innerHTML = `<p class="muted-copy">${escapeHtml((e && e.message) || 'Não foi possível carregar as avaliações.')}</p>`; return; }
    if (!d.available) { box.innerHTML = '<p class="muted-copy">A avaliação das respostas ainda não está ativa neste servidor: falta aplicar a migração 011 no banco. O chat funciona normalmente, só sem os botões 👍/👎.</p>'; return; }
    const p = d.period, total = p.up + p.down;
    const rotPeriodo = $('iaav-dias').selectedOptions[0].textContent.toLowerCase();
    box.innerHTML = `
      <div class="fbadm-sum"><span>👍 Úteis: ${p.up}</span><span>👎 Não ajudaram: ${p.down}</span><span>Aprovação: ${pct(p.up, total)}</span><span>Desde o início: ${d.allTime.up} 👍 · ${d.allTime.down} 👎</span>${p.withCited ? `<span>Com materiais citados: ${p.withCited} (${pct(p.upWithCited, p.withCited)} úteis)</span>` : ''}</div>
      ${total === 0 ? `<p class="muted-copy">Nenhuma avaliação nos ${escapeHtml(rotPeriodo.replace(/^últimos?\s*/, ''))}.</p>` : ''}
      ${d.reasons.length ? `<div class="card admin-wrap" style="padding:6px;overflow-x:auto"><table class="admin-table"><caption class="sr-only">Motivos das respostas que não ajudaram</caption><thead><tr><th>Motivo do 👎</th><th>Quantidade</th></tr></thead><tbody>${d.reasons.map((r) => `<tr><td data-label="Motivo">${escapeHtml(MOTIVOS[r.reason] || r.reason)}</td><td data-label="Quantidade">${r.n}</td></tr>`).join('')}</tbody></table></div>` : ''}
      ${d.weeks.length ? `<div class="card admin-wrap" style="padding:6px;overflow-x:auto;margin-top:12px"><table class="admin-table"><caption class="sr-only">Avaliações por semana (últimas 8 semanas)</caption><thead><tr><th>Semana a partir de</th><th>👍 Úteis</th><th>👎 Não ajudaram</th></tr></thead><tbody>${d.weeks.map((w) => `<tr><td data-label="Semana">${formatDate(w.start + 'T12:00:00')}</td><td data-label="Úteis">${w.up}</td><td data-label="Não ajudaram">${w.down}</td></tr>`).join('')}</tbody></table></div>` : ''}`;
  }
  $('iaav-dias').addEventListener('change', loadAvaliacoes);

  load();
  loadFeedback();
  loadTemas();
  loadAvaliacoes();
})();
