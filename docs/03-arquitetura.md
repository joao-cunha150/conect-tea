# 3. Arquitetura

## 3.1 Visão em camadas

```mermaid
flowchart LR
  U[Usuário<br/>navegador] -->|HTML/CSS/JS| F[Frontend estático<br/>frontend/]
  F -->|fetch /api + JWT| A[API REST<br/>Node.js + Express]
  A -->|SQL parametrizado| D[(MySQL<br/>10 tabelas)]
  A -->|HTTPS + chave no servidor| G[Google Gemini]
  subgraph Vercel
    F
    A
  end
  subgraph Nuvem
    D
  end
```

## 3.2 Tecnologias e justificativa
| Camada | Tecnologia | Por quê |
|---|---|---|
| Frontend | HTML, CSS e JavaScript puros (sem build) | leve, rápido, fácil de auditar e hospedar; sem dependência de framework |
| Backend | Node.js 18+ e Express 4 | ecossistema amplo, mesma linguagem do frontend |
| Banco | MySQL 8 / MariaDB (mysql2) | modelo relacional claro (usuários, recursos, favoritos...), integridade por chave estrangeira |
| Autenticação | JWT (jsonwebtoken) + bcryptjs | sessão sem estado, adequada a funções serverless |
| IA | Google Gemini (API REST) | respostas em português, custo baixo; chave protegida no servidor |
| Testes | Node test runner + fetch | sem bibliotecas extras |
| Deploy | Vercel (estático + função serverless) + MySQL em nuvem (Aiven/TiDB) | camada gratuita para o TCC |

## 3.3 Estrutura de pastas
```
conect-tea-v8/
├─ api/index.js            ponto de entrada serverless (Vercel)
├─ backend/
│  ├─ app.js               rotas da API (reutilizado local e na Vercel)
│  ├─ server.js            servidor local (API + frontend na porta 3333)
│  ├─ src/{routes,controllers,models,middlewares,services,config,utils}
│  ├─ database/            schema.sql, banco-completo*.sql, gerar-banco-completo.js
│  └─ tests/api.test.js    41 testes automatizados
├─ frontend/               páginas, css/, js/ (api.js, catalog.js, pages/*)
├─ docs/                   documentação técnica, Kanban, evidências, screenshots
├─ .github/workflows/      integração contínua
└─ vercel.json · package.json
```
Padrão do backend: **rota → controller → model → banco** (MVC sem camada de view).

## 3.4 Modos de execução
| Modo | Como | Dados |
|---|---|---|
| Demonstração | Live Server em `127.0.0.1` | localStorage do navegador (sem banco) |
| Local completo | `npm start` em `backend` → `localhost:3333` | MySQL local |
| Produção | Vercel | MySQL em nuvem |
O `frontend/js/api.js` escolhe o modo automaticamente pelo endereço; o mesmo código de telas serve aos três.

## 3.5 Fluxo de uma requisição (exemplo: favoritar)
1. O clique chama `api.post('/resources/204/favorite')`.
2. `api.js` anexa o token JWT e envia para `/api/resources/204/favorite`.
3. O middleware `requireAuth` valida o token e injeta `req.user`.
4. O controller alterna o favorito via `favoriteModel` (SQL parametrizado).
5. A resposta `{ favorited: true }` atualiza o coração na tela.

## 3.6 Decisões técnicas relevantes
- **App separado do servidor** (`app.js` × `server.js`): o mesmo Express roda localmente e como função serverless.
- **Catálogo único** (`catalog.js`) alimenta o modo demonstração e gera o SQL — uma só fonte da verdade.
- **Sem arquivos de terceiros hospedados**: só links, por direitos autorais.
- **Cache offline não guarda `/api`**: dados de usuário nunca ficam em cache do navegador.
