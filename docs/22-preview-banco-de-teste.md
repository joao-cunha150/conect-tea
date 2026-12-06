# 22 · Preview do Vercel com banco exclusivo de testes

Objetivo: a branch `feature/mundo-tea` (e qualquer outra branch) funcionar **por completo** no Preview do Vercel — cadastro, login, Biblioteca, Conect IA, Mundo TEA, Minha Rotina, Comunicador, favoritos, histórico, configurações — usando um **banco só de testes**, sem nenhum dado real e sem nenhum caminho até o banco de produção.

## 1. Como o isolamento funciona (4 camadas)

| Camada | O que garante | Onde |
|---|---|---|
| **1. Banco separado** | O banco de testes fica em **outro cluster** do TiDB Cloud, com outro endereço, outro usuário e outra senha. As credenciais da produção nunca são cadastradas no escopo Preview. | TiDB Cloud |
| **2. Variáveis por ambiente** | As variáveis `DB_*` e `JWT_SECRET` do Preview são entradas **separadas**, marcadas só em *Preview*. As de *Production* ficam como estão. | Vercel |
| **3. Trava de ambiente no código** | Mesmo que alguém cadastre as variáveis da produção no Preview por engano, a API do Preview **se recusa** (503) a usar um banco sem a marca `conect_ambiente = teste`. A única consulta feita é a leitura da marca; nenhum dado é lido ou gravado. No sentido inverso, a produção se recusa a usar o banco de testes. | `backend/src/config/ambiente.js` |
| **4. `JWT_SECRET` diferente** | Um login feito no Preview não vale na produção, e vice-versa. | Vercel |

Complementos: **Deployment Protection** do Vercel (só quem tem acesso ao projeto abre o Preview) e **sem Resend no Preview** (nenhum e-mail real sai dos testes).

A trava foi testada localmente nos quatro cenários: Preview com banco sem marca → 503 em tudo, nenhum usuário criado; Preview com banco de testes → tudo funciona; produção com banco de testes → 503; produção com banco normal → funciona. Testes automáticos em `backend/tests/seguranca.test.js` ("Trava de ambiente").

## 2. O que já está pronto no projeto (local, ainda não enviado ao GitHub)

| Arquivo | Função |
|---|---|
| `backend/src/config/ambiente.js` + `backend/app.js` | Trava de ambiente, antes de todas as rotas `/api`. Em Preview, `/api/health` responde `"ambiente":"preview","banco":"teste"`. |
| `backend/database/preview/marcar-banco-de-teste.sql` | Cria a marca `conect_ambiente = teste`. **Nunca rodar na produção** (ela pararia de atender, sem perder dados; para desfazer: `DROP TABLE conect_ambiente`). |
| `backend/database/preview/preparar-banco-preview.js` | Prepara o banco de testes: grava a marca primeiro, instala estrutura e catálogo (sem contas e sem dados pessoais), aplica 007 → 014 em ordem, roda os verificadores e cria 3 contas fictícias com senhas aleatórias. |
| `backend/scripts/verificar-preview.js` | Verificação ponta a ponta do Preview (18 itens). Só grava algo depois de `/api/health` confirmar o banco de testes. |

Os scripts não vão para o Vercel (`.vercelignore`), e os arquivos com credenciais e senhas (`backend/.env.preview` e `backend/.env.preview.contas`) são ignorados pelo Git e pelo Vercel.

Ensaio completo feito no MySQL local de teste: o preparo passou nas três travas (recusou um arquivo incompleto e um banco com dados sem marca), instalou 28 tabelas, 393 materiais e 15 temas, aplicou as 8 migrações e criou as 3 contas. Ele foi repetido sem efeito colateral. Depois, `verificar-preview.js` aprovou 18 de 18 itens e excluiu a conta temporária.

## 3. Passo a passo (cada etapa externa depende de autorização)

### Etapa A — conferir as variáveis atuais do Vercel (só olhar, sem alterar)
Vercel → projeto → *Settings → Environment Variables*. Para cada `DB_*`, `JWT_SECRET`, `GEMINI_API_KEY` e `RESEND_*`, veja em quais ambientes ela está marcada.
- **Só "Production":** ótimo, nada a fazer.
- **"Production" e "Preview" juntas:** o Preview **de hoje** já usa o banco de produção. Isso inclui o deploy da `feature/mundo-tea` feito no push. Para separar é preciso **editar essa variável e desmarcar Preview**. O valor de Production não muda, mas é uma edição numa variável de Production: só com a sua autorização. Até lá, não use o Preview atual.

