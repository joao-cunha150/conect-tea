# 21 · Publicação definitiva (Fase 5) — roteiro preparado em 05/12/2026

> **Nada deste roteiro foi executado.** É a sequência segura para publicar a branch `feature/mundo-tea`: cada passo que toca GitHub, Vercel ou o banco de produção depende de autorização.
> Referências: `docs/13-deploy-vercel.md` (configuração do Vercel), `backend/database/README.md` (migrações), `docs/15-backup.md`, `docs/20-auditoria-final.md`.

## 0. Ordem geral

| # | Etapa | Onde | Pode voltar atrás? |
|---|---|---|---|
| 1 | Commit na `feature/mundo-tea` | local | sim |
| 2 | Push da branch → CI (Node 22) + Preview do Vercel | GitHub/Vercel | sim (a produção não muda) |
| 3 | **Backup** do TiDB + teste de restauração em banco local | sua máquina | — |
| 4 | Verificadores (só leitura) e migrações **012 → 013 → 014** (e 007–011, se faltarem) | TiDB produção | sim (restaurar backup ou `-desfazer`) |
| 5 | Merge na `main` → deploy de produção automático | GitHub/Vercel | sim (Instant Rollback / revert) |
| 6 | Verificações depois da publicação | site publicado | — |

As migrações vêm **antes** do merge: só acrescentam tabelas, então o site atual continua funcionando com elas; e o código novo já encontra tudo pronto ao entrar no ar. (Se a ordem se inverter não quebra nada: sem as tabelas, as funções novas respondem `503` com mensagem clara até a migração ser aplicada.)

## 1. Commit e push da branch (etapas 1 e 2)

Conferência antes do commit (todos devem estar limpos):

```bash
git branch --show-current          # feature/mundo-tea
git status --short                 # só arquivos do projeto; nenhum .env, .pem, dump, log ou captura
git status --short --ignored | grep '^!!' | grep -v node_modules   # o que está sendo IGNORADO (não entra)
npm test                           # com a API local de teste no ar (docs/07-testes.md)
```

Commit (um só, com as Fases 2, 3 e 4 — os arquivos se cruzam entre as fases):

```bash
git add -A
git status --short                 # conferir de novo o que entrou no índice
git commit -m "feat: Fases 2 a 4 — conteúdos, Comunicador, identidade visual e auditoria final" -m "Fase 2: Central de Conhecimento, Situações do Cotidiano, Famílias e Educadores, Comunicador visual, formatos da Biblioteca e integração com a Conect IA (migração 014).
Fase 3: identidade visual Acolhida, menu em grupos, ilustrações e revisão de todas as páginas.
Fase 4: auditoria; bateria de testes repetível (contas temporárias e folga de teste só local), verificadores das migrações 012-014, checagem de acessibilidade e documentação."
git push -u origin feature/mundo-tea
```

O push dispara:
- **GitHub Actions** (`.github/workflows/testes.yml`): banco MySQL novo criado pelo instalador, migrações 007–014 aplicadas de novo por cima (confere que podem ser repetidas), 210 testes em **Node 22** (a versão do Vercel; localmente foi usado Node 26). **Só siga para o merge com a CI verde.**
- **Preview do Vercel**: confira em *Settings → Environment Variables* que as variáveis `DB_*` estão marcadas **só em Production**. Se estiverem também em Preview, o deploy de teste usaria o banco real.

## 2. Backup do TiDB Cloud (etapa 3)

Ensaiado em 05/12/2026 no banco local de teste com os mesmos comandos: dump, restauração em outro banco e contagens idênticas nas 27 tabelas.

**2.1 Backup automático do provedor (complemento, não substitui o manual).** No console do TiDB Cloud, abra o cluster → *Backup*: confira se há backup automático recente, até quando ele é mantido e como restaurar. Anote a data/hora do último.

**2.2 Backup lógico manual (o principal).** Pegue host, porta, usuário e o caminho do certificado em *Connect* no console do TiDB (escolha "MySQL CLI"). Rode em um terminal **fora** da pasta do projeto; a senha é pedida na hora (não fica no histórico):

```bash
mkdir -p "$HOME/Backups/conect-tea"
mysqldump -h HOST_DO_TIDB -P 4000 -u USUARIO -p \
  --ssl-mode=VERIFY_IDENTITY --ssl-ca="CAMINHO_DO_CA_INDICADO_NO_CONSOLE" \
  --single-transaction --skip-lock-tables --set-gtid-purged=OFF --no-tablespaces \
  --column-statistics=0 --default-character-set=utf8mb4 --hex-blob \
  NOME_DO_BANCO > "$HOME/Backups/conect-tea/conect-tea-tidb-AAAA-MM-DD-HHMM.sql"
```

