# 4. Banco de dados

SGBD: **MySQL 8 / MariaDB 10.5+** (InnoDB, utf8mb4). Script de criação: `backend/database/banco-completo.sql` (nuvem: `banco-completo-nuvem.sql`). **10 tabelas**, 9 temas, 107 materiais e 3 contas de teste.

> Este arquivo é **gerado automaticamente** do banco real por `docs/gerar-docs-tecnicos.js`.

## 4.1 Diagrama entidade-relacionamento

```mermaid
erDiagram
  resources ||--o{ favorites : "resource_id"
  users ||--o{ favorites : "user_id"
  users ||--o{ checklist_items : "user_id"
  users |o--o{ resources : "author_id"
  categories ||--o{ resources : "category_id"
  users ||--|| user_settings : "user_id"
  categories ||--o{ conversations : "category_id"
  users ||--o{ conversations : "user_id"
  resources ||--o{ history : "resource_id"
  users ||--o{ history : "user_id"
  users ||--o{ reminders : "user_id"
  conversations ||--o{ messages : "conversation_id"
```

## 4.2 Relacionamentos (chaves estrangeiras)

| Tabela | Coluna | Referencia | Ao excluir o pai |
|---|---|---|---|
| favorites | resource_id | resources.id | CASCADE |
| favorites | user_id | users.id | CASCADE |
| checklist_items | user_id | users.id | CASCADE |
| resources | author_id | users.id | SET NULL |
| resources | category_id | categories.id | SET NULL |
| user_settings | user_id | users.id | CASCADE |
| conversations | category_id | categories.id | SET NULL |
| conversations | user_id | users.id | CASCADE |
| history | resource_id | resources.id | CASCADE |
| history | user_id | users.id | CASCADE |
| reminders | user_id | users.id | CASCADE |
| messages | conversation_id | conversations.id | CASCADE |

## 4.3 Dicionário de dados

### categories
Temas da biblioteca.

| Coluna | Tipo | Nulo | Chave | Padrão |
|---|---|---|---|---|
| id | int(10) unsigned | NO | PRI |  (auto_increment) |
| name | varchar(100) | NO | UNI |   |
| slug | varchar(100) | NO | UNI |   |
| color | varchar(20) | YES |  | '#5A93E0'  |
| icon | varchar(50) | YES |  | NULL  |

### checklist_items
Itens de checklist do usuário.

| Coluna | Tipo | Nulo | Chave | Padrão |
|---|---|---|---|---|
| id | int(10) unsigned | NO | PRI |  (auto_increment) |
| user_id | int(10) unsigned | NO | MUL |   |
| label | varchar(200) | NO |  |   |
| done | tinyint(1) | NO |  | 0  |
| position | smallint(5) unsigned | NO |  | 0  |
| created_at | datetime | NO |  | current_timestamp()  |

### conversations
Conversas do chat com a IA.

| Coluna | Tipo | Nulo | Chave | Padrão |
|---|---|---|---|---|
| id | int(10) unsigned | NO | PRI |  (auto_increment) |
| user_id | int(10) unsigned | NO | MUL |   |
| title | varchar(150) | NO |  | 'Nova conversa'  |
| category_id | int(10) unsigned | YES | MUL | NULL  |
| created_at | datetime | NO |  | current_timestamp()  |
| updated_at | datetime | NO |  | current_timestamp() (on update current_timestamp()) |

### favorites
Materiais favoritados (N:N usuário–recurso).

| Coluna | Tipo | Nulo | Chave | Padrão |
|---|---|---|---|---|
| user_id | int(10) unsigned | NO | PRI |   |
| resource_id | int(10) unsigned | NO | PRI |   |
| created_at | datetime | NO |  | current_timestamp()  |

### history
Materiais acessados por usuário.

| Coluna | Tipo | Nulo | Chave | Padrão |
|---|---|---|---|---|
| id | bigint(20) unsigned | NO | PRI |  (auto_increment) |
| user_id | int(10) unsigned | NO | MUL |   |
| resource_id | int(10) unsigned | NO | MUL |   |
| viewed_at | datetime | NO |  | current_timestamp()  |

### messages
Mensagens de cada conversa (usuário e assistente).

