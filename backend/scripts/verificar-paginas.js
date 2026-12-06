#!/usr/bin/env node
// ============================================================================
// Verificação automática de TODAS as páginas no Chrome (sem instalar nada: usa o Chrome do computador em modo headless).
// Para cada página, no computador (1366 px), no tablet (768 px) e no celular (390 px), registra:
//   - erros de JavaScript e mensagens de erro no console (inclui bloqueios da CSP);
//   - chamadas com erro (HTTP 4xx/5xx ou falha de rede), exceto as esperadas;
//   - rolagem horizontal indevida (página mais larga que a tela);
//   - uma captura de tela.
//
// Uso (com a API local no ar, ex.: npm start, e um banco de TESTE com as contas do banco-completo.sql):
//   node backend/scripts/verificar-paginas.js [--saida=pasta-das-capturas] [--site=http://localhost:3333]
// Chrome: detectado nos caminhos padrão do Windows/macOS/Linux, ou informe CHROME_PATH.
// Só roda contra localhost.
// ============================================================================
const { spawn } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const arg = (n, d) => (process.argv.find((a) => a.startsWith(`--${n}=`)) || '').split('=').slice(1).join('=') || d;
const SITE = arg('site', 'http://localhost:3333').replace(/\/+$/, '');
// --tema=escuro|claro e --contraste: confere a página também no tema escuro e no alto contraste (padrão: tema claro)
const TEMA = arg('tema', '') === 'escuro' ? 'dark' : 'light';
const CONTRASTE = process.argv.includes('--contraste');
// --conforto=calmo|minimo: confere nos modos de conforto (js/comfort.js)
const CONFORTO = ({ calmo: 'calm', minimo: 'minimal' })[arg('conforto', '')] || '';
const SAIDA = path.resolve(arg('saida', path.join(os.tmpdir(), 'conect-tea-capturas')));
if (!/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(SITE)) { console.error('Recusado: só roda contra localhost.'); process.exit(2); }

