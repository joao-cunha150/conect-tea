// ============================================================
// Reduzir movimento — aplicado em toda página, não só na tela onde
// é escolhido. Some com transições/animações para quem for sensível
// a estímulos visuais.
// ============================================================
(function initReduceMotion() {
  const enabled = localStorage.getItem('conectTea:reduceMotion') === '1';
  document.documentElement.classList.toggle('reduce-motion', enabled);
})();
