// ============================================================
// Peças comuns das páginas de conteúdo (Central de Conhecimento, Situações do Cotidiano, Famílias e Educadores)
// e do Comunicador visual. Variável global ConectConteudo.
//   · progresso(): favoritos, "já li" e histórico salvos na conta (/api/conteudos). Sem a migração 014, as páginas
//     funcionam normalmente e só não salvam (available:false).
//   · fontesHtml(ids): monta a lista de fontes a partir do CATÁLOGO da Biblioteca (título, origem e link conferidos);
//     nenhum link é escrito nas páginas de conteúdo.
//   · relacionadosHtml(rel): links para outros temas, situações e ferramentas do site.
//   · falar(texto): leitura em voz alta pelo próprio aparelho (speechSynthesis), quando disponível.
// ============================================================
(function () {
  'use strict';
  const esc = (s) => escapeHtml(String(s == null ? '' : s));

  // ---------- progresso na conta ----------
  let cache = null;
  async function progresso(forcar = false) {
    if (cache && !forcar) return cache;
    try {
      const r = await api.get('/conteudos');
      cache = { available: r.available !== false, itens: r.itens || [] };
    } catch (_) { cache = { available: false, itens: [] }; }
    return cache;
  }
  const doItem = (tipo, ref) => (cache ? cache.itens.find((i) => i.tipo === tipo && i.ref === ref) : null) || null;
  function guardar(item) {
    if (!cache || !item || !item.tipo) return item;
    const i = cache.itens.findIndex((x) => x.tipo === item.tipo && x.ref === item.ref);
    if (i >= 0) cache.itens[i] = item; else cache.itens.unshift(item);
    return item;
  }
  async function visitar(tipo, ref) {
    const p = await progresso();
    if (!p.available) return null;
    try { return guardar(await api.post(`/conteudos/${tipo}/${encodeURIComponent(ref)}/visita`, {})); } catch (_) { return null; }
  }
  async function marcar(tipo, ref, dados) {
    return guardar(await api.put(`/conteudos/${tipo}/${encodeURIComponent(ref)}`, dados));
  }

  // ---------- fontes (catálogo da Biblioteca) ----------
  const TIPO_NOME = { artigo: 'Artigo', video: 'Vídeo', livro: 'Livro', pdf: 'PDF', cartilha: 'Cartilha', podcast: 'Podcast', link: 'Site' };
  async function fontes(ids) {
    try { await ConectCatalogo.carregar(); } catch (_) { return []; }
    const porId = new Map(CATALOG_RESOURCES.map((r) => [r.id, r]));
    return ids.map((id) => porId.get(id)).filter((r) => r && /^https?:\/\//.test(r.url || ''));
  }
  const origem = (url) => (typeof sourceName === 'function' ? sourceName(url) : (() => { try { return new URL(url).hostname.replace(/^www\./, ''); } catch (_) { return ''; } })());
  async function fontesHtml(ids, { titulo = 'Referências e fontes confiáveis' } = {}) {
    const lista = await fontes(ids || []);
    if (!lista.length) return '';
    return `<section class="cx-sec cx-fontes" aria-labelledby="cx-fontes-t">
      <h2 id="cx-fontes-t">${esc(titulo)}</h2>
      <p class="cx-note">Materiais da Biblioteca do Conect TEA, com o link da fonte original. Abrem em nova aba.</p>
      <ul class="cx-fontes-lista">${lista.map((r) => `
        <li><a href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">
          <span class="cx-fonte-tipo">${esc(TIPO_NOME[r.type] || 'Material')}</span>
          <span class="cx-fonte-t">${esc(r.title)}</span>
          <span class="cx-fonte-o">${esc(origem(r.url))}${ICONS.externalLink}<span class="sr-only"> (abre em nova aba)</span></span></a></li>`).join('')}
      </ul></section>`;
  }

  // ---------- relacionados ----------
  function relacionadosHtml(rel, { titulo = 'Conteúdos relacionados' } = {}) {
    if (!rel) return '';
    const K = window.ConectConhecimento, S = window.ConectSituacoes;
    const links = [];
    for (const id of rel.conhecimento || []) { const t = K && K.tema(id); if (t) links.push({ href: `conhecimento.html#tema/${id}`, rotulo: 'Central de Conhecimento', nome: t.titulo }); }
    for (const id of rel.situacoes || []) { const s = S && S.situacao(id); if (s) links.push({ href: `conhecimento.html#guia/${id}`, rotulo: 'Como agir no dia a dia', nome: s.titulo }); }
    const F = K ? K.FERRAMENTAS : {};
    for (const id of rel.ferramentas || []) { const f = F[id]; if (f) links.push({ href: f.href, rotulo: 'Ferramenta do Conect TEA', nome: f.nome }); }
    if (!links.length) return '';
    return `<section class="cx-sec" aria-labelledby="cx-rel-t"><h2 id="cx-rel-t">${esc(titulo)}</h2>
      <ul class="cx-rel">${links.map((l) => `<li><a href="${esc(l.href)}"><small>${esc(l.rotulo)}</small><span>${esc(l.nome)}</span>${ICONS.arrowRight}</a></li>`).join('')}</ul></section>`;
  }

  // ---------- voz ----------
  const vozDisponivel = () => typeof window.speechSynthesis !== 'undefined' && typeof window.SpeechSynthesisUtterance !== 'undefined';
  function falar(texto, { velocidade = 1 } = {}) {
    if (!vozDisponivel() || !texto) return false;
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(texto);
      u.lang = 'pt-BR'; u.rate = velocidade;
      const voz = speechSynthesis.getVoices().find((v) => /^pt(-|_)BR/i.test(v.lang)) || speechSynthesis.getVoices().find((v) => /^pt/i.test(v.lang));
      if (voz) u.voice = voz;
      speechSynthesis.speak(u);
      return true;
    } catch (_) { return false; }
  }

  // Anúncio para leitor de tela numa região aria-live existente.
  function anunciar(el, texto) { if (!el) return; el.textContent = ''; setTimeout(() => { el.textContent = texto; }, 60); }

  // Botões de favorito / "já li" (aria-pressed); o estado vem do cache de progresso.
  function botoesHtml(tipo, ref, { rotuloFeito = 'Marcar como lido', rotuloDesfeito = 'Lido' } = {}) {
    const it = doItem(tipo, ref) || {};
    return `<div class="cx-acoes" data-cx-tipo="${esc(tipo)}" data-cx-ref="${esc(ref)}">
      <button type="button" class="btn btn-ghost btn-sm" data-cx-fav aria-pressed="${!!it.favorito}">${it.favorito ? ICONS.heartFilled : ICONS.heart}<span>${it.favorito ? 'Nos favoritos' : 'Favoritar'}</span></button>
      <button type="button" class="btn btn-ghost btn-sm" data-cx-done aria-pressed="${!!it.concluido}">${ICONS.check}<span>${it.concluido ? rotuloDesfeito : rotuloFeito}</span></button>
    </div>`;
  }
  function ligarBotoes(raiz, live, opcoes = {}) {
    raiz.querySelectorAll('.cx-acoes').forEach((box) => {
      const tipo = box.dataset.cxTipo, ref = box.dataset.cxRef;
      const fav = box.querySelector('[data-cx-fav]'), done = box.querySelector('[data-cx-done]');
      const pintar = (it) => {
        it = it || {};
        fav.setAttribute('aria-pressed', String(!!it.favorito)); fav.innerHTML = `${it.favorito ? ICONS.heartFilled : ICONS.heart}<span>${it.favorito ? 'Nos favoritos' : 'Favoritar'}</span>`;
        done.setAttribute('aria-pressed', String(!!it.concluido)); done.innerHTML = `${ICONS.check}<span>${it.concluido ? (opcoes.rotuloDesfeito || 'Lido') : (opcoes.rotuloFeito || 'Marcar como lido')}</span>`;
      };
      const acao = async (dados, msg) => {
        if (!cache || !cache.available) { showDemoToast('Favoritos e progresso ainda não estão habilitados neste servidor.', 'error'); return; }
        try { pintar(await marcar(tipo, ref, dados)); anunciar(live, msg(dados)); if (opcoes.aoMudar) opcoes.aoMudar(); }
        catch (e) { showDemoToast(e.message || 'Não foi possível salvar agora.', 'error'); }
      };
      fav.onclick = () => acao({ favorito: fav.getAttribute('aria-pressed') !== 'true' }, (d) => (d.favorito ? 'Adicionado aos favoritos.' : 'Removido dos favoritos.'));
      done.onclick = () => acao({ concluido: done.getAttribute('aria-pressed') !== 'true' }, (d) => (d.concluido ? 'Marcado como lido.' : 'Desmarcado.'));
    });
  }

  window.ConectConteudo = { progresso, doItem, visitar, marcar, fontes, fontesHtml, relacionadosHtml, falar, vozDisponivel, anunciar, botoesHtml, ligarBotoes, esc };
})();
