// accountModel.js — "Meus dados": exportação (LGPD, direito de acesso/portabilidade) e exclusão da própria conta.
// A exportação junta TUDO o que o banco guarda sobre a pessoa, sem campos técnicos sensíveis
// (hash da senha, token de redefinição, versão da sessão, hash do e-mail de destino dos avisos).
// Tabelas criadas por migrações que o banco ainda não recebeu são indicadas como indisponíveis, sem quebrar a exportação.
const { pool } = require('../config/db');

const MISSING = (e) => e && (e.code === 'ER_NO_SUCH_TABLE' || e.errno === 1146 || e.code === 'ER_BAD_FIELD_ERROR' || e.errno === 1054);

async function rows(sql, params) {
  try { const [r] = await pool.query(sql, params); return r; }
  catch (e) { if (MISSING(e)) return null; throw e; }
}

async function exportUser(userId) {
  const id = [userId];
  const [conta] = await pool.query(
    'SELECT id, name, email, role, avatar_url, phone, birth_date, bio, created_at, updated_at FROM users WHERE id = ?', id);
  if (!conta.length) return null;

  const conversas = await rows('SELECT id, title, created_at, updated_at FROM conversations WHERE user_id = ? ORDER BY created_at, id', id);
  const mensagens = conversas && conversas.length
    ? await rows(`SELECT m.conversation_id, m.role, m.content, m.created_at FROM messages m
                  JOIN conversations c ON c.id = m.conversation_id WHERE c.user_id = ? ORDER BY m.created_at, m.id`, id)
    : [];
  const porConversa = new Map();
  for (const m of mensagens || []) {
    if (!porConversa.has(m.conversation_id)) porConversa.set(m.conversation_id, []);
    porConversa.get(m.conversation_id).push({ role: m.role === 'assistant' ? 'conect_ia' : m.role, content: m.content, created_at: m.created_at });
  }

  const unico = async (sql) => { const r = await rows(sql, id); return r === null ? null : (r[0] || null); };
  const settings = await unico('SELECT * FROM user_settings WHERE user_id = ?');
  if (settings) delete settings.user_id;
  const perfil = await unico('SELECT onboarding, role_choice, interests, updated_at FROM user_profile WHERE user_id = ?');
  const leitura = await unico('SELECT line_spacing, letter_spacing, simple_reading, updated_at FROM user_access_prefs WHERE user_id = ?');

  return {
    conta: conta[0],
    preferencias: settings,
    primeiros_passos: perfil,
    preferencias_de_leitura: leitura,
    meu_plano: await rows('SELECT goal_id, created_at FROM user_plan_goals WHERE user_id = ? ORDER BY created_at', id),
    favoritos: await rows(`SELECT f.resource_id, r.title, f.created_at FROM favorites f JOIN resources r ON r.id = f.resource_id
                           WHERE f.user_id = ? ORDER BY f.created_at`, id),
    historico_de_leitura: await rows(`SELECT h.resource_id, r.title, h.viewed_at FROM history h JOIN resources r ON r.id = h.resource_id
                                      WHERE h.user_id = ? ORDER BY h.viewed_at, h.id`, id),
    conversas_com_a_ia: conversas === null ? null : conversas.map((c) => ({ ...c, mensagens: porConversa.get(c.id) || [] })),
    lembretes: await rows('SELECT title, notes, due_at, done, created_at FROM reminders WHERE user_id = ? ORDER BY created_at, id', id),
    checklist: await rows('SELECT label, done, position, created_at FROM checklist_items WHERE user_id = ? ORDER BY position, id', id),
    notificacoes_lidas: await rows('SELECT notification_id, read_at FROM notification_reads WHERE user_id = ? ORDER BY read_at', id),
    pessoa_de_confianca: await unico('SELECT contact_name, contact_email, sender_name, consent_at, updated_at FROM trusted_contacts WHERE user_id = ?'),
    avisos_do_modo_crise: await rows('SELECT status, failure, created_at FROM crisis_alerts WHERE user_id = ? ORDER BY created_at', id),
    atividades: await rows('SELECT kind, ref, created_at FROM user_activity WHERE user_id = ? ORDER BY created_at, id', id),
    conquistas: await rows('SELECT kind, text, ref, created_at FROM user_milestones WHERE user_id = ? ORDER BY created_at, id', id),
    opinioes_enviadas: await rows('SELECT kind, target, page, rating, comment, status, created_at FROM feedback WHERE user_id = ? ORDER BY created_at', id),
    // 👍/👎 nas respostas da Conect IA (migração 011): só a nota, o motivo da lista e o id da mensagem avaliada
    avaliacoes_da_conect_ia: await rows('SELECT message_id, rating, reason, cited, created_at, updated_at FROM ai_ratings WHERE user_id = ? ORDER BY created_at, id', id),
    // Mundo TEA (migração 012): atividades concluídas, com os pontos e o final alcançado (sem texto livre)
    mundo_tea_atividades: await rows('SELECT kind, ref, points, score, total, outcome, created_at FROM mundo_tea_progress WHERE user_id = ? ORDER BY created_at, id', id),
    // Minha Rotina (migração 013): rotinas e atividades (a imagem, se a pessoa enviou uma, vem como data:image em base64)
    minhas_rotinas: await rows('SELECT id, title, period, created_at, updated_at FROM routines WHERE user_id = ? ORDER BY created_at, id', id),
    minhas_rotinas_atividades: await rows('SELECT routine_id, position, title, description, time_at, icon, image, done, done_at, created_at FROM routine_steps WHERE user_id = ? ORDER BY routine_id, position, id', id),
    // Fase 2 (migração 014): favoritos/progresso nos conteúdos e o Comunicador visual
    conteudos_favoritos_e_progresso: await rows('SELECT kind, ref, favorite, visits, done, first_at, last_at, done_at FROM user_content WHERE user_id = ? ORDER BY last_at', id),
    comunicador_cartoes: await rows('SELECT category, text, symbol, image, position, created_at FROM communicator_cards WHERE user_id = ? ORDER BY category, position, id', id),
    comunicador_preferencias: await rows('SELECT hidden, phrases, voice_rate, updated_at FROM communicator_prefs WHERE user_id = ?', id),
    materiais_que_publiquei:await rows('SELECT id, title, type, published, created_at FROM resources WHERE author_id = ? ORDER BY created_at', id),
  };
}

// Exclui a conta. As tabelas da pessoa têm ON DELETE CASCADE (conversas, mensagens, favoritos, histórico, lembretes,
// checklist, plano, pessoa de confiança, avisos, atividades, conquistas, opiniões, preferências). Materiais publicados
// na Biblioteca continuam no site, sem autor (ON DELETE SET NULL).
async function deleteUser(userId) {
  const [r] = await pool.execute('DELETE FROM users WHERE id = :id', { id: userId });
  return r.affectedRows;
}

module.exports = { exportUser, deleteUser };
