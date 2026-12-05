-- =====================================================================
-- Migração 012 — Mundo TEA (desafios do cotidiano, histórias interativas e conquistas)
-- SÓ ACRESCENTA: cria UMA tabela nova. Não altera nem apaga nenhuma tabela, coluna ou linha existente. Idempotente.
--
--   mundo_tea_progress: uma linha por atividade CONCLUÍDA (é o histórico de atividades da pessoa).
--     kind     'desafio' | 'historia'
--     ref      identificador da atividade (o conteúdo fica em frontend/js/mundo-tea-dados.js)
--     points   pontos daquela conclusão, calculados PELO SERVIDOR a partir das escolhas
--     score    desafios: quantas escolhas foram a atitude mais acolhedora · total: quantas perguntas
--     outcome  histórias: o final alcançado
--   Pontos, nível e medalhas são calculados a partir destas linhas (nada é guardado à parte).
--   NÃO guarda texto livre. As atividades são educativas: não avaliam, não diagnosticam e não classificam ninguém.
--   Excluir a conta apaga estas linhas (ON DELETE CASCADE).
--
-- Antes desta migração o Mundo TEA abre normalmente, mas avisa que o progresso não pode ser salvo na conta.
-- Compatível com MySQL 8, MariaDB 10.5+ e TiDB.
-- Reverter: 012-mundo-tea-desfazer.sql (remove a tabela e, com ela, o progresso do Mundo TEA).
-- Faça BACKUP antes e teste em um banco de teste:
--   mysql -u USUARIO -p NOME_DO_BANCO < backend/database/migracoes/012-mundo-tea.sql
-- =====================================================================

SET NAMES utf8mb4;

CREATE TABLE IF NOT EXISTS mundo_tea_progress (
  id         BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id    INT UNSIGNED NOT NULL,
  kind       ENUM('desafio','historia') NOT NULL,
  ref        VARCHAR(60)  NOT NULL,
  points     SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  score      TINYINT UNSIGNED NULL DEFAULT NULL,
  total      TINYINT UNSIGNED NULL DEFAULT NULL,
  outcome    VARCHAR(20)  NULL DEFAULT NULL,
  created_at DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_mundo_user (user_id, created_at),
  KEY idx_mundo_ref (user_id, kind, ref),
  CONSTRAINT fk_mundo_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
