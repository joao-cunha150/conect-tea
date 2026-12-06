# Banco de dados do Conect TEA

MySQL 8 / MariaDB 10.5+ / TiDB (InnoDB, utf8mb4, collation `utf8mb4_unicode_ci` em todas as tabelas). **20 tabelas.** O diagrama e a descrição das colunas estão em [`docs/04-banco-de-dados.md`](../../docs/04-banco-de-dados.md).

## Arquivos desta pasta

| Arquivo | Para que serve |
|---|---|
| `schema.sql` | Estrutura (CREATE TABLE) das 20 tabelas. É a fonte da verdade da estrutura. |
| `banco-completo.sql` | **Arquivo gerado — não edite.** **Instalador para banco novo LOCAL/de testes.** Gerado: `schema.sql` + 9 temas e 107 materiais originais + 286 materiais da Biblioteca ampliada + 3 contas de **teste**. Cria o banco `conect_tea`. |
| `banco-completo-nuvem.sql` | **Arquivo gerado — não edite.** Mesmo conteúdo, **sem** `CREATE DATABASE`/`USE` e **sem contas de teste**, para serviços de nuvem (Aiven, TiDB, Railway...) que já entregam o banco criado. |
| `gerar-banco-completo.js` | Regenera os dois arquivos acima a partir de `schema.sql`, do catálogo do site e das migrações da Biblioteca. Rode `npm run db:gerar` depois de mudar `schema.sql` ou o catálogo. |
| `criar-admin.js` | Cria (ou promove) o **administrador real** e, se pedido, remove as contas de teste. Usa variáveis de ambiente; veja o cabeçalho do arquivo. |
| `migracoes/` | Atualizações para **bancos que já existem** (veja abaixo). |

## Instalação em banco novo

```bash
# local
mysql -u root -p < backend/database/banco-completo.sql

# nuvem (banco já criado pelo serviço): rode o arquivo "-nuvem" dentro desse banco e depois crie o administrador
mysql -h HOST -u USUARIO -p NOME_DO_BANCO < backend/database/banco-completo-nuvem.sql
node backend/database/criar-admin.js        # veja as instruções no cabeçalho do arquivo
```

Em banco novo **não é preciso rodar nenhuma migração**: o instalador já inclui tudo.

## Migrações (`migracoes/`)

Para quem já tem um banco criado com uma versão anterior. Rode **na ordem numérica**, só as que ainda faltam. Todas são **aditivas** (só criam tabelas ou inserem materiais; nunca alteram nem apagam dados existentes) e **idempotentes** (rodar de novo não duplica nada). Cada migração tem um arquivo `-desfazer.sql` que a reverte.

