# 14. Conect IA (Google Gemini)

A Conect IA é a assistente de conversa do Conect TEA. Ela usa a API do **Google Gemini**, chamada **somente pelo servidor**: a chave nunca vai para o navegador nem para arquivos públicos.

## Como configurar

1. Crie uma chave no Google AI Studio: <https://aistudio.google.com/app/apikey>.
2. Em `backend/.env` (local) ou nas variáveis de ambiente do Vercel, defina:

```env
GEMINI_API_KEY=sua-chave
# opcionais (estes já são os padrões do código, conferidos na lista oficial do Google em 01/12/2026):
# GEMINI_MODEL=gemini-3.1-flash-lite
# GEMINI_FALLBACK_MODELS=gemini-3.5-flash-lite,gemini-3.6-flash
```

3. Reinicie o servidor (`npm start`) e confira: `GET http://localhost:3333/api/ai/health` devolve `"configured": true` (a chave nunca é exibida).

Modelos do Google mudam e são descontinuados com o tempo; se aparecer o erro de "modelo indisponível", ajuste `GEMINI_MODEL` (lista oficial: <https://aistudio.google.com/docs/models>). Os nomes padrão ficam num único lugar: `DEFAULT_MODEL` e `DEFAULT_FALLBACKS` em `backend/src/services/aiService.js` (a API e o servidor da demonstração usam os mesmos).

## Como funciona

- **Chat salvo na conta:** `POST /api/chat/conversations/:id/messages` grava a pergunta e a resposta no MySQL, considera as mensagens anteriores da mesma conversa e cita só materiais **reais** da Biblioteca. Cada conta enxerga apenas as suas conversas.
- **Regenerar resposta:** `POST /api/chat/conversations/:id/messages/:messageId/regenerate` refaz uma resposta usando o histórico **gravado no banco** (nunca o enviado pelo navegador) e salva a nova versão.
- **Rota simples:** `POST /api/ai/chat` responde sem salvar. Como não há conversa salva, só aceita do navegador as mensagens do **próprio usuário**: respostas "da IA" enviadas pelo cliente são descartadas (poderiam ser inventadas para manipular a IA). Todas exigem login.
- **Materiais da Biblioteca:** antes de cada resposta, `suggestForText` (em `resourceModel.js`) procura até 4 materiais publicados cujas palavras do título/resumo combinam com a pergunta (ignorando acentos e palavras comuns) e os entrega à IA, que só pode citar esses.
- **Materiais citados viram links:** depois da resposta, `services/citacoes.js` confere quais dos materiais entregues à IA aparecem **pelo título exato** no texto. Só esses viram links em "Citados nesta resposta" e ficam gravados em `messages.sources` (migração 009), aparecendo também depois de recarregar. Nunca se cria link para material não citado ou não publicado.
- **Avaliação 👍/👎 (migração 011):** abaixo de cada resposta salva, a pessoa marca "útil" ou "não ajudou" e, no 👎, pode escolher um motivo de uma lista fechada (incorreta, difícil de entender, genérica, longa, outro). Rota `PUT /api/chat/conversations/:id/messages/:messageId/rating`, só para a dona da conversa. A tabela `ai_ratings` **não guarda o texto** da pergunta nem da resposta; regenerar a resposta apaga a nota antiga; apagar a conversa deixa só uma contagem anônima; excluir a conta apaga as avaliações; a exportação de dados inclui as notas. A administração vê só contagens (`GET /api/admin/ai-ratings`). Sem a migração 011, os botões simplesmente não aparecem.
- **Honestidade nas falhas:** se a chave não existir, o limite acabar ou o Google estiver indisponível, o usuário vê uma mensagem clara e **nenhuma resposta é inventada nem gravada**. A pergunta que não foi respondida não fica salva.
- **Limites de uso:** 15 mensagens por minuto e 200 por dia, por usuário, para proteger a cota (`backend/src/middlewares/rateLimit.js`). No Vercel a contagem fica no banco (tabela `rate_limits`, migração 007) e vale para todas as instâncias.
- **Regras de conduta (prompt do sistema):** não diagnostica, não prescreve medicamentos, não substitui profissionais, em risco imediato orienta SAMU 192 e CVV 188, trata a pessoa como adulta (sem infantilizar) e evita generalizações sobre o espectro. O texto está em `backend/src/services/aiService.js`.
- **Quais recursos usam IA:** apenas o Chat (e os atalhos que abrem o Chat com uma pergunta pronta). As ferramentas, o simulador e o restante funcionam sem IA.

## Servidor de IA separado (somente modo demonstração)

No modo demonstração (frontend sem banco, em `localhost`), o chat conversa com `backend/ai-server.js`, que usa a mesma lógica de `aiService.js`:

```bash
npm run ai        # na raiz; sobe em http://localhost:3344 (porta AI_PORT), só acessível pela própria máquina
```

No Windows também há o atalho `backend/start-ai.bat`.

## Como testar

> **Situação em 01/12/2026:** os testes automáticos e os fluxos no navegador da versão 2.0 usam o Gemini **simulado**. A última verificação com o Gemini real foi em 22/11/2026 (`docs/11`). Antes de publicar, teste com a chave real: `node backend/scripts/testar-ia.js` e uma conversa no site (citações e 👍/👎 incluídos). O `GEMINI_API_BASE` (simulador) é ignorado em produção.

```bash
# sem chave e sem custo: Gemini SIMULADO + testes automáticos (o que a CI do GitHub roda)
npm run gemini:simulado          # em um terminal (porta 3399)
# API com GEMINI_API_BASE=http://127.0.0.1:3399/v1beta e GEMINI_API_KEY=chave-de-teste, depois:
npm test                         # inclui backend/tests/ia.test.js

# com a chave real (consome cota):
node backend/scripts/testar-ia.js        # diagnóstico: chamadas reais ao Gemini; não usa banco
node backend/scripts/e2e-completo.js     # roteiro completo contra uma API e um banco de TESTE
```

Os dois scripts leem a chave pelo `backend/.env` e **nunca a imprimem**. O segundo grava dados: use um banco de teste.

## Histórico

Notas de versões anteriores (instalação manual, correção de modelo) estão em [`historico/`](historico/).
