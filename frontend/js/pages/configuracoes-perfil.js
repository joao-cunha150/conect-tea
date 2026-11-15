(async function () {
  const user = await requireAuth();
  if (!user) return;
  renderTopNav(user, 'configuracoes');
  renderSettingsSidebar('perfil');

  try {
    const [favData, histData, convData] = await Promise.all([api.get('/favorites'), api.get('/history'), api.get('/chat/conversations')]);
    const progress = document.getElementById('profile-progress');
    const plan = typeof ConectExperience !== 'undefined' ? ConectExperience.progress() : { percent: 0 };
    if (progress) progress.innerHTML = `
      <a class="mini-stat mini-stat-link" href="favoritos.html"><strong>${favData.favorites.length}</strong><span>Favoritos</span><small>Conteúdos salvos</small></a>
      <a class="mini-stat mini-stat-link" href="historico.html"><strong>${histData.history.length}</strong><span>Itens lidos</span><small>Seu histórico</small></a>
      <a class="mini-stat mini-stat-link" href="chat.html"><strong>${convData.conversations.length}</strong><span>Conversas</span><small>Histórico da IA</small></a>
      <a class="mini-stat mini-stat-link" href="meu-plano.html"><strong>${plan.percent}%</strong><span>Meu plano</span><small>Acompanhar jornada</small></a>`;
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

  document.getElementById('password-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    clearAlert('alert-box');
    try {
      await api.put('/users/password', {
        currentPassword: document.getElementById('f-current-password').value,
        newPassword: document.getElementById('f-new-password').value,
      });
      document.getElementById('password-form').reset();
      showAlert('alert-box', 'success', 'Senha alterada com sucesso.');
    } catch (err) {
      showAlert('alert-box', 'error', err.message);
    }
  });
})();
