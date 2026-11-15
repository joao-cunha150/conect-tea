# 🧩 Conect TEA — Versão completa (Backend + MySQL)

Frontend em HTML/CSS/JS puro (sem build) + Backend em Node.js/Express + banco
MySQL de verdade. Esta é a versão para entregar no TCC, com persistência real
de dados.

---

## 0. Novidades desta versão

- **Botão "Editar" não sobrepõe mais o coração de favoritar** na
  Biblioteca — era um posicionamento "flutuante" frágil, agora faz parte
  do layout normal do card.
- **Tamanho de fonte agora funciona de verdade** (A / A+ / A++) —
  antes não tinha efeito nenhum porque o site usa tamanhos fixos em
  pixel; agora usa zoom da página inteira, que sempre funciona.
- **"Notificações" virou "Preferências sensoriais"** — em vez de
  toggles de push/vibração que não fazem nada em um site (sem app
  nativo), agora são 3 preferências que têm efeito real:
  - **Reduzir movimento**: desliga animações/transições em todo o site
  - **Dica do dia**: mostra uma sugestão prática sobre TEA no Painel
  - **Notificações por email**: preferência salva para uso futuro
- **Biblioteca ainda maior**: agora com 21 recursos de exemplo.
- Corrigido um bug de JavaScript que travava a execução de todo script
  em algumas páginas (erro de ordem de declaração em `font-scale.js`).

---

## 1. Estrutura

```
conect-tea-full/
├── backend/
│   ├── database/schema.sql   ← cria banco, tabelas e dados iniciais
│   ├── src/                  ← controllers, models, routes, middlewares
│   ├── .env.example
│   ├── package.json
│   └── server.js
└── frontend/
    ├── *.html                 ← uma página por tela
    ├── css/styles.css
    └── js/
        ├── api.js             ← ⚠️ tem a URL do backend, ajuste antes de hospedar
        └── ... (demais arquivos)
```

---

## PARTE A — Rodar no seu computador (para testar antes de hospedar)

### A1. Backend + Banco de dados

```bash
cd backend
npm install
cp .env.example .env
```
(Windows: use `copy .env.example .env`)

Abra `backend/.env` e coloque a senha do seu MySQL em `DB_PASSWORD` (se seu
MySQL não tem senha, deixe em branco).

Agora crie o banco de dados rodando:
```bash
npm run seed
```

⚠️ **Use sempre este comando (`npm run seed`), não o `mysql ... < schema.sql`
pelo terminal.** No Windows, importar o `.sql` direto pelo terminal costuma
corromper os acentos (vira "?" ou "Ã©"), porque o PowerShell/cmd lê o arquivo
com uma codificação diferente de UTF-8. O `npm run seed` roda um script em
Node.js que lê o arquivo corretamente e nunca tem esse problema, em qualquer
sistema operacional.

Se der certo, aparece:
```
✅ Banco de dados criado e populado com sucesso!
🔎 Teste de acentuação: Estratégias de comunicação — Conectar, compreender...
✅ Acentuação está correta!
```

Login administrador criado automaticamente:
```
Email: admin@conecttea.com
Senha: Admin@123
```

**Se você já tinha o banco criado com os acentos bugados**, rode primeiro
(no MySQL Workbench, DBeaver, ou terminal MySQL):
```sql
DROP DATABASE IF EXISTS conect_tea;
```
e depois `npm run seed` de novo, pra recriar tudo do zero, certinho.

### A2. Ligar o backend
```bash
npm run dev
```
Deve mostrar `✅ Conectado ao MySQL com sucesso.`


### A3. Frontend
```bash
cd frontend
python3 -m http.server 5173
```
Abra `http://localhost:5173/index.html`.

---

## PARTE B — Colocar online (obrigatório para a entrega do TCC)

Seu professor exige a aplicação **hospedada em produção**, não localhost.
Isso tem 3 partes: banco de dados, backend e frontend. Siga nesta ordem:

### B1. Banco de dados online — Railway (recomendado, mais simples)

1. Acesse **https://railway.app** e crie uma conta (dá para entrar com GitHub)
2. Clique em **"New Project" → "Provision MySQL"**
3. Ele cria um banco MySQL na hora. Clique nele → aba **"Variables"** e anote:
   `MYSQLHOST`, `MYSQLPORT`, `MYSQLUSER`, `MYSQLPASSWORD`, `MYSQLDATABASE`
4. No seu computador, edite `backend/.env` colocando esses dados no lugar dos
   valores locais (`DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`)
5. Rode `npm run seed` de novo — isso cria as tabelas e os dados **direto no
   banco do Railway**, com os acentos corretos garantidos
