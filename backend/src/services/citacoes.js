// citacoes.js — materiais da Biblioteca citados pela Conect IA.
// A IA recebe até 5 materiais reais (resourceModel.suggestForText) e é instruída a citá-los pelo título EXATO.
// Aqui conferimos quais títulos aparecem de verdade na resposta: só esses viram links. Nunca se cria link para
// um material que a resposta não citou, nem para um material que não está publicado.
const { pool } = require('../config/db');

const fold = (s) => String(s || '').normalize('NFD').replace(/\p{M}+/gu, '').toLowerCase()
  .replace(/[“”«»"'‘’`]/g, '').replace(/\s+/g, ' ').trim();

// candidatos = materiais entregues à IA; devolve os ids dos que a resposta citou (na ordem de aparição).
function idsCitados(texto, candidatos) {
  if (!Array.isArray(candidatos) || !candidatos.length) return [];
  const t = fold(texto);
  return candidatos
    .map((r) => ({ id: Number(r.id), pos: fold(r.title).length >= 8 ? t.indexOf(fold(r.title)) : -1 }))
    .filter((x) => x.pos >= 0)
    .sort((a, b) => a.pos - b.pos)
    .map((x) => x.id);
}

const lerIds = (v) => (Array.isArray(v) ? v : String(v || '').split(',')).map(Number).filter((n) => Number.isInteger(n) && n > 0);
const lerRefs = (v) => (Array.isArray(v) ? v : String(v || '').split(',')).filter((x) => typeof x === 'string' && /^[ks]:/.test(x));

// Troca messages[i].sources ("12,48,k:autonomia" ou nada) por [{ id, title, type }] dos materiais ainda publicados
// e acrescenta messages[i].conteudos = [{ tipo, ref, titulo, href, onde }] (temas e situações citados que ainda existem).
// `extras` ({ [messageId]: [ids] }) cobre a resposta recém-gerada quando o banco ainda não tem a coluna (migração 009).
async function anexarMateriais(mensagens, extras = {}) {
  const brutos = mensagens.map((m) => (extras[m.id] ? extras[m.id] : m.sources));
  const porMsg = brutos.map(lerIds);
  const Conteudo = require('./conteudoContexto');   // aqui dentro: conteudoContexto também usa este arquivo (fold)
  const todos = [...new Set(porMsg.flat())];
  let mapa = new Map();
  if (todos.length) {
    const [rows] = await pool.query('SELECT id, title, type FROM resources WHERE published = 1 AND id IN (?)', [todos]);
    mapa = new Map(rows.map((r) => [Number(r.id), { id: Number(r.id), title: r.title, type: r.type }]));
  }
  return mensagens.map((m, i) => ({ ...m, sources: porMsg[i].map((id) => mapa.get(id)).filter(Boolean),
    conteudos: Conteudo.lerRefs(lerRefs(brutos[i]).join(',')).map(Conteudo.paraLink).filter(Boolean) }));
}

module.exports = { idsCitados, anexarMateriais, fold };
