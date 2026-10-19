const { pool } = require('../config/db');

async function add(conversationId, role, content) {
  const [result] = await pool.execute(
    'INSERT INTO messages (conversation_id, role, content) VALUES (:conversationId, :role, :content)',
    { conversationId, role, content }
  );
  return result.insertId;
}
async function listByConversation(conversationId) {
  const [rows] = await pool.execute('SELECT * FROM messages WHERE conversation_id = :conversationId ORDER BY created_at ASC', { conversationId });
  return rows;
}

module.exports = { add, listByConversation };
