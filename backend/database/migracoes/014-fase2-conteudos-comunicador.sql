-- =====================================================================
-- Migração 014 — Fase 2: Central de Conhecimento, Situações do Cotidiano, Famílias e Educadores,
--                Comunicador visual e formatos da Biblioteca
-- SÓ ACRESCENTA: cria 3 tabelas novas e 1 coluna opcional. Não altera nem apaga nenhuma linha existente. Idempotente.
--
--   user_content         o que a pessoa fez em cada página de conteúdo (sem texto livre):
--                        favorito, número de visitas, se marcou como lida/concluída e quando. Serve para
--                        Favoritos, "Continuar de onde parou" e o histórico de páginas. Chave: (user_id, kind, ref).
--   communicator_cards   cartões criados pela pessoa no Comunicador visual (texto, símbolo ou imagem, categoria, ordem).
--   communicator_prefs   preferências do Comunicador: cartões prontos escondidos, frases salvas e velocidade da voz.
--   resources.meta_format  subformato opcional de um material da Biblioteca (documentário, palestra, entrevista,
--                        e-book, guia…). Vazio = o site deduz pelo título e pelo tipo. Materiais existentes não mudam.
--
-- Excluir a conta apaga tudo o que é da pessoa (ON DELETE CASCADE). Exportação em "Meus dados".
-- Antes desta migração as páginas abrem normalmente; só não salvam favoritos, progresso nem cartões.
-- Compatível com MySQL 8, MariaDB 10.5+ e TiDB.
-- Reverter: 014-fase2-conteudos-comunicador-desfazer.sql. Faça BACKUP antes e teste em um banco de teste.
-- =====================================================================

SET NAMES utf8mb4;

CREATE TABLE IF NOT EXISTS user_content (
  user_id   INT UNSIGNED NOT NULL,
  kind      ENUM('conhecimento','situacao','apoio') NOT NULL,
  ref       VARCHAR(60)  NOT NULL,
  favorite  TINYINT(1)   NOT NULL DEFAULT 0,
  visits    SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  done      TINYINT(1)   NOT NULL DEFAULT 0,
  first_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  last_at   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  done_at   DATETIME     NULL DEFAULT NULL,
  PRIMARY KEY (user_id, kind, ref),
  KEY idx_user_content_last (user_id, last_at),
  CONSTRAINT fk_user_content_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS communicator_cards (
  id         INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id    INT UNSIGNED NOT NULL,
  category   VARCHAR(20)  NOT NULL,
  text       VARCHAR(80)  NOT NULL,
  symbol     VARCHAR(20)  NULL DEFAULT NULL,
  image      MEDIUMTEXT   NULL,
  position   SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  created_at DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_comm_cards_user (user_id, category, position),
  CONSTRAINT fk_comm_cards_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS communicator_prefs (
  user_id     INT UNSIGNED PRIMARY KEY,
  hidden      TEXT         NULL,           -- ids dos cartões prontos escondidos, separados por vírgula
  phrases     TEXT         NULL,           -- frases salvas (JSON: lista de listas de ids de cartões)
  voice_rate  DECIMAL(3,2) NOT NULL DEFAULT 1.00,
  updated_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_comm_prefs_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET @existe := (SELECT COUNT(*) FROM information_schema.COLUMNS
                WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'resources' AND COLUMN_NAME = 'meta_format');
SET @sql := IF(@existe = 0,
  'ALTER TABLE resources ADD COLUMN meta_format VARCHAR(20) NULL DEFAULT NULL AFTER meta_free',
  'SELECT ''resources.meta_format já existe'' AS aviso');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;
