const { pool } = require('../config/db');

// messages.sources (migração 009) guarda os ids dos materiais da Biblioteca citados na resposta da IA.
// Antes da migração a coluna não existe: gravamos sem ela (os links aparecem só na resposta recém-gerada).
let sourcesColumn = { exists: null, checkedAt: 0 };
const BAD_FIELD = (e) => e && (e.code === 'ER_BAD_FIELD_ERROR' || e.errno === 1054);
const podeTentarColuna = () => sourcesColumn.exists !== false || Date.now() - sourcesColumn.checkedAt > 60000;
const semColuna = () => { sourcesColumn = { exists: false, checkedAt: Date.now() }; };
const idsTexto = (ids) => (Array.isArray(ids) && ids.length ? ids.map(Number).filter((n) => Number.isInteger(n) && n > 0).slice(0, 10).join(',') : null);

async function add(conversationId, role, content, sources) {
  const lista = idsTexto(sources);
  if (lista && podeTentarColuna()) {
    try {
      const [result] = await pool.execute(
        'INSERT INTO messages (conversation_id, role, content, sources) VALUES (:conversationId, :role, :content, :sources)',
        { conversationId, role, content, sources: lista });
      sourcesColumn = { exists: true, checkedAt: Date.now() };
      return result.insertId;
    } catch (e) { if (!BAD_FIELD(e)) throw e; semColuna(); }
  }
  const [result] = await pool.execute(
    'INSERT INTO messages (conversation_id, role, content) VALUES (:conversationId, :role, :content)',
    { conversationId, role, content }
  );
  return result.insertId;
}
async function listByConversation(conversationId) {
  // id desempata mensagens gravadas no mesmo segundo (created_at tem precisão de segundos).
  const [rows] = await pool.execute('SELECT * FROM messages WHERE conversation_id = :conversationId ORDER BY created_at ASC, id ASC', { conversationId });
  return rows;
}

// Remove uma mensagem (usado quando a IA falha, para não deixar a pergunta "órfã" e duplicada ao tentar de novo).
async function remove(id, conversationId) {
  await pool.execute('DELETE FROM messages WHERE id = :id AND conversation_id = :conversationId', { id, conversationId });
}

async function updateContent(id, conversationId, content, sources) {
  if (podeTentarColuna()) {
    try {
      await pool.execute('UPDATE messages SET content = :content, sources = :sources WHERE id = :id AND conversation_id = :conversationId',
        { content, sources: idsTexto(sources), id, conversationId });
      sourcesColumn = { exists: true, checkedAt: Date.now() };
      return;
    } catch (e) { if (!BAD_FIELD(e)) throw e; semColuna(); }
  }
  await pool.execute('UPDATE messages SET content = :content WHERE id = :id AND conversation_id = :conversationId', { content, id, conversationId });
}

module.exports = { add, remove, listByConversation, updateContent };
