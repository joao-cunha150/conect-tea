const jwt = require('jsonwebtoken');
const { isProduction } = require('../config/security');   // NODE_ENV=production OU Vercel

// Só recusa valores de EXEMPLO de verdade (como o do .env.example), em qualquer posição do texto.
// Não recusa por começar com "segredo"/"secret": uma frase longa escolhida pelo usuário é válida.
const PLACEHOLDERS = /(troque|change[-_ ]?me|exemplo|example|seu[-_ ]?segredo|your[-_ ]?secret)/i;
let warned = false;

// Falha fechada: sem um JWT_SECRET válido a API não emite nem aceita tokens.
function getSecret() {
  const secret = String(process.env.JWT_SECRET || '').trim();
  if (!secret) throw new Error('JWT_SECRET não definido. Configure uma chave longa e aleatória no .env (ou nas variáveis do Vercel).');
  if (PLACEHOLDERS.test(secret)) {
    throw new Error('JWT_SECRET ainda é um valor de exemplo. Gere uma chave aleatória (ex.: node -e "console.log(require(\'crypto\').randomBytes(48).toString(\'hex\'))").');
  }
  if (secret.length < 32) {
    // Em produção (NODE_ENV=production ou no Vercel, mesmo se NODE_ENV for esquecido) a chave curta é recusada.
    if (isProduction()) throw new Error('JWT_SECRET muito curto: use pelo menos 32 caracteres em produção.');
    if (!warned) { warned = true; console.warn('⚠️ JWT_SECRET tem menos de 32 caracteres. Use uma chave mais longa antes de publicar.'); }
  }
  return secret;
}

function signToken(payload) {
  return jwt.sign(payload, getSecret(), { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
}

// Token de sessão de um usuário. "sv" = versão da sessão (users.session_version): trocar a senha incrementa a
// versão no banco e todos os tokens anteriores deixam de valer (veja middlewares/auth.js).
function tokenForUser(user) {
  return signToken({ id: user.id, name: user.name, email: user.email, role: user.role, sv: Number(user.session_version ?? user.sv) || 0 });
}

function verifyToken(token) {
  return jwt.verify(token, getSecret());
}

module.exports = { signToken, tokenForUser, verifyToken, getSecret };
