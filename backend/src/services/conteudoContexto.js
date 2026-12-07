// conteudoContexto.js — conteúdos do próprio Conect TEA (Central de Conhecimento: temas e guias "Como agir")
// entregues à Conect IA como base para a resposta, e conferência honesta do que a resposta citou.
//   · sugerir(texto): escolhe até 3 temas/situações que combinam com a pergunta (por palavras do título, das
//     palavras-chave e do texto). A IA recebe o resumo e os pontos principais de cada um.
//   · citados(resposta, candidatos): só viram links os conteúdos cujo TÍTULO EXATO aparece na resposta
//     (mesma regra dos materiais da Biblioteca em citacoes.js). Nada é linkado sem ter sido entregue e citado.
//   · Referência guardada em messages.sources junto com os ids da Biblioteca: "k:<id do tema>" e "s:<id da situação>".
const Conhecimento = require('../../../frontend/js/conhecimento-dados.js');
const Situacoes = require('../../../frontend/js/situacoes-dados.js');
const { fold } = require('./citacoes');
// Sem acentos e minúsculo, mas mantendo aspas e asteriscos (para o teste de títulos de uma palavra).
const semAcento = (s) => String(s || '').normalize('NFD').replace(/\p{M}+/gu, '').toLowerCase();

const PARADAS = new Set('a o as os um uma uns umas de da do das dos em no na nos nas por para pra com sem que se e ou mas como mais muito muita pouco ser estar ter ha eu voce ele ela eles elas meu minha seu sua isso isto esse essa este esta quando onde porque qual quais quem sobre ate tambem nao sim ja so pode posso devo fazer faz the and autismo autista autistas tea pessoa pessoas'.split(' '));
const palavras = (s) => [...new Set(fold(s).replace(/\bpor causa d[aeo]s?\b/g, ' ').split(/[^a-z0-9]+/).filter((w) => w.length >= 3 && !PARADAS.has(w)))];
const raiz = (w) => (w.length > 5 ? w.slice(0, w.length - 2) : w);   // "sensoriais" ~ "sensorial", "escolar" ~ "escola"

function itens() {
  return [
    ...Conhecimento.TEMAS.map((t) => ({ ref: `k:${t.id}`, tipo: 'conhecimento', id: t.id, titulo: t.titulo, href: `conhecimento.html#tema/${t.id}`,
      onde: 'Central de Conhecimento', resumo: t.resumo, pontos: t.orientacoes.slice(0, 3),
      chave: ' ' + fold(`${t.titulo} ${t.palavras}`).replace(/[^a-z0-9]+/g, ' '), corpo: ' ' + Conhecimento.textoBusca(t).replace(/[^a-z0-9]+/g, ' ') })),
    ...Situacoes.SITUACOES.map((s) => ({ ref: `s:${s.id}`, tipo: 'situacao', id: s.id, titulo: s.titulo, href: `conhecimento.html#guia/${s.id}`,
      onde: 'Central de Conhecimento · Como agir', resumo: s.resumo, pontos: [...s.agir.slice(0, 2), `Evitar: ${s.evitar[0]}`],
      chave: ' ' + fold(`${s.titulo} ${s.palavras}`).replace(/[^a-z0-9]+/g, ' '), corpo: ' ' + Situacoes.textoBusca(s).replace(/[^a-z0-9]+/g, ' ') })),
  ];
}
const TODOS = itens();
const porRef = new Map(TODOS.map((i) => [i.ref, i]));

// Até `n` conteúdos com pontuação mínima (evita sugerir algo só porque uma palavra comum apareceu).
function sugerir(texto, n = 3) {
  const ws = palavras(texto).slice(0, 30);
  if (!ws.length) return [];
  return TODOS.map((i) => {
    let pts = 0, chave = 0;
    for (const w of ws) {
      const r = raiz(w);
      // só vale no INÍCIO de uma palavra ("dicas" não pode casar com "odontológicas")
      if (i.chave.includes(' ' + w)) { pts += 3; chave++; } else if (i.chave.includes(' ' + r)) { pts += 2; chave++; }
      else if (i.corpo.includes(' ' + r)) pts += 0.5;
    }
    return { i, pts, chave };
  }).filter((x) => x.chave >= 1 && x.pts >= 2).sort((a, b) => b.pts - a.pts).slice(0, n).map((x) => x.i);
}

// Refs dos conteúdos entregues cujo título exato aparece na resposta (na ordem de aparição).
// Títulos de uma palavra só ("Autonomia") só contam entre aspas ou em negrito, para não virar link por acaso.
function citados(resposta, candidatos) {
  if (!Array.isArray(candidatos) || !candidatos.length) return [];
  const t = fold(resposta);
  return candidatos.map((c) => {
    const ft = fold(c.titulo);
    let pos = ft.length >= 8 ? t.indexOf(ft) : -1;
    if (pos >= 0 && !/\s/.test(ft) && !new RegExp(`(\\*\\*|["“'‘])\\s*${ft}\\s*(\\*\\*|["”'’])`).test(semAcento(resposta))) pos = -1;
    return { ref: c.ref, pos };
  }).filter((x) => x.pos >= 0).sort((a, b) => a.pos - b.pos).map((x) => x.ref);
}

// Texto acrescentado à instrução do sistema.
function blocoSistema(conteudos) {
  if (!Array.isArray(conteudos) || !conteudos.length) return '';
  return `\n\nCONTEÚDOS DO CONECT TEA (escritos pela equipe do site; possivelmente relevantes para a última mensagem)\n${conteudos.map((c) =>
    `- "${c.titulo}" (${c.onde}): ${c.resumo} Pontos principais: ${c.pontos.join(' | ')}`).join('\n')}
- Use estes conteúdos como base quando forem relevantes e, se indicar algum, cite pelo título exato, entre aspas (ex.: veja "${conteudos[0].titulo}" na ${conteudos[0].onde}).
- Não diga que consultou, leu ou pesquisou materiais além dos listados aqui e em "MATERIAIS DA BIBLIOTECA". Se a resposta for orientação geral, deixe isso claro.`;
}

// "k:id"/"s:id" guardados → { tipo, ref, titulo, href } (ignora refs de conteúdos que não existem mais).
const lerRefs = (v) => String(v || '').split(',').map((x) => x.trim()).filter((x) => porRef.has(x));
const paraLink = (ref) => { const i = porRef.get(ref); return i ? { tipo: i.tipo, ref: i.ref, titulo: i.titulo, href: i.href, onde: i.onde } : null; };

module.exports = { sugerir, citados, blocoSistema, lerRefs, paraLink, TODOS };
