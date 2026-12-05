-- =====================================================================
-- Migração 013 — Minha Rotina (rotina visual interativa)
-- SÓ ACRESCENTA: cria DUAS tabelas novas. Não altera nem apaga nenhuma tabela, coluna ou linha existente. Idempotente.
--
--   routines        uma rotina da pessoa (nome e momento do dia).
--   routine_steps   as atividades da rotina, em sequência (position), com horário, ícone ou imagem e se foi concluída.
--                   Guarda também user_id: toda consulta filtra pela conta, então uma pessoa nunca alcança a rotina de outra.
--   Limites aplicados pelo servidor: 30 rotinas por conta, 30 atividades por rotina, imagem de até ~110 KB (já reduzida no navegador).
--   Excluir a conta apaga as rotinas; excluir uma rotina apaga as atividades (ON DELETE CASCADE).
--
-- Antes desta migração a página Minha Rotina abre, mas avisa que as rotinas ainda não podem ser salvas.
-- Compatível com MySQL 8, MariaDB 10.5+ e TiDB.
-- Reverter: 013-minha-rotina-desfazer.sql (remove as tabelas e, com elas, as rotinas salvas).
-- Faça BACKUP antes e teste em um banco de teste:
--   mysql -u USUARIO -p NOME_DO_BANCO < backend/database/migracoes/013-minha-rotina.sql
-- =====================================================================

SET NAMES utf8mb4;

CREATE TABLE IF NOT EXISTS routines (
  id         INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id    INT UNSIGNED NOT NULL,
  title      VARCHAR(80)  NOT NULL,
  period     ENUM('manha','escola','tarde','noite','outro') NOT NULL DEFAULT 'outro',
  created_at DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY idx_routines_user (user_id, updated_at),
  CONSTRAINT fk_routines_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS routine_steps (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  routine_id  INT UNSIGNED NOT NULL,
  user_id     INT UNSIGNED NOT NULL,
  position    SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  title       VARCHAR(80)  NOT NULL,
  description VARCHAR(300) NULL DEFAULT NULL,
  time_at     CHAR(5)      NULL DEFAULT NULL,
  icon        VARCHAR(20)  NULL DEFAULT NULL,
  image       MEDIUMTEXT   NULL,
  done        TINYINT(1)   NOT NULL DEFAULT 0,
  done_at     DATETIME     NULL DEFAULT NULL,
  created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_steps_routine (routine_id, position),
  KEY idx_steps_user (user_id),
  CONSTRAINT fk_steps_routine FOREIGN KEY (routine_id) REFERENCES routines(id) ON DELETE CASCADE,
  CONSTRAINT fk_steps_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
