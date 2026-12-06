# 20 · Auditoria final (Fase 4) — 05/12/2026

Auditoria técnica completa da branch `feature/mundo-tea` antes da publicação. Tudo foi feito em **ambiente local e temporário** (MySQL de teste na porta 3407, Gemini simulado, API local). Nenhuma migração foi executada em produção, nada foi publicado, nenhum commit foi feito, `main` e `origin/main` não foram alterados.

## 1. Problemas encontrados e corrigidos

| # | Problema | Correção |
|---|---|---|
| 1 | A bateria `npm test` passava uma vez e falhava ao repetir: o teto de **30 logins por IP em 15 min** (e cadastro/recuperação) era esgotado pelos próprios testes, todos vindos de 127.0.0.1. | Folga **só para testes**: com `LIMITES_TESTE_LOCAL=true` os tetos **por IP** valem ×100 **apenas** para 127.0.0.1/::1, e só se também `SOMENTE_BANCO_LOCAL=true`, `NODE_ENV≠production`, fora do Vercel e sem `TRUST_PROXY`. Em qualquer outro caso o limite é o original. Os limites **por conta** não mudam. Coberto por teste (`seguranca.test.js`, "folga de teste local não vale em produção"). |
| 2 | Testes usavam as contas de teste `demo`, `profissional` e `admin` para ações com limite **por conta** (IA 15/min, exportação 10/h, troca de senha 10/15 min, 5 senhas erradas em 15 min, recuperação de senha 3/h por e-mail, Mundo TEA 30/min, rotina 120/min) e quebravam ao repetir a bateria (na 2ª, 4ª ou 5ª execução, conforme o limite). | Esses testes passaram a usar **contas temporárias** (`backend/tests/support/conta-temporaria.js`), excluídas no fim pela própria rota de exclusão de conta. Nenhum limite foi afrouxado. |
| 3 | A limpeza do teste de Minha Rotina esperava `204` ao excluir a conta; a rota responde `200`. | Aceita `200`/`204`. |
| 3b | O teste do aviso do Modo crise era **sempre pulado** ao repetir a bateria: o contato de teste era fixo e o limite anti-abuso **por destinatário** (24 h) já o bloqueava. | Conta temporária e destinatário único por execução: o teste agora roda de verdade em toda execução. |
| 3c | Os testes cadastravam contas `@teste.local`/`@teste.com` e nunca as excluíam (o banco de **teste** crescia a cada execução). | Todos os testes passaram a excluir as contas que criam (`excluirConta` em `tests/support/conta-temporaria.js`). Conferido: 266 usuários antes e 266 depois de 5 execuções. |
| 4 | CI não tinha a variável da folga de teste. | `.github/workflows/testes.yml`: `LIMITES_TESTE_LOCAL: 'true'` (junto com `SOMENTE_BANCO_LOCAL`). |
| 5 | `verificar-007-011.sql` contava colunas `meta_%` e passaria a dizer **NAO** para a 010 depois da 014 (que cria `meta_format`). | Confere as 6 colunas pelo nome. |
| 6 | Não havia verificador para 012–014 nem roteiro de aplicação; o guia de deploy parava na 011. | Novo `verificar-012-014.sql` (só leitura) + roteiro em `backend/database/README.md` + linhas 012–014 em `docs/13-deploy-vercel.md`. |
| 7 | `LIMITES_TESTE_LOCAL` não estava documentada. | `backend/.env.example` (seção "apenas testes locais") e `docs/07-testes.md`. |
| 8 | `docs/07-testes.md` dizia que recuperação de senha não tinha teste e que o e-mail não existia (desatualizado). | Limitações reescritas conforme o estado real. |
| 9 | O verificador de páginas não conferia acessibilidade. | `verificar-paginas.js` agora checa, no DOM já montado: 1 `h1` visível, imagens sem `alt`, botões/links sem nome acessível e campos sem rótulo. Validado com uma página temporária com erros de propósito (os 4 foram detectados; página removida). |

## 2. Funcionalidades verificadas

