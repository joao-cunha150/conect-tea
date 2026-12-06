# Conect TEA — Como colocar no ar (MySQL + Vercel)

O Vercel hospeda o **site** (pasta `frontend/`) e a **API** (função serverless `api/index.js`, que reaproveita `backend/app.js`), mas **não hospeda MySQL**. Por isso são 4 partes: banco online → GitHub → Vercel → conferência.

## Como o site escolhe o modo
| Onde abre | Modo |
|---|---|
| Live Server (`127.0.0.1:5500`) ou outro `localhost` | **Demonstração** (dados no navegador, sem banco; contas `demo@`/`admin@conecttea.local`, senha `123456`) |
| `http://localhost:3333` (`npm start` na raiz) | **API + MySQL local** |
| Endereço do Vercel | **API + MySQL online** |

---
## Parte 1 — Banco MySQL online
Opções (gratuitas na data em que verifiquei; confira as condições atuais): **Aiven for MySQL** (MySQL 8) ou **TiDB Cloud Starter** (compatível com MySQL).

1. Crie o serviço e anote **host, porta, usuário, senha e nome do banco** (no Aiven costuma ser `defaultdb`).
2. **Certificado da conexão segura (SSL):**
   - **Aiven — obrigatório.** O Aiven assina a conexão com uma autoridade (CA) própria do seu projeto, que não está entre as autoridades públicas. Sem o certificado dela a API **não conecta** (erro de certificado; login e todas as rotas falham). Para obtê-lo: painel do Aiven → seu serviço MySQL → aba **Overview** → em *Connection information*, **CA certificate → Download** (arquivo `ca.pem`).
   - **TiDB Cloud — não precisa:** usa uma autoridade pública, já reconhecida pelo sistema.
   - Guarde o `ca.pem` **fora do repositório** ou em `backend/ca.pem` (essa pasta/arquivo é ignorado pelo Git: `*.pem`). O certificado da CA não é uma senha, mas não há motivo para publicá-lo.
3. Conecte com o **DBeaver** (grátis): *Nova conexão → MySQL* → dados acima → aba **SSL**: marque *Use SSL* e *Verify server certificate*, e em *CA Certificate* escolha o `ca.pem` (Aiven) → *Testar*.

### Banco NOVO (vazio)
4. Abra **`backend/database/banco-completo-nuvem.sql`**, selecione o banco certo e execute o script inteiro (**Alt+X**). Ele cria as 20 tabelas e cadastra 15 temas e 393 materiais. **Não cria contas de teste.**
5. Confira: `SELECT COUNT(*) FROM resources;` deve dar **393**.
6. Crie o seu administrador (na raiz do projeto, com as variáveis `DB_*` do banco online em `backend/.env`, `DB_SSL=true` e, no Aiven, o `ca.pem` em `backend/ca.pem`). Depois, **volte o `backend/.env` para o banco local**, para não mexer na produção por engano:

```powershell
# PowerShell
$env:ADMIN_EMAIL='voce@email.com'; $env:ADMIN_NAME='Seu Nome'; $env:ADMIN_PASSWORD='uma-senha-forte-com-10+-caracteres'
node backend/database/criar-admin.js          # simulação (nada é alterado)
node backend/database/criar-admin.js --sim    # cria/promove o admin
```

> **Nunca** rode `banco-completo.sql` (sem "-nuvem") em um banco publicado: ele cria contas de teste com senhas públicas.

### Banco que JÁ EXISTE (já tem usuários e dados)
Faça **backup** primeiro (DBeaver: botão direito no banco → *Ferramentas → Dump do banco*; rotina completa em [`15-backup.md`](15-backup.md)) e salve o arquivo **fora da pasta do projeto** (um dump tem e-mails e hashes de senha; o `.gitignore` também bloqueia nomes como `dump*.sql` e `backup*.sql`, mas não conte só com isso). Depois rode, **na ordem**, só as migrações que faltam (todas só acrescentam; nenhuma apaga dados):

