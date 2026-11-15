# 🤖 Conect IA — Google Gemini

O Chat IA desta versão usa a **Gemini API** no backend do Conect TEA.

- Provedor: Google Gemini
- Modelo padrão: `gemini-3.5-flash-lite`
- Porta local: `3344`
- Frontend: continua apontando para `/api/ai/chat`
- Não é necessário instalar SDK adicional: o servidor usa a API REST oficial.

## Configuração rápida

Dentro de `backend`:

```powershell
New-Item -Path .env -ItemType File -Force
notepad .env
```

Use:

```env
AI_PORT=3344
GEMINI_API_KEY=SUA_CHAVE_AQUI
GEMINI_MODEL=gemini-3.5-flash-lite
```

Depois:

```powershell
npm run ai
```

Para verificar:

`http://localhost:3344/api/ai/health`

A resposta deve indicar `configured: true`.

## Segurança

Nunca coloque `GEMINI_API_KEY` em HTML/JavaScript do frontend e nunca publique o `.env` no GitHub.
