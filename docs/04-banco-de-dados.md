# 4. Banco de dados

SGBD: **MySQL 8 / MariaDB 10.5+** (InnoDB, utf8mb4). Script de criação: `backend/database/banco-completo.sql` (nuvem: `banco-completo-nuvem.sql`). **27 tabelas e 30 chaves estrangeiras** (inclui as estruturas das migrações 007 a 014: `users.session_version`, `rate_limits`, `messages.sources`, as colunas `resources.meta_*`, `ai_ratings`, `mundo_tea_progress`, `routines`, `routine_steps`, `user_content`, `communicator_cards` e `communicator_prefs`), 15 temas, 393 materiais (todos com metadados) e 3 contas de teste (só no instalador local). Todas as tabelas usam `utf8mb4_unicode_ci`.

> Base gerada por `scripts/gerar-docs-tecnicos.js` e **atualizada à mão** na versão 2.0 (migrações 007 a 011) e em 06/12/2026 (migrações 012 a 014, com tabelas e relacionamentos conferidos contra o banco de teste pelo mesmo gerador). Atenção: o gerador também reescreve o `docs/05-api.md` e conecta na porta padrão do MySQL; só rode contra um banco de **teste** e revise o resultado.

## 4.1 Diagrama entidade-relacionamento

```mermaid
erDiagram
  users ||--o{ checklist_items : "user_id"
  categories ||--o{ conversations : "category_id"
  users ||--o{ conversations : "user_id"
  users ||--o{ crisis_alerts : "user_id"
  resources ||--o{ favorites : "resource_id"
  users ||--o{ favorites : "user_id"
  users ||--o{ feedback : "user_id"
  resources ||--o{ history : "resource_id"
  users ||--o{ history : "user_id"
  conversations ||--o{ messages : "conversation_id"
  users ||--o{ notification_reads : "user_id"
  users ||--o{ reminders : "user_id"
  users |o--o{ resources : "author_id"
  categories ||--o{ resources : "category_id"
  users ||--o{ trusted_contacts : "user_id"
  users ||--o{ user_access_prefs : "user_id"
  users ||--o{ user_activity : "user_id"
  users ||--o{ user_milestones : "user_id"
  users ||--o{ user_plan_goals : "user_id"
  users ||--o{ user_profile : "user_id"
  users ||--|| user_settings : "user_id"
  users ||--o{ ai_ratings : "user_id"
  messages |o--o{ ai_ratings : "message_id"
  users ||--o{ mundo_tea_progress : "user_id"
  users ||--o{ routines : "user_id"
  routines ||--o{ routine_steps : "routine_id"
  users ||--o{ routine_steps : "user_id"
  users ||--o{ user_content : "user_id"
  users ||--o{ communicator_cards : "user_id"
  users ||--o{ communicator_prefs : "user_id"
```

## 4.2 Relacionamentos (chaves estrangeiras)

| Tabela | Coluna | Referencia | Ao excluir o pai |
|---|---|---|---|
| checklist_items | user_id | users.id | CASCADE |
| conversations | category_id | categories.id | SET NULL |
| conversations | user_id | users.id | CASCADE |
| crisis_alerts | user_id | users.id | CASCADE |
| favorites | resource_id | resources.id | CASCADE |
| favorites | user_id | users.id | CASCADE |
| feedback | user_id | users.id | CASCADE |
| history | resource_id | resources.id | CASCADE |
| history | user_id | users.id | CASCADE |
| messages | conversation_id | conversations.id | CASCADE |
| notification_reads | user_id | users.id | CASCADE |
| reminders | user_id | users.id | CASCADE |
| resources | author_id | users.id | SET NULL |
| resources | category_id | categories.id | SET NULL |
| trusted_contacts | user_id | users.id | CASCADE |
| user_access_prefs | user_id | users.id | CASCADE |
| user_activity | user_id | users.id | CASCADE |
| user_milestones | user_id | users.id | CASCADE |
| user_plan_goals | user_id | users.id | CASCADE |
| user_profile | user_id | users.id | CASCADE |
| user_settings | user_id | users.id | CASCADE |
| ai_ratings | user_id | users.id | CASCADE |
| ai_ratings | message_id | messages.id | SET NULL (a nota fica anônima, só para contagem) |
| mundo_tea_progress | user_id | users.id | CASCADE |
| routines | user_id | users.id | CASCADE |
| routine_steps | routine_id | routines.id | CASCADE |
| routine_steps | user_id | users.id | CASCADE |
| user_content | user_id | users.id | CASCADE |
| communicator_cards | user_id | users.id | CASCADE |
| communicator_prefs | user_id | users.id | CASCADE |

