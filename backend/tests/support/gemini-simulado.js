// =====================================================================
// Gemini SIMULADO para testes automatizados (nunca usado em produção).
// Imita POST /v1beta/models/{modelo}:generateContent do Google e guarda cada requisição recebida, para os testes
// conferirem o que a API enviou (instrução do sistema, histórico, materiais da Biblioteca, chave).
//
// Como usar: suba a API com
//   GEMINI_API_BASE=http://127.0.0.1:3399/v1beta   GEMINI_API_KEY=chave-de-teste
// (GEMINI_API_BASE só é aceito para localhost e fora de produção/Vercel — veja src/services/aiService.js)
//
// Comportamentos especiais, pelo texto da ÚLTIMA mensagem do usuário:
//   "#sobrecarga"  -> o PRIMEIRO modelo tentado responde 503 (testa a troca automática para o modelo de reserva)
//   "#chave-ruim"  -> responde 400 "API key not valid" (testa a mensagem de erro de configuração)
// Também pode rodar sozinho:  node tests/support/gemini-simulado.js   (porta GEMINI_SIMULADO_PORTA ou 3399)
// =====================================================================
const http = require('http');

function startGeminiSimulado(port = Number(process.env.GEMINI_SIMULADO_PORTA || 3399)) {
  const requests = [];
  const server = http.createServer((req, res) => {
    let raw = '';
    req.on('data', (c) => { raw += c; });
    req.on('end', () => {
      const m = req.url.match(/^\/v1beta\/models\/([^/:]+):generateContent$/);
      let body = {}; try { body = JSON.parse(raw || '{}'); } catch (_) { /* corpo inválido */ }
      const send = (status, obj) => { res.writeHead(status, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(obj)); };
      // Inspeção pelos testes: GET devolve as requisições recebidas (sem a chave), DELETE limpa a lista.
      if (req.url === '/_simulador/requisicoes') {
        if (req.method === 'DELETE') { requests.length = 0; return send(200, { ok: true }); }
        return send(200, { requests: requests.map((r) => ({ ...r, key: r.key ? '(presente)' : null })) });
      }
      if (req.method !== 'POST' || !m) return send(404, { error: { message: 'rota inexistente no simulador' } });
      const model = decodeURIComponent(m[1]);
      const contents = Array.isArray(body.contents) ? body.contents : [];
      const last = contents.filter((c) => c.role === 'user').pop();
      const lastText = last?.parts?.map((p) => p.text).join(' ') || '';
      const system = body.systemInstruction?.parts?.map((p) => p.text).join('\n') || '';
      requests.push({ model, key: req.headers['x-goog-api-key'], contents, system, generationConfig: body.generationConfig, at: Date.now() });

      if (!req.headers['x-goog-api-key']) return send(403, { error: { message: 'sem chave' } });
      if (lastText.includes('#chave-ruim')) return send(400, { error: { message: 'API key not valid. Please pass a valid API key.' } });
      const firstForThisPrompt = requests.filter((r) => r.contents === contents || JSON.stringify(r.contents) === JSON.stringify(contents)).length === 1;
      if (lastText.includes('#sobrecarga') && firstForThisPrompt) return send(503, { error: { message: 'The model is overloaded.' } });

      const materiais = (system.match(/MATERIAIS DA BIBLIOTECA[^\n]*\n([\s\S]*?)(?:\n\nCONTEÚDOS DO CONECT TEA|$)/) || [])[1] || '';
      const titulos = [...materiais.matchAll(/^- "([^"]+)"/gm)].map((x) => x[1]);
      // conteúdos do próprio site (Fase 2): só cita quando a pergunta pede (#conteudo), para testar a citação honesta
      const blocoConteudos = (system.match(/\n\nCONTEÚDOS DO CONECT TEA \(escritos[^\n]*\n([\s\S]*)$/) || [])[1] || '';
      const temas = [...blocoConteudos.matchAll(/^- "([^"]+)"/gm)].map((x) => x[1]);
      const text = `Resposta simulada (${model}) para: ${lastText.slice(0, 80)}` + (titulos.length ? `\nVeja na Biblioteca: "${titulos[0]}".` : '')
        + (lastText.includes('#conteudo') && temas.length ? `\nNo Conect TEA, veja "${temas[0]}".` : '');
      send(200, { candidates: [{ content: { role: 'model', parts: [{ text }] }, finishReason: 'STOP' }] });
    });
  });
  return new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', () => resolve({ server, requests, port, close: () => new Promise((r) => server.close(r)) }));
  });
}

module.exports = { startGeminiSimulado };

if (require.main === module) {
  startGeminiSimulado().then((s) => console.log(`Gemini simulado em http://127.0.0.1:${s.port}/v1beta`));
}
