# Conect TEA — Gemini corrigido

A versão anterior usava `gemini-2.5-flash-lite`, que para esta chave retornou erro de modelo indisponível para novos usuários.

Esta versão usa:
`gemini-3.5-flash-lite`

Configuração no `backend/.env`:

```env
AI_PORT=3344
GEMINI_API_KEY=SUA_CHAVE_AQUI
GEMINI_MODEL=gemini-3.5-flash-lite
```

Depois:

```powershell
npm install
npm run ai
```

O esperado:

```text
🤖 Conect IA disponível em http://localhost:3344
   Provedor: Google Gemini
   Modelo: gemini-3.5-flash-lite
   Chave configurada: sim
```

Não compartilhe sua chave da Gemini.
