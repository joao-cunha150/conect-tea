-- =====================================================================
-- CONECT TEA - Schema MySQL
-- Rode este arquivo inteiro no seu servidor MySQL para criar o banco.
-- =====================================================================

SET NAMES utf8mb4;

CREATE DATABASE IF NOT EXISTS conect_tea
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE conect_tea;

CREATE TABLE IF NOT EXISTS users (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(150)  NOT NULL,
  email         VARCHAR(180)  NOT NULL UNIQUE,
  password_hash VARCHAR(255)  NOT NULL,
  role          ENUM('user','professional','admin') NOT NULL DEFAULT 'user',
  avatar_url    LONGTEXT      DEFAULT NULL,
  phone         VARCHAR(30)   DEFAULT NULL,
  birth_date    DATE          DEFAULT NULL,
  bio           VARCHAR(280)  DEFAULT NULL,
  reset_token       VARCHAR(255) DEFAULT NULL,
  reset_token_expires DATETIME DEFAULT NULL,
  session_version INT UNSIGNED NOT NULL DEFAULT 0,   -- trocar a senha incrementa: encerra as sessões antigas (migração 007)
  created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_users_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS user_settings (
  user_id            INT UNSIGNED PRIMARY KEY,
  theme              ENUM('light','dark','system') NOT NULL DEFAULT 'system',
  font_scale         ENUM('normal','large','xlarge') NOT NULL DEFAULT 'normal',
  reduce_motion      TINYINT(1) NOT NULL DEFAULT 0,
  email_notifications TINYINT(1) NOT NULL DEFAULT 1,
  push_notifications  TINYINT(1) NOT NULL DEFAULT 1,
  message_sounds      TINYINT(1) NOT NULL DEFAULT 1,
  vibration            TINYINT(1) NOT NULL DEFAULT 1,
  new_resources_alert  TINYINT(1) NOT NULL DEFAULT 1,
  daily_tips           TINYINT(1) NOT NULL DEFAULT 1,
  internal_notifications TINYINT(1) NOT NULL DEFAULT 1,
  high_contrast          TINYINT(1) NOT NULL DEFAULT 0,
  updated_at         DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_settings_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS categories (
  id      INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name    VARCHAR(100) NOT NULL UNIQUE,
  slug    VARCHAR(100) NOT NULL UNIQUE,
  color   VARCHAR(20)  DEFAULT '#5A93E0',
  icon    VARCHAR(50)  DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS resources (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  title         VARCHAR(200) NOT NULL,
  summary       VARCHAR(500) DEFAULT NULL,
  content       LONGTEXT     DEFAULT NULL,
  type          ENUM('artigo','video','livro','pdf','cartilha','podcast','link') NOT NULL DEFAULT 'artigo',
  category_id   INT UNSIGNED DEFAULT NULL,
  cover_url     VARCHAR(255) DEFAULT NULL,
  external_url  VARCHAR(600) DEFAULT NULL,
  read_minutes  SMALLINT UNSIGNED DEFAULT 5,
  author_id     INT UNSIGNED DEFAULT NULL,
  published     TINYINT(1) NOT NULL DEFAULT 1,
  -- metadados para os filtros da Biblioteca (migração 010; todos opcionais)
  meta_audiences   VARCHAR(255) NULL DEFAULT NULL,   -- públicos, separados por vírgula
  meta_age         VARCHAR(20)  NULL DEFAULT NULL,   -- todas | infancia | adolescencia | adulto
  meta_stage       VARCHAR(20)  NULL DEFAULT NULL,   -- todas | infantil | fundamental | medio | superior
  meta_institution VARCHAR(255) NULL DEFAULT NULL,
  meta_language    VARCHAR(5)   NULL DEFAULT NULL,   -- pt | en | es
  meta_free        TINYINT(1)   NULL DEFAULT NULL,   -- 1 = acesso gratuito confirmado
  meta_format      VARCHAR(20)  NULL DEFAULT NULL,   -- subformato (documentario, palestra, entrevista, ebook, guia...); vazio = deduzido
  views         INT UNSIGNED NOT NULL DEFAULT 0,
  created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_resource_category FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL,
  CONSTRAINT fk_resource_author FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE SET NULL,
  -- (sem índice FULLTEXT: a busca usa LIKE, e o TiDB não aceita FULLTEXT)
  INDEX idx_resources_published (published, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS favorites (
  user_id     INT UNSIGNED NOT NULL,
  resource_id INT UNSIGNED NOT NULL,
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, resource_id),
  CONSTRAINT fk_fav_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_fav_resource FOREIGN KEY (resource_id) REFERENCES resources(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS history (
  id          BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id     INT UNSIGNED NOT NULL,
  resource_id INT UNSIGNED NOT NULL,
  viewed_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_hist_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_hist_resource FOREIGN KEY (resource_id) REFERENCES resources(id) ON DELETE CASCADE,
  INDEX idx_hist_user_date (user_id, viewed_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS conversations (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id     INT UNSIGNED NOT NULL,
  title       VARCHAR(150) NOT NULL DEFAULT 'Nova conversa',
  category_id INT UNSIGNED DEFAULT NULL,
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_conv_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_conv_category FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL,
  INDEX idx_conv_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS messages (
  id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  conversation_id INT UNSIGNED NOT NULL,
  role            ENUM('user','assistant','system') NOT NULL,
  content         LONGTEXT NOT NULL,
  sources         VARCHAR(200) NULL DEFAULT NULL,   -- ids dos materiais da Biblioteca citados pela IA (migração 009)
  created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_msg_conv FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE,
  INDEX idx_msg_conv (conversation_id, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Avaliação das respostas da Conect IA (migração 011). Não guarda texto de pergunta nem de resposta:
-- só a nota (1 = útil, -1 = não ajudou), um motivo de lista fechada e quantos materiais a resposta citou.
CREATE TABLE IF NOT EXISTS ai_ratings (
  id          BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id     INT UNSIGNED NOT NULL,
  message_id  BIGINT UNSIGNED NULL DEFAULT NULL,      -- vira NULL se a conversa for apagada (a nota fica anônima)
  rating      TINYINT NOT NULL,
  reason      VARCHAR(20) NULL DEFAULT NULL,          -- incorreta | confusa | generica | longa | outro
  cited       TINYINT UNSIGNED NOT NULL DEFAULT 0,
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_ai_rating_msg (user_id, message_id),
  KEY idx_ai_rating_date (created_at),
  CONSTRAINT fk_ai_rating_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_ai_rating_msg FOREIGN KEY (message_id) REFERENCES messages(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS reminders (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id     INT UNSIGNED NOT NULL,
  title       VARCHAR(150) NOT NULL,
  notes       VARCHAR(500) DEFAULT NULL,
  due_at      DATETIME DEFAULT NULL,
  done        TINYINT(1) NOT NULL DEFAULT 0,
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_rem_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS checklist_items (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id     INT UNSIGNED NOT NULL,
  label       VARCHAR(200) NOT NULL,
  done        TINYINT(1) NOT NULL DEFAULT 0,
  position    SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_chk_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS notification_reads (
  user_id         INT UNSIGNED NOT NULL,
  notification_id VARCHAR(50)  NOT NULL,
  read_at         DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, notification_id),
  CONSTRAINT fk_notif_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================================
-- MIGRAÇÃO (para bancos já existentes, criados antes desta versão)
-- =====================================================================
-- Garante que avatar_url comporte uma foto em base64 (não só uma URL
-- curta). Rodar de novo não tem efeito colateral se já estiver certo.
ALTER TABLE users MODIFY COLUMN avatar_url LONGTEXT DEFAULT NULL;
-- Notificações persistentes (tabela notification_reads + colunas internal_notifications/high_contrast):
-- em bancos já existentes rode  node database/migracoes/001-notificacoes.js --sim


-- Plano, pessoa de confiança e avisos do Modo crise (ver 005-plano-aviso-confianca.sql)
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

-- Primeiros passos, preferências de leitura, evolução e opiniões (ver 006-perfil-evolucao-opiniao.sql)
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

-- Mundo TEA (migração 012): uma linha por atividade concluída (desafio ou história). Pontos calculados pelo servidor.
-- Educativo: não avalia, não diagnostica e não classifica ninguém. Sem texto livre.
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

-- Limite de tentativas compartilhado entre instâncias (Vercel). Só guarda hash da chave e contagens temporárias (ver 007).
-- Minha Rotina (migração 013): rotinas visuais e suas atividades, por conta.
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

-- Fase 2 (migração 014): progresso nas páginas de conteúdo e Comunicador visual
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

CREATE TABLE IF NOT EXISTS rate_limits (
  k        CHAR(64)        NOT NULL,
  hits     INT UNSIGNED    NOT NULL DEFAULT 0,
  reset_at BIGINT UNSIGNED NOT NULL,
  PRIMARY KEY (k),
  KEY idx_rate_reset (reset_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
