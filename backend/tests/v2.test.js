// =====================================================================
// Conect TEA 2.0 — testes das melhorias:
//   1) metadados da Biblioteca no banco (migração 010)
//   2) temas, rascunhos e "Minhas publicações" (permissões conferidas no servidor)
//   3) avaliação 👍/👎 das respostas da Conect IA (migração 011) — sem guardar texto das conversas
// Requer a API com um banco de TESTE (banco-completo.sql já traz as migrações 010 e 011) e, para o item 3,
// o Gemini simulado (node tests/support/gemini-simulado.js). Não faz cadastros (não gasta o limite de cadastros por hora).
// =====================================================================
const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { criarContaTemporaria } = require('./support/conta-temporaria');

const API = process.env.TEST_API_URL || 'http://localhost:3333/api';
const SIM = process.env.GEMINI_SIMULADO_URL || 'http://127.0.0.1:3399';
async function call(method, path, { token, body } = {}) {
  const res = await fetch(API + path, { method, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: body ? JSON.stringify(body) : undefined });
  const text = await res.text(); let data = {}; try { data = text ? JSON.parse(text) : {}; } catch (_) { /* sem JSON */ }
  return { status: res.status, data, text };
}
const login = async (email, password) => (await call('POST', '/auth/login', { body: { email, password } })).data;
const marca = `v2-${Date.now()}`;
let demo, admin, pro;
const criados = { recursos: [], temas: [], conversas: [] };

before(async () => {
  // 'demo' aqui é uma conta comum TEMPORÁRIA: IA (15/min) e exportação (10/h) têm limite POR CONTA, e usar a conta de
  // demonstração faria a bateria falhar ao ser repetida. Ela é excluída no fim.
  demo = await criarContaTemporaria(API, 'v2');
  admin = await login('admin@conecttea.local', 'admin123');
  pro = await login('profissional@conecttea.local', '123456');
  assert.ok(demo.token && admin.token && pro.token, 'contas de teste ausentes: rode database/banco-completo.sql');
});
// limpeza do que estes testes criaram (no banco de teste)
after(async () => {
  for (const id of criados.recursos) await call('DELETE', `/resources/${id}`, { token: admin.token });
  for (const id of criados.temas) await call('DELETE', `/categories/${id}`, { token: admin.token });
  for (const id of criados.conversas) await call('DELETE', `/chat/conversations/${id}`, { token: demo.token });
  if (demo && demo.excluir) assert.ok([200, 204].includes(await demo.excluir()), 'exclusão da conta temporária');
});

describe('1) Metadados da Biblioteca no banco', () => {
  it('opções dos metadados: profissional e admin veem; usuário comum e visitante não', async () => {
    const r = await call('GET', '/resources/meta-options', { token: pro.token });
    assert.equal(r.status, 200);
    assert.equal(r.data.available, true, 'o banco de teste deveria ter a migração 010');
    assert.ok(r.data.audiences.includes('familia') && r.data.ages.includes('infancia') && r.data.languages.includes('pt'));
    assert.equal((await call('GET', '/resources/meta-options', { token: demo.token })).status, 403);
    assert.equal((await call('GET', '/resources/meta-options')).status, 401);
  });

  it('os materiais do catálogo já vêm com metadados na listagem pública', async () => {
    const r = await call('GET', '/resources?limit=500');
    assert.equal(r.status, 200);
    const com = r.data.resources.filter((x) => x.meta_audiences);
    assert.ok(com.length >= 300, `esperado >= 300 materiais com metadados, veio ${com.length}`);
  });

  it('salva e edita metadados; valores fora da lista são recusados (400)', async () => {
    const r = await call('POST', '/resources', { token: pro.token, body: { title: `${marca} metadados`, type: 'artigo', categoryId: 1, audiences: ['familia', 'professor'], ageRange: 'infancia', schoolStage: 'fundamental', language: 'pt', institution: 'Instituto Teste', freeAccess: true, published: 0 } });
    assert.equal(r.status, 201); criados.recursos.push(r.data.resource.id);
    assert.equal(r.data.resource.meta_audiences, 'familia,professor');
    assert.equal(r.data.resource.meta_age, 'infancia');
    assert.equal(r.data.resource.meta_stage, 'fundamental');
    assert.equal(Number(r.data.resource.meta_free), 1);
    const e = await call('PUT', `/resources/${r.data.resource.id}`, { token: pro.token, body: { ageRange: 'adulto' } });
    assert.equal(e.status, 200);
    assert.equal(e.data.resource.meta_age, 'adulto');
    assert.equal(e.data.resource.meta_audiences, 'familia,professor', 'PUT parcial não pode apagar os outros metadados');
    assert.equal((await call('PUT', `/resources/${r.data.resource.id}`, { token: pro.token, body: { audiences: ['inventado'] } })).status, 400);
    assert.equal((await call('PUT', `/resources/${r.data.resource.id}`, { token: pro.token, body: { language: 'fr' } })).status, 400);
    assert.equal((await call('PUT', `/resources/${r.data.resource.id}`, { token: pro.token, body: { ageRange: 'bebe' } })).status, 400);
  });
});

