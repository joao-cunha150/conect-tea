-- =====================================================================
-- Migração 007 — Segurança: sessões e limite de requisições
--
-- O que faz (SÓ ACRESCENTA; não altera nem apaga dados existentes):
--   1) users.session_version  — número da "versão da sessão" de cada conta. Trocar ou redefinir a senha incrementa
--      o número e todos os logins abertos com a senha antiga deixam de valer. Contas existentes começam em 0 e os
--      tokens já emitidos continuam válidos até a primeira troca de senha (ninguém é deslogado ao aplicar esta migração).
--   2) tabela rate_limits    — contador compartilhado do limite de tentativas (login, cadastro, IA...). Necessário no
--      Vercel, onde cada instância tem memória própria. Guarda só um hash da chave (nunca e-mail ou IP em texto).
--
-- Idempotente: pode rodar mais de uma vez. Compatível com MySQL 8, MariaDB 10.5+ e TiDB.
-- Antes desta migração a API continua funcionando (sem invalidar sessões e com limite só em memória).
-- Reverter: 007-seguranca-sessoes-limites-desfazer.sql
-- Como aplicar:  mysql -h HOST -u USUARIO -p NOME_DO_BANCO < backend/database/migracoes/007-seguranca-sessoes-limites.sql
-- Faça BACKUP antes e teste em um banco de teste.
-- =====================================================================

SET NAMES utf8mb4;

-- 1) users.session_version (ADD COLUMN só se ainda não existir; MySQL 8 não tem "ADD COLUMN IF NOT EXISTS")
SET @existe := (SELECT COUNT(*) FROM information_schema.COLUMNS
                WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'users' AND COLUMN_NAME = 'session_version');
SET @sql := IF(@existe = 0,
  'ALTER TABLE users ADD COLUMN session_version INT UNSIGNED NOT NULL DEFAULT 0 AFTER reset_token_expires',
  'SELECT ''session_version já existe'' AS aviso');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

-- 2) rate_limits
CREATE TABLE IF NOT EXISTS rate_limits (
  k        CHAR(64)        NOT NULL,           -- SHA-256 de "nome-do-limite|chave"
  hits     INT UNSIGNED    NOT NULL DEFAULT 0,
  reset_at BIGINT UNSIGNED NOT NULL,           -- fim da janela, em milissegundos (Unix)
  PRIMARY KEY (k),
  KEY idx_rate_reset (reset_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
