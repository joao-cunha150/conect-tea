// =====================================================================
// Testes da API: Primeiros passos, preferências de leitura, atividades, Minha evolução, conquistas, Opinião e área administrativa.
// Como rodar:  1) banco criado com database/banco-completo.sql (contas de teste)  2) API no ar (npm start)  3) npm test
// Cria 1 conta nova por execução (o limite de cadastros é 10 por hora por endereço). Use SEMPRE um banco de teste.
// =====================================================================
const { describe, it, before, after } = require('node:test');
const { excluirConta } = require('./support/conta-temporaria');
const assert = require('node:assert/strict');

const API = process.env.TEST_API_URL || 'http://localhost:3333/api';
async function call(method, path, { token, body } = {}) {
  const res = await fetch(API + path, { method, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: body ? JSON.stringify(body) : undefined });
  const text = await res.text(); let data = {}; try { data = text ? JSON.parse(text) : {}; } catch (_) { /* sem JSON */ }
  return { status: res.status, data };
}
const login = async (email, password) => (await call('POST', '/auth/login', { body: { email, password } })).data;

let novo, demo, pro, admin;
after(async () => { if (novo && novo.token) assert.equal(await excluirConta(API, novo.token, 'senhaTeste123'), 200); });
before(async () => {
  novo = (await call('POST', '/auth/register', { body: { name: 'Pessoa Nova', email: `me.${Date.now()}@teste.com`, password: 'senhaTeste123' } })).data;
  demo = await login('demo@conecttea.local', '123456'); pro = await login('profissional@conecttea.local', '123456'); admin = await login('admin@conecttea.local', 'admin123');
  assert.ok(novo.token && demo.token && pro.token && admin.token, 'contas ausentes: rode database/banco-completo.sql e confira o limite de cadastros');
  const probe = await call('GET', '/me/profile', { token: novo.token });
  assert.equal(probe.status, 200);
  assert.ok(probe.data.persisted, 'tabelas novas ausentes: aplique database/migracoes/006-perfil-evolucao-opiniao.sql (ou use banco-completo.sql)');
});

describe('Primeiros passos', () => {
  it('conta recém-criada começa pendente, sem respostas', async () => {
    const r = await call('GET', '/me/profile', { token: novo.token }); assert.equal(r.data.status, 'pending'); assert.deepEqual(r.data.interests, []); assert.equal(r.data.role, null);
  });
  it('recusa opção de uso ou interesse inexistente (400)', async () => {
    assert.equal((await call('PUT', '/me/profile', { token: novo.token, body: { role: 'inventado' } })).status, 400);
    assert.equal((await call('PUT', '/me/profile', { token: novo.token, body: { interests: ['nao-existe'] } })).status, 400);
  });
  it('aceita resposta parcial (só interesses) e depois edição', async () => {
    let r = await call('PUT', '/me/profile', { token: novo.token, body: { interests: ['sensorial'] } }); assert.equal(r.status, 200); assert.equal(r.data.status, 'done'); assert.equal(r.data.role, null);
    r = await call('PUT', '/me/profile', { token: novo.token, body: { role: 'familia', interests: ['comunicacao', 'rotina'] } });
    r = await call('GET', '/me/profile', { token: novo.token }); assert.equal(r.data.role, 'familia'); assert.deepEqual(r.data.interests, ['comunicacao', 'rotina']);
  });
  it('pular grava "skipped" e não guarda respostas', async () => {
    const r = await call('PUT', '/me/profile', { token: pro.token, body: { skip: true } }); assert.equal(r.data.status, 'skipped'); assert.equal(r.data.role, null); assert.deepEqual(r.data.interests, []);
  });
  it('o perfil de uma conta não aparece em outra', async () => {
    const r = await call('GET', '/me/profile', { token: demo.token }); assert.notEqual(r.data.role, 'familia');
  });
  it('exige login', async () => { assert.equal((await call('GET', '/me/profile')).status, 401); });
});

