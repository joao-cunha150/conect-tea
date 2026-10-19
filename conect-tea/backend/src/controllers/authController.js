const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const userModel = require('../models/userModel');
const { signToken } = require('../utils/jwt');

function toPublicUser(user) {
  return { id: user.id, name: user.name, email: user.email, role: user.role, avatarUrl: user.avatar_url, phone: user.phone, birthDate: user.birth_date, bio: user.bio };
}

async function register(req, res, next) {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) return res.status(400).json({ error: 'Nome, email e senha são obrigatórios.' });
    if (password.length < 6) return res.status(400).json({ error: 'A senha deve ter pelo menos 6 caracteres.' });

    const existing = await userModel.findByEmail(email.toLowerCase().trim());
    if (existing) return res.status(409).json({ error: 'Já existe uma conta com este email.' });

    const passwordHash = await bcrypt.hash(password, 10);
    const id = await userModel.create({ name: name.trim(), email: email.toLowerCase().trim(), passwordHash });
    const user = await userModel.findById(id);
    const token = signToken({ id: user.id, name: user.name, email: user.email, role: user.role });
    res.status(201).json({ token, user: toPublicUser(user) });
  } catch (err) { next(err); }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Informe email e senha.' });
    const user = await userModel.findByEmail(email.toLowerCase().trim());
    if (!user) return res.status(401).json({ error: 'Email ou senha inválidos.' });
    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) return res.status(401).json({ error: 'Email ou senha inválidos.' });
    const token = signToken({ id: user.id, name: user.name, email: user.email, role: user.role });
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
    const { email } = req.body;
    const user = await userModel.findByEmail((email || '').toLowerCase().trim());
    const generic = { message: 'Se este email estiver cadastrado, você receberá instruções de recuperação em instantes.' };
    if (!user) return res.json(generic);
    const token = crypto.randomBytes(32).toString('hex');
    const expires = new Date(Date.now() + 1000 * 60 * 30);
    await userModel.setResetToken(user.id, token, expires);
    console.log(`🔑 Token de redefinição para ${user.email}: ${token}`);
    res.json({ ...generic, devToken: process.env.NODE_ENV !== 'production' ? token : undefined });
  } catch (err) { next(err); }
}

async function resetPassword(req, res, next) {
  try {
    const { token, password } = req.body;
    if (!token || !password) return res.status(400).json({ error: 'Token e nova senha são obrigatórios.' });
    if (password.length < 6) return res.status(400).json({ error: 'A senha deve ter pelo menos 6 caracteres.' });
    const user = await userModel.findByResetToken(token);
    if (!user) return res.status(400).json({ error: 'Token inválido ou expirado.' });
    const passwordHash = await bcrypt.hash(password, 10);
    await userModel.updatePassword(user.id, passwordHash);
    await userModel.clearResetToken(user.id);
    res.json({ message: 'Senha redefinida com sucesso. Você já pode fazer login.' });
  } catch (err) { next(err); }
}

module.exports = { register, login, me, forgotPassword, resetPassword };
