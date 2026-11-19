// ============================================================
// comfort.js — Conforto sensorial: Padrão · Calmo · Mínimo
// ------------------------------------------------------------
// Guarda a escolha só neste navegador (localStorage) e aplica data-comfort no <html>.
//   default efeitos completos (peças flutuam devagar, vidro, brilho)
//   calm    sem movimento contínuo, sem vidro desfocado, brilho reduzido
//   minimal sem animação, superfícies sólidas, peças chapadas, contraste máximo
// "Reduzir movimento" do sistema ou do site sempre vale por cima de qualquer modo.
// ============================================================
(function () {
  const KEY = 'conectTea:comfort';
  const MODES = [['default', 'Padrão'], ['calm', 'Calmo'], ['minimal', 'Mínimo']];
  const valid = (m) => MODES.some(([k]) => k === m);
  const read = () => { try { const m = localStorage.getItem(KEY); return valid(m) ? m : 'default'; } catch (e) { return 'default'; } };
  const apply = (m) => document.documentElement.setAttribute('data-comfort', m);
  apply(read());

  function set(mode) {
    if (!valid(mode)) return;
    try { localStorage.setItem(KEY, mode); } catch (e) { /* sem armazenamento: vale só nesta página */ }
    apply(mode);
    document.querySelectorAll('[data-comfort-switch]').forEach(sync);
    document.dispatchEvent(new CustomEvent('conect:comfort', { detail: { mode } }));
  }

  function sync(root) {
    const cur = read();
    root.querySelectorAll('button[role="radio"]').forEach((b) => {
      const on = b.dataset.mode === cur;
      b.setAttribute('aria-checked', on ? 'true' : 'false');
      b.tabIndex = on ? 0 : -1;
    });
  }

  // Monta o seletor (grupo de rádio acessível, com setas do teclado) dentro de um elemento.
  function mount(target) {
    if (!target) return;
    const root = document.createElement('div');
    root.className = 'comfort-switch';
    root.setAttribute('role', 'radiogroup');
    root.setAttribute('aria-label', 'Conforto sensorial');
    root.setAttribute('data-comfort-switch', '');
    root.innerHTML = MODES.map(([k, n]) => `<button type="button" role="radio" data-mode="${k}" aria-checked="false">${n}</button>`).join('');
    root.addEventListener('click', (e) => { const b = e.target.closest('button[data-mode]'); if (b) set(b.dataset.mode); });
    root.addEventListener('keydown', (e) => {
      const i = MODES.findIndex(([k]) => k === read());
      let n = null;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') n = (i + 1) % MODES.length;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = (i + MODES.length - 1) % MODES.length;
      if (n !== null) { e.preventDefault(); set(MODES[n][0]); root.querySelector(`[data-mode="${MODES[n][0]}"]`).focus(); }
    });
    target.appendChild(root);
    sync(root);
  }

  window.ConectComfort = { get: read, set, mount, modes: MODES.map(([k]) => k) };
})();
