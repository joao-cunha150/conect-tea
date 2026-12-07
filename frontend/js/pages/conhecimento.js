/* =====================================================================
   Central de Conhecimento (conhecimento.html) — 15 temas sobre autismo em linguagem simples
   e 12 guias práticos "Como agir no dia a dia" (antes na página Situações do cotidiano, que agora redireciona para cá).
   Telas pelo endereço (#): (vazio) lista com busca, grupos e público · #tema/ID (leitura de um tema) · #guia/ID (um guia).
   Conteúdo em js/conhecimento-dados.js e js/situacoes-dados.js; fontes vêm do catálogo da Biblioteca (js/conteudos-comum.js).
   Os guias continuam com o tipo 'situacao' em favoritos/"já li", para não perder o que cada pessoa já tinha marcado.
   Favoritos, "já li" e "continuar de onde parou" ficam na conta (/api/conteudos).
   ===================================================================== */
(async function () {
  const user = await requireAuth();
  if (!user) return;
  renderTopNav(user, 'conhecimento');
  try { if (typeof ConectMe !== 'undefined') ConectMe.logTool('conhecimento'); } catch (_) { /* só registra uso */ }

  const K = ConectConhecimento, S = ConectSituacoes, C = ConectConteudo, esc = C.esc;
  const $ = (s, r = document) => r.querySelector(s);
  const root = $('#cx-root'), live = $('#cx-live');
  const grupoNome = (id) => (K.GRUPOS.find((g) => g.id === id) || {}).nome || '';
  const publicoNome = (id) => (K.PUBLICOS.find((p) => p.id === id) || {}).nome || '';
  const params = new URL(location.href).searchParams;
  let busca = (params.get('busca') || '').slice(0, 80);
  const GUIAS = 'guias';   // filtro "Como agir" (os 12 guias práticos)
  let grupo = (params.get('grupo') === GUIAS || K.GRUPOS.some((g) => g.id === params.get('grupo'))) ? params.get('grupo') : '';
  const sym = (id, n = 28) => (window.ConectSimbolos ? ConectSimbolos.svg(id, n) : '');
  const lugarNome = (id) => (S.LUGARES.find((l) => l.id === id) || {}).nome || '';
  const CHAVE_MODO = 'conectTea:situacoesModo';
  let modoTudo = (() => { try { return localStorage.getItem(CHAVE_MODO) === 'tudo'; } catch (_) { return false; } })();
  const SIMB_PARTE = { acontecendo: 'confuso', perceber: 'pessoa', agir: 'ajuda', evitar: 'parar', frases: 'conversar', ambiente: 'casa', profissional: 'remedio' };
  let publico = K.PUBLICOS.some((p) => p.id === params.get('publico')) ? params.get('publico') : '';
  let soFavoritos = false;

  await C.progresso();

  function filtrados() {
    if (grupo === GUIAS) return [];
    let lista = K.buscar(busca);
    if (grupo) lista = lista.filter((t) => t.grupo === grupo);
    if (publico) lista = lista.filter((t) => t.publicos.includes(publico) || (publico !== 'todos' && t.publicos.includes('todos')));
    if (soFavoritos) lista = lista.filter((t) => (C.doItem('conhecimento', t.id) || {}).favorito);
    return lista;
  }
  function guiasFiltrados() {
    if (grupo && grupo !== GUIAS) return [];
    let l = S.buscar(busca);
    if (soFavoritos) l = l.filter((g) => (C.doItem('situacao', g.id) || {}).favorito);
    return l;
  }
  function syncUrl() {
    const u = new URL(location.href);
    for (const [k, v] of [['busca', busca.trim()], ['grupo', grupo], ['publico', publico]]) { if (v) u.searchParams.set(k, v); else u.searchParams.delete(k); }
    history.replaceState(null, '', u);
  }

  // "Continuar de onde parou": o tema aberto mais recentemente que ainda não foi marcado como lido.
  function continuarHtml() {
    const itens = [...K.TEMAS.map((t) => ({ t, href: `#tema/${t.id}`, it: C.doItem('conhecimento', t.id) })), ...S.SITUACOES.map((t) => ({ t, href: `#guia/${t.id}`, it: C.doItem('situacao', t.id) }))]
      .filter((x) => x.it && x.it.visitas > 0 && !x.it.concluido)
      .sort((a, b) => String(b.it.ultimoEm).localeCompare(String(a.it.ultimoEm)));
    if (!itens.length) return '';
    const { t, href } = itens[0];
    return `<a class="cx-continuar" href="${href}">${ICONS.bookOpen}<span><small>Continuar de onde parou</small><b>${esc(t.titulo)}</b></span>${ICONS.arrowRight}</a>`;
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

  function cartaoGuia(g) {
    const it = C.doItem('situacao', g.id) || {};
    return `<li class="cx-card cx-card--sit" data-lugar="${esc(g.lugar)}">
      <span class="cx-sit-ic" aria-hidden="true">${sym(g.simbolo, 30)}</span>
      <h3><a href="#guia/${g.id}">${esc(g.titulo)}</a></h3>
      <p>${esc(g.resumo)}</p>
      <p class="cx-card-estado"><span class="cx-tag cx-tag--neutro">${esc(lugarNome(g.lugar))}</span>${it.concluido ? `<span class="cx-tag cx-tag--ok">${ICONS.check} Lido</span>` : ''}${it.favorito ? `<span class="cx-tag">${ICONS.heartFilled} Favorito</span>` : ''}<span class="cx-card-ler" aria-hidden="true">Ver como agir ${ICONS.arrowRight}</span></p>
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
          <p>${K.TEMAS.length} temas em linguagem simples e ${S.SITUACOES.length} guias práticos de como agir no dia a dia, com exemplos, orientações e fontes confiáveis. Leia na ordem que quiser.</p>
          <div class="cx-progresso"><p class="cx-progresso-txt">${lidos} de ${K.TEMAS.length} temas marcados como lidos</p><span class="cx-progresso-bar" aria-hidden="true"><i style="width:${Math.round((lidos / K.TEMAS.length) * 100)}%"></i></span></div>
        </div>
      </header>
      ${continuarHtml()}
      <form class="cx-busca" role="search" id="cx-form">
        <label class="sr-only" for="cx-q">Pesquisar na Central de Conhecimento</label>
        <span class="cx-busca-ic" aria-hidden="true">${ICONS.search}</span>
        <input class="input" id="cx-q" type="search" maxlength="80" placeholder="Pesquisar: sensorial, escola, direitos, festa, médico…" value="${esc(busca)}" autocomplete="off">
      </form>
      <div class="cx-filtros">
        <div class="cx-seg" role="group" aria-label="Assunto">
          <button type="button" data-grupo="" aria-pressed="${!grupo}">Todos</button>
          ${K.GRUPOS.map((g) => `<button type="button" data-grupo="${g.id}" aria-pressed="${grupo === g.id}">${esc(g.nome)}</button>`).join('')}
          <button type="button" data-grupo="${GUIAS}" aria-pressed="${grupo === GUIAS}">Como agir</button>
        </div>
        <div class="cx-filtros-2">
          <label class="cx-sel"><span>Para quem</span><select class="input" id="cx-publico"><option value="">Todos os públicos</option>${K.PUBLICOS.filter((p) => p.id !== 'todos').map((p) => `<option value="${p.id}"${publico === p.id ? ' selected' : ''}>${esc(p.nome)}</option>`).join('')}</select></label>
          <button type="button" class="btn btn-ghost btn-sm" id="cx-favs" aria-pressed="${soFavoritos}">${soFavoritos ? ICONS.heartFilled : ICONS.heart}<span>Só favoritos</span></button>
        </div>
      </div>
      <p class="cx-contagem" id="cx-contagem" role="status"></p>
      <section class="cx-bloco-temas" id="cx-sec-temas" aria-labelledby="cx-h-temas">
        <h2 class="cx-sec-titulo" id="cx-h-temas">${ICONS.lightbulb}<span>Temas para entender</span></h2>
        <ul class="cx-grid" id="cx-grid"></ul>
      </section>
      <section class="cx-bloco-guias" id="cx-sec-guias" aria-labelledby="cx-h-guias">
        <div class="cx-sec-cab"><h2 class="cx-sec-titulo" id="cx-h-guias">${ICONS.compass}<span>Como agir no dia a dia</span></h2>
        <p>Guias práticos para situações comuns, em 7 partes: o que pode estar acontecendo, como perceber, como agir, o que evitar, frases que ajudam, como adaptar o ambiente e quando buscar apoio.</p></div>
        <ul class="cx-grid cx-grid--sit" id="cx-grid-guias"></ul>
      </section>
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
    const l = filtrados(), g = guiasFiltrados();
    $('#cx-grid').innerHTML = l.map(cartao).join('');
    $('#cx-grid-guias').innerHTML = g.map(cartaoGuia).join('');
    $('#cx-sec-temas').hidden = !l.length; $('#cx-sec-guias').hidden = !g.length;
    const partes = [l.length && `${l.length} ${l.length === 1 ? 'tema' : 'temas'}`, g.length && `${g.length} ${g.length === 1 ? 'guia prático' : 'guias práticos'}`].filter(Boolean);
    $('#cx-contagem').textContent = partes.join(' e ');
    if (!l.length && !g.length) { $('#cx-sec-temas').hidden = false; $('#cx-grid').innerHTML = `<li class="cx-vazio"><p>Nada encontrado${busca.trim() ? ` para “${esc(busca.trim())}”` : ''}.</p><p>Tente outra palavra, tire um filtro ou <a href="biblioteca.html?busca=${encodeURIComponent(busca.trim())}">pesquise na Biblioteca</a>.</p></li>`; }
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

  // Conteúdo de cada parte.
  function parteHtml(s, p) {
    const lista = (arr, cls = '') => `<ul class="${cls}">${arr.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;
    switch (p.id) {
      case 'acontecendo': return `<p>${esc(s.acontecendo)}</p>`;
      case 'perceber': return lista(s.perceber);
      case 'agir': return `<ol class="cx-passos">${s.agir.map((x) => `<li>${esc(x)}</li>`).join('')}</ol>`;
      case 'evitar': return `<ul class="cx-evitar">${s.evitar.map((x) => `<li>${ICONS.x}<span>${esc(x)}</span></li>`).join('')}</ul>`;
      case 'frases': return `<ul class="cx-frases">${s.frases.map((x, i) => `<li><q>${esc(x.replace(/^“|”$/g, ''))}</q>${C.vozDisponivel() ? `<button type="button" class="btn btn-ghost btn-sm" data-falar="${i}" aria-label="Ouvir a frase: ${esc(x)}">${ICONS.volumeUp}<span>Ouvir</span></button>` : ''}</li>`).join('')}</ul>
        <p class="cx-note">Adapte as palavras ao seu jeito e à pessoa. Para quem se comunica por imagens ou escrita, ofereça também esses caminhos (cartões, gestos, aplicativos de comunicação).</p>`;
      case 'ambiente': return lista(s.ambiente);
      case 'profissional': return `<p>${esc(s.profissional)}</p><p class="cx-seguranca">${ICONS.alertCircle}<span>${esc(S.SEGURANCA)}</span></p>`;
      default: return '';
    }
  }

  async function guia(id) {
    const s = S.situacao(id);
    if (!s) { root.innerHTML = `<div class="cx-vazio"><h1 tabindex="-1">Guia não encontrado</h1><p><a href="#">Voltar para a Central de Conhecimento</a></p></div>`; $('#cx-root h1').focus(); return; }
    document.title = `${s.titulo} — Como agir — Central de Conhecimento — Conect TEA`;
    const i = S.SITUACOES.indexOf(s), prox = S.SITUACOES[i + 1] || S.SITUACOES[0];
    let passo = 0;
    root.innerHTML = `
      <a class="cx-voltar" href="#">${ICONS.arrowLeft}Central de Conhecimento</a>
      <article class="cx-artigo cx-sit" aria-labelledby="cx-h1">
        <header class="cx-artigo-head cx-sit-head">
          <span class="cx-sit-ic cx-sit-ic--lg" aria-hidden="true">${sym(s.simbolo, 40)}</span>
          <div>
            <p class="eyebrow">Como agir no dia a dia · ${esc(lugarNome(s.lugar))}</p>
            <h1 id="cx-h1" tabindex="-1">${esc(s.titulo)}</h1>
            <p class="cx-intro">${esc(s.resumo)}</p>
          </div>
        </header>
        <figure class="cx-cena"><figcaption>Uma cena possível</figcaption><blockquote>${esc(s.cena)}</blockquote></figure>
        ${C.botoesHtml('situacao', s.id)}
        <div class="cx-modo" role="group" aria-label="Como ver as 7 partes">
          <button type="button" data-modo="passo" aria-pressed="${!modoTudo}">Uma parte por vez</button>
          <button type="button" data-modo="tudo" aria-pressed="${modoTudo}">Todas de uma vez</button>
        </div>
        <div id="cx-partes"></div>
        <div id="cx-fontes"></div>
        ${C.relacionadosHtml(s.relacionados)}
        <nav class="cx-pag" aria-label="Outro guia"><span></span><a href="#guia/${prox.id}" class="cx-pag-prox"><small>Próximo guia</small><span>${esc(prox.titulo)}</span></a></nav>
      </article>`;
    const box = $('#cx-partes');
    const pintarPartes = (focar) => {
      if (modoTudo) {
        box.innerHTML = S.PARTES.map((p, n) => `<section class="cx-parte" aria-labelledby="cx-p-${p.id}"><h2 id="cx-p-${p.id}"><span class="cx-num" aria-hidden="true">${n + 1}</span><span class="cx-parte-ic" aria-hidden="true">${sym(SIMB_PARTE[p.id], 22)}</span>${esc(p.titulo)}</h2>${parteHtml(s, p)}</section>`).join('');
      } else {
        const p = S.PARTES[passo];
        box.innerHTML = `
          <div class="cx-abas" role="tablist" aria-label="Partes do guia">
            ${S.PARTES.map((q, n) => `<button type="button" role="tab" id="cx-aba-${n}" aria-controls="cx-painel" aria-selected="${n === passo}" tabindex="${n === passo ? 0 : -1}" title="${esc(q.titulo)}"><span class="cx-num">${n + 1}</span><span class="cx-aba-t">${esc(q.titulo)}</span></button>`).join('')}
          </div>
          <section class="cx-parte cx-parte--passo" id="cx-painel" role="tabpanel" aria-labelledby="cx-aba-${passo}" tabindex="-1">
            <h2><span class="cx-parte-ic" aria-hidden="true">${sym(SIMB_PARTE[p.id], 24)}</span>${esc(p.titulo)} <small>Parte ${passo + 1} de ${S.PARTES.length}</small></h2>
            ${parteHtml(s, p)}
            <div class="cx-passo-nav">
              <button type="button" class="btn btn-ghost btn-sm" data-passo="-1"${passo === 0 ? ' disabled' : ''}>${ICONS.arrowLeft}<span>Anterior</span></button>
              ${passo < S.PARTES.length - 1 ? `<button type="button" class="btn btn-primary btn-sm" data-passo="1"><span>Próxima: ${esc(S.PARTES[passo + 1].titulo)}</span>${ICONS.arrowRight}</button>` : `<span class="cx-fim">${ICONS.checkCircle} Você viu as 7 partes.</span>`}
            </div>
          </section>`;
        const abas = [...box.querySelectorAll('[role="tab"]')];
        abas.forEach((b, n) => {
          b.onclick = () => { passo = n; pintarPartes('aba'); };
          b.onkeydown = (e) => {
            const k = { ArrowRight: 1, ArrowLeft: -1, Home: -99, End: 99 }[e.key]; if (k === undefined) return;
            e.preventDefault(); passo = Math.max(0, Math.min(S.PARTES.length - 1, k === -99 ? 0 : k === 99 ? S.PARTES.length - 1 : passo + k)); pintarPartes('aba');
          };
        });
        box.querySelectorAll('[data-passo]').forEach((b) => { b.onclick = () => { passo += Number(b.dataset.passo); pintarPartes('painel'); }; });
        if (focar === 'aba') box.querySelector(`#cx-aba-${passo}`).focus();
        if (focar === 'painel') { const pn = $('#cx-painel'); pn.focus({ preventScroll: true }); pn.scrollIntoView({ block: 'nearest' }); }
        if (focar) C.anunciar(live, `Parte ${passo + 1} de ${S.PARTES.length}: ${p.titulo}`);
      }
      box.querySelectorAll('[data-falar]').forEach((b) => { b.onclick = () => C.falar(s.frases[Number(b.dataset.falar)].replace(/\s*\([^)]*\)/g, '').replace(/^[^“]*:\s*(?=“)/, '').replace(/[“”"]/g, '')); });
    };
    root.querySelectorAll('[data-modo]').forEach((b) => {
      b.onclick = () => {
        modoTudo = b.dataset.modo === 'tudo';
        try { localStorage.setItem(CHAVE_MODO, modoTudo ? 'tudo' : 'passo'); } catch (_) { /* sem armazenamento */ }
        root.querySelectorAll('[data-modo]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        pintarPartes(); C.anunciar(live, modoTudo ? 'Mostrando as 7 partes.' : 'Mostrando uma parte por vez.');
      };
    });
    pintarPartes();
    C.ligarBotoes(root, live);
    $('#cx-h1').focus(); window.scrollTo(0, 0);
    C.visitar('situacao', s.id);
    const html = await C.fontesHtml(s.fontes, { titulo: 'Para saber mais (fontes confiáveis)' });
    const f = $('#cx-fontes'); if (f) f.innerHTML = html;
  }

  function rotear() {
    const h = decodeURIComponent(location.hash.replace(/^#/, ''));
    const m = h.match(/^(tema|guia)\/([a-z0-9-]{2,60})$/);
    if (m && m[1] === 'tema') tema(m[2]);
    else if (m) guia(m[2]);
    else lista();
  }
  window.addEventListener('hashchange', rotear);
  rotear();
})();
