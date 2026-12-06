// Limitador de requisições (sem dependências externas).
//
// Dois armazenamentos:
//  - "mysql": contagem compartilhada na tabela rate_limits (migração 007). É o que vale no Vercel, onde cada
//    instância serverless tem a própria memória e um contador em memória seria fácil de contornar.
//    Ligado automaticamente no Vercel; em outro servidor use RATE_LIMIT_STORE=mysql.
//  - "memory": contador em memória (uso local e reserva). Se a tabela ainda não existir ou o banco falhar,
//    o limitador cai para a memória em vez de derrubar a API (fail-safe: continua limitando por instância).
// As chaves são gravadas como hash SHA-256 (o banco não guarda e-mails nem IPs em texto).
const crypto = require('crypto');

const stores = new Map();
const MIN = 60 * 1000;

function getStore(name) {
  if (!stores.has(name)) stores.set(name, new Map());
  return stores.get(name);
}

function prune(store, now) {
  if (store.size < 5000) return;                       // evita crescer sem limite
  for (const [k, v] of store) if (v.resetAt <= now) store.delete(k);
  if (store.size >= 5000) store.clear();               // último recurso contra exaustão de memória
}

function clientIp(req) {
  return String(req.ip || req.socket?.remoteAddress || 'desconhecido');
}

// ---------- folga SÓ para a bateria de testes local ----------
// Os testes fazem dezenas de logins e cadastros seguidos do mesmo computador (127.0.0.1), e os tetos POR IP
// (30 logins / 15 min, 10 cadastros / hora) barravam o `npm test` completo. A folga multiplica APENAS esses tetos
// por IP, e só vale quando TODAS as condições abaixo são verdadeiras ao mesmo tempo:
//   LIMITES_TESTE_LOCAL=true · SOMENTE_BANCO_LOCAL=true (o servidor recusa banco que não seja local) ·
//   NODE_ENV diferente de production · fora do Vercel · TRUST_PROXY não definido (o IP não pode ser forjado
//   por cabeçalho) · requisição vinda do próprio computador (loopback).
// Os limites POR CONTA (5 senhas erradas, recuperação de senha, IA, exportação…) nunca mudam.
const LOOPBACK = /^(127\.\d+\.\d+\.\d+|::1|::ffff:127\.\d+\.\d+\.\d+)$/;
function folgaDeTesteAtiva(env = process.env) {
  return env.LIMITES_TESTE_LOCAL === 'true' && env.SOMENTE_BANCO_LOCAL === 'true' && env.NODE_ENV !== 'production'
    && !env.VERCEL && env.TRUST_PROXY === undefined;
}
const FOLGA_TESTE = 100;
function maxEfetivo(max, porIp, ip, env = process.env) {
  return porIp && LOOPBACK.test(ip) && folgaDeTesteAtiva(env) ? max * FOLGA_TESTE : max;
}
if (folgaDeTesteAtiva()) console.warn('[rate-limit] LIMITES_TESTE_LOCAL ativo: tetos por IP x100 só para 127.0.0.1 (uso exclusivo em testes locais).');

function storeMode() {
  const forced = String(process.env.RATE_LIMIT_STORE || '').toLowerCase();
  if (forced === 'mysql' || forced === 'memory') return forced;
  return process.env.VERCEL ? 'mysql' : 'memory';
}

// ---------- armazenamento MySQL ----------
let mysqlState = { ok: null, retryAt: 0, warned: false };
const pool = () => require('../config/db').pool;   // carregado só quando necessário

function mysqlAvailable() {
  return mysqlState.ok !== false || Date.now() >= mysqlState.retryAt;
}
function mysqlFailed(err) {
  mysqlState = { ok: false, retryAt: Date.now() + MIN, warned: mysqlState.warned };
  if (!mysqlState.warned) {
    mysqlState.warned = true;
    const missing = err && (err.code === 'ER_NO_SUCH_TABLE' || err.errno === 1146);
    console.warn(`⚠️ Limite de requisições usando memória (${missing ? 'falta aplicar a migração 007-seguranca-sessoes-limites.sql' : 'falha no banco: ' + (err && err.message)}).`);
  }
}

// Incrementa a contagem da chave e devolve { hits, resetAt }. Uma única instrução atômica decide se a janela reinicia.
async function mysqlHit(key, windowMs, now) {
  const resetAt = now + windowMs;
  await pool().execute(
    `INSERT INTO rate_limits (k, hits, reset_at) VALUES (?, 1, ?)
     ON DUPLICATE KEY UPDATE hits = IF(reset_at <= ?, 1, hits + 1), reset_at = IF(reset_at <= ?, ?, reset_at)`,
    [key, resetAt, now, now, resetAt]);
  const [rows] = await pool().execute('SELECT hits, reset_at FROM rate_limits WHERE k = ?', [key]);
  if (Math.random() < 0.005) {   // limpeza ocasional de janelas vencidas há mais de 1 dia
    pool().execute('DELETE FROM rate_limits WHERE reset_at < ? LIMIT 500', [now - 24 * 60 * MIN]).catch(() => {});
  }
  mysqlState.ok = true;
  return { hits: Number(rows[0].hits), resetAt: Number(rows[0].reset_at) };
}
function mysqlRefund(key) {
  pool().execute('UPDATE rate_limits SET hits = IF(hits > 0, hits - 1, 0) WHERE k = ?', [key]).catch(() => {});
}

