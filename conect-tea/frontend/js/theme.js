// ============================================================
// Tema claro/escuro
// ============================================================
(function initTheme() {
  const saved = localStorage.getItem('conectTea:theme')
    || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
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
