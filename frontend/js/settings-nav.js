// ============================================================
// Submenu de Configurações (Perfil / Preferências / Sobre). As ferramentas ficam só no menu lateral principal.
// ============================================================
function renderSettingsSidebar(active) {
  const el = document.getElementById('settings-sidebar');
  if (!el) return;
  const items = [
    { id: 'perfil', label: 'Perfil', href: 'configuracoes-perfil.html' },
    { id: 'preferencias', label: 'Preferências', href: 'configuracoes-notificacoes.html' },
    { id: 'sobre', label: 'Sobre', href: 'configuracoes-sobre.html' },
  ];
  el.innerHTML = items.map((i) => `<a href="${i.href}" class="${i.id === active ? 'active' : ''}">${i.label}</a>`).join('');
}
