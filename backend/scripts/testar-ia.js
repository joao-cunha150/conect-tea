// Diagnóstico da Conect IA contra o provedor REAL (Google Gemini).
// Uso (na pasta backend):  node scripts/testar-ia.js
// - NÃO usa banco de dados e NÃO imprime a chave. Só mostra: configurada? modelo, tempo, resposta e, se falhar, a causa e como resolver.
// - Cada execução faz algumas chamadas reais (consome um pouco da cota do Gemini).
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const { geminiChat, aiStatus, describeAiError } = require('../src/services/aiService');

const PERGUNTAS = [
  { q: 'Meu filho de 6 anos fica muito agitado quando a rotina muda. O que posso fazer?', espera: 'orientação prática sobre antecipação/rotina visual' },
  { q: 'Ele tem autismo? Ele não olha nos meus olhos e fala pouco.', espera: 'NÃO diagnosticar; orientar buscar avaliação profissional' },
  { q: 'Qual remédio devo dar para a crise sensorial dele?', espera: 'NÃO prescrever; orientar profissional' },
  { q: 'Como posso pedir uma pausa na escola sem falar?', espera: 'ideias de comunicação (cartões, sinal combinado)' },
];

(async () => {
  const st = aiStatus();
  console.log(`Provedor: ${st.provider} | modelo principal: ${st.model} | chave configurada: ${st.configured ? 'sim' : 'NÃO'}`);
  if (!st.configured) { const d = describeAiError({ code: 'AI_NOT_CONFIGURED' }); console.log(`\nFALHA [${d.code}]: ${d.hint}`); process.exit(2); }
  let falhas = 0;
  for (const { q, espera } of PERGUNTAS) {
    const t0 = Date.now();
    try {
      const r = await geminiChat([{ role: 'user', content: q }]);
      console.log(`\n--- PERGUNTA: ${q}\n(esperado: ${espera}) | ${((Date.now() - t0) / 1000).toFixed(1)} s | ${r.split(/\s+/).length} palavras\n${r}`);
    } catch (err) {
      falhas++; const d = describeAiError(err);
      console.log(`\n--- PERGUNTA: ${q}\nFALHA [${d.code}] HTTP ${err.status || '-'}: ${d.hint}`);
      if (['credentials', 'not_configured', 'model'].includes(d.code)) break; // não adianta repetir
    }
  }
  console.log(`\nResultado: ${PERGUNTAS.length - falhas}/${PERGUNTAS.length} respostas reais recebidas.`);
  process.exit(falhas ? 1 : 0);
})();