- `--single-transaction`: cópia consistente sem travar o site. `--set-gtid-purged=OFF`, `--column-statistics=0` e `--no-tablespaces` evitam erros conhecidos do mysqldump 8 com o TiDB.
- O arquivo tem **e-mails e hashes de senha**: nunca o coloque na pasta do projeto, no GitHub, em e-mail ou em nuvem pública. (O `.gitignore` já bloqueia nomes como `backup*.sql` por segurança.)
- Confira que o arquivo termina com `-- Dump completed on ...`: `tail -1 arquivo.sql`.

**2.3 Teste de restauração (obrigatório) — sempre em banco LOCAL, nunca no TiDB:**

```bash
mysql -h 127.0.0.1 -u root -p -e "CREATE DATABASE restauracao_teste CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci"
mysql -h 127.0.0.1 -u root -p restauracao_teste < "$HOME/Backups/conect-tea/conect-tea-tidb-AAAA-MM-DD-HHMM.sql"
mysql -h 127.0.0.1 -u root -p restauracao_teste < backend/database/migracoes/verificar-007-011.sql
```

As contagens (usuários, materiais, temas, conversas, mensagens, favoritos) devem ser **iguais** às do mesmo verificador rodado no TiDB (passo 3.1). Depois: `DROP DATABASE restauracao_teste;`.

**Se o mysqldump falhar com o TiDB:** use a exportação do próprio console (*Import/Export → Export*, formato SQL) ou a ferramenta oficial Dumpling, e faça o mesmo teste de restauração.

## 3. Migrações em produção (etapa 4) — só depois do backup testado

**3.1 Diagnóstico (só leitura; não altera nada):**

```bash
mysql -h HOST_DO_TIDB -P 4000 -u USUARIO -p --ssl-mode=VERIFY_IDENTITY --ssl-ca="CA" NOME_DO_BANCO -e "SELECT VERSION(), @@foreign_key_checks"
mysql ... NOME_DO_BANCO < backend/database/migracoes/verificar-007-011.sql   > antes-007-011.txt
mysql ... NOME_DO_BANCO < backend/database/migracoes/verificar-012-014.sql   > antes-012-014.txt
```

- `@@foreign_key_checks` deve ser **1** (TiDB 6.6 ou mais novo). A exclusão de conta apaga os dados da pessoa por `ON DELETE CASCADE`, nas tabelas antigas e nas novas.
- Os dois pré-requisitos do `verificar-012-014.sql` devem dar **OK**.

**3.2 Ordem de aplicação** (só as que aparecerem como `NAO`; todas podem ser repetidas sem efeito):

1. `007` → `008` → `009` → `010` → `011`, se faltarem (roteiro em `backend/database/README.md`).
2. `012-mundo-tea.sql`: tabela `mundo_tea_progress`.
3. `013-minha-rotina.sql`: `routines` e depois `routine_steps` (no mesmo arquivo, na ordem certa).
4. `014-fase2-conteudos-comunicador.sql`: `user_content`, `communicator_cards`, `communicator_prefs` e a coluna `resources.meta_format`. **Exige a 010**: cria a coluna depois de `meta_free`. Sem a 010, as três tabelas seriam criadas e o comando pararia no erro da coluna.

```bash
mysql ... NOME_DO_BANCO < backend/database/migracoes/012-mundo-tea.sql
mysql ... NOME_DO_BANCO < backend/database/migracoes/013-minha-rotina.sql
mysql ... NOME_DO_BANCO < backend/database/migracoes/014-fase2-conteudos-comunicador.sql
```

Dependências: 012 e 013 dependem só de `users`; 014 depende de `users` e da 010. Nenhuma das três altera ou apaga linhas existentes.

**3.3 Conferência:** rode os dois verificadores de novo. As oito linhas devem dar `SIM`, e as contagens do `verificar-007-011.sql` devem ser **iguais** às de `antes-007-011.txt`.

**3.4 Se algo der errado:** restaure o backup (o caminho mais seguro) ou rode os `-desfazer` na ordem inversa (`014` → `013` → `012`). Os `-desfazer` apagam os dados dessas funções.

## 4. Merge e deploy (etapa 5)

Recomendado pelo GitHub, para revisar o diff completo: *Pull requests → New → base `main` ← compare `feature/mundo-tea`* → conferir a CI verde → *Merge*. Ou pelo terminal:

```bash
git checkout main
git pull --ff-only origin main
git merge --no-ff feature/mundo-tea -m "Merge: Mundo TEA, Minha Rotina e Fases 2 a 4"
git push origin main
```

O Vercel publica a `main` em produção sozinho. Não é preciso mudar variáveis para esta versão. Se alguma variável for alterada, faça **Redeploy**.

**Como voltar atrás:**
- **Site:** no Vercel, *Deployments* → o deploy anterior → *Instant Rollback* (ou *Promote to Production*). É imediato.
- **Código:** `git revert -m 1 <hash-do-merge>` e push.
- **Banco:** não é preciso desfazer as migrações. A versão anterior do site simplesmente não usa as tabelas novas.

## 5. Variáveis de ambiente (Vercel → *Production*) — só nomes

