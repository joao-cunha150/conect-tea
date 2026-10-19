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

**Contas criadas:** `admin@conecttea.local` / `admin123` · `demo@conecttea.local` / `123456` · `profissional@conecttea.local` / `123456`
⚠ Site público com senha conhecida: **troque a senha do admin** (Configurações → Perfil) ou apague as contas de teste depois da apresentação.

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
| `JWT_SECRET` | um texto longo e aleatório (obrigatório) |
| `GEMINI_API_KEY` | sua chave do Google AI Studio |
| `GEMINI_MODEL` | `gemini-2.0-flash` (ou o modelo que você usa) |

3. **Deploy.** Depois teste:
   - `https://SEU-SITE.vercel.app/api/health` → deve mostrar `"status":"ok"`
   - `https://SEU-SITE.vercel.app/api/ai/health` → `"configured":true`
   - entre com `demo@conecttea.local` / `123456`.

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
