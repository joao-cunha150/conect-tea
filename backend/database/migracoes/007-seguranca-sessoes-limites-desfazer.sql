-- =====================================================================
-- Desfaz a migração 007.
-- ATENÇÃO: remove a coluna users.session_version e a tabela rate_limits.
--   - Nenhum dado de usuário é perdido (a coluna só guarda um contador técnico; a tabela só guarda contagens temporárias).
--   - Depois de desfazer, trocar a senha volta a NÃO encerrar as sessões antigas.
-- Faça BACKUP antes. Não execute em produção sem conferir.
-- =====================================================================

SET @existe := (SELECT COUNT(*) FROM information_schema.COLUMNS
                WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'users' AND COLUMN_NAME = 'session_version');
SET @sql := IF(@existe = 1, 'ALTER TABLE users DROP COLUMN session_version', 'SELECT ''session_version não existe'' AS aviso');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

DROP TABLE IF EXISTS rate_limits;
