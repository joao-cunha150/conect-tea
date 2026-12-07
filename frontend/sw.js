const CACHE = 'conect-tea-shell-v53';
const APP_SHELL = [
  './', './index.html', './chat.html', './biblioteca.html', './painel.html',
  './explorar.html', './meu-plano.html', './configuracoes-perfil.html',
  './configuracoes-notificacoes.html', './configuracoes-ferramentas.html',
  './configuracoes-sobre.html', './css/conect-v12.css', './css/encaixe3d.css', './css/biblioteca.css', './css/chat.css', './css/paginas.css', './css/sistema.css', './css/simulador.css', './css/acesso.css', './js/acesso.js', './css/painel.css', './css/landing.css', './css/ferramentas-ui.css', './css/ferramentas-novas.css', './css/central.css', './js/ferramentas-arte.js', './js/pages/ferramentas-central.js', './js/pages/ferramentas-novas.js', './js/scenarios-mais.js', './js/scenarios-mais2.js','./ferramentas.html', './js/brand.js', './assets/brand/favicon.svg', './simulador.html', './js/scenarios.js', './js/pages/simulador.js', './js/pages/biblioteca.js', './js/pages/chat.js', './js/api.js', './js/utils.js',
  './js/icons.js', './js/catalog.js', './js/catalog-loader.js', './js/catalog-ampliado.js', './js/catalog-ampliado-2.js', './js/catalog-ampliado-3.js', './js/catalog-meta.js', './js/daily-notifications.js', './js/me.js', './js/access.js', './css/acessibilidade.css', './css/novas-paginas.css', './primeiros-passos.html', './evolucao.html', './opiniao.html', './ajuda.html', './js/pages/primeiros-passos.js', './js/pages/evolucao.js', './js/pages/opiniao.js', './js/pages/ajuda.js', './css/alto-contraste.css', './js/scene3d.js', './js/comfort.js', './js/auth3d.js', './entrar.html', './cadastro.html', './js/theme.js', './js/topnav.js',
  './fonts/inter-variavel.woff2', './fonts/inter-tight-variavel.woff2',
  './js/inline/entrar.js', './js/inline/cadastro.js', './js/inline/index.js', './js/inline/chat.js', './js/inline/explorar.js',
  './privacidade.html', './termos.html', './css/legal.css', './js/inline/legal.js',
  './publicacoes.html', './js/pages/publicacoes.js', './js/resource-form-modal.js',
  './mundo-tea.html', './css/mundo-tea.css', './js/mundo-tea-dados.js', './js/pages/mundo-tea.js',
  './minha-rotina.html', './css/minha-rotina.css', './js/rotina-dados.js', './js/pages/minha-rotina.js',
  './js/simbolos.js', './css/conteudos.css', './js/conteudos-comum.js', './js/biblioteca-formatos.js',
  './conhecimento.html', './js/conhecimento-dados.js', './js/pages/conhecimento.js',
  './situacoes.html', './js/situacoes-dados.js',
  './familias-educadores.html', './js/apoio-dados.js', './js/pages/familias-educadores.js',
  './comunicador.html', './js/redirecionar-antigo.js',
  './css/identidade.css', './css/ui.css', './js/central-hub.js', './assets/ilustracoes/inicio.svg', './assets/ilustracoes/saber.svg', './assets/ilustracoes/cotidiano.svg',
  './assets/ilustracoes/comunica.svg', './assets/ilustracoes/brincar.svg', './assets/ilustracoes/rotina.svg', './assets/ilustracoes/vazio.svg'
];
self.addEventListener('install', event => event.waitUntil(caches.open(CACHE).then(c => c.addAll(APP_SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', event => event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', event => {
  const req = event.request;
  const u = new URL(req.url);
  if (req.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/api/')) return; // nunca guardar dados da API em cache
  event.respondWith(fetch(req).then(res => {
    // Só guarda respostas de sucesso: um 404/500 nunca pode virar a "versão offline" de uma página.
    if (res.ok && res.type === 'basic') { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return res;
  // sem internet: o que já foi visto sai do cache; só a NAVEGAÇÃO (abrir uma página) cai no início — imagem ou script
  // que falta devolve erro (o cartão da Biblioteca mostra a ilustração do tema no lugar), nunca o HTML do início.
  }).catch(() => caches.match(req).then(r => r || (req.mode === 'navigate' ? caches.match('./index.html') : Response.error()))));
});
