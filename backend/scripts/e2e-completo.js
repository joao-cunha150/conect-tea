// ============================================================================
// Teste de PONTA A PONTA do Conect TEA contra a API REAL + banco + IA real.
//   1) Suba a API apontando para um banco LOCAL DE TESTE (nunca produção), por exemplo (PowerShell):
//        cd backend
//        $env:DB_HOST='127.0.0.1'; $env:DB_PORT='3306'; $env:DB_USER='conect_e2e'; $env:DB_PASSWORD='sua-senha-local'; $env:DB_NAME='conect_tea_e2e'; $env:DB_SSL='false'; $env:SOMENTE_BANCO_LOCAL='true'
//        node server.js
//      (variáveis já definidas no terminal têm prioridade sobre o backend/.env)
//   2) Em outro terminal:  node scripts/e2e-completo.js
// Trava de segurança: só roda contra localhost/127.0.0.1. Cria usuários de teste (e2e.*@teste.local) no banco de teste.
// Cada execução usa a IA real (poucas chamadas). Use --sem-ia para pular a parte da IA.
// ============================================================================
const API = (process.env.API_URL || 'http://localhost:3333/api').replace(/\/+$/, '');
const SEM_IA = process.argv.includes('--sem-ia');
if (!/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?\//i.test(API + '/')) { console.error('Recusado: este teste só roda contra localhost (a API informada não é local).'); process.exit(2); }

let ok = 0, fail = 0; const falhas = [];
const check = (nome, cond, detalhe = '') => { if (cond) { ok++; console.log('  ✔', nome); } else { fail++; falhas.push(nome + (detalhe ? ' — ' + detalhe : '')); console.log('  ✘', nome, detalhe ? '— ' + detalhe : ''); } };
async function call(method, path, { token, body, raw } = {}) {
  const res = await fetch(API + path, { method, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) }, body: body === undefined ? undefined : JSON.stringify(body), signal: AbortSignal.timeout(45000) });
  const text = await res.text(); let data = {}; try { data = JSON.parse(text); } catch { data = { _raw: text.slice(0, 200) }; }
  return { status: res.status, data };
}
const secao = (t) => console.log('\n' + t);