describe('Preferências de leitura', () => {
  it('valor inválido é recusado (400)', async () => { assert.equal((await call('PUT', '/me/access', { token: novo.token, body: { lineSpacing: 'enorme' } })).status, 400); });
  it('salva espaçamentos e leitura simplificada; alterar um campo mantém os outros', async () => {
    let r = await call('PUT', '/me/access', { token: novo.token, body: { lineSpacing: 'large', letterSpacing: 'medium', simpleReading: true } }); assert.equal(r.status, 200);
    await call('PUT', '/me/access', { token: novo.token, body: { simpleReading: false } });
    r = await call('GET', '/me/access', { token: novo.token }); assert.deepEqual([r.data.lineSpacing, r.data.letterSpacing, r.data.simpleReading], ['large', 'medium', false]);
  });
});

describe('Atividades e Minha evolução (só registros reais)', () => {
  it('conta nova: nada inventado', async () => {
    const r = await call('GET', '/me/evolution', { token: novo.token });
    assert.equal(r.data.tools.length, 0); assert.equal(r.data.resources.distinct, 0); assert.equal(r.data.favorites.total, 0); assert.equal(r.data.auto.length, 0); assert.equal(r.data.own.length, 0);
  });
  it('ferramenta desconhecida e etapa inválida são recusadas (400)', async () => {
    assert.equal((await call('POST', '/me/activity', { token: novo.token, body: { kind: 'tool', ref: 'falsa' } })).status, 400);
    assert.equal((await call('POST', '/me/activity', { token: novo.token, body: { kind: 'task', ref: 'x', done: true } })).status, 400);
  });
  it('registra uso real e não duplica a mesma ferramenta em seguida', async () => {
    assert.equal((await call('POST', '/me/activity', { token: novo.token, body: { kind: 'tool', ref: 'respiracao' } })).data.recorded, true);
    assert.equal((await call('POST', '/me/activity', { token: novo.token, body: { kind: 'tool', ref: 'respiracao' } })).data.recorded, false);
    await call('POST', '/me/activity', { token: novo.token, body: { kind: 'tool', ref: 'foco' } });
    await call('POST', '/me/activity', { token: novo.token, body: { kind: 'tool', ref: 'checklist' } });
  });
  it('material aberto e favorito entram na evolução; etapas concluídas e desfeitas também', async () => {
    const list = (await call('GET', '/resources?limit=3', { token: novo.token })).data.resources; const res = list[0];
    await call('GET', `/resources/${res.id}`, { token: novo.token }); await call('POST', `/resources/${res.id}/favorite`, { token: novo.token });
    assert.equal((await call('POST', '/me/activity', { token: novo.token, body: { kind: 'task', ref: 'comunicacao:resource', done: true } })).data.recorded, true);
    let r = await call('GET', '/me/evolution', { token: novo.token });
    assert.deepEqual(r.data.tools.map((t) => t.id).sort(), ['checklist', 'foco', 'respiracao']); assert.equal(r.data.resources.distinct, 1); assert.equal(r.data.favorites.total, 1); assert.equal(r.data.plan.tasksDone.length, 1);
    const keys = r.data.auto.map((a) => a.key);
    for (const k of ['first-tool', 'three-tools', 'first-resource', 'first-favorite', 'first-task']) assert.ok(keys.includes(k), 'faltou a conquista ' + k);
    await call('POST', '/me/activity', { token: novo.token, body: { kind: 'task', ref: 'comunicacao:resource', done: false } });
    r = await call('GET', '/me/evolution', { token: novo.token }); assert.ok(!r.data.auto.some((a) => a.key === 'first-task'), 'desfazer a etapa deve remover a conquista');
  });
  it('outra conta não enxerga essa atividade', async () => {
    const r = await call('GET', '/me/evolution', { token: pro.token }); assert.ok(!r.data.tools.some((t) => t.id === 'checklist' && t.times > 1000));
    const n = await call('GET', '/me/evolution', { token: novo.token }); assert.notDeepEqual(r.data.tools.map((t) => t.last), n.data.tools.map((t) => t.last));
  });
  it('conquistas escritas: criar, ocultar uma automática, restaurar, apagar; outra conta não apaga', async () => {
    assert.equal((await call('POST', '/me/milestones', { token: novo.token, body: { text: '   ' } })).status, 400);
    const c = await call('POST', '/me/milestones', { token: novo.token, body: { text: 'Pedi uma pausa na escola' } }); assert.equal(c.status, 201);
    assert.equal((await call('DELETE', `/me/milestones/${c.data.id}`, { token: pro.token })).status, 404);
    await call('POST', '/me/milestones/hide', { token: novo.token, body: { key: 'first-tool' } });
    let r = await call('GET', '/me/evolution', { token: novo.token }); assert.equal(r.data.auto.find((a) => a.key === 'first-tool').hidden, true); assert.equal(r.data.own.length, 1);
    await call('DELETE', '/me/milestones/hide/first-tool', { token: novo.token });
    assert.equal((await call('DELETE', `/me/milestones/${c.data.id}`, { token: novo.token })).status, 204);
    r = await call('GET', '/me/evolution', { token: novo.token }); assert.equal(r.data.hiddenCount, 0); assert.equal(r.data.own.length, 0);
  });
});

