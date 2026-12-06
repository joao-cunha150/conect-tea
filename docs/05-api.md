# 5. API REST

Base: `/api` (Express 4). Formato JSON. Autenticação por **JWT** no cabeçalho `Authorization: Bearer <token>`.

> Gerado das rotas por `scripts/gerar-docs-tecnicos.js` e completado à mão (descrições e limites). Atualizado em 06/12/2026 com as rotas de Mundo TEA, Minha Rotina, Conteúdos e Comunicador. Legenda de acesso: **Público**, **Login** (qualquer usuário autenticado), **Papel** (exige perfil).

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
| GET | `/api/users/me/export` | Login. Todos os dados da própria conta em JSON (arquivo para baixar; sem hash de senha nem tokens). Limite: 10/hora |
| DELETE | `/api/users/me` | Login. Exclui a própria conta. Corpo: `{ password, confirm: "EXCLUIR MINHA CONTA" }`. 409 se for o único administrador |
| PUT | `/api/users/password` | Login (encerra as outras sessões e devolve `token` novo para a atual) |
| GET | `/api/users/settings` | Login |
| PUT | `/api/users/settings` | Login |
| GET | `/api/users/plan` | Login |
| PUT | `/api/users/plan` | Login |

## Biblioteca de recursos

| Método | Endpoint | Acesso |
|---|---|---|
| GET | `/api/resources` | Público |
| GET | `/api/resources/:id` | Público (usa login se houver). Rascunho (não publicado): só admin ou o profissional autor; para os demais, 404 |
| POST | `/api/resources` | Papel: admin, professional |
| PUT | `/api/resources/:id` | Papel: admin (qualquer material) ou professional (só os que ele criou; senão 403) |
| DELETE | `/api/resources/:id` | Papel: admin |
| POST | `/api/resources/:id/favorite` | Login |

## Temas

| Método | Endpoint | Acesso |
|---|---|---|
| GET | `/api/categories` | Público |
| POST | `/api/categories` | Papel: admin |
| PUT | `/api/categories/:id` | Papel: admin (nome e cor; o slug não muda) |
| DELETE | `/api/categories/:id` | Papel: admin (recusa com 409 tema que tenha materiais) |
| GET | `/api/resources/meta-options` | Papel: admin ou profissional (listas dos metadados e se o banco tem a migração 010) |
| GET | `/api/resources/manage?scope=drafts|all|mine&search=&page=` | Papel: admin ou profissional (profissional vê **sempre** só os próprios materiais, publicados e rascunhos) |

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
| POST | `/api/chat/conversations/:id/messages/:messageId/regenerate` | Login (refaz a resposta da IA com o histórico do banco e salva; apaga a avaliação da versão anterior) |
| PUT | `/api/chat/conversations/:id/messages/:messageId/rating` | Login, só a dona da conversa. Corpo `{ rating: "up" | "down" | null, reason? }`; `reason` (só com "down"): `incorreta`, `confusa`, `generica`, `longa`, `outro`. Não recebe texto. 503 sem a migração 011 |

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
| GET | `/api/admin/users` | Papel: admin. Parâmetros `page`, `limit` (até 100), `search` (nome ou e-mail), `role`; devolve `users`, `total`, `page`, `limit`, `pages` |
| PUT | `/api/admin/users/:id/role` | Papel: admin |
| DELETE | `/api/admin/users/:id` | Papel: admin |
| GET | `/api/admin/feedback` | Papel: admin |
| PUT | `/api/admin/feedback/:id/status` | Papel: admin |
| GET | `/api/admin/categories` | Papel: admin (temas com a quantidade de materiais publicados e rascunhos) |
| GET | `/api/admin/ai-ratings?dias=30` | Papel: admin (resumo 👍/👎 da Conect IA: só contagens, motivos e semanas; nada de texto nem de quem avaliou) |

## IA (Gemini)

| Método | Endpoint | Acesso |
|---|---|---|
| GET | `/api/ai/health` | Público |
| POST | `/api/ai/chat` | Login. Resposta avulsa, sem salvar conversa (ver `docs/14-conect-ia-gemini.md`). Limites: 15/min e 200/dia por conta |

## /api/notifications

| Método | Endpoint | Acesso |
|---|---|---|
| GET | `/api/notifications` | Login |
| POST | `/api/notifications/read` | Login |

## /api/dashboard

| Método | Endpoint | Acesso |
|---|---|---|
| GET | `/api/dashboard` | Login |

## /api/crisis

| Método | Endpoint | Acesso |
|---|---|---|
| GET | `/api/crisis/contact` | Login |
| PUT | `/api/crisis/contact` | Login |
| DELETE | `/api/crisis/contact` | Login |
| POST | `/api/crisis/alert` | Login |