const CHROMES = [process.env.CHROME_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'].filter(Boolean);
const CHROME = CHROMES.find((c) => fs.existsSync(c));
if (!CHROME) { console.error('Chrome não encontrado. Defina CHROME_PATH.'); process.exit(2); }

// [página, quem acessa]. 'publica' = sem login (as páginas de entrar/cadastrar redirecionam quem já está logado).
const PAGINAS = [
  ['index.html', 'publica'], ['entrar.html', 'publica'], ['cadastro.html', 'publica'], ['recuperar-senha.html', 'publica'],
  ['redefinir-senha.html?token=abc', 'publica'], ['demo.html', 'publica'], ['marca.html', 'publica'],
  ['privacidade.html', 'publica'], ['termos.html', 'publica'],
  ['painel.html', 'usuario'], ['explorar.html', 'usuario'], ['biblioteca.html', 'usuario'], ['artigo.html?id=7', 'usuario'],
  ['favoritos.html', 'usuario'], ['historico.html', 'usuario'], ['chat.html', 'usuario'], ['ferramentas.html', 'usuario'],
  ['simulador.html', 'usuario'], ['mundo-tea.html', 'usuario'], ['mundo-tea.html#desafio/tempo-de-resposta', 'usuario'], ['mundo-tea.html#historia/primeiro-dia', 'usuario'], ['mundo-tea.html#conquistas', 'usuario'], ['mundo-tea.html#personagens', 'usuario'], ['minha-rotina.html', 'usuario'], ['minha-rotina.html#nova', 'usuario'], ['conhecimento.html', 'usuario'], ['conhecimento.html#tema/o-que-e-autismo', 'usuario'], ['situacoes.html', 'usuario'], ['situacoes.html#sobrecarga-sensorial', 'usuario'], ['familias-educadores.html', 'usuario'], ['familias-educadores.html#educadores', 'usuario'], ['comunicador.html', 'usuario'], ['mundo-tea.html#desafio/na-consulta', 'usuario'], ['mundo-tea.html#historia/onibus-lotado', 'usuario'], ['meu-plano.html', 'usuario'], ['evolucao.html', 'usuario'], ['opiniao.html', 'usuario'],
  ['ajuda.html', 'usuario'], ['ajuda.html?visitante=1', 'publica'], ['primeiros-passos.html', 'usuario'], ['configuracoes-perfil.html', 'usuario'],
  ['configuracoes-notificacoes.html', 'usuario'], ['configuracoes-ferramentas.html', 'usuario'], ['configuracoes-sobre.html', 'usuario'],
  ['admin.html', 'admin'], ['publicacoes.html', 'admin'],
];
// --paginas=painel.html,chat.html  -> verifica só essas (como usuário comum)
const SO = arg('paginas', '');
if (SO) PAGINAS.splice(0, PAGINAS.length, ...SO.split(',').map((p) => PAGINAS.find((x) => x[0] === p) || [p, 'usuario']));
const TELAS = { computador: { width: 1366, height: 900, mobile: false }, tablet: { width: 768, height: 1024, mobile: true }, celular: { width: 390, height: 844, mobile: true } };
// Respostas de erro ESPERADAS (não são falhas): ex. redefinir-senha com token falso não chama a API sozinha.
const ESPERADOS = [/\/favicon\.ico$/];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function login(email, password) {
  const r = await fetch(`${SITE}/api/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }) });
  const d = await r.json(); if (!d.token) throw new Error(`login de ${email} falhou: ${JSON.stringify(d)}`); return d;
}

class CDP {
  constructor(ws) { this.ws = ws; this.id = 0; this.wait = new Map(); this.handlers = []; ws.onmessage = (e) => this.onMsg(JSON.parse(e.data)); }
  static connect(url) { return new Promise((res, rej) => { const ws = new WebSocket(url); ws.onopen = () => res(new CDP(ws)); ws.onerror = rej; }); }
  onMsg(m) { if (m.id && this.wait.has(m.id)) { const { res, rej } = this.wait.get(m.id); this.wait.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } else this.handlers.forEach((h) => h(m)); }
  send(method, params = {}) { const id = ++this.id; this.ws.send(JSON.stringify({ id, method, params })); return new Promise((res, rej) => this.wait.set(id, { res, rej })); }
  on(h) { this.handlers.push(h); }
}

(async () => {
  fs.mkdirSync(SAIDA, { recursive: true });
  const perfil = fs.mkdtempSync(path.join(os.tmpdir(), 'conect-chrome-'));
  const porta = 9333;
  const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${porta}`, `--user-data-dir=${perfil}`, '--no-first-run', '--no-default-browser-check', '--disable-extensions', 'about:blank'], { stdio: 'ignore' });
  let alvo;
  for (let i = 0; i < 60 && !alvo; i++) { try { alvo = (await (await fetch(`http://127.0.0.1:${porta}/json/list`)).json()).find((t) => t.type === 'page'); } catch (_) {} if (!alvo) await sleep(250); }
  if (!alvo) throw new Error('Chrome não abriu a porta de depuração.');
  const cdp = await CDP.connect(alvo.webSocketDebuggerUrl);
  await cdp.send('Page.enable'); await cdp.send('Runtime.enable'); await cdp.send('Log.enable'); await cdp.send('Network.enable');
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  await cdp.send('ServiceWorker.enable').catch(() => {});

  let problemas = [];
  const reqs = new Map();
  cdp.on((m) => {
    if (m.method === 'Runtime.exceptionThrown') problemas.push('ERRO JS: ' + (m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text).split('\n')[0]);
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') problemas.push('console.error: ' + m.params.args.map((a) => a.value ?? a.description ?? '').join(' ').slice(0, 200));
    if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') problemas.push(`${m.params.entry.source}: ${m.params.entry.text.slice(0, 220)}`);
    if (m.method === 'Network.requestWillBeSent') reqs.set(m.params.requestId, m.params.request.url);
    if (m.method === 'Network.responseReceived' && m.params.response.status >= 400 && !ESPERADOS.some((re) => re.test(m.params.response.url))) problemas.push(`HTTP ${m.params.response.status}: ${m.params.response.url.replace(SITE, '')}`);
    if (m.method === 'Network.loadingFailed' && !m.params.canceled && m.params.blockedReason !== undefined) problemas.push(`BLOQUEADO (${m.params.blockedReason}): ${(reqs.get(m.params.requestId) || '').slice(0, 160)}`);
  });

  const contas = { usuario: await login('demo@conecttea.local', '123456'), admin: await login('admin@conecttea.local', 'admin123') };
  const resultado = []; let totalProblemas = 0;
  for (const [nomeTela, tela] of Object.entries(TELAS)) {
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: tela.width, height: tela.height, deviceScaleFactor: 1, mobile: tela.mobile });
    await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: tela.mobile });
    for (const [pagina, quem] of PAGINAS) {
      // sessão: limpa e, se preciso, grava o token como o site faz após o login
      await cdp.send('Page.navigate', { url: `${SITE}/configuracoes-sobre.html?preparando` }); await sleep(400);
      const conta = contas[quem];
      await cdp.send('Runtime.evaluate', { expression: `localStorage.clear(); localStorage.setItem('conectTea:mode','api'); localStorage.setItem('conectTea:theme','${TEMA}');${CONTRASTE ? "localStorage.setItem('conectTea:highContrast','1');" : ''}${CONFORTO ? "localStorage.setItem('conectTea:comfort','" + CONFORTO + "');" : ''}` +
        (conta ? `localStorage.setItem('conectTea:token', ${JSON.stringify(conta.token)}); localStorage.setItem('conectTea:user', ${JSON.stringify(JSON.stringify(conta.user))});` : '') });
      problemas = [];
      await cdp.send('Page.navigate', { url: `${SITE}/${pagina}` });
      await sleep(2800);
      const info = (await cdp.send('Runtime.evaluate', { returnByValue: true, expression:
        `({ url: location.pathname, largura: document.documentElement.scrollWidth, tela: innerWidth, titulo: document.title,
            vazio: !document.body || document.body.innerText.trim().length < 20,
            a11y: (() => {
              // acessibilidade básica no DOM já montado (o conteúdo é gerado por JavaScript)
              const visivel = (el) => !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length) && getComputedStyle(el).visibility !== 'hidden';
              const nome = (el) => (el.getAttribute('aria-label') || el.getAttribute('title') || el.textContent || '').trim()
                || (el.getAttribute('aria-labelledby') || '').split(' ').map((id) => (document.getElementById(id) || {}).textContent || '').join('').trim()
                || [...el.querySelectorAll('img[alt]')].map((i) => i.alt).join('').trim();
              const p = [];
              const h1 = [...document.querySelectorAll('h1')].filter(visivel).length;
              if (h1 !== 1) p.push(h1 + ' títulos h1 visíveis (esperado 1)');
              const semAlt = [...document.querySelectorAll('img:not([alt])')].filter(visivel).length;
              if (semAlt) p.push(semAlt + ' imagem(ns) sem alt');
              const semNome = [...document.querySelectorAll('button, a[href], [role=button]')].filter((el) => visivel(el) && !nome(el));
              if (semNome.length) p.push(semNome.length + ' botão(ões)/link(s) sem nome acessível: ' + semNome.slice(0, 3).map((el) => el.outerHTML.slice(0, 90)).join(' | '));
              const campos = [...document.querySelectorAll('input:not([type=hidden]), select, textarea')].filter(visivel)
                .filter((el) => !(el.labels && el.labels.length) && !el.getAttribute('aria-label') && !el.getAttribute('aria-labelledby') && !el.getAttribute('title'));
              if (campos.length) p.push(campos.length + ' campo(s) sem rótulo: ' + campos.slice(0, 3).map((el) => el.outerHTML.slice(0, 90)).join(' | '));
              return p;
            })() })` })).result.value;
      for (const a of info.a11y || []) problemas.push('ACESSIBILIDADE: ' + a);
      if (info.largura > info.tela + 1) problemas.push(`ROLAGEM HORIZONTAL: conteúdo com ${info.largura}px numa tela de ${info.tela}px`);
      if (info.vazio) problemas.push('PÁGINA SEM CONTEÚDO VISÍVEL');
      const esperado = '/' + pagina.split('?')[0].split('#')[0];   // o # (telas internas) não faz parte de location.pathname
      if (info.url !== esperado) problemas.push(`REDIRECIONOU para ${info.url}`);
      const shot = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 60 });
      const arquivo = path.join(SAIDA, `${nomeTela}-${pagina.split('?')[0].replace('.html', '').replace(/[#/]+/g, '_')}.jpg`);
      fs.writeFileSync(arquivo, Buffer.from(shot.data, 'base64'));
      const unicos = [...new Set(problemas)];
      totalProblemas += unicos.length;
      resultado.push({ tela: nomeTela, pagina, quem, problemas: unicos });
      console.log(`${unicos.length ? '✖' : '✔'} [${nomeTela}] ${pagina}${unicos.length ? '\n     - ' + unicos.join('\n     - ') : ''}`);
    }
  }
  fs.writeFileSync(path.join(SAIDA, 'relatorio.json'), JSON.stringify(resultado, null, 2));
  console.log(`\n${resultado.length} verificações, ${totalProblemas} problema(s). Capturas e relatório em: ${SAIDA}`);
  cdp.ws.close(); chrome.kill();
  setTimeout(() => { try { fs.rmSync(perfil, { recursive: true, force: true }); } catch (_) {} process.exit(totalProblemas ? 1 : 0); }, 500);
})().catch((e) => { console.error('❌', e.message); process.exit(1); });
