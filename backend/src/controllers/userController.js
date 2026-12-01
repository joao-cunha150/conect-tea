const bcrypt = require('bcryptjs');
const userModel = require('../models/userModel');
const settingsModel = require('../models/settingsModel');
const v = require('../utils/validators');
const { tokenForUser } = require('../utils/jwt');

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
      avatarUrl: v.avatar(body.avatarUrl),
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
    if (Buffer.byteLength(currentPassword) > 72) return res.status(401).json({ error: 'Senha atual incorreta.' });
    const fullUser = await userModel.findByEmail(req.user.email);
    if (!fullUser) return res.status(401).json({ error: 'Conta não encontrada. Faça login novamente.' });
    const valid = await bcrypt.compare(currentPassword, fullUser.password_hash);
    if (!valid) return res.status(401).json({ error: 'Senha atual incorreta.' });
    const passwordHash = await bcrypt.hash(newPassword, 10);
    await userModel.updatePassword(req.user.id, passwordHash);
    // Encerra as outras sessões (tokens antigos) e devolve um token novo para esta continuar ativa.
    const sv = await userModel.bumpSessionVersion(req.user.id);
    const body = { message: 'Senha alterada com sucesso.', otherSessionsEnded: sv !== null };
    if (sv !== null) body.token = tokenForUser({ ...fullUser, session_version: sv });
    res.json(body);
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

// ---------- Meus dados (LGPD) ----------
const accountModel = require('../models/accountModel');
const CONFIRMACAO_EXCLUSAO = 'EXCLUIR MINHA CONTA';

// GET /api/users/me/export — todos os dados da própria conta, em JSON, como arquivo para baixar.
async function exportData(req, res, next) {
  try {
    const dados = await accountModel.exportUser(req.user.id);
    if (!dados) return res.status(404).json({ error: 'Conta não encontrada.' });
    const hoje = new Date().toISOString().slice(0, 10);
    res.set('Content-Disposition', `attachment; filename="conect-tea-meus-dados-${hoje}.json"`);
    res.json({
      sobre_este_arquivo: {
        gerado_em: new Date().toISOString(),
        descricao: 'Cópia dos dados da sua conta guardados no servidor do Conect TEA. Não inclui sua senha (o servidor só guarda uma versão embaralhada dela, que não pode ser revertida).',
        observacao: 'Dados que as ferramentas guardam só neste navegador (ex.: Como estou, cartões próprios, kit de apoio) não ficam no servidor; quando você exporta pelo site, eles vêm na seção "dados_deste_navegador".',
      },
      ...dados,
    });
  } catch (err) { next(err); }
}

// DELETE /api/users/me — exclui a própria conta. Exige a senha atual e a frase de confirmação.
// Todas as sessões deixam de valer na hora (a conta não existe mais; o middleware recusa o token).
async function deleteAccount(req, res, next) {
  try {
    const b = req.body && typeof req.body === 'object' ? req.body : {};
    if (typeof b.password !== 'string' || !b.password) return res.status(400).json({ error: 'Informe sua senha atual para confirmar.' });
    if (b.confirm !== CONFIRMACAO_EXCLUSAO) return res.status(400).json({ error: `Para confirmar, digite exatamente: ${CONFIRMACAO_EXCLUSAO}` });
    if (Buffer.byteLength(b.password) > 72) return res.status(401).json({ error: 'Senha incorreta.' });
    const conta = await userModel.findByEmail(req.user.email);
    if (!conta || Number(conta.id) !== Number(req.user.id)) return res.status(401).json({ error: 'Conta não encontrada. Faça login novamente.' });
    if (!(await bcrypt.compare(b.password, conta.password_hash))) return res.status(401).json({ error: 'Senha incorreta.' });
    if (conta.role === 'admin' && (await userModel.countByRole('admin')) <= 1) {
      return res.status(409).json({ error: 'Você é o único administrador. Antes de excluir sua conta, dê o papel de administrador a outra pessoa.' });
    }
    await accountModel.deleteUser(conta.id);
    res.json({ deleted: true, message: 'Sua conta e os dados guardados no servidor foram excluídos.' });
  } catch (err) { next(err); }
}

module.exports = { updateProfile, changePassword, getSettings, updateSettings, exportData, deleteAccount, CONFIRMACAO_EXCLUSAO };
