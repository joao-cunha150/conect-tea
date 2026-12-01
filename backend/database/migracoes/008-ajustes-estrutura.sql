-- =====================================================================
-- Migração 008 — Ajustes de estrutura (SÓ AMPLIA; não apaga nem altera o conteúdo dos dados)
--
--   1) resources.external_url passa a aceitar 600 caracteres (a validação da API já aceitava 600;
--      bancos criados pelo schema.sql antigo tinham 255 e recusavam links longos).
--      Só é executado se a coluna for menor que 600. Ampliar um VARCHAR não perde dados.
--   2) Índice idx_resources_published (published, created_at): acelera a listagem da Biblioteca.
--
-- NÃO remove o índice FULLTEXT antigo (em MySQL ele é inofensivo). Em TiDB, use o banco-completo-nuvem.sql
-- atual, que já não cria esse índice.
-- Collation (acentos/ordenação): veja database/migracoes/verificar-collation.js (relatório; não altera nada sem --sim).
--
-- Idempotente. Compatível com MySQL 8, MariaDB 10.5+ e TiDB.
-- Reverter: 008-ajustes-estrutura-desfazer.sql (remove só o índice; o tamanho do link NÃO é reduzido, para não cortar dados).
-- Faça BACKUP antes e teste em um banco de teste.
-- =====================================================================

SET NAMES utf8mb4;

SET @tam := (SELECT CHARACTER_MAXIMUM_LENGTH FROM information_schema.COLUMNS
             WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'resources' AND COLUMN_NAME = 'external_url');
SET @sql := IF(@tam IS NOT NULL AND @tam < 600,
  'ALTER TABLE resources MODIFY COLUMN external_url VARCHAR(600) DEFAULT NULL',
  'SELECT ''external_url já comporta 600 caracteres'' AS aviso');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @idx := (SELECT COUNT(*) FROM information_schema.STATISTICS
             WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'resources' AND INDEX_NAME = 'idx_resources_published');
SET @sql := IF(@idx = 0,
  'ALTER TABLE resources ADD INDEX idx_resources_published (published, created_at)',
  'SELECT ''idx_resources_published já existe'' AS aviso');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;