describe('Opinião (privada) e área administrativa', () => {
  it('valida tipo, nota e conteúdo', async () => {
    assert.equal((await call('POST', '/me/feedback', { token: novo.token, body: { kind: 'xyz', rating: 5 } })).status, 400);
    assert.equal((await call('POST', '/me/feedback', { token: novo.token, body: { kind: 'general' } })).status, 400);
    assert.equal((await call('POST', '/me/feedback', { token: novo.token, body: { kind: 'problem', rating: 2 } })).status, 400);
    assert.equal((await call('POST', '/me/feedback', { token: novo.token, body: { kind: 'general', rating: 9 } })).status, 400);
  });
  it('grava a opinião (só então confirma) e a pessoa a recupera', async () => {
    const r = await call('POST', '/me/feedback', { token: novo.token, body: { kind: 'tool', target: 'respiracao', page: 'configuracoes-ferramentas.html?modo=respiracao', rating: 5, comment: 'Gostei do círculo.' } });
    assert.equal(r.status, 201); assert.equal(r.data.ok, true);
    const mine = await call('GET', '/me/feedback', { token: novo.token }); assert.ok(mine.data.feedback.some((f) => f.target === 'respiracao' && f.comment === 'Gostei do círculo.' && f.status === 'new'));
  });
  it('as opiniões de uma conta não aparecem para outra', async () => {
    const r = await call('GET', '/me/feedback', { token: pro.token }); assert.ok(!r.data.feedback.some((f) => f.comment === 'Gostei do círculo.'));
  });
  it('limita envios em excesso (429) sem gravar a mais', async () => {
    let bloqueado = null;
    for (let i = 0; i < 12 && !bloqueado; i++) { const r = await call('POST', '/me/feedback', { token: novo.token, body: { kind: 'general', rating: 3 } }); if (r.status === 429) bloqueado = r; }
    assert.ok(bloqueado && bloqueado.data.error);
  });
  it('usuário comum e visitante NÃO acessam as opiniões (403 e 401)', async () => {
    assert.equal((await call('GET', '/admin/feedback', { token: novo.token })).status, 403);
    assert.equal((await call('GET', '/admin/feedback')).status, 401);
    assert.equal((await call('PUT', '/admin/feedback/1/status', { token: novo.token, body: { status: 'read' } })).status, 403);
  });
  it('administrador vê as opiniões, o resumo e altera o status', async () => {
    const r = await call('GET', '/admin/feedback', { token: admin.token }); assert.equal(r.status, 200);
    const f = r.data.feedback.find((x) => x.comment === 'Gostei do círculo.'); assert.ok(f && f.page && f.at);
    assert.ok(r.data.summary.byKind.length >= 1);
    assert.equal((await call('PUT', `/admin/feedback/${f.id}/status`, { token: admin.token, body: { status: 'read' } })).status, 200);
    assert.equal((await call('PUT', `/admin/feedback/${f.id}/status`, { token: admin.token, body: { status: 'lixo' } })).status, 400);
    const only = await call('GET', '/admin/feedback?status=read', { token: admin.token }); assert.ok(only.data.feedback.length >= 1 && only.data.feedback.every((x) => x.status === 'read'));
  });
});
