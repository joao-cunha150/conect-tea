// Script das páginas privacidade.html e termos.html (públicas: funcionam sem login).
// Desenha o logotipo e faz o "Voltar" retornar à página anterior do próprio site (sem isso, vai para a inicial).
(() => {
  const marca = document.getElementById('lg-marca');
  if (marca && typeof ConectBrand !== 'undefined') marca.innerHTML = ConectBrand.lockup();
  const voltar = document.getElementById('lg-voltar');
  let veioDoSite = false;
  try { veioDoSite = !!document.referrer && new URL(document.referrer).origin === location.origin; } catch (_) { veioDoSite = false; }
  if (voltar && veioDoSite && history.length > 1) {
    voltar.addEventListener('click', (e) => { e.preventDefault(); history.back(); });
  }
})();
