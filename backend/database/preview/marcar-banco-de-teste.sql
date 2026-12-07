-- =====================================================================
-- MARCA "BANCO DE TESTES" — rode SOMENTE no banco exclusivo de testes do Preview. NUNCA no banco de produção.
--
-- Com esta marca, um deploy de Preview do Vercel aceita usar o banco (src/config/ambiente.js), e a PRODUÇÃO
-- se recusa a usá-lo. Se esta marca for gravada no banco de produção por engano, a produção para de atender
-- (503) até ela ser removida — nenhum dado é alterado. Para remover:  DROP TABLE conect_ambiente;
--
-- Normalmente não é preciso rodar este arquivo à mão: backend/database/preview/preparar-banco-preview.js
-- grava a marca como PRIMEIRO passo, antes de criar qualquer tabela.
-- =====================================================================
SET NAMES utf8mb4;

CREATE TABLE IF NOT EXISTS conect_ambiente (
  chave     VARCHAR(30) NOT NULL PRIMARY KEY,
  valor     VARCHAR(30) NOT NULL,
  criado_em DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO conect_ambiente (chave, valor) VALUES ('banco', 'teste')
  ON DUPLICATE KEY UPDATE valor = 'teste';
