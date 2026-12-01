const { verifyToken } = require('../utils/jwt');
const userModel = require('../models/userModel');

function bearer(req) {
  const header = req.headers.authorization || '';
  return header.startsWith('Bearer ') ? header.slice(7) : null;
}

// Confere o token E o estado atual da conta no banco:
//  - conta excluída -> sessão recusada;
//  - senha trocada depois da emissão do token (session_version diferente) -> sessão recusada;
//  - papel (role) e dados vêm SEMPRE do banco, nunca do token (que pode estar desatualizado por até JWT_EXPIRES_IN).
// Devolve { user } ou { status, error }.
async function resolveSession(token) {
  let payload;
  try { payload = verifyToken(token); } catch (err) { return { status: 401, error: 'Token inválido ou expirado.' }; }
  const current = await userModel.findSession(payload.id);
  if (!current) return { status: 401, error: 'Conta não encontrada. Faça login novamente.' };
  // Tokens emitidos antes da migração 007 não têm "sv": valem como versão 0 (a versão inicial de todas as contas).
  if (current.session_version !== null && (Number(payload.sv) || 0) !== current.session_version) {
    return { status: 401, error: 'Sua sessão foi encerrada porque a senha foi alterada. Entre novamente.' };
  }
  return { user: { id: current.id, name: current.name, email: current.email, role: current.role, sv: current.session_version || 0 } };
}

async function requireAuth(req, res, next) {
  const token = bearer(req);
  if (!token) return res.status(401).json({ error: 'Token de acesso não informado.' });
  try {
    const r = await resolveSession(token);
    if (r.error) return res.status(r.status).json({ error: r.error });
    req.user = r.user;
    next();
  } catch (err) {
    // Banco fora do ar não é "sessão expirada": responde 503 para o site não deslogar a pessoa.
    console.error('Falha ao validar a sessão:', err.message);
    res.status(503).json({ error: 'Serviço temporariamente indisponível. Tente novamente em instantes.' });
  }
}

async function optionalAuth(req, res, next) {
  const token = bearer(req);
  if (token) {
    try { const r = await resolveSession(token); if (r.user) req.user = r.user; } catch (err) { /* segue sem usuário */ }
  }
  next();
}

// O papel já foi lido do banco em requireAuth (rebaixar ou excluir alguém tem efeito imediato).
function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ error: 'Token de acesso não informado.' });
    if (!roles.includes(req.user.role)) return res.status(403).json({ error: 'Você não tem permissão para acessar este recurso.' });
    next();
  };
}

module.exports = { requireAuth, requireRole, optionalAuth };
