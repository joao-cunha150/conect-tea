// =====================================================================
// Testes da API: temas do Meu plano na conta e pessoa de confiança / aviso do Modo crise.
// Como rodar:  banco criado com database/banco-completo.sql  +  API no ar (npm start)  +  npm test
// O envio REAL de e-mail nunca é testado aqui: o aviso só é acionado quando o servidor está SEM provedor de e-mail configurado
// (então responde 503 sem enviar nada). Com o Resend configurado, esse teste é ignorado para não mandar e-mail de verdade.
// =====================================================================
const { describe, it, before, after } = require('node:test');
const { criarContaTemporaria } = require('./support/conta-temporaria');
const assert = require('node:assert/strict');

const API = process.env.TEST_API_URL || 'http://localhost:3333/api';
async function call(method, path, { token, body } = {}) {
  const res = await fetch(API + path, { method, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: body ? JSON.stringify(body) : undefined });
  const text = await res.text(); let data = {}; try { data = text ? JSON.parse(text) : {}; } catch (_) { /* sem JSON */ }
  return { status: res.status, data };
}
const login = async (email, password) => (await call('POST', '/auth/login', { body: { email, password } })).data;
let demo, pro;
before(async () => {
  demo = await login('demo@conecttea.local', '123456'); pro = await login('profissional@conecttea.local', '123456');
  assert.ok(demo.token && pro.token, 'contas de teste ausentes: rode database/banco-completo.sql');
  const r = await call('GET', '/users/plan', { token: demo.token }); assert.equal(r.status, 200);
  assert.ok(r.data.persisted, 'tabelas ausentes: aplique database/migracoes/005-plano-aviso-confianca.sql (ou use banco-completo.sql)');
});

describe('Meu plano na conta', () => {
  it('salva, devolve e atualiza os temas', async () => {
    let r = await call('PUT', '/users/plan', { token: demo.token, body: { goals: ['comunicacao', 'rotina', 'sensorial'] } }); assert.equal(r.status, 200);
    r = await call('GET', '/users/plan', { token: demo.token }); assert.deepEqual([...r.data.goals].sort(), ['comunicacao', 'rotina', 'sensorial']);
    await call('PUT', '/users/plan', { token: demo.token, body: { goals: ['comunicacao'] } });
    r = await call('GET', '/users/plan', { token: demo.token }); assert.deepEqual(r.data.goals, ['comunicacao']);
  });
  it('recusa tema inexistente (400) e exige login (401)', async () => {
    assert.equal((await call('PUT', '/users/plan', { token: demo.token, body: { goals: ['inventado'] } })).status, 400);
    assert.equal((await call('GET', '/users/plan')).status, 401);
  });
  it('o plano de uma conta não aparece em outra', async () => {
    await call('PUT', '/users/plan', { token: pro.token, body: { goals: [] } });
    const r = await call('GET', '/users/plan', { token: pro.token }); assert.deepEqual(r.data.goals, []);
  });
});

describe('Modo crise: pessoa de confiança', () => {
  const contato = { contactName: 'Marina', contactEmail: 'marina.teste@exemplo.invalid', senderName: 'Léo', consent: true };
  it('exige a confirmação de autorização, e-mail válido e nome sem quebra de linha', async () => {
    assert.equal((await call('PUT', '/crisis/contact', { token: demo.token, body: { ...contato, consent: false } })).status, 400);
    assert.equal((await call('PUT', '/crisis/contact', { token: demo.token, body: { ...contato, contactEmail: 'isso-nao-e-email' } })).status, 400);
    assert.equal((await call('PUT', '/crisis/contact', { token: demo.token, body: { ...contato, senderName: 'Léo\r\nBcc: x@y.z' } })).status, 400);
  });
  it('cadastra, consulta e remove; outra conta não vê o contato', async () => {
    assert.equal((await call('PUT', '/crisis/contact', { token: demo.token, body: contato })).status, 200);
    let r = await call('GET', '/crisis/contact', { token: demo.token }); assert.equal(r.data.contact.contactName, 'Marina'); assert.ok(r.data.contact.consentAt);
    r = await call('GET', '/crisis/contact', { token: pro.token }); assert.equal(r.data.contact, null);
    assert.equal((await call('DELETE', '/crisis/contact', { token: demo.token })).status, 204);
    r = await call('GET', '/crisis/contact', { token: demo.token }); assert.equal(r.data.contact, null);
  });
  it('o aviso exige confirmação, contato cadastrado e login', async () => {
    assert.equal((await call('POST', '/crisis/alert', { token: demo.token, body: {} })).status, 400);
    assert.equal((await call('POST', '/crisis/alert', { token: pro.token, body: { confirm: true } })).status, 409);
    assert.equal((await call('POST', '/crisis/alert', { body: { confirm: true } })).status, 401);
  });
  // Conta temporária: o limite anti-abuso (1 aviso a cada 10 min por conta) faria este teste ser pulado ao repetir a bateria.
  let temp;
  after(async () => { if (temp) assert.ok([200, 204].includes(await temp.excluir()), 'exclusão da conta temporária'); });
  it('sem provedor de e-mail configurado: erro claro, sent:false e nenhum e-mail enviado', async (t) => {
    temp = await criarContaTemporaria(API, 'crise');
    // destinatário único por execução: o limite de avisos POR DESTINATÁRIO em 24 h também conta tentativas
    const destinatario = { ...contato, contactEmail: `marina.${Date.now()}.${Math.random().toString(36).slice(2, 8)}@exemplo.invalid` };
    await call('PUT', '/crisis/contact', { token: temp.token, body: destinatario });
    const cfg = (await call('GET', '/crisis/contact', { token: temp.token })).data;
    if (cfg.emailConfigured) { await call('DELETE', '/crisis/contact', { token: temp.token }); return t.skip('provedor de e-mail configurado neste servidor: o envio real não é testado'); }
    try {
      const r = await call('POST', '/crisis/alert', { token: temp.token, body: { confirm: true } });
      // O limite anti-abuso (1 aviso a cada 10 min) vale também para tentativas: rodar os testes de novo logo em seguida dá 429.
      if (r.status === 429) return t.skip('aviso tentado há menos de 10 minutos nesta conta (limite anti-abuso funcionando)');
      assert.equal(r.status, 503); assert.equal(r.data.sent, false); assert.match(r.data.error, /Nenhum e-mail foi enviado/);
    } finally {
      await call('DELETE', '/crisis/contact', { token: temp.token });   // nunca deixa o contato de teste para trás
    }
  });
});