6. Depois de confirmar que funcionou, pode voltar o `.env` local pros seus
   dados de MySQL local, se quiser continuar testando localmente

> Alternativas gratuitas se preferir: **Aiven** (aiven.io, tem plano free de
> MySQL) ou **Clever Cloud** (clever-cloud.com, plano DEV gratuito). O mesmo
> truque do `npm run seed` funciona apontando o `.env` para qualquer uma delas.

### B2. Backend + Frontend online — Render (um serviço só, uma URL só)

O backend agora já serve o frontend junto — não precisa mais de Netlify
separado. É só um serviço no Render e pronto.

1. Suba o código no GitHub — **o repositório inteiro**, com as pastas
   `backend` e `frontend` lado a lado na raiz (não faça upload do `.zip`
   como arquivo, extraia e suba os arquivos de verdade)
2. Acesse **https://render.com** → crie conta → **"New +" → "Web Service"**
3. Conecte seu repositório do GitHub
4. Configure:
   - **Root Directory**: `backend`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
5. Em **"Environment Variables"**, adicione os dados do seu banco Aiven (ou
   Railway):
   ```
   DB_HOST=<host do Aiven>
   DB_PORT=<porta do Aiven>
   DB_USER=<usuário do Aiven>
   DB_PASSWORD=<senha do Aiven>
   DB_NAME=conect_tea
   DB_SSL=true
   JWT_SECRET=qualquer-texto-longo-e-aleatorio
   JWT_EXPIRES_IN=7d
   NODE_ENV=production
   ```
   ⚠️ `DB_SSL=true` é obrigatório pro Aiven — sem isso a conexão falha
   silenciosamente. (Se estiver usando Railway em vez de Aiven, pode deixar
   essa variável de fora, o código detecta sozinho.)
6. Clique em **"Create Web Service"**. Espere o deploy (uns 2-3 minutos)
7. Ele te dá uma URL tipo `https://connect-tea-api.onrender.com`
8. **Teste tudo nessa mesma URL**:
   - `https://sua-url.onrender.com/` → deve abrir a página inicial do site
   - `https://sua-url.onrender.com/api/health` → deve responder `{"status":"ok",...}`
   - Cadastre uma conta, favorite um artigo, mande uma mensagem no chat

Essa é a URL que você coloca no Dossiê como "Acesso Principal ao MVP em
Nuvem" — uma só, site e API juntos.

⚠️ **Atenção**: no plano gratuito do Render, o backend "dorme" depois de
alguns minutos sem uso e demora ~30-50 segundos para acordar na primeira
requisição. **Acesse a URL umas 2-3 vezes antes da sua apresentação** para
garantir que ele já esteja "acordado" na hora da banca.

> **Já criei um Web Service e ele dá "Not Found" ou "Cannot GET /"?**
> Isso acontecia porque o `server.js` antigo só respondia pelas rotas
> `/api/*` e não sabia servir os arquivos do frontend. Essa versão já vem
> corrigida — o `server.js` agora serve a pasta `frontend` (que fica ao
> lado da pasta `backend` no repositório) automaticamente. Se você editou
> o `server.js` manualmente tentando resolver isso, substitua pelo arquivo
> desse zip.


## 2. Login de teste (para colocar no Dossiê)

```
Admin:   admin@conecttea.com / Admin@123
Usuário: crie uma conta pela própria URL publicada e anote
```

## 3. Problemas comuns

**"Not Found" ou "Cannot GET /" na URL do Render**
→ Confira se o **Root Directory** no Render está configurado como `backend`
e se o repositório do GitHub tem as pastas `backend` e `frontend` lado a
lado na raiz. O `server.js` dessa versão já serve o frontend sozinho — se
ainda der esse erro, confirme que você subiu o `server.js` atualizado (não
uma versão editada manualmente).

**Backend conecta local mas falha no Aiven/produção**
→ Confira se adicionou `DB_SSL=true` nas variáveis de ambiente do Render.
O Aiven exige conexão SSL; sem essa variável, a conexão falha.

**Backend demorando muito pra responder na primeira vez**
→ Normal no plano gratuito do Render — acesse a URL antes da apresentação
para "acordar" o servidor.

**Acentos errados na Biblioteca ("?" ou "Ã©" no lugar de "é", "ç", etc.)**
→ Rode `DROP DATABASE IF EXISTS conect_tea;` no MySQL e depois `npm run seed`
de novo dentro da pasta `backend`. Não use `mysql ... < schema.sql` pelo
terminal — no Windows isso corrompe os acentos. O script `npm run seed`
resolve isso de forma definitiva, em qualquer sistema operacional.
