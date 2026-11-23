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

// Remove uma mensagem (usado quando a IA falha, para não deixar a pergunta "órfã" e duplicada ao tentar de novo).
async function remove(id, conversationId) {
  await pool.execute('DELETE FROM messages WHERE id = :id AND conversation_id = :conversationId', { id, conversationId });
}

module.exports = { add, remove, listByConversation };
