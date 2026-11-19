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
        <td>${escapeHtml(u.name)}</td>
        <td>${escapeHtml(u.email)}</td>
        <td>
          <select data-role="${u.id}" ${u.id === user.id ? 'disabled' : ''}>
            <option value="user" ${u.role === 'user' ? 'selected' : ''}>Usuário</option>
            <option value="professional" ${u.role === 'professional' ? 'selected' : ''}>Profissional</option>
            <option value="admin" ${u.role === 'admin' ? 'selected' : ''}>Admin</option>
          </select>
        </td>
        <td>${formatDate(u.created_at)}</td>
        <td>${u.id !== user.id ? `<span data-del-user="${u.id}" style="cursor:pointer;color:var(--pillar-coral)">${ICONS.trash}</span>` : ''}</td>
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

  load();
})();
