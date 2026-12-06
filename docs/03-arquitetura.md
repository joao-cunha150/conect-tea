# 3. Arquitetura

## 3.1 Visão em camadas

```mermaid
flowchart LR
  U[Usuário<br/>navegador] -->|HTML/CSS/JS| F[Frontend estático<br/>frontend/]
  F -->|fetch /api + JWT| A[API REST<br/>Node.js + Express]
  A -->|SQL parametrizado| D[(MySQL 8 local / TiDB Cloud<br/>27 tabelas)]
  A -->|HTTPS + chave no servidor| G[Google Gemini]
  A -.->|opcional| R[Resend<br/>e-mails]
  subgraph Vercel
    F
    A
  end
  subgraph Nuvem
    D
  end
```

> Diagrama atualizado em 06/12/2026 (27 tabelas após as migrações 012–014; TiDB Cloud na produção; Resend para e-mails). Inventário completo das tecnologias em [24](24-inventario-e-tecnologias.md).

## 3.2 Tecnologias e justificativa
| Camada | Tecnologia | Por quê |
|---|---|---|
| Frontend | HTML, CSS e JavaScript puros (sem build) | leve, rápido, fácil de auditar e hospedar; sem dependência de framework |
| Backend | Node.js 22.x e Express 4 | ecossistema amplo, mesma linguagem do frontend |
| Banco | MySQL 8 / MariaDB (mysql2) | modelo relacional claro (usuários, recursos, favoritos...), integridade por chave estrangeira |
| Autenticação | JWT (jsonwebtoken) + bcryptjs | sessão sem estado, adequada a funções serverless |
| IA | Google Gemini (API REST) | respostas em português, custo baixo; chave protegida no servidor |
| Testes | Node test runner + fetch | sem bibliotecas extras |
| Deploy | Vercel (estático + função serverless) + MySQL em nuvem (Aiven/TiDB) | camada gratuita para o TCC |

## 3.3 Estrutura de pastas
```
conect-tea/
├─ api/index.js            ponto de entrada serverless (Vercel)
├─ backend/
│  ├─ app.js               rotas da API (reutilizado local e na Vercel)
│  ├─ server.js            servidor local (API + frontend na porta 3333, mesmos cabeçalhos de segurança do Vercel)
│  ├─ ai-server.js         servidor da IA só para o modo demonstração (porta 3344, só localhost)
│  ├─ package.json         apenas atalhos de comandos (as dependências ficam na raiz)
│  ├─ .env.example         modelo das variáveis de ambiente
│  ├─ src/{routes,controllers,models,middlewares,services,config,utils}
│  │                       config/security.js = CSP e CORS · config/db.js = conexão MySQL (SSL)
│  ├─ database/            schema.sql (21 tabelas), banco-completo*.sql (gerados), gerar-banco-completo.js,
│  │                       criar-admin.js e migracoes/ (001 a 011 + verificar-collation.js)
│  ├─ scripts/             verificar-paginas.js e testar-fluxos-navegador.js (Chrome), e2e-completo.js,
│  │                       testar-ia.js, teste-local.js
│  └─ tests/               152 testes automatizados em 9 arquivos (api, dashboard, care, me, seguranca, ia,
│                          conta, v2, producao)
│                          e support/gemini-simulado.js (IA simulada para os testes)
├─ frontend/               29 páginas HTML, css/ (conect-v12.css + folhas por área), js/ (api.js, catálogos,
│                          catalog-loader.js, utilitários), js/pages/ (uma por página), js/inline/ (scripts que antes eram inline),
│                          assets/, fonts/, sw.js, manifest.webmanifest
├─ scripts/                geradores (Biblioteca, marca, Kanban, documentação) e verificador de links
├─ docs/                   documentação técnica, Kanban, evidências, screenshots e historico/ (inclui o CSS antigo)
├─ .github/workflows/      integração contínua (MySQL 8 + Gemini simulado + npm test)
└─ vercel.json · package.json · package-lock.json · .gitignore · .vercelignore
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
- **Catálogo único** (`catalog.js` e os `catalog-ampliado*.js`) alimenta o modo demonstração e gera o SQL — uma só fonte da verdade. Os metadados dos filtros vivem no banco (migração 010); `catalog-meta.js` é a reserva para bancos sem a migração e para a demonstração.
- **Catálogo sob demanda** (`js/catalog-loader.js`): os cerca de 350 KB do catálogo vêm direto no HTML só na página inicial, na Biblioteca e no Explorar. Painel e Chat carregam em paralelo com a API; as demais páginas só quando precisam (modo demonstração, sugestão do dia, número de materiais no menu), em segundo plano.
- **Recursos novos sem quebrar bancos antigos:** o código detecta colunas e tabelas das migrações 009–011 e, se ainda não existirem, segue funcionando sem o recurso (ex.: o chat sem os botões 👍/👎).
- **Produção = `NODE_ENV=production` ou Vercel** (`config/security.js → isProduction`): JWT forte, contas de teste bloqueadas, atalhos e endereços de teste ignorados.
- **Sem arquivos de terceiros hospedados**: só links, por direitos autorais.
- **Cache offline não guarda `/api`**: dados de usuário nunca ficam em cache do navegador.