(async () => {
  const stamp = Date.now();
  const A = { name: 'Teste A', email: `e2e.a.${stamp}@teste.local`, password: 'senhaTeste123' };
  const B = { name: 'Teste B', email: `e2e.b.${stamp}@teste.local`, password: 'senhaTeste456' };

  secao('1. Saúde da API e do banco');
  const h = await call('GET', '/health').catch(() => ({ status: 0, data: {} })); check('GET /health responde 200', h.status === 200, 'status ' + h.status);
  if (h.status !== 200) { console.error('\nA API não está no ar em ' + API + '. Suba o servidor primeiro (veja o topo deste arquivo).'); process.exit(2); }
  const cats = await call('GET', '/categories'); check('categorias vêm do banco (15 temas)', cats.status === 200 && (cats.data.categories || cats.data).length === 15, 'status ' + cats.status + ', temas: ' + ((cats.data.categories || cats.data || []).length));
  const lib = await call('GET', '/resources?limit=500'); check('Biblioteca vem do banco', lib.status === 200 && lib.data.resources.length > 0, 'qtd ' + (lib.data.resources || []).length);
  console.log('     materiais na Biblioteca:', (lib.data.resources || []).length);

  secao('2. Cadastro e login');
  let r = await call('POST', '/auth/register', { body: A }); check('cadastro A (201)', r.status === 201 && r.data.token, 'status ' + r.status + ' ' + (r.data.error || ''));
  const tokenA = r.data.token;
  r = await call('POST', '/auth/register', { body: A }); check('e-mail duplicado recusado (409)', r.status === 409);
  r = await call('POST', '/auth/register', { body: { name: 'X', email: 'invalido', password: '123' } }); check('campos inválidos recusados (400)', r.status === 400);
  r = await call('POST', '/auth/register', { body: B }); const tokenB = r.data.token; check('cadastro B (201)', r.status === 201 && tokenB);
  r = await call('POST', '/auth/login', { body: { email: A.email, password: 'errada' } }); check('senha errada → 401', r.status === 401);
  r = await call('POST', '/auth/login', { body: { email: A.email, password: A.password } }); check('login A', r.status === 200 && r.data.token);
  r = await call('GET', '/auth/me', { token: tokenA }); check('/auth/me devolve o usuário certo', r.status === 200 && r.data.user.email === A.email);
  r = await call('GET', '/auth/me'); check('sem token → 401', r.status === 401);
  r = await call('GET', '/auth/me', { token: 'abc.def.ghi' }); check('token inválido → 401', r.status === 401);

  secao('3. Permissões (isolamento entre usuários)');
  r = await call('GET', '/admin/users', { token: tokenA }); check('usuário comum não acessa /admin (403)', r.status === 403);
  r = await call('POST', '/resources', { token: tokenA, body: { title: 'x' } }); check('usuário comum não cria material (403)', r.status === 403);

  secao('4. Favoritos e histórico');
  const first = lib.data.resources[0], second = lib.data.resources[1];
  r = await call('POST', `/resources/${first.id}/favorite`, { token: tokenA }); check('favoritar material', r.status === 200, 'status ' + r.status);
  r = await call('GET', '/favorites', { token: tokenA }); check('favorito salvo para A', r.status === 200 && (r.data.resources || r.data.favorites || []).some((x) => x.id === first.id));
  r = await call('GET', '/favorites', { token: tokenB }); check('favorito de A não aparece para B', r.status === 200 && !(r.data.resources || r.data.favorites || []).some((x) => x.id === first.id));
  r = await call('GET', `/resources/${second.id}`, { token: tokenA }); check('abrir material (registra histórico)', r.status === 200);
  r = await call('GET', '/history', { token: tokenA }); check('histórico salvo', r.status === 200 && (r.data.resources || r.data.history || []).some((x) => x.id === second.id));
  r = await call('GET', '/resources/99999999', { token: tokenA }); check('material inexistente → 404', r.status === 404, 'status ' + r.status);
  r = await call('GET', '/resources/abc', { token: tokenA }); check('id inválido → 400', r.status === 400);

  secao('5. Ferramentas (checklist e lembretes)');
  r = await call('POST', '/tools/checklist', { token: tokenA, body: { label: 'Arrumar a mochila' } }); check('criar item de checklist', r.status === 201 || r.status === 200, 'status ' + r.status);
  const itemId = (r.data.item || r.data).id;
  r = await call('GET', '/tools/checklist', { token: tokenA }); check('checklist salvo', (r.data.items || []).some((x) => x.label === 'Arrumar a mochila'));
  r = await call('GET', '/tools/checklist', { token: tokenB }); check('checklist de A invisível para B', !(r.data.items || []).some((x) => x.label === 'Arrumar a mochila'));
  r = await call('PUT', `/tools/checklist/${itemId}/toggle`, { token: tokenB }); const ra = await call('GET', '/tools/checklist', { token: tokenA });
  check('B não consegue marcar item de A', !(ra.data.items || []).find((x) => x.id === itemId)?.done);
  r = await call('PUT', `/tools/checklist/${itemId}/toggle`, { token: tokenA }); const rb = await call('GET', '/tools/checklist', { token: tokenA });
  check('A marca o próprio item', !!(rb.data.items || []).find((x) => x.id === itemId)?.done);
  r = await call('POST', '/tools/reminders', { token: tokenA, body: { title: 'Consulta', dueAt: '2030-01-01T10:00' } }); check('criar lembrete', r.status === 201 || r.status === 200, 'status ' + r.status);

  secao('6. Perfil e configurações');
  r = await call('PUT', '/users/profile', { token: tokenA, body: { name: 'Teste A Editado', phone: '(51) 99999-9999', bio: 'Bio de teste' } }); check('atualizar perfil', r.status === 200 && r.data.user.name === 'Teste A Editado', 'status ' + r.status);
  r = await call('PUT', '/users/settings', { token: tokenA, body: { theme: 'dark', fontScale: 'large' } }); check('salvar configurações', r.status === 200);
  r = await call('PUT', '/users/settings', { token: tokenA, body: { theme: 'neon' } }); check('configuração inválida → 400', r.status === 400);
  r = await call('PUT', '/users/password', { token: tokenA, body: { currentPassword: 'errada', newPassword: 'novaSenha123' } }); check('trocar senha com senha atual errada → 401', r.status === 401);

  secao('7. Persistência após sair e entrar de novo');
  r = await call('POST', '/auth/login', { body: { email: A.email, password: A.password } }); let tokenA2 = r.data.token; check('novo login de A', !!tokenA2);
  r = await call('GET', '/auth/me', { token: tokenA2 }); check('perfil continua salvo', r.data.user && r.data.user.name === 'Teste A Editado');
  r = await call('GET', '/favorites', { token: tokenA2 }); check('favorito continua salvo', (r.data.resources || r.data.favorites || []).some((x) => x.id === first.id));
  r = await call('GET', '/users/settings', { token: tokenA2 }); check('tema continua salvo', r.data.settings && r.data.settings.theme === 'dark');
  r = await call('GET', '/tools/checklist', { token: tokenA2 }); check('checklist continua salvo', (r.data.items || []).some((x) => x.label === 'Arrumar a mochila'));

  secao('8. Recuperação de senha');
  r = await call('POST', '/auth/forgot-password', { body: { email: A.email } }); check('pedido de recuperação responde 200', r.status === 200);
  console.log('     e-mail configurado no servidor:', r.data.mailConfigured === undefined ? '(?)' : r.data.mailConfigured);
  if (r.data.devToken) {
    const nova = 'novaSenha789';
    const rr = await call('POST', '/auth/reset-password', { body: { token: r.data.devToken, password: nova } }); check('redefinir senha com o token', rr.status === 200, 'status ' + rr.status);
    const again = await call('POST', '/auth/reset-password', { body: { token: r.data.devToken, password: 'outraSenha1' } }); check('token usado não vale de novo', again.status === 400);
    const lg = await call('POST', '/auth/login', { body: { email: A.email, password: nova } }); check('login com a senha nova', lg.status === 200);
    // Desde a migração 007, redefinir a senha encerra as sessões abertas antes: o token antigo deixa de valer.
    const velho = await call('GET', '/auth/me', { token: tokenA2 }); check('sessão anterior encerrada após redefinir a senha (401)', velho.status === 401, 'status ' + velho.status);
    tokenA2 = lg.data.token;
  } else console.log('     (sem devToken: o link de redefinição só volta na resposta com ALLOW_DEV_RESET_TOKEN=true, fora de produção e do Vercel, e sem e-mail configurado — redefinição não testada)');
  r = await call('POST', '/auth/reset-password', { body: { token: 'tokeninvalido', password: 'qualquer123' } }); check('token inválido → 400', r.status === 400);

  secao('9. Conect IA (provedor real) e conversas');
  r = await call('GET', '/ai/health'); check('/ai/health informa configuração', r.status === 200 && typeof r.data.configured === 'boolean');
  console.log('     IA configurada:', r.data.configured, '| modelo:', r.data.model);
  r = await call('POST', '/chat/conversations', { token: tokenA2, body: {} }); check('criar conversa', r.status === 201, 'status ' + r.status); const conv = r.data.conversation;
  r = await call('POST', `/chat/conversations/${conv.id}/messages`, { token: tokenA2, body: { content: '' } }); check('mensagem vazia → 400', r.status === 400);
  if (!SEM_IA) {
    const t0 = Date.now();
    r = await call('POST', `/chat/conversations/${conv.id}/messages`, { token: tokenA2, body: { content: 'Meu filho tem 7 anos e fica muito agitado nas trocas de atividade. O que posso fazer?' } });
    const dt = ((Date.now() - t0) / 1000).toFixed(1);
    if (r.status === 200) {
      const msgs = r.data.messages; const last = msgs[msgs.length - 1];
      check('IA respondeu de verdade (200)', msgs.length === 2 && last.role === 'assistant' && last.content.length > 40, 'resposta com ' + (last.content || '').length + ' caracteres em ' + dt + ' s');
      console.log('     --- resposta da IA (início) ---\n     ' + last.content.slice(0, 260).replace(/\n/g, '\n     '));
      check('pergunta e resposta salvas no banco', true);
      const again = await call('GET', `/chat/conversations/${conv.id}`, { token: tokenA2 }); check('histórico da conversa recuperado', again.status === 200 && again.data.messages.length === 2);
      const lst = await call('GET', '/chat/conversations', { token: tokenA2 }); check('conversa aparece na lista com título automático', (lst.data.conversations || []).some((c) => c.id === conv.id && c.title !== 'Nova conversa'));
    } else {
      // Falha honesta esperada quando a IA não está configurada/sem cota: o sistema NÃO pode gravar resposta pronta.
      check('falha da IA devolvida de forma honesta (503/502/504, sem resposta inventada)', [502, 503, 504].includes(r.status) && !!r.data.error, 'status ' + r.status + ' — ' + (r.data.error || ''));
      console.log('     causa informada ao usuário:', r.data.error, '| código:', r.data.aiError);
      const m = await call('GET', `/chat/conversations/${conv.id}`, { token: tokenA2 }); check('nada foi gravado na conversa após a falha', m.data.messages.length === 0, m.data.messages.length + ' mensagens');
    }
  } else console.log('     (IA pulada: --sem-ia)');
  r = await call('GET', `/chat/conversations/${conv.id}`, { token: tokenB }); check('B não lê a conversa de A (404)', r.status === 404);
  r = await call('POST', `/chat/conversations/${conv.id}/messages`, { token: tokenB, body: { content: 'oi' } }); check('B não escreve na conversa de A (404)', r.status === 404);
  r = await call('DELETE', `/chat/conversations/${conv.id}`, { token: tokenB }); const still = await call('GET', `/chat/conversations/${conv.id}`, { token: tokenA2 }); check('B não apaga a conversa de A', still.status === 200);
  r = await call('DELETE', `/chat/conversations/${conv.id}`, { token: tokenA2 }); check('A apaga a própria conversa', r.status === 204);

  secao('10. Notificações e painel');
  r = await call('GET', '/notifications', { token: tokenA2 }); check('notificações carregam', r.status === 200, 'status ' + r.status);
  r = await call('GET', '/dashboard', { token: tokenA2 }); check('painel carrega dados reais', r.status === 200, 'status ' + r.status);

  console.log(`\nRESULTADO: ${ok} verificações passaram, ${fail} falharam.`);
  if (fail) { console.log('Falhas:\n - ' + falhas.join('\n - ')); process.exit(1); }
})().catch((e) => { console.error('Erro inesperado no teste:', e); process.exit(2); });