function memoryHit(store, id, windowMs, now) {
  prune(store, now);
  let b = store.get(id);
  if (!b || b.resetAt <= now) { b = { count: 0, resetAt: now + windowMs }; store.set(id, b); }
  b.count += 1;
  return { hits: b.count, resetAt: b.resetAt, refund: () => { if (b.count > 0) b.count -= 1; } };
}

/**
 * rateLimit({ name, windowMs, max, key, message, skipSuccessful })
 *  - key(req): texto extra para compor a chave além do IP (ex.: e-mail). Se devolver null, só IP.
 *  - skipSuccessful: respostas < 400 NÃO consomem a cota (útil para login).
 */
function rateLimit({ name, windowMs, max, key, message, skipSuccessful = false, withIp = true }) {
  const store = getStore(name);
  const soPorIp = !key && withIp;   // limitador configurado só por IP (login-ip, cadastro, recuperar-ip, redefinir)
  return async function limiter(req, res, next) {
    const now = Date.now();
    const extra = key ? key(req) : null;
    // withIp:false -> a chave é só o `key` (ex.: id do usuário logado), sem depender do IP.
    const id = extra ? (withIp ? `${clientIp(req)}|${extra}` : extra) : clientIp(req);

    let hit;
    if (storeMode() === 'mysql' && mysqlAvailable()) {
      const hashed = crypto.createHash('sha256').update(`${name}|${id}`).digest('hex');
      try { hit = await mysqlHit(hashed, windowMs, now); hit.refund = () => mysqlRefund(hashed); }
      catch (err) { mysqlFailed(err); }
    }
    if (!hit) hit = memoryHit(store, id, windowMs, now);

    // a folga de teste só se aplica a limitadores cuja chave é SÓ o IP (sem conta/e-mail na chave)
    const limite = maxEfetivo(max, soPorIp, clientIp(req));
    if (hit.hits > limite) {
      hit.refund();   // tentativa barrada não "estica" a contagem
      const retry = Math.max(1, Math.ceil((hit.resetAt - now) / 1000));
      res.set('Retry-After', String(retry));
      return res.status(429).json({ error: message || 'Muitas tentativas. Aguarde um pouco e tente novamente.', retryAfterSeconds: retry });
    }
    res.set('RateLimit-Limit', String(limite));
    res.set('RateLimit-Remaining', String(Math.max(0, limite - hit.hits)));
    if (skipSuccessful) res.on('finish', () => { if (res.statusCode < 400) hit.refund(); });
    next();
  };
}

const emailKey = (req) => String(req.body?.email || '').toLowerCase().trim().slice(0, 180) || null;

const limiters = {
  // Força bruta: poucas FALHAS por e-mail+IP e um teto geral por IP.
  loginPorConta: rateLimit({ name: 'login-conta', windowMs: 15 * MIN, max: 5, key: emailKey, skipSuccessful: true,
    message: 'Muitas tentativas de login para esta conta. Aguarde alguns minutos e tente novamente.' }),
  loginPorIp: rateLimit({ name: 'login-ip', windowMs: 15 * MIN, max: 30,
    message: 'Muitas tentativas de login deste endereço. Aguarde alguns minutos e tente novamente.' }),
  cadastro: rateLimit({ name: 'cadastro', windowMs: 60 * MIN, max: 10,
    message: 'Muitos cadastros deste endereço. Tente novamente mais tarde.' }),
  recuperarPorIp: rateLimit({ name: 'recuperar-ip', windowMs: 60 * MIN, max: 10,
    message: 'Muitos pedidos de recuperação. Tente novamente mais tarde.' }),
  recuperarPorConta: rateLimit({ name: 'recuperar-conta', windowMs: 60 * MIN, max: 3, key: emailKey,
    message: 'Já enviamos pedidos recentes para este e-mail. Tente novamente mais tarde.' }),
  // IA (custo real na cota do Gemini): por usuário logado, por minuto e por dia. Exige req.user (use após requireAuth).
  iaPorMinuto: rateLimit({ name: 'ia-minuto', windowMs: MIN, max: 15, withIp: false, key: (req) => (req.user ? `u${req.user.id}` : null),
    message: 'Muitas mensagens em pouco tempo. Aguarde um minuto e tente novamente.' }),
  iaPorDia: rateLimit({ name: 'ia-dia', windowMs: 24 * 60 * MIN, max: 200, withIp: false, key: (req) => (req.user ? `u${req.user.id}` : null),
    message: 'Você atingiu o limite diário de mensagens com a IA. Tente novamente amanhã.' }),
  redefinir: rateLimit({ name: 'redefinir', windowMs: 15 * MIN, max: 10,
    message: 'Muitas tentativas de redefinição. Aguarde alguns minutos e tente novamente.' }),
  // Exportar os próprios dados: consulta várias tabelas; 10 por hora por conta é mais que suficiente.
  exportarDados: rateLimit({ name: 'exportar-dados', windowMs: 60 * MIN, max: 10, withIp: false, key: (req) => (req.user ? `u${req.user.id}` : null),
    message: 'Você já exportou seus dados várias vezes nesta hora. Tente novamente mais tarde.' }),
  // Troca de senha e exclusão da conta (logado): protege contra adivinhar a senha atual com um token roubado.
  trocarSenha: rateLimit({ name: 'trocar-senha', windowMs: 15 * MIN, max: 10, withIp: false, key: (req) => (req.user ? `u${req.user.id}` : null),
    message: 'Muitas tentativas de troca de senha. Aguarde alguns minutos e tente novamente.' }),
};

module.exports = { rateLimit, limiters, clientIp, storeMode, folgaDeTesteAtiva, maxEfetivo };
