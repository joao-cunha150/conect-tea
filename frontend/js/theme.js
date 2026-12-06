// ============================================================
// Tema claro/escuro
// ============================================================
(function initTheme() {
  // Tema: claro é o padrão desde a identidade "Acolhida" (Fase 3). Quem já escolheu um tema continua com ele.
  const saved = localStorage.getItem('conectTea:theme') || 'light';
  document.documentElement.setAttribute('data-theme', saved);
  document.documentElement.classList.toggle('high-contrast', localStorage.getItem('conectTea:highContrast') === '1');
})();

function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme');
  const next = current === 'light' ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('conectTea:theme', next);
  const icon = document.getElementById('theme-icon');
  if (icon) icon.innerHTML = next === 'light' ? ICONS.moon : ICONS.sun;
}
