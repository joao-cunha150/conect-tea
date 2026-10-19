# 🤖 Conect IA — Google Gemini

Esta versão do Conect TEA usa a Gemini API no servidor de IA.

## 1. Criar sua chave

Crie uma chave no Google AI Studio:
https://aistudio.google.com/app/apikey

Não coloque a chave no frontend e não envie a chave para ninguém.

## 2. Configurar pelo PowerShell

Entre na pasta `backend` e execute:

```powershell
New-Item -Path .env -ItemType File -Force
notepad .env
```

Cole:

```env
AI_PORT=3344
GEMINI_API_KEY=SUA_CHAVE_AQUI
GEMINI_MODEL=gemini-3.5-flash-lite
```

Salve e feche.

## 3. Rodar

```powershell
npm run ai
```

O terminal deve mostrar:

```text
🤖 Conect IA disponível em http://localhost:3344
   Provedor: Google Gemini
   Modelo: gemini-3.5-flash-lite
   Chave configurada: sim
```

## 4. Testar

Abra no navegador:

http://localhost:3344/api/ai/health

Deve aparecer algo como:

```json
{"ok":true,"configured":true,"model":"gemini-3.5-flash-lite","provider":"Google Gemini"}
```

## 5. Abrir o Conect TEA

Mantenha o terminal da IA aberto e abra `frontend/index.html` com Live Server.
Depois entre no Chat e envie uma mensagem.

O frontend continua usando a mesma rota:
`http://localhost:3344/api/ai/chat`

Não é necessário instalar outra biblioteca Node para a IA nesta versão.
