// =====================================================================
// Testes da API do Mundo TEA: progresso, desafios, histórias, pontos calculados pelo servidor, medalhas, histórico,
// isolamento entre contas, validação de entrada e exportação em "Meus dados".
// Como rodar:  1) banco criado com database/banco-completo.sql (ou com a migração 012-mundo-tea.sql)  2) API no ar (npm start)  3) npm test
// NÃO cria contas (o limite de cadastros por endereço já é usado pelos outros testes): usa as contas de teste do banco.
//   · demo          → faz as atividades (as verificações comparam com o estado do início, então o teste pode ser repetido)
//   · profissional  → só envia dados inválidos (nada é gravado)
//   · admin         → nunca faz atividades: serve para conferir que o progresso de uma conta não aparece em outra
// Use SEMPRE um banco de teste.
// =====================================================================
const { describe, it, before, after } = require('node:test');
const { criarContaTemporaria } = require('./support/conta-temporaria');
const assert = require('node:assert/strict');
const MundoTEA = require('../../frontend/js/mundo-tea-dados.js');

const API = process.env.TEST_API_URL || 'http://localhost:3333/api';
async function call(method, path, { token, body } = {}) {
  const res = await fetch(API + path, { method, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: body ? JSON.stringify(body) : undefined });
  const text = await res.text(); let data = {}; try { data = text ? JSON.parse(text) : {}; } catch (_) { /* sem JSON */ }
  return { status: res.status, data };
}
const login = async (email, password) => (await call('POST', '/auth/login', { body: { email, password } })).data;
const progresso = async (t) => (await call('GET', '/mundo/progresso', { token: t })).data;
// respostas com a atitude mais acolhedora em todas as perguntas / com nenhuma
const melhores = (d) => d.perguntas.map((q) => q.alternativas.findIndex((a) => a.melhor));
const outras = (d) => d.perguntas.map((q) => q.alternativas.findIndex((a) => !a.melhor));
// caminho até um final do tipo pedido (percorre o grafo da história)
function caminhoAte(h, tipo) {
  let achado = null;
  (function walk(no, cam) { h.nos[no].escolhas.forEach((e, k) => { if (achado) return; if (h.finais[e.prox]) { if (h.finais[e.prox].tipo === tipo) achado = { final: e.prox, caminho: [...cam, k] }; } else walk(e.prox, [...cam, k]); }); })(h.inicio, []);
  return achado;
}
const temMedalha = (p, id) => p.medalhas.find((m) => m.id === id).conquistada;

let demo, pro, admin, inicioDemo, inicioAdmin, inicioPro, enviados = 0;
before(async () => {
  // conta temporária no lugar da demo: o teste conclui todas as atividades e gasta o limite de gravações POR CONTA
  demo = await criarContaTemporaria(API, 'mundo'); pro = await criarContaTemporaria(API, 'mundo-outra'); admin = await login('admin@conecttea.local', 'admin123');
  assert.ok(demo.token && pro.token && admin.token, 'contas de teste ausentes: rode database/banco-completo.sql');
  const probe = await call('GET', '/mundo/progresso', { token: demo.token });
  assert.equal(probe.status, 200);
  assert.ok(probe.data.persisted, 'tabela ausente: aplique database/migracoes/012-mundo-tea.sql (ou use banco-completo.sql)');
  inicioDemo = probe.data; inicioAdmin = await progresso(admin.token); inicioPro = await progresso(pro.token);
});
after(async () => { for (const c of [demo, pro]) if (c && c.excluir) await c.excluir(); });

describe('Mundo TEA — acesso', () => {
  it('exige login (401)', async () => {
    assert.equal((await call('GET', '/mundo/progresso')).status, 401);
    assert.equal((await call('POST', '/mundo/desafios/tempo-de-resposta/concluir', { body: { respostas: [0, 0, 0] } })).status, 401);
    assert.equal((await call('POST', '/mundo/historias/primeiro-dia/concluir', { body: { caminho: [0, 0] } })).status, 401);
  });
  it('conta sem atividades: zero pontos, nível 1, nenhuma medalha e nada inventado', async () => {
    const r = inicioAdmin;
    assert.equal(r.pontos, 0); assert.equal(r.concluidas, 0); assert.equal(r.historico.length, 0);
    assert.equal(r.nivel.n, 1); assert.ok(r.medalhas.length >= 10); assert.ok(r.medalhas.every((m) => !m.conquistada && m.em === null));
    assert.equal(r.totalAtividades, MundoTEA.DESAFIOS.length + MundoTEA.HISTORIAS.length);
    assert.equal(r.pontosMaximos, MundoTEA.pontosMaximos());
  });
});

