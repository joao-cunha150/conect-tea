/* =====================================================================
   Situações do Cotidiano (situacoes.html) — "Como agir?" em 12 situações, cada uma em 7 partes.
   Telas pelo endereço (#): (vazio) cartões com busca e filtro por lugar · #ID (uma situação).
   Na situação, as 7 partes aparecem uma por vez (abas numeradas, Anterior/Próxima) ou todas de uma vez,
   como a pessoa preferir (a escolha fica salva neste navegador). Frases podem ser lidas em voz alta.
   Conteúdo em js/situacoes-dados.js; favoritos e "já li" na conta (/api/conteudos).
   ===================================================================== */
(async function () {
  const user = await requireAuth();
  if (!user) return;
  renderTopNav(user, 'situacoes');
  try { if (typeof ConectMe !== 'undefined') ConectMe.logTool('situacoes'); } catch (_) { /* só registra uso */ }

  const S = ConectSituacoes, C = ConectConteudo, esc = C.esc;
  const $ = (s, r = document) => r.querySelector(s);
  const root = $('#cx-root'), live = $('#cx-live');
  const sym = (id, n = 28) => (window.ConectSimbolos ? ConectSimbolos.svg(id, n) : '');
  const lugarNome = (id) => (S.LUGARES.find((l) => l.id === id) || {}).nome || '';
  const CHAVE_MODO = 'conectTea:situacoesModo';
  let modoTudo = (() => { try { return localStorage.getItem(CHAVE_MODO) === 'tudo'; } catch (_) { return false; } })();
  let busca = '', lugar = '';
  // Símbolo de cada parte (mesmos desenhos neutros do site).
  const SIMB_PARTE = { acontecendo: 'confuso', perceber: 'pessoa', agir: 'ajuda', evitar: 'parar', frases: 'conversar', ambiente: 'casa', profissional: 'remedio' };

  await C.progresso();

  function lista() {
    document.title = 'Situações do cotidiano — Conect TEA';
    root.innerHTML = `
      <header class="pg-hero pg-hero--compact cx-hero">
        <div class="pg-copy">
          <span class="eyebrow">Situações do cotidiano</span>
          <h1 tabindex="-1">Como agir <em>com respeito</em>?</h1>
          <p>${S.SITUACOES.length} situações comuns, cada uma em 7 partes: o que pode estar acontecendo, como perceber sem presumir, como agir, o que evitar, frases que ajudam, como adaptar o ambiente e quando buscar apoio profissional.</p>
        </div>
      </header>
      <form class="cx-busca" role="search" id="cx-form">
        <label class="sr-only" for="cx-q">Pesquisar situações</label>
        <span class="cx-busca-ic" aria-hidden="true">${ICONS.search}</span>
        <input class="input" id="cx-q" type="search" maxlength="80" placeholder="Pesquisar: barulho, escola, festa, médico…" value="${esc(busca)}" autocomplete="off">
      </form>
      <div class="cx-seg" role="group" aria-label="Onde acontece">
        <button type="button" data-lugar="" aria-pressed="${!lugar}">Todas</button>
        ${S.LUGARES.map((l) => `<button type="button" data-lugar="${l.id}" aria-pressed="${lugar === l.id}">${esc(l.nome)}</button>`).join('')}
      </div>
      <p class="cx-contagem" id="cx-contagem" role="status"></p>
      <ul class="cx-grid cx-grid--sit" id="cx-grid"></ul>
      <aside class="cx-aviso">${ICONS.alertCircle}<p>Orientações gerais: cada pessoa é única, e a melhor fonte é sempre a própria pessoa ou quem a conhece bem. ${esc(S.SEGURANCA)}</p></aside>`;
    pintar();
    $('#cx-form').onsubmit = (e) => e.preventDefault();
    let t; $('#cx-q').oninput = (e) => { clearTimeout(t); t = setTimeout(() => { busca = e.target.value; pintar(); }, 180); };
    root.querySelectorAll('[data-lugar]').forEach((b) => { b.onclick = () => { lugar = b.dataset.lugar; root.querySelectorAll('[data-lugar]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); pintar(); }; });
  }
  function pintar() {
    let l = S.buscar(busca);
    if (lugar) l = l.filter((s) => s.lugar === lugar || (lugar !== 'qualquer' && s.lugar === 'qualquer'));
    $('#cx-contagem').textContent = `${l.length} ${l.length === 1 ? 'situação' : 'situações'}`;
    $('#cx-grid').innerHTML = l.length ? l.map((s) => {
      const it = C.doItem('situacao', s.id) || {};
      return `<li class="cx-card cx-card--sit" data-lugar="${esc(s.lugar)}">
        <span class="cx-sit-ic" aria-hidden="true">${sym(s.simbolo, 30)}</span>
        <h3><a href="#${s.id}">${esc(s.titulo)}</a></h3>
        <p>${esc(s.resumo)}</p>
        <p class="cx-card-estado"><span class="cx-tag cx-tag--neutro">${esc(lugarNome(s.lugar))}</span>${it.concluido ? `<span class="cx-tag cx-tag--ok">${ICONS.check} Lida</span>` : ''}${it.favorito ? `<span class="cx-tag">${ICONS.heartFilled} Favorita</span>` : ''}<span class="cx-card-ler" aria-hidden="true">Ver como agir ${ICONS.arrowRight}</span></p>
      </li>`;
    }).join('') : `<li class="cx-vazio"><p>Nenhuma situação encontrada. Tente outra palavra ou <a href="chat.html?novo=1">pergunte à Conect IA</a>.</p></li>`;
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
        <p class="cx-note">Adapte as palavras ao seu jeito e à pessoa. Para quem se comunica por cartões, o <a href="comunicador.html">Comunicador visual</a> pode ajudar.</p>`;
      case 'ambiente': return lista(s.ambiente);
      case 'profissional': return `<p>${esc(s.profissional)}</p><p class="cx-seguranca">${ICONS.alertCircle}<span>${esc(S.SEGURANCA)}</span></p>`;
      default: return '';
    }
  }

  async function situacao(id) {
    const s = S.situacao(id);
    if (!s) { root.innerHTML = `<div class="cx-vazio"><h1 tabindex="-1">Situação não encontrada</h1><p><a href="#">Ver todas as situações</a></p></div>`; $('#cx-root h1').focus(); return; }
    document.title = `${s.titulo} — Situações do cotidiano — Conect TEA`;
    const i = S.SITUACOES.indexOf(s), prox = S.SITUACOES[i + 1] || S.SITUACOES[0];
    let passo = 0;
    root.innerHTML = `
      <a class="cx-voltar" href="#">${ICONS.arrowLeft}Todas as situações</a>
      <article class="cx-artigo cx-sit" aria-labelledby="cx-h1">
        <header class="cx-artigo-head cx-sit-head">
          <span class="cx-sit-ic cx-sit-ic--lg" aria-hidden="true">${sym(s.simbolo, 40)}</span>
          <div>
            <p class="eyebrow">Situação do cotidiano · ${esc(lugarNome(s.lugar))}</p>
            <h1 id="cx-h1" tabindex="-1">${esc(s.titulo)}</h1>
            <p class="cx-intro">${esc(s.resumo)}</p>
          </div>
        </header>
        <figure class="cx-cena"><figcaption>Uma cena possível</figcaption><blockquote>${esc(s.cena)}</blockquote></figure>
        ${C.botoesHtml('situacao', s.id, { rotuloFeito: 'Marcar como lida', rotuloDesfeito: 'Lida' })}
        <div class="cx-modo" role="group" aria-label="Como ver as 7 partes">
          <button type="button" data-modo="passo" aria-pressed="${!modoTudo}">Uma parte por vez</button>
          <button type="button" data-modo="tudo" aria-pressed="${modoTudo}">Todas de uma vez</button>
        </div>
        <div id="cx-partes"></div>
        <div id="cx-fontes"></div>
        ${C.relacionadosHtml(s.relacionados)}
        <nav class="cx-pag" aria-label="Outra situação"><span></span><a href="#${prox.id}" class="cx-pag-prox"><small>Próxima situação</small><span>${esc(prox.titulo)}</span></a></nav>
      </article>`;
    const box = $('#cx-partes');
    const pintarPartes = (focar) => {
      if (modoTudo) {
        box.innerHTML = S.PARTES.map((p, n) => `<section class="cx-parte" aria-labelledby="cx-p-${p.id}"><h2 id="cx-p-${p.id}"><span class="cx-num" aria-hidden="true">${n + 1}</span><span class="cx-parte-ic" aria-hidden="true">${sym(SIMB_PARTE[p.id], 22)}</span>${esc(p.titulo)}</h2>${parteHtml(s, p)}</section>`).join('');
      } else {
        const p = S.PARTES[passo];
        box.innerHTML = `
          <div class="cx-abas" role="tablist" aria-label="Partes da situação">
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
      box.querySelectorAll('[data-falar]').forEach((b) => { b.onclick = () => C.falar(s.frases[Number(b.dataset.falar)].replace(/s*([^)]*)/g, '').replace(/^[^“]*:s*(?=“)/, '').replace(/[“”"]/g, '')); });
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
    C.ligarBotoes(root, live, { rotuloFeito: 'Marcar como lida', rotuloDesfeito: 'Lida' });
    $('#cx-h1').focus(); window.scrollTo(0, 0);
    C.visitar('situacao', s.id);
    const html = await C.fontesHtml(s.fontes, { titulo: 'Para saber mais (fontes confiáveis)' });
    const f = $('#cx-fontes'); if (f) f.innerHTML = html;
  }

  function rotear() {
    const h = decodeURIComponent(location.hash.replace(/^#/, ''));
    if (/^[a-z0-9-]{2,60}$/.test(h)) situacao(h); else lista();
  }
  window.addEventListener('hashchange', rotear);
  rotear();
})();
