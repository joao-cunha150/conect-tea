// ============================================================
// Formatos da Biblioteca (subtipos) e miniaturas — arquivo único: navegador (ConectFormatos) E servidor (require).
// O tipo do banco (artigo, vídeo, livro, PDF, cartilha, podcast, link) continua igual. O FORMATO detalha o que o
// material é (documentário, palestra, entrevista, e-book, guia prático, pesquisa, lei…):
//   1. se o administrador escolheu um formato (resources.meta_format, migração 014), vale o dele;
//   2. senão, é deduzido do título, do link e do tipo — só com sinais explícitos (ex.: "TEDx", "Documentário",
//      "Entrevista", "Lei nº", scielo.br). Na dúvida, fica o formato geral do tipo. Nada é inventado.
// Miniatura: só para vídeos do YouTube, a imagem oficial do próprio vídeo (i.ytimg.com), derivada do link.
// ============================================================
(function (root, factory) {
  const M = factory();
  if (typeof module === 'object' && module.exports) module.exports = M;
  else root.ConectFormatos = M;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const FORMATOS = {
    video: 'Vídeo', documentario: 'Documentário', entrevista: 'Entrevista', palestra: 'Palestra ou debate',
    podcast: 'Podcast', cartilha: 'Cartilha', ebook: 'E-book ou livro', guia: 'Guia prático',
    pesquisa: 'Artigo científico', lei: 'Lei ou documento oficial', artigo: 'Artigo ou texto', site: 'Site',
  };
  const IDS = Object.keys(FORMATOS);
  const fold = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

  function deduzir(r) {
    const t = fold(r.title), u = fold(r.external_url || r.url), type = r.type;
    if (/documentario|\bdocumental\b|\bdocumentary\b/.test(t)) return 'documentario';
    if (/\bentrevista|\binterview\b|\bconversa com\b/.test(t)) return 'entrevista';
    if (/\btedx|\bted talk|\bpalestra|\bdebate\b|uspt?alks|\bseminario|\bcongresso|\bwebinar|\blive\b/.test(t)) return 'palestra';
    if (type === 'podcast' || /podcasts\.apple\.com|spotify\.com|introvertendo\.com\.br\/introvertendo-/.test(u)) return 'podcast';
    if (type === 'video') return 'video';
    if (/planalto\.gov\.br|\blei n|\bdecreto\b|\bresolucao\b|\bportaria\b|\bconvencao sobre\b/.test(t + ' ' + u)) return 'lei';
    if (type === 'cartilha' || /\bcartilha\b/.test(t)) return 'cartilha';
    if (/\bguia\b|\bmanual\b|\bprotocolo\b|\btoolkit\b|\bdicas\b|\btips\b|\bpasso a passo\b|\bguide\b|\bresource pack\b/.test(t)) return 'guia';
    if (type === 'livro' || /\be-?book\b/.test(t)) return 'ebook';
    if (/scielo|periodicos\.|revistas?\.|\/article\/|\/index\.php\/|seer\.|pepsic|repositorio|\brevisao\b|\bestudo de caso\b|\brelato de caso\b/.test(u + ' ' + t)) return 'pesquisa';
    if (type === 'link') return 'site';
    return 'artigo';
  }
  // Formato efetivo: o do administrador (se válido) ou o deduzido.
  const formato = (r) => (r && IDS.includes(r.meta_format) ? r.meta_format : deduzir(r || {}));

  // Id do vídeo do YouTube a partir do link (youtube.com/watch?v=, youtu.be/, /embed/, /shorts/). null se não for.
  function youtubeId(url) {
    const s = String(url || '');
    const m = s.match(/^https?:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})(?:[?&#/]|$)/i);
    return m ? m[1] : null;
  }
  const miniatura = (r) => { const id = r && youtubeId(r.external_url || r.url); return id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : ''; };
  // Formato válido para o administrador (vazio = deduzir). Devolve { value } ou { error }.
  const validar = (x) => (x === undefined || x === null || x === '' ? { value: null } : (IDS.includes(x) ? { value: x } : { error: 'Formato inválido.' }));
  return { FORMATOS, IDS, deduzir, formato, youtubeId, miniatura, validar };
});