| Coluna | Tipo | Nulo | Chave | Padrão |
|---|---|---|---|---|
| id | bigint(20) unsigned | NO | PRI |  (auto_increment) |
| conversation_id | int(10) unsigned | NO | MUL |   |
| role | enum('user','assistant','system') | NO |  |   |
| content | longtext | NO |  |   |
| created_at | datetime | NO |  | current_timestamp()  |

### reminders
Lembretes e agenda do usuário.

| Coluna | Tipo | Nulo | Chave | Padrão |
|---|---|---|---|---|
| id | int(10) unsigned | NO | PRI |  (auto_increment) |
| user_id | int(10) unsigned | NO | MUL |   |
| title | varchar(150) | NO |  |   |
| notes | varchar(500) | YES |  | NULL  |
| due_at | datetime | YES |  | NULL  |
| done | tinyint(1) | NO |  | 0  |
| created_at | datetime | NO |  | current_timestamp()  |

### resources
Materiais (artigo, vídeo, livro, PDF, cartilha, podcast).

| Coluna | Tipo | Nulo | Chave | Padrão |
|---|---|---|---|---|
| id | int(10) unsigned | NO | PRI |  (auto_increment) |
| title | varchar(200) | NO | MUL |   |
| summary | varchar(500) | YES |  | NULL  |
| content | longtext | YES |  | NULL  |
| type | enum('artigo','video','livro','pdf','cartilha','podcast','link') | NO |  | 'artigo'  |
| category_id | int(10) unsigned | YES | MUL | NULL  |
| cover_url | varchar(255) | YES |  | NULL  |
| external_url | varchar(600) | YES |  | NULL  |
| read_minutes | smallint(5) unsigned | YES |  | 5  |
| author_id | int(10) unsigned | YES | MUL | NULL  |
| published | tinyint(1) | NO |  | 1  |
| views | int(10) unsigned | NO |  | 0  |
| created_at | datetime | NO |  | current_timestamp()  |
| updated_at | datetime | NO |  | current_timestamp() (on update current_timestamp()) |

### users
Contas de usuário, com papel (user, professional, admin).

| Coluna | Tipo | Nulo | Chave | Padrão |
|---|---|---|---|---|
| id | int(10) unsigned | NO | PRI |  (auto_increment) |
| name | varchar(150) | NO |  |   |
| email | varchar(180) | NO | UNI |   |
| password_hash | varchar(255) | NO |  |   |
| role | enum('user','professional','admin') | NO |  | 'user'  |
| avatar_url | longtext | YES |  | NULL  |
| phone | varchar(30) | YES |  | NULL  |
| birth_date | date | YES |  | NULL  |
| bio | varchar(280) | YES |  | NULL  |
| reset_token | varchar(255) | YES |  | NULL  |
| reset_token_expires | datetime | YES |  | NULL  |
| created_at | datetime | NO |  | current_timestamp()  |
| updated_at | datetime | NO |  | current_timestamp() (on update current_timestamp()) |

### user_settings
Preferências de acessibilidade e notificações (1 por usuário).

| Coluna | Tipo | Nulo | Chave | Padrão |
|---|---|---|---|---|
| user_id | int(10) unsigned | NO | PRI |   |
| theme | enum('light','dark','system') | NO |  | 'system'  |
| font_scale | enum('normal','large','xlarge') | NO |  | 'normal'  |
| reduce_motion | tinyint(1) | NO |  | 0  |
| email_notifications | tinyint(1) | NO |  | 1  |
| push_notifications | tinyint(1) | NO |  | 1  |
| message_sounds | tinyint(1) | NO |  | 1  |
| vibration | tinyint(1) | NO |  | 1  |
| new_resources_alert | tinyint(1) | NO |  | 1  |
| daily_tips | tinyint(1) | NO |  | 1  |
| updated_at | datetime | NO |  | current_timestamp() (on update current_timestamp()) |

## 4.4 Decisões de projeto

- **Senhas** nunca são guardadas em texto: apenas o hash **bcrypt** (`users.password_hash`).
- **Exclusão em cascata**: ao apagar um usuário somem seus favoritos, histórico, conversas, mensagens, lembretes e checklist (privacidade/LGPD).
- **Consultas parametrizadas** (placeholders nomeados do mysql2) em todos os acessos — previnem SQL Injection.
- **`resources.external_url`** (600 caracteres) guarda o link da fonte original: o sistema indica materiais de terceiros sem copiá-los (direitos autorais).
- **`users.role`** (ENUM) sustenta o controle de acesso por papel (RBAC).
