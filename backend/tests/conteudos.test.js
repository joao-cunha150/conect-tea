// =====================================================================
// Testes da Fase 2: Central de Conhecimento, Situações do cotidiano, Famílias e Educadores, Comunicador visual,
// formatos da Biblioteca, materiais do Mundo TEA e conteúdos do site na Conect IA.
//   1) DADOS (sem servidor): ids únicos, partes obrigatórias, fontes que existem DE VERDADE no catálogo da Biblioteca
//      (com link), símbolos existentes, medalhas antigas preservadas, citação honesta da IA.
//   2) API (servidor no ar, banco de TESTE com a migração 014): /api/conteudos, /api/comunicador, formato de material,
//      exportação em "Meus dados", isolamento entre contas e conteúdos citados pela Conect IA (Gemini simulado).
// Como rodar: banco de teste + API no ar (npm start, com GEMINI_API_BASE apontando para o Gemini simulado) + npm test.
// NÃO cria contas: usa as contas de teste do banco. Tudo que o teste cria é apagado no final.
// =====================================================================
const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { criarContaTemporaria } = require('./support/conta-temporaria');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const FRONT = path.join(__dirname, '..', '..', 'frontend', 'js');
const K = require(path.join(FRONT, 'conhecimento-dados.js'));
const S = require(path.join(FRONT, 'situacoes-dados.js'));
const A = require(path.join(FRONT, 'apoio-dados.js'));
const Cm = require(path.join(FRONT, 'comunicador-dados.js'));
const Simb = require(path.join(FRONT, 'simbolos.js'));
const F = require(path.join(FRONT, 'biblioteca-formatos.js'));
const M = require(path.join(FRONT, 'mundo-tea-dados.js'));
const Ctx = require('../src/services/conteudoContexto');

