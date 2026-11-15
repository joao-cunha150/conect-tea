(function () {
  const ready = () => {
    document.documentElement.classList.add('app-ready');
    if ('serviceWorker' in navigator && location.protocol !== 'file:') {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    }
    document.addEventListener('keydown', (e) => {
      const tag = (document.activeElement?.tagName || '').toLowerCase();
      const typing = tag === 'input' || tag === 'textarea' || document.activeElement?.isContentEditable;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' && !typing) {
        e.preventDefault(); document.getElementById('btn-global-search')?.click();
      }
      if (e.key === 'Escape') document.querySelector('[data-close]')?.click();
    });
    document.querySelectorAll('a[href]').forEach(a => {
      a.addEventListener('click', () => a.classList.add('link-loading'));
    });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready); else ready();
})();
