/* =====================================================================
   Famílias e Educadores (familias-educadores.html) — orientações separadas por público, ligadas ao que já existe
   no site (Central de Conhecimento e seus guias "Como agir", ferramentas e Biblioteca filtrada por público) + perguntas frequentes.
   Endereço: #familias (padrão) ou #educadores. Conteúdo em js/apoio-dados.js. "Já li"/favoritos por seção na conta.
   ===================================================================== */
(async function () {
  const user = await requireAuth();
  if (!user) return;
  renderTopNav(user, 'familias-educadores');
  try { if (typeof ConectMe !== 'undefined') ConectMe.logTool('apoio'); } catch (_) { /* só registra uso */ }

  const A = ConectApoio, K = ConectConhecimento, S = ConectSituacoes, C = ConectConteudo, esc = C.esc;
  const $ = (s, r = document) => r.querySelector(s);
  const root = $('#cx-root'), live = $('#cx-live');
  const sym = (id, n = 26) => (window.ConectSimbolos ? ConectSimbolos.svg(id, n) : '');
  await C.progresso();

  const linksHtml = (sec) => {
    const l = [
      ...(sec.conhecimento || []).map((id) => K.tema(id) && `<a href="conhecimento.html#tema/${id}">${ICONS.bookOpen}<span>${esc(K.tema(id).titulo)}</span></a>`),
      ...(sec.situacoes || []).map((id) => S.situacao(id) && `<a href="conhecimento.html#guia/${id}">${ICONS.compass}<span>${esc(S.situacao(id).titulo)}</span></a>`),
      ...(sec.ferramentas || []).map((id) => K.FERRAMENTAS[id] && `<a href="${esc(K.FERRAMENTAS[id].href)}">${ICONS.puzzle}<span>${esc(K.FERRAMENTAS[id].nome)}</span></a>`),
    ].filter(Boolean);
    return l.length ? `<div class="cx-links"><p class="cx-links-t">Para aprofundar</p>${l.join('')}</div>` : '';
  };

  async function pintar(pub) {
    const P = A.PUBLICOS.find((p) => p.id === pub) || A.PUBLICOS[0];
    const outro = A.PUBLICOS.find((p) => p.id !== P.id);
    document.title = `${P.nome} — Famílias e Educadores — Conect TEA`;
    const secoes = A.SECOES.filter((s) => s.publico === P.id);
    const faq = A.FAQ.filter((f) => f.publico === 'ambos' || f.publico === P.id);
    root.innerHTML = `
      <header class="pg-hero pg-hero--compact cx-hero">
        <div class="pg-copy">
          <span class="eyebrow">Área para famílias e educadores</span>
          <h1 tabindex="-1">Apoiar <em>sem tirar a autonomia</em></h1>
          <p>Orientações práticas, situações do dia a dia e materiais selecionados. Escolha o seu caso:</p>
        </div>
      </header>
      <div class="cx-abas cx-abas--pub" role="tablist" aria-label="Público">
        ${A.PUBLICOS.map((p) => `<a role="tab" href="#${p.id}" aria-selected="${p.id === P.id}" ${p.id === P.id ? 'aria-current="page"' : ''} tabindex="${p.id === P.id ? 0 : -1}">${esc(p.nome)}</a>`).join('')}
      </div>
      <div role="tabpanel" aria-label="${esc(P.nome)}">
        <p class="cx-intro">${esc(P.intro)}</p>
        <nav class="cx-indice" aria-label="Seções">${secoes.map((s) => `<button type="button" data-ir="${s.id}">${esc(s.titulo)}</button>`).join('')}<button type="button" data-ir="cx-materiais">Materiais</button><button type="button" data-ir="cx-faq">Perguntas frequentes</button></nav>
        <div class="cx-secoes">
          ${secoes.map((s) => `
          <section class="cx-bloco" id="${s.id}" aria-labelledby="${s.id}-t" tabindex="-1">
            <h2 id="${s.id}-t"><span class="cx-sit-ic" aria-hidden="true">${sym(s.simbolo)}</span>${esc(s.titulo)}</h2>
            <p class="cx-bloco-resumo">${esc(s.resumo)}</p>
            <ul class="cx-check">${s.pontos.map((x) => `<li>${ICONS.check}<span>${esc(x)}</span></li>`).join('')}</ul>
            ${linksHtml(s)}
            ${C.botoesHtml('apoio', s.id)}
          </section>`).join('')}
        </div>
        <section class="cx-sec" id="cx-materiais" tabindex="-1" aria-labelledby="cx-mat-t">
          <h2 id="cx-mat-t">Materiais selecionados</h2>
          <div id="cx-mat-lista"><p class="cx-note">Carregando materiais…</p></div>
          <p><a class="btn btn-ghost btn-sm" href="biblioteca.html?publico=${esc(P.aud)}">${ICONS.bookOpen}<span>Ver todos os materiais para ${esc(P.curto.toLowerCase())} na Biblioteca</span></a></p>
        </section>
        <section class="cx-sec" id="cx-faq" tabindex="-1" aria-labelledby="cx-faq-t">
          <h2 id="cx-faq-t">Perguntas frequentes</h2>
          <div class="cx-faq">${faq.map((f) => `
            <details><summary>${esc(f.pergunta)}</summary><div><p>${esc(f.resposta)}</p>
              ${[...f.conhecimento.map((id) => K.tema(id) && `<a href="conhecimento.html#tema/${id}">${esc(K.tema(id).titulo)}</a>`), ...f.situacoes.map((id) => S.situacao(id) && `<a href="conhecimento.html#guia/${id}">${esc(S.situacao(id).titulo)}</a>`)].filter(Boolean).join(' · ')}
            </div></details>`).join('')}
          </div>
        </section>
        <p class="cx-outro">Também pode interessar: <a href="#${outro.id}">${esc(outro.nome.toLowerCase())}</a> · <a href="ajuda.html">Central de ajuda do site</a></p>
        <aside class="cx-aviso">${ICONS.alertCircle}<p>Orientações gerais, que não substituem profissionais de saúde, de educação ou orientação jurídica. Ouça sempre a pessoa autista e respeite as escolhas dela.</p></aside>
      </div>`;
    C.ligarBotoes(root, live);
    root.querySelectorAll('[data-ir]').forEach((b) => { b.onclick = () => { const alvo = document.getElementById(b.dataset.ir); if (alvo) { alvo.scrollIntoView({ block: 'start' }); alvo.focus({ preventScroll: true }); } }; });
    const abas = [...root.querySelectorAll('[role="tab"]')];
    abas.forEach((a, n) => { a.onkeydown = (e) => { const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!k) return; e.preventDefault(); const alvo = abas[(n + k + abas.length) % abas.length]; location.hash = alvo.getAttribute('href'); }; });
    // materiais: as fontes de todas as seções deste público, sem repetir
    const ids = [...new Set(secoes.flatMap((s) => s.fontes || []))];
    const html = await C.fontesHtml(ids, { titulo: 'Materiais' });
    const box = $('#cx-mat-lista');
    if (box) box.innerHTML = html ? html.replace(/<h2[^>]*>.*?<\/h2>/, '') : '<p class="cx-note">Não foi possível carregar a lista agora. Veja na Biblioteca.</p>';
    return P;
  }

  async function rotear(focar) {
    const h = location.hash.replace(/^#/, '');
    const P = await pintar(A.PUBLICOS.some((p) => p.id === h) ? h : 'familias');
    if (focar) { const a = root.querySelector('[role="tab"][aria-selected="true"]'); if (a) a.focus(); C.anunciar(live, P.nome); }
  }
  window.addEventListener('hashchange', () => rotear(true));
  await rotear(false);
})();