## 4.3 Dicionário de dados

### ai_ratings
Avaliação 👍/👎 das respostas da Conect IA (migração 011). **Não guarda texto** de pergunta nem de resposta. Uma avaliação por pessoa e por resposta.

| Coluna | Tipo | Nulo | Chave | Padrão |
|---|---|---|---|---|
| id | bigint unsigned | NO | PRI |  (auto_increment) |
| user_id | int unsigned | NO | MUL (único com message_id) |   |
| message_id | bigint unsigned | YES | MUL | NULL (vira NULL se a conversa for apagada) |
| rating | tinyint | NO |  | 1 = útil, -1 = não ajudou |
| reason | varchar(20) | YES |  | incorreta, confusa, generica, longa ou outro (só no 👎) |
| cited | tinyint unsigned | NO |  | 0 (quantos materiais a resposta citou) |
| created_at | datetime | NO | MUL | CURRENT_TIMESTAMP |
| updated_at | datetime | NO |  | CURRENT_TIMESTAMP (on update) |

### categories
Temas da biblioteca.

| Coluna | Tipo | Nulo | Chave | Padrão |
|---|---|---|---|---|
| id | int unsigned | NO | PRI |  (auto_increment) |
| name | varchar(100) | NO | UNI |   |
| slug | varchar(100) | NO | UNI |   |
| color | varchar(20) | YES |  | #5A93E0  |
| icon | varchar(50) | YES |  |   |

### checklist_items
Itens de checklist do usuário.

| Coluna | Tipo | Nulo | Chave | Padrão |
|---|---|---|---|---|
| id | int unsigned | NO | PRI |  (auto_increment) |
| user_id | int unsigned | NO | MUL |   |
| label | varchar(200) | NO |  |   |
| done | tinyint(1) | NO |  | 0  |
| position | smallint unsigned | NO |  | 0  |
| created_at | datetime | NO |  | CURRENT_TIMESTAMP (DEFAULT_GENERATED) |

### communicator_cards

Cartões próprios do Comunicador visual: texto, símbolo **ou** imagem (PNG/JPEG/WebP em base64, até ~110 KB), categoria e ordem (migração 014).


| Coluna | Tipo | Nulo | Chave | Padrão |
|---|---|---|---|---|
| id | int unsigned | NO | PRI |  (auto_increment) |
| user_id | int unsigned | NO | MUL |   |
| category | varchar(20) | NO |  |   |
| text | varchar(80) | NO |  |   |
| symbol | varchar(20) | YES |  |   |
| image | mediumtext | YES |  |   |
| position | smallint unsigned | NO |  | 0  |
| created_at | datetime | NO |  | CURRENT_TIMESTAMP (DEFAULT_GENERATED) |

### communicator_prefs

Preferências do Comunicador: cartões prontos escondidos, frases salvas (JSON de ids) e velocidade da voz; 1 linha por pessoa (migração 014).


| Coluna | Tipo | Nulo | Chave | Padrão |
|---|---|---|---|---|
| user_id | int unsigned | NO | PRI |   |
| hidden | text | YES |  |   |
| phrases | text | YES |  |   |
| voice_rate | decimal(3,2) | NO |  | 1.00  |
| updated_at | datetime | NO |  | CURRENT_TIMESTAMP (DEFAULT_GENERATED on update CURRENT_TIMESTAMP) |

### conversations
Conversas do chat com a IA.

