# Conect TEA — Como colocar no ar (MySQL + Vercel)

O Vercel hospeda o **site** e a **API**, mas **não hospeda MySQL**. Por isso são 3 passos: banco online → GitHub → Vercel.

## Como o site escolhe o modo
| Onde abre | Modo |
|---|---|
| Live Server (`127.0.0.1:5500`) | **Demonstração** (dados no navegador, sem banco) |
| `http://localhost:3333` (`npm start` na pasta `backend`) | **API + MySQL local** |
| Endereço do Vercel | **API + MySQL online** |

---
## Parte 1 — Criar o banco MySQL online (grátis)
Opções (gratuitas na data em que verifiquei; confira as condições atuais): **Aiven for MySQL** (sem cartão, 1 GB) ou **TiDB Cloud Starter** (compatível com MySQL).

1. Crie a conta e um serviço MySQL. Anote: **host, porta, usuário, senha e nome do banco** (no Aiven costuma ser `defaultdb`).
2. Instale o **DBeaver** (grátis) → *Nova conexão → MySQL* → preencha os dados → aba SSL: ligar → *Testar*.
3. Abra o arquivo **`backend/database/banco-completo-nuvem.sql`** no DBeaver, selecione o banco certo e execute o script inteiro (**Alt+X**).
4. Confira: `SELECT COUNT(*) FROM resources;` deve dar **107**.

> Para MySQL no seu computador, use `banco-completo.sql` (esse cria o banco `conect_tea`): `mysql -u root -p < backend/database/banco-completo.sql`

**Contas:** a versão da nuvem **não cria contas de teste** (senhas conhecidas num site público seriam uma brecha). Crie o seu administrador na pasta `backend`, com as mesmas variáveis `DB_*` do banco da nuvem (o script mostra em qual banco vai agir e só executa com `--sim`):

```
# PowerShell
$env:ADMIN_EMAIL='voce@email.com'; $env:ADMIN_NAME='Seu Nome'; $env:ADMIN_PASSWORD='uma-senha-forte-com-10+-caracteres'
node database/criar-admin.js          # simulação (nada é alterado)
node database/criar-admin.js --sim    # cria/promove o admin
```

Se o seu banco da nuvem **já foi carregado com a versão antiga** (que criava `admin@conecttea.local / admin123`), rode com `--sim --remover-demo` para apagar as 3 contas demo depois de criar o admin real.
As contas de teste (`admin123` / `123456`) continuam existindo só no `banco-completo.sql` (uso local e testes automáticos).

**Banco da nuvem que já existia (criado antes das notificações persistentes):** rode a migração, que só **acrescenta** a tabela `notification_reads` e as colunas `internal_notifications` e `high_contrast`, sem apagar nada. Sem ela o site continua funcionando, mas "notificações lidas" e as duas preferências ficam só no navegador. Bancos novos (carregados com `banco-completo-nuvem.sql`) já vêm prontos.

```
node database/migracoes/001-notificacoes.js          # simulação: mostra o que falta
node database/migracoes/001-notificacoes.js --sim    # aplica (pode rodar mais de uma vez)
```

## Parte 2 — GitHub
1. Crie um repositório (pode ser privado).
2. Envie **o conteúdo da pasta `conect-tea-v8`** (a raiz do repositório deve ter `api/`, `backend/`, `frontend/`, `vercel.json` e `package.json`).
3. O `.gitignore` já impede o envio do `.env` e do `node_modules`. **Nunca suba chaves.**

## Parte 3 — Vercel
1. vercel.com → *Add New → Project* → importe o repositório. *Framework Preset*: **Other**. Não mude *Root Directory*.
2. Em **Environment Variables**, crie:

| Nome | Valor |
|---|---|
| `DB_HOST` | host do banco |
| `DB_PORT` | porta (Aiven e TiDB não usam 3306) |
| `DB_USER` | usuário |
| `DB_PASSWORD` | senha |
| `DB_NAME` | nome do banco (ex.: `defaultdb`) |
| `DB_SSL` | `true` |
| `JWT_SECRET` | texto aleatório com **32+ caracteres** (obrigatório; a API recusa subir sem ele). Gere com `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
| `NODE_ENV` | `production` |
| `GEMINI_API_KEY` | sua chave do Google AI Studio |
| `GEMINI_MODEL` | `gemini-3.1-flash-lite` (o `gemini-2.0-flash` foi descontinuado pelo Google). Opcional: `GEMINI_FALLBACK_MODELS` = `gemini-3.5-flash-lite,gemini-3.5-flash` (reservas automáticas) |

3. **Deploy.** Depois teste:
   - `https://SEU-SITE.vercel.app/api/health` → deve mostrar `"status":"ok"`
   - `https://SEU-SITE.vercel.app/api/ai/health` → `"configured":true`
   - entre com o administrador que você criou com `criar-admin.js` (ou cadastre uma conta nova em *Criar conta*).

Se mudar variáveis depois, faça **Redeploy**.

## Rodar local com o banco (opcional)
```
cd backend
copy .env.example .env      (preencha DB_*, JWT_SECRET e GEMINI_API_KEY)
npm install
npm start                   → abra http://localhost:3333
```

## Problemas comuns
- **Login dá erro 500** → variável `DB_*` errada ou faltando `DB_SSL=true`; veja *Vercel → Logs*.
- **"secretOrPrivateKey must have a value"** → falta `JWT_SECRET`.
- **IA indisponível** → falta `GEMINI_API_KEY` (o chat ainda responde com mensagens de apoio prontas).
- **Banco gratuito "dormiu"** (Aiven desliga serviços sem uso): religue no painel do serviço.
- **Conteúdo antigo** → Ctrl+F5.
