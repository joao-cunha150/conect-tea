// Script da página recuperar-senha.html (movido do HTML para permitir CSP sem 'unsafe-inline').
Acesso.init();

document.getElementById('forgot-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  clearAlert('alert-box');
  const btn = document.getElementById('submit-btn');
  btn.disabled = true;
  btn.textContent = 'Enviando…';
  try {
    const data = await api.post('/auth/forgot-password', { email: document.getElementById('email').value });
    // Honestidade: se o servidor não tem e-mail configurado, avisa em vez de prometer uma mensagem que não vai chegar.
    if (data.mailConfigured === false && !data.devToken) showAlert('alert-box', 'error', 'O envio de e-mail ainda não está ativo neste servidor, então nenhuma mensagem será enviada. Fale com o administrador do Conect TEA para ativar o envio ou redefinir sua senha.');
    else showAlert('alert-box', 'success', data.message);
    if (data.devToken) {
      const hint = document.getElementById('dev-token-hint');
      hint.style.display = 'block';
      // Só aparece em desenvolvimento local (o servidor publicado nunca devolve devToken).
hint.textContent = 'Modo desenvolvimento — ';
const a = document.createElement('a');
a.href = 'redefinir-senha.html?token=' + encodeURIComponent(data.devToken);
a.textContent = 'redefinir agora';
hint.appendChild(a);
    }
  } catch (err) {
    showAlert('alert-box', 'error', err.message);
  } finally {
    btn.disabled = false;
    btn.textContent = 'Enviar instruções';
  }
});
