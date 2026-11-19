const CACHE = 'conect-tea-shell-v11';
const APP_SHELL = [
  './', './index.html', './chat.html', './biblioteca.html', './painel.html',
  './explorar.html', './meu-plano.html', './configuracoes-perfil.html',
  './configuracoes-notificacoes.html', './configuracoes-ferramentas.html',
  './configuracoes-sobre.html', './css/conect-v12.css', './css/encaixe3d.css', './js/api.js', './js/utils.js',
  './js/icons.js', './js/art.js', './js/scene3d.js', './js/comfort.js', './js/auth3d.js', './entrar.html', './cadastro.html', './js/theme.js', './js/topnav.js',
  './fonts/inter-variavel.woff2', './fonts/inter-tight-variavel.woff2'
];
self.addEventListener('install', event => event.waitUntil(caches.open(CACHE).then(c => c.addAll(APP_SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', event => event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', event => {
  const req = event.request;
  const u = new URL(req.url);
  if (req.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/api/')) return; // nunca guardar dados da API em cache
  event.respondWith(fetch(req).then(res => {
    const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); return res;
  }).catch(() => caches.match(req).then(r => r || caches.match('./index.html'))));
});