### Etapa B — criar o banco de testes no TiDB Cloud (você, no console)
1. Console do TiDB Cloud → *Create Cluster* → **Starter** (gratuito). Nome sugerido: `conect-tea-preview`. Use a mesma região do cluster de produção. O plano gratuito permite mais de um cluster; confira o limite atual no console.
2. No cluster novo → *Connect* → gere a senha. Anote host, porta (4000), usuário (algo como `xxxx.root`) e senha **direto no arquivo do passo C**, sem colar em chat ou e-mail.
3. Crie o banco vazio pelo *SQL Editor* do console: `CREATE DATABASE conect_tea_preview;`

Use um **cluster separado**, e não só outro banco no cluster da produção: com o mesmo cluster, o usuário `root` da produção também enxergaria o banco de testes (e vice-versa).

### Etapa C — arquivo local com as credenciais do banco de testes (você)
Crie `backend/.env.preview` (já ignorado pelo Git e pelo Vercel) com:
```
DB_HOST=...      # do cluster conect-tea-preview
DB_PORT=4000
DB_USER=...
DB_PASSWORD=...
DB_NAME=conect_tea_preview
```

### Etapa D — preparar o banco de testes (eu, com sua autorização)
```bash
node backend/database/preview/preparar-banco-preview.js          # simulação: confere e mostra o plano
node backend/database/preview/preparar-banco-preview.js --sim    # executa
```
Ordem aplicada: marca de testes → instalador da nuvem (27 tabelas + catálogo) → 007 → 008 → 009 → 010 → 011 → 012 → 013 → 014 (a 014 depende da 010) → verificadores → contas fictícias `admin@`, `profissional@` e `usuario@preview.example.com` (senhas aleatórias em `backend/.env.preview.contas`). Nada da produção é copiado.

### Etapa E — variáveis do Preview no Vercel (você)
*Settings → Environment Variables → Add* → marque **somente Preview** (pode deixar "All Preview Branches"). Crie entradas **novas**; não edite as de Production.

| Variável (escopo Preview) | Valor |
|---|---|
| `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | os do cluster `conect-tea-preview` (copie do `backend/.env.preview`) |
| `JWT_SECRET` | um **novo** segredo, diferente do de produção: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
| `NODE_ENV` | `production` (mantém no Preview as mesmas travas da produção) |
| `GEMINI_API_KEY` | para a Conect IA no Preview. Recomendado: uma chave **separada**, criada no AI Studio, para não gastar a cota da produção. Sem ela, o chat avisa que a IA não está ativa. |
| *não cadastrar* `RESEND_API_KEY` / `MAIL_FROM` | assim nenhum e-mail real sai do Preview (a tela avisa que o e-mail não está configurado) |

Recomendado: *Settings → Deployment Protection* → **Vercel Authentication** para Preview. Se ativar, crie também o segredo de *Protection Bypass for Automation* para o script de verificação; ele vai só no seu terminal, nunca em arquivo versionado.

### Etapa F — publicar a trava no Preview (eu, com sua autorização)
Commit dos arquivos da seção 2 e `git push` da `feature/mundo-tea`. O Vercel cria um novo Preview **com** a trava e com as variáveis da etapa E. A produção (`main`) não muda.
Importante: as variáveis da etapa E só valem para deploys feitos **depois** delas, então crie-as antes deste push (ou faça *Redeploy* do Preview depois).

### Etapa G — verificar (eu, com o endereço do Preview)
1. Abrir `https://SEU-PREVIEW.vercel.app/api/health` → precisa mostrar `"ambiente":"preview","banco":"teste"`.
2. `node backend/scripts/verificar-preview.js --url=https://SEU-PREVIEW.vercel.app`: login das 3 contas fictícias, cadastro, Biblioteca, favoritos, histórico, configurações, Mundo TEA, Minha Rotina, Comunicador, Conhecimento/Situações, painel, Conect IA, exportação, permissões e exclusão da conta temporária.
3. Conferir a produção: `https://SEU-SITE/api/health` continua `ok`, **sem** os campos `ambiente`/`banco`.

## 4. Quando a produção receber esta versão
A trava também passa a valer na produção. Ela só lê a marca (inexistente na produção) uma vez por instância e segue normalmente. Se, por engano, a produção for apontada para o banco de testes, ela responde 503 em vez de misturar ambientes. Nenhuma ação extra é necessária.
