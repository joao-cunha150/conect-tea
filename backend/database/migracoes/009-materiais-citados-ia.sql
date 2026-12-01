-- =====================================================================
-- Migração 009 — Materiais da Biblioteca citados pela Conect IA (SÓ ACRESCENTA; não altera nem apaga dados)
--
--   messages.sources: ids dos materiais da Biblioteca que a resposta da IA citou pelo título exato
--   (ex.: "12,48"). O chat mostra esses materiais como links abaixo da resposta, também depois de recarregar.
--   Mensagens antigas ficam com NULL (sem links) — nada muda nelas.
--
-- Antes desta migração o chat continua funcionando: os links aparecem só logo após a resposta (não ficam salvos).
-- Idempotente. Compatível com MySQL 8, MariaDB 10.5+ e TiDB.
-- Reverter: 009-materiais-citados-ia-desfazer.sql (remove só a lista de links; as mensagens continuam).
-- Faça BACKUP antes e teste em um banco de teste.
-- =====================================================================

SET NAMES utf8mb4;

SET @existe := (SELECT COUNT(*) FROM information_schema.COLUMNS
                WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'messages' AND COLUMN_NAME = 'sources');
SET @sql := IF(@existe = 0,
  'ALTER TABLE messages ADD COLUMN sources VARCHAR(200) NULL DEFAULT NULL AFTER content',
  'SELECT ''messages.sources já existe'' AS aviso');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;