- **Login, cadastro, sessão:** regra de senha, bloqueio após 5 senhas erradas, encerramento de sessões ao trocar/redefinir a senha, recuperação de senha (resposta igual para e-mail existente ou não), contas de teste `@conecttea.local` bloqueadas em produção.
- **Permissões:** usuário comum 403 em rotas de admin/edição, sem login 401, profissional edita mas não exclui, admin exclui. Todas as rotas de Mundo TEA, Minha Rotina, Comunicador e Conteúdos estão atrás de `requireAuth` (`router.use`).
- **Isolamento entre usuários:** favoritos, histórico, conversas, rotinas, progresso do Mundo TEA, cartões do Comunicador e progresso de conteúdos — cada consulta filtra por `user_id` e os testes tentam acessar dados de outra conta (404/403).
- **Biblioteca, Central de Conhecimento, Situações, Famílias e Educadores, Comunicador, Mundo TEA, Minha Rotina, Favoritos, Histórico, Minha evolução, Configurações:** cobertos pelos testes de API e pelas 138 verificações de página.
- **Exportação de dados:** cobre **todas as 23 tabelas** ligadas ao usuário (incluindo `mundo_tea_progress`, `routines`, `routine_steps`, `user_content`, `communicator_cards`, `communicator_prefs`), sem a senha. **Exclusão de conta** apaga tudo por `ON DELETE CASCADE`; o único administrador não consegue se excluir.
- **Conect IA:** testada contra o Gemini **simulado** (nunca chama o Google). Sem `GEMINI_API_KEY`, a tela avisa que a IA não está ativa (não inventa resposta).
- **Dados simulados:** o único modo simulado é a **demonstração** (`js/api.js`, dados no navegador), que só liga em `localhost`/arquivo local ou se forçada no próprio navegador. No domínio publicado o padrão é a API real, e `demo.html` recusa entrar com contas de demonstração quando está na API real. O Gemini simulado e o servidor de e-mail falso são usados só nos testes e são ignorados em produção/Vercel.
- **Sem funções inacabadas:** nenhum `TODO`/`FIXME` no código do site e da API.

## 3. Segurança

- **Segredos:** nenhum segredo real versionado; `.env` e `ca.pem` estão no `.gitignore` e no `.vercelignore`; só há senhas de teste e valores de exemplo.
- **Dependências:** `npm audit` → **0 vulnerabilidades**.
- **JWT:** falha fechada sem `JWT_SECRET`; recusa o valor de exemplo; exige 32+ caracteres em produção.
- **Banco:** consultas parametrizadas; colunas de atualização por lista fechada; imagens do Comunicador só `png/jpeg/webp` em base64 com limite de tamanho; conexão de nuvem sempre com TLS verificando o servidor.
- **Navegador:** CSP sem `'unsafe-inline'` em scripts (conferido: nenhuma página tem script ou `on…=` inline); CORS fechado em produção.
- **A nova folga de testes** não enfraquece a segurança: é desligada por várias condições independentes (produção, Vercel, proxy, banco não local) e nunca afeta limites por conta.

## 4. Testes e resultados (reais)

| O quê | Resultado |
|---|---|
| `npm test` completo, **5 vezes seguidas** sem reiniciar nada | 210 testes: **210 aprovados, 0 falhas, 0 pulados** em cada uma (≈11 s cada). Usuários no banco de teste: 266 antes, 266 depois. |
| Em lotes: cada um dos 12 arquivos de teste sozinho | api 41, care 7, conta 13, conteudos 28, dashboard 12, ia 11, me 20, mundo 12, producao 11, rotina 16, seguranca 21, v2 18 — **todos aprovados** |
| `node --check` em todos os arquivos JS do projeto | 181 arquivos, 0 erros |
| `verificar-paginas.js` (35 páginas × celular/tablet/computador + variações, agora com acessibilidade) | **138 verificações, 0 problemas** (sem erro de JS, sem HTTP 4xx/5xx inesperado, sem rolagem horizontal, sem página vazia, sem problema de acessibilidade básica) |
| Verificação estática das 35 páginas | todas com `lang="pt-BR"`, `viewport`, `<title>`, região principal (`<main>` ou `role="main"`), imagens com `alt` |
| Migrações 012, 013, 014 no banco de teste | aplicadas **duas vezes seguidas** sem erro; contagens preservadas (393 materiais) |
| `npm run db:gerar` | `schema.sql` e `banco-completo-nuvem.sql` idênticos aos versionados; `banco-completo.sql` só muda o sal dos hashes das contas de teste (arquivo restaurado) |

**Único limite que ainda vale para a bateria:** o teste "o único administrador não pode se excluir" precisa da conta admin real, e a exclusão tem limite de 10 tentativas em 15 min por conta. Ou seja, dá para rodar `npm test` até **10 vezes em 15 minutos**; depois disso esse teste recebe 429, que é o limite funcionando. Reiniciar a API local zera a contagem (modo memória).

