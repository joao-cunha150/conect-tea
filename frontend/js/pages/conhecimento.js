/* =====================================================================
   Central de Conhecimento (conhecimento.html) — 15 temas sobre autismo em linguagem simples.
   Telas pelo endereço (#): (vazio) lista com busca, grupos e público · #tema/ID (leitura de um tema).
   Conteúdo em js/conhecimento-dados.js; fontes vêm do catálogo da Biblioteca (js/conteudos-comum.js).
   Favoritos, "já li" e "continuar de onde parou" ficam na conta (/api/conteudos).
   ===================================================================== */
(async function () {
  const user = await requireAuth();
  if (!user) return;
  renderTopNav(user, 'conhecimento');
  try { if (typeof ConectMe !== 'undefined') ConectMe.logTool('conhecimento'); } catch (_) { /* só registra uso */ }

  const K = ConectConhecimento, C = ConectConteudo, esc = C.esc;
  const $ = (s, r = document) => r.querySelector(s);
  const root = $('#cx-root'), live = $('#cx-live');
  const grupoNome = (id) => (K.GRUPOS.find((g) => g.id === id) || {}).nome || '';
  const publicoNome = (id) => (K.PUBLICOS.find((p) => p.id === id) || {}).nome || '';
  const params = new URL(location.href).searchParams;
  let busca = (params.get('busca') || '').slice(0, 80);
  let grupo = K.GRUPOS.some((g) => g.id === params.get('grupo')) ? params.get('grupo') : '';
  let publico = K.PUBLICOS.some((p) => p.id === params.get('publico')) ? params.get('publico') : '';
  let soFavoritos = false;

  await C.progresso();

  function filtrados() {
    let lista = K.buscar(busca);
    if (grupo) lista = lista.filter((t) => t.grupo === grupo);
    if (publico) lista = lista.filter((t) => t.publicos.includes(publico) || (publico !== 'todos' && t.publicos.includes('todos')));
    if (soFavoritos) lista = lista.filter((t) => (C.doItem('conhecimento', t.id) || {}).favorito);
    return lista;
  }
  function syncUrl() {
    const u = new URL(location.href);
    for (const [k, v] of [['busca', busca.trim()], ['grupo', grupo], ['publico', publico]]) { if (v) u.searchParams.set(k, v); else u.searchParams.delete(k); }
    history.replaceState(null, '', u);
  }

  // "Continuar de onde parou": o tema aberto mais recentemente que ainda não foi marcado como lido.
  function continuarHtml() {
    const itens = K.TEMAS.map((t) => ({ t, it: C.doItem('conhecimento', t.id) })).filter((x) => x.it && x.it.visitas > 0 && !x.it.concluido)
      .sort((a, b) => String(b.it.ultimoEm).localeCompare(String(a.it.ultimoEm)));
    if (!itens.length) return '';
    const { t } = itens[0];
    return `<a class="cx-continuar" href="#tema/${t.id}">${ICONS.bookOpen}<span><small>Continuar de onde parou</small><b>${esc(t.titulo)}</b></span>${ICONS.arrowRight}</a>`;
  }
  const ICONE_GRUPO = { entender: 'lightbulb', 'dia-a-dia': 'sun', inclusao: 'users', vida: 'heart' };
  function cartao(t) {
    const it = C.doItem('conhecimento', t.id) || {};
    const n = K.TEMAS.indexOf(t) + 1;
    return `<li class="cx-card cx-card--tema" data-grupo="${esc(t.grupo)}">
      <div class="cx-card-top"><span class="cx-card-ic" aria-hidden="true">${ICONS[ICONE_GRUPO[t.grupo]] || ICONS.bookOpen}</span><span class="cx-card-n" aria-hidden="true">${String(n).padStart(2, '0')}</span></div>
      <p class="cx-card-grupo">${esc(grupoNome(t.grupo))}</p>
      <h3><a href="#tema/${t.id}">${esc(t.titulo)}</a></h3>
      <p>${esc(t.resumo)}</p>
      <p class="cx-card-estado">${it.concluido ? `<span class="cx-tag cx-tag--ok">${ICONS.check} Lido</span>` : ''}${it.favorito ? `<span class="cx-tag">${ICONS.heartFilled} Favorito</span>` : ''}<span class="cx-card-ler" aria-hidden="true">Ler tema ${ICONS.arrowRight}</span></p>
    </li>`;
  }

  function lista() {
    document.title = 'Central de Conhecimento — Conect TEA';
    const lidos = K.TEMAS.filter((t) => (C.doItem('conhecimento', t.id) || {}).concluido).length;
    root.innerHTML = `
      <header class="pg-hero pg-hero--compact cx-hero">
        <div class="pg-copy">
          <span class="eyebrow">Central de Conhecimento</span>
          <h1 tabindex="-1">Entender o autismo, <em>sem complicação</em></h1>
          <p>${K.TEMAS.length} temas em linguagem simples, com exemplos, orientações práticas e fontes confiáveis. Leia na ordem que quiser.</p>
          <div class="cx-progresso"><p class="cx-progresso-txt">${lidos} de ${K.TEMAS.length} temas marcados como lidos</p><span class="cx-progresso-bar" aria-hidden="true"><i style="width:${Math.round((lidos / K.TEMAS.length) * 100)}%"></i></span></div>
        </div>
      </header>
      ${continuarHtml()}
      <form class="cx-busca" role="search" id="cx-form">
        <label class="sr-only" for="cx-q">Pesquisar na Central de Conhecimento</label>
        <span class="cx-busca-ic" aria-hidden="true">${ICONS.search}</span>
        <input class="input" id="cx-q" type="search" maxlength="80" placeholder="Pesquisar: sensorial, escola, direitos, crise…" value="${esc(busca)}" autocomplete="off">
      </form>
      <div class="cx-filtros">
        <div class="cx-seg" role="group" aria-label="Assunto">
          <button type="button" data-grupo="" aria-pressed="${!grupo}">Todos</button>
          ${K.GRUPOS.map((g) => `<button type="button" data-grupo="${g.id}" aria-pressed="${grupo === g.id}">${esc(g.nome)}</button>`).join('')}
        </div>
        <div class="cx-filtros-2">
          <label class="cx-sel"><span>Para quem</span><select class="input" id="cx-publico"><option value="">Todos os públicos</option>${K.PUBLICOS.filter((p) => p.id !== 'todos').map((p) => `<option value="${p.id}"${publico === p.id ? ' selected' : ''}>${esc(p.nome)}</option>`).join('')}</select></label>
          <button type="button" class="btn btn-ghost btn-sm" id="cx-favs" aria-pressed="${soFavoritos}">${soFavoritos ? ICONS.heartFilled : ICONS.heart}<span>Só favoritos</span></button>
        </div>
      </div>
      <p class="cx-contagem" id="cx-contagem" role="status"></p>
      <ul class="cx-grid" id="cx-grid"></ul>
      <aside class="cx-aviso">${ICONS.alertCircle}<p>Conteúdo informativo, escrito pela equipe do Conect TEA com base nas fontes indicadas em cada tema. Não substitui avaliação nem acompanhamento de profissionais de saúde ou de educação.</p></aside>`;
    pintarGrade();
    $('#cx-form').onsubmit = (e) => e.preventDefault();
    let t;
    $('#cx-q').oninput = (e) => { clearTimeout(t); t = setTimeout(() => { busca = e.target.value; syncUrl(); pintarGrade(); }, 180); };
    root.querySelectorAll('[data-grupo]').forEach((b) => { b.onclick = () => { grupo = b.dataset.grupo; root.querySelectorAll('[data-grupo]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); syncUrl(); pintarGrade(); }; });
    $('#cx-publico').onchange = (e) => { publico = e.target.value; syncUrl(); pintarGrade(); };
    $('#cx-favs').onclick = (e) => { soFavoritos = !soFavoritos; const b = e.currentTarget; b.setAttribute('aria-pressed', String(soFavoritos)); b.innerHTML = `${soFavoritos ? ICONS.heartFilled : ICONS.heart}<span>Só favoritos</span>`; pintarGrade(); };
  }
  function pintarGrade() {
    const l = filtrados();
    $('#cx-grid').innerHTML = l.map(cartao).join('');
    $('#cx-contagem').textContent = l.length ? `${l.length} ${l.length === 1 ? 'tema' : 'temas'}` : '';
    if (!l.length) $('#cx-grid').innerHTML = `<li class="cx-vazio"><p>Nenhum tema encontrado${busca.trim() ? ` para “${esc(busca.trim())}”` : ''}.</p><p>Tente outra palavra, tire um filtro ou <a href="biblioteca.html?busca=${encodeURIComponent(busca.trim())}">pesquise na Biblioteca</a>.</p></li>`;
  }

  async function tema(id) {
    const t = K.tema(id);
    if (!t) { root.innerHTML = `<div class="cx-vazio"><h1 tabindex="-1">Tema não encontrado</h1><p><a href="#">Voltar para a Central de Conhecimento</a></p></div>`; $('#cx-root h1').focus(); return; }
    document.title = `${t.titulo} — Central de Conhecimento — Conect TEA`;
    const i = K.TEMAS.indexOf(t), ant = K.TEMAS[i - 1], prox = K.TEMAS[i + 1];
    root.innerHTML = `
      <a class="cx-voltar" href="#">${ICONS.arrowLeft}Central de Conhecimento</a>
      <article class="cx-artigo" aria-labelledby="cx-h1">
        <header class="cx-artigo-head">
          <p class="eyebrow">${esc(grupoNome(t.grupo))} · ${t.publicos.map(publicoNome).map(esc).join(', ')}</p>
          <h1 id="cx-h1" tabindex="-1">${esc(t.titulo)}</h1>
          <p class="cx-intro">${esc(t.intro)}</p>
          ${C.botoesHtml('conhecimento', t.id)}
        </header>
        <nav class="cx-indice" aria-label="Neste tema"><button type="button" data-ir="cx-s-exp">Explicação</button><button type="button" data-ir="cx-s-ex">Exemplos</button><button type="button" data-ir="cx-s-ori">Orientações</button><button type="button" data-ir="cx-fontes">Fontes</button></nav>
        <section class="cx-sec" id="cx-s-exp" tabindex="-1"><h2>Em palavras simples</h2>${t.explicacao.map((p) => `<p>${esc(p)}</p>`).join('')}</section>
        <section class="cx-sec cx-caixa" id="cx-s-ex" tabindex="-1"><h2>Exemplos do dia a dia</h2><ul>${t.exemplos.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></section>
        <section class="cx-sec cx-caixa cx-caixa--ok" id="cx-s-ori" tabindex="-1"><h2>Orientações práticas</h2><ul class="cx-check">${t.orientacoes.map((x) => `<li>${ICONS.check}<span>${esc(x)}</span></li>`).join('')}</ul></section>
        <div id="cx-fontes"><p class="cx-note">Carregando fontes…</p></div>
        ${C.relacionadosHtml(t.relacionados)}
        <aside class="cx-aviso">${ICONS.alertCircle}<p>Informação geral, que não substitui profissionais de saúde ou de educação. Tem uma dúvida específica? <a href="chat.html?novo=1">Pergunte à Conect IA</a> ou procure um profissional de confiança.</p></aside>
        <nav class="cx-pag" aria-label="Outros temas">
          ${ant ? `<a href="#tema/${ant.id}" rel="prev"><small>Tema anterior</small><span>${esc(ant.titulo)}</span></a>` : '<span></span>'}
          ${prox ? `<a href="#tema/${prox.id}" rel="next" class="cx-pag-prox"><small>Próximo tema</small><span>${esc(prox.titulo)}</span></a>` : ''}
        </nav>
      </article>`;
    C.ligarBotoes(root, live);
    // índice do tema: rola até a seção sem mexer no endereço (o # é usado para as telas)
    root.querySelectorAll('[data-ir]').forEach((b) => { b.onclick = () => { const alvo = document.getElementById(b.dataset.ir); if (!alvo) return; alvo.setAttribute('tabindex', '-1'); alvo.scrollIntoView({ block: 'start' }); alvo.focus({ preventScroll: true }); }; });
    $('#cx-h1').focus();
    window.scrollTo(0, 0);
    C.visitar('conhecimento', t.id);
    const html = await C.fontesHtml(t.fontes);
    const box = $('#cx-fontes'); if (box && K.tema(id) === t) box.innerHTML = html || '';
  }

  function rotear() {
    const h = decodeURIComponent(location.hash.replace(/^#/, ''));
    const m = h.match(/^tema\/([a-z0-9-]{2,60})$/);
    if (m) tema(m[1]); else lista();
  }
  window.addEventListener('hashchange', rotear);
  rotear();
})();