describe('2) Temas, rascunhos e Minhas publicações', () => {
  let rascunhoPro, rascunhoAdmin;
  before(async () => {
    rascunhoPro = (await call('POST', '/resources', { token: pro.token, body: { title: `${marca} rascunho do profissional`, categoryId: 1, published: 0 } })).data.resource;
    rascunhoAdmin = (await call('POST', '/resources', { token: admin.token, body: { title: `${marca} rascunho do admin`, categoryId: 1, published: 0 } })).data.resource;
    criados.recursos.push(rascunhoPro.id, rascunhoAdmin.id);
  });

  it('profissional vê SÓ os próprios materiais, mesmo pedindo outro escopo', async () => {
    for (const scope of ['mine', 'drafts', 'all']) {
      const r = await call('GET', `/resources/manage?scope=${scope}&search=${encodeURIComponent(marca)}`, { token: pro.token });
      assert.equal(r.status, 200); assert.equal(r.data.scope, 'mine');
      assert.ok(r.data.resources.some((x) => x.id === rascunhoPro.id));
      assert.ok(!r.data.resources.some((x) => x.id === rascunhoAdmin.id), `escopo ${scope} vazou material de outra pessoa`);
      assert.ok(r.data.resources.every((x) => Number(x.author_id) === Number(pro.user.id)));
    }
  });

  it('admin vê os rascunhos de todas as pessoas; usuário comum e visitante não acessam', async () => {
    const r = await call('GET', `/resources/manage?scope=drafts&search=${encodeURIComponent(marca)}`, { token: admin.token });
    assert.equal(r.status, 200);
    assert.ok(r.data.resources.some((x) => x.id === rascunhoPro.id) && r.data.resources.some((x) => x.id === rascunhoAdmin.id));
    assert.ok(r.data.resources.every((x) => Number(x.published) === 0));
    assert.ok(r.data.total >= 2 && r.data.pages >= 1);
    assert.equal((await call('GET', '/resources/manage', { token: demo.token })).status, 403);
    assert.equal((await call('GET', '/resources/manage')).status, 401);
    assert.equal((await call('GET', '/resources/manage?scope=tudo', { token: admin.token })).status, 400);
  });

  it('rascunho não aparece na Biblioteca pública; publicar faz aparecer', async () => {
    const busca = async () => (await call('GET', `/resources?search=${encodeURIComponent(marca + ' rascunho do profissional')}`)).data.resources;
    assert.equal((await busca()).length, 0);
    assert.equal((await call('GET', `/resources/${rascunhoPro.id}`, { token: demo.token })).status, 404);
    assert.equal((await call('PUT', `/resources/${rascunhoPro.id}`, { token: pro.token, body: { published: 1 } })).status, 200);
    assert.equal((await busca()).length, 1);
    assert.equal((await call('PUT', `/resources/${rascunhoPro.id}`, { token: pro.token, body: { published: 0 } })).status, 200);
  });

  it('profissional não publica nem edita material de outra pessoa (403)', async () => {
    assert.equal((await call('PUT', `/resources/${rascunhoAdmin.id}`, { token: pro.token, body: { published: 1 } })).status, 403);
  });

  it('temas: admin cria, renomeia e muda a cor; slug não muda; cor inválida é recusada', async () => {
    const c = await call('POST', '/categories', { token: admin.token, body: { name: `Tema ${marca}`, slug: marca, color: '#123456' } });
    assert.equal(c.status, 201); criados.temas.push(c.data.id);
    const u = await call('PUT', `/categories/${c.data.id}`, { token: admin.token, body: { name: `Tema renomeado ${marca}`, color: '#654321', slug: 'outro-slug' } });
    assert.equal(u.status, 200);
    assert.equal(u.data.category.name, `Tema renomeado ${marca}`); assert.equal(u.data.category.color, '#654321'); assert.equal(u.data.category.slug, marca);
    assert.equal((await call('PUT', `/categories/${c.data.id}`, { token: admin.token, body: { name: 'x', color: 'vermelho' } })).status, 400);
    assert.equal((await call('PUT', '/categories/999999', { token: admin.token, body: { name: 'x' } })).status, 404);
  });

  it('temas: a lista do admin traz contagens; tema com materiais NÃO é removido (409); tema vazio é (204)', async () => {
    const lista = await call('GET', '/admin/categories', { token: admin.token });
    assert.equal(lista.status, 200);
    const t1 = lista.data.categories.find((c) => c.id === 1);
    assert.ok(t1.total >= t1.publicados && t1.publicados > 0);
    const r = await call('DELETE', '/categories/1', { token: admin.token });
    assert.equal(r.status, 409); assert.ok(r.data.materiais > 0);
    assert.equal((await call('GET', '/resources?categoria=' + t1.slug + '&limit=1')).data.resources.length, 1, 'os materiais do tema continuam');
    const vazio = await call('POST', '/categories', { token: admin.token, body: { name: `Vazio ${marca}`, slug: `${marca}-vazio` } });
    assert.equal((await call('DELETE', `/categories/${vazio.data.id}`, { token: admin.token })).status, 204);
  });

  it('temas: usuário comum e profissional não administram (403)', async () => {
    for (const t of [demo.token, pro.token]) {
      assert.equal((await call('GET', '/admin/categories', { token: t })).status, 403);
      assert.equal((await call('POST', '/categories', { token: t, body: { name: 'x', slug: 'x' } })).status, 403);
      assert.equal((await call('PUT', '/categories/1', { token: t, body: { name: 'x' } })).status, 403);
      assert.equal((await call('DELETE', '/categories/1', { token: t })).status, 403);
    }
  });
});

