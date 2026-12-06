const { pool } = require('../config/db');

// messages.sources (migração 009) guarda o que a resposta da IA citou: ids dos materiais da Biblioteca ("12") e, desde a
// Fase 2, temas da Central de Conhecimento ("k:autonomia") e Situações do cotidiano ("s:sobrecarga-sensorial").
// Antes da migração a coluna não existe: gravamos sem ela (os links aparecem só na resposta recém-gerada).
let sourcesColumn = { exists: null, checkedAt: 0 };
const BAD_FIELD = (e) => e && (e.code === 'ER_BAD_FIELD_ERROR' || e.errno === 1054);
const podeTentarColuna = () => sourcesColumn.exists !== false || Date.now() - sourcesColumn.checkedAt > 60000;
const semColuna = () => { sourcesColumn = { exists: false, checkedAt: Date.now() }; };
const REF_CONTEUDO = /^[ks]:[a-z0-9-]{1,60}$/;
// Lista segura para a coluna VARCHAR(200): só ids positivos ou refs válidas, no máximo 10, sem passar de 200 caracteres.
function idsTexto(ids) {
  if (!Array.isArray(ids) || !ids.length) return null;
  const ok = ids.map((x) => (typeof x === 'string' && REF_CONTEUDO.test(x) ? x : Number(x))).filter((x) => typeof x === 'string' || (Number.isInteger(x) && x > 0)).slice(0, 10);
  let texto = '';
  for (const x of ok) { const prox = texto ? `${texto},${x}` : String(x); if (prox.length > 200) break; texto = prox; }
  return texto || null;
}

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