| Coluna | Tipo | Nulo | Chave | Padrão |
|---|---|---|---|---|
| id | int unsigned | NO | PRI |  (auto_increment) |
| user_id | int unsigned | NO | MUL |   |
| title | varchar(150) | NO |  | Nova conversa  |
| category_id | int unsigned | YES | MUL |   |
| created_at | datetime | NO |  | CURRENT_TIMESTAMP (DEFAULT_GENERATED) |
| updated_at | datetime | NO |  | CURRENT_TIMESTAMP (DEFAULT_GENERATED on update CURRENT_TIMESTAMP) |

### crisis_alerts
Registro dos avisos do Modo crise: quando, resultado e hash do destinatário (sem o texto da mensagem).

| Coluna | Tipo | Nulo | Chave | Padrão |
|---|---|---|---|---|
| id | int unsigned | NO | PRI |  (auto_increment) |
| user_id | int unsigned | NO | MUL |   |
| recipient_hash | char(64) | NO | MUL |   |
| status | enum('accepted','failed') | NO |  |   |
| provider_id | varchar(80) | YES |  |   |
| failure | varchar(40) | YES |  |   |
| created_at | datetime | NO |  | CURRENT_TIMESTAMP (DEFAULT_GENERATED) |

### favorites
Materiais favoritados (N:N usuário–recurso).

| Coluna | Tipo | Nulo | Chave | Padrão |
|---|---|---|---|---|
| user_id | int unsigned | NO | PRI |   |
| resource_id | int unsigned | NO | PRI |   |
| created_at | datetime | NO |  | CURRENT_TIMESTAMP (DEFAULT_GENERATED) |

### feedback
Opiniões enviadas (privadas): tipo, recurso, página, nota, comentário e status.

| Coluna | Tipo | Nulo | Chave | Padrão |
|---|---|---|---|---|
| id | int unsigned | NO | PRI |  (auto_increment) |
| user_id | int unsigned | NO | MUL |   |
| kind | enum('tool','library','general','problem','suggestion') | NO |  |   |
| target | varchar(60) | YES |  |   |
| page | varchar(120) | YES |  |   |
| rating | tinyint | YES |  |   |
| comment | varchar(1000) | YES |  |   |
| status | enum('new','read','done') | NO | MUL | new  |
| created_at | datetime | NO |  | CURRENT_TIMESTAMP (DEFAULT_GENERATED) |

### history
Materiais acessados por usuário.

| Coluna | Tipo | Nulo | Chave | Padrão |
|---|---|---|---|---|
| id | bigint unsigned | NO | PRI |  (auto_increment) |
| user_id | int unsigned | NO | MUL |   |
| resource_id | int unsigned | NO | MUL |   |
| viewed_at | datetime | NO |  | CURRENT_TIMESTAMP (DEFAULT_GENERATED) |

### messages
Mensagens de cada conversa (usuário e assistente).

| Coluna | Tipo | Nulo | Chave | Padrão |
|---|---|---|---|---|
| id | bigint unsigned | NO | PRI |  (auto_increment) |
| conversation_id | int unsigned | NO | MUL |   |
| role | enum('user','assistant','system') | NO |  |   |
| content | longtext | NO |  |   |
| sources | varchar(200) | YES |  | NULL — ids dos materiais da Biblioteca citados pela IA (migração 009) |
| created_at | datetime | NO |  | CURRENT_TIMESTAMP (DEFAULT_GENERATED) |

### mundo_tea_progress

Cada atividade concluída no Mundo TEA (desafio ou história), com os pontos calculados **no servidor** e o desfecho: base de pontos, medalhas e histórico (migração 012).


| Coluna | Tipo | Nulo | Chave | Padrão |
|---|---|---|---|---|
| id | bigint unsigned | NO | PRI |  (auto_increment) |
| user_id | int unsigned | NO | MUL |   |
| kind | enum('desafio','historia') | NO |  |   |
| ref | varchar(60) | NO |  |   |
| points | smallint unsigned | NO |  | 0  |
| score | tinyint unsigned | YES |  |   |
| total | tinyint unsigned | YES |  |   |
| outcome | varchar(20) | YES |  |   |
| created_at | datetime | NO |  | CURRENT_TIMESTAMP (DEFAULT_GENERATED) |

### notification_reads
Notificações já marcadas como lidas por usuário.