| Ordem | Arquivo | O que faz | Reverter |
|---|---|---|---|
| 001 | `001-notificacoes.js` | Tabela `notification_reads` e colunas `internal_notifications` / `high_contrast` em `user_settings`. Só para bancos anteriores a essas colunas. Sem opções ele apenas mostra o que faria; com `--sim` ele executa. | — (aditiva) |
| 002 | `002-biblioteca-ampliada.sql` | +53 materiais da Biblioteca. | `002-…-desfazer.sql` |
| 003 | `003-biblioteca-ampliada-2.sql` | +13 materiais. | `003-…-desfazer.sql` |
| 004 | `004-biblioteca-ampliada-3.sql` | +220 materiais e 6 novos assuntos (total: 393 materiais, 15 assuntos). | `004-…-desfazer.sql` |
| 005 | `005-plano-aviso-confianca.sql` | Tabelas `user_plan_goals`, `trusted_contacts` e `crisis_alerts` (Meu plano na conta e aviso do Modo crise). | `005-…-desfazer.sql` |
| 006 | `006-perfil-evolucao-opiniao.sql` | Tabelas `user_profile`, `user_access_prefs`, `user_activity`, `user_milestones` e `feedback` (Primeiros passos, leitura, Minha evolução e Opinião). | `006-…-desfazer.sql` |
| 007 | `007-seguranca-sessoes-limites.sql` | Coluna `users.session_version` (trocar/redefinir a senha encerra as sessões antigas) e tabela `rate_limits` (limite de tentativas compartilhado entre instâncias do Vercel; guarda só hash). Ninguém é deslogado ao aplicar. | `007-…-desfazer.sql` (remove só dados técnicos) |
| 008 | `008-ajustes-estrutura.sql` | `resources.external_url` passa a 600 caracteres (se for menor) e índice `idx_resources_published`. | `008-…-desfazer.sql` (remove só o índice; não reduz o tamanho, para não cortar links) |
| 009 | `009-materiais-citados-ia.sql` | Coluna `messages.sources`: ids dos materiais da Biblioteca que cada resposta da Conect IA citou, para mostrá-los como links também depois de recarregar. Mensagens antigas ficam sem links. | `009-…-desfazer.sql` (remove só a lista de links) |
| 010 | `010-metadados-biblioteca.sql` | Colunas opcionais `resources.meta_*` (público, faixa etária, etapa de ensino, instituição, idioma, acesso gratuito) e preenchimento dos 393 materiais do catálogo **só onde ainda estiver vazio** (rodar de novo não sobrescreve edições do admin). Gerada por `scripts/gerar-metadados-sql.js`. | `010-…-desfazer.sql` (remove as colunas; os metadados editados no admin se perdem, os materiais não) |
| 011 | `011-avaliacao-respostas-ia.sql` | Tabela `ai_ratings`: avaliação 👍/👎 das respostas da Conect IA (nota, motivo de lista fechada e quantos materiais a resposta citou). **Não guarda texto** da conversa. Apagar a conversa mantém só a contagem anônima; excluir a conta apaga as avaliações. | `011-…-desfazer.sql` (apaga as avaliações; conversas intactas) |
| 012 | `012-mundo-tea.sql` | Tabela `mundo_tea_progress`: atividades concluídas do Mundo TEA (pontos, medalhas e histórico). | `012-…-desfazer.sql` |
| 013 | `013-minha-rotina.sql` | Tabelas `routines` e `routine_steps` (Minha Rotina). | `013-…-desfazer.sql` |
| 014 | `014-fase2-conteudos-comunicador.sql` | Tabelas `user_content` (favoritos e progresso de temas, situações e Famílias e Educadores), `communicator_cards` e `communicator_prefs` (Comunicador) e coluna opcional `resources.meta_format`. | `014-…-desfazer.sql` |
| — | `verificar-012-014.sql` | **Só leitura.** Mostra quais das migrações 012 a 014 já estão aplicadas (SIM/NAO) e confere o pré-requisito (`users.id` INT UNSIGNED). | — |
| — | `verificar-007-011.sql` | **Só leitura.** Mostra quais das migrações 007 a 011 já estão aplicadas (SIM/NAO) e as contagens de usuários, materiais e mensagens, para comparar antes e depois. | não altera nada |
| — | `verificar-collation.js` | Relatório de charset/collation das tabelas (`npm run db:collation`). Com `--sim` converte para `utf8mb4_unicode_ci` só as tabelas que já são utf8mb4 e imprime antes os comandos para voltar. | comandos impressos pelo próprio script |

Como aplicar:

```bash
mysql -u USUARIO -p NOME_DO_BANCO < backend/database/migracoes/005-plano-aviso-confianca.sql
# para desfazer:
mysql -u USUARIO -p NOME_DO_BANCO < backend/database/migracoes/005-plano-aviso-confianca-desfazer.sql
```

> Antes da 007 a API continua funcionando (só não encerra sessões ao trocar a senha e o limite de tentativas fica em memória). Antes da 008, links com mais de 255 caracteres são recusados com uma mensagem clara. Antes da 009, os materiais citados pela IA aparecem como links só logo após a resposta (não ficam salvos). Antes da 010, a Biblioteca usa os metadados de `frontend/js/catalog-meta.js` e o formulário de material avisa que os filtros não são salvos. Antes da 011, o chat não mostra os botões 👍/👎 e o admin avisa que a avaliação não está ativa.

> **Atenção:** o `-desfazer` das migrações 005 e 006 **apaga as tabelas** criadas por elas e os dados que guardam; o das migrações 002–004 remove só os materiais que elas inseriram (identificados pelo link). Faça **backup** antes de qualquer migração, teste primeiro em um banco de teste e **não execute em produção sem conferir**.

Se a API for iniciada antes de uma migração, os recursos novos respondem com um aviso claro de que falta migrar, sem derrubar o restante do sistema.

## Roteiro: aplicar 007 a 011 no banco de produção (versão 2.0)

Testado em 01/12/2026 numa cópia **isolada** do banco no estado da `main` anterior à 2.0 (instalador do commit `b2cde91`, com usuários, conversas, favoritos e lembretes de exemplo): aplicação em ordem, reaplicação, desfazer em ordem inversa e reaplicação — **contagens e checksums de usuários, materiais, mensagens, favoritos e lembretes idênticos** em todas as etapas. O banco real ainda **não** recebeu nenhuma delas.

