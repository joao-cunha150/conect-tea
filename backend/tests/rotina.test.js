// =====================================================================
// Testes da Minha Rotina: regras de validação (sem servidor) e API /api/rotinas — criar, editar, excluir, modelos,
// duplicar, reordenar, concluir, recomeçar, limites, ISOLAMENTO entre contas e exportação em "Meus dados".
// Como rodar:  1) banco de TESTE com database/banco-completo.sql (ou com a migração 013-minha-rotina.sql)  2) API no ar  3) npm test
// NÃO cria contas (o limite de cadastros por endereço já é usado pelos outros testes): usa as contas de teste do banco.
//   · demo          → dona das rotinas principais do teste
//   · profissional  → tenta ler/alterar as rotinas da demo (deve receber 404) e testa o limite de atividades
// Tudo que o teste cria é apagado no fim, então ele pode ser repetido.
// =====================================================================
const { describe, it, before, after } = require('node:test');
const { criarContaTemporaria } = require('./support/conta-temporaria');
const assert = require('node:assert/strict');
const MinhaRotina = require('../../frontend/js/rotina-dados.js');

const API = process.env.TEST_API_URL || 'http://localhost:3333/api';
async function call(method, path, { token, body } = {}) {
  const res = await fetch(API + path, { method, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: body ? JSON.stringify(body) : undefined });
  const text = await res.text(); let data = {}; try { data = text ? JSON.parse(text) : {}; } catch (_) { /* sem JSON */ }
  return { status: res.status, data };
}
const login = async (email, password) => (await call('POST', '/auth/login', { body: { email, password } })).data;
const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

// ---------- regras compartilhadas (as mesmas do navegador e do servidor) ----------
describe('Minha Rotina — regras de validação (rotina-dados.js)', () => {
  it('modelos prontos: manhã, escola, tarde e noite, todos válidos', () => {
    assert.deepEqual(MinhaRotina.MODELOS.map((m) => m.id), ['manha', 'escola', 'tarde', 'noite']);
    for (const m of MinhaRotina.MODELOS) {
      assert.ok(!MinhaRotina.validarRotina({ titulo: m.titulo, periodo: m.periodo }).erro, m.id);
      for (const a of m.atividades) assert.ok(!MinhaRotina.validarAtividade(a).erro, `${m.id}: ${a.titulo}`);
    }
  });
  it('atividade: nome obrigatório, horário HH:MM, ícone da lista, imagem só PNG/JPEG/WEBP em base64', () => {
    const ok = (b) => !MinhaRotina.validarAtividade(b).erro;
    assert.ok(ok({ titulo: 'Escovar os dentes', horario: '07:30', icone: 'dentes' }));
    assert.ok(ok({ titulo: 'Sem horário nem ícone' }));
    assert.ok(ok({ titulo: 'Com imagem', imagem: PNG }));
    assert.ok(!ok({ titulo: '' }) && !ok({ titulo: '   ' }) && !ok({}));
    assert.ok(!ok({ titulo: 'x'.repeat(81) }));
    for (const h of ['7:30', '24:00', '12:60', '0730', 'meio-dia', 730]) assert.ok(!ok({ titulo: 'A', horario: h }), String(h));
    assert.ok(!ok({ titulo: 'A', icone: 'inexistente' }));
    assert.ok(!ok({ titulo: 'A', imagem: 'https://exemplo.com/a.png' }));
    assert.ok(!ok({ titulo: 'A', imagem: 'data:image/svg+xml;base64,PHN2Zz48L3N2Zz4=' }));
    assert.ok(!ok({ titulo: 'A', imagem: 'javascript:alert(1)' }));
    assert.ok(!ok({ titulo: 'A', imagem: 'data:image/png;base64,' + 'A'.repeat(MinhaRotina.LIMITES.imagem) }));
    assert.ok(!ok({ titulo: '<script>alert(1)</script>' }));
    assert.ok(!ok({ titulo: 'A', descricao: 'x'.repeat(301) }));
  });
  it('rotina: nome obrigatório e momento do dia da lista', () => {
    assert.equal(MinhaRotina.validarRotina({ titulo: 'Manhã', periodo: 'manha' }).valor.periodo, 'manha');
    assert.equal(MinhaRotina.validarRotina({ titulo: 'Sem período' }).valor.periodo, 'outro');
    assert.ok(MinhaRotina.validarRotina({ titulo: '' }).erro);
    assert.ok(MinhaRotina.validarRotina({ titulo: 'A', periodo: 'madrugada' }).erro);
    assert.ok(MinhaRotina.validarRotina({ periodo: 'noite' }, { parcial: true }).valor);
    assert.ok(MinhaRotina.validarRotina({}, { parcial: true }).erro);
  });
  it('ordem: precisa ter todas as atividades, uma vez cada', () => {
    assert.deepEqual(MinhaRotina.validarOrdem([3, 1, 2], [1, 2, 3]).valor, [3, 1, 2]);
    assert.ok(MinhaRotina.validarOrdem([1, 2], [1, 2, 3]).erro);
    assert.ok(MinhaRotina.validarOrdem([1, 1, 2], [1, 2, 3]).erro);
    assert.ok(MinhaRotina.validarOrdem([1, 2, 99], [1, 2, 3]).erro);
    assert.ok(MinhaRotina.validarOrdem('1,2,3', [1, 2, 3]).erro);
  });
  it('progresso', () => {
    assert.deepEqual(MinhaRotina.progresso([{ concluida: true }, { concluida: false }, { concluida: true }]), { total: 3, feitas: 2, percentual: 67 });
    assert.deepEqual(MinhaRotina.progresso([]), { total: 0, feitas: 0, percentual: 0 });
  });
});

