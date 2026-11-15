# 5. API REST

Base: `/api` (Express 4). Formato JSON. Autenticação por **JWT** no cabeçalho `Authorization: Bearer <token>`.

> Gerado automaticamente das rotas por `docs/gerar-docs-tecnicos.js`. Legenda de acesso: **Público**, **Login** (qualquer usuário autenticado), **Papel** (exige perfil).

## Autenticação

| Método | Endpoint | Acesso |
|---|---|---|
| POST | `/api/auth/register` | Público |
| POST | `/api/auth/login` | Público |
| POST | `/api/auth/forgot-password` | Público |
| POST | `/api/auth/reset-password` | Público |
| GET | `/api/auth/me` | Login |

## Usuário (perfil e preferências)

| Método | Endpoint | Acesso |
|---|---|---|
| PUT | `/api/users/profile` | Login |
| PUT | `/api/users/password` | Login |
| GET | `/api/users/settings` | Login |
| PUT | `/api/users/settings` | Login |

## Biblioteca de recursos

| Método | Endpoint | Acesso |
|---|---|---|
| GET | `/api/resources` | Público |
| GET | `/api/resources/:id` | Público (usa login se houver) |
| POST | `/api/resources` | Papel: admin, professional |
| PUT | `/api/resources/:id` | Papel: admin, professional |
| DELETE | `/api/resources/:id` | Papel: admin |
| POST | `/api/resources/:id/favorite` | Login |

## Temas

| Método | Endpoint | Acesso |
|---|---|---|
| GET | `/api/categories` | Público |
| POST | `/api/categories` | Papel: admin |
| DELETE | `/api/categories/:id` | Papel: admin |

## Favoritos

| Método | Endpoint | Acesso |
|---|---|---|
| GET | `/api/favorites` | Login |

## Histórico

| Método | Endpoint | Acesso |
|---|---|---|
| GET | `/api/history` | Login |
| DELETE | `/api/history` | Login |

## Chat com IA

| Método | Endpoint | Acesso |
|---|---|---|
| GET | `/api/chat/conversations` | Login |
| POST | `/api/chat/conversations` | Login |
| GET | `/api/chat/conversations/:id` | Login |
| PUT | `/api/chat/conversations/:id` | Login |
| DELETE | `/api/chat/conversations/:id` | Login |
| POST | `/api/chat/conversations/:id/messages` | Login |

## Ferramentas (lembretes e checklist)

| Método | Endpoint | Acesso |
|---|---|---|
| GET | `/api/tools/reminders` | Login |
| POST | `/api/tools/reminders` | Login |
| PUT | `/api/tools/reminders/:id/toggle` | Login |
| DELETE | `/api/tools/reminders/:id` | Login |
| GET | `/api/tools/checklist` | Login |
| POST | `/api/tools/checklist` | Login |
| PUT | `/api/tools/checklist/:id/toggle` | Login |
| DELETE | `/api/tools/checklist/:id` | Login |

## Administração

| Método | Endpoint | Acesso |
|---|---|---|
| GET | `/api/admin/stats` | Papel: admin |
| GET | `/api/admin/users` | Papel: admin |
| PUT | `/api/admin/users/:id/role` | Papel: admin |
| DELETE | `/api/admin/users/:id` | Papel: admin |

## IA (Gemini)

| Método | Endpoint | Acesso |
|---|---|---|
| GET | `/api/ai/health` | Público |
| POST | `/api/ai/chat` | Público |

## Infraestrutura

| Método | Endpoint | Acesso |
|---|---|---|
| GET | `/api/health` | Público |

**Total: 42 endpoints.**

## Padrões

- Sucesso: 200/201 (204 sem corpo). Erros: `{ "error": "mensagem em português" }` com 400, 401, 403, 404, 409, 413, 429, 500, 503.
- Rota inexistente: 404 em JSON. Limite de 30 mensagens/min por IP na IA. Corpo JSON limitado a 2 MB.
- As rotas principais (autenticação, recursos, favoritos, histórico, chat, ferramentas, preferências e administração) são exercitadas pelos 41 testes automatizados (`backend/tests/api.test.js`). Recuperação de senha e algumas ações de administração ainda não têm teste (veja docs/07-testes.md).
