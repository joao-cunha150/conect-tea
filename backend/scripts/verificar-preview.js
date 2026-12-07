// =====================================================================
// Verificação ponta a ponta de um deploy de PREVIEW (banco de testes).
//
// Uso:  node backend/scripts/verificar-preview.js --url=https://SEU-PREVIEW.vercel.app
//   - Contas fictícias: lidas de backend/.env.preview.contas (criado por database/preview/preparar-banco-preview.js).
//   - Se o Preview estiver protegido (Vercel → Deployment Protection), defina no terminal a variável
//     VERCEL_PROTECTION_BYPASS com o segredo de "Protection Bypass for Automation" (nunca é impresso).
//
// Segurança: ANTES de qualquer gravação, exige que /api/health responda "banco":"teste" (a trava de ambiente
// confirmou que o banco é o de testes). Se não responder assim, para sem gravar nada. Cria uma conta temporária
// fictícia (@preview.example.com), usa todas as funções com ela e a EXCLUI no final. Senhas nunca são impressas.
// =====================================================================
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const dotenv = require('dotenv');
const MundoTEA = require('../../frontend/js/mundo-tea-dados.js');
const Comunicador = require('../../frontend/js/comunicador-dados.js');

const arg = (n) => { const a = process.argv.find((x) => x.startsWith(`--${n}=`)); return a ? a.split('=').slice(1).join('=') : ''; };
const BASE = arg('url').replace(/\/+$/, '');
if (!/^https:\/\/[^/]+$/.test(BASE) && !/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(BASE)) {
  console.error('Informe --url=https://SEU-PREVIEW.vercel.app (só o endereço, sem caminho).'); process.exit(1);
}
const API = BASE + '/api';
const ARQ_CONTAS = path.join(__dirname, '..', '.env.preview.contas');
const contas = fs.existsSync(ARQ_CONTAS) ? dotenv.parse(fs.readFileSync(ARQ_CONTAS)) : {};
const BYPASS = process.env.VERCEL_PROTECTION_BYPASS;

async function call(method, p, { token, body } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (BYPASS) headers['x-vercel-protection-bypass'] = BYPASS;
  const res = await fetch(API + p, { method, headers, body: body ? JSON.stringify(body) : undefined });
  const text = await res.text(); let data = {}; try { data = text ? JSON.parse(text) : {}; } catch (_) { data = { bruto: text.slice(0, 120) }; }
  return { status: res.status, data };
}

const resultados = [];
async function passo(nome, fn) {
  try { const extra = await fn(); resultados.push([true, nome]); console.log(`✔ ${nome}${extra ? ' — ' + extra : ''}`); }
  catch (e) { resultados.push([false, nome]); console.log(`✖ ${nome} — ${e.message}`); }
}
const exigir = (cond, msg) => { if (!cond) throw new Error(msg); };