// ---------- API ----------
describe('Minha Rotina — API /api/rotinas', () => {
  let demo, pro, contaTemp, contaTemp2; // demo = token de uma conta TEMPORÁRIA (não altera a conta demo nem gasta os limites dela)
  const criadas = []; // [token, id] para apagar no fim
  const nova = async (token, body) => { const r = await call('POST', '/rotinas', { token, body }); if (r.status === 201) criadas.push([token, r.data.id]); return r; };

  before(async () => {
    contaTemp = await criarContaTemporaria(API, 'rotina'); demo = contaTemp.token;
    contaTemp2 = await criarContaTemporaria(API, 'rotina-outra'); pro = contaTemp2.token; // 'outra conta' também temporária
    assert.ok(demo && pro, 'contas de teste ausentes: rode database/banco-completo.sql');
    const st = await call('GET', '/rotinas/status', { token: demo });
    assert.equal(st.status, 200);
    assert.equal(st.data.available, true, 'tabelas ausentes: aplique database/migracoes/013-minha-rotina.sql (ou use banco-completo.sql)');
  });
  // Limpeza: apaga tudo que o teste criou. Se o limite de alterações por minuto da conta for atingido (429, por exemplo
  // ao repetir o teste logo em seguida), espera a janela do limite e tenta de novo, para não deixar sobras no banco.
  after(async () => {
    for (const [token, id] of criadas.filter(([t]) => t !== demo && t !== pro)) {
      for (let tentativa = 0; tentativa < 3; tentativa++) {
        const r = await call('DELETE', `/rotinas/${id}`, { token });
        if (r.status !== 429) { assert.ok([204, 404].includes(r.status), `limpeza da rotina ${id}: HTTP ${r.status}`); break; }
        await new Promise((ok) => setTimeout(ok, 61000));
      }
    }
    // as rotinas da conta temporária saem junto com ela (exclusão em cascata)
    for (const c of [contaTemp, contaTemp2]) if (c) assert.ok([200, 204].includes(await c.excluir()), 'exclusão da conta temporária');
  });

  it('exige login em todas as rotas', async () => {
    for (const [m, p] of [['GET', '/rotinas'], ['POST', '/rotinas'], ['GET', '/rotinas/1'], ['PUT', '/rotinas/1/ordem'], ['PUT', '/rotinas/1/atividades/1/concluida'], ['DELETE', '/rotinas/1']]) {
      assert.equal((await call(m, p, { body: m === 'GET' ? undefined : {} })).status, 401, `${m} ${p}`);
    }
  });

  it('cria uma rotina do zero, valida os dados e edita o nome', async () => {
    for (const body of [{}, { titulo: '' }, { titulo: 'x'.repeat(81) }, { titulo: 'A', periodo: 'madrugada' }, { titulo: '<b>oi</b>' }, { modelo: 'inexistente' }]) {
      assert.equal((await nova(demo, body)).status, 400, JSON.stringify(body).slice(0, 60));
    }
    const r = await nova(demo, { titulo: '  Teste   automático  ', periodo: 'tarde' });
    assert.equal(r.status, 201);
    assert.equal(r.data.titulo, 'Teste automático');
    assert.equal(r.data.periodo, 'tarde');
    assert.deepEqual(r.data.atividades, []);
    assert.deepEqual(r.data.progresso, { total: 0, feitas: 0, percentual: 0 });
    const e = await call('PUT', `/rotinas/${r.data.id}`, { token: demo, body: { titulo: 'Teste renomeado', periodo: 'noite' } });
    assert.equal(e.status, 200);
    assert.equal(e.data.titulo, 'Teste renomeado');
    assert.equal(e.data.periodo, 'noite');
    assert.equal((await call('PUT', `/rotinas/${r.data.id}`, { token: demo, body: { titulo: '' } })).status, 400);
    assert.equal((await call('PUT', `/rotinas/${r.data.id}`, { token: demo, body: {} })).status, 400);
    assert.equal((await call('GET', '/rotinas/abc', { token: demo })).status, 400);
    assert.equal((await call('GET', '/rotinas/999999999', { token: demo })).status, 404);
  });

  it('cria a partir de um modelo e lista com o progresso', async () => {
    const r = await nova(demo, { modelo: 'manha' });
    assert.equal(r.status, 201);
    const m = MinhaRotina.modelo('manha');
    assert.equal(r.data.titulo, m.titulo);
    assert.deepEqual(r.data.atividades.map((a) => a.titulo), m.atividades.map((a) => a.titulo));
    assert.deepEqual(r.data.atividades.map((a) => a.horario), m.atividades.map((a) => a.horario));
    assert.ok(r.data.atividades.every((a) => a.concluida === false));
    const l = await call('GET', '/rotinas', { token: demo });
    assert.equal(l.status, 200);
    const item = l.data.rotinas.find((x) => x.id === r.data.id);
    assert.ok(item);
    assert.equal(item.total, m.atividades.length);
    assert.equal(item.imagem, undefined);
  });

  it('adiciona, edita e exclui atividades (com validação no servidor)', async () => {
    const r = (await nova(demo, { titulo: 'Atividades', periodo: 'manha' })).data;
    const base = `/rotinas/${r.id}/atividades`;
    for (const body of [{}, { titulo: '' }, { titulo: 'A', horario: '25:00' }, { titulo: 'A', icone: 'xx' }, { titulo: 'A', imagem: 'data:image/svg+xml;base64,AAAA' }, { titulo: 'A', descricao: 'x'.repeat(301) }]) {
      assert.equal((await call('POST', base, { token: demo, body })).status, 400, JSON.stringify(body).slice(0, 60));
    }
    let x = await call('POST', base, { token: demo, body: { titulo: 'Acordar', horario: '07:00', icone: 'sol', descricao: 'Abrir a janela' } });
    assert.equal(x.status, 201);
    x = await call('POST', base, { token: demo, body: { titulo: 'Foto do café', imagem: PNG } });
    assert.equal(x.status, 201);
    assert.equal(x.data.atividades.length, 2);
    const [a1, a2] = x.data.atividades;
    assert.deepEqual([a1.titulo, a1.horario, a1.icone, a1.descricao], ['Acordar', '07:00', 'sol', 'Abrir a janela']);
    assert.equal(a2.imagem, PNG);
    // edição parcial: só o que foi enviado muda
    const e = await call('PUT', `${base}/${a1.id}`, { token: demo, body: { horario: '06:45' } });
    assert.equal(e.status, 200);
    const a1e = e.data.atividades.find((a) => a.id === a1.id);
    assert.deepEqual([a1e.titulo, a1e.horario, a1e.icone], ['Acordar', '06:45', 'sol']);
    assert.equal((await call('PUT', `${base}/${a2.id}`, { token: demo, body: { imagem: '' } })).data.atividades.find((a) => a.id === a2.id).imagem, '');
    assert.equal((await call('PUT', `${base}/${a1.id}`, { token: demo, body: { horario: '6h' } })).status, 400);
    assert.equal((await call('PUT', `${base}/999999999`, { token: demo, body: { titulo: 'B' } })).status, 404);
    const d = await call('DELETE', `${base}/${a2.id}`, { token: demo });
    assert.equal(d.status, 200);
    assert.deepEqual(d.data.atividades.map((a) => a.id), [a1.id]);
    assert.equal((await call('DELETE', `${base}/${a2.id}`, { token: demo })).status, 404);
  });

  it('organiza a sequência (reordenar) e recusa ordens inválidas', async () => {
    const r = (await nova(demo, { modelo: 'noite' })).data;
    const ids = r.atividades.map((a) => a.id);
    const invertida = [...ids].reverse();
    const o = await call('PUT', `/rotinas/${r.id}/ordem`, { token: demo, body: { ids: invertida } });
    assert.equal(o.status, 200);
    assert.deepEqual(o.data.atividades.map((a) => a.id), invertida);
    assert.deepEqual(o.data.atividades.map((a) => a.posicao), invertida.map((_, i) => i));
    assert.deepEqual((await call('GET', `/rotinas/${r.id}`, { token: demo })).data.atividades.map((a) => a.id), invertida);
    for (const bad of [ids.slice(1), [ids[0], ...ids.slice(0, -1)], [...ids.slice(1), 999999999], 'tudo', undefined]) {
      assert.equal((await call('PUT', `/rotinas/${r.id}/ordem`, { token: demo, body: { ids: bad } })).status, 400);
    }
  });

  it('marca atividades como concluídas, mostra o progresso e recomeça', async () => {
    const r = (await nova(demo, { modelo: 'escola' })).data;
    const [a, b] = r.atividades;
    const url = (id) => `/rotinas/${r.id}/atividades/${id}/concluida`;
    let x = await call('PUT', url(a.id), { token: demo, body: { concluida: true } });
    assert.equal(x.status, 200);
    assert.equal(x.data.atividades[0].concluida, true);
    assert.ok(x.data.atividades[0].concluidaEm);
    x = await call('PUT', url(b.id), { token: demo, body: { concluida: true } });
    assert.deepEqual(x.data.progresso, MinhaRotina.progresso(x.data.atividades));
    assert.equal(x.data.progresso.feitas, 2);
    assert.equal((await call('GET', '/rotinas', { token: demo })).data.rotinas.find((y) => y.id === r.id).feitas, 2);
    x = await call('PUT', url(b.id), { token: demo, body: { concluida: false } });
    assert.equal(x.data.progresso.feitas, 1);
    assert.equal(x.data.atividades[1].concluidaEm, null);
    for (const body of [{}, { concluida: 'sim' }, { concluida: 1 }]) assert.equal((await call('PUT', url(a.id), { token: demo, body })).status, 400);
    x = await call('POST', `/rotinas/${r.id}/recomecar`, { token: demo });
    assert.equal(x.status, 200);
    assert.equal(x.data.progresso.feitas, 0);
    assert.equal(x.data.atividades.length, r.atividades.length, 'recomeçar não apaga atividades');
  });

  it('reutiliza: duplica uma rotina salva (sem as marcações)', async () => {
    const r = (await nova(demo, { modelo: 'tarde' })).data;
    await call('PUT', `/rotinas/${r.id}/atividades/${r.atividades[0].id}/concluida`, { token: demo, body: { concluida: true } });
    const c = await nova(demo, { copiarDe: r.id });
    assert.equal(c.status, 201);
    assert.notEqual(c.data.id, r.id);
    assert.equal(c.data.titulo, `${r.titulo} (cópia)`);
    assert.deepEqual(c.data.atividades.map((a) => a.titulo), r.atividades.map((a) => a.titulo));
    assert.equal(c.data.progresso.feitas, 0);
    assert.ok(c.data.atividades.every((a, i) => a.id !== r.atividades[i].id), 'a cópia tem atividades próprias');
    assert.equal((await nova(demo, { copiarDe: 999999999 })).status, 404);
  });

  it('exclui a rotina e as atividades dela', async () => {
    const r = (await nova(demo, { modelo: 'manha' })).data;
    assert.equal((await call('DELETE', `/rotinas/${r.id}`, { token: demo })).status, 204);
    assert.equal((await call('GET', `/rotinas/${r.id}`, { token: demo })).status, 404);
    assert.equal((await call('PUT', `/rotinas/${r.id}/atividades/${r.atividades[0].id}/concluida`, { token: demo, body: { concluida: true } })).status, 404);
    assert.equal((await call('DELETE', `/rotinas/${r.id}`, { token: demo })).status, 404);
    assert.ok(!(await call('GET', '/rotinas', { token: demo })).data.rotinas.some((x) => x.id === r.id));
  });

  it('ISOLAMENTO: outra conta não vê, não altera, não copia e não exclui', async () => {
    const r = (await nova(demo, { modelo: 'noite' })).data;
    const a = r.atividades[0];
    const antes = (await call('GET', `/rotinas/${r.id}`, { token: demo })).data;
    const tentativas = [
      ['GET', `/rotinas/${r.id}`], ['PUT', `/rotinas/${r.id}`, { titulo: 'Invadida' }], ['DELETE', `/rotinas/${r.id}`],
      ['POST', `/rotinas/${r.id}/recomecar`], ['PUT', `/rotinas/${r.id}/ordem`, { ids: r.atividades.map((x) => x.id) }],
      ['POST', `/rotinas/${r.id}/atividades`, { titulo: 'Intrusa' }], ['PUT', `/rotinas/${r.id}/atividades/${a.id}`, { titulo: 'Mudada' }],
      ['PUT', `/rotinas/${r.id}/atividades/${a.id}/concluida`, { concluida: true }], ['DELETE', `/rotinas/${r.id}/atividades/${a.id}`],
    ];
    for (const [m, p, body] of tentativas) assert.equal((await call(m, p, { token: pro, body })).status, 404, `${m} ${p}`);
    assert.equal((await nova(pro, { copiarDe: r.id })).status, 404, 'não copia rotina de outra conta');
    // atividade da demo acessada pela rotina da OUTRA conta: também 404
    const propria = (await nova(pro, { titulo: 'Rotina do profissional' })).data;
    assert.equal((await call('PUT', `/rotinas/${propria.id}/atividades/${a.id}/concluida`, { token: pro, body: { concluida: true } })).status, 404);
    assert.equal((await call('DELETE', `/rotinas/${propria.id}/atividades/${a.id}`, { token: pro })).status, 404);
    // e a demo também não alcança a do profissional
    assert.equal((await call('GET', `/rotinas/${propria.id}`, { token: demo })).status, 404);
    // listas separadas, e a rotina da demo ficou exatamente igual
    assert.ok(!(await call('GET', '/rotinas', { token: pro })).data.rotinas.some((x) => x.id === r.id));
    assert.ok(!(await call('GET', '/rotinas', { token: demo })).data.rotinas.some((x) => x.id === propria.id));
    const depois = (await call('GET', `/rotinas/${r.id}`, { token: demo })).data;
    assert.deepEqual({ ...depois, atualizadaEm: null }, { ...antes, atualizadaEm: null });
  });

  it('limite de atividades por rotina', async () => {
    const r = (await nova(pro, { titulo: 'Limite' })).data;
    let ultimo;
    for (let i = 0; i < MinhaRotina.LIMITES.atividades; i++) ultimo = await call('POST', `/rotinas/${r.id}/atividades`, { token: pro, body: { titulo: `Passo ${i + 1}` } });
    assert.equal(ultimo.status, 201);
    assert.equal(ultimo.data.atividades.length, MinhaRotina.LIMITES.atividades);
    assert.equal((await call('POST', `/rotinas/${r.id}/atividades`, { token: pro, body: { titulo: 'Uma a mais' } })).status, 409);
  });

  it('exportação de "Meus dados": cada conta recebe só as próprias rotinas', async () => {
    const r = (await nova(demo, { titulo: 'Para exportar', periodo: 'outro' })).data;
    await call('POST', `/rotinas/${r.id}/atividades`, { token: demo, body: { titulo: 'Atividade exportada', horario: '10:00' } });
    const e = await call('GET', '/users/me/export', { token: demo });
    assert.equal(e.status, 200);
    const dados = e.data;
    assert.ok(Array.isArray(dados.minhas_rotinas), 'minhas_rotinas na exportação');
    assert.ok(dados.minhas_rotinas.some((x) => x.id === r.id && x.title === 'Para exportar'));
    assert.ok(dados.minhas_rotinas_atividades.some((x) => x.routine_id === r.id && x.title === 'Atividade exportada' && x.time_at === '10:00'));
    const p = await call('GET', '/users/me/export', { token: pro });
    const dp = p.data;
    assert.ok(!dp.minhas_rotinas.some((x) => x.id === r.id));
    assert.ok(!dp.minhas_rotinas_atividades.some((x) => x.routine_id === r.id));
  });
});
