-- ============================================================
-- Migração ADITIVA: primeiros passos (perfil de uso), preferências de leitura, Minha evolução e Opinião dos usuários.
-- Só CRIA tabelas novas (IF NOT EXISTS). Não altera nem apaga nenhuma tabela, coluna ou linha existente. Idempotente.
-- NÃO foi executada no banco de produção. Faça backup e teste antes em um banco de teste:
--   mysql -u USUARIO -p NOME_DO_BANCO < backend/database/migracoes/006-perfil-evolucao-opiniao.sql
-- Para DESFAZER: backend/database/migracoes/006-perfil-evolucao-opiniao-desfazer.sql
-- Contas que já existiam não ganham linha em user_profile: só quem se cadastra depois da migração vê os "Primeiros passos" automaticamente.
-- ============================================================
SET NAMES utf8mb4;

-- Como a pessoa pretende usar a plataforma e seus interesses. Serve só para sugerir conteúdos; NÃO é diagnóstico nem rótulo.
CREATE TABLE IF NOT EXISTS user_profile (
  user_id     INT UNSIGNED NOT NULL,
  onboarding  ENUM('pending','done','skipped') NOT NULL DEFAULT 'pending',
  role_choice VARCHAR(20)  NULL,
  interests   VARCHAR(200) NOT NULL DEFAULT '',
  updated_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id),
  CONSTRAINT fk_profile_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Preferências de leitura (tamanho da fonte, movimento e contraste continuam em user_settings).
CREATE TABLE IF NOT EXISTS user_access_prefs (
  user_id        INT UNSIGNED NOT NULL,
  line_spacing   ENUM('normal','medium','large') NOT NULL DEFAULT 'normal',
  letter_spacing ENUM('normal','medium','large') NOT NULL DEFAULT 'normal',
  simple_reading TINYINT(1)   NOT NULL DEFAULT 0,
  updated_at     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id),
  CONSTRAINT fk_access_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Atividades REAIS registradas pelo uso (ferramenta aberta, objetivos salvos, etapa do plano concluída). Sem pontuação.
CREATE TABLE IF NOT EXISTS user_activity (
  id         BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id    INT UNSIGNED NOT NULL,
  kind       ENUM('tool','goals','task') NOT NULL,
  ref        VARCHAR(60)  NOT NULL,
  created_at DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_activity_user (user_id, kind, created_at),
  CONSTRAINT fk_activity_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Conquistas escritas pela própria pessoa (kind='own') e conquistas automáticas que ela escolheu ocultar (kind='hidden').
CREATE TABLE IF NOT EXISTS user_milestones (
  id         INT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id    INT UNSIGNED NOT NULL,
  kind       ENUM('own','hidden') NOT NULL,
  text       VARCHAR(140) NULL,
  ref        VARCHAR(40)  NULL,
  created_at DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_milestone_user (user_id, kind),
  CONSTRAINT fk_milestone_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Opiniões. Privadas: só a própria pessoa (e a administração) enxerga; nada é exibido publicamente. Sem dados pessoais além do vínculo com a conta.
CREATE TABLE IF NOT EXISTS feedback (
  id         INT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id    INT UNSIGNED NOT NULL,
  kind       ENUM('tool','library','general','problem','suggestion') NOT NULL,
  target     VARCHAR(60)  NULL,
  page       VARCHAR(120) NULL,
  rating     TINYINT      NULL,
  comment    VARCHAR(1000) NULL,
  status     ENUM('new','read','done') NOT NULL DEFAULT 'new',
  created_at DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_feedback_user (user_id, created_at),
  KEY idx_feedback_status (status, created_at),
  CONSTRAINT fk_feedback_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
