-- =====================================================================
-- Desfaz a migração 009: remove a coluna messages.sources.
-- As mensagens e conversas continuam intactas; só se perde a lista de links dos materiais citados em respostas antigas.
-- Faça BACKUP antes. Não execute em produção sem conferir.
-- =====================================================================
SET @existe := (SELECT COUNT(*) FROM information_schema.COLUMNS
                WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'messages' AND COLUMN_NAME = 'sources');
SET @sql := IF(@existe = 1, 'ALTER TABLE messages DROP COLUMN sources', 'SELECT ''messages.sources não existe'' AS aviso');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;
