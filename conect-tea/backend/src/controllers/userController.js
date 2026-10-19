const bcrypt = require('bcryptjs');
const userModel = require('../models/userModel');
const settingsModel = require('../models/settingsModel');

async function updateProfile(req, res, next) {
  try {
    const { name, avatarUrl, phone, birthDate, bio } = req.body;
    if (!name) return res.status(400).json({ error: 'Nome é obrigatório.' });
    await userModel.updateProfile(req.user.id, { name, avatarUrl, phone, birthDate, bio });
    const user = await userModel.findById(req.user.id);
    res.json({ user: { id: user.id, name: user.name, email: user.email, role: user.role, avatarUrl: user.avatar_url, phone: user.phone, birthDate: user.birth_date, bio: user.bio } });
  } catch (err) { next(err); }
}

async function changePassword(req, res, next) {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) return res.status(400).json({ error: 'Informe a senha atual e a nova senha.' });
    if (newPassword.length < 6) return res.status(400).json({ error: 'A nova senha deve ter pelo menos 6 caracteres.' });
    const fullUser = await userModel.findByEmail(req.user.email);
    const valid = await bcrypt.compare(currentPassword, fullUser.password_hash);
    if (!valid) return res.status(401).json({ error: 'Senha atual incorreta.' });
    const passwordHash = await bcrypt.hash(newPassword, 10);
    await userModel.updatePassword(req.user.id, passwordHash);
    res.json({ message: 'Senha alterada com sucesso.' });
  } catch (err) { next(err); }
}

async function getSettings(req, res, next) {
  try { res.json({ settings: await settingsModel.get(req.user.id) }); } catch (err) { next(err); }
}
async function updateSettings(req, res, next) {
  try {
    await settingsModel.update(req.user.id, req.body);
    res.json({ settings: await settingsModel.get(req.user.id) });
  } catch (err) { next(err); }
}

module.exports = { updateProfile, changePassword, getSettings, updateSettings };