| Coluna | Tipo | Nulo | Chave | Padrão |
|---|---|---|---|---|
| user_id | int unsigned | NO | PRI |   |
| notification_id | varchar(50) | NO | PRI |   |
| read_at | datetime | NO |  | CURRENT_TIMESTAMP (DEFAULT_GENERATED) |

### reminders
Lembretes e agenda do usuário.

| Coluna | Tipo | Nulo | Chave | Padrão |
|---|---|---|---|---|
| id | int unsigned | NO | PRI |  (auto_increment) |
| user_id | int unsigned | NO | MUL |   |
| title | varchar(150) | NO |  |   |
| notes | varchar(500) | YES |  |   |
| due_at | datetime | YES |  |   |
| done | tinyint(1) | NO |  | 0  |
| created_at | datetime | NO |  | CURRENT_TIMESTAMP (DEFAULT_GENERATED) |

### resources
Materiais (artigo, vídeo, livro, PDF, cartilha, podcast).

| Coluna | Tipo | Nulo | Chave | Padrão |
|---|---|---|---|---|
| id | int unsigned | NO | PRI |  (auto_increment) |
| title | varchar(200) | NO | MUL |   |
| summary | varchar(500) | YES |  |   |
| content | longtext | YES |  |   |
| type | enum('artigo','video','livro','pdf','cartilha','podcast','link') | NO |  | artigo  |
| category_id | int unsigned | YES | MUL |   |
| cover_url | varchar(255) | YES |  |   |
| external_url | varchar(600) | YES |  |   |
| read_minutes | smallint unsigned | YES |  | 5  |
| author_id | int unsigned | YES | MUL |   |
| published | tinyint(1) | NO |  | 1 (0 = rascunho: só o autor e a administração veem) |
| meta_audiences | varchar(255) | YES |  | públicos separados por vírgula (migração 010) |
| meta_age | varchar(20) | YES |  | todas, infancia, adolescencia ou adulto |
| meta_stage | varchar(20) | YES |  | todas, infantil, fundamental, medio ou superior |
| meta_institution | varchar(255) | YES |  | instituição ou autoria |
| meta_language | varchar(5) | YES |  | pt, en ou es |
| meta_free | tinyint(1) | YES |  | 1 = acesso gratuito confirmado |
| meta_format | varchar(20) | YES |  | subformato opcional (documentário, palestra, e-book, guia...); vazio = deduzido pelo título e pelo tipo (migração 014) |
| views | int unsigned | NO |  | 0  |
| created_at | datetime | NO |  | CURRENT_TIMESTAMP (DEFAULT_GENERATED) |
| updated_at | datetime | NO |  | CURRENT_TIMESTAMP (DEFAULT_GENERATED on update CURRENT_TIMESTAMP) |

### rate_limits
Contadores do limite de tentativas compartilhado entre instâncias do Vercel (migração 007). A chave é um **hash SHA-256**: não guarda e-mail nem IP em texto.

| Coluna | Tipo | Nulo | Chave | Padrão |
|---|---|---|---|---|
| k | char(64) | NO | PRI |   |
| hits | int unsigned | NO |  | 0 |
| reset_at | bigint unsigned | NO | MUL |   |

### routines

Rotinas visuais da pessoa (Minha Rotina): título, período e situação (migração 013).


| Coluna | Tipo | Nulo | Chave | Padrão |
|---|---|---|---|---|
| id | int unsigned | NO | PRI |  (auto_increment) |
| user_id | int unsigned | NO | MUL |   |
| title | varchar(80) | NO |  |   |
| period | enum('manha','escola','tarde','noite','outro') | NO |  | outro  |
| created_at | datetime | NO |  | CURRENT_TIMESTAMP (DEFAULT_GENERATED) |
| updated_at | datetime | NO |  | CURRENT_TIMESTAMP (DEFAULT_GENERATED on update CURRENT_TIMESTAMP) |

### routine_steps

Atividades de cada rotina, em sequência, com símbolo, duração e quando foi concluída (migração 013).