## 5. Migrações pendentes em produção (NÃO executadas)

| Migração | O que faz | Reverter |
|---|---|---|
| `012-mundo-tea.sql` | tabela `mundo_tea_progress` | `012-mundo-tea-desfazer.sql` |
| `013-minha-rotina.sql` | tabelas `routines`, `routine_steps` | `013-minha-rotina-desfazer.sql` |
| `014-fase2-conteudos-comunicador.sql` | tabelas `user_content`, `communicator_cards`, `communicator_prefs` e coluna `resources.meta_format` | `014-fase2-conteudos-comunicador-desfazer.sql` |

Só acrescentam; idempotentes; compatíveis com MySQL 8 e TiDB. Se o banco de produção ainda não tiver 007–011, aplique-as antes (verifique com `verificar-007-011.sql`). Roteiro completo: `backend/database/README.md` → "Roteiro: aplicar 012 a 014".

## 6. Publicação (Vercel + TiDB Cloud)

**Configuração conferida:** `vercel.json` (site em `frontend/`, API em `api/index.js`, CSP, `maxDuration` 30 s), `.vercelignore` (não envia banco, testes, scripts, docs nem `.env`); no Vercel o limite de tentativas usa o banco automaticamente e o `trust proxy` é ligado sozinho; TiDB é detectado pelo endereço e usa TLS com certificado público (não precisa de `DB_SSL_CA`).

**Variáveis de ambiente (só nomes; marcar apenas *Production*):**

| Variável | Obrigatória? |
|---|---|
| `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | sim |
| `JWT_SECRET` (32+ caracteres aleatórios) | sim |
| `NODE_ENV=production` | recomendada (o Vercel já liga as travas de produção) |
| `GEMINI_API_KEY` | para a Conect IA funcionar |
| `GEMINI_MODEL`, `GEMINI_FALLBACK_MODELS` | não (há padrões) |
| `RESEND_API_KEY`, `MAIL_FROM`, `APP_URL` | para recuperação de senha e aviso do Modo crise por e-mail |
| `CRISIS_MAIL_FROM` | não |
| `DB_SSL`, `DB_SSL_CA` | não no TiDB; `DB_SSL_CA` obrigatória no Aiven |
| `ALLOWED_ORIGINS` | só se o site ficar em outro domínio que a API |
| `JWT_EXPIRES_IN`, `RATE_LIMIT_STORE`, `TRUST_PROXY` | não (padrões corretos no Vercel) |

**Nunca definir em produção:** `SOMENTE_BANCO_LOCAL`, `LIMITES_TESTE_LOCAL`, `ALLOW_DEV_RESET_TOKEN`, `GEMINI_API_BASE`, `RESEND_API_URL`, `DB_SSL_INSECURE` — `SOMENTE_BANCO_LOCAL` faria a API **recusar** o banco de nuvem; `LIMITES_TESTE_LOCAL`, `ALLOW_DEV_RESET_TOKEN`, `GEMINI_API_BASE` e `RESEND_API_URL` são ignoradas no Vercel/produção, mas não devem existir lá; `DB_SSL_INSECURE` desligaria a verificação do certificado do banco.

**Antes do deploy (pendências):**
1. Autorizar e fazer o commit desta branch, revisar e fazer o merge na `main` (nada disso foi feito).
2. **Backup** do banco de produção.
3. Rodar `verificar-007-011.sql` e `verificar-012-014.sql` em produção (só leitura) e aplicar as que faltarem, em ordem.
4. Conferir as variáveis no Vercel (lista acima), marcadas só em *Production*; se usar *Preview*, apontar para um banco **separado** de teste.
5. Confirmar que existe um administrador real (`criar-admin.js`) e nenhuma conta `@conecttea.local` no banco de produção.
6. Depois do deploy: abrir `/api/health`, entrar com uma conta real, salvar algo no Mundo TEA, Minha Rotina e Comunicador, exportar os dados e conferir que o arquivo traz as novas seções.
7. Service worker: a versão do cache é `conect-tea-shell-v48`; quem já visitou o site recebe os arquivos novos na próxima visita.

## 7. Pendências conhecidas (não bloqueiam)

- Troca de papel de usuário pelo admin sem teste automatizado (backlog C62).
- Acessibilidade: verificação automática básica + contraste/temas; não houve auditoria WCAG formal nem teste com o público-alvo.
- Qualidade das respostas da IA real não avaliada por especialista.
