// Script da página redefinir-senha.html (movido do HTML para permitir CSP sem 'unsafe-inline').
Acesso.init();

const token = qs('token');
if (!token) showAlert('alert-box', 'error', 'Link inválido ou incompleto. Solicite a recuperação novamente.');

document.getElementById('reset-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  clearAlert('alert-box');
  const password = document.getElementById('password').value;
  const confirm = document.getElementById('confirm').value;
  if (password !== confirm) return showAlert('alert-box', 'error', 'As senhas não coincidem.');
const problem = passwordProblem(password);
if (problem) return showAlert('alert-box', 'error', problem);

  const btn = document.getElementById('submit-btn');
  btn.disabled = true;
  btn.textContent = 'Salvando…';
  try {
    const data = await api.post('/auth/reset-password', { token, password });
    showAlert('alert-box', 'success', data.message);
    setTimeout(() => location.href = 'entrar.html', 1800);
  } catch (err) {
    showAlert('alert-box', 'error', err.message);
    btn.disabled = false;
    btn.textContent = 'Redefinir senha';
  }
});
