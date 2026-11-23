// ============================================================
// access.js — preferências de leitura aplicadas em TODAS as páginas, na hora (sem recarregar).
//   espaço entre linhas · espaço entre letras · leitura simplificada
// (tamanho da fonte = font-scale.js · movimento = reduce-motion.js · contraste = theme.js)
// Guarda no navegador para aparecer já no primeiro desenho da página; quem salva na conta é ConectMe (js/me.js).
// ============================================================
const ConectAccess = (() => {
  const KEYS = { lineSpacing: 'conectTea:lineSpacing', letterSpacing: 'conectTea:letterSpacing', simpleReading: 'conectTea:simpleReading' };
  const LEVELS = ['normal', 'medium', 'large'];
  const level = (v) => (LEVELS.includes(v) ? v : 'normal');
  function read() {
    let l = 'normal', t = 'normal', s = false;
    try { l = level(localStorage.getItem(KEYS.lineSpacing)); t = level(localStorage.getItem(KEYS.letterSpacing)); s = localStorage.getItem(KEYS.simpleReading) === '1'; } catch (_) { /* sem armazenamento */ }
    return { lineSpacing: l, letterSpacing: t, simpleReading: s };
  }
  function apply(p = read()) {
    const h = document.documentElement;
    h.setAttribute('data-line', p.lineSpacing); h.setAttribute('data-letters', p.letterSpacing);
    h.classList.toggle('simple-reading', !!p.simpleReading);
    window.dispatchEvent(new CustomEvent('conect:access', { detail: p }));
  }
  function set(patch) {
    const cur = read(), next = { ...cur, ...patch };
    try {
      localStorage.setItem(KEYS.lineSpacing, level(next.lineSpacing)); localStorage.setItem(KEYS.letterSpacing, level(next.letterSpacing));
      localStorage.setItem(KEYS.simpleReading, next.simpleReading ? '1' : '0');
    } catch (_) { /* aplica mesmo assim nesta página */ }
    next.lineSpacing = level(next.lineSpacing); next.letterSpacing = level(next.letterSpacing); next.simpleReading = !!next.simpleReading;
    apply(next); return next;
  }
  apply();
  return { get: read, set, apply, LEVELS };
})();
