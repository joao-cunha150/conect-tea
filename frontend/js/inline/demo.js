// Script da página demo.html (movido do HTML para permitir CSP sem 'unsafe-inline').
// As contas de demonstração só existem no modo demonstração (dados no navegador). Na API real elas não funcionam.
async function enter(id) {
  if (typeof DEMO_MODE === 'undefined' || !DEMO_MODE) {
    const s = document.getElementById('demo-status');
    s.hidden = false;
    s.textContent = 'Este endereço usa a API real com banco de dados: as contas de demonstração não existem aqui. Use "Entrar" ou "Criar conta".';
    return;
  }
  const data = await demoPronto();   // mesma base usada por js/api.js (chave versionada no localStorage)
  const u = data.users.find((x) => x.id === id);
  if (!u) { window.resetConectTeaDemo(); return; }
  localStorage.setItem('conectTea:token', 'demo-token-' + id);
  localStorage.setItem('conectTea:user', JSON.stringify({ id: u.id, name: u.name, email: u.email, role: u.role, avatarUrl: u.avatarUrl, phone: u.phone, birthDate: u.birthDate, bio: u.bio }));
  location.href = 'painel.html';
}
document.getElementById('login-user').onclick = () => enter(2);
document.getElementById('login-admin').onclick = () => enter(1);
document.getElementById('reset').onclick = async () => {
  if (await confirmConectTea({ title: 'Resetar demonstração?', message: 'Isso apagará os dados locais de teste e restaurará as contas e conteúdos de demonstração.', confirmText: 'Resetar dados', cancelText: 'Cancelar', danger: true })) window.resetConectTeaDemo();
};
