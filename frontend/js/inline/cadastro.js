// Script da página cadastro.html (movido do HTML para permitir CSP sem 'unsafe-inline').
redirectIfLoggedIn();
Acesso.init();

document.getElementById('register-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  clearAlert('alert-box');
  const password = document.getElementById('password').value;
  const confirm = document.getElementById('confirm').value;
  if (password !== confirm) return showAlert('alert-box', 'error', 'As senhas não coincidem.');
  const problem = passwordProblem(password);
if (problem) return showAlert('alert-box', 'error', problem);

  const btn = document.getElementById('submit-btn');
  btn.disabled = true;
  btn.textContent = 'Criando conta…';
  try {
    await register(document.getElementById('name').value, document.getElementById('email').value, password);
    location.href = 'painel.html';
  } catch (err) {
    showAlert('alert-box', 'error', err.message || 'Não foi possível criar sua conta.');
    btn.disabled = false;
    btn.textContent = 'Criar conta';
  }
});
