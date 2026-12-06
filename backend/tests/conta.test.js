// =====================================================================
// Testes da versão 2.0 — fase 1: saúde da API com o banco, administração de usuários (paginação, busca, papel),
// exportação dos próprios dados (JSON) e exclusão da própria conta.
// Rode com a API no ar apontando para um banco de TESTE (banco-completo.sql + migrações 007 a 009).
// Cria UMA conta nova (o cadastro tem limite de 10 por hora por IP) e a exclui no final.
// =====================================================================
const { describe, it, before } = require('node:test');
const assert = require('node:assert/strict');
const { criarContaTemporaria } = require('./support/conta-temporaria');

const API = process.env.TEST_API_URL || 'http://localhost:3333/api';
if (!/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?\//i.test(API + '/')) throw new Error('Recusado: os testes só rodam contra uma API local.');

async function call(method, p, { token, body } = {}) {
  const res = await fetch(API + p, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text(); let data = null; try { data = text ? JSON.parse(text) : null; } catch (_) { data = text; }
  return { status: res.status, data, text, headers: res.headers };
}
const login = async (email, password) => (await call('POST', '/auth/login', { body: { email, password } })).data;

let admin, demo, prof, pessoa;
const SENHA = 'contaTeste42';
before(async () => {
  admin = await login('admin@conecttea.local', 'admin123');
  demo = await login('demo@conecttea.local', '123456');
  prof = await login('profissional@conecttea.local', '123456');
  assert.ok(admin?.token && demo?.token && prof?.token, 'contas de teste do banco-completo.sql');
  const email = `conta.${Date.now()}@teste.local`;
  const r = await call('POST', '/auth/register', { body: { name: 'Pessoa Exportação', email, password: SENHA } });
  assert.equal(r.status, 201, JSON.stringify(r.data));
  pessoa = { ...r.data, email };
});

describe('Saúde da API', () => {
  it('/health confere o banco e não revela detalhes internos', async () => {
    const r = await call('GET', '/health');
    assert.equal(r.status, 200);
    assert.equal(r.data.status, 'ok');
    assert.equal(r.data.database, 'ok');
    assert.deepEqual(Object.keys(r.data).sort(), ['database', 'service', 'status', 'time']);
  });
});

describe('Administração de usuários', () => {
  it('pagina de verdade: total, páginas e itens diferentes em cada página', async () => {
    const p1 = await call('GET', '/admin/users?limit=1&page=1', { token: admin.token });
    const p2 = await call('GET', '/admin/users?limit=1&page=2', { token: admin.token });
    assert.equal(p1.status, 200);
    assert.ok(p1.data.total >= 4, 'há pelo menos 4 usuários no banco de teste');
    assert.equal(p1.data.pages, p1.data.total);
    assert.equal(p1.data.users.length, 1);
    assert.notEqual(p1.data.users[0].id, p2.data.users[0].id);
  });
  it('busca por e-mail e por nome', async () => {
    const r = await call('GET', '/admin/users?search=' + encodeURIComponent(pessoa.email), { token: admin.token });
    assert.equal(r.data.total, 1); assert.equal(r.data.users[0].email, pessoa.email);
    const n = await call('GET', '/admin/users?search=' + encodeURIComponent('Pessoa Exporta'), { token: admin.token });
    assert.ok(n.data.users.some((u) => u.email === pessoa.email));
  });
  it('% e _ na busca são texto comum (não "casam" com tudo)', async () => {
    const r = await call('GET', '/admin/users?search=%25%25', { token: admin.token });
    assert.equal(r.status, 200); assert.equal(r.data.total, 0);
  });
  it('filtro por papel', async () => {
    const r = await call('GET', '/admin/users?role=professional&limit=100', { token: admin.token });
    assert.ok(r.data.users.length >= 1);
    assert.ok(r.data.users.every((u) => u.role === 'professional'));
    assert.equal((await call('GET', '/admin/users?role=dono', { token: admin.token })).status, 400);
  });
  it('só administradores acessam', async () => {
    assert.equal((await call('GET', '/admin/users', { token: demo.token })).status, 403);
    assert.equal((await call('GET', '/admin/users', { token: prof.token })).status, 403);
  });
});

describe('Exportar os próprios dados', () => {
  it('exige login', async () => {
    assert.equal((await call('GET', '/users/me/export')).status, 401);
  });
  it('baixa um JSON com os dados da conta, sem senha nem tokens', async () => {
    await call('POST', '/tools/reminders', { token: pessoa.token, body: { title: 'Consulta de teste', dueAt: '2027-01-10T09:30' } });
    await call('POST', '/tools/checklist', { token: pessoa.token, body: { label: 'Item de teste' } });
    await call('POST', '/resources/1/favorite', { token: pessoa.token });
    const r = await call('GET', '/users/me/export', { token: pessoa.token });
    assert.equal(r.status, 200);
    assert.match(r.headers.get('content-disposition') || '', /attachment; filename="conect-tea-meus-dados-\d{4}-\d{2}-\d{2}\.json"/);
    assert.equal(r.data.conta.email, pessoa.email);
    assert.equal(r.data.lembretes.length, 1); assert.equal(r.data.lembretes[0].title, 'Consulta de teste');
    assert.equal(r.data.checklist.length, 1);
    assert.equal(r.data.favoritos.length, 1); assert.equal(r.data.favoritos[0].resource_id, 1);
    for (const proibido of ['password_hash', 'reset_token', 'session_version', 'recipient_hash', SENHA]) {
      assert.ok(!r.text.includes(proibido), `não pode conter ${proibido}`);
    }
  });
  it('cada pessoa só exporta os próprios dados', async () => {
    // outra conta temporária (a exportação tem limite de 10 por hora POR CONTA; a conta demo travaria ao repetir a bateria)
    const outra = await criarContaTemporaria(API, 'exporta');
    try {
      const r = await call('GET', '/users/me/export', { token: outra.token });
      assert.equal(r.data.conta.email, outra.email);
      assert.ok(!r.text.includes(pessoa.email));
    } finally { assert.ok([200, 204].includes(await outra.excluir()), 'exclusão da conta temporária'); }
  });
});

describe('Excluir a própria conta', () => {
  it('exige senha e a frase de confirmação exata', async () => {
    assert.equal((await call('DELETE', '/users/me', { token: pessoa.token, body: { confirm: 'EXCLUIR MINHA CONTA' } })).status, 400);
    assert.equal((await call('DELETE', '/users/me', { token: pessoa.token, body: { password: SENHA, confirm: 'excluir' } })).status, 400);
    const errada = await call('DELETE', '/users/me', { token: pessoa.token, body: { password: 'senhaErrada9', confirm: 'EXCLUIR MINHA CONTA' } });
    assert.equal(errada.status, 401);
    assert.equal((await call('GET', '/auth/me', { token: pessoa.token })).status, 200, 'tentativas recusadas não apagam nada');
  });
  // Precisa da conta admin real (é a única). A exclusão tem limite de 10 tentativas em 15 min POR CONTA: a bateria pode
  // ser repetida até 10 vezes nesse intervalo; depois disso este teste recebe 429 (o limite funcionando).
  it('o único administrador não pode se excluir', async () => {
    const r = await call('DELETE', '/users/me', { token: admin.token, body: { password: 'admin123', confirm: 'EXCLUIR MINHA CONTA' } });
    assert.equal(r.status, 409);
    assert.equal((await call('GET', '/auth/me', { token: admin.token })).status, 200);
  });
  it('exclui: a sessão deixa de valer, o login falha e os dados somem', async () => {
    const outraSessao = await login(pessoa.email, SENHA);
    const r = await call('DELETE', '/users/me', { token: pessoa.token, body: { password: SENHA, confirm: 'EXCLUIR MINHA CONTA' } });
    assert.equal(r.status, 200, JSON.stringify(r.data)); assert.equal(r.data.deleted, true);
    assert.equal((await call('GET', '/auth/me', { token: pessoa.token })).status, 401);
    assert.equal((await call('GET', '/auth/me', { token: outraSessao.token })).status, 401, 'todas as sessões encerradas');
    assert.equal((await call('POST', '/auth/login', { body: { email: pessoa.email, password: SENHA } })).status, 401);
    const busca = await call('GET', '/admin/users?search=' + encodeURIComponent(pessoa.email), { token: admin.token });
    assert.equal(busca.data.total, 0);
  });
  it('as outras contas e a Biblioteca continuam intactas', async () => {
    assert.equal((await call('GET', '/auth/me', { token: demo.token })).status, 200);
    assert.equal((await call('GET', '/resources/1')).status, 200);
  });
});
