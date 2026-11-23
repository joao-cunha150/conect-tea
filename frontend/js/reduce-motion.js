// ============================================================
// Reduzir movimento — aplicado em toda página, não só na tela onde é escolhido. Some com transições/animações para quem for sensível
// a estímulos visuais. Vale a escolha do site OU o pedido do sistema operacional (prefers-reduced-motion): o sistema nunca é ignorado.
// ============================================================
(function initReduceMotion() {
  const mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  const apply = () => {
    const site = localStorage.getItem('conectTea:reduceMotion') === '1';
    document.documentElement.classList.toggle('reduce-motion', site || !!(mq && mq.matches));
    document.documentElement.classList.toggle('os-reduce-motion', !!(mq && mq.matches));
  };
  apply();
  if (mq && mq.addEventListener) mq.addEventListener('change', apply);
  window.addEventListener('conect:motion-pref', apply);   // a tela de Preferências avisa ao ligar/desligar
})();
