#!/usr/bin/env node
// ============================================================================
// Testes de FLUXOS no navegador (Chrome headless): o site é usado como uma pessoa usaria — preenche formulários,
// clica e confere o resultado na tela. Complementa os testes da API (backend/tests).
//
// Pré-requisitos: API local no ar com um banco de TESTE (banco-completo.sql + migração 007) e, para o chat,
// o Gemini simulado (node backend/tests/support/gemini-simulado.js + GEMINI_API_BASE/GEMINI_API_KEY na API).
// Uso: node backend/scripts/testar-fluxos-navegador.js [--site=http://localhost:3333]
// Também sobe um servidor estático em http://localhost:5577 para testar o MODO DEMONSTRAÇÃO (sem API).
// ============================================================================
const { spawn } = require('child_process');
const http = require('http');
const fs = require('fs');
const os = require('os');
const path = require('path');

const arg = (n, d) => (process.argv.find((a) => a.startsWith(`--${n}=`)) || '').split('=').slice(1).join('=') || d;
const SITE = arg('site', 'http://localhost:3333').replace(/\/+$/, '');
if (!/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(SITE)) { console.error('Recusado: só roda contra localhost.'); process.exit(2); }
const FRONT = path.join(__dirname, '..', '..', 'frontend');
const CHROME = [process.env.CHROME_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'].filter(Boolean).find((c) => fs.existsSync(c));
if (!CHROME) { console.error('Chrome não encontrado. Defina CHROME_PATH.'); process.exit(2); }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

class CDP {
  constructor(ws) { this.ws = ws; this.id = 0; this.wait = new Map(); this.handlers = []; ws.onmessage = (e) => this.onMsg(JSON.parse(e.data)); }
  static connect(url) { return new Promise((res, rej) => { const ws = new WebSocket(url); ws.onopen = () => res(new CDP(ws)); ws.onerror = rej; }); }
  onMsg(m) { if (m.id && this.wait.has(m.id)) { const { res, rej } = this.wait.get(m.id); this.wait.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } else this.handlers.forEach((h) => h(m)); }
  send(method, params = {}) { const id = ++this.id; this.ws.send(JSON.stringify({ id, method, params })); return new Promise((res, rej) => this.wait.set(id, { res, rej })); }
  on(h) { this.handlers.push(h); }
}

let cdp, erros = [], falhas = 0;
const ok = (c, msg, extra) => { console.log(`  ${c ? '✔' : '✖'} ${msg}${!c && extra ? ' — ' + extra : ''}`); if (!c) falhas++; };
async function js(expr) {
  const r = await cdp.send('Runtime.evaluate', { expression: `(async () => { ${expr} })()`, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
  return r.result.value;
}
async function ir(url) { await cdp.send('Page.navigate', { url }); await sleep(1800); }
async function esperar(expr, ms = 8000) { const fim = Date.now() + ms; while (Date.now() < fim) { if (await js(`return !!(${expr})`).catch(() => false)) return true; await sleep(200); } return false; }
// preenche como o usuário (dispara input/change para os scripts da página reagirem)
const preencher = (sel, valor) => js(`const e = document.querySelector(${JSON.stringify(sel)}); e.focus(); e.value = ${JSON.stringify(valor)}; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true }));`);
const clicar = (sel) => js(`document.querySelector(${JSON.stringify(sel)}).click();`);
const texto = (sel) => js(`const e = document.querySelector(${JSON.stringify(sel)}); return e ? e.innerText : null;`);
// Tecla de verdade (como no teclado físico), para testar navegação sem mouse.
const TECLAS = { Tab: 9, Enter: 13, Escape: 27 };
async function tecla(key, { shift = false } = {}) {
  const base = { key, code: key, windowsVirtualKeyCode: TECLAS[key], nativeVirtualKeyCode: TECLAS[key], modifiers: shift ? 8 : 0 };
  await cdp.send('Input.dispatchKeyEvent', { type: 'rawKeyDown', ...base, ...(key === 'Enter' ? { text: '\r' } : {}) });
  if (key === 'Enter') await cdp.send('Input.dispatchKeyEvent', { type: 'char', ...base, text: '\r' });
  await cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', ...base });
  await sleep(150);
}
const focado = () => js(`const e = document.activeElement; return e ? (e.id || e.className || e.tagName) + '|' + (e.innerText || e.value || '').trim().slice(0, 40) : null;`);
const loginApi = async (email, password) => (await (await fetch(`${SITE}/api/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }) })).json());
async function entrarComo(conta) {
  await ir(`${SITE}/configuracoes-sobre.html`);
  await js(`localStorage.clear(); localStorage.setItem('conectTea:token', ${JSON.stringify(conta.token)}); localStorage.setItem('conectTea:user', ${JSON.stringify(JSON.stringify(conta.user))});`);
}

// Mundo TEA: responde a cena atual da história em cenas com a atitude mais acolhedora ('melhor') ou com outra ('outra').
const responderMundo = (qual) => js(`const id = location.hash.split('/')[1]; const d = MundoTEA.desafio(id);
  const i = Number(document.querySelector('.mt-top-k').innerText.match(/(\\d+) DE/i)[1]) - 1;
  const k = d.perguntas[i].alternativas.findIndex((a) => ${qual === 'melhor' ? 'a.melhor' : '!a.melhor'});
  document.querySelector('[data-alt="' + k + '"]').click(); return i;`);

function servidorEstatico(porta) {   // "Live Server" mínimo, para o modo demonstração
  const tipos = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json', '.jpg': 'image/jpeg' };
  return new Promise((res) => {
    const s = http.createServer((req, resp) => {
      const p = path.join(FRONT, decodeURIComponent(new URL(req.url, 'http://x').pathname));
      if (!p.startsWith(FRONT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { resp.writeHead(404); return resp.end(); }
      resp.writeHead(200, { 'Content-Type': tipos[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(resp);
    }).listen(porta, '127.0.0.1', () => res(s));
  });
}

(async () => {
  const perfil = fs.mkdtempSync(path.join(os.tmpdir(), 'conect-fluxos-'));
  const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=9334', `--user-data-dir=${perfil}`, '--no-first-run', '--disable-extensions', 'about:blank'], { stdio: 'ignore' });
  let alvo; for (let i = 0; i < 60 && !alvo; i++) { try { alvo = (await (await fetch('http://127.0.0.1:9334/json/list')).json()).find((t) => t.type === 'page'); } catch (_) {} if (!alvo) await sleep(250); }
  cdp = await CDP.connect(alvo.webSocketDebuggerUrl);
  await cdp.send('Page.enable'); await cdp.send('Runtime.enable'); await cdp.send('Network.enable'); await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  cdp.on((m) => { if (m.method === 'Runtime.exceptionThrown') erros.push(m.params.exceptionDetails.exception?.description?.split('\n')[0] || m.params.exceptionDetails.text); });
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });
  const limpar = async () => { await ir(`${SITE}/configuracoes-sobre.html`); await js(`localStorage.clear(); sessionStorage.clear();`); };

  console.log('1) Cadastro pela tela');
  await limpar(); await ir(`${SITE}/cadastro.html`);
  const email = `fluxo.${Date.now()}@teste.local`;
  await preencher('#name', 'Pessoa Fluxo'); await preencher('#email', email); await preencher('#password', 'curta1'); await preencher('#confirm', 'curta1');
  await clicar('#submit-btn'); await sleep(600);
  ok(/8 caracteres/.test(await texto('#alert-box') || ''), 'senha fraca: a tela mostra a regra (8 caracteres)');
  await preencher('#password', 'senhaFluxo9'); await preencher('#confirm', 'senhaFluxo9');
  await clicar('#submit-btn');
  ok(await esperar(`location.pathname.endsWith('painel.html') || location.pathname.endsWith('primeiros-passos.html')`), 'senha forte: conta criada e site entra na área logada', await js('return location.pathname'));

  console.log('2) Troca de senha pela tela (a sessão atual continua; a antiga é encerrada)');
  const tokenAntigo = await js(`return localStorage.getItem('conectTea:token')`);
  await ir(`${SITE}/configuracoes-perfil.html`);
  await esperar(`document.querySelector('#f-current-password')`);
  await preencher('#f-current-password', 'senhaFluxo9'); await preencher('#f-new-password', 'novaFluxo77');
  await js(`document.getElementById('password-form').requestSubmit();`);
  ok(await esperar(`/Senha alterada/.test(document.getElementById('alert-box').innerText)`), 'mensagem de sucesso na tela');
  const tokenNovo = await js(`return localStorage.getItem('conectTea:token')`);
  ok(tokenNovo && tokenNovo !== tokenAntigo, 'o site guardou o token novo');
  const statusAntigo = (await fetch(`${SITE}/api/auth/me`, { headers: { Authorization: 'Bearer ' + tokenAntigo } })).status;
  ok(statusAntigo === 401, 'o token antigo foi recusado pela API', 'status ' + statusAntigo);
  await ir(`${SITE}/painel.html`);
  ok(await esperar(`location.pathname.endsWith('painel.html') && document.body.innerText.includes('Pessoa')`), 'depois de recarregar, a pessoa continua logada');

  console.log('3) Login e logout pela tela');
  await limpar(); await ir(`${SITE}/entrar.html`);
  await preencher('#email', email); await preencher('#password', 'senhaErrada1'); await clicar('#submit-btn');
  ok(await esperar(`/inválidos/i.test(document.getElementById('alert-box').innerText)`), 'senha errada: mensagem de erro');
  await preencher('#password', 'novaFluxo77'); await clicar('#submit-btn');
  ok(await esperar(`location.pathname.endsWith('painel.html') || location.pathname.endsWith('primeiros-passos.html')`), 'senha certa: entra');

  console.log('4) Chat com a Conect IA (Gemini simulado): enviar, ver resposta com material da Biblioteca, regenerar e recarregar');
  const ia = await (await fetch(`${SITE}/api/ai/health`)).json();
  if (!ia.configured) console.log('  ﹣ IA não configurada nesta API: fluxo do chat ignorado');
  else {
    await ir(`${SITE}/chat.html`);
    await esperar(`document.getElementById('chat-input')`);
    await preencher('#chat-input', 'Como montar uma rotina visual para a escola?');
    await clicar('#chat-send');
    ok(await esperar(`/Resposta simulada/.test(document.body.innerText)`, 12000), 'a resposta da IA aparece na tela');
    ok(/Veja na Biblioteca/.test(await js('return document.body.innerText')), 'a resposta cita um material real da Biblioteca');
    const antes = await js(`const a = [...document.querySelectorAll('[data-regenerate]')]; return a.length`);
    if (antes) {
      await clicar('[data-regenerate]');
      await sleep(2500);
      await ir(`${SITE}/chat.html`); await sleep(800);
      await js(`document.querySelector('.cc-open') && document.querySelector('.cc-open').click();`); await sleep(1500);
      const n = await js(`return document.querySelectorAll('[data-regenerate]').length`);
      ok(n === 1, 'regenerar não duplica a resposta e ela continua após recarregar', `${n} respostas`);
    } else ok(false, 'botão de regenerar presente');
  }

  console.log('5) Profissional na Biblioteca: só edita os próprios materiais');
  const prof = await (await fetch(`${SITE}/api/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: 'profissional@conecttea.local', password: '123456' }) })).json();
  await limpar();
  await js(`localStorage.setItem('conectTea:token', ${JSON.stringify(prof.token)}); localStorage.setItem('conectTea:user', ${JSON.stringify(JSON.stringify(prof.user))});`);
  await ir(`${SITE}/biblioteca.html`);
  await esperar(`document.querySelectorAll('.bb-card').length > 0`, 10000);
  ok(await js(`return [...document.querySelectorAll('.bb-card')].every((c) => c.querySelector('.bb-cover .bb-capa-ilu svg'))`), 'Biblioteca: todo cartão tem a ilustração do tema por baixo (nunca fica sem imagem)');
  ok(await js(`return [...document.querySelectorAll('.bb-card[data-type="video"] .bb-thumb')].length > 0 && [...document.querySelectorAll('.bb-card[data-type="video"] .bb-thumb')].every((i) => i.src.startsWith('https://i.ytimg.com/'))`), 'Biblioteca: vídeos com a miniatura oficial do YouTube');
  ok(await js(`return [...document.querySelectorAll('.bb-thumb')].every((i) => i.src.startsWith('https://i.ytimg.com/') || new URL(i.src).pathname.startsWith('/assets/capas/'))`), 'Biblioteca: as demais imagens vêm só de assets/capas (guardadas no site, migração 015)');
  // capas do site: rola até carregar algumas e confere que abriram de verdade (WebP válido, enquadramento pelo formato)
  await js(`document.querySelectorAll('.bb-thumb--doc, .bb-thumb--foto, .bb-thumb--arte').forEach((i) => { i.loading = 'eager'; });`);
  ok(await esperar(`(() => { const c = [...document.querySelectorAll('.bb-thumb--doc, .bb-thumb--foto, .bb-thumb--arte')]; return c.length > 0 && c.every((i) => i.complete && i.naturalWidth > 100); })()`, 15000), 'Biblioteca: as capas guardadas no site carregam (nenhuma quebrada)');
  ok(await js(`return [...document.querySelectorAll('.bb-thumb--doc')].every((i) => getComputedStyle(i).objectFit === 'contain' && i.closest('.bb-cover').classList.contains('has-doc'))`), 'Biblioteca: capa de documento aparece inteira, sem corte');
  await js(`const i = document.querySelector('.bb-thumb'); i.closest('.bb-card').id = 'teste-miniatura'; i.src = 'data:image/png;base64,naoEumaImagem';`);
  ok(await esperar(`!document.querySelector('#teste-miniatura .bb-thumb') && !document.querySelector('#teste-miniatura .bb-cover').classList.contains('has-thumb') && getComputedStyle(document.querySelector('#teste-miniatura .bb-capa')).visibility === 'visible'`, 10000), 'Biblioteca: miniatura que não carrega dá lugar à ilustração (sem imagem quebrada)');
  const nEditar = await js(`return document.querySelectorAll('.bb-card [data-edit]').length`);
  const nCartoes = await js(`return document.querySelectorAll('.bb-card').length`);
  ok(nCartoes > 0 && nEditar === 0, `nenhum botão "Editar" nos ${nCartoes} materiais de outras pessoas`, `${nEditar} botões`);
  ok(await js(`const b = document.getElementById('btn-new-resource'); return !!b && getComputedStyle(b).display !== 'none'`), 'o botão "Novo recurso" continua disponível ao profissional');

  console.log('7) Teclado: "Pular para o conteúdo" e janelas de confirmação');
  const demoConta = await loginApi('demo@conecttea.local', '123456');
  await entrarComo(demoConta);
  await ir(`${SITE}/painel.html`); await sleep(600);
  await js(`document.activeElement && document.activeElement.blur(); window.scrollTo(0, 0);`);
  await tecla('Tab');
  const primeiro = await focado();
  ok(/skip-link\|Pular para o conteúdo/.test(primeiro || ''), 'o 1º Tab da página interna é "Pular para o conteúdo"', primeiro);
  await tecla('Enter');
  ok(await js(`return document.activeElement === document.querySelector('main')`), 'Enter no link leva o foco ao conteúdo principal');
  // diálogo perigoso: Limpar histórico
  await fetch(`${SITE}/api/resources/1`, { headers: { Authorization: 'Bearer ' + demoConta.token } });
  await ir(`${SITE}/historico.html`); await esperar(`document.getElementById('btn-clear') && getComputedStyle(document.getElementById('btn-clear')).display !== 'none'`);
  await js(`document.getElementById('btn-clear').focus();`); await tecla('Enter');
  ok(await esperar(`document.querySelector('.confirm-modal')`), 'Enter no botão abre o diálogo "Limpar histórico?"');
  ok(/cancel/.test((await focado()) || ''), 'em ação perigosa o foco começa em "Cancelar"', await focado());
  for (let i = 0; i < 4; i++) await tecla('Tab');
  ok(await js(`return !!document.activeElement.closest('.confirm-modal')`), 'Tab circula só dentro do diálogo');
  await js(`document.querySelector('.confirm-modal .cancel').focus();`); await tecla('Enter');
  const histDepois = await (await fetch(`${SITE}/api/history`, { headers: { Authorization: 'Bearer ' + demoConta.token } })).json();
  ok(!(await js(`return !!document.querySelector('.confirm-modal')`)) && histDepois.history.length > 0, 'Enter em "Cancelar" CANCELA (o histórico não foi apagado)');
  ok(await js(`return document.activeElement && document.activeElement.id === 'btn-clear'`), 'ao fechar, o foco volta ao botão que abriu');
  await js(`document.getElementById('btn-clear').click();`); await esperar(`document.querySelector('.confirm-modal')`);
  await tecla('Escape');
  ok(!(await js(`return !!document.querySelector('.confirm-modal')`)), 'Esc fecha o diálogo');

  console.log('8) Modal de material (admin): rótulos, Esc e foco');
  const adm = await loginApi('admin@conecttea.local', 'admin123');
  await entrarComo(adm);
  await ir(`${SITE}/biblioteca.html`); await esperar(`document.getElementById('btn-new-resource') && getComputedStyle(document.getElementById('btn-new-resource')).display !== 'none'`, 10000);
  await js(`document.getElementById('btn-new-resource').focus();`); await tecla('Enter');
  ok(await esperar(`document.querySelector('.modal-box[role="dialog"][aria-modal="true"]')`), 'o modal é anunciado como diálogo');
  ok(await esperar(`document.activeElement && document.activeElement.id === 'f-title'`), 'o foco começa no campo Título');
  ok(await js(`return ['f-title','f-summary','f-content','f-category','f-type','f-minutes','f-url'].every((id) => document.getElementById(id).labels.length === 1)`), 'todos os campos têm rótulo ligado (leitor de tela anuncia o nome)');
  await tecla('Escape');
  ok(!(await js(`return !!document.querySelector('.modal-box')`)), 'Esc fecha o modal');
  ok(await js(`return document.activeElement && document.activeElement.id === 'btn-new-resource'`), 'o foco volta ao botão "Novo recurso"');

  console.log('9) Administração de usuários: busca, papel e páginas');
  await ir(`${SITE}/admin.html`); await esperar(`document.querySelectorAll('#users-tbody tr').length > 0`, 10000);
  const resumo1 = await texto('#usr-resumo');
  await preencher('#usr-busca', 'demo@conecttea'); await sleep(900);
  ok((await js(`return document.querySelectorAll('#users-tbody tr').length`)) === 1 && /1 usuário encontrado/.test(await texto('#usr-resumo')), 'a busca por e-mail mostra só a pessoa certa', await texto('#usr-resumo'));
  await preencher('#usr-busca', ''); await js(`const s = document.getElementById('usr-papel'); s.value = 'professional'; s.dispatchEvent(new Event('change'));`); await sleep(900);
  ok(await js(`return [...document.querySelectorAll('#users-tbody select[data-role]')].every((s) => s.value === 'professional')`), 'o filtro por papel mostra só profissionais');
  const total = Number(((resumo1 || '').match(/\d+/) || [0])[0]);
  if (total > 20) {
    await js(`const s = document.getElementById('usr-papel'); s.value = ''; s.dispatchEvent(new Event('change'));`); await sleep(900);
    await clicar('#usr-prox'); await sleep(900);
    ok(/Página 2 de/.test(await texto('#usr-pag')), `com ${total} usuários, a página 2 abre (antes só os 20 primeiros apareciam)`);
  } else console.log(`  ﹣ só ${total} usuários no banco de teste: paginação na tela não exercitada (coberta em tests/conta.test.js)`);

  console.log('10) Seus dados: baixar o arquivo e excluir a conta pela tela');
  const pasta = fs.mkdtempSync(path.join(os.tmpdir(), 'conect-download-'));
  await cdp.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: pasta }).catch(() => cdp.send('Page.setDownloadBehavior', { behavior: 'allow', downloadPath: pasta }));
  const emailExcluir = `excluir.${Date.now()}@teste.local`;
  const nova = await (await fetch(`${SITE}/api/auth/register`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: 'Pessoa Que Sai', email: emailExcluir, password: 'saidaSegura8' }) })).json();
  ok(!!nova.token, 'conta de teste criada', JSON.stringify(nova).slice(0, 120));
  // conta nova vai primeiro aos "Primeiros passos": pula, como a pessoa faria, para abrir direto o perfil
  await fetch(`${SITE}/api/me/profile`, { method: 'PUT', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + nova.token }, body: JSON.stringify({ skip: true }) });
  await entrarComo(nova);
  await js(`localStorage.setItem('conectTea:tool:kit', JSON.stringify({ acalma: ['música baixa'] })); localStorage.setItem('conectTea:theme', 'dark');`);
  await ir(`${SITE}/configuracoes-perfil.html`); await esperar(`document.getElementById('btn-exportar')`);
  await clicar('#btn-exportar');
  ok(await esperar(`/Arquivo gerado/.test(document.getElementById('dados-alert').innerText)`), 'a tela confirma que o arquivo foi gerado');
  let arquivo = null; for (let i = 0; i < 20 && !arquivo; i++) { const f = fs.readdirSync(pasta).find((x) => x.endsWith('.json')); if (f) arquivo = path.join(pasta, f); else await sleep(250); }
  const conteudo = arquivo ? JSON.parse(fs.readFileSync(arquivo, 'utf8')) : null;
  ok(conteudo && conteudo.conta.email === emailExcluir, 'o arquivo JSON foi baixado com os dados da conta');
  ok(conteudo && conteudo.dados_deste_navegador && conteudo.dados_deste_navegador['conectTea:tool:kit'] && !conteudo.dados_deste_navegador['conectTea:token'], 'inclui os dados das ferramentas deste navegador e NÃO inclui o token');
  await preencher('#f-delete-password', 'saidaSegura8'); await preencher('#f-delete-confirm', 'excluir');
  await js(`document.getElementById('delete-form').requestSubmit();`);
  ok(await esperar(`/digite exatamente/.test(document.getElementById('excluir-alert').innerText)`), 'frase de confirmação errada: a tela recusa');
  await preencher('#f-delete-confirm', 'EXCLUIR MINHA CONTA'); await preencher('#f-delete-password', 'senhaErrada9');
  await js(`document.getElementById('delete-form').requestSubmit();`); await esperar(`document.querySelector('.confirm-modal')`);
  await js(`document.querySelector('.confirm-modal .confirm').click();`);
  ok(await esperar(`/Senha incorreta/.test(document.getElementById('excluir-alert').innerText)`) && /configuracoes-perfil/.test(await js('return location.pathname')), 'senha errada: avisa e a pessoa continua logada (não é tratado como sessão expirada)');
  await preencher('#f-delete-password', 'saidaSegura8');
  await js(`document.getElementById('delete-form').requestSubmit();`); await esperar(`document.querySelector('.confirm-modal')`);
  await js(`document.querySelector('.confirm-modal .confirm').click();`);
  ok(await esperar(`location.pathname.endsWith('index.html') && /foram excluídos/.test(document.body.innerText)`, 10000), 'conta excluída: volta à inicial com a confirmação');
  const restos = await js(`return { token: localStorage.getItem('conectTea:token'), kit: localStorage.getItem('conectTea:tool:kit'), tema: localStorage.getItem('conectTea:theme') }`);
  ok(!restos.token && !restos.kit && restos.tema === 'dark', 'apagou a sessão e os dados das ferramentas, mas manteve a preferência de tema');
  ok((await (await fetch(`${SITE}/api/auth/me`, { headers: { Authorization: 'Bearer ' + nova.token } })).status) === 401, 'o token antigo não vale mais');
  try { fs.rmSync(pasta, { recursive: true, force: true }); } catch (_) {}

  console.log('11) Páginas públicas, agenda e materiais citados');
  await limpar();
  await ir(`${SITE}/privacidade.html`);
  ok(/Política de privacidade/i.test(await js('return document.querySelector("h1").innerText')) && /privacidade\.html$/.test(await js('return location.pathname')), 'Política de privacidade abre sem login (sem redirecionar)');
  ok(await js(`return [...document.querySelectorAll('a')].some((a) => a.getAttribute('href') === 'termos.html')`), 'a política liga para os Termos');
  await ir(`${SITE}/termos.html`);
  ok(/Termos de uso/i.test(await js('return document.querySelector("h1").innerText')), 'Termos de uso abre sem login');
  await ir(`${SITE}/cadastro.html`);
  ok(await js(`return !!document.querySelector('#legal-hint a[href="termos.html"]') && !!document.querySelector('#legal-hint a[href="privacidade.html"]')`), 'o cadastro mostra os links de Termos e Privacidade');
  await entrarComo(demoConta);
  await ir(`${SITE}/configuracoes-ferramentas.html?modo=agenda`);
  ok(await esperar(`/não envia alerta na hora marcada/.test((document.getElementById('ag-aviso') || {}).innerText || '')`), 'a agenda avisa claramente que não há alerta na hora marcada');
  if (ia.configured) {
    await ir(`${SITE}/chat.html`); await esperar(`document.getElementById('chat-input')`);
    await preencher('#chat-input', 'Rotina visual para a escola: por onde começar?'); await clicar('#chat-send');
    ok(await esperar(`document.querySelector('.cc-cited a.cc-rel[href^="artigo.html?id="]')`, 12000), 'a resposta mostra "Citados nesta resposta" com link para o material');
    const href = await js(`return document.querySelector('.cc-cited a.cc-rel').getAttribute('href')`);
    await ir(`${SITE}/chat.html`); await sleep(800); await js(`document.querySelector('.cc-open') && document.querySelector('.cc-open').click();`);
    ok(await esperar(`document.querySelector('.cc-cited a.cc-rel[href="${href}"]')`, 8000), 'o link continua depois de recarregar (migração 009)');
  }

  console.log('12) Conect TEA 2.0: avaliação 👍/👎, Minhas publicações, temas, catálogo sob demanda e topo no celular');
  if (ia.configured) {
    await entrarComo(demoConta);
    await ir(`${SITE}/chat.html?novo=1`); await esperar(`document.getElementById('chat-input')`);
    await preencher('#chat-input', 'Dicas para a hora de dormir'); await clicar('#chat-send');
    ok(await esperar(`document.querySelector('[data-rate="up"]')`, 12000), 'a resposta da IA mostra os botões 👍/👎');
    ok(await js(`const b = document.querySelector('[data-rate="up"]'); return b.getAttribute('aria-label') === 'Resposta útil' && b.getAttribute('aria-pressed') === 'false'`), 'os botões têm nome acessível e estado (aria-pressed)');
    await js(`document.querySelector('[data-rate="down"]').focus();`); await tecla('Enter');
    ok(await esperar(`document.querySelector('[data-reason]')`), '👎 pelo teclado abre os motivos opcionais');
    ok(await esperar(`document.activeElement && document.activeElement.dataset.reason === 'incorreta'`), 'o foco vai para o primeiro motivo');
    ok(await esperar(`/diga o que não ajudou/.test((document.getElementById('cc-rate-status') || {}).textContent || '')`), 'o leitor de tela recebe o aviso da avaliação');
    await clicar('[data-reason="confusa"]');
    ok(await esperar(`!document.querySelector('[data-reason]') && document.querySelector('[data-rate="down"]').getAttribute('aria-pressed') === 'true'`), 'escolher o motivo registra e fecha a lista');
    await ir(`${SITE}/chat.html`); await sleep(800); await js(`document.querySelector('.cc-open') && document.querySelector('.cc-open').click();`);
    ok(await esperar(`document.querySelector('[data-rate="down"][aria-pressed="true"]')`, 8000), 'a avaliação continua depois de recarregar');
    await clicar('[data-rate="down"]');
    ok(await esperar(`document.querySelector('[data-rate="down"][aria-pressed="false"]') && document.querySelector('[data-rate="up"][aria-pressed="false"]')`), 'clicar de novo desfaz a avaliação');
  }
  const prof2 = await loginApi('profissional@conecttea.local', '123456');
  await entrarComo(prof2);
  await ir(`${SITE}/publicacoes.html`);
  ok(await esperar(`/materiais?\\.|ainda não cadastrou/.test(document.getElementById('pub-resumo').innerText)`), '"Minhas publicações" abre para o profissional');
  ok(await js(`return document.getElementById('pub-escopo').hidden === true`), 'o profissional não vê o seletor de escopo (só os próprios)');
  ok(await js(`return !!document.querySelector('.sb a[href="publicacoes.html"].active')`), 'o menu lateral mostra "Minhas publicações" ativo');
  const tituloRasc = 'Rascunho de fluxo ' + Date.now();
  await clicar('#pub-novo'); await esperar(`document.getElementById('f-title')`);
  ok(await js(`return !document.getElementById('rf-meta-aviso') && !!document.querySelector('input[name="f-aud"]')`), 'o formulário mostra os filtros da Biblioteca (migração 010 ativa)');
  await preencher('#f-title', tituloRasc);
  await js(`document.querySelector('input[name="f-aud"][value="familia"]').click(); document.getElementById('f-age').value = 'infancia'; document.getElementById('f-published').click();`);
  await clicar('#btn-save');
  ok(await esperar(`[...document.querySelectorAll('#pub-lista tr')].some((tr) => tr.innerText.includes(${JSON.stringify(tituloRasc)}) && /Rascunho/.test(tr.innerText))`), 'salvar sem "Publicado" cria um rascunho na lista');
  const rasc = (await (await fetch(`${SITE}/api/resources/manage?search=${encodeURIComponent(tituloRasc)}`, { headers: { Authorization: 'Bearer ' + prof2.token } })).json()).resources[0];
  const det = (await (await fetch(`${SITE}/api/resources/${rasc.id}`, { headers: { Authorization: 'Bearer ' + prof2.token } })).json()).resource;
  ok(det.meta_audiences === 'familia' && det.meta_age === 'infancia' && Number(det.published) === 0, 'metadados e rascunho gravados no banco', det && [det.meta_audiences, det.meta_age, det.published]);
  await clicar(`[data-publicar="${rasc.id}"]`);
  ok(await esperar(`document.querySelector('.cf-modal, [role="alertdialog"], [role="dialog"]')`), 'publicar pede confirmação');
  await js(`const b = [...document.querySelectorAll('button')].find((x) => x.innerText.trim() === 'Publicar' && x.closest('[role="dialog"], [role="alertdialog"], .cf-modal')); b && b.click();`);
  ok(await esperar(`[...document.querySelectorAll('#pub-lista tr')].some((tr) => tr.innerText.includes(${JSON.stringify(tituloRasc)}) && /Publicado/.test(tr.innerText))`), 'depois de confirmar, o material aparece como Publicado');
  const admF = await loginApi('admin@conecttea.local', 'admin123');
  await fetch(`${SITE}/api/resources/${rasc.id}`, { method: 'DELETE', headers: { Authorization: 'Bearer ' + admF.token } });
  await entrarComo(admF);
  await ir(`${SITE}/admin.html`);
  ok(await esperar(`document.querySelectorAll('#temas-lista tr').length >= 9`), 'o admin lista os temas com a contagem de materiais');
  await clicar('[data-tema-ver="1"]');
  ok(await esperar(`!document.getElementById('tema-det-1').hidden && document.querySelectorAll('#tema-det-1 .admin-tema-lista li').length > 0`, 10000), '"Ver materiais" mostra os materiais do tema');
  await clicar('[data-tema-remover="1"]');
  ok(await esperar(`document.querySelector('[data-tema-destino] #td-destino')`, 10000), 'tema com materiais: remover abre a escolha do tema de destino');
  ok(await js(`return /Nenhum material será excluído/.test(document.querySelector('[data-tema-destino]').innerText)`), 'o diálogo avisa que nenhum material será excluído');
  await clicar('[data-tema-destino] button[type="submit"]');
  ok(await esperar(`/Escolha para qual tema/.test(document.getElementById('td-erro').textContent) && document.activeElement && document.activeElement.id === 'td-destino'`), 'sem destino, não remove: pede a escolha e leva o foco ao campo');
  await tecla('Escape');
  ok(await esperar(`!document.querySelector('[data-tema-destino]') && !!document.querySelector('[data-tema-remover="1"]')`), 'Esc fecha sem remover nada');
  const nomeTema = 'Tema fluxo ' + Date.now();
  await preencher('#tema-nome', nomeTema);
  ok(await js(`return /^tema-fluxo-\\d+$/.test(document.getElementById('tema-slug').value)`), 'o endereço curto (slug) é sugerido a partir do nome');
  await js(`document.querySelector('#tema-novo button[type="submit"]').click();`);
  ok(await esperar(`[...document.querySelectorAll('#temas-lista input[id^="tn-"]')].some((i) => i.value === ${JSON.stringify(nomeTema)})`), 'criar tema pela tela');
  const idTema = await js(`return [...document.querySelectorAll('#temas-lista input[id^="tn-"]')].find((i) => i.value === ${JSON.stringify(nomeTema)}).id.slice(3)`);
  await js(`document.querySelector('[data-tema-remover="${idTema}"]').click();`);
  await esperar(`[...document.querySelectorAll('button')].some((x) => x.innerText.trim() === 'Remover tema')`);
  await js(`[...document.querySelectorAll('button')].find((x) => x.innerText.trim() === 'Remover tema').click();`);
  ok(await esperar(`![...document.querySelectorAll('#temas-lista input[id^="tn-"]')].some((i) => i.value === ${JSON.stringify(nomeTema)})`), 'remover tema vazio pela tela');
  ok(await esperar(`!document.getElementById('iaav').hidden && /Úteis:/.test(document.getElementById('iaav-corpo').innerText)`), 'o admin vê o resumo das avaliações da Conect IA');
  // catálogo sob demanda: páginas que não usam o catálogo não o trazem no HTML; o número do menu aparece mesmo assim
  const html = await (await fetch(`${SITE}/favoritos.html`)).text();
  ok(!/catalog(-ampliado(-[23])?)?\.js/.test(html) && /catalog-loader\.js/.test(html), 'Favoritos não carrega mais o catálogo (≈350 KB) ao abrir');
  await js(`localStorage.removeItem('conectTea:totalBiblioteca');`);
  await ir(`${SITE}/favoritos.html`);
  ok(await esperar(`(document.querySelector('[data-count="biblioteca"]') || {}).textContent === '393'`, 10000), 'o número de materiais no menu aparece (catálogo carregado em segundo plano)');
  await ir(`${SITE}/painel.html`);
  ok(await esperar(`document.querySelectorAll('.pn-spectrum a').length === 15`, 10000), 'o Início mostra a faixa da Biblioteca com os 15 temas');
  // topo no celular
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: 360, height: 780, deviceScaleFactor: 2, mobile: true });
  await ir(`${SITE}/painel.html`); await esperar(`document.querySelector('.pn-spectrum a')`, 10000);
  const topo = await js(`const r = (s) => document.querySelector(s).getBoundingClientRect(); return { marca: r('.tb-brand').right, busca: r('.tb-search').left, largura: document.documentElement.scrollWidth, tela: innerWidth }`);
  ok(topo.marca <= topo.busca, 'celular (360 px): o logotipo não fica embaixo dos botões do topo', topo);
  ok(topo.largura <= 360 && topo.tela === 360, 'celular (360 px): a página não rola para o lado', topo);
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });

  console.log('6) Mundo TEA (histórias em cenas e de vários finais, sem pontos, personagens e teclado) com a API real');
  const mundoConta = await loginApi('profissional@conecttea.local', '123456');
  await entrarComo(mundoConta);
  await ir(`${SITE}/mundo-tea.html`);
  ok(await esperar(`document.querySelectorAll('.mt-passos li').length === 3 && document.querySelectorAll('.mt-card--story').length >= 1`), 'Mundo TEA abre explicando como funciona e sugerindo histórias');
  ok(await js(`return !/pontos|medalha|n[ií]vel \d|conquista/i.test(document.getElementById('mt-root').innerText) && !document.querySelector('a.mt-tab[href="#conquistas"], a.mt-tab[href="#desafios"]')`), 'sem pontos, níveis, medalhas nem aba de conquistas');
  ok(await js(`return !!document.querySelector('.sb-link.active[href="mundo-tea.html"]')`), 'o item "Mundo TEA" do menu lateral fica marcado');
  await clicar('a.mt-tab[href="#historias"]');
  ok(await esperar(`document.querySelectorAll('.mt-card').length === MundoTEA.DESAFIOS.length + MundoTEA.HISTORIAS.length`), 'a aba Histórias lista as histórias de vários finais e as em cenas');
  await clicar('[data-cat="rotina"]');
  ok(await esperar(`document.querySelectorAll('.mt-card').length === MundoTEA.todas().filter((d) => d.cat === 'rotina').length`), 'o filtro por tema mostra só as histórias daquele tema');
  await ir(`${SITE}/mundo-tea.html#desafios`);
  ok(await esperar(`location.hash === '#historias'`), 'endereço antigo #desafios leva às Histórias');
  await ir(`${SITE}/mundo-tea.html#desafio/festa-da-turma`);
  ok(await esperar(`location.hash === '#historia/aniversario-do-davi'`), 'desafio antigo incorporado leva à história em que o conteúdo dele está agora');
  await ir(`${SITE}/mundo-tea.html#historia/tempo-de-resposta`);
  ok(await esperar(`document.querySelectorAll('.mt-alt').length === 3`), 'a história em cenas mostra a situação e as alternativas');
  await responderMundo('outra');
  ok(await esperar(`document.querySelector('.mt-feedback.learn') && document.querySelector('.mt-alt.is-best')`), 'escolha menos acolhedora: explica e destaca a atitude mais acolhedora');
  ok(await js(`return document.activeElement && document.activeElement.id === 'mt-fb-h'`), 'depois de responder, o foco vai para a explicação (leitor de tela e teclado)');
  await clicar('[data-prox]'); await sleep(300);
  // teclado: foca a alternativa certa e confirma com Enter
  await js(`const d = MundoTEA.desafio('tempo-de-resposta'); const k = d.perguntas[1].alternativas.findIndex((a) => a.melhor); document.querySelector('[data-alt="' + k + '"]').focus();`);
  await tecla('Enter');
  ok(await esperar(`document.querySelector('.mt-feedback.good')`), 'dá para responder só com o teclado (Enter na alternativa)');
  await clicar('[data-prox]'); await sleep(300);
  await responderMundo('melhor'); await sleep(200); await clicar('[data-prox]');
  ok(await esperar(`document.getElementById('mt-res-h') && document.querySelectorAll('.mt-levar li').length === 3 && !document.querySelector('.mt-result-pts, .mt-new-medals')`, 10000), 'fim da história em cenas: o que levar para a vida, sem pontos nem medalhas');
  const progApi = await (await fetch(`${SITE}/api/mundo/progresso`, { headers: { Authorization: `Bearer ${mundoConta.token}` } })).json();
  ok(progApi.atividades && progApi.atividades['tempo-de-resposta'].concluida, 'a leitura fica salva na conta (API)');
  await ir(`${SITE}/mundo-tea.html#historia/primeiro-dia`);
  ok(await esperar(`document.querySelectorAll('[data-esc]').length === 3`), 'a história mostra a cena e as escolhas');
  await clicar('[data-esc="0"]');
  ok(await esperar(`document.getElementById('mt-cq-h') && document.activeElement && document.activeElement.id === 'mt-cq-h'`), 'cada escolha mostra a consequência e leva o foco até ela');
  await clicar('[data-esc="0"]');
  ok(await esperar(`document.querySelector('.mt-ending.good h2') && /amizade em órbita/i.test(document.querySelector('.mt-ending h2').innerText)`, 10000), 'a história chega ao final escolhido, com a lição');
  ok(await js(`const d = document.querySelector('.mt-pensar'); return !!d && d.querySelectorAll('li').length === 3`), '"Para pensar mais" traz as situações do antigo desafio incorporado a esta história');
  await ir(`${SITE}/mundo-tea.html#conquistas`);
  ok(await esperar(`location.hash === '#inicio'`), 'endereço antigo #conquistas leva ao início do Mundo TEA');
  await ir(`${SITE}/mundo-tea.html#personagens`);
  ok(await esperar(`document.querySelectorAll('.mt-person svg[role="img"][aria-label]').length === MundoTEA.PERSONAGENS.length`), 'cada personagem tem ilustração com descrição para leitor de tela');

  console.log('6b) Áreas reorganizadas: guias "Como agir" na Central de Conhecimento, redirecionamentos e menus sem áreas removidas');
  await ir(`${SITE}/conhecimento.html`);
  ok(await esperar(`document.querySelectorAll('#cx-grid .cx-card').length === ConectConhecimento.TEMAS.length && document.querySelectorAll('#cx-grid-guias .cx-card').length === ConectSituacoes.SITUACOES.length`), 'a Central de Conhecimento mostra os temas e os 12 guias "Como agir"');
  await clicar('[data-grupo="guias"]');
  ok(await esperar(`document.getElementById('cx-sec-temas').hidden && !document.getElementById('cx-sec-guias').hidden`), 'o filtro "Como agir" mostra só os guias');
  await ir(`${SITE}/situacoes.html#sobrecarga-sensorial`);
  ok(await esperar(`location.pathname.endsWith('conhecimento.html') && location.hash === '#guia/sobrecarga-sensorial' && /sobrecarga/i.test((document.getElementById('cx-h1') || {}).innerText || '')`, 10000), 'endereço antigo de uma situação abre o guia certo na Central de Conhecimento');
  ok(await esperar(`document.querySelectorAll('[role="tab"]').length === 7`), 'o guia mantém as 7 partes em abas');
  await tecla('Tab');
  ok(await js(`return !!document.querySelector('.cx-favoritar, [data-favoritar], .cx-acoes button')`), 'o guia mantém os botões de favoritar e "já li"');
  await ir(`${SITE}/comunicador.html`);
  ok(await esperar(`location.pathname.endsWith('ferramentas.html')`, 10000), 'endereço antigo do Comunicador leva à Central de Ferramentas');
  ok(await esperar(`document.querySelector('.sb') && !document.querySelector('a[href^="comunicador.html"], a[href^="situacoes.html"]')`), 'nenhum link do site aponta para as áreas removidas (menu lateral, celular e conteúdo)');

  console.log('7) Minha Rotina (modelo, concluir, teclado, editar, imagem, ordem, excluir, celular) com a API real');
  const rotConta = await loginApi('profissional@conecttea.local', '123456');
  const rotApi = async (m, p, body) => (await fetch(`${SITE}/api${p}`, { method: m, headers: { Authorization: `Bearer ${rotConta.token}`, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined })).json().catch(() => ({}));
  const rotAntes = new Set(((await rotApi('GET', '/rotinas')).rotinas || []).map((r) => r.id));
  await entrarComo(rotConta);
  await ir(`${SITE}/minha-rotina.html`);
  ok(await esperar(`document.querySelectorAll('.mr-model').length === 4`), 'Minha Rotina abre com os 4 modelos (manhã, escola, tarde e noite)');
  ok(await js(`return !!document.querySelector('.sb-link.active[href="minha-rotina.html"]')`), 'o item "Minha Rotina" do menu lateral fica marcado');
  await clicar('[data-modelo="manha"]');
  ok(await esperar(`/^#rotina\\/\\d+$/.test(location.hash) && document.querySelectorAll('.mr-step').length === 6`), 'usar o modelo cria a rotina e abre a sequência com 6 atividades');
  const rotId = Number(await js(`return location.hash.split('/')[1]`));
  ok(await js(`return document.querySelectorAll('.mr-step')[0].classList.contains('is-now')`), 'a primeira atividade aparece como "Agora"');
  const primeira = await js(`return document.querySelector('[data-feita]').dataset.feita`);
  await clicar('[data-feita]');
  ok(await esperar(`document.querySelector('[data-feita="${primeira}"]').getAttribute('aria-pressed') === 'true' && /1 de 6/.test(document.querySelector('.mr-progress').innerText)`), 'marcar como feita atualiza o cartão e o progresso (1 de 6)');
  ok(await js(`return document.activeElement && document.activeElement.dataset.feita === '${primeira}'`), 'o foco continua no mesmo botão depois de marcar');
  await js(`document.querySelectorAll('[data-feita]')[1].focus()`); await tecla('Enter');
  ok(await esperar(`/2 de 6/.test(document.querySelector('.mr-progress').innerText)`), 'dá para marcar só com o teclado (Enter)');
  ok(await esperar(`document.querySelectorAll('.mr-step')[2].classList.contains('is-now')`), '"Agora" passa para a próxima atividade não feita');
  const salvo = await rotApi('GET', `/rotinas/${rotId}`);
  ok(salvo.progresso && salvo.progresso.feitas === 2, 'as marcações ficam salvas na conta (API)');
  // editar: adicionar atividade (com validação, ícone e imagem), mover, ordenar pelo horário, editar e excluir
  await ir(`${SITE}/minha-rotina.html#rotina/${rotId}/editar`);
  ok(await esperar(`document.querySelectorAll('.mr-edit').length === 6`), 'a tela de edição lista as atividades na ordem');
  await clicar('#mr-add'); await esperar(`document.getElementById('mr-form-ativ')`);
  ok(await js(`return document.activeElement && document.activeElement.id === 'mr-a-titulo'`), 'o formulário abre com o foco no nome da atividade');
  await clicar('#mr-form-ativ button[type="submit"]');
  ok(await esperar(`!document.getElementById('mr-erro-form').hidden && /obrigatório/.test(document.getElementById('mr-erro-form').innerText)`), 'nome vazio: avisa sem enviar');
  await preencher('#mr-a-titulo', 'Beber água'); await preencher('#mr-a-hora', '08:10');
  await clicar('input[name="mr-icone"][value="copo"]');
  const png = path.join(os.tmpdir(), `rotina-teste-${Date.now()}.png`);
  fs.writeFileSync(png, Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAIAAABLbSncAAAAEklEQVR4nGP4z8CAFWEXHbQSACj/P8Fu7N9hAAAAAElFTkSuQmCC', 'base64'));
  const doc = await cdp.send('DOM.getDocument', {}); const inp = await cdp.send('DOM.querySelector', { nodeId: doc.root.nodeId, selector: '#mr-a-img' });
  await cdp.send('DOM.setFileInputFiles', { nodeId: inp.nodeId, files: [png] });
  ok(await esperar(`document.querySelector('#mr-img-prev img')`), 'escolher uma imagem mostra a prévia');
  await clicar('#mr-form-ativ button[type="submit"]');
  ok(await esperar(`document.querySelectorAll('.mr-edit').length === 7 && /Beber água/.test(document.querySelectorAll('.mr-edit')[6].innerText) && document.querySelectorAll('.mr-edit')[6].querySelector('.mr-fig img')`), 'a atividade nova entra no fim, com horário e imagem');
  try { fs.unlinkSync(png); } catch (_) { /* ok */ }
  const novaAtiv = await js(`return document.querySelectorAll('.mr-edit')[6].dataset.item`);
  await clicar(`[data-sobe="${novaAtiv}"]`);
  ok(await esperar(`document.querySelectorAll('.mr-edit')[5].dataset.item === '${novaAtiv}'`), '"Subir" muda a atividade de lugar');
  ok(await js(`return document.activeElement && document.activeElement.dataset.sobe === '${novaAtiv}'`), 'o foco acompanha a atividade que foi movida');
  await clicar('#mr-ordenar');
  ok(await esperar(`document.querySelectorAll('.mr-edit')[6].dataset.item === '${novaAtiv}'`), '"Ordenar pelo horário" coloca 08:10 depois de 08:00');
  const ordemApi = (await rotApi('GET', `/rotinas/${rotId}`)).atividades.map((a) => String(a.id));
  ok(ordemApi[6] === novaAtiv, 'a nova ordem fica salva na conta (API)');
  const primeiroItem = await js(`return document.querySelector('.mr-edit').dataset.item`);
  await clicar(`[data-editar="${primeiroItem}"]`); await esperar(`document.getElementById('mr-form-ativ')`);
  await preencher('#mr-a-titulo', 'Acordar devagar'); await clicar('#mr-form-ativ button[type="submit"]');
  ok(await esperar(`/Acordar devagar/.test(document.querySelector('.mr-edit').innerText)`), 'editar uma atividade salva o novo nome');
  await clicar(`[data-remover="${novaAtiv}"]`); await esperar(`document.querySelector('.confirm-modal')`);
  ok(await esperar(`document.activeElement && document.activeElement.classList.contains('cancel')`), 'excluir pede confirmação com o foco em "Cancelar"');
  await clicar('.confirm-modal-btn.confirm');
  ok(await esperar(`document.querySelectorAll('.mr-edit').length === 6`), 'a atividade é excluída depois de confirmar');
  // recomeçar e duplicar (reutilizar)
  await ir(`${SITE}/minha-rotina.html#rotina/${rotId}`);
  await esperar(`document.getElementById('mr-recomecar')`); await clicar('#mr-recomecar'); await esperar(`document.querySelector('.confirm-modal')`); await clicar('.confirm-modal-btn.confirm');
  ok(await esperar(`/^0 de 6/.test(document.querySelector('.mr-progress').innerText.trim())`), '"Recomeçar" desmarca tudo para usar a rotina de novo');
  await clicar('#mr-duplicar');
  ok(await esperar(`/^#rotina\\/\\d+$/.test(location.hash) && Number(location.hash.split('/')[1]) !== ${rotId} && /\\(cópia\\)/.test(document.querySelector('h1').innerText)`), '"Duplicar" cria uma cópia da rotina');
  // celular
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: 360, height: 780, deviceScaleFactor: 1, mobile: true });
  await ir(`${SITE}/minha-rotina.html#rotina/${rotId}`); await esperar(`document.querySelector('.mr-step')`);
  const cel = await js(`const b = document.querySelector('.mr-check').getBoundingClientRect(); return { largura: document.documentElement.scrollWidth, botao: Math.round(b.height), cabe: b.right <= innerWidth };`);
  ok(cel.largura <= 360 && cel.cabe, 'celular (360 px): a rotina não rola para o lado', cel);
  ok(cel.botao >= 44, 'celular: o botão de marcar tem pelo menos 44 px de altura', cel);
  await ir(`${SITE}/minha-rotina.html#rotina/${rotId}/editar`); await esperar(`document.querySelector('.mr-edit')`);
  ok(await js(`return document.documentElement.scrollWidth <= 360`), 'celular (360 px): a edição não rola para o lado');
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });
  // excluir a rotina pela interface
  await ir(`${SITE}/minha-rotina.html#rotina/${rotId}/editar`); await esperar(`document.getElementById('mr-excluir')`);
  await clicar('#mr-excluir'); await esperar(`document.querySelector('.confirm-modal')`); await clicar('.confirm-modal-btn.confirm');
  ok(await esperar(`location.hash === '' && document.querySelector('.mr-model')`), 'excluir a rotina volta para a lista');
  ok((await rotApi('GET', `/rotinas/${rotId}`)).error, 'a rotina excluída não existe mais na conta (API)');
  // limpeza: apaga o que este teste criou (a cópia)
  for (const r of ((await rotApi('GET', '/rotinas')).rotinas || [])) if (!rotAntes.has(r.id)) await rotApi('DELETE', `/rotinas/${r.id}`);
  ok(((await rotApi('GET', '/rotinas')).rotinas || []).every((r) => rotAntes.has(r.id)), 'limpeza: nenhuma rotina de teste ficou na conta');

  console.log('8) Modo demonstração (site estático em localhost:5577, sem API)');
  const estatico = await servidorEstatico(5577);
  await ir('http://localhost:5577/demo.html'); await js(`localStorage.clear();`); await ir('http://localhost:5577/demo.html');
  await clicar('#login-user');
  ok(await esperar(`location.pathname.endsWith('painel.html')`), '"Entrar como usuário" abre o painel (antes quebrava)');
  await ir('http://localhost:5577/biblioteca.html');
  ok(await esperar(`document.querySelectorAll('.bb-card').length > 0`, 10000), 'a Biblioteca carrega os materiais do catálogo no navegador');
  // página sem o catálogo no HTML, na 1ª visita da demonstração: os dados de exemplo são criados depois de carregá-lo sob demanda
  await ir('http://localhost:5577/demo.html'); await js(`localStorage.clear();`); await ir('http://localhost:5577/demo.html');
  await clicar('#login-admin'); await esperar(`location.pathname.endsWith('painel.html')`);
  await ir('http://localhost:5577/publicacoes.html');
  ok(await esperar(`/materiais?\.|ainda não cadastrou|Nenhum rascunho/.test(document.getElementById('pub-resumo').innerText)`, 10000), 'demonstração: "Minhas publicações" abre (catálogo sob demanda)');
  await js(`localStorage.clear();`); await ir('http://localhost:5577/demo.html'); await clicar('#login-user');
  ok(await esperar(`location.pathname.endsWith('painel.html')`), 'demonstração: entrar a partir de uma página sem catálogo cria os dados de exemplo');
  await ir('http://localhost:5577/mundo-tea.html#historia/manha-organizada');
  ok(await esperar(`document.querySelectorAll('.mt-alt').length === 3`), 'demonstração: o Mundo TEA abre uma história em cenas sem API');
  for (let q = 0; q < 3; q++) { await responderMundo('melhor'); await esperar(`document.querySelector('[data-prox]')`); await clicar('[data-prox]'); await sleep(250); }
  ok(await esperar(`document.getElementById('mt-res-h') && !document.querySelector('.mt-notice[role="alert"]')`, 8000), 'demonstração: a história chega ao fim e a leitura é registrada');
  await ir('http://localhost:5577/mundo-tea.html#historias');
  ok(await esperar(`document.querySelectorAll('.mt-status.ok').length === 1`), 'demonstração: a leitura fica guardada neste navegador (marcada como "Lida")');
  await ir('http://localhost:5577/minha-rotina.html');
  ok(await esperar(`document.querySelectorAll('.mr-model').length === 4`), 'demonstração: a Minha Rotina abre sem API');
  await clicar('[data-modelo="noite"]');
  ok(await esperar(`document.querySelectorAll('.mr-step').length === 6`), 'demonstração: usar o modelo da noite cria a rotina');
  await clicar('[data-feita]'); await esperar(`/1 de 6/.test(document.querySelector('.mr-progress').innerText)`);
  await ir('http://localhost:5577/minha-rotina.html');
  ok(await esperar(`document.querySelectorAll('.mr-card').length === 1 && /1 de 6/.test(document.querySelector('.mr-card').innerText)`), 'demonstração: a rotina e o progresso ficam guardados neste navegador');
  estatico.close();

  console.log(erros.length ? `\nErros de JavaScript durante os fluxos:\n - ${[...new Set(erros)].join('\n - ')}` : '\nNenhum erro de JavaScript durante os fluxos.');
  if (erros.length) falhas++;
  console.log(falhas ? `\n${falhas} FALHA(S)` : '\nTodos os fluxos passaram.');
  cdp.ws.close(); chrome.kill();
  setTimeout(() => { try { fs.rmSync(perfil, { recursive: true, force: true }); } catch (_) {} process.exit(falhas ? 1 : 0); }, 500);
})().catch((e) => { console.error('❌', e.message); process.exit(1); });
