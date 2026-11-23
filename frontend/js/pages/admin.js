(async function () {
  const user = await requireAuth();
  if (!user) return;
  requireAdmin(user);
  renderTopNav(user, null);

  async function load() {
    const stats = await api.get('/admin/stats');
    document.getElementById('admin-stats').innerHTML = `
      <div class="card dash-stat">${ICONS.users}<div class="num">${stats.users}</div><div class="lbl">Usuários</div></div>
      <div class="card dash-stat">${ICONS.bookOpen}<div class="num">${stats.resources}</div><div class="lbl">Recursos</div></div>
      <div class="card dash-stat">${ICONS.messageCircle}<div class="num">${stats.conversations}</div><div class="lbl">Conversas</div></div>
      <div class="card dash-stat">${ICONS.messageSquare}<div class="num">${stats.messages}</div><div class="lbl">Mensagens</div></div>`;

    const usersData = await api.get('/admin/users');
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
        <td>${u.id !== user.id ? `<button type="button" class="admin-del" data-del-user="${u.id}" aria-label="Remover ${escapeHtml(u.name)}">${ICONS.trash}</button>` : ''}</td>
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

  load();
  loadFeedback();
})();
