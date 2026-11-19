const { verifyToken } = require('../utils/jwt');
const userModel = require('../models/userModel');

function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Token de acesso não informado.' });
  try {
    req.user = verifyToken(token);
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Token inválido ou expirado.' });
  }
}

function optionalAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (token) {
    try { req.user = verifyToken(token); } catch (err) { /* segue sem usuário */ }
  }
  next();
}

// O papel NUNCA é lido do token (ele pode estar desatualizado por até JWT_EXPIRES_IN):
// consultamos o banco a cada requisição protegida por papel. Assim, rebaixar ou excluir
// um usuário tem efeito imediato, mesmo que ele ainda tenha um token válido.
function requireRole(...roles) {
  return async (req, res, next) => {
    if (!req.user) return res.status(401).json({ error: 'Token de acesso não informado.' });
    try {
      const current = await userModel.findById(req.user.id);
      if (!current) return res.status(401).json({ error: 'Conta não encontrada. Faça login novamente.' });
      req.user.role = current.role;
      if (!roles.includes(current.role)) {
        return res.status(403).json({ error: 'Você não tem permissão para acessar este recurso.' });
      }
      next();
    } catch (err) { next(err); }
  };
}

module.exports = { requireAuth, requireRole, optionalAuth };
