-- =====================================================================
-- Desfaz a migração 011: remove a tabela ai_ratings.
-- ATENÇÃO: as avaliações 👍/👎 já feitas se perdem. As conversas e mensagens NÃO são afetadas.
-- Faça BACKUP antes. Não execute em produção sem conferir.
-- =====================================================================
DROP TABLE IF EXISTS ai_ratings;
