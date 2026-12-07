// =====================================================================
// Gestão de temas (Etapa 3): permissões, criação, edição, materiais ligados e remoção SEGURA.
// Regras conferidas aqui:
//   · só administrador cria, edita, vê os materiais de um tema e remove (o servidor confere: 401 sem login, 403 sem ser admin);
//   · nome e endereço (slug) não se repetem; o slug não muda na edição;
//   · tema com materiais só é removido com um tema de destino: os materiais são TRANSFERIDOS, nunca excluídos.
// Usa SEMPRE um banco de teste. Cria temas e um material com nomes únicos e apaga tudo no final.
// =====================================================================
const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { criarContaTemporaria } = require('./support/conta-temporaria');

const API = process.env.TEST_API_URL || 'http://localhost:3333/api';
async function call(method, path, { token, body } = {}) {
  const res = await fetch(API + path, { method, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: body ? JSON.stringify(body) : undefined });
  const text = await res.text(); let data = {}; try { data = text ? JSON.parse(text) : {}; } catch (_) { /* sem JSON */ }
  return { status: res.status, data };
}
const sufixo = `${Date.now().toString(36)}${Math.floor(Math.random() * 1e4)}`;
let admin, comum, temaA, temaB, temaVazio, material;

before(async () => {
  admin = (await call('POST', '/auth/login', { body: { email: 'admin@conecttea.local', password: 'admin123' } })).data;
  assert.ok(admin.token, 'conta admin de teste ausente: rode database/banco-completo.sql');
  comum = await criarContaTemporaria(API, 'temas');
});
after(async () => {
  if (material) await call('DELETE', `/resources/${material}`, { token: admin.token });
  for (const id of [temaA, temaB, temaVazio]) if (id) await call('DELETE', `/categories/${id}`, { token: admin.token });
  if (comum && comum.excluir) await comum.excluir();
});

describe('Temas — permissões (conferidas no servidor)', () => {
  it('sem login: 401 em criar, editar, ver materiais e remover', async () => {
    assert.equal((await call('POST', '/categories', { body: { name: 'x', slug: 'x' } })).status, 401);
    assert.equal((await call('PUT', '/categories/1', { body: { name: 'x' } })).status, 401);
    assert.equal((await call('DELETE', '/categories/1')).status, 401);
    assert.equal((await call('GET', '/admin/categories/1/resources')).status, 401);
  });
  it('usuário comum: 403 em tudo, e nada muda', async () => {
    const antes = (await call('GET', '/categories')).data.categories.length;
    assert.equal((await call('POST', '/categories', { token: comum.token, body: { name: 'Invasor ' + sufixo, slug: 'invasor-' + sufixo } })).status, 403);
    assert.equal((await call('PUT', '/categories/1', { token: comum.token, body: { name: 'Invasor' } })).status, 403);
    assert.equal((await call('DELETE', '/categories/1', { token: comum.token })).status, 403);
    assert.equal((await call('DELETE', '/categories/1?transferirPara=2', { token: comum.token })).status, 403);
    assert.equal((await call('GET', '/admin/categories/1/resources', { token: comum.token })).status, 403);
    assert.equal((await call('GET', '/admin/categories', { token: comum.token })).status, 403);
    assert.equal((await call('GET', '/categories')).data.categories.length, antes);
  });
});

