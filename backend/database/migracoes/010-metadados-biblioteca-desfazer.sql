-- =====================================================================
-- Desfaz a migração 010: remove as colunas meta_* de resources.
-- ATENÇÃO: metadados EDITADOS PELO ADMIN depois da migração se perdem (os do catálogo voltam a vir do
-- frontend/js/catalog-meta.js). Os materiais em si não são afetados.
-- Faça BACKUP antes. Não execute em produção sem conferir.
-- =====================================================================
SET @c := (SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'resources' AND COLUMN_NAME = 'meta_audiences');
SET @sql := IF(@c = 1, 'ALTER TABLE resources DROP COLUMN meta_audiences, DROP COLUMN meta_age, DROP COLUMN meta_stage, DROP COLUMN meta_institution, DROP COLUMN meta_language, DROP COLUMN meta_free', 'SELECT ''colunas meta_* não existem'' AS aviso');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;
