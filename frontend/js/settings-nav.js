// ============================================================
// Submenu de Configurações (Perfil / Notificações / Sobre / Ferramentas)
// ============================================================
function renderSettingsSidebar(active) {
  const el = document.getElementById('settings-sidebar');
  if (!el) return;
  const items = [
    { id: 'perfil', label: 'Perfil', href: 'configuracoes-perfil.html' },
    { id: 'preferencias', label: 'Preferências', href: 'configuracoes-notificacoes.html' },
    { id: 'sobre', label: 'Sobre', href: 'configuracoes-sobre.html' },
    { id: 'ferramentas', label: 'Ferramentas', href: 'configuracoes-ferramentas.html' },
  ];
  el.innerHTML = items.map((i) => `<a href="${i.href}" class="${i.id === active ? 'active' : ''}">${i.label}</a>`).join('');
}