describe('Temas — criar e editar', () => {
  it('cria temas; nome ou endereço repetido é recusado (409) e endereço inválido também (400)', async () => {
    let r = await call('POST', '/categories', { token: admin.token, body: { name: 'Tema A ' + sufixo, slug: 'tema-a-' + sufixo, color: '#123456' } });
    assert.equal(r.status, 201); temaA = r.data.id;
    r = await call('POST', '/categories', { token: admin.token, body: { name: 'Tema B ' + sufixo, slug: 'tema-b-' + sufixo } });
    assert.equal(r.status, 201); temaB = r.data.id;
    r = await call('POST', '/categories', { token: admin.token, body: { name: 'Tema vazio ' + sufixo, slug: 'tema-vazio-' + sufixo } });
    assert.equal(r.status, 201); temaVazio = r.data.id;
    r = await call('POST', '/categories', { token: admin.token, body: { name: 'Outro nome ' + sufixo, slug: 'tema-a-' + sufixo } });
    assert.equal(r.status, 409); assert.match(r.data.error, /endereço/);
    r = await call('POST', '/categories', { token: admin.token, body: { name: 'TEMA A ' + sufixo, slug: 'outro-' + sufixo } });
    assert.equal(r.status, 409); assert.match(r.data.error, /chamado/);
    assert.equal((await call('POST', '/categories', { token: admin.token, body: { name: 'Errado ' + sufixo, slug: 'Com Espaço' } })).status, 400);
  });
  it('edita nome e cor; o endereço (slug) não muda; nome de outro tema é recusado', async () => {
    let r = await call('PUT', `/categories/${temaA}`, { token: admin.token, body: { name: 'Tema A editado ' + sufixo, color: '#654321', slug: 'tentou-mudar' } });
    assert.equal(r.status, 200); assert.equal(r.data.category.name, 'Tema A editado ' + sufixo); assert.equal(r.data.category.color, '#654321'); assert.equal(r.data.category.slug, 'tema-a-' + sufixo);
    r = await call('PUT', `/categories/${temaA}`, { token: admin.token, body: { name: 'Tema B ' + sufixo } });
    assert.equal(r.status, 409);
  });
});

describe('Temas — materiais ligados e remoção segura', () => {
  it('lista os materiais do tema (inclusive rascunhos)', async () => {
    const r = await call('POST', '/resources', { token: admin.token, body: { title: 'Material de teste ' + sufixo, summary: 'Teste de temas.', content: 'Conteúdo de teste.', type: 'artigo', categoryId: temaA, readMinutes: 3, published: 0 } });
    assert.ok([200, 201].includes(r.status), JSON.stringify(r.data)); material = (r.data.resource || r.data).id;
    const l = await call('GET', `/admin/categories/${temaA}/resources`, { token: admin.token });
    assert.equal(l.status, 200); assert.equal(l.data.resources.length, 1);
    assert.equal(l.data.resources[0].id, material); assert.equal(l.data.resources[0].published, 0);
    assert.equal(typeof l.data.conversas, 'number');
    const lista = (await call('GET', '/admin/categories', { token: admin.token })).data.categories;
    assert.equal(lista.find((c) => c.id === temaA).total, 1);
  });
  it('tema com materiais NÃO é removido sem destino (409), nem com destino inválido', async () => {
    let r = await call('DELETE', `/categories/${temaA}`, { token: admin.token });
    assert.equal(r.status, 409); assert.equal(r.data.materiais, 1);
    assert.equal((await call('DELETE', `/categories/${temaA}?transferirPara=${temaA}`, { token: admin.token })).status, 400);
    assert.equal((await call('DELETE', `/categories/${temaA}?transferirPara=999999`, { token: admin.token })).status, 404);
    assert.equal((await call('DELETE', `/categories/${temaA}?transferirPara=abc`, { token: admin.token })).status, 400);
    r = await call('GET', `/admin/categories/${temaA}/resources`, { token: admin.token });
    assert.equal(r.status, 200); assert.equal(r.data.resources.length, 1, 'nada pode ter mudado');
  });
  it('com destino: transfere o material (sem excluir) e remove o tema', async () => {
    const r = await call('DELETE', `/categories/${temaA}?transferirPara=${temaB}`, { token: admin.token });
    assert.equal(r.status, 200); assert.equal(r.data.materiais, 1); assert.equal(r.data.transferidoPara, temaB);
    assert.equal((await call('GET', `/admin/categories/${temaA}/resources`, { token: admin.token })).status, 404);
    const b = await call('GET', `/admin/categories/${temaB}/resources`, { token: admin.token });
    assert.deepEqual(b.data.resources.map((x) => x.id), [material]);
    temaA = null;
  });
  it('tema vazio é removido direto', async () => {
    assert.equal((await call('DELETE', `/categories/${temaVazio}`, { token: admin.token })).status, 204);
    assert.ok(!(await call('GET', '/categories')).data.categories.some((c) => c.id === temaVazio));
    temaVazio = null;
  });
});
