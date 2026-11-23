-- ============================================================
-- Migração ADITIVA: temas do "Meu plano" salvos na conta + pessoa de confiança do Modo crise (aviso por e-mail).
-- Só CRIA tabelas novas (IF NOT EXISTS). Não altera nem apaga nenhuma tabela, coluna ou linha existente. Idempotente.
-- NÃO foi executada no banco de produção. Faça backup e teste antes em um banco de teste:
--   mysql -u USUARIO -p NOME_DO_BANCO < backend/database/migracoes/005-plano-aviso-confianca.sql
-- Para DESFAZER: backend/database/migracoes/005-plano-aviso-confianca-desfazer.sql
-- ============================================================
SET NAMES utf8mb4;

-- Temas escolhidos no "Meu plano" (um por linha). A porcentagem do plano é calculada no site: temas escolhidos ÷ temas disponíveis.
CREATE TABLE IF NOT EXISTS user_plan_goals (
  user_id    INT UNSIGNED NOT NULL,
  goal_id    VARCHAR(30)  NOT NULL,
  created_at DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, goal_id),
  CONSTRAINT fk_plan_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Pessoa de confiança do Modo crise: uma por conta. consent_at registra que a pessoa confirmou ter autorização para cadastrar o contato e enviar avisos.
CREATE TABLE IF NOT EXISTS trusted_contacts (
  user_id       INT UNSIGNED NOT NULL,
  contact_name  VARCHAR(80)  NOT NULL,
  contact_email VARCHAR(190) NOT NULL,
  sender_name   VARCHAR(60)  NOT NULL,
  consent_at    DATETIME     NOT NULL,
  updated_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id),
  CONSTRAINT fk_trusted_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Registro dos avisos (SEM o texto da mensagem e SEM detalhes de saúde): só quando, para quem (hash do e-mail) e o resultado.
-- Serve para o limite de envios (anti-abuso) e para a pessoa saber se o aviso foi aceito pelo serviço de e-mail.
CREATE TABLE IF NOT EXISTS crisis_alerts (
  id           INT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id      INT UNSIGNED NOT NULL,
  recipient_hash CHAR(64)   NOT NULL,
  status       ENUM('accepted','failed') NOT NULL,
  provider_id  VARCHAR(80)  NULL,
  failure      VARCHAR(40)  NULL,
  created_at   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_alert_user (user_id, created_at),
  KEY idx_alert_recipient (recipient_hash, created_at),
  CONSTRAINT fk_alert_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
