const { pool } = require('../config/db');

// Painel do usuário: consultas só com dados REAIS do próprio usuário (sempre filtradas por user_id).
// Os recursos seguem o mesmo formato das outras rotas (campos category_*), para reutilizar os cards da Biblioteca.
const RES = `r.id, r.title, r.summary, r.type, r.read_minutes, r.external_url, r.created_at,
  c.name AS category_name, c.slug AS category_slug, c.color AS category_color`;

async function history(userId) {
  const [[count]] = await pool.execute('SELECT COUNT(DISTINCT resource_id) AS total FROM history WHERE user_id = :userId', { userId });
  // Cada material aparece uma vez, com a visita mais recente (antes o histórico repetia a cada abertura).
  const [items] = await pool.execute(
    `SELECT ${RES}, MAX(h.viewed_at) AS viewed_at, MAX(h.id) AS last_visit_id,
       (SELECT COUNT(*) FROM favorites f WHERE f.user_id = :userId AND f.resource_id = r.id) AS is_favorite
     FROM history h JOIN resources r ON r.id = h.resource_id LEFT JOIN categories c ON c.id = r.category_id
     WHERE h.user_id = :userId GROUP BY r.id, c.id ORDER BY viewed_at DESC, last_visit_id DESC LIMIT 4`, { userId });
  return { total: Number(count.total), items: items.map((i) => ({ ...i, is_favorite: Number(i.is_favorite) > 0 })) };
}

async function favorites(userId) {
  const [[count]] = await pool.execute('SELECT COUNT(*) AS total FROM favorites WHERE user_id = :userId', { userId });
  const [items] = await pool.execute(
    `SELECT ${RES}, f.created_at AS favorited_at
     FROM favorites f JOIN resources r ON r.id = f.resource_id LEFT JOIN categories c ON c.id = r.category_id
     WHERE f.user_id = :userId ORDER BY f.created_at DESC, r.id DESC LIMIT 4`, { userId });
  return { total: Number(count.total), items };
}

// Só conversas que têm mensagens (conversas vazias criadas ao clicar em "Nova conversa" não contam).
async function conversations(userId) {
  const [[count]] = await pool.execute(
    'SELECT COUNT(DISTINCT c.id) AS total FROM conversations c JOIN messages m ON m.conversation_id = c.id WHERE c.user_id = :userId', { userId });
  const [items] = await pool.execute(
    `SELECT c.id, c.title, c.updated_at, COUNT(m.id) AS messages,
       (SELECT m2.content FROM messages m2 WHERE m2.conversation_id = c.id ORDER BY m2.id DESC LIMIT 1) AS last_content,
       (SELECT m3.role FROM messages m3 WHERE m3.conversation_id = c.id ORDER BY m3.id DESC LIMIT 1) AS last_role
     FROM conversations c JOIN messages m ON m.conversation_id = c.id
     WHERE c.user_id = :userId GROUP BY c.id ORDER BY c.updated_at DESC, c.id DESC LIMIT 3`, { userId });
  return {
    total: Number(count.total),
    items: items.map((c) => ({ id: c.id, title: c.title, updatedAt: c.updated_at, messages: Number(c.messages), lastRole: c.last_role, lastPreview: String(c.last_content || '').slice(0, 220) })),
  };
}

async function reminders(userId) {
  const [[count]] = await pool.execute('SELECT COUNT(*) AS total FROM reminders WHERE user_id = :userId AND done = 0', { userId });
  const [items] = await pool.execute(
    `SELECT id, title, notes, due_at FROM reminders WHERE user_id = :userId AND done = 0
     ORDER BY (due_at IS NULL), due_at ASC, created_at DESC, id DESC LIMIT 5`, { userId });
  return { pending: Number(count.total), items: items.map((r) => ({ id: r.id, title: r.title, notes: r.notes, dueAt: r.due_at })) };
}

async function checklist(userId) {
  const [[count]] = await pool.execute('SELECT COUNT(*) AS total, COALESCE(SUM(done = 1), 0) AS done FROM checklist_items WHERE user_id = :userId', { userId });
  const [items] = await pool.execute(
    'SELECT id, label FROM checklist_items WHERE user_id = :userId AND done = 0 ORDER BY position ASC, created_at ASC, id ASC LIMIT 5', { userId });
  const total = Number(count.total), done = Number(count.done);
  return { total, done, pending: total - done, items };
}

async function library() {
  const [[count]] = await pool.execute('SELECT COUNT(*) AS total FROM resources WHERE published = 1');
  return { total: Number(count.total) };
}

async function build(userId) {
  const [lib, hist, favs, convs, rem, chk] = await Promise.all([library(), history(userId), favorites(userId), conversations(userId), reminders(userId), checklist(userId)]);
  return { library: lib, history: hist, favorites: favs, conversations: convs, reminders: rem, checklist: chk };
}

module.exports = { build };
