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

async function listAll({ limit = 50, offset = 0 } = {}) {
  const [rows] = await pool.query('SELECT id, name, email, role, created_at FROM users ORDER BY created_at DESC LIMIT ? OFFSET ?', [Number(limit), Number(offset)]);
  return rows;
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

module.exports = { create, findByEmail, findById, updateProfile, updatePassword, setResetToken, findByResetToken, clearResetToken, listAll, count, updateRole, countByRole, remove };
