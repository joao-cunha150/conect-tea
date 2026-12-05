// mundoModel.js — progresso do Mundo TEA (uma linha por atividade concluída).
// Tabela criada por database/migracoes/012-mundo-tea.sql. Antes da migração ela não existe: as funções avisam com available:false.
const { pool } = require('../config/db');
const missing = (e) => e && (e.code === 'ER_NO_SUCH_TABLE' || e.errno === 1146);
const safe = async (fn, fallback) => { try { return await fn(); } catch (e) { if (missing(e)) return fallback; throw e; } };

// Limite de linhas por conta (proteção contra uso automatizado; muito acima do uso real).
const MAX_REGISTROS = 3000;

const list = (userId) => safe(async () => {
  const [rows] = await pool.execute(
    'SELECT id, kind, ref, points, score, total, outcome, created_at FROM mundo_tea_progress WHERE user_id = :userId ORDER BY created_at, id',
    { userId });
  return { available: true, rows };
}, { available: false, rows: [] });

const add = (userId, r) => safe(async () => {
  const [res] = await pool.execute(
    'INSERT INTO mundo_tea_progress (user_id, kind, ref, points, score, total, outcome) VALUES (:userId, :kind, :ref, :points, :score, :total, :outcome)',
    { userId, kind: r.kind, ref: r.ref, points: r.points, score: r.score ?? null, total: r.total ?? null, outcome: r.outcome ?? null });
  return res.insertId;
}, null);

module.exports = { list, add, MAX_REGISTROS };
