const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const userModel = require('../models/userModel');
const { tokenForUser } = require('../utils/jwt');
const { sendPasswordReset, mailStatus } = require('../services/mailService');

// O token vai por e-mail; no banco guardamos só o hash (um vazamento do banco não permite redefinir senhas).
const hashToken = (t) => crypto.createHash('sha256').update(String(t)).digest('hex');
// Hash de mentira para gastar o mesmo tempo quando o e-mail não existe (evita descobrir contas pelo tempo de resposta).
const DUMMY_HASH = bcrypt.hashSync(crypto.randomBytes(8).toString('hex'), 10);
const v = require('../utils/validators');
const { isProduction } = require('../config/security');   // NODE_ENV=production OU Vercel

// Devolver o token de redefinição na resposta (sem e-mail) é um atalho SÓ para testes locais. Exige opt-in explícito.
function devResetAllowed() {
  return process.env.ALLOW_DEV_RESET_TOKEN === 'true' && !isProduction();
}

function toPublicUser(user) {
  return { id: user.id, name: user.name, email: user.email, role: user.role, avatarUrl: user.avatar_url, phone: user.phone, birthDate: user.birth_date, bio: user.bio };
}

async function register(req, res, next) {
  try {
    const { name, email, password } = req.body || {};
    if (!name || !email || !password) return res.status(400).json({ error: 'Nome, email e senha são obrigatórios.' });
    const input = v.collect({
      name: v.text(name, 'O nome', { max: 150, required: true }),
      email: v.email(email),
      password: v.password(password, 'A senha'),
    });
    if (input.error) return res.status(400).json({ error: input.error });

    const existing = await userModel.findByEmail(input.value.email);
    if (existing) return res.status(409).json({ error: 'Já existe uma conta com este email.' });

    const passwordHash = await bcrypt.hash(input.value.password, 10);
    const id = await userModel.create({ name: input.value.name, email: input.value.email, passwordHash });
    const user = await userModel.findById(id);
    await require('../models/meModel').startProfile(id).catch(() => {});   // só quem se cadastra agora vê os Primeiros passos
    const token = tokenForUser({ ...user, session_version: 0 });
    res.status(201).json({ token, user: toPublicUser(user) });
  } catch (err) { next(err); }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body || {};
    if (!email || !password || typeof email !== 'string' || typeof password !== 'string') return res.status(400).json({ error: 'Informe email e senha.' });
    // Tamanhos absurdos nunca são credenciais válidas: recusa sem gastar bcrypt.
    if (email.length > 180 || Buffer.byteLength(password) > 72) return res.status(401).json({ error: 'Email ou senha inválidos.' });
    // Trava de produção: as contas de teste públicas (@conecttea.local, senhas conhecidas) nunca entram em um servidor publicado,
    // mesmo que o instalador de teste tenha sido carregado no banco por engano.
    // Vale com NODE_ENV=production OU no Vercel: esquecer NODE_ENV no painel não reabre as contas de teste.
    if (isProduction() && /@conecttea\.local$/i.test(email.trim())) return res.status(401).json({ error: 'Email ou senha inválidos.' });
    const user = await userModel.findByEmail(email.toLowerCase().trim());
    if (!user) { await bcrypt.compare(password, DUMMY_HASH).catch(() => {}); return res.status(401).json({ error: 'Email ou senha inválidos.' }); }
    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) return res.status(401).json({ error: 'Email ou senha inválidos.' });
    const token = tokenForUser(user);   // user vem de SELECT * (inclui session_version depois da migração 007)
    res.json({ token, user: toPublicUser(user) });
  } catch (err) { next(err); }
}

async function me(req, res, next) {
  try {
    const user = await userModel.findById(req.user.id);
    if (!user) return res.status(404).json({ error: 'Usuário não encontrado.' });
    res.json({ user: toPublicUser(user) });
  } catch (err) { next(err); }
}

async function forgotPassword(req, res, next) {
  try {
    const { email } = req.body || {};
    if (typeof email !== 'string' || email.length > 180) return res.status(400).json({ error: 'Informe um email válido.' });
    const user = await userModel.findByEmail(email.toLowerCase().trim());
    const generic = { mailConfigured: mailStatus().configured, message: 'Se este email estiver cadastrado, você receberá instruções de recuperação em instantes.' };
    if (!user) return res.json(generic);
    const token = crypto.randomBytes(32).toString('hex');
    const expires = new Date(Date.now() + 1000 * 60 * 30);
    await userModel.setResetToken(user.id, hashToken(token), expires);
    const sent = await sendPasswordReset({ to: user.email, name: user.name, token });
    if (!sent.sent) console.warn(`✉️ E-mail de recuperação NÃO enviado (${sent.reason}${sent.status ? ' HTTP ' + sent.status : ''}${sent.detail ? ': ' + sent.detail : ''}). Configure RESEND_API_KEY, MAIL_FROM e APP_URL.`);
    // O token só volta na resposta em testes LOCAIS, e só se TODAS as condições valerem: ALLOW_DEV_RESET_TOKEN=true,
    // fora de produção, fora do Vercel e o e-mail não ter sido enviado. Esquecer NODE_ENV não abre mais essa porta.
    res.json({ ...generic, devToken: devResetAllowed() && !sent.sent ? token : undefined });
  } catch (err) { next(err); }
}

async function resetPassword(req, res, next) {
  try {
    const { token, password } = req.body || {};
    if (!token || !password) return res.status(400).json({ error: 'Token e nova senha são obrigatórios.' });
    if (typeof token !== 'string' || token.length > 128) return res.status(400).json({ error: 'Token inválido ou expirado.' });
    const checked = v.password(password, 'A senha');
    if (checked.error) return res.status(400).json({ error: checked.error });
    const user = await userModel.findByResetToken(hashToken(token));
    if (!user) return res.status(400).json({ error: 'Token inválido ou expirado.' });
    const passwordHash = await bcrypt.hash(password, 10);
    await userModel.updatePassword(user.id, passwordHash);
    await userModel.clearResetToken(user.id);
    await userModel.bumpSessionVersion(user.id);   // encerra todas as sessões abertas com a senha antiga
    res.json({ message: 'Senha redefinida com sucesso. Você já pode fazer login.' });
  } catch (err) { next(err); }
}

module.exports = { register, login, me, forgotPassword, resetPassword };
