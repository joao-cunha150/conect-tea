const bcrypt = require('bcryptjs');
const userModel = require('../models/userModel');
const settingsModel = require('../models/settingsModel');
const v = require('../utils/validators');

async function updateProfile(req, res, next) {
  try {
    const body = v.isPlainObject(req.body) ? req.body : {};
    if (!body.name) return res.status(400).json({ error: 'Nome é obrigatório.' });
    const birth = body.birthDate === undefined || body.birthDate === null || body.birthDate === '' ? { value: null }
      : (typeof body.birthDate === 'string' && /^[0-9]{4}-[0-9]{2}-[0-9]{2}/.test(body.birthDate) && !Number.isNaN(Date.parse(body.birthDate.slice(0, 10)))
        ? { value: body.birthDate.slice(0, 10) } : { error: 'Data de nascimento inválida.' });
    const input = v.collect({
      name: v.text(body.name, 'O nome', { max: 150, required: true }),
      phone: v.text(body.phone, 'O telefone', { max: 30 }),
      birthDate: birth,
      bio: v.text(body.bio, 'A bio', { max: 280 }),
      avatarUrl: v.text(body.avatarUrl, 'A foto', { max: 500000 }),
    });
    if (input.error) return res.status(400).json({ error: input.error });
    await userModel.updateProfile(req.user.id, input.value);
    const user = await userModel.findById(req.user.id);
    res.json({ user: { id: user.id, name: user.name, email: user.email, role: user.role, avatarUrl: user.avatar_url, phone: user.phone, birthDate: user.birth_date, bio: user.bio } });
  } catch (err) { next(err); }
}

async function changePassword(req, res, next) {
  try {
    const { currentPassword, newPassword } = req.body || {};
    if (!currentPassword || !newPassword || typeof currentPassword !== 'string') return res.status(400).json({ error: 'Informe a senha atual e a nova senha.' });
    const checked = v.password(newPassword, 'A nova senha');
    if (checked.error) return res.status(400).json({ error: checked.error });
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
    const body = v.isPlainObject(req.body) ? req.body : {};
    // theme/fontScale são ENUM no banco: valores fora da lista causariam erro 500.
    if (body.theme !== undefined && v.oneOf(body.theme, 'Tema', ['light', 'dark', 'system']).error) return res.status(400).json({ error: 'Tema inválido.' });
    if (body.fontScale !== undefined && v.oneOf(body.fontScale, 'Tamanho', ['normal', 'large', 'xlarge']).error) return res.status(400).json({ error: 'Tamanho de fonte inválido.' });
    for (const key of ['internalNotifications', 'highContrast']) {
      if (body[key] !== undefined && typeof body[key] !== 'boolean') return res.status(400).json({ error: 'Valor de preferência inválido.' });
    }
    await settingsModel.update(req.user.id, body);
    res.json({ settings: await settingsModel.get(req.user.id) });
  } catch (err) { next(err); }
}

module.exports = { updateProfile, changePassword, getSettings, updateSettings };