| Migração | Quando rodar |
|---|---|
| `001-notificacoes.js` | banco anterior às notificações (`node backend/database/migracoes/001-notificacoes.js`, depois `--sim`) |
| `002` a `004` (Biblioteca ampliada) | se `SELECT COUNT(*) FROM resources` der menos que 393 |
| `005-plano-aviso-confianca.sql` | se não existir a tabela `trusted_contacts` |
| `006-perfil-evolucao-opiniao.sql` | se não existir a tabela `feedback` |
| **`007-seguranca-sessoes-limites.sql`** | **todos os bancos anteriores a 12/2026**: encerra sessões ao trocar a senha e ativa o limite de tentativas compartilhado |
| **`008-ajustes-estrutura.sql`** | **todos os bancos anteriores a 12/2026**: links de até 600 caracteres e índice da Biblioteca |
| **`009-materiais-citados-ia.sql`** | **todos os bancos anteriores a 12/2026 (fase 2.0)**: guarda quais materiais da Biblioteca cada resposta da IA citou, para mostrá-los como links |
| **`010-metadados-biblioteca.sql`** | **todos os bancos anteriores a 12/2026 (fase 2.0)**: metadados dos filtros da Biblioteca no banco, editáveis no formulário de material |
| **`011-avaliacao-respostas-ia.sql`** | **todos os bancos anteriores a 12/2026 (fase 2.0)**: avaliação 👍/👎 das respostas da Conect IA (sem texto das conversas) |
| **`012-mundo-tea.sql`** | **todos os bancos anteriores à versão com Mundo TEA**: tabela `mundo_tea_progress` (pontos, medalhas e histórico de atividades) |
| **`013-minha-rotina.sql`** | **todos os bancos anteriores à versão com Minha Rotina**: tabelas `routines` e `routine_steps` |
| **`014-fase2-conteudos-comunicador.sql`** | **todos os bancos anteriores à Fase 2**: `user_content` (favoritos/progresso de temas e situações), `communicator_cards`, `communicator_prefs` e a coluna `resources.meta_format` |

> **Migrações 012 a 014:** só ACRESCENTAM tabelas e uma coluna opcional (não alteram nem apagam linhas) e podem ser rodadas de novo sem efeito. Antes delas o site abre normalmente; só não salva o progresso dessas páginas (as rotas respondem `503` com mensagem clara). Confira antes e depois com o verificador **somente leitura** `backend/database/migracoes/verificar-012-014.sql`. Faça backup antes; cada uma tem um script `-desfazer.sql`.

> **Roteiro passo a passo das migrações 007 a 011** (backup, verificação só de leitura com `verificar-007-011.sql`, aplicação em ordem, conferência e como voltar): `backend/database/README.md`, seção "Roteiro". Testado num banco isolado no estado da `main` anterior: dados idênticos depois de aplicar, reaplicar e desfazer; e com a API **no ar** os recursos novos ligaram sozinhos em cerca de 1 minuto, sem reiniciar.

Por fim, confira a collation (só relatório; não altera nada): `npm run db:collation`. Se ele apontar tabelas fora do padrão, você pode converter com `npm run db:collation -- --sim` **depois do backup** (veja `backend/database/README.md`).

Se o banco foi carregado com a versão antiga que criava `admin@conecttea.local / admin123`, rode `criar-admin.js --sim --remover-demo` depois de criar o admin real.

## Parte 2 — GitHub
1. Crie um repositório (pode ser privado).
2. Envie o projeto. A raiz do repositório deve ter `api/`, `backend/`, `frontend/`, `vercel.json`, `package.json` e `package-lock.json`.
3. O `.gitignore` impede o envio de `.env`, `ca.pem` e `node_modules`. **Nunca suba chaves.** Antes do primeiro envio, confira com `git status` que nenhum `.env` aparece.

## Parte 3 — Vercel
1. vercel.com → *Add New → Project* → importe o repositório. *Framework Preset*: **Other**. **Não mude** *Root Directory*, *Build Command* nem *Output Directory* (o `vercel.json` já define).
2. Em **Settings → General → Node.js Version**, escolha **22.x** (o mesmo valor de `engines` no `package.json`).
3. Em **Settings → Environment Variables**, crie as variáveis abaixo marcando **somente Production**.
   - **Por quê:** cada *Preview* (deploy de teste de um branch ou pull request) roda o mesmo código com as variáveis marcadas para ele. Se as variáveis do banco estiverem em Preview, qualquer teste em Preview **grava no banco real** (cadastros, conversas, materiais).
   - **Se precisar de Preview funcionando:** crie um **segundo banco, só de teste** (outro serviço gratuito ou outro banco no mesmo serviço, carregado com `banco-completo-nuvem.sql`) e cadastre as variáveis `DB_*` desse banco marcando **somente Preview**, junto com um `JWT_SECRET` diferente. Sem isso, os Previews abrem o site, mas a API responde com erro de banco — o que é o comportamento seguro.

