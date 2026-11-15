# 🚀 CONECT TEA — ÚLTIMA VERSÃO

Esta pasta já vem com o servidor da **Conect IA (Google Gemini)** preparado.

## 1. Configurar a chave

Abra:

`backend/.env`

Você só precisa preencher:

`GEMINI_API_KEY=`

Exemplo:

`GEMINI_API_KEY=SUA_CHAVE_AQUI`

Não coloque a chave no frontend e não envie a chave para ninguém.

## 2. Instalar e iniciar a IA

Abra o PowerShell dentro de `backend` e execute:

```powershell
npm install
npm run ai
```

O esperado é:

```text
🤖 Conect IA disponível em http://localhost:3344
Provedor: Google Gemini
Modelo: gemini-3.5-flash-lite
Chave configurada: sim
```

Também é possível dar duplo clique em `backend/start-ai.bat`.

## 3. Testar a IA

Abra no navegador:

`http://localhost:3344/api/ai/health`

Depois abra o frontend com Live Server e entre no Chat.

## 4. Frontend

Não rode `npm install` dentro de `frontend`.

Abra `frontend/index.html` com **Live Server**.

## 5. Banco de dados

A experiência atual do frontend está preparada para demonstração com dados locais no navegador.
Isso permite apresentar o projeto sem configurar MySQL.

O backend Node/MySQL continua no pacote caso você queira usar a versão completa posteriormente.

## 6. Segurança

- `backend/.env` já existe e está sem a chave.
- Não publique `.env` no GitHub.
- Não coloque a chave Gemini em HTML, CSS ou JavaScript do frontend.
- Se uma chave for exposta, gere outra no Google AI Studio.

## 7. O que foi refinado

- Chat IA com status de conexão, sugestões, cópia e regeneração.
- Biblioteca com busca, categorias, formatos, público, duração, ordenação e limpeza de filtros.
- Tema claro/escuro e recursos de acessibilidade.
- Modo crise, ferramentas de rotina, foco e respiração preservados.
- Busca global e notificações.
- Responsividade para celular.
- Melhor tratamento de erros da IA.
- Limite de mensagem e proteção básica contra excesso de requisições na API.
- PWA/offline shell para páginas principais.
- Atalho `Ctrl + K` para busca global.
- `.gitignore` preparado para não enviar segredos e `node_modules`.