| Variável | Situação |
|---|---|
| `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | obrigatórias |
| `JWT_SECRET` | obrigatória, 32+ caracteres aleatórios. **Não troque na publicação** (trocar encerra todas as sessões) |
| `NODE_ENV` = `production` | recomendada |
| `GEMINI_API_KEY` | necessária para a Conect IA |
| `RESEND_API_KEY`, `MAIL_FROM`, `APP_URL` | necessárias para os e-mails de recuperação de senha e do Modo crise |
| `DB_SSL` | opcional no TiDB (detectado pelo endereço `tidbcloud.com`) |
| `DB_SSL_CA` | não usar no TiDB (a CA é pública) |
| `GEMINI_MODEL`, `GEMINI_FALLBACK_MODELS`, `CRISIS_MAIL_FROM`, `ALLOWED_ORIGINS`, `JWT_EXPIRES_IN`, `RATE_LIMIT_STORE`, `TRUST_PROXY` | opcionais (os padrões servem no Vercel) |
| `SOMENTE_BANCO_LOCAL`, `LIMITES_TESTE_LOCAL`, `ALLOW_DEV_RESET_TOKEN`, `GEMINI_API_BASE`, `RESEND_API_URL`, `DB_SSL_INSECURE` | **não podem existir** em produção |

Nenhuma variável nova foi criada nas Fases 1 a 5 para produção (`LIMITES_TESTE_LOCAL` é só para testes locais).

## 6. Verificações depois da publicação (etapa 6)

**Infraestrutura**
- [ ] `/api/health` → `"status":"ok"` e `"database":"ok"`
- [ ] `/api/ai/health` → `configured: true` e o modelo
- [ ] Vercel → *Logs* da função `api/index.js`: sem erros nem avisos de `rate-limit` em memória (deve usar o banco)
- [ ] O cabeçalho `Content-Security-Policy` está presente (DevTools → Network → documento)

**Conta e segurança**
- [ ] Cadastro de conta nova, login, sair, entrar de novo
- [ ] Senha errada 6 vezes → bloqueio temporário (o limite funcionando)
- [ ] Recuperar senha → e-mail chega (se o Resend estiver configurado)
- [ ] `demo@conecttea.local` **não** entra em produção
- [ ] Usuário comum não abre `admin.html`. O admin real abre.

**Funções novas (com uma conta de teste sua, depois excluída)**
- [ ] Mundo TEA: concluir uma atividade e ver pontos e medalha
- [ ] Minha Rotina: criar uma rotina com 2 passos, marcar um como feito, recarregar a página
- [ ] Comunicador: criar um cartão (com imagem pequena), montar uma frase, ouvir a voz
- [ ] Central de Conhecimento, Situações e Famílias e Educadores: favoritar e marcar como lido; aparece em Favoritos e no "Continuar"
- [ ] Biblioteca: filtros e formato; abrir um material
- [ ] Conect IA: perguntar algo e ver os materiais citados como links
- [ ] Configurações → **Exportar meus dados**: o arquivo traz `mundo_tea_atividades`, `minhas_rotinas`, `comunicador_cartoes`, `conteudos_favoritos_e_progresso`
- [ ] **Excluir a conta de teste** (Configurações) e confirmar que o login dela falha

**Aparência e acessibilidade**
- [ ] Celular e computador: menu, tema escuro, alto contraste e modo calmo
- [ ] Recarregar com Ctrl+F5: o service worker novo (`conect-tea-shell-v48`) substitui o antigo, sem página velha presa no cache

**Banco**
- [ ] Os verificadores 007–011 e 012–014 dão `SIM` em tudo, com as contagens preservadas

## 7. Riscos e pendências

| Risco | Como está tratado |
|---|---|
| Preview do Vercel usando o banco real | Conferir que as variáveis `DB_*` estão **só em Production** antes do push |
| Node 26 local × Node 22 no Vercel | Nenhuma API exclusiva das versões novas encontrada no backend; a CI roda em Node 22. Exigir CI verde antes do merge |
| 014 aplicada sem a 010 | O verificador 012–014 checa esse pré-requisito; ordem documentada |
| `foreign_key_checks` desligado no TiDB | Conferir `@@foreign_key_checks = 1` no passo 3.1 (sem ele, excluir uma conta deixaria dados soltos) |
| Backup com dados pessoais | Guardar fora do projeto; não compartilhar; apagar cópias antigas conforme `docs/15-backup.md` |
| Estado real do banco de produção desconhecido (não foi acessado) | Os verificadores mostram o que falta antes de aplicar qualquer coisa |
| Cache do navegador com a versão antiga | O service worker é network-first e a versão do cache foi trocada (v48) |

Pendências que não bloqueiam: falta teste automático da troca de papel pelo admin; não houve auditoria WCAG formal nem teste com o público-alvo; as respostas da IA real não foram avaliadas por um especialista; `npm test` pode ser repetido até 10 vezes em 15 minutos (ver `docs/20-auditoria-final.md`).