describe('3) Avaliação das respostas da Conect IA', () => {
  let simulador = false, conv, resposta, pergunta;
  before(async () => {
    try { simulador = (await fetch(SIM + '/_simulador/requisicoes')).ok && !!(await call('GET', '/ai/health')).data.configured; } catch (_) { simulador = false; }
    if (!simulador) return;
    conv = (await call('POST', '/chat/conversations', { token: demo.token, body: {} })).data.conversation;
    criados.conversas.push(conv.id);
    const r = await call('POST', `/chat/conversations/${conv.id}/messages`, { token: demo.token, body: { content: `Como organizar a rotina escolar? ${marca}` } });
    assert.equal(r.status, 200);
    pergunta = r.data.messages.find((m) => m.role === 'user');
    resposta = r.data.messages.find((m) => m.role === 'assistant');
    assert.equal(r.data.ratingsAvailable, true, 'o banco de teste deveria ter a migração 011');
    assert.equal(resposta.rating, null);
  });
  const precisa = (t) => { if (!simulador) { t.skip('Gemini simulado não está ativo'); return false; } return true; };
  const url = (mid = resposta.id) => `/chat/conversations/${conv.id}/messages/${mid}/rating`;

  it('👍 grava e aparece ao reabrir a conversa', async (t) => {
    if (!precisa(t)) return;
    const r = await call('PUT', url(), { token: demo.token, body: { rating: 'up' } });
    assert.equal(r.status, 200); assert.deepEqual(r.data.rating, { rating: 1, reason: null });
    const g = await call('GET', `/chat/conversations/${conv.id}`, { token: demo.token });
    assert.equal(g.data.ratingsAvailable, true);
    assert.deepEqual(g.data.messages.find((m) => m.id === resposta.id).rating, { rating: 1, reason: null });
  });

  it('👎 com motivo da lista troca a avaliação (uma por pessoa e resposta)', async (t) => {
    if (!precisa(t)) return;
    const r = await call('PUT', url(), { token: demo.token, body: { rating: 'down', reason: 'confusa' } });
    assert.equal(r.status, 200); assert.deepEqual(r.data.rating, { rating: -1, reason: 'confusa' });
    const s = await call('GET', '/admin/ai-ratings?dias=7', { token: admin.token });
    assert.ok(s.data.period.down >= 1 && s.data.reasons.some((x) => x.reason === 'confusa'));
  });

  it('recusa nota, motivo ou combinação inválidos (400) — não aceita texto livre', async (t) => {
    if (!precisa(t)) return;
    for (const body of [{ rating: 'otimo' }, { rating: 5 }, {}, { rating: 'down', reason: 'achei ruim porque blá' }, { rating: 'up', reason: 'confusa' }]) {
      assert.equal((await call('PUT', url(), { token: demo.token, body })).status, 400, JSON.stringify(body));
    }
  });

  it('só a dona da conversa avalia; pergunta do usuário não é avaliável; visitante 401', async (t) => {
    if (!precisa(t)) return;
    assert.equal((await call('PUT', url(), { token: pro.token, body: { rating: 'up' } })).status, 404);
    assert.equal((await call('PUT', url(), { token: admin.token, body: { rating: 'up' } })).status, 404);
    assert.equal((await call('PUT', url(pergunta.id), { token: demo.token, body: { rating: 'up' } })).status, 404);
    assert.equal((await call('PUT', url(), { body: { rating: 'up' } })).status, 401);
    assert.equal((await call('PUT', url(99999999), { token: demo.token, body: { rating: 'up' } })).status, 404);
  });

  it('resumo do admin: só contagens, sem texto da conversa nem quem avaliou; só admin acessa', async (t) => {
    if (!precisa(t)) return;
    const s = await call('GET', '/admin/ai-ratings', { token: admin.token });
    assert.equal(s.status, 200); assert.equal(s.data.available, true);
    assert.ok(Number.isInteger(s.data.period.up) && Number.isInteger(s.data.allTime.down) && Array.isArray(s.data.weeks));
    for (const proibido of [marca, 'rotina escolar', resposta.content.slice(0, 30), demo.user.email, demo.user.name]) assert.ok(!s.text.includes(proibido), `resumo não pode conter: ${proibido}`);
    assert.equal((await call('GET', '/admin/ai-ratings', { token: demo.token })).status, 403);
    assert.equal((await call('GET', '/admin/ai-ratings', { token: pro.token })).status, 403);
    assert.equal((await call('GET', '/admin/ai-ratings?dias=0', { token: admin.token })).status, 400);
  });

  it('a exportação dos meus dados inclui a avaliação (sem texto)', async (t) => {
    if (!precisa(t)) return;
    const r = await call('GET', '/users/me/export', { token: demo.token });
    assert.equal(r.status, 200);
    const lista = r.data.avaliacoes_da_conect_ia;
    assert.ok(Array.isArray(lista) && lista.some((a) => Number(a.message_id) === Number(resposta.id) && Number(a.rating) === -1));
    assert.ok(lista.every((a) => !('content' in a)));
  });

  it('null remove a avaliação; regenerar a resposta apaga a nota antiga', async (t) => {
    if (!precisa(t)) return;
    assert.equal((await call('PUT', url(), { token: demo.token, body: { rating: null } })).data.rating, null);
    await call('PUT', url(), { token: demo.token, body: { rating: 'up' } });
    const rg = await call('POST', `/chat/conversations/${conv.id}/messages/${resposta.id}/regenerate`, { token: demo.token });
    assert.equal(rg.status, 200);
    assert.equal(rg.data.messages.find((m) => m.id === resposta.id).rating, null);
  });

  it('apagar a conversa mantém só a contagem anônima', async (t) => {
    if (!precisa(t)) return;
    await call('PUT', url(), { token: demo.token, body: { rating: 'up' } });
    const antes = (await call('GET', '/admin/ai-ratings', { token: admin.token })).data.allTime.up;
    assert.equal((await call('DELETE', `/chat/conversations/${conv.id}`, { token: demo.token })).status, 204);
    const depois = (await call('GET', '/admin/ai-ratings', { token: admin.token })).data.allTime.up;
    assert.equal(depois, antes);
    const exp = (await call('GET', '/users/me/export', { token: demo.token })).data.avaliacoes_da_conect_ia;
    assert.ok(exp.every((a) => Number(a.message_id) !== Number(resposta.id)));
  });
});
