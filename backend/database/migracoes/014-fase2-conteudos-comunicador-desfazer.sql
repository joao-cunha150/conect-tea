-- Desfaz a migração 014: remove SÓ o que ela criou (3 tabelas e a coluna resources.meta_format).
-- Apaga favoritos/progresso das páginas de conteúdo, os cartões e as preferências do Comunicador. Faça BACKUP antes.
DROP TABLE IF EXISTS user_content;
DROP TABLE IF EXISTS communicator_cards;
DROP TABLE IF EXISTS communicator_prefs;
SET @existe := (SELECT COUNT(*) FROM information_schema.COLUMNS
                WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'resources' AND COLUMN_NAME = 'meta_format');
SET @sql := IF(@existe = 1, 'ALTER TABLE resources DROP COLUMN meta_format', 'SELECT ''resources.meta_format não existe'' AS aviso');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;
