// Script da página entrar.html (movido do HTML para permitir CSP sem 'unsafe-inline').
redirectIfLoggedIn();
Acesso.init();
if (new URLSearchParams(location.search).get('sessao') === 'expirada') showAlert('alert-box', 'error', 'Sua sessão expirou. Entre novamente para continuar.');

document.getElementById('login-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  clearAlert('alert-box');
  const btn = document.getElementById('submit-btn');
  btn.disabled = true;
  btn.textContent = 'Entrando…';
  try {
    await login(document.getElementById('email').value, document.getElementById('password').value);
    location.href = 'painel.html';
  } catch (err) {
    showAlert('alert-box', 'error', err.message || 'Não foi possível entrar. Verifique seus dados.');
    btn.disabled = false;
    btn.textContent = 'Entrar';
  }
});