1. **Backup** completo e teste de restauração (veja `docs/15-backup.md`). Anote a data.
2. **Verificar o estado atual** (só leitura): `mysql ... NOME_DO_BANCO < backend/database/migracoes/verificar-007-011.sql`. Guarde a saída (inclui as contagens de usuários, materiais e mensagens).
3. **Aplicar, nesta ordem**, só as que aparecerem como `NAO` (todas são idempotentes; repetir uma já aplicada não faz mal):
   ```bash
   mysql -h HOST -P PORTA -u USUARIO -p NOME_DO_BANCO < backend/database/migracoes/007-seguranca-sessoes-limites.sql
   mysql -h HOST -P PORTA -u USUARIO -p NOME_DO_BANCO < backend/database/migracoes/008-ajustes-estrutura.sql
   mysql -h HOST -P PORTA -u USUARIO -p NOME_DO_BANCO < backend/database/migracoes/009-materiais-citados-ia.sql
   mysql -h HOST -P PORTA -u USUARIO -p NOME_DO_BANCO < backend/database/migracoes/010-metadados-biblioteca.sql
   mysql -h HOST -P PORTA -u USUARIO -p NOME_DO_BANCO < backend/database/migracoes/011-avaliacao-respostas-ia.sql
   ```
   Em banco de nuvem com SSL, acrescente as opções de certificado que o provedor indicar (no Aiven: `--ssl-mode=VERIFY_CA --ssl-ca=ca.pem`).
4. **Verificar de novo:** as cinco linhas devem mostrar `SIM` e as contagens devem ser **iguais** às do passo 2.
5. **Se algo der errado:** restaure o backup (caminho mais seguro) ou rode os `-desfazer` na ordem **inversa** (011 → 007). O `-desfazer` da 010 apaga os metadados editados no admin; o da 011 apaga as avaliações 👍/👎.

A API funciona antes, durante e depois desse processo (cada recurso novo só liga quando a sua migração existe), então não é preciso tirar o site do ar.

## Roteiro: aplicar 012 a 014 no banco de produção (Mundo TEA, Minha Rotina e Fase 2)

Pré-requisito: 007 a 011 já aplicadas (confira com `verificar-007-011.sql`). As três só **acrescentam** tabelas e uma coluna opcional; nenhuma linha existente é alterada ou apagada. Testadas em banco de teste: aplicadas duas vezes seguidas sem erro, com contagens preservadas.

1. **Backup** completo (veja `docs/15-backup.md`).
2. **Verificar** (só leitura): `mysql ... NOME_DO_BANCO < backend/database/migracoes/verificar-012-014.sql`. Guarde a saída e as contagens de `verificar-007-011.sql`.
3. **Aplicar, nesta ordem**, as que aparecerem como `NAO`:
   ```bash
   mysql -h HOST -P PORTA -u USUARIO -p NOME_DO_BANCO < backend/database/migracoes/012-mundo-tea.sql
   mysql -h HOST -P PORTA -u USUARIO -p NOME_DO_BANCO < backend/database/migracoes/013-minha-rotina.sql
   mysql -h HOST -P PORTA -u USUARIO -p NOME_DO_BANCO < backend/database/migracoes/014-fase2-conteudos-comunicador.sql
   ```
   No TiDB Cloud, a conexão já usa TLS com certificado público (acrescente `--ssl-mode=VERIFY_IDENTITY` se o cliente pedir).
4. **Verificar de novo:** as três linhas devem mostrar `SIM`; as contagens de `verificar-007-011.sql` devem ser **iguais** às do passo 2.
5. **Se algo der errado:** restaure o backup ou rode os `-desfazer` na ordem inversa (014 → 012). Os `-desfazer` apagam os dados dessas funções (progresso, rotinas, cartões).

Antes dessas migrações o site já abre normalmente: Mundo TEA, Minha Rotina, Comunicador e o progresso dos conteúdos só não **salvam na conta** (as rotas de gravação respondem `503` com mensagem clara).

## Como as migrações são geradas

Os arquivos `002` a `004` são gerados a partir do catálogo do site por `scripts/gerar-biblioteca-2.js` e `scripts/gerar-biblioteca-3.js` (veja a pasta `scripts/`). Não edite os SQL à mão: altere o gerador e rode de novo.