(async () => {
  console.log(`Preview: ${BASE}\n`);
  // ---- 0. trava: só continua se o deploy confirmar o banco de testes ----
  const h = await call('GET', '/health').catch((e) => ({ status: 0, data: { erro: e.message } }));
  if (h.status !== 200 || h.data.banco !== 'teste') {
    console.error(`✖ /api/health não confirmou o banco de testes (HTTP ${h.status}: ${JSON.stringify(h.data).slice(0, 200)}).`);
    console.error('  Nada foi gravado. Confira as variáveis DB_* do Preview e se o banco de testes foi preparado.');
    process.exit(1);
  }
  console.log(`✔ health: ambiente ${h.data.ambiente}, banco de testes confirmado\n`);

  // ---- 1. contas fictícias fixas ----
  const tokens = {};
  for (const quem of ['USUARIO', 'PROFISSIONAL', 'ADMIN']) {
    await passo(`login da conta fictícia ${quem.toLowerCase()}`, async () => {
      exigir(contas[`PREVIEW_${quem}_EMAIL`], 'conta não encontrada em backend/.env.preview.contas');
      const r = await call('POST', '/auth/login', { body: { email: contas[`PREVIEW_${quem}_EMAIL`], password: contas[`PREVIEW_${quem}_SENHA`] } });
      exigir(r.status === 200 && r.data.token, `HTTP ${r.status}`);
      tokens[quem] = r.data.token;
    });
  }

  // ---- 2. conta temporária: cadastro → funções → exclusão ----
  const email = `temp.${Date.now()}.${crypto.randomBytes(3).toString('hex')}@preview.example.com`;
  const senha = 'Tp' + crypto.randomBytes(9).toString('base64url').replace(/[-_]/g, 'x') + '4k';
  let t = null;
  await passo('cadastro de conta nova', async () => {
    const r = await call('POST', '/auth/register', { body: { name: 'Conta temporária Preview', email, password: senha } });
    exigir(r.status === 201 && r.data.token, `HTTP ${r.status} ${JSON.stringify(r.data).slice(0, 120)}`);
  });
  await passo('login da conta nova', async () => {
    const r = await call('POST', '/auth/login', { body: { email, password: senha } });
    exigir(r.status === 200 && r.data.token, `HTTP ${r.status}`); t = r.data.token;
  });
  if (!t) { console.error('\nSem login não há como seguir.'); process.exit(1); }

  let recursoId;
  await passo('Biblioteca: lista e abre um material (vai para o histórico)', async () => {
    const l = await call('GET', '/resources?limit=5'); exigir(l.status === 200 && l.data.resources.length, `HTTP ${l.status}`);
    recursoId = l.data.resources[0].id;
    const a = await call('GET', `/resources/${recursoId}`, { token: t }); exigir(a.status === 200, `abrir: HTTP ${a.status}`);
    return `material #${recursoId} aberto`;
  });
  await passo('Favoritos: favorita, lista e desfavorita', async () => {
    exigir((await call('POST', `/resources/${recursoId}/favorite`, { token: t })).data.favorited === true, 'não favoritou');
    exigir((await call('GET', '/favorites', { token: t })).data.favorites.some((r) => r.id === recursoId), 'não aparece na lista');
    exigir((await call('POST', `/resources/${recursoId}/favorite`, { token: t })).data.favorited === false, 'não desfavoritou');
  });
  await passo('Histórico', async () => {
    exigir((await call('GET', '/history', { token: t })).data.history.some((r) => r.id === recursoId), 'material aberto não aparece');
  });
  await passo('Configurações: salva e lê preferências', async () => {
    exigir((await call('PUT', '/users/settings', { token: t, body: { theme: 'dark', fontScale: 'large', reduceMotion: true } })).status === 200, 'salvar falhou');
    exigir((await call('GET', '/users/settings', { token: t })).data.settings.theme === 'dark', 'preferência não voltou');
  });
  await passo('Mundo TEA: conclui um desafio e soma pontos', async () => {
    const d = MundoTEA.DESAFIOS[0];
    const r = await call('POST', `/mundo/desafios/${d.id}/concluir`, { token: t, body: { respostas: d.perguntas.map((q) => q.alternativas.findIndex((a) => a.melhor)) } });
    exigir(r.status === 201, `HTTP ${r.status} ${JSON.stringify(r.data).slice(0, 100)}`);
    const p = await call('GET', '/mundo/progresso', { token: t }); exigir(p.data.pontos > 0, 'pontos não somaram');
    return `${p.data.pontos} pontos`;
  });
  await passo('Minha Rotina: cria a partir de um modelo e lista', async () => {
    const r = await call('POST', '/rotinas', { token: t, body: { modelo: 'manha' } }); exigir(r.status === 201, `HTTP ${r.status}`);
    exigir((await call('GET', '/rotinas', { token: t })).status === 200, 'listar falhou');
  });
  await passo('Comunicador: cria um cartão próprio', async () => {
    const r = await call('POST', '/comunicador/cartoes', { token: t, body: { texto: 'Quero água', categoria: 'atividades', simbolo: Comunicador.PRONTOS[0].simbolo } });
    exigir(r.status === 201, `HTTP ${r.status} ${JSON.stringify(r.data).slice(0, 100)}`);
  });
  await passo('Conhecimento/Situações: visita, favorita e marca como lido', async () => {
    exigir((await call('POST', '/conteudos/situacao/sobrecarga-sensorial/visita', { token: t })).status === 200, 'visita falhou');
    exigir((await call('PUT', '/conteudos/situacao/sobrecarga-sensorial', { token: t, body: { favorito: true, concluido: true } })).status === 200, 'favoritar falhou');
  });
  await passo('Painel', async () => { exigir((await call('GET', '/dashboard', { token: t })).status === 200, 'painel falhou'); });
  await passo('Conect IA: conversa com resposta', async () => {
    const s = await call('GET', '/ai/health');
    if (!s.data.configured) return 'IA não configurada neste Preview (GEMINI_API_KEY ausente) — a tela avisa isso';
    const c = await call('POST', '/chat/conversations', { token: t, body: { title: 'Teste do Preview' } }); exigir(c.status === 201, `conversa: HTTP ${c.status}`);
    const m = await call('POST', `/chat/conversations/${c.data.conversation ? c.data.conversation.id : c.data.id}/messages`, { token: t, body: { content: 'Como montar uma rotina visual para a manhã?' } });
    exigir(m.status === 200 || m.status === 201, `mensagem: HTTP ${m.status} ${JSON.stringify(m.data).slice(0, 120)}`);
    return 'resposta recebida';
  });
  await passo('Exportar meus dados: traz as seções novas', async () => {
    const r = await call('GET', '/users/me/export', { token: t }); exigir(r.status === 200, `HTTP ${r.status}`);
    const faltam = ['mundo_tea_atividades', 'minhas_rotinas', 'comunicador_cartoes', 'conteudos_favoritos_e_progresso', 'favoritos'].filter((k) => !(k in r.data));
    exigir(!faltam.length, 'faltam: ' + faltam.join(', '));
  });
  await passo('Permissões: usuário comum 403 no admin; administrador 200', async () => {
    exigir((await call('GET', '/admin/users', { token: t })).status === 403, 'usuário comum acessou o admin');
    if (tokens.ADMIN) exigir((await call('GET', '/admin/users', { token: tokens.ADMIN })).status === 200, 'admin não acessou');
  });
  await passo('Excluir a conta temporária (apaga tudo dela)', async () => {
    const r = await call('DELETE', '/users/me', { token: t, body: { password: senha, confirm: 'EXCLUIR MINHA CONTA' } });
    exigir(r.status === 200, `HTTP ${r.status}`);
    exigir((await call('POST', '/auth/login', { body: { email, password: senha } })).status === 401, 'login ainda funciona');
  });

  const falhas = resultados.filter(([ok]) => !ok).length;
  console.log(`\n${resultados.length - falhas}/${resultados.length} verificações aprovadas.`);
  process.exit(falhas ? 1 : 0);
})().catch((e) => { console.error('Erro:', e.message); process.exit(1); });
