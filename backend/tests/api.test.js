// =====================================================================
// Testes automatizados da API do Conect TEA (Node.js nativo — sem libs extras)
// Como rodar:  1) suba o banco e a API (npm start)   2) npm test
// URL da API:  TEST_API_URL (padrão http://localhost:3333/api)
// Requer o banco criado com database/banco-completo.sql (contas de teste).
// =====================================================================
const { describe, it, before, after } = require('node:test');
const { criarContaTemporaria, excluirConta } = require('./support/conta-temporaria');
const assert = require('node:assert/strict');

const API = process.env.TEST_API_URL || 'http://localhost:3333/api';

async function call(method, path, { token, body } = {}) {
  const res = await fetch(API + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let data = {}; try { data = text ? JSON.parse(text) : {}; } catch (_) { /* resposta sem JSON */ }
  return { status: res.status, data };
}
const login = async (email, password) => (await call('POST', '/auth/login', { body: { email, password } })).data;
const firstArray = (d) => Object.values(d).find(Array.isArray) || [];

let demo, admin, pro;                     // { token, user }
const novoEmail = `aluno.${Date.now()}@teste.com`;
// exclui no final a conta cadastrada pelo teste de cadastro (o banco de teste não acumula contas)
after(async () => {
  const s = (await call('POST', '/auth/login', { body: { email: novoEmail, password: 'alunoTeste9' } })).data;
  if (s && s.token) assert.equal(await excluirConta(API, s.token, 'alunoTeste9'), 200);
});

before(async () => {
  demo = await login('demo@conecttea.local', '123456');
  admin = await login('admin@conecttea.local', 'admin123');
  pro = await login('profissional@conecttea.local', '123456');
  assert.ok(demo.token && admin.token && pro.token, 'contas de teste ausentes: rode database/banco-completo.sql');
});

describe('Infraestrutura', () => {
  it('GET /health responde ok', async () => {
    const r = await call('GET', '/health'); assert.equal(r.status, 200); assert.equal(r.data.status, 'ok');
  });
  it('rota inexistente devolve 404 em JSON', async () => {
    const r = await call('GET', '/rota-inexistente'); assert.equal(r.status, 404); assert.ok(r.data.error);
  });
  it('GET /ai/health informa o estado da IA', async () => {
    const r = await call('GET', '/ai/health'); assert.equal(r.status, 200); assert.equal(typeof r.data.configured, 'boolean');
  });
});

describe('Autenticação (RF01–RF03)', () => {
  it('cadastra usuário novo e devolve token + perfil público', async () => {
    const r = await call('POST', '/auth/register', { body: { name: 'Aluno Teste', email: novoEmail, password: 'alunoTeste9' } });
    assert.equal(r.status, 201); assert.ok(r.data.token); assert.equal(r.data.user.role, 'user');
    assert.equal(r.data.user.password_hash, undefined, 'não pode vazar o hash da senha');
  });
  it('rejeita e-mail duplicado (409)', async () => {
    const r = await call('POST', '/auth/register', { body: { name: 'X', email: novoEmail, password: 'alunoTeste9' } }); assert.equal(r.status, 409);
  });
  it('rejeita senha curta (400)', async () => {
    const r = await call('POST', '/auth/register', { body: { name: 'X', email: 'a@b.com', password: '123' } }); assert.equal(r.status, 400);
  });
  it('rejeita campos faltando (400)', async () => {
    const r = await call('POST', '/auth/register', { body: { email: 'a@b.com' } }); assert.equal(r.status, 400);
  });
  it('login correto devolve token JWT', async () => {
    const r = await call('POST', '/auth/login', { body: { email: 'demo@conecttea.local', password: '123456' } });
    assert.equal(r.status, 200); assert.equal(r.data.token.split('.').length, 3);
  });
  it('login com senha errada devolve 401', async () => {
    // Conta temporária: cada senha errada conta no bloqueio POR CONTA (5 em 15 min); usar a conta demo a travaria ao repetir a bateria.
    const temp = await criarContaTemporaria(API, 'senha-errada');
    try {
      const r = await call('POST', '/auth/login', { body: { email: temp.email, password: 'errada' } }); assert.equal(r.status, 401);
    } finally { assert.ok([200, 204].includes(await temp.excluir()), 'exclusão da conta temporária'); }
  });
  it('/auth/me sem token devolve 401', async () => { assert.equal((await call('GET', '/auth/me')).status, 401); });
  it('/auth/me com token inválido devolve 401', async () => { assert.equal((await call('GET', '/auth/me', { token: 'abc.def.ghi' })).status, 401); });
  it('/auth/me com token válido devolve o usuário', async () => {
    const r = await call('GET', '/auth/me', { token: demo.token }); assert.equal(r.status, 200); assert.equal(r.data.user.email, 'demo@conecttea.local');
  });
});

describe('Biblioteca de recursos (RF04–RF06)', () => {
  it('lista o catálogo completo (>= 100 materiais)', async () => {
    const r = await call('GET', '/resources?limit=500'); assert.equal(r.status, 200); assert.ok(r.data.resources.length >= 300);
  });
  it('cada recurso traz tema (categoria) associado', async () => {
    const { data } = await call('GET', '/resources?limit=5'); assert.ok(data.resources.every((x) => x.category_slug && x.category_name));
  });
  it('filtra por tema', async () => {
    const { data } = await call('GET', '/resources?categoria=rotina&limit=500');
    assert.ok(data.resources.length > 0 && data.resources.every((x) => x.category_slug === 'rotina'));
  });
  it('filtra por formato', async () => {
    const { data } = await call('GET', '/resources?tipo=video&limit=500');
    assert.ok(data.resources.length > 0 && data.resources.every((x) => x.type === 'video'));
  });
  it('busca por texto', async () => {
    const { data } = await call('GET', '/resources?search=PECS&limit=500'); assert.ok(data.resources.length > 0);
  });
  it('lista os 15 temas (9 originais + 6 da Biblioteca ampliada)', async () => {
    const r = await call('GET', '/categories'); assert.equal(r.status, 200); assert.equal(firstArray(r.data).length, 15);
  });
  it('detalhe de recurso existente e incremento de visualizações', async () => {
    const a = (await call('GET', '/resources/204')).data.resource.views;
    const b = (await call('GET', '/resources/204')).data.resource.views;
    assert.equal(b, a + 1);
  });
  it('recurso inexistente devolve 404', async () => { assert.equal((await call('GET', '/resources/999999')).status, 404); });
});

describe('Favoritos e histórico (RF07–RF08)', () => {
  it('exige login', async () => { assert.equal((await call('GET', '/favorites')).status, 401); });
  it('favorita, lista e desfavorita', async () => {
    const on = await call('POST', '/resources/201/favorite', { token: demo.token }); assert.equal(on.data.favorited, true);
    const list = (await call('GET', '/favorites', { token: demo.token })).data.favorites;
    assert.ok(list.some((r) => r.id === 201));
    const off = await call('POST', '/resources/201/favorite', { token: demo.token }); assert.equal(off.data.favorited, false);
  });
  it('registra o recurso aberto no histórico do usuário logado', async () => {
    await call('GET', '/resources/202', { token: demo.token });
    const h = (await call('GET', '/history', { token: demo.token })).data.history; assert.ok(h.some((r) => r.id === 202));
  });
  it('favoritos são isolados por usuário', async () => {
    await call('POST', '/resources/203/favorite', { token: demo.token });
    const outro = (await call('GET', '/favorites', { token: pro.token })).data.favorites;
    assert.ok(!outro.some((r) => r.id === 203));
    await call('POST', '/resources/203/favorite', { token: demo.token });
  });
});

describe('Chat com IA (RF09)', () => {
  let convId;
  it('cria conversa', async () => {
    const r = await call('POST', '/chat/conversations', { token: demo.token, body: {} }); assert.equal(r.status, 201); convId = r.data.conversation.id;
  });
  it('envia mensagem e recebe resposta do assistente', async () => {
    const r = await call('POST', `/chat/conversations/${convId}/messages`, { token: demo.token, body: { content: 'Como criar uma rotina visual?' } });
    assert.equal(r.status, 200); const roles = r.data.messages.map((m) => m.role); assert.deepEqual(roles.slice(0, 2), ['user', 'assistant']);
    assert.ok(r.data.messages[1].content.length > 20);
  });
  it('rejeita mensagem vazia (400)', async () => {
    assert.equal((await call('POST', `/chat/conversations/${convId}/messages`, { token: demo.token, body: { content: '  ' } })).status, 400);
  });
  it('renomeia a conversa', async () => {
    assert.equal((await call('PUT', `/chat/conversations/${convId}`, { token: demo.token, body: { title: 'Rotina' } })).status, 200);
  });
  it('outro usuário NÃO acessa a conversa (autorização)', async () => {
    assert.equal((await call('GET', `/chat/conversations/${convId}`, { token: pro.token })).status, 404);
  });
  it('exclui a conversa', async () => {
    assert.equal((await call('DELETE', `/chat/conversations/${convId}`, { token: demo.token })).status, 204);
  });
});

describe('Ferramentas: lembretes e checklist (RF10)', () => {
  it('ciclo completo de lembrete', async () => {
    const c = await call('POST', '/tools/reminders', { token: demo.token, body: { title: 'Consulta', notes: 'Levar exames', dueAt: '2030-01-01 10:00:00' } });
    assert.ok([200, 201].includes(c.status));
    const lista = firstArray((await call('GET', '/tools/reminders', { token: demo.token })).data);
    const item = lista.find((x) => x.title === 'Consulta'); assert.ok(item);
    assert.equal((await call('PUT', `/tools/reminders/${item.id}/toggle`, { token: demo.token })).status, 200);
    assert.ok([200, 204].includes((await call('DELETE', `/tools/reminders/${item.id}`, { token: demo.token })).status));
  });
  it('ciclo completo de checklist', async () => {
    const c = await call('POST', '/tools/checklist', { token: demo.token, body: { label: 'Arrumar mochila' } });
    assert.ok([200, 201].includes(c.status));
    const item = firstArray((await call('GET', '/tools/checklist', { token: demo.token })).data).find((x) => x.label === 'Arrumar mochila'); assert.ok(item);
    assert.equal((await call('PUT', `/tools/checklist/${item.id}/toggle`, { token: demo.token })).status, 200);
    assert.ok([200, 204].includes((await call('DELETE', `/tools/checklist/${item.id}`, { token: demo.token })).status));
  });
  it('exige login', async () => { assert.equal((await call('GET', '/tools/checklist')).status, 401); });
});

describe('Perfil e preferências (RF11)', () => {
  it('atualiza e lê preferências de acessibilidade', async () => {
    const p = await call('PUT', '/users/settings', { token: demo.token, body: { theme: 'dark', fontScale: 'large', reduceMotion: true } });
    assert.equal(p.status, 200);
    const g = (await call('GET', '/users/settings', { token: demo.token })).data.settings;
    assert.equal(g.theme, 'dark'); assert.equal(g.font_scale, 'large');
    await call('PUT', '/users/settings', { token: demo.token, body: { theme: 'system', fontScale: 'normal', reduceMotion: false } });
  });
  it('atualiza o perfil', async () => {
    const r = await call('PUT', '/users/profile', { token: demo.token, body: { name: 'João Demo', bio: 'Conta de teste' } }); assert.equal(r.status, 200);
  });
  it('troca de senha exige a senha atual correta', async () => {
    // conta temporária: tentativas de troca de senha têm limite POR CONTA (10 em 15 min)
    const temp = await criarContaTemporaria(API, 'troca-senha');
    try {
      const r = await call('PUT', '/users/password', { token: temp.token, body: { currentPassword: 'errada', newPassword: 'novasenha1' } });
      assert.ok([400, 401, 403].includes(r.status));
    } finally { assert.ok([200, 204].includes(await temp.excluir()), 'exclusão da conta temporária'); }
  });
});

describe('Perfis de acesso e administração (RF12–RF13)', () => {
  const novo = { title: 'Material de teste', summary: 'Resumo', content: 'Conteúdo', type: 'artigo', categoryId: 1, readMinutes: 3, published: 1 };
  it('usuário comum NÃO cria recurso (403)', async () => { assert.equal((await call('POST', '/resources', { token: demo.token, body: novo })).status, 403); });
  it('sem login NÃO cria recurso (401)', async () => { assert.equal((await call('POST', '/resources', { body: novo })).status, 401); });
  it('profissional cria e edita recurso; só admin exclui', async () => {
    const c = await call('POST', '/resources', { token: pro.token, body: novo }); assert.equal(c.status, 201);
    const id = c.data.resource.id;
    assert.equal((await call('PUT', `/resources/${id}`, { token: pro.token, body: { ...novo, title: 'Editado' } })).data.resource.title, 'Editado');
    assert.equal((await call('DELETE', `/resources/${id}`, { token: pro.token })).status, 403);
    assert.ok([200, 204].includes((await call('DELETE', `/resources/${id}`, { token: admin.token })).status));
    assert.equal((await call('GET', `/resources/${id}`)).status, 404);
  });
  it('admin vê estatísticas e lista de usuários', async () => {
    const s = await call('GET', '/admin/stats', { token: admin.token }); assert.equal(s.status, 200); assert.ok(s.data.resources >= 100);
    assert.equal((await call('GET', '/admin/users', { token: admin.token })).status, 200);
  });
  it('usuário comum NÃO acessa o painel admin (403)', async () => {
    assert.equal((await call('GET', '/admin/stats', { token: demo.token })).status, 403);
    assert.equal((await call('GET', '/admin/users', { token: demo.token })).status, 403);
  });
});