// Catálogo da Biblioteca do site, carregado como no navegador (mesmos arquivos e ordem do catalog-loader.js).
function catalogo() {
  const ctx = vm.createContext({ window: {} });
  const codigo = ['catalog.js', 'catalog-ampliado.js', 'catalog-ampliado-2.js', 'catalog-ampliado-3.js']
    .map((f) => fs.readFileSync(path.join(FRONT, f), 'utf8')).join('\n;\n') + '\n;this.__R = CATALOG_RESOURCES;';
  vm.runInContext(codigo, ctx);
  return new Map(ctx.__R.map((r) => [r.id, r]));
}
const CAT = catalogo();
const fonteValida = (id) => { const r = CAT.get(id); return !!(r && /^https?:\/\//.test(r.url || '')); };
const unicos = (lista) => new Set(lista).size === lista.length;

describe('Fase 2 — dados dos conteúdos', () => {
  it('Central de Conhecimento: 15 temas completos, ids únicos', () => {
    assert.equal(K.TEMAS.length, 15);
    assert.ok(unicos(K.TEMAS.map((t) => t.id)));
    for (const t of K.TEMAS) {
      for (const campo of ['titulo', 'resumo', 'intro', 'explicacao']) assert.ok(String(t[campo] || '').trim(), `${t.id}: falta ${campo}`);
      assert.ok(t.exemplos.length >= 2, `${t.id}: exemplos`); assert.ok(t.orientacoes.length >= 3, `${t.id}: orientações`);
      assert.ok(K.GRUPOS.some((g) => g.id === t.grupo), `${t.id}: grupo`);
    }
  });
  it('Situações do cotidiano: 12 situações, cada uma com as 7 partes', () => {
    assert.equal(S.SITUACOES.length, 12);
    assert.equal(S.PARTES.length, 7);
    assert.ok(unicos(S.SITUACOES.map((s) => s.id)));
    for (const s of S.SITUACOES) for (const p of S.PARTES) {
      const v = s[p.id]; assert.ok(Array.isArray(v) ? v.length : String(v || '').trim(), `${s.id}: parte ${p.id} vazia`);
    }
  });
  it('Famílias e Educadores: seções dos dois públicos e perguntas frequentes', () => {
    for (const pub of ['familias', 'educadores']) assert.ok(A.SECOES.filter((s) => s.publico === pub).length >= 5, pub);
    assert.ok(A.FAQ.length >= 8);
    assert.ok(unicos(A.SECOES.map((s) => s.id)));
  });
  it('todas as fontes existem no catálogo da Biblioteca e têm link (nada inventado)', () => {
    const usadas = [...K.TEMAS, ...S.SITUACOES, ...A.SECOES].flatMap((x) => (x.fontes || []).map((id) => [x.id, id]));
    assert.ok(usadas.length > 40);
    const ruins = usadas.filter(([, id]) => !fonteValida(id));
    assert.deepEqual(ruins, [], 'fontes sem material ou sem link no catálogo');
    for (const t of K.TEMAS) assert.ok(t.fontes.length >= 2, `${t.id}: poucas fontes`);
  });
  it('links relacionados apontam para temas, situações e ferramentas que existem', () => {
    const temas = new Set(K.TEMAS.map((t) => t.id)), sits = new Set(S.SITUACOES.map((s) => s.id));
    for (const x of [...K.TEMAS, ...S.SITUACOES]) {
      const r = x.relacionados || {};
      for (const id of r.conhecimento || []) assert.ok(temas.has(id), `${x.id} → tema ${id}`);
      for (const id of r.situacoes || []) assert.ok(sits.has(id), `${x.id} → situação ${id}`);
      for (const id of r.ferramentas || []) assert.ok(K.FERRAMENTAS[id], `${x.id} → ferramenta ${id}`);
    }
    for (const x of [...A.SECOES, ...A.FAQ]) {
      for (const id of x.conhecimento || []) assert.ok(temas.has(id), `${x.id} → tema ${id}`);
      for (const id of x.situacoes || []) assert.ok(sits.has(id), `${x.id} → situação ${id}`);
    }
  });
  it('busca encontra conteúdo sem diferenciar acentos', () => {
    assert.ok(K.buscar('sensorial').length >= 1);
    assert.ok(S.buscar('medico').some((s) => s.id === 'consultas-medicas'));
  });
});

describe('Fase 2 — Comunicador (regras compartilhadas)', () => {
  it('8 categorias e cartões prontos com símbolos que existem', () => {
    assert.equal(Cm.CATEGORIAS.length, 8);
    assert.ok(unicos(Cm.PRONTOS.map((c) => c.id)));
    for (const c of Cm.PRONTOS) { assert.ok(Cm.categoria(c.categoria), c.id); assert.ok(Simb.existe(c.simbolo), `${c.id}: símbolo ${c.simbolo}`); }
  });
  it('valida cartões próprios', () => {
    assert.ok(Cm.validarCartao({ texto: 'Quero ler', categoria: 'atividades', simbolo: 'livro' }).valor || Cm.validarCartao({ texto: 'Quero ler', categoria: 'atividades' }).valor);
    assert.ok(Cm.validarCartao({ texto: '', categoria: 'atividades' }).erro);
    assert.ok(Cm.validarCartao({ texto: '<script>', categoria: 'atividades' }).erro);
    assert.ok(Cm.validarCartao({ texto: 'Oi', categoria: 'inexistente' }).erro);
    assert.ok(Cm.validarCartao({ texto: 'Oi', categoria: 'atividades', simbolo: 'nao-existe' }).erro);
    assert.ok(Cm.validarCartao({ texto: 'Oi', categoria: 'atividades', imagem: 'data:image/svg+xml;base64,AAAA' }).erro);
    assert.ok(Cm.validarCartao({ texto: 'x'.repeat(Cm.LIMITES.texto + 1), categoria: 'atividades' }).erro);
  });
  it('monta a frase falada a partir dos cartões', () => {
    assert.equal(Cm.frase([{ texto: 'Preciso de ajuda' }, { texto: 'Agora!' }]), 'Preciso de ajuda. Agora!');
  });
});

describe('Fase 2 — formatos da Biblioteca', () => {
  it('deduz o formato e a miniatura do YouTube; recusa formato desconhecido', () => {
    assert.equal(F.deduzir({ url: 'https://www.youtube.com/watch?v=abcdefghijk', type: 'video' }), 'video');
    assert.equal(F.miniatura({ url: 'https://youtu.be/abcdefghijk' }), 'https://i.ytimg.com/vi/abcdefghijk/hqdefault.jpg');
    assert.ok(!F.miniatura({ url: 'https://example.org/x' }));
    assert.ok(F.validar('xyz').error);
    assert.equal(F.validar('palestra').value, 'palestra');
  });
});

describe('Mundo TEA — histórias, sem gamificação', () => {
  it('cada cena tem 1 atitude mais acolhedora e nenhuma história tem caminho quebrado', () => {
    assert.ok(M.DESAFIOS.length >= 5 && M.HISTORIAS.length >= 6);
    for (const d of M.DESAFIOS) for (const q of d.perguntas) assert.equal(q.alternativas.filter((a) => a.melhor).length, 1, d.id);
    for (const h of M.HISTORIAS) for (const n of Object.values(h.nos)) for (const e of n.escolhas) assert.ok(h.nos[e.prox] || h.finais[e.prox], `${h.id} → ${e.prox}`);
  });
  it('não há mais pontos, níveis nem medalhas nas regras', () => {
    for (const k of ['PONTOS', 'NIVEIS', 'MEDALHAS', 'pontosMaximos', 'novasMedalhas', 'historico', 'pontuarDesafio']) assert.ok(!(k in M), k);
    assert.equal(M.concluirCenas(M.DESAFIOS[0].id, M.DESAFIOS[0].perguntas.map(() => 0)).points, 0);
  });
  it('os desafios que repetiam histórias foram incorporados sem perder conteúdo educativo', () => {
    const ids = Object.keys(M.INCORPORADOS);
    assert.equal(ids.length, 7);
    for (const id of ids) { assert.equal(M.desafio(id), null, id); assert.ok(M.atividade(M.destinoDe(id)), id); }
    const pensar = [...M.DESAFIOS, ...M.HISTORIAS].flatMap((a) => a.paraPensar || []);
    assert.equal(pensar.length, 21, 'as 21 explicações (7 desafios × 3 situações) continuam disponíveis');
    assert.ok(pensar.every((x) => x.situacao && x.texto && x.dica));
  });
  it('leituras antigas de desafios incorporados não quebram o progresso (são ignoradas, não apagadas)', () => {
    const p = M.progresso([{ id: 1, kind: 'desafio', ref: 'festa-da-turma', points: 40, created_at: '2026-01-01' }, { id: 2, kind: 'desafio', ref: M.DESAFIOS[0].id, points: 40, created_at: '2026-01-02' }]);
    assert.equal(p.concluidas, 1); assert.ok(p.atividades[M.DESAFIOS[0].id].concluida);
  });
  it('cada atividade recomenda materiais reais da Biblioteca', () => {
    for (const a of [...M.DESAFIOS, ...M.HISTORIAS]) {
      const ids = M.materiais(a.id);
      assert.ok(ids.length >= 1, `${a.id} sem materiais`);
      for (const id of ids) assert.ok(fonteValida(id), `${a.id}: material ${id} sem link no catálogo`);
    }
  });
});

describe('Fase 2 — Conect IA: conteúdos do site e citação honesta', () => {
  it('sugere temas/situações ligados à pergunta e nada para conversa genérica', () => {
    assert.ok(Ctx.sugerir('crise no shopping por causa do barulho').some((c) => c.ref === 's:sobrecarga-sensorial'));
    assert.ok(Ctx.sugerir('direitos do meu filho autista na escola').some((c) => c.ref === 'k:inclusao-escolar'));
    assert.deepEqual(Ctx.sugerir('Oi, tudo bem?'), []);
  });
  it('só vira link o que foi entregue E citado pelo título', () => {
    const entregues = Ctx.sugerir('crise no shopping por causa do barulho');
    const t = entregues[0].titulo;
    assert.deepEqual(Ctx.citados(`Veja "${t}" no Conect TEA.`, entregues), [entregues[0].ref]);
    assert.deepEqual(Ctx.citados('Resposta sem citar nada do site.', entregues), []);
    // título de um conteúdo que NÃO foi entregue não vira link, mesmo citado
    const outro = Ctx.TODOS.find((c) => !entregues.includes(c) && c.titulo.length >= 8);
    assert.deepEqual(Ctx.citados(`Veja "${outro.titulo}".`, entregues), []);
  });
  it('a instrução do sistema proíbe dizer que consultou fontes não entregues e lembra que não substitui profissionais', () => {
    const { SYSTEM_PROMPT, buildSystem } = require('../src/services/aiService');
    assert.match(SYSTEM_PROMPT, /Nunca diga que consultou/);
    assert.match(SYSTEM_PROMPT, /não substitui profissionais/);
    assert.match(SYSTEM_PROMPT, /Cartões de comunicação/);
    assert.match(SYSTEM_PROMPT, /não tem mais um comunicador visual próprio/);
    assert.ok(!/pontos, níveis|medalhas para/.test(SYSTEM_PROMPT.replace(/sem pontos, medalhas ou competição/, '')));
    const sys = buildSystem([], Ctx.sugerir('crise no shopping barulho'));
    assert.match(sys, /CONTEÚDOS DO CONECT TEA \(escritos/);
    assert.ok(!/CONTEÚDOS DO CONECT TEA \(escritos/.test(buildSystem([], [])));
  });
});

// ============================ API ============================
const API = process.env.TEST_API_URL || 'http://localhost:3333/api';
async function call(method, p, { token, body } = {}) {
  const res = await fetch(API + p, { method, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: body ? JSON.stringify(body) : undefined });
  const text = await res.text(); let data = {}; try { data = text ? JSON.parse(text) : {}; } catch (_) { /* sem JSON */ }
  return { status: res.status, data };
}
const login = async (email, password) => (await call('POST', '/auth/login', { body: { email, password } })).data;

describe('Fase 2 — API', () => {
  let demo, pro, admin; // 'demo' = conta temporária criada no before()
  const SENHA_TEMP = 'senhaForte9';
  const cartoesCriados = [], recursosCriados = [], conversas = [];
  const REF = 'sobrecarga-sensorial';
  before(async () => {
    // Conta TEMPORÁRIA no lugar da conta demo: o teste mexe em favoritos, histórico e cartões, e não deve alterar dados de uma conta que já existe.
    // Ela é excluída no final (a exclusão da conta apaga tudo em cascata).
    const r = await call('POST', '/auth/register', { body: { name: 'Teste Fase 2', email: `fase2.${Date.now()}.${Math.floor(Math.random() * 1e6)}@teste.local`, password: SENHA_TEMP } });
    assert.equal(r.status, 201, JSON.stringify(r.data));
    demo = r.data; pro = await login('profissional@conecttea.local', '123456'); admin = await login('admin@conecttea.local', 'admin123');
    assert.ok(demo.token && pro.token && admin.token, 'contas de teste ausentes: rode database/banco-completo.sql');
    const st = await call('GET', '/conteudos/status', { token: demo.token });
    assert.equal(st.status, 200);
    assert.ok(st.data.available, 'tabelas ausentes: aplique database/migracoes/014-fase2-conteudos-comunicador.sql no banco de TESTE');
  });
  after(async () => {
    for (const id of cartoesCriados) await call('DELETE', `/comunicador/cartoes/${id}`, { token: demo.token });
    for (const id of recursosCriados) await call('DELETE', `/resources/${id}`, { token: admin.token });
    for (const id of conversas) await call('DELETE', `/chat/conversations/${id}`, { token: demo.token });
    if (demo && demo.token) await call('DELETE', '/users/me', { token: demo.token, body: { password: SENHA_TEMP, confirm: 'EXCLUIR MINHA CONTA' } });
  });

  it('exige login (401)', async () => {
    for (const [m, p] of [['GET', '/conteudos'], ['POST', `/conteudos/situacao/${REF}/visita`], ['GET', '/comunicador'], ['POST', '/comunicador/cartoes']]) {
      assert.equal((await call(m, p, m === 'GET' ? {} : { body: {} })).status, 401, `${m} ${p}`);
    }
  });

  it('conteúdos: visita, favorito e "lido" ficam na conta; id inexistente responde 404', async () => {
    const v1 = await call('POST', `/conteudos/situacao/${REF}/visita`, { token: demo.token });
    assert.equal(v1.status, 200);
    const v2 = await call('POST', `/conteudos/situacao/${REF}/visita`, { token: demo.token });
    assert.equal(v2.data.visitas, v1.data.visitas + 1);
    const f = await call('PUT', `/conteudos/situacao/${REF}`, { token: demo.token, body: { favorito: true, concluido: true } });
    assert.equal(f.status, 200); assert.equal(f.data.favorito, true); assert.equal(f.data.concluido, true);
    const lista = (await call('GET', '/conteudos', { token: demo.token })).data.itens;
    assert.ok(lista.some((i) => i.tipo === 'situacao' && i.ref === REF && i.favorito));
    assert.equal((await call('POST', '/conteudos/situacao/nao-existe/visita', { token: demo.token })).status, 404);
    assert.equal((await call('POST', '/conteudos/outro-tipo/x/visita', { token: demo.token })).status, 404);
  });
  it('conteúdos: validação no servidor (400)', async () => {
    assert.equal((await call('PUT', `/conteudos/situacao/${REF}`, { token: demo.token, body: { favorito: 'sim' } })).status, 400);
    assert.equal((await call('PUT', `/conteudos/situacao/${REF}`, { token: demo.token, body: {} })).status, 400);
  });
  it('conteúdos: o progresso de uma conta não aparece em outra', async () => {
    const doAdmin = (await call('GET', '/conteudos', { token: admin.token })).data.itens;
    assert.ok(!doAdmin.some((i) => i.ref === REF && i.favorito), 'favorito de uma conta vazou para outra conta');
  });
  it('conteúdos: limpar histórico mantém favoritos', async () => {
    assert.equal((await call('DELETE', '/conteudos/historico', { token: demo.token })).status, 204);
    const it0 = (await call('GET', '/conteudos', { token: demo.token })).data.itens.find((i) => i.ref === REF);
    assert.ok(it0 && it0.favorito && it0.visitas === 0);
  });

  it('comunicador: cria, edita e lista cartões próprios', async () => {
    const c = await call('POST', '/comunicador/cartoes', { token: demo.token, body: { texto: 'Quero desenhar', categoria: 'atividades', simbolo: Cm.PRONTOS[0].simbolo } });
    assert.equal(c.status, 201); cartoesCriados.push(c.data.id);
    const e = await call('PUT', `/comunicador/cartoes/${c.data.id}`, { token: demo.token, body: { texto: 'Quero pintar' } });
    assert.equal(e.status, 200); assert.equal(e.data.texto, 'Quero pintar');
    const tudo = (await call('GET', '/comunicador', { token: demo.token })).data;
    assert.ok(tudo.cartoes.some((x) => String(x.id) === String(c.data.id)));
  });
  it('comunicador: validação no servidor (400)', async () => {
    for (const body of [{ texto: '', categoria: 'atividades' }, { texto: '<b>oi</b>', categoria: 'atividades' }, { texto: 'Oi', categoria: 'xx' },
      { texto: 'Oi', categoria: 'atividades', imagem: 'data:image/svg+xml;base64,PHN2Zz4=' }, { texto: 'Oi', categoria: 'atividades', simbolo: 'nao-existe' }]) {
      assert.equal((await call('POST', '/comunicador/cartoes', { token: demo.token, body })).status, 400, JSON.stringify(body));
    }
    assert.equal((await call('PUT', '/comunicador/preferencias', { token: demo.token, body: { velocidade: 9 } })).status, 400);
    assert.equal((await call('PUT', '/comunicador/preferencias', { token: demo.token, body: { escondidos: ['nao-existe'] } })).status, 400);
  });
  it('comunicador: frases guardadas, reordenação e remoção do cartão das frases', async () => {
    const b = await call('POST', '/comunicador/cartoes', { token: demo.token, body: { texto: 'Segundo cartão', categoria: 'atividades' } });
    assert.equal(b.status, 201); cartoesCriados.push(b.data.id);
    const p = await call('PUT', '/comunicador/preferencias', { token: demo.token, body: { frases: [[Cm.PRONTOS[0].id, String(b.data.id)]], velocidade: 0.8 } });
    assert.equal(p.status, 200); assert.equal(p.data.preferencias.frases.length, 1);
    const ids = (await call('GET', '/comunicador', { token: demo.token })).data.cartoes.filter((x) => x.categoria === 'atividades').map((x) => String(x.id));
    const r = await call('PUT', '/comunicador/cartoes/ordem', { token: demo.token, body: { categoria: 'atividades', ids: [...ids].reverse() } });
    assert.equal(r.status, 200);
    assert.deepEqual(r.data.cartoes.filter((x) => x.categoria === 'atividades').map((x) => String(x.id)), [...ids].reverse());
    assert.equal((await call('PUT', '/comunicador/cartoes/ordem', { token: demo.token, body: { categoria: 'atividades', ids: ids.slice(1) } })).status, 400);
    assert.equal((await call('DELETE', `/comunicador/cartoes/${b.data.id}`, { token: demo.token })).status, 204);
    cartoesCriados.splice(cartoesCriados.indexOf(b.data.id), 1);
    const frases = (await call('GET', '/comunicador', { token: demo.token })).data.preferencias.frases;
    assert.ok(frases.every((f) => !f.includes(String(b.data.id))), 'cartão apagado continuou na frase');
    await call('PUT', '/comunicador/preferencias', { token: demo.token, body: { frases: [], velocidade: 1 } });
  });
  it('comunicador: outra conta não vê, não edita e não apaga cartões alheios (404)', async () => {
    const id = cartoesCriados[0];
    assert.ok(!(await call('GET', '/comunicador', { token: pro.token })).data.cartoes.some((x) => String(x.id) === String(id)));
    assert.equal((await call('PUT', `/comunicador/cartoes/${id}`, { token: pro.token, body: { texto: 'invasão' } })).status, 404);
    assert.equal((await call('DELETE', `/comunicador/cartoes/${id}`, { token: pro.token })).status, 404);
    assert.equal((await call('PUT', '/comunicador/preferencias', { token: pro.token, body: { frases: [[String(id)]] } })).status, 400);
  });

  it('"Meus dados": a exportação inclui conteúdos e Comunicador, sem dados de outras contas', async () => {
    const r = await call('GET', '/users/me/export', { token: demo.token });
    assert.equal(r.status, 200);
    const txt = JSON.stringify(r.data);
    for (const k of ['conteudos_favoritos_e_progresso', 'comunicador_cartoes', 'comunicador_preferencias']) assert.ok(txt.includes(`"${k}"`), k);
    assert.ok(txt.includes('Quero pintar'));
    // outra conta temporária (exportação: limite de 10 por hora POR CONTA; a conta profissional travaria ao repetir a bateria)
    const outra = await criarContaTemporaria(API, 'fase2-outra');
    try {
      const daOutra = JSON.stringify((await call('GET', '/users/me/export', { token: outra.token })).data);
      assert.ok(daOutra.includes('"comunicador_cartoes"') && !daOutra.includes('Quero pintar'));
    } finally { assert.ok([200, 204].includes(await outra.excluir()), 'exclusão da conta temporária'); }
  });

  it('Biblioteca: formato do material é validado e salvo (junto com os metadados)', async () => {
    // consultar as opções ANTES de salvar não pode fazer o servidor "esquecer" as colunas de metadados (regressão)
    const op = await call('GET', '/resources/meta-options', { token: admin.token });
    assert.equal(op.status, 200); assert.equal(op.data.available, true);
    const ruim = await call('POST', '/resources', { token: admin.token, body: { title: 'Teste formato inválido', type: 'video', published: false, format: 'xyz' } });
    assert.equal(ruim.status, 400);
    const ok = await call('POST', '/resources', { token: admin.token, body: { title: 'Teste de formato (Fase 2)', type: 'video', published: false, format: 'palestra', language: 'pt' } });
    assert.equal(ok.status, 201); recursosCriados.push(ok.data.resource.id);
    const lido = JSON.stringify((await call('GET', `/resources/${ok.data.resource.id}`, { token: admin.token })).data);
    assert.match(lido, /palestra/);
    assert.match(lido, /"pt"/, 'metadado (idioma) não foi salvo');
  });

  it('Conect IA: cita conteúdo do site só quando entregue e citado; links só para páginas internas', async (t) => {
    const saude = (await call('GET', '/ai/health')).data;
    if (!saude.configured && saude.available === false) { t.skip('IA não configurada neste servidor'); return; }
    const conv = await call('POST', '/chat/conversations', { token: demo.token, body: { title: 'Teste Fase 2' } });
    assert.equal(conv.status, 201); const id = conv.data.conversation.id; conversas.push(id);
    const r1 = await call('POST', `/chat/conversations/${id}/messages`, { token: demo.token, body: { content: '#conteudo meu filho tem crise no shopping por causa do barulho' } });
    assert.equal(r1.status, 200, JSON.stringify(r1.data));
    const resp1 = r1.data.messages.filter((m) => m.role === 'assistant').pop();
    assert.ok(resp1.conteudos.length >= 1, 'a resposta citou um tema, mas ele não virou link');
    for (const c of resp1.conteudos) assert.match(c.href, /^(conhecimento|situacoes)\.html#/);
    assert.ok(resp1.content.includes(resp1.conteudos[0].titulo));
    // sem citar: nenhum link de conteúdo, mesmo com temas entregues à IA
    const r2 = await call('POST', `/chat/conversations/${id}/messages`, { token: demo.token, body: { content: 'e quando o barulho for na escola?' } });
    assert.equal(r2.status, 200);
    assert.deepEqual(r2.data.messages.filter((m) => m.role === 'assistant').pop().conteudos, []);
    // continua salvo ao reabrir a conversa
    const reaberta = await call('GET', `/chat/conversations/${id}`, { token: demo.token });
    assert.deepEqual(reaberta.data.messages.find((m) => m.id === resp1.id).conteudos.map((c) => c.ref), resp1.conteudos.map((c) => c.ref));
  });
});