describe('Mundo TEA — validação (nada é gravado)', () => {
  const d = MundoTEA.DESAFIOS[0], h = MundoTEA.HISTORIAS[0];
  it('desafio inexistente (404), id malformado (400) e respostas inválidas (400)', async () => {
    assert.equal((await call('POST', '/mundo/desafios/nao-existe/concluir', { token: pro.token, body: { respostas: [0, 0, 0] } })).status, 404);
    assert.equal((await call('POST', '/mundo/desafios/ID_INVALIDO!/concluir', { token: pro.token, body: { respostas: [0] } })).status, 400);
    for (const respostas of [undefined, [], [0], [0, 0, 0, 0], [0, 0, 9], [0, 0, -1], [0, 0, 'a'], [0, 0, 1.5]]) {
      const r = await call('POST', `/mundo/desafios/${d.id}/concluir`, { token: pro.token, body: { respostas } });
      assert.equal(r.status, 400, `aceitou ${JSON.stringify(respostas)}`);
    }
  });
  it('história inexistente (404) e caminhos inválidos ou incompletos (400)', async () => {
    assert.equal((await call('POST', '/mundo/historias/nao-existe/concluir', { token: pro.token, body: { caminho: [0] } })).status, 404);
    for (const caminho of [undefined, [], [9], [0], [0, 0, 0], ['x'], new Array(20).fill(0)]) {
      const r = await call('POST', `/mundo/historias/${h.id}/concluir`, { token: pro.token, body: { caminho } });
      assert.equal(r.status, 400, `aceitou ${JSON.stringify(caminho)}`);
    }
  });
});

describe('Mundo TEA — desafios', () => {
  const d = MundoTEA.DESAFIOS[0];
  const max = MundoTEA.PONTOS.desafioConcluido + d.perguntas.length * MundoTEA.PONTOS.escolhaAcolhedora;
  it('o servidor calcula os pontos (ignora pontos enviados pelo navegador)', async () => {
    const melhorAntes = inicioDemo.atividades[d.id].melhor;
    const r = await call('POST', `/mundo/desafios/${d.id}/concluir`, { token: demo.token, body: { respostas: outras(d), pontos: 9999, points: 9999 } }); enviados++;
    assert.equal(r.status, 201);
    assert.equal(r.data.resultado.acolhedoras, 0); assert.equal(r.data.resultado.perguntas, d.perguntas.length);
    assert.equal(r.data.resultado.pontos, MundoTEA.PONTOS.desafioConcluido);
    assert.equal(r.data.resultado.ganhou, Math.max(0, MundoTEA.PONTOS.desafioConcluido - melhorAntes));
    assert.equal(r.data.progresso.pontos, inicioDemo.pontos + r.data.resultado.ganhou);
    assert.ok(temMedalha(r.data.progresso, 'primeira-peca'));
  });
  it('refazer melhor soma só a diferença; refazer pior não tira pontos', async () => {
    const antes = await progresso(demo.token);
    let r = await call('POST', `/mundo/desafios/${d.id}/concluir`, { token: demo.token, body: { respostas: melhores(d) } }); enviados++;
    assert.equal(r.data.resultado.pontos, max); assert.equal(r.data.resultado.acolhedoras, d.perguntas.length);
    assert.equal(r.data.resultado.ganhou, max - antes.atividades[d.id].melhor);
    assert.equal(r.data.progresso.atividades[d.id].melhor, max);
    assert.ok(temMedalha(r.data.progresso, 'olhar-atento')); assert.ok(temMedalha(r.data.progresso, 'tentar-de-novo'));
    const total = r.data.progresso.pontos, vezes = r.data.progresso.atividades[d.id].vezes;
    r = await call('POST', `/mundo/desafios/${d.id}/concluir`, { token: demo.token, body: { respostas: outras(d) } }); enviados++;
    assert.equal(r.data.resultado.ganhou, 0); assert.equal(r.data.resultado.recorde, false);
    assert.equal(r.data.progresso.pontos, total); assert.equal(r.data.progresso.atividades[d.id].vezes, vezes + 1);
    assert.equal(r.data.novasMedalhas.length, 0);
  });
});

