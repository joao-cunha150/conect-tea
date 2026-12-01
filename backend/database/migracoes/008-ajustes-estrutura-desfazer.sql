-- =====================================================================
-- Desfaz a migração 008: remove SÓ o índice idx_resources_published (nenhum dado é afetado).
-- O tamanho de resources.external_url NÃO volta para 255 de propósito: isso cortaria links longos já salvos.
-- =====================================================================
SET @idx := (SELECT COUNT(*) FROM information_schema.STATISTICS
             WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'resources' AND INDEX_NAME = 'idx_resources_published');
SET @sql := IF(@idx > 0, 'ALTER TABLE resources DROP INDEX idx_resources_published', 'SELECT ''índice não existe'' AS aviso');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;
