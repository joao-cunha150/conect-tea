// Limitador de requisições em memória (sem dependências externas).
//
// LIMITAÇÃO CONHECIDA: o contador vive na memória de cada instância. No Vercel (serverless)
// instâncias diferentes não compartilham contagem, então o limite efetivo pode ser maior sob
// tráfego distribuído. Ele continua barrando tentativas rápidas e repetidas (o ataque comum);
// para proteção total use um armazenamento compartilhado (ex.: Upstash/Redis ou tabela no MySQL).
const stores = new Map();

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

/**
 * rateLimit({ name, windowMs, max, key, message, skipSuccessful })
 *  - key(req): texto extra para compor a chave além do IP (ex.: e-mail). Se devolver null, só IP.
 *  - skipSuccessful: respostas < 400 NÃO consomem a cota (útil para login).
 */
function rateLimit({ name, windowMs, max, key, message, skipSuccessful = false, withIp = true }) {
  const store = getStore(name);
  return function limiter(req, res, next) {
    const now = Date.now();
    prune(store, now);
    const extra = key ? key(req) : null;
    // withIp:false -> a chave é só o `key` (ex.: id do usuário logado), sem depender do IP.
    const id = extra ? (withIp ? `${clientIp(req)}|${extra}` : extra) : clientIp(req);
    let b = store.get(id);
    if (!b || b.resetAt <= now) { b = { count: 0, resetAt: now + windowMs }; store.set(id, b); }

    if (b.count >= max) {
      const retry = Math.max(1, Math.ceil((b.resetAt - now) / 1000));
      res.set('Retry-After', String(retry));
      return res.status(429).json({ error: message || 'Muitas tentativas. Aguarde um pouco e tente novamente.', retryAfterSeconds: retry });
    }
    b.count += 1;
    res.set('RateLimit-Limit', String(max));
    res.set('RateLimit-Remaining', String(Math.max(0, max - b.count)));
    if (skipSuccessful) res.on('finish', () => { if (res.statusCode < 400 && b.count > 0) b.count -= 1; });
    next();
  };
}

const emailKey = (req) => String(req.body?.email || '').toLowerCase().trim().slice(0, 180) || null;
const MIN = 60 * 1000;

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
};

module.exports = { rateLimit, limiters, clientIp };
