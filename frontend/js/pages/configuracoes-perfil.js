(async function () {
  const user = await requireAuth();
  if (!user) return;
  renderTopNav(user, 'configuracoes');
  renderSettingsSidebar('perfil');

  try {
    const [favData, histData, convData] = await Promise.all([api.get('/favorites'), api.get('/history'), api.get('/chat/conversations')]);
    const progress = document.getElementById('profile-progress');
    const plan = typeof ConectExperience !== 'undefined' ? ConectExperience.setup() : { percent: 0 };
    if (progress) progress.innerHTML = `
      <a class="mini-stat mini-stat-link" href="favoritos.html"><strong>${favData.favorites.length}</strong><span>Favoritos</span><small>Conteúdos salvos</small></a>
      <a class="mini-stat mini-stat-link" href="historico.html"><strong>${histData.history.length}</strong><span>Itens lidos</span><small>Seu histórico</small></a>
      <a class="mini-stat mini-stat-link" href="chat.html"><strong>${convData.conversations.length}</strong><span>Conversas</span><small>Histórico da IA</small></a>
      <a class="mini-stat mini-stat-link" href="meu-plano.html"><strong>${plan.percent}%</strong><span>Plano configurado</span><small>Ver meu plano</small></a>`;
  } catch (e) { /* mantém perfil disponível mesmo se os dados não carregarem */ }


  document.getElementById('avatar').innerHTML = avatarInnerHtml(user);
  document.getElementById('edit-pencil').innerHTML = ICONS.pencil.replace('width="18" height="18"', 'width="13" height="13"');
  document.getElementById('ic-user').innerHTML = ICONS.user;
  document.getElementById('ic-mail').innerHTML = ICONS.mail;
  document.getElementById('ic-phone').innerHTML = ICONS.phone;
  document.getElementById('ic-cal').innerHTML = ICONS.calendar;
  document.getElementById('ic-msg').innerHTML = ICONS.messageSquare;

  let pendingAvatarUrl = user.avatarUrl || null;

  document.getElementById('edit-pencil').onclick = () => document.getElementById('avatar-input').click();
  document.getElementById('avatar-input').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    clearAlert('alert-box');
    try {
      const dataUrl = await resizeImageFile(file);
      pendingAvatarUrl = dataUrl;
      document.getElementById('avatar').innerHTML = avatarInnerHtml({ avatarUrl: dataUrl, name: user.name });

      // Salva a foto imediatamente (sem precisar apertar "Salvar alterações")
      const data = await api.put('/users/profile', {
        name: document.getElementById('f-name').value || user.name,
        phone: document.getElementById('f-phone').value,
        birthDate: document.getElementById('f-birth').value,
        bio: document.getElementById('f-bio').value,
        avatarUrl: pendingAvatarUrl,
      });
      localStorage.setItem('conectTea:user', JSON.stringify(data.user));
      showAlert('alert-box', 'success', 'Foto de perfil atualizada.');
    } catch (err) {
      showAlert('alert-box', 'error', err.message || 'Não foi possível atualizar a foto.');
    }
  });

  document.getElementById('f-name').value = user.name || '';
  document.getElementById('f-email').value = user.email || '';
  document.getElementById('f-phone').value = user.phone || '';
  document.getElementById('f-birth').value = user.birthDate ? user.birthDate.slice(0, 10) : '';
  document.getElementById('f-bio').value = user.bio || '';

  document.getElementById('profile-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    clearAlert('alert-box');
    try {
      const data = await api.put('/users/profile', {
        name: document.getElementById('f-name').value,
        phone: document.getElementById('f-phone').value,
        birthDate: document.getElementById('f-birth').value,
        bio: document.getElementById('f-bio').value,
        avatarUrl: pendingAvatarUrl,
      });
      localStorage.setItem('conectTea:user', JSON.stringify(data.user));
      document.getElementById('avatar').innerHTML = avatarInnerHtml(data.user);
      showAlert('alert-box', 'success', 'Perfil atualizado com sucesso.');
    } catch (err) {
      showAlert('alert-box', 'error', err.message);
    }
  });

  // ---------- Seus dados: baixar tudo (servidor + o que as ferramentas guardam neste navegador) ----------
  const btnExportar = document.getElementById('btn-exportar');
  btnExportar.addEventListener('click', async () => {
    clearAlert('dados-alert');
    btnExportar.disabled = true; btnExportar.textContent = 'Preparando o arquivo…';
    try {
      const doServidor = await api.get('/users/me/export');
      const arquivo = { ...doServidor, dados_deste_navegador: ConectLocalData.coletar() };
      const blob = new Blob([JSON.stringify(arquivo, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = `conect-tea-meus-dados-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
      showAlert('dados-alert', 'success', 'Arquivo gerado. Ele tem dados pessoais: guarde em um lugar seguro e não compartilhe.');
    } catch (err) {
      showAlert('dados-alert', 'error', err.message || 'Não foi possível gerar o arquivo agora.');
    } finally { btnExportar.disabled = false; btnExportar.textContent = 'Baixar meus dados'; }
  });

  // ---------- Excluir minha conta: senha + frase de confirmação + confirmação final ----------
  document.getElementById('delete-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    clearAlert('excluir-alert');
    const password = document.getElementById('f-delete-password').value;
    const confirm = document.getElementById('f-delete-confirm').value.trim();
    if (confirm !== 'EXCLUIR MINHA CONTA') return showAlert('excluir-alert', 'error', 'Para confirmar, digite exatamente: EXCLUIR MINHA CONTA');
    if (!(await confirmConectTea({
      title: 'Excluir sua conta para sempre?',
      message: 'Todos os seus dados no servidor serão apagados agora e não poderão ser recuperados. Esta é a última confirmação.',
      confirmText: 'Sim, excluir minha conta',
      cancelText: 'Cancelar',
      danger: true,
    }))) return;
    try {
      await api.delete('/users/me', { password, confirm });
      if (document.getElementById('f-delete-local').checked) ConectLocalData.apagarPessoais();
      localStorage.removeItem('conectTea:token'); localStorage.removeItem('conectTea:user');
      location.href = 'index.html?conta=excluida';
    } catch (err) {
      showAlert('excluir-alert', 'error', err.message || 'Não foi possível excluir a conta agora.');
    }
  });

  document.getElementById('password-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    clearAlert('alert-box');
    const newPassword = document.getElementById('f-new-password').value;
    const problem = typeof passwordProblem === 'function' ? passwordProblem(newPassword, 'A nova senha') : null;
    if (problem) return showAlert('alert-box', 'error', problem);
    try {
      const data = await api.put('/users/password', {
        currentPassword: document.getElementById('f-current-password').value,
        newPassword,
      });
      // O servidor encerra as sessões antigas ao trocar a senha e devolve um token novo para ESTA sessão continuar ativa.
      if (data && data.token) localStorage.setItem('conectTea:token', data.token);
      document.getElementById('password-form').reset();
      showAlert('alert-box', 'success', data && data.otherSessionsEnded ? 'Senha alterada com sucesso. As outras sessões abertas com a senha antiga foram encerradas.' : 'Senha alterada com sucesso.');
    } catch (err) {
      showAlert('alert-box', 'error', err.message);
    }
  });
})();
