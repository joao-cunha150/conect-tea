// ============================================================
// Catálogo do site sob demanda (ConectCatalogo)
// Os arquivos catalog*.js somam cerca de 350 KB. Antes eles eram carregados (e interpretados) em TODAS as páginas,
// atrasando a primeira exibição mesmo onde não eram usados. Agora:
//  • Biblioteca, Explorar e a página inicial continuam carregando o catálogo direto no HTML (usam tudo dele);
//  • as demais páginas carregam só quando precisam: modo demonstração (para criar os dados de exemplo),
//    Painel e Chat (temas e faixa da Biblioteca), sugestão do dia de material da Biblioteca e o número de materiais
//    no menu — este último fica guardado no navegador e só é recalculado em segundo plano, sem bloquear a página.
// Uso: ConectCatalogo.carregar().then(...)   |   ConectCatalogo.pronto()   |   ConectCatalogo.total()
// ============================================================
(function () {
  // Mesmas versões (?v=) usadas nos <script> das páginas que carregam o catálogo direto, para aproveitar o cache.
  const ARQUIVOS = ['js/catalog.js?v=1', 'js/catalog-ampliado.js?v=1', 'js/catalog-ampliado-2.js?v=1', 'js/catalog-ampliado-3.js?v=3'];
  const META = 'js/catalog-meta.js?v=3';
  const CHAVE_TOTAL = 'conectTea:totalBiblioteca';
  let promessa = null, promessaMeta = null;

  const pronto = () => typeof CATALOG_RESOURCES !== 'undefined' && typeof CATALOG_THEMES !== 'undefined';
  const lerTotal = () => { try { return Number(localStorage.getItem(CHAVE_TOTAL)) || 0; } catch (_) { return 0; } };

  // Guarda o total e atualiza o número ao lado de "Biblioteca" no menu lateral (se a página já tiver o menu).
  function registrarTotal() {
    if (!pronto()) return;
    const n = CATALOG_RESOURCES.length;
    try { localStorage.setItem(CHAVE_TOTAL, String(n)); } catch (_) { /* sem armazenamento: só não guarda */ }
    document.querySelectorAll('[data-count="biblioteca"]').forEach((em) => {
      em.textContent = String(n); em.setAttribute('aria-label', `${n} materiais`); em.hidden = false;
    });
  }

  // Scripts inseridos com async = false executam na ordem em que foram inseridos (catalog.js antes dos que dão push).
  function inserir(src) {
    return new Promise((ok, falha) => {
      const s = document.createElement('script');
      s.src = src; s.async = false;
      s.onload = ok;
      s.onerror = () => falha(new Error('Não foi possível carregar o catálogo da Biblioteca (' + src + ').'));
      document.head.appendChild(s);
    });
  }

  function carregar({ meta = false } = {}) {
    if (!promessa) {
      promessa = (pronto() ? Promise.resolve() : Promise.all(ARQUIVOS.map(inserir)))
        .then(() => { registrarTotal(); document.dispatchEvent(new CustomEvent('conect:catalogo')); })
        .catch((e) => { promessa = null; throw e; });   // falhou (rede): permite tentar de novo depois
    }
    if (!meta) return promessa;
    if (!promessaMeta) {
      promessaMeta = (window.CATALOG_META ? Promise.resolve() : inserir(META)).catch((e) => { promessaMeta = null; throw e; });
    }
    return Promise.all([promessa, promessaMeta]).then(() => undefined);
  }

  // Executa fn quando o navegador estiver ocioso (sem disputar com a página que está abrindo).
  function quandoOcioso(fn) {
    if ('requestIdleCallback' in window) window.requestIdleCallback(fn, { timeout: 4000 });
    else setTimeout(fn, 1500);
  }

  window.ConectCatalogo = {
    pronto,
    carregar,
    quandoOcioso,
    // Total de materiais do catálogo: o real, se já carregado; senão o último guardado neste navegador (0 = ainda não sabe).
    total: () => (pronto() ? CATALOG_RESOURCES.length : lerTotal()),
  };
  if (pronto()) registrarTotal();
})();