| Coluna | Tipo | Nulo | Chave | Padrão |
|---|---|---|---|---|
| id | int unsigned | NO | PRI |  (auto_increment) |
| routine_id | int unsigned | NO | MUL |   |
| user_id | int unsigned | NO | MUL |   |
| position | smallint unsigned | NO |  | 0  |
| title | varchar(80) | NO |  |   |
| description | varchar(300) | YES |  |   |
| time_at | char(5) | YES |  |   |
| icon | varchar(20) | YES |  |   |
| image | mediumtext | YES |  |   |
| done | tinyint(1) | NO |  | 0  |
| done_at | datetime | YES |  |   |
| created_at | datetime | NO |  | CURRENT_TIMESTAMP (DEFAULT_GENERATED) |

### trusted_contacts
Pessoa de confiança do Modo crise, com o registro da autorização (1 por usuário).

| Coluna | Tipo | Nulo | Chave | Padrão |
|---|---|---|---|---|
| user_id | int unsigned | NO | PRI |   |
| contact_name | varchar(80) | NO |  |   |
| contact_email | varchar(190) | NO |  |   |
| sender_name | varchar(60) | NO |  |   |
| consent_at | datetime | NO |  |   |
| updated_at | datetime | NO |  | CURRENT_TIMESTAMP (DEFAULT_GENERATED on update CURRENT_TIMESTAMP) |

### user_access_prefs
Preferências de leitura: espaço entre linhas e letras, leitura simplificada.

| Coluna | Tipo | Nulo | Chave | Padrão |
|---|---|---|---|---|
| user_id | int unsigned | NO | PRI |   |
| line_spacing | enum('normal','medium','large') | NO |  | normal  |
| letter_spacing | enum('normal','medium','large') | NO |  | normal  |
| simple_reading | tinyint(1) | NO |  | 0  |
| updated_at | datetime | NO |  | CURRENT_TIMESTAMP (DEFAULT_GENERATED on update CURRENT_TIMESTAMP) |

### user_activity
Atividades reais registradas pelo uso (ferramenta aberta, objetivos salvos, etapa concluída), base da Minha evolução.

| Coluna | Tipo | Nulo | Chave | Padrão |
|---|---|---|---|---|
| id | bigint unsigned | NO | PRI |  (auto_increment) |
| user_id | int unsigned | NO | MUL |   |
| kind | enum('tool','goals','task') | NO |  |   |
| ref | varchar(60) | NO |  |   |
| created_at | datetime | NO |  | CURRENT_TIMESTAMP (DEFAULT_GENERATED) |

### user_content

O que a pessoa fez em cada página de conteúdo (Conhecimento, Situações, Famílias e Educadores): favorito, visitas e lido/concluído, **sem texto livre**. Chave (user_id, kind, ref) (migração 014).


| Coluna | Tipo | Nulo | Chave | Padrão |
|---|---|---|---|---|
| user_id | int unsigned | NO | PRI |   |
| kind | enum('conhecimento','situacao','apoio') | NO | PRI |   |
| ref | varchar(60) | NO | PRI |   |
| favorite | tinyint(1) | NO |  | 0  |
| visits | smallint unsigned | NO |  | 0  |
| done | tinyint(1) | NO |  | 0  |
| first_at | datetime | NO |  | CURRENT_TIMESTAMP (DEFAULT_GENERATED) |
| last_at | datetime | NO |  | CURRENT_TIMESTAMP (DEFAULT_GENERATED) |
| done_at | datetime | YES |  |   |

### user_milestones
Conquistas escritas pelo usuário e conquistas automáticas que ele ocultou.

| Coluna | Tipo | Nulo | Chave | Padrão |
|---|---|---|---|---|
| id | int unsigned | NO | PRI |  (auto_increment) |
| user_id | int unsigned | NO | MUL |   |
| kind | enum('own','hidden') | NO |  |   |
| text | varchar(140) | YES |  |   |
| ref | varchar(40) | YES |  |   |
| created_at | datetime | NO |  | CURRENT_TIMESTAMP (DEFAULT_GENERATED) |

### user_plan_goals
Temas escolhidos no Meu plano (um por linha).

