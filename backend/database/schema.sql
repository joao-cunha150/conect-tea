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
  created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_users_email (email)
) ENGINE=InnoDB;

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
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS categories (
  id      INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name    VARCHAR(100) NOT NULL UNIQUE,
  slug    VARCHAR(100) NOT NULL UNIQUE,
  color   VARCHAR(20)  DEFAULT '#5A93E0',
  icon    VARCHAR(50)  DEFAULT NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS resources (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  title         VARCHAR(200) NOT NULL,
  summary       VARCHAR(500) DEFAULT NULL,
  content       LONGTEXT     DEFAULT NULL,
  type          ENUM('artigo','video','livro','pdf','cartilha','podcast','link') NOT NULL DEFAULT 'artigo',
  category_id   INT UNSIGNED DEFAULT NULL,
  cover_url     VARCHAR(255) DEFAULT NULL,
  external_url  VARCHAR(255) DEFAULT NULL,
  read_minutes  SMALLINT UNSIGNED DEFAULT 5,
  author_id     INT UNSIGNED DEFAULT NULL,
  published     TINYINT(1) NOT NULL DEFAULT 1,
  views         INT UNSIGNED NOT NULL DEFAULT 0,
  created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_resource_category FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL,
  CONSTRAINT fk_resource_author FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE SET NULL,
  FULLTEXT INDEX ft_resource_search (title, summary, content)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS favorites (
  user_id     INT UNSIGNED NOT NULL,
  resource_id INT UNSIGNED NOT NULL,
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, resource_id),
  CONSTRAINT fk_fav_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_fav_resource FOREIGN KEY (resource_id) REFERENCES resources(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS history (
  id          BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id     INT UNSIGNED NOT NULL,
  resource_id INT UNSIGNED NOT NULL,
  viewed_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_hist_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_hist_resource FOREIGN KEY (resource_id) REFERENCES resources(id) ON DELETE CASCADE,
  INDEX idx_hist_user_date (user_id, viewed_at)
) ENGINE=InnoDB;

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
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS messages (
  id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  conversation_id INT UNSIGNED NOT NULL,
  role            ENUM('user','assistant','system') NOT NULL,
  content         LONGTEXT NOT NULL,
  created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_msg_conv FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE,
  INDEX idx_msg_conv (conversation_id, created_at)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS reminders (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id     INT UNSIGNED NOT NULL,
  title       VARCHAR(150) NOT NULL,
  notes       VARCHAR(500) DEFAULT NULL,
  due_at      DATETIME DEFAULT NULL,
  done        TINYINT(1) NOT NULL DEFAULT 0,
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_rem_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS checklist_items (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id     INT UNSIGNED NOT NULL,
  label       VARCHAR(200) NOT NULL,
  done        TINYINT(1) NOT NULL DEFAULT 0,
  position    SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_chk_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS notification_reads (
  user_id         INT UNSIGNED NOT NULL,
  notification_id VARCHAR(50)  NOT NULL,
  read_at         DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, notification_id),
  CONSTRAINT fk_notif_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- =====================================================================
-- MIGRAÇÃO (para bancos já existentes, criados antes desta versão)
-- =====================================================================
-- Garante que avatar_url comporte uma foto em base64 (não só uma URL
-- curta). Rodar de novo não tem efeito colateral se já estiver certo.
ALTER TABLE users MODIFY COLUMN avatar_url LONGTEXT DEFAULT NULL;
-- Notificações persistentes (tabela notification_reads + colunas internal_notifications/high_contrast):
-- em bancos já existentes rode  node database/migrar-notificacoes.js --sim