## /api/me

| Método | Endpoint | Acesso |
|---|---|---|
| GET | `/api/me/profile` | Login |
| PUT | `/api/me/profile` | Login |
| GET | `/api/me/access` | Login |
| PUT | `/api/me/access` | Login |
| POST | `/api/me/activity` | Login |
| GET | `/api/me/evolution` | Login |
| POST | `/api/me/milestones` | Login |
| DELETE | `/api/me/milestones/:id` | Login |
| POST | `/api/me/milestones/hide` | Login |
| DELETE | `/api/me/milestones/hide/:key` | Login |
| POST | `/api/me/feedback` | Login |
| GET | `/api/me/feedback` | Login |

## Mundo TEA (migração 012)

Pontos calculados **no servidor** a partir das respostas; o cliente não envia pontos. Limite: 30 conclusões/min por conta.

| Método | Endpoint | Acesso |
|---|---|---|
| GET | `/api/mundo/progresso` | Login |
| POST | `/api/mundo/desafios/:id/concluir` | Login |
| POST | `/api/mundo/historias/:id/concluir` | Login |

## Minha Rotina (migração 013)

Cada pessoa só vê e altera as próprias rotinas (404 para rotinas de outra conta). Limite de escrita: 120/min por conta.

| Método | Endpoint | Acesso |
|---|---|---|
| GET | `/api/rotinas/status` | Login |
| GET | `/api/rotinas` | Login |
| POST | `/api/rotinas` | Login |
| GET | `/api/rotinas/:id` | Login |
| PUT | `/api/rotinas/:id` | Login |
| DELETE | `/api/rotinas/:id` | Login |
| POST | `/api/rotinas/:id/recomecar` | Login |
| PUT | `/api/rotinas/:id/ordem` | Login |
| POST | `/api/rotinas/:id/atividades` | Login |
| PUT | `/api/rotinas/:id/atividades/:atividadeId` | Login |
| PUT | `/api/rotinas/:id/atividades/:atividadeId/concluida` | Login |
| DELETE | `/api/rotinas/:id/atividades/:atividadeId` | Login |

## Conteúdos: Conhecimento, Situações, Famílias e Educadores (migração 014)

`:tipo` = `conhecimento`, `situacao` ou `apoio`; `:ref` precisa existir no catálogo do site (404 se não existir). Guarda só favorito, visitas e lido, sem texto livre. Limite de escrita: 120/min por conta.

| Método | Endpoint | Acesso |
|---|---|---|
| GET | `/api/conteudos/status` | Login |
| GET | `/api/conteudos` | Login |
| DELETE | `/api/conteudos/historico` | Login |
| POST | `/api/conteudos/:tipo/:ref/visita` | Login |
| PUT | `/api/conteudos/:tipo/:ref` | Login |

## Comunicador visual (migração 014)

Cartões próprios com texto, símbolo ou imagem (PNG/JPEG/WebP em base64, validados no servidor). Limite de escrita: 120/min por conta.

| Método | Endpoint | Acesso |
|---|---|---|
| GET | `/api/comunicador` | Login |
| PUT | `/api/comunicador/preferencias` | Login |
| PUT | `/api/comunicador/cartoes/ordem` | Login |
| POST | `/api/comunicador/cartoes` | Login |
| PUT | `/api/comunicador/cartoes/:id` | Login |
| DELETE | `/api/comunicador/cartoes/:id` | Login |

## Infraestrutura

| Método | Endpoint | Acesso |
|---|---|---|
| GET | `/api/health` | Público. 200 `{status:'ok', database:'ok'}` ou 503 `{status:'degraded', database:'indisponivel'}` se o banco não responder em 3 s (sem detalhes internos) |

**Total: 100 endpoints** (99 nas rotas de `backend/src/routes/` + `/api/health`).

## Padrões

- Sucesso: 200/201 (204 sem corpo). Erros: `{ "error": "mensagem em português" }` com 400, 401, 403, 404, 409, 413, 429, 500, 503.
- Rota inexistente: 404 em JSON. Limites de tentativa por IP (login 30/15 min, cadastro 10/h, recuperação 10/h) e por conta (5 senhas erradas/15 min, IA 15/min e 200/dia, exportação 10/h, troca de senha 10/15 min, escrita nas funções novas 30–120/min); ver `backend/src/middlewares/rateLimit.js`. Corpo JSON limitado a 2 MB.
- As rotas principais (autenticação, recursos, favoritos, histórico, chat, ferramentas, preferências e administração) são exercitadas pelos testes automatizados de `backend/tests/` (217 testes em 12 arquivos em 06/12/2026; ver `docs/07-testes.md`). Recuperação de senha e algumas ações de administração ainda não têm teste (veja docs/07-testes.md).
