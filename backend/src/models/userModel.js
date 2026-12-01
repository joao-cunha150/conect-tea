const { pool } = require('../config/db');

async function create({ name, email, passwordHash }) {
  const [result] = await pool.execute(
    'INSERT INTO users (name, email, password_hash) VALUES (:name, :email, :passwordHash)',
    { name, email, passwordHash }
  );
  await pool.execute('INSERT INTO user_settings (user_id) VALUES (:id)', { id: result.insertId });
  return result.insertId;
}

async function findByEmail(email) {
  const [rows] = await pool.execute('SELECT * FROM users WHERE email = :email LIMIT 1', { email });
  return rows[0] || null;
}

async function findById(id) {
  const [rows] = await pool.execute(
    'SELECT id, name, email, role, avatar_url, phone, birth_date, bio, created_at FROM users WHERE id = :id LIMIT 1',
    { id }
  );
  return rows[0] || null;
}

async function updateProfile(id, { name, avatarUrl, phone, birthDate, bio }) {
  await pool.execute(
    'UPDATE users SET name = :name, avatar_url = :avatarUrl, phone = :phone, birth_date = :birthDate, bio = :bio WHERE id = :id',
    { name, avatarUrl: avatarUrl || null, phone: phone || null, birthDate: birthDate || null, bio: bio || null, id }
  );
}

async function updatePassword(id, passwordHash) {
  await pool.execute('UPDATE users SET password_hash = :passwordHash WHERE id = :id', { passwordHash, id });
}

async function setResetToken(id, token, expires) {
  await pool.execute('UPDATE users SET reset_token = :token, reset_token_expires = :expires WHERE id = :id', { token, expires, id });
}

async function findByResetToken(token) {
  const [rows] = await pool.execute('SELECT * FROM users WHERE reset_token = :token AND reset_token_expires > NOW() LIMIT 1', { token });
  return rows[0] || null;
}

async function clearResetToken(id) {
  await pool.execute('UPDATE users SET reset_token = NULL, reset_token_expires = NULL WHERE id = :id', { id });
}

// Filtros da administração de usuários: busca por nome ou e-mail (contém) e papel exato.
// Os curingas do LIKE (% e _) digitados na busca são tratados como texto comum.
function adminFilter({ search, role } = {}) {
  const where = [], values = [];
  if (search) {
    const like = `%${String(search).replace(/[\\%_]/g, (c) => '\\' + c)}%`;
    where.push('(name LIKE ? OR email LIKE ?)'); values.push(like, like);
  }
  if (role) { where.push('role = ?'); values.push(role); }
  return { sql: where.length ? 'WHERE ' + where.join(' AND ') : '', values };
}

async function listAll({ limit = 50, offset = 0, search, role } = {}) {
  const f = adminFilter({ search, role });
  const [rows] = await pool.query(`SELECT id, name, email, role, created_at FROM users ${f.sql} ORDER BY created_at DESC, id DESC LIMIT ? OFFSET ?`, [...f.values, Number(limit), Number(offset)]);
  return rows;
}

async function countFiltered({ search, role } = {}) {
  const f = adminFilter({ search, role });
  const [rows] = await pool.query(`SELECT COUNT(*) AS total FROM users ${f.sql}`, f.values);
  return Number(rows[0].total);
}

async function count() {
  const [rows] = await pool.execute('SELECT COUNT(*) as total FROM users');
  return rows[0].total;
}

async function updateRole(id, role) {
  await pool.execute('UPDATE users SET role = :role WHERE id = :id', { role, id });
}

async function countByRole(role) {
  const [rows] = await pool.execute('SELECT COUNT(*) AS total FROM users WHERE role = :role', { role });
  return rows[0].total;
}

async function remove(id) {
  await pool.execute('DELETE FROM users WHERE id = :id', { id });
}

// ---------- versão da sessão (invalidar tokens antigos ao trocar a senha) ----------
// A coluna users.session_version vem da migração 007-seguranca-sessoes-limites.sql. Antes dela, o sistema funciona como
// antes (tokens valem até expirar) em vez de quebrar; a checagem é refeita no máximo a cada 60 s.
let sessionColumn = { exists: null, checkedAt: 0 };
const BAD_FIELD = (e) => e && (e.code === 'ER_BAD_FIELD_ERROR' || e.errno === 1054);

async function findSession(id) {
  if (sessionColumn.exists !== false || Date.now() - sessionColumn.checkedAt > 60000) {
    try {
      const [rows] = await pool.execute('SELECT id, name, email, role, session_version FROM users WHERE id = :id LIMIT 1', { id });
      sessionColumn = { exists: true, checkedAt: Date.now() };
      return rows[0] ? { ...rows[0], session_version: Number(rows[0].session_version) || 0 } : null;
    } catch (e) {
      if (!BAD_FIELD(e)) throw e;
      sessionColumn = { exists: false, checkedAt: Date.now() };
    }
  }
  const [rows] = await pool.execute('SELECT id, name, email, role FROM users WHERE id = :id LIMIT 1', { id });
  return rows[0] ? { ...rows[0], session_version: null } : null;   // null = migração ainda não aplicada
}

// Incrementa a versão (derruba todos os tokens emitidos antes). Devolve a nova versão, ou null se a coluna ainda não existe.
async function bumpSessionVersion(id) {
  try {
    await pool.execute('UPDATE users SET session_version = session_version + 1 WHERE id = :id', { id });
    const [rows] = await pool.execute('SELECT session_version FROM users WHERE id = :id', { id });
    sessionColumn = { exists: true, checkedAt: Date.now() };
    return rows[0] ? Number(rows[0].session_version) : null;
  } catch (e) {
    if (BAD_FIELD(e)) { sessionColumn = { exists: false, checkedAt: Date.now() }; return null; }
    throw e;
  }
}

module.exports = { countFiltered, findSession, bumpSessionVersion, create, findByEmail, findById, updateProfile, updatePassword, setResetToken, findByResetToken, clearResetToken, listAll, count, updateRole, countByRole, remove };
