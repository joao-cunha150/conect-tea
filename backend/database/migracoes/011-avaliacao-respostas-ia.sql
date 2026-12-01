-- =====================================================================
-- Migração 011 — Avaliação das respostas da Conect IA (👍/👎) (SÓ ACRESCENTA; não altera nem apaga dados existentes)
--
--   Nova tabela ai_ratings: uma avaliação por pessoa e por resposta da IA.
--     rating   1 = útil (👍) | -1 = não ajudou (👎)
--     reason   motivo opcional do 👎, de uma lista FECHADA (incorreta | confusa | generica | longa | outro)
--     cited    quantos materiais da Biblioteca a resposta citou (número; não guarda quais)
--   NÃO guarda o texto da pergunta nem da resposta, nem comentário livre: o conteúdo das conversas fica
--   só na tabela messages, como antes, e some junto com ela quando a pessoa apaga a conversa.
--   Apagar a conversa mantém a avaliação anônima (message_id vira NULL, só para as contagens do admin);
--   excluir a conta apaga as avaliações da pessoa.
--
-- Antes desta migração o chat continua funcionando: os botões de avaliação simplesmente não aparecem.
-- Idempotente. Compatível com MySQL 8, MariaDB 10.5+ e TiDB.
-- Reverter: 011-avaliacao-respostas-ia-desfazer.sql (remove a tabela e, com ela, as avaliações).
-- Faça BACKUP antes e teste em um banco de teste.
-- =====================================================================

SET NAMES utf8mb4;

CREATE TABLE IF NOT EXISTS ai_ratings (
  id          BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id     INT UNSIGNED NOT NULL,
  message_id  BIGINT UNSIGNED NULL DEFAULT NULL,
  rating      TINYINT NOT NULL,
  reason      VARCHAR(20) NULL DEFAULT NULL,
  cited       TINYINT UNSIGNED NOT NULL DEFAULT 0,
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_ai_rating_msg (user_id, message_id),
  KEY idx_ai_rating_date (created_at),
  CONSTRAINT fk_ai_rating_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_ai_rating_msg FOREIGN KEY (message_id) REFERENCES messages(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
