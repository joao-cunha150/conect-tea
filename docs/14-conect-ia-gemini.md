# 14. Conect IA (Google Gemini)

A Conect IA é a assistente de conversa do Conect TEA. Ela usa a API do **Google Gemini**, chamada **somente pelo servidor**: a chave nunca vai para o navegador nem para arquivos públicos.

## Como configurar

1. Crie uma chave no Google AI Studio: <https://aistudio.google.com/app/apikey>.
2. Em `backend/.env` (local) ou nas variáveis de ambiente do Vercel, defina:

```env
GEMINI_API_KEY=sua-chave
GEMINI_MODEL=gemini-3.1-flash-lite
# opcional: modelos de reserva, tentados em ordem se o principal estiver sobrecarregado ou for descontinuado
GEMINI_FALLBACK_MODELS=gemini-3.5-flash-lite,gemini-3.5-flash
```

3. Reinicie o servidor (`npm start`) e confira: `GET http://localhost:3333/api/ai/health` devolve `"configured": true` (a chave nunca é exibida).

Modelos do Google mudam e são descontinuados com o tempo; se aparecer o erro de "modelo indisponível", ajuste `GEMINI_MODEL`.

## Como funciona

- **Chat salvo na conta:** `POST /api/chat/conversations/:id/messages` grava a pergunta e a resposta no MySQL, considera as mensagens anteriores da mesma conversa e cita só materiais **reais** da Biblioteca. Cada conta enxerga apenas as suas conversas.
- **Rota simples:** `POST /api/ai/chat` responde sem salvar (usada por fluxos que não guardam histórico). Ambas exigem login.
- **Honestidade nas falhas:** se a chave não existir, o limite acabar ou o Google estiver indisponível, o usuário vê uma mensagem clara e **nenhuma resposta é inventada nem gravada**. A pergunta que não foi respondida não fica salva.
- **Limites de uso:** 15 mensagens por minuto e 200 por dia, por usuário, para proteger a cota (`backend/src/middlewares/rateLimit.js`). Em ambientes com várias instâncias (Vercel) o limite é por instância.
- **Regras de conduta (prompt do sistema):** não diagnostica, não prescreve medicamentos, não substitui profissionais, em risco imediato orienta SAMU 192 e CVV 188, trata a pessoa como adulta (sem infantilizar) e evita generalizações sobre o espectro. O texto está em `backend/src/services/aiService.js`.
- **Quais recursos usam IA:** apenas o Chat (e os atalhos que abrem o Chat com uma pergunta pronta). As ferramentas, o simulador e o restante funcionam sem IA.

## Servidor de IA separado (somente modo demonstração)

No modo demonstração (frontend sem banco, em `localhost`), o chat conversa com `backend/ai-server.js`, que usa a mesma lógica de `aiService.js`:

```bash
cd backend
npm run ai        # sobe em http://localhost:3344 (porta AI_PORT)
```

No Windows também há o atalho `backend/start-ai.bat`.

## Como testar

```bash
cd backend
node scripts/testar-ia.js        # diagnóstico: faz chamadas reais ao Gemini (consome cota) e mostra tempo e resposta; não usa banco
node scripts/e2e-completo.js     # roteiro completo contra uma API e um banco de TESTE (cadastro, conversas, histórico, isolamento entre contas)
```

Os dois scripts leem a chave pelo `backend/.env` e **nunca a imprimem**. O segundo grava dados: use um banco de teste.

## Histórico

Notas de versões anteriores (instalação manual, correção de modelo) estão em [`historico/`](historico/).
