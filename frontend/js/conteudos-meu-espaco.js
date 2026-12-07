// ============================================================
// Conteúdos no "Meu espaço": mostra, nas páginas Favoritos e Histórico, os temas da Central de Conhecimento,
// as Situações do cotidiano e as seções de Famílias e Educadores que a pessoa favoritou ou abriu (/api/conteudos).
// Uso: <section id="cx-meus" data-modo="favoritos|historico"></section> + este script (depois de api.js e icons.js).
// Os arquivos de conteúdo (títulos) são carregados só aqui, sob demanda. Sem a migração 014, a seção fica oculta.
// ============================================================
(function () {
  'use strict';
  const box = document.getElementById('cx-meus');
  if (!box) return;
  const modo = box.dataset.modo === 'historico' ? 'historico' : 'favoritos';
  const esc = (s) => escapeHtml(String(s == null ? '' : s));
  const carregar = (src) => new Promise((ok) => { const el = document.createElement('script'); el.src = src; el.onload = ok; el.onerror = ok; document.head.appendChild(el); });
  const NOMES = { conhecimento: 'Central de Conhecimento', situacao: 'Situação do cotidiano', apoio: 'Famílias e Educadores' };
  const quando = (d) => { const t = new Date(String(d).replace(' ', 'T')); return isNaN(t) ? '' : t.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }); };

  function info(i) {
    if (i.tipo === 'conhecimento' && window.ConectConhecimento) { const t = ConectConhecimento.tema(i.ref); return t && { titulo: t.titulo, resumo: t.resumo, href: `conhecimento.html#tema/${t.id}`, ic: ICONS.lightbulb }; }
    if (i.tipo === 'situacao' && window.ConectSituacoes) { const s = ConectSituacoes.situacao(i.ref); return s && { titulo: s.titulo, resumo: s.resumo, href: `conhecimento.html#guia/${s.id}`, ic: ICONS.puzzlePiece || ICONS.compass }; }
    if (i.tipo === 'apoio' && window.ConectApoio) { const s = ConectApoio.secao(i.ref); return s && { titulo: s.titulo, resumo: s.resumo, href: `familias-educadores.html#${s.publico}`, ic: ICONS.users }; }
    return null;
  }

  async function pintar() {
    let dados;
    try { dados = await api.get('/conteudos'); } catch (_) { box.hidden = true; return; }
    if (dados.available === false) { box.hidden = true; return; }
    await Promise.all([
      window.ConectConhecimento || carregar('js/conhecimento-dados.js?v=1'),
      window.ConectSituacoes || carregar('js/situacoes-dados.js?v=1'),
      window.ConectApoio || carregar('js/apoio-dados.js?v=1'),
    ]);
    const itens = (dados.itens || []).filter((i) => (modo === 'favoritos' ? i.favorito : i.visitas > 0))
      .map((i) => ({ ...i, ...(info(i) || {}) })).filter((i) => i.titulo);
    if (modo === 'favoritos' && !itens.length) { box.hidden = true; return; }
    box.hidden = false;
    const titulo = modo === 'favoritos' ? 'Conteúdos e situações favoritos' : 'Conteúdos que você abriu';
    box.innerHTML = `
      <div class="cxm-head"><h2>${titulo}</h2>
        ${modo === 'historico' && itens.length ? '<button type="button" class="btn btn-ghost btn-sm" id="cxm-limpar">Limpar este histórico</button>' : ''}</div>
      ${itens.length ? `<ul class="cxm-lista">${itens.slice(0, 30).map((i) => `
        <li><a href="${esc(i.href)}"><span class="cxm-ic" aria-hidden="true">${i.ic}</span>
          <span class="cxm-t"><small>${esc(NOMES[i.tipo])}${modo === 'historico' ? ` · ${esc(quando(i.ultimoEm))}${i.concluido ? ' · lido' : ' · continuar'}` : ''}</small><b>${esc(i.titulo)}</b></span>${ICONS.arrowRight}</a></li>`).join('')}</ul>`
        : '<p class="cxm-vazio">Os temas e situações que você abrir aparecem aqui, para continuar de onde parou.</p>'}`;
    const limpar = document.getElementById('cxm-limpar');
    if (limpar) limpar.onclick = async () => {
      const ok = typeof confirmConectTea === 'function' ? await confirmConectTea({ title: 'Limpar o histórico de conteúdos?', message: 'As visitas e as marcações de “lido” saem do histórico. Seus favoritos continuam.', confirmText: 'Limpar', danger: true }) : true;
      if (!ok) return;
      try { await api.delete('/conteudos/historico'); await pintar(); box.querySelector('h2').setAttribute('tabindex', '-1'); box.querySelector('h2').focus(); }
      catch (e) { showDemoToast(e.message || 'Não foi possível limpar agora.', 'error'); }
    };
  }
  pintar();
})();
