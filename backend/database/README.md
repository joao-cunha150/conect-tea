# Banco de dados do Conect TEA

MySQL 8 / MariaDB 10.5+ (InnoDB, utf8mb4). **19 tabelas.** O diagrama e a descrição das colunas estão em [`docs/04-banco-de-dados.md`](../../docs/04-banco-de-dados.md).

## Arquivos desta pasta

| Arquivo | Para que serve |
|---|---|
| `schema.sql` | Estrutura (CREATE TABLE) das 19 tabelas. É a fonte da verdade da estrutura. |
| `banco-completo.sql` | **Instalador para banco novo local.** Gerado: `schema.sql` + 9 temas e 107 materiais originais + 286 materiais da Biblioteca ampliada + 3 contas de **teste**. Cria o banco `conect_tea`. |
| `banco-completo-nuvem.sql` | Mesmo conteúdo, **sem** `CREATE DATABASE`/`USE` e **sem contas de teste**, para serviços de nuvem (Aiven, TiDB, Railway...) que já entregam o banco criado. |
| `gerar-banco-completo.js` | Regenera os dois arquivos acima a partir de `schema.sql`, do catálogo do site e das migrações da Biblioteca. Rode `npm run db:gerar` (pasta `backend`) depois de mudar `schema.sql` ou o catálogo. |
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

Como aplicar:

```bash
mysql -u USUARIO -p NOME_DO_BANCO < backend/database/migracoes/005-plano-aviso-confianca.sql
# para desfazer:
mysql -u USUARIO -p NOME_DO_BANCO < backend/database/migracoes/005-plano-aviso-confianca-desfazer.sql
```

> **Atenção:** o `-desfazer` das migrações 005 e 006 **apaga as tabelas** criadas por elas e os dados que guardam; o das migrações 002–004 remove só os materiais que elas inseriram (identificados pelo link). Faça **backup** antes de qualquer migração, teste primeiro em um banco de teste e **não execute em produção sem conferir**.

Se a API for iniciada antes de uma migração, os recursos novos respondem com um aviso claro de que falta migrar, sem derrubar o restante do sistema.

## Como as migrações são geradas

Os arquivos `002` a `004` são gerados a partir do catálogo do site por `scripts/gerar-biblioteca-2.js` e `scripts/gerar-biblioteca-3.js` (veja a pasta `scripts/`). Não edite os SQL à mão: altere o gerador e rode de novo.
