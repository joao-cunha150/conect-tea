// =====================================================================
// Testes do Painel dinâmico (GET /api/dashboard) — Node.js nativo, sem libs extras.
// Como rodar:  1) suba o banco e a API (npm start)   2) npm test
// URL da API:  TEST_API_URL (padrão http://localhost:3333/api)
// Cada execução cria dois usuários novos (nada do que já existe é alterado ou apagado).
// =====================================================================
const { describe, it, before, after } = require('node:test');
const { excluirConta } = require('./support/conta-temporaria');
const assert = require('node:assert/strict');

const API = process.env.TEST_API_URL || 'http://localhost:3333/api';

async function call(method, path, { token, body } = {}) {
  const res = await fetch(API + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let data = {}; try { data = text ? JSON.parse(text) : {}; } catch (_) { /* sem JSON */ }
  return { status: res.status, data };
}
const novoUsuario = async (nome) => {
  const email = `painel.${nome}.${Date.now()}.${Math.floor(Math.random() * 1e6)}@teste.com`;
  const r = await call('POST', '/auth/register', { body: { name: `Painel ${nome}`, email, password: 'painelTeste9' } });
  assert.equal(r.status, 201, 'não foi possível cadastrar o usuário de teste: ' + JSON.stringify(r.data));
  return r.data.token;
};

let vazio, cheio, ids;   // tokens dos dois usuários e ids de materiais reais
after(async () => { for (const t of [vazio, cheio]) if (t) assert.equal(await excluirConta(API, t, 'painelTeste9'), 200); });

before(async () => {
  vazio = await novoUsuario('vazio');
  cheio = await novoUsuario('cheio');
  const lista = (await call('GET', '/resources?limit=500')).data.resources;
  ids = lista.map((r) => r.id).sort((a, b) => a - b).slice(0, 6);
  assert.ok(ids.length === 6, 'a Biblioteca deveria ter ao menos 6 materiais');
});

describe('Painel: acesso e usuário sem atividade', () => {
  it('exige login (401)', async () => { assert.equal((await call('GET', '/dashboard')).status, 401); });
  it('usuário novo: tudo vazio, sem números inventados', async () => {
    const r = await call('GET', '/dashboard', { token: vazio });
    assert.equal(r.status, 200);
    const d = r.data;
    assert.deepEqual([d.history.total, d.favorites.total, d.conversations.total, d.reminders.pending, d.checklist.total, d.checklist.done, d.checklist.pending], [0, 0, 0, 0, 0, 0, 0]);
    assert.deepEqual([d.history.items, d.favorites.items, d.conversations.items, d.reminders.items, d.checklist.items], [[], [], [], [], []]);
  });
  it('a Biblioteca informa o total real (>= 100 materiais publicados)', async () => {
    const d = (await call('GET', '/dashboard', { token: vazio })).data;
    assert.ok(d.library.total >= 100);
    const lista = (await call('GET', '/resources?limit=500')).data.resources;
    assert.equal(d.library.total, lista.length, 'o total do Painel deve ser igual ao da lista da Biblioteca');
  });
});

describe('Painel: usuário com atividade real', () => {
  const [A, B, C] = [0, 1, 2];
  let convId;
  before(async () => {
    // histórico: A aberto duas vezes, depois B (B é o mais recente)
    await call('GET', `/resources/${ids[A]}`, { token: cheio });
    await call('GET', `/resources/${ids[A]}`, { token: cheio });
    await call('GET', `/resources/${ids[B]}`, { token: cheio });
    // favoritos: A e C (na ordem A, depois C)
    await call('POST', `/resources/${ids[A]}/favorite`, { token: cheio });
    await call('POST', `/resources/${ids[C]}/favorite`, { token: cheio });
    // conversa com mensagens + uma conversa vazia (não deve contar)
    convId = (await call('POST', '/chat/conversations', { token: cheio, body: {} })).data.conversation.id;
    await call('POST', `/chat/conversations/${convId}/messages`, { token: cheio, body: { content: 'Como criar uma rotina visual?' } });
    await call('POST', '/chat/conversations', { token: cheio, body: {} });
    // lembretes: um com data passada, um futuro, um sem data; depois conclui o futuro
    await call('POST', '/tools/reminders', { token: cheio, body: { title: 'Sem data' } });
    await call('POST', '/tools/reminders', { token: cheio, body: { title: 'Futuro', dueAt: '2035-01-01T10:00' } });
    await call('POST', '/tools/reminders', { token: cheio, body: { title: 'Passado', dueAt: '2020-01-01T10:00' } });
    const lembretes = (await call('GET', '/tools/reminders', { token: cheio })).data.reminders;
    await call('PUT', `/tools/reminders/${lembretes.find((l) => l.title === 'Futuro').id}/toggle`, { token: cheio });
    // checklist: 4 itens, 1 concluído
    for (const label of ['Item 1', 'Item 2', 'Item 3', 'Item 4']) await call('POST', '/tools/checklist', { token: cheio, body: { label } });
    const itens = (await call('GET', '/tools/checklist', { token: cheio })).data.items;
    await call('PUT', `/tools/checklist/${itens[0].id}/toggle`, { token: cheio });
  });

  it('histórico: cada material uma vez, o mais recente primeiro', async () => {
    const d = (await call('GET', '/dashboard', { token: cheio })).data;
    assert.equal(d.history.total, 2);
    assert.deepEqual(d.history.items.map((i) => i.id), [ids[B], ids[A]]);
    assert.ok(d.history.items.every((i) => i.title && i.category_name && i.type), 'itens trazem os campos usados pelos cards');
  });
  it('histórico indica quais itens já são favoritos', async () => {
    const d = (await call('GET', '/dashboard', { token: cheio })).data;
    const porId = Object.fromEntries(d.history.items.map((i) => [i.id, i.is_favorite]));
    assert.equal(porId[ids[A]], true); assert.equal(porId[ids[B]], false);
  });
  it('a lista /history também mostra cada material uma única vez', async () => {
    const h = (await call('GET', '/history', { token: cheio })).data.history;
    assert.equal(h.length, 2); assert.equal(new Set(h.map((x) => x.id)).size, 2);
  });
  it('favoritos: total e ordem (mais recente primeiro)', async () => {
    const d = (await call('GET', '/dashboard', { token: cheio })).data;
    assert.equal(d.favorites.total, 2);
    assert.deepEqual(d.favorites.items.map((i) => i.id), [ids[C], ids[A]]);
  });
  it('conversas: só as que têm mensagens (a vazia não conta)', async () => {
    const d = (await call('GET', '/dashboard', { token: cheio })).data;
    assert.equal(d.conversations.total, 1);
    const c = d.conversations.items[0];
    assert.equal(c.id, convId); assert.equal(c.messages, 2); assert.equal(c.lastRole, 'assistant');
    assert.ok(c.lastPreview.length > 0 && c.lastPreview.length <= 220);
    assert.ok(/rotina/i.test(c.title), 'o título nasce da primeira pergunta');
  });
  it('lembretes pendentes: concluídos saem; com data primeiro (mais antigo antes), sem data por último', async () => {
    const d = (await call('GET', '/dashboard', { token: cheio })).data;
    assert.equal(d.reminders.pending, 2);
    assert.deepEqual(d.reminders.items.map((i) => i.title), ['Passado', 'Sem data']);
    assert.ok(d.reminders.items[0].dueAt && d.reminders.items[1].dueAt === null);
  });
  it('checklist: total, concluídos e pendentes batem', async () => {
    const d = (await call('GET', '/dashboard', { token: cheio })).data;
    assert.deepEqual([d.checklist.total, d.checklist.done, d.checklist.pending], [4, 1, 3]);
    assert.equal(d.checklist.items.length, 3);
    assert.ok(!d.checklist.items.some((i) => i.label === 'Item 1'), 'o item concluído não aparece como pendente');
  });
  it('acompanha as mudanças: desfavoritar e concluir diminuem as contagens', async () => {
    await call('POST', `/resources/${ids[C]}/favorite`, { token: cheio });
    const itens = (await call('GET', '/tools/checklist', { token: cheio })).data.items;
    await call('PUT', `/tools/checklist/${itens.find((i) => !i.done).id}/toggle`, { token: cheio });
    const d = (await call('GET', '/dashboard', { token: cheio })).data;
    assert.equal(d.favorites.total, 1); assert.equal(d.checklist.done, 2); assert.equal(d.checklist.pending, 2);
  });
  it('isolamento: o usuário sem atividade continua com tudo zerado', async () => {
    const d = (await call('GET', '/dashboard', { token: vazio })).data;
    assert.deepEqual([d.history.total, d.favorites.total, d.conversations.total, d.reminders.pending, d.checklist.total], [0, 0, 0, 0, 0]);
  });
});