| Nome | Valor | Obrigatória |
|---|---|---|
| `DB_HOST` | host do banco | sim |
| `DB_PORT` | porta (Aiven e TiDB não usam 3306) | sim |
| `DB_USER` | usuário | sim |
| `DB_PASSWORD` | senha | sim |
| `DB_NAME` | nome do banco (ex.: `defaultdb`) | sim |
| `DB_SSL` | `true` | sim (nuvem) |
| `DB_SSL_CA` | conteúdo do `ca.pem` do Aiven (veja abaixo) | **sim no Aiven**; não no TiDB |
| `JWT_SECRET` | 32+ caracteres aleatórios: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` | sim |
| `NODE_ENV` | `production` | sim (no Vercel as travas de produção valem mesmo se esquecida, mas defina assim mesmo) |
| `GEMINI_API_KEY` | chave do Google AI Studio | para o chat |
| `RESEND_API_KEY`, `MAIL_FROM`, `APP_URL` | e-mail de recuperação de senha e do Modo crise (domínio verificado no Resend) | opcional |
| `CRISIS_MAIL_FROM` | remetente só do aviso do Modo crise (se vazio, usa `MAIL_FROM`) | opcional |
| `GEMINI_MODEL`, `GEMINI_FALLBACK_MODELS` | trocar o modelo principal e os de reserva | opcional |

**Como cadastrar `DB_SSL_CA` (Aiven):** abra o `ca.pem` baixado em um editor de texto, copie **todo** o conteúdo — da linha `-----BEGIN CERTIFICATE-----` até `-----END CERTIFICATE-----`, inclusive — e cole como valor da variável. O Vercel aceita o texto com várias linhas; se preferir uma linha só, troque cada quebra de linha por `\n` (a API converte de volta). Não cole o certificado em nenhum arquivo do repositório. Para testar localmente contra o Aiven, basta deixar o `ca.pem` em `backend/ca.pem` (ignorado pelo Git) ou usar a mesma variável no `backend/.env`.

Não defina no Vercel: `ALLOW_DEV_RESET_TOKEN`, `GEMINI_API_BASE`, `RESEND_API_URL`, `SOMENTE_BANCO_LOCAL`, `DB_SSL_INSECURE`, `LIMITES_TESTE_LOCAL` (são só para testes locais; as três primeiras o servidor **ignora em produção** — `NODE_ENV=production` ou Vercel —, e a última desligaria a verificação do certificado).
`ALLOWED_ORIGINS` só é necessário se o site ficar em outro domínio que a API.

4. **Deploy.** Se mudar variáveis depois, faça **Redeploy** (variáveis novas só valem para deploys feitos depois delas).

## Parte 4 — Conferência depois do deploy
- `https://SEU-SITE.vercel.app/api/health` → `"status":"ok"`
- `https://SEU-SITE.vercel.app/api/ai/health` → `"configured":true` e o nome do modelo
- Entre com o administrador criado no passo 6 da Parte 1 (ou crie uma conta nova). As contas `@conecttea.local` **não** entram em produção (é proposital).
- Recuperar senha **não** pode mostrar o link "Modo desenvolvimento".
- Abra o Chat e envie uma pergunta (**primeiro teste com o Gemini real nesta versão**): a resposta deve chegar, os materiais citados devem virar links e os botões 👍/👎 devem gravar (confira o resumo em *Administração › Avaliações da Conect IA*).
- Peça a recuperação de senha com uma conta real e confira que o **e-mail chega** e o link abre `redefinir-senha.html`. Se usar o Modo crise com pessoa de confiança, confira também esse aviso.
- Em *Minhas publicações* (admin ou profissional), salve um rascunho e confira que ele **não** aparece na Biblioteca para outra conta.
- Troque a senha em *Configurações* e confira que outra sessão aberta é encerrada.
- Abra o site no celular: o logotipo do topo não pode ficar embaixo dos botões e a página não pode rolar para o lado.

## Rodar local com o banco (opcional)
```powershell
copy backend\.env.example backend\.env     # preencha DB_*, JWT_SECRET e GEMINI_API_KEY
npm install                                # na RAIZ do projeto (as dependências ficam só lá)
npm start                                  # abra http://localhost:3333
```
Use **Node.js 22.x** (a mesma versão do Vercel). Outras versões funcionam, mas o npm mostra um aviso `EBADENGINE`.

## Problemas comuns
- **Login dá erro 500 ou 503** → variável `DB_*` errada ou faltando `DB_SSL=true`; veja *Vercel → Logs*.
- **Log com "self-signed certificate in certificate chain" ou "unable to verify the first certificate"** (Aiven) → falta `DB_SSL_CA`, ou o valor foi colado incompleto (precisa das linhas BEGIN/END). Não resolva com `DB_SSL_INSECURE`: isso desliga a proteção da conexão.
- **Previews do Vercel com erro de banco** → é o esperado se as variáveis do banco estão só em Production (veja a Parte 3).
- **A API não sobe: "JWT_SECRET ..."** → falta `JWT_SECRET`, ou ainda é o valor de exemplo, ou tem menos de 32 caracteres.
- **Chat diz que a IA não foi ativada** → falta `GEMINI_API_KEY`. Com a chave, mas erro de "modelo", confira `GEMINI_MODEL` (o Google descontinua modelos).
- **Trocar a senha não encerra as outras sessões** e o log diz "limite usando memória" → falta a migração **007**.
- **Banco gratuito "dormiu"** (o Aiven desliga serviços sem uso): religue no painel do serviço. **Faça backups periódicos**: o plano gratuito não garante os dados. Passo a passo em [`15-backup.md`](15-backup.md).
- **Conteúdo antigo** → Ctrl+F5 (o service worker atualiza na visita seguinte).