| Coluna | Tipo | Nulo | Chave | Padrão |
|---|---|---|---|---|
| user_id | int unsigned | NO | PRI |   |
| goal_id | varchar(30) | NO | PRI |   |
| created_at | datetime | NO |  | CURRENT_TIMESTAMP (DEFAULT_GENERATED) |

### user_profile
Primeiros passos: como a pessoa usa a plataforma e seus interesses (só para sugerir conteúdo).

| Coluna | Tipo | Nulo | Chave | Padrão |
|---|---|---|---|---|
| user_id | int unsigned | NO | PRI |   |
| onboarding | enum('pending','done','skipped') | NO |  | pending  |
| role_choice | varchar(20) | YES |  |   |
| interests | varchar(200) | NO |  |   |
| updated_at | datetime | NO |  | CURRENT_TIMESTAMP (DEFAULT_GENERATED on update CURRENT_TIMESTAMP) |

### user_settings
Preferências de acessibilidade e notificações (1 por usuário).

| Coluna | Tipo | Nulo | Chave | Padrão |
|---|---|---|---|---|
| user_id | int unsigned | NO | PRI |   |
| theme | enum('light','dark','system') | NO |  | system  |
| font_scale | enum('normal','large','xlarge') | NO |  | normal  |
| reduce_motion | tinyint(1) | NO |  | 0  |
| email_notifications | tinyint(1) | NO |  | 1  |
| push_notifications | tinyint(1) | NO |  | 1  |
| message_sounds | tinyint(1) | NO |  | 1  |
| vibration | tinyint(1) | NO |  | 1  |
| new_resources_alert | tinyint(1) | NO |  | 1  |
| daily_tips | tinyint(1) | NO |  | 1  |
| internal_notifications | tinyint(1) | NO |  | 1  |
| high_contrast | tinyint(1) | NO |  | 0  |
| updated_at | datetime | NO |  | CURRENT_TIMESTAMP (DEFAULT_GENERATED on update CURRENT_TIMESTAMP) |

### users
Contas de usuário, com papel (user, professional, admin).

| Coluna | Tipo | Nulo | Chave | Padrão |
|---|---|---|---|---|
| id | int unsigned | NO | PRI |  (auto_increment) |
| name | varchar(150) | NO |  |   |
| email | varchar(180) | NO | UNI |   |
| password_hash | varchar(255) | NO |  |   |
| role | enum('user','professional','admin') | NO |  | user  |
| avatar_url | longtext | YES |  |   |
| phone | varchar(30) | YES |  |   |
| birth_date | date | YES |  |   |
| bio | varchar(280) | YES |  |   |
| reset_token | varchar(255) | YES |  |   |
| reset_token_expires | datetime | YES |  |   |
| session_version | int unsigned | NO |  | 0 — trocar a senha incrementa e encerra as sessões antigas (migração 007) |
| created_at | datetime | NO |  | CURRENT_TIMESTAMP (DEFAULT_GENERATED) |
| updated_at | datetime | NO |  | CURRENT_TIMESTAMP (DEFAULT_GENERATED on update CURRENT_TIMESTAMP) |

## 4.4 Decisões de projeto

- **Senhas** nunca são guardadas em texto: apenas o hash **bcrypt** (`users.password_hash`).
- **Exclusão em cascata**: ao apagar um usuário somem seus favoritos, histórico, conversas, mensagens, lembretes e checklist (privacidade/LGPD).
- **Consultas parametrizadas** (placeholders nomeados do mysql2) em todos os acessos — previnem SQL Injection.
- **`resources.external_url`** (600 caracteres) guarda o link da fonte original: o sistema indica materiais de terceiros sem copiá-los (direitos autorais).
- **`users.role`** (ENUM) sustenta o controle de acesso por papel (RBAC).
- **Migrações só aditivas** (007 a 011): cada uma acrescenta colunas ou tabelas, é idempotente e tem um `-desfazer`. O código funciona com bancos que ainda não as receberam (com o recurso correspondente desligado).
- **Avaliações da IA sem conteúdo**: `ai_ratings` guarda só a nota; apagar a conversa mantém uma contagem anônima e excluir a conta apaga as avaliações.
