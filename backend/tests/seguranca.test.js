// =====================================================================
// Testes de segurança (Fase 1): recuperação de senha, rascunhos, permissões de profissionais, regra de senha,
// sessões encerradas após troca de senha, foto de perfil, CSP/CORS e o texto da CSP no vercel.json.
// Rode com a API no ar apontando para um banco de TESTE criado por database/banco-completo.sql (+ migração 007).
// URL da API: TEST_API_URL (padrão http://localhost:3333/api) — só aceita localhost.
// =====================================================================
const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { criarContaTemporaria, excluirConta } = require('./support/conta-temporaria');

const API = process.env.TEST_API_URL || 'http://localhost:3333/api';
if (!/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?\//i.test(API + '/')) throw new Error('Recusado: os testes só rodam contra uma API local.');
const SITE = API.replace(/\/api\/?$/, '');

async function call(method, p, { token, body, headers } = {}) {
  const res = await fetch(API + p, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(headers || {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  let data = null; try { data = await res.json(); } catch (_) { /* 204 */ }
  return { status: res.status, data, headers: res.headers };
}
const login = async (email, password) => (await call('POST', '/auth/login', { body: { email, password } })).data;
const novoUsuario = async (prefixo) => {
  const email = `${prefixo}.${Date.now()}.${Math.floor(Math.random() * 1e6)}@teste.local`;
  const r = await call('POST', '/auth/register', { body: { name: 'Teste ' + prefixo, email, password: 'senhaForte9' } });
  assert.equal(r.status, 201, JSON.stringify(r.data));
  return { email, token: r.data.token, user: r.data.user };
};

let admin, demo, prof;
const criados = [];
before(async () => {
  admin = await login('admin@conecttea.local', 'admin123');
  demo = await login('demo@conecttea.local', '123456');
  prof = await login('profissional@conecttea.local', '123456');
  assert.ok(admin?.token && demo?.token && prof?.token, 'contas de teste do banco-completo.sql');
});
after(async () => { for (const id of criados) await call('DELETE', `/resources/${id}`, { token: admin.token }); });

describe('Recuperação de senha', () => {
  // Conta temporária e e-mail inexistente aleatório: o limite de 3 pedidos por hora POR E-MAIL (correto) faria a bateria
  // falhar ao ser repetida se usasse sempre os mesmos endereços.
  let temp;
  before(async () => { temp = await criarContaTemporaria(API, 'recuperar'); });
  after(async () => { if (temp) assert.ok([200, 204].includes(await temp.excluir()), 'exclusão da conta temporária'); });
  it('não devolve o token de redefinição sem ALLOW_DEV_RESET_TOKEN=true', async () => {
    if (process.env.ALLOW_DEV_RESET_TOKEN === 'true') return;   // este processo de teste diz como a API foi iniciada
    const r = await call('POST', '/auth/forgot-password', { body: { email: temp.email } });
    assert.equal(r.status, 200);
    assert.equal(r.data.devToken, undefined);
  });
  it('a resposta é a mesma para e-mail existente e inexistente', async () => {
    const a = await call('POST', '/auth/forgot-password', { body: { email: `ninguem.existe.${Date.now()}.${Math.random().toString(36).slice(2, 8)}@teste.local` } });
    assert.equal(a.status, 200); assert.ok(a.data.message);
  });
});

// (O cadastro tem limite de 10 por hora por IP: estes testes criam poucas contas e conferem as regras pela troca de senha.)
// (A senha fraca no CADASTRO já é testada em api.test.js — "senha curta" → 400. Não repetimos aqui porque cada
//  tentativa de cadastro conta no limite de 10 por hora por IP, e a suíte inteira precisa caber nele.)
describe('Regra de senha', () => {
  it('recusa senha curta, sem número, sem letra ou comum (troca de senha)', async () => {
    // conta temporária: as tentativas contam no limite de troca de senha POR CONTA, que não deve ser gasto na conta demo
    const u = await criarContaTemporaria(API, 'regra');
    try {
      for (const senha of ['curta1', 'somenteletras', '12345678', 'senha123']) {
        const r = await call('PUT', '/users/password', { token: u.token, body: { currentPassword: u.senha, newPassword: senha } });
        assert.equal(r.status, 400, senha);
      }
    } finally { assert.ok([200, 204].includes(await u.excluir()), 'exclusão da conta temporária'); }
  });
});

describe('Sessões encerradas após trocar a senha', () => {
  it('troca a senha: o token antigo deixa de valer e o novo funciona', async () => {
    const u = await novoUsuario('sessao');
    const outraSessao = await login(u.email, 'senhaForte9');
    const r = await call('PUT', '/users/password', { token: u.token, body: { currentPassword: 'senhaForte9', newPassword: 'outraSenha77' } });
    assert.equal(r.status, 200, JSON.stringify(r.data));
    assert.ok(r.data.token, 'devolve token novo para a sessão atual');
    assert.equal((await call('GET', '/auth/me', { token: u.token })).status, 401, 'token antigo recusado');
    assert.equal((await call('GET', '/auth/me', { token: outraSessao.token })).status, 401, 'outra sessão antiga recusada');
    assert.equal((await call('GET', '/auth/me', { token: r.data.token })).status, 200, 'token novo aceito');
    assert.equal((await call('POST', '/auth/login', { body: { email: u.email, password: 'senhaForte9' } })).status, 401);
    assert.equal((await call('POST', '/auth/login', { body: { email: u.email, password: 'outraSenha77' } })).status, 200);
    assert.equal(await excluirConta(API, r.data.token, 'outraSenha77'), 200, 'exclusão da conta temporária');
  });
  it('conta excluída: o token deixa de valer na hora', async () => {
    const u = await novoUsuario('excluida');
    assert.equal((await call('DELETE', `/admin/users/${u.user.id}`, { token: admin.token })).status, 204);
    assert.equal((await call('GET', '/auth/me', { token: u.token })).status, 401);
  });
});

describe('Foto de perfil', () => {
  const perfil = (avatarUrl) => ({ name: 'João Demo', avatarUrl });
  it('recusa conteúdo que não é imagem (XSS)', async () => {
    for (const bad of ['x" onerror="alert(1)', 'javascript:alert(1)', 'data:text/html;base64,PHNjcmlwdD4=']) {
      assert.equal((await call('PUT', '/users/profile', { token: demo.token, body: perfil(bad) })).status, 400, bad);
    }
  });
  it('aceita imagem base64 e remove a foto', async () => {
    assert.equal((await call('PUT', '/users/profile', { token: demo.token, body: perfil('data:image/png;base64,iVBORw0KGgo=') })).status, 200);
    const r = await call('PUT', '/users/profile', { token: demo.token, body: perfil(null) });
    assert.equal(r.status, 200); assert.equal(r.data.user.avatarUrl, null);
  });
});

describe('Rascunhos e permissões de materiais', () => {
  let rascunhoAdmin, doProf;
  it('admin cria um rascunho (não publicado)', async () => {
    const r = await call('POST', '/resources', { token: admin.token, body: { title: 'Rascunho de teste', type: 'artigo', published: false } });
    assert.equal(r.status, 201); rascunhoAdmin = r.data.resource.id; criados.push(rascunhoAdmin);
  });
  it('visitante, usuário e profissional (não autor) não veem o rascunho', async () => {
    assert.equal((await call('GET', `/resources/${rascunhoAdmin}`)).status, 404);
    assert.equal((await call('GET', `/resources/${rascunhoAdmin}`, { token: demo.token })).status, 404);
    assert.equal((await call('GET', `/resources/${rascunhoAdmin}`, { token: prof.token })).status, 404);
    assert.equal((await call('POST', `/resources/${rascunhoAdmin}/favorite`, { token: demo.token })).status, 404);
  });
  it('o admin vê o rascunho', async () => {
    assert.equal((await call('GET', `/resources/${rascunhoAdmin}`, { token: admin.token })).status, 200);
  });
  it('profissional NÃO edita material de outra pessoa', async () => {
    const r = await call('PUT', '/resources/1', { token: prof.token, body: { published: false } });
    assert.equal(r.status, 403);
    assert.equal((await call('GET', '/resources/1')).status, 200, 'o material 1 continua publicado');
  });
  it('profissional cria, edita, despublica e vê o próprio material', async () => {
    const c = await call('POST', '/resources', { token: prof.token, body: { title: 'Material do profissional', type: 'artigo' } });
    assert.equal(c.status, 201); doProf = c.data.resource.id; criados.push(doProf);
    assert.equal((await call('PUT', `/resources/${doProf}`, { token: prof.token, body: { summary: 'Editado', published: false } })).status, 200);
    assert.equal((await call('GET', `/resources/${doProf}`, { token: prof.token })).status, 200);
    assert.equal((await call('GET', `/resources/${doProf}`)).status, 404, 'despublicado: visitante não vê');
  });
  it('profissional não exclui (só admin)', async () => {
    assert.equal((await call('DELETE', `/resources/${doProf}`, { token: prof.token })).status, 403);
  });
  it('usuário comum não cria material', async () => {
    assert.equal((await call('POST', '/resources', { token: demo.token, body: { title: 'x' } })).status, 403);
  });
});

describe('Cabeçalhos de segurança, CSP e CORS', () => {
  it('o site tem CSP sem scripts inline', async () => {
    const r = await fetch(SITE + '/entrar.html');
    const csp = r.headers.get('content-security-policy') || '';
    assert.match(csp, /script-src 'self'(;|$)/);
    assert.equal(r.headers.get('x-frame-options'), 'DENY');
  });
  it('a API tem CSP restrita e não usa cache', async () => {
    const r = await fetch(API + '/health');
    assert.match(r.headers.get('content-security-policy') || '', /default-src 'none'/);
    assert.equal(r.headers.get('cache-control'), 'no-store');
  });
  it('CORS: recusa site de terceiros e aceita localhost (desenvolvimento)', async () => {
    const fora = await fetch(API + '/health', { headers: { Origin: 'https://site-malicioso.example' } });
    assert.equal(fora.headers.get('access-control-allow-origin'), null);
    const local = await fetch(API + '/health', { headers: { Origin: 'http://127.0.0.1:5500' } });
    assert.equal(local.headers.get('access-control-allow-origin'), 'http://127.0.0.1:5500');
  });
  it('nenhuma página HTML tem <script> inline ou on*="..." (exigência da CSP)', () => {
    const dir = path.join(__dirname, '..', '..', 'frontend');
    for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.html'))) {
      const html = fs.readFileSync(path.join(dir, f), 'utf8');
      assert.doesNotMatch(html, /<script>/i, f);
      assert.doesNotMatch(html, /\son[a-z]+="/i, f);
    }
  });
  it('vercel.json usa exatamente a mesma CSP do servidor local', () => {
    const { SITE_CSP } = require('../src/config/security');
    const v = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'vercel.json'), 'utf8'));
    const csp = v.headers.flatMap((h) => h.headers).find((h) => h.key === 'Content-Security-Policy');
    assert.equal(csp && csp.value, SITE_CSP);
  });
});

// ---------------------------------------------------------------------
// Folga dos limites SÓ para testes locais (LIMITES_TESTE_LOCAL): nunca pode valer fora do ambiente local.
// ---------------------------------------------------------------------
describe('Trava de ambiente: Preview só usa banco de testes; produção nunca usa banco de testes', () => {
  const { ambienteImplantacao, decidir, travaDeAmbiente } = require('../src/config/ambiente');
  it('identifica o ambiente pelo VERCEL_ENV (e local fora do Vercel)', () => {
    assert.equal(ambienteImplantacao({}), 'local');
    assert.equal(ambienteImplantacao({ VERCEL: '1', VERCEL_ENV: 'preview' }), 'preview');
    assert.equal(ambienteImplantacao({ VERCEL: '1', VERCEL_ENV: 'production' }), 'production');
    assert.equal(ambienteImplantacao({ VERCEL: '1' }), 'production', 'no Vercel sem VERCEL_ENV: trata como produção');
    assert.equal(ambienteImplantacao({ EXIGIR_BANCO_DE_TESTE: 'true' }), 'preview');
  });
  it('Preview sem a marca de testes é recusado; com a marca, liberado', () => {
    assert.equal(decidir('preview', null).ok, false);
    assert.equal(decidir('preview', 'producao').ok, false);
    assert.equal(decidir('development', null).ok, false);
    assert.equal(decidir('preview', 'teste').ok, true);
  });
  it('produção recusa o banco de testes e aceita o banco normal', () => {
    assert.equal(decidir('production', 'teste').ok, false);
    assert.equal(decidir('production', null).ok, true);
    assert.equal(decidir('local', null).ok, true);
  });
  const resposta = () => { const r = { codigo: 200, corpo: null }; r.status = (c) => { r.codigo = c; return r; }; r.json = (b) => { r.corpo = b; return r; }; return r; };
  const poolFalso = (marca, consultas) => ({ query: async (sql) => {
    consultas.push(sql);
    if (marca === undefined) { const e = new Error('tabela não existe'); e.code = 'ER_NO_SUCH_TABLE'; throw e; }
    return [[{ valor: marca }]];
  } });
  it('middleware: Preview com banco sem marca responde 503 sem chamar a rota e só lê a marca', async () => {
    const consultas = [];
    const trava = travaDeAmbiente({ obterPool: () => poolFalso(undefined, consultas), env: { VERCEL: '1', VERCEL_ENV: 'preview' } });
    const res = resposta(); let seguiu = false;
    await trava({}, res, () => { seguiu = true; });
    assert.equal(seguiu, false); assert.equal(res.codigo, 503); assert.equal(res.corpo.ambiente, 'preview');
    assert.equal(consultas.length, 1); assert.match(consultas[0], /^SELECT valor FROM conect_ambiente/);
  });
  it('middleware: Preview com banco de testes segue para a rota; produção com banco de testes é bloqueada', async () => {
    let seguiu = false;
    await travaDeAmbiente({ obterPool: () => poolFalso('teste', []), env: { VERCEL: '1', VERCEL_ENV: 'preview' } })({}, resposta(), () => { seguiu = true; });
    assert.equal(seguiu, true);
    const res = resposta(); seguiu = false;
    await travaDeAmbiente({ obterPool: () => poolFalso('teste', []), env: { VERCEL: '1', VERCEL_ENV: 'production' } })({}, res, () => { seguiu = true; });
    assert.equal(seguiu, false); assert.equal(res.codigo, 503);
  });
  it('middleware: se não der para ler a marca, Preview bloqueia (falha fechada) e produção segue para a rota', async () => {
    const quebrado = { query: async () => { throw Object.assign(new Error('conexão recusada'), { code: 'ECONNREFUSED' }); } };
    const res = resposta(); let seguiu = false;
    await travaDeAmbiente({ obterPool: () => quebrado, env: { VERCEL: '1', VERCEL_ENV: 'preview' } })({}, res, () => { seguiu = true; });
    assert.equal(seguiu, false); assert.equal(res.codigo, 503);
    seguiu = false;
    await travaDeAmbiente({ obterPool: () => quebrado, env: { VERCEL: '1', VERCEL_ENV: 'production' } })({}, resposta(), () => { seguiu = true; });
    assert.equal(seguiu, true);
  });
  it('middleware: fora do Vercel não consulta o banco', async () => {
    const consultas = []; let seguiu = false;
    await travaDeAmbiente({ obterPool: () => poolFalso(undefined, consultas), env: {} })({}, resposta(), () => { seguiu = true; });
    assert.equal(seguiu, true); assert.equal(consultas.length, 0);
  });
});

describe('Limites de acesso: folga de teste local não vale em produção', () => {
  const { folgaDeTesteAtiva, maxEfetivo } = require('../src/middlewares/rateLimit');
  const LOCAL = { LIMITES_TESTE_LOCAL: 'true', SOMENTE_BANCO_LOCAL: 'true', NODE_ENV: 'development' };
  it('só ativa com todas as condições locais juntas', () => {
    assert.equal(folgaDeTesteAtiva(LOCAL), true);
    assert.equal(folgaDeTesteAtiva({ ...LOCAL, NODE_ENV: 'production' }), false, 'produção');
    assert.equal(folgaDeTesteAtiva({ ...LOCAL, VERCEL: '1' }), false, 'Vercel');
    assert.equal(folgaDeTesteAtiva({ ...LOCAL, SOMENTE_BANCO_LOCAL: undefined }), false, 'banco que pode ser remoto');
    assert.equal(folgaDeTesteAtiva({ ...LOCAL, TRUST_PROXY: '1' }), false, 'IP vindo de cabeçalho (forjável)');
    assert.equal(folgaDeTesteAtiva({ ...LOCAL, LIMITES_TESTE_LOCAL: undefined }), false, 'sem a variável');
  });
  it('multiplica só limites por IP, só para o próprio computador', () => {
    assert.equal(maxEfetivo(30, true, '127.0.0.1', LOCAL), 3000);
    assert.equal(maxEfetivo(30, true, '::ffff:127.0.0.1', LOCAL), 3000);
    assert.equal(maxEfetivo(30, true, '203.0.113.9', LOCAL), 30, 'outro endereço continua com o limite normal');
    assert.equal(maxEfetivo(5, false, '127.0.0.1', LOCAL), 5, 'limite por conta (senhas erradas) nunca muda');
    assert.equal(maxEfetivo(30, true, '127.0.0.1', { ...LOCAL, NODE_ENV: 'production' }), 30);
  });
});