describe('Mundo TEA — histórias', () => {
  const h = MundoTEA.HISTORIAS[0];
  it('chegar a um final registra o final e os pontos certos', async () => {
    const { final, caminho } = caminhoAte(h, 'aprendizado');
    const r = await call('POST', `/mundo/historias/${h.id}/concluir`, { token: demo.token, body: { caminho } }); enviados++;
    assert.equal(r.status, 201); assert.equal(r.data.resultado.final, final); assert.equal(r.data.resultado.tipoFinal, 'aprendizado');
    assert.equal(r.data.resultado.pontos, MundoTEA.PONTOS.historiaConcluida + MundoTEA.PONTOS.finalAprendizado);
    assert.ok(r.data.progresso.atividades[h.id].finais.includes(final));
  });
  it('um segundo final diferente dá a medalha "Outros caminhos" e a melhor marca da história', async () => {
    const { final, caminho } = caminhoAte(h, 'acolhedor');
    const r = await call('POST', `/mundo/historias/${h.id}/concluir`, { token: demo.token, body: { caminho } }); enviados++;
    assert.equal(r.data.resultado.pontos, MundoTEA.PONTOS.historiaConcluida + MundoTEA.PONTOS.finalAcolhedor);
    assert.ok(r.data.progresso.atividades[h.id].finais.includes(final));
    assert.ok(r.data.progresso.atividades[h.id].finais.length >= 2);
    assert.equal(r.data.progresso.atividades[h.id].melhor, MundoTEA.PONTOS.historiaConcluida + MundoTEA.PONTOS.finalAcolhedor);
    assert.ok(temMedalha(r.data.progresso, 'outros-caminhos'));
  });
});

describe('Mundo TEA — conquistas, histórico e privacidade', () => {
  it('histórico: mais recente primeiro, com títulos, pontos, datas e finais', async () => {
    const r = await progresso(demo.token);
    assert.ok(r.historico.length >= Math.min(50, enviados));
    const ultimo = r.historico[0];
    assert.equal(ultimo.tipo, 'historia'); assert.equal(ultimo.ref, MundoTEA.HISTORIAS[0].id); assert.ok(ultimo.final && ultimo.final.titulo);
    assert.ok(r.historico.every((x) => x.titulo && x.em && Number.isInteger(x.pontos)));
    for (let i = 1; i < r.historico.length; i++) assert.ok(r.historico[i - 1].em >= r.historico[i].em, 'histórico fora de ordem');
    assert.ok(r.medalhas.filter((m) => m.conquistada).every((m) => m.em));
  });
  it('concluir todas as atividades leva ao total máximo, ao último nível e à medalha "Mundo completo"', async () => {
    let ultimo;
    for (const d of MundoTEA.DESAFIOS) { ultimo = await call('POST', `/mundo/desafios/${d.id}/concluir`, { token: demo.token, body: { respostas: melhores(d) } }); enviados++; assert.equal(ultimo.status, 201); }
    for (const h of MundoTEA.HISTORIAS) { ultimo = await call('POST', `/mundo/historias/${h.id}/concluir`, { token: demo.token, body: { caminho: caminhoAte(h, 'acolhedor').caminho } }); enviados++; assert.equal(ultimo.status, 201); }
    const p = ultimo.data.progresso;
    assert.equal(p.pontos, MundoTEA.pontosMaximos()); assert.equal(p.concluidas, p.totalAtividades);
    assert.equal(p.nivel.n, MundoTEA.NIVEIS[MundoTEA.NIVEIS.length - 1].n); assert.equal(p.nivel.proximo, null);
    for (const id of ['mundo-completo', 'contadora-de-historias', 'voz-e-escuta', 'todo-mundo-junto', 'dia-previsivel', 'porto-seguro', 'meio-caminho']) assert.ok(temMedalha(p, id), 'faltou a medalha ' + id);
  });
  it('o progresso de uma conta não aparece em outra', async () => {
    const r = await progresso(admin.token);
    assert.equal(r.pontos, inicioAdmin.pontos); assert.equal(r.historico.length, inicioAdmin.historico.length);
    const p = await progresso(pro.token);   // o profissional só enviou dados inválidos: nada pode ter sido gravado
    assert.equal(p.pontos, inicioPro.pontos); assert.equal(p.historico.length, inicioPro.historico.length);
  });
  it('"Meus dados" inclui as atividades do Mundo TEA da própria conta, sem dados internos', async () => {
    const r = await call('GET', '/users/me/export', { token: demo.token });
    assert.equal(r.status, 200);
    assert.ok(Array.isArray(r.data.mundo_tea_atividades)); assert.ok(r.data.mundo_tea_atividades.length >= enviados);
    assert.ok(r.data.mundo_tea_atividades.every((x) => !('user_id' in x) && !('id' in x) && x.kind && x.ref));
    // outra conta (temporária, sem atividades): a exportação tem limite de 10 por hora POR CONTA, e a conta admin travaria ao repetir a bateria
    const outra = await criarContaTemporaria(API, 'mundo-exporta');
    try {
      const e = await call('GET', '/users/me/export', { token: outra.token });
      assert.equal(e.status, 200); assert.equal(e.data.mundo_tea_atividades.length, 0);
    } finally { assert.ok([200, 204].includes(await outra.excluir()), 'exclusão da conta temporária'); }
  });
});
