// ============================================================
// Mundo TEA — histórias interativas sobre autismo e inclusão, e os personagens que aparecem nelas.
// Conteúdo e regras: js/mundo-tea-dados.js (o mesmo arquivo que o servidor usa para validar as leituras).
// Sem pontos, níveis, medalhas ou competição: só marca quais histórias a pessoa já leu.
// Telas por endereço (#): #inicio · #historias · #historia/<id> · #personagens (os endereços antigos são redirecionados).
// Progresso: API real (/api/mundo/*, salvo na conta) ou modo demonstração (salvo neste navegador).
// Educativo: as histórias NÃO avaliam, NÃO diagnosticam e NÃO classificam ninguém.
// ============================================================
(async function () {
  const user = await requireAuth();
  if (!user) return;
  renderTopNav(user, 'mundo-tea');

  const M = window.MundoTEA;
  const root = document.getElementById('mt-root');
  const live = document.getElementById('mt-live');
  const esc = (s) => escapeHtml(String(s == null ? '' : s));
  const ic = (n) => (typeof ICONS !== 'undefined' && ICONS[n]) || '';
  const announce = (t) => { live.textContent = ''; setTimeout(() => { live.textContent = t; }, 40); };
  const letras = ['A', 'B', 'C', 'D', 'E'];
  const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;
  const dataCurta = (iso) => { try { return new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }).replace('.', ''); } catch (_) { return ''; } };
  const toast = (m, t) => { if (typeof showDemoToast === 'function') showDemoToast(m, t); };

  // ---------- progresso ----------
  let P = null, avisoCarga = '';
  async function carregar() {
    try { P = await api.get('/mundo/progresso'); avisoCarga = P.persisted ? '' : 'As histórias funcionam normalmente, mas nesta conta ainda não dá para lembrar quais você já leu.'; }
    catch (e) { P = M.progresso([], false); avisoCarga = 'Não foi possível carregar quais histórias você já leu. As histórias funcionam normalmente; tente recarregar a página mais tarde.'; }
  }
  const prog = (id) => (P && P.atividades[id]) || { concluida: false, vezes: 0, finais: [], totalFinais: 0 };

  // ---------- ilustrações dos personagens (SVG feito aqui, sem imagens externas) ----------
  let avSeq = 0;
  const CABELO = {
    curto: { frente: 'M36 54 C34 34 46 26 60 26 C76 26 87 36 84 54 C80 44 72 38 62 40 C52 36 42 42 36 54Z' },
    raspado: { frente: 'M37 50 C38 33 48 29 60 29 C72 29 82 33 83 50 C76 42 68 39 60 39 C52 39 44 42 37 50Z', op: 0.85 },
    longo: { tras: 'M34 52 C32 28 48 22 60 22 C74 22 88 30 86 52 L90 100 C76 106 44 106 30 100 Z', frente: 'M36 56 C34 32 50 26 60 28 C72 26 86 34 84 56 C80 44 70 36 58 38 C48 40 40 46 36 56Z' },
    afro: { trasCirc: [60, 46, 37], frente: 'M38 50 C40 36 50 32 60 32 C70 32 80 36 82 50 C74 44 66 42 60 42 C54 42 46 44 38 50Z' },
    coque: { trasCirc: [60, 23, 10], frente: 'M36 54 C36 34 48 28 60 28 C72 28 84 34 84 54 C78 42 70 38 60 38 C50 38 42 42 36 54Z' },
    cacheado: { cachos: [[40, 46, 9], [45, 36, 9], [53, 30, 9], [62, 28, 9], [71, 31, 9], [78, 38, 9], [82, 47, 8], [60, 37, 10]] },
  };
  function avatar(id, size = 56, { rotulo = false, cls = '' } = {}) {
    const p = M.personagem(id);
    if (!p) return '';
    const L = p.look, h = CABELO[L.cabelo] || CABELO.curto, cid = `mtc${++avSeq}`;
    const a11y = rotulo ? `role="img" aria-label="Ilustração de ${esc(p.nome)}"` : 'aria-hidden="true"';
    const tras = (h.tras ? `<path d="${h.tras}" fill="${L.corCabelo}"/>` : '') + (h.trasCirc ? `<circle cx="${h.trasCirc[0]}" cy="${h.trasCirc[1]}" r="${h.trasCirc[2]}" fill="${L.corCabelo}"/>` : '');
    const frente = (h.frente ? `<path d="${h.frente}" fill="${L.corCabelo}"${h.op ? ` opacity="${h.op}"` : ''}/>` : '') + (h.cachos ? h.cachos.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${L.corCabelo}"/>`).join('') : '');
    const barba = L.acessorio === 'barba' ? `<path d="M38 60 C40 82 52 86 60 86 C68 86 80 82 82 60 C78 72 70 77 60 77 C50 77 42 72 38 60Z" fill="${L.corCabelo}" opacity=".92"/>` : '';
    const oculos = L.acessorio === 'oculos' ? '<g fill="none" stroke="#1B2333" stroke-width="2.2"><circle cx="51" cy="58" r="7.5"/><circle cx="69" cy="58" r="7.5"/><path d="M58.5 58h3"/></g>' : '';
    return `<svg class="mt-av ${cls}" viewBox="0 0 120 120" width="${size}" height="${size}" focusable="false" ${a11y}>
      <defs><clipPath id="${cid}"><circle cx="60" cy="60" r="60"/></clipPath></defs>
      <g clip-path="url(#${cid})">
        <rect width="120" height="120" fill="${p.cor}" opacity=".22"/>
        <circle cx="96" cy="22" r="20" fill="${p.cor}" opacity=".18"/>
        ${tras}
        <path d="M20 126 C20 98 40 88 60 88 C80 88 100 98 100 126 Z" fill="${L.roupa}"/>
        <path d="M44 92 C50 100 70 100 76 92" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="3"/>
        <path d="M51 72 h18 v16 c0 6 -18 6 -18 0z" fill="${L.pele}"/>
        <path d="M51 80 h18 v5 c-6 4 -12 4 -18 0z" fill="#000" opacity=".12"/>
        <circle cx="37" cy="59" r="5" fill="${L.pele}"/><circle cx="83" cy="59" r="5" fill="${L.pele}"/>
        <ellipse cx="60" cy="56" rx="23" ry="25" fill="${L.pele}"/>
        ${frente}${barba}
        <path d="M46 51.5 q5 -3 10 0 M64 51.5 q5 -3 10 0" fill="none" stroke="${L.corCabelo}" stroke-width="2" stroke-linecap="round" opacity=".9"/>
        <circle cx="51" cy="58" r="2.6" fill="#1B2333"/><circle cx="69" cy="58" r="2.6" fill="#1B2333"/>
        <circle cx="45" cy="66" r="4" fill="#E86A5C" opacity=".16"/><circle cx="75" cy="66" r="4" fill="#E86A5C" opacity=".16"/>
        <path d="M53.5 68 q6.5 5.5 13 0" fill="none" stroke="#6E3328" stroke-width="2.4" stroke-linecap="round"/>
        ${oculos}
      </g></svg>`;
  }
  const grupo = (ids, size = 40) => `<span class="mt-avs" aria-hidden="true">${ids.map((id) => avatar(id, size)).join('')}</span>`;
  const nomes = (ids) => ids.map((id) => (M.personagem(id) || {}).nome).filter(Boolean);
  const listaPt = (xs) => (xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} e ${xs[xs.length - 1]}`);

  // Ordem das alternativas: embaralhada de forma FIXA por pergunta (sempre a mesma a cada visita, sem padrão de posição).
  function ordem(chave, n) {
    const hash = (s) => { let x = 2166136261; for (let i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 16777619); } return x >>> 0; };
    return [...Array(n).keys()].sort((a, b) => hash(`${chave}:${a}`) - hash(`${chave}:${b}`));
  }

  // ---------- peças comuns ----------
  const ABAS = [['inicio', 'Início', 'home'], ['historias', 'Histórias', 'bookOpen'], ['personagens', 'Personagens', 'users']];
  function abas(atual) {
    return `<nav class="mt-tabs" aria-label="Seções do Mundo TEA">${ABAS.map(([id, nome, icone]) =>
      `<a href="#${id}" class="mt-tab"${id === atual ? ' aria-current="page"' : ''}>${ic(icone)}<span>${nome}</span></a>`).join('')}</nav>`;
  }
  const aviso = () => (avisoCarga ? `<p class="mt-notice" role="note">${ic('alertCircle')}<span>${esc(avisoCarga)}</span></p>` : '');
  const nota = `<p class="mt-disclaimer">${ic('shield')}<span>O Mundo TEA é educativo: as histórias não avaliam, não diagnosticam e não classificam ninguém. Os personagens são fictícios, e cada pessoa autista é única.</span></p>`;
  function cabecalho(atual, titulo, texto) {
    return `<header class="pg-hero pg-hero--compact mt-hero">
        <div class="pg-copy"><span class="eyebrow">Aprender junto</span><h1 tabindex="-1">${titulo}</h1><p>${texto}</p></div>
      </header>${abas(atual)}${aviso()}`;
  }
  const formatoDe = (a) => (M.desafio(a.id) ? 'cenas' : 'finais');
  function statusCard(id) {
    return prog(id).concluida ? `<span class="mt-status ok">${ic('checkCircle')} Lida</span>` : '';
  }
  // Cartão único para os dois formatos de história.
  function cardHistoria(a) {
    const c = M.categoria(a.cat), g = prog(a.id), cenas = formatoDe(a) === 'cenas';
    const total = cenas ? a.perguntas.length : Object.keys(a.finais).length;
    return `<li><a class="mt-card mt-card--story" href="#historia/${a.id}" style="--c:${c.cor}">
      <span class="mt-card-top"><span class="mt-chip">${ic(c.icone)} ${esc(c.nome)}</span>${statusCard(a.id)}</span>
      <span class="mt-card-art">${grupo(a.personagens, 56)}</span>
      ${a.papel ? `<span class="mt-card-role">${esc(a.papel)}</span>` : ''}
      <strong class="mt-card-t">${esc(a.titulo)}</strong>
      <span class="mt-card-d">${esc(a.resumo)}</span>
      <span class="mt-card-meta"><span class="mt-formato">${ic(cenas ? 'listChecks' : 'compass')} ${cenas ? `${total} cenas com explicação` : `${total} finais possíveis`}</span><span>~${a.minutos} min</span></span>
      <span class="mt-card-go">${g.concluida ? 'Ler de novo' : 'Ler e escolher'} ${ic('arrowRight') || '→'}</span>
    </a></li>`;
  }

  // ================= TELAS =================
  function telaInicio() {
    const todas = M.todas();
    const proxima = todas.find((a) => !prog(a.id).concluida);
    const sugestoes = proxima ? [proxima, ...todas.filter((a) => a.id !== proxima.id && !prog(a.id).concluida && formatoDe(a) !== formatoDe(proxima)).slice(0, 1)] : todas.slice(0, 2);
    root.innerHTML = `
      ${cabecalho('inicio', 'Mundo <em>TEA</em>', 'Histórias interativas para compreender o autismo e a inclusão. Você acompanha situações do dia a dia, decide o que fazer e entende, com explicações, o que cada atitude pode causar.')}
      <section class="mt-como" aria-labelledby="mt-como-h">
        <h2 id="mt-como-h" class="sr-only">Como funciona</h2>
        <ol class="mt-passos" role="list">
          <li><span class="mt-passo-ic" aria-hidden="true">${ic('bookOpen')}</span><div><strong>Escolha uma história</strong><p>Na escola, em casa, no trabalho ou na rua, com personagens diferentes.</p></div></li>
          <li><span class="mt-passo-ic" aria-hidden="true">${ic('compass')}</span><div><strong>Decida o que fazer</strong><p>Não há escolha proibida: cada caminho mostra uma consequência possível.</p></div></li>
          <li><span class="mt-passo-ic" aria-hidden="true">${ic('lightbulb')}</span><div><strong>Entenda o porquê</strong><p>Toda escolha vem com explicação, para levar o aprendizado para a vida real.</p></div></li>
        </ol>
      </section>
      <section class="mt-sec" aria-labelledby="mt-cont-h">
        <div class="mt-sec-head"><h2 id="mt-cont-h">${P.concluidas ? 'Para continuar' : 'Comece por aqui'}</h2><a class="pg-more" href="#historias">Ver as ${todas.length} histórias →</a></div>
        <ul class="mt-grid mt-grid--2" role="list">${sugestoes.map(cardHistoria).join('')}</ul>
        ${P.concluidas ? `<p class="mt-sec-note">Você já leu ${plural(P.concluidas, 'história', 'histórias')} de ${todas.length}.</p>` : ''}
      </section>
      <section class="mt-sec" aria-labelledby="mt-per-h">
        <div class="mt-sec-head"><h2 id="mt-per-h">Quem você vai conhecer</h2><a class="pg-more" href="#personagens">Ver personagens →</a></div>
        <ul class="mt-cast" role="list">${M.PERSONAGENS.map((p) => `<li><a href="#personagens" data-foco="${p.id}">${avatar(p.id, 72)}<strong>${esc(p.nome)}</strong><small>${esc(p.idade)}</small></a></li>`).join('')}</ul>
      </section>
      ${nota}`;
  }

  let filtroCat = 'todos';
  function telaHistorias() {
    const todas = M.todas();
    const lista = todas.filter((a) => filtroCat === 'todos' || a.cat === filtroCat);
    const finais = lista.filter((a) => formatoDe(a) === 'finais'), cenas = lista.filter((a) => formatoDe(a) === 'cenas');
    root.innerHTML = `
      ${cabecalho('historias', 'Histórias <em>interativas</em>', 'Em algumas, você assume o papel de um personagem e a história muda conforme as suas escolhas. Em outras, você passa por algumas cenas e, em cada uma, descobre qual atitude acolhe mais e por quê.')}
      <div class="mt-filter" role="group" aria-label="Filtrar histórias por tema">
        <button type="button" class="mt-fchip" data-cat="todos" aria-pressed="${filtroCat === 'todos'}">Todas <small>${todas.length}</small></button>
        ${M.CATEGORIAS.map((c) => `<button type="button" class="mt-fchip" data-cat="${c.id}" style="--c:${c.cor}" aria-pressed="${filtroCat === c.id}">${ic(c.icone)} ${esc(c.nome)} <small>${todas.filter((a) => a.cat === c.id).length}</small></button>`).join('')}
      </div>
      ${filtroCat !== 'todos' ? `<p class="mt-catdesc">${esc(M.categoria(filtroCat).desc)}</p>` : ''}
      ${finais.length ? `<section class="mt-sec mt-sec--first" aria-labelledby="mt-hf-h"><div class="mt-sec-head"><h2 id="mt-hf-h">${ic('compass')} Você escolhe o caminho</h2><span class="mt-sec-note">Cada escolha muda a história e leva a um final diferente.</span></div>
        <ul class="mt-grid" role="list">${finais.map(cardHistoria).join('')}</ul></section>` : ''}
      ${cenas.length ? `<section class="mt-sec" aria-labelledby="mt-hc-h"><div class="mt-sec-head"><h2 id="mt-hc-h">${ic('listChecks')} Histórias em cenas</h2><span class="mt-sec-note">Algumas cenas curtas, cada uma com uma escolha e a explicação de todas as alternativas.</span></div>
        <ul class="mt-grid" role="list">${cenas.map(cardHistoria).join('')}</ul></section>` : ''}
      ${nota}`;
    root.querySelectorAll('[data-cat]').forEach((b) => { b.onclick = () => {
      filtroCat = b.dataset.cat; telaHistorias();
      const f = root.querySelector(`[data-cat="${filtroCat}"]`); if (f) f.focus();
      const n = todas.filter((a) => filtroCat === 'todos' || a.cat === filtroCat).length;
      announce(`${plural(n, 'história', 'histórias')}${filtroCat === 'todos' ? '' : ` de ${M.categoria(filtroCat).nome}`}.`);
    }; });
  }

  function telaPersonagens(foco) {
    const aparece = (id) => M.todas().filter((a) => a.personagens.includes(id));
    root.innerHTML = `
      ${cabecalho('personagens', 'Os <em>personagens</em>', 'Pessoas fictícias, com idades, interesses e jeitos de se comunicar diferentes. Elas mostram algumas experiências possíveis, nunca um modelo de como pessoas autistas são.')}
      <ul class="mt-people" role="list">${M.PERSONAGENS.map((p) => `<li id="p-${p.id}" class="mt-person" style="--c:${p.cor}" tabindex="-1">
        <div class="mt-person-head">${avatar(p.id, 104, { rotulo: true })}<div><h2>${esc(p.nome)}</h2><small>${esc(p.idade)}${p.autista ? ' · pessoa autista' : ''}</small></div></div>
        <p>${esc(p.sobre)}</p>
        <dl><div><dt>${ic('messageCircle')} Como se comunica</dt><dd>${esc(p.comunica)}</dd></div><div><dt>${ic('heart')} O que ajuda</dt><dd>${esc(p.ajuda)}</dd></div></dl>
        ${aparece(p.id).length ? `<div class="mt-person-in"><span>Aparece em</span><ul class="mt-person-links" role="list">${aparece(p.id).map((a) => `<li><a href="#historia/${a.id}">${ic('bookOpen')}<span>${esc(a.titulo)}</span></a></li>`).join('')}</ul></div>` : ''}
      </li>`).join('')}</ul>
      ${nota}`;
    if (foco) { const el = document.getElementById(`p-${foco}`); if (el) { el.scrollIntoView({ block: 'center' }); el.focus({ preventScroll: true }); return true; } }
    return false;
  }

  // "Para pensar mais": explicações de situações parecidas (vindas dos antigos desafios que repetiam esta história).
  function paraPensarHtml(a) {
    if (!a.paraPensar || !a.paraPensar.length) return '';
    return `<details class="mt-pensar"><summary>${ic('lightbulb')} Para pensar mais <small>${plural(a.paraPensar.length, 'situação parecida', 'situações parecidas')}</small></summary>
      <ul role="list">${a.paraPensar.map((x) => `<li><p class="mt-pensar-sit">${esc(x.situacao)}</p><p>${esc(x.texto)}</p>${x.dica ? `<p class="mt-tip"><b>Dica:</b> ${esc(x.dica)}</p>` : ''}</li>`).join('')}</ul></details>`;
  }
  function proximaDe(a) {
    const todas = M.todas(), i = todas.findIndex((x) => x.id === a.id);
    return todas.slice(i + 1).concat(todas.slice(0, i)).find((x) => !prog(x.id).concluida) || null;
  }

  // ---------- história em cenas ----------
  let J = null;   // { d, i, escolhas: [], fase: 'pergunta' | 'retorno' | 'fim' }
  function barraTopo(voltar, rotulo, titulo, extra = '') {
    return `<div class="mt-top"><a class="mt-back" href="#${voltar}">${ic('arrowLeft')}<span>${rotulo}</span></a>
      <div class="mt-top-t"><span class="mt-top-k">${extra}</span><h1 tabindex="-1">${esc(titulo)}</h1></div></div>`;
  }
  function iniciarCenas(id) {
    const d = M.desafio(id);
    if (!d) { location.hash = '#historias'; return; }
    J = { d, i: 0, escolhas: [], fase: 'pergunta' };
    desenharCenas(true);
  }
  function desenharCenas(focarTitulo) {
    const { d, i } = J, c = M.categoria(d.cat), q = d.perguntas[i], quem = M.personagem(q.quem);
    if (J.fase === 'fim') return desenharFimCenas();
    const escolha = J.escolhas[i], respondida = J.fase === 'retorno';
    const ord = ordem(`${d.id}:${i}`, q.alternativas.length);
    const melhorIdx = q.alternativas.findIndex((a) => a.melhor);
    const acertou = respondida && q.alternativas[escolha].melhor;
    root.innerHTML = `<article class="mt-play" style="--c:${c.cor}">
      ${barraTopo('historias', 'Histórias', d.titulo, `${ic(c.icone)} ${esc(c.nome)} · Cena ${i + 1} de ${d.perguntas.length}`)}
      <span class="mt-bar mt-bar-lg" role="progressbar" aria-label="Cenas lidas" aria-valuemin="0" aria-valuemax="${d.perguntas.length}" aria-valuenow="${i + (respondida ? 1 : 0)}"><i style="width:${Math.round(((i + (respondida ? 1 : 0)) / d.perguntas.length) * 100)}%"></i></span>
      <div class="mt-scene">
        ${quem ? `<div class="mt-scene-who">${avatar(quem.id, 84, { rotulo: true })}<span><strong>${esc(quem.nome)}</strong><small>${esc(quem.idade)}</small></span></div>` : ''}
        <div class="mt-scene-body"><p class="mt-situacao">${esc(q.situacao)}</p><h2 class="mt-pergunta" id="mt-q">${esc(q.pergunta)}</h2>
        ${'speechSynthesis' in window ? `<button type="button" class="mt-listen" data-ouvir>${ic('volumeUp') || ic('volume')} Ouvir a cena</button>` : ''}</div>
      </div>
      <div class="mt-alts" role="group" aria-labelledby="mt-q">
        ${ord.map((k, pos) => { const a = q.alternativas[k];
          const st = !respondida ? '' : k === escolha ? (a.melhor ? 'is-best is-chosen' : 'is-chosen') : (k === melhorIdx ? 'is-best' : 'is-dim');
          return `<button type="button" class="mt-alt ${st}" data-alt="${k}" ${respondida ? 'aria-disabled="true"' : ''}>
            <span class="mt-alt-l" aria-hidden="true">${letras[pos]}</span><span class="mt-alt-t">${esc(a.t)}</span>
            ${respondida && k === escolha ? '<span class="mt-alt-tag">Sua escolha</span>' : ''}${respondida && k === melhorIdx ? `<span class="mt-alt-tag best">${ic('heart')} Mais acolhedora</span>` : ''}
          </button>`; }).join('')}
      </div>
      ${respondida ? `<section class="mt-feedback ${acertou ? 'good' : 'learn'}" aria-labelledby="mt-fb-h">
        <h3 id="mt-fb-h" tabindex="-1">${acertou ? `${ic('heart')} Uma atitude acolhedora` : `${ic('lightbulb')} Existe um caminho mais acolhedor`}</h3>
        <p>${esc(q.alternativas[escolha].retorno)}</p>
        ${!acertou ? `<p class="mt-fb-best"><b>O que mais acolhe aqui:</b> ${esc(q.alternativas[melhorIdx].t)} <span>${esc(q.alternativas[melhorIdx].retorno)}</span></p>` : ''}
        <div class="mt-why"><h4>${ic('bookOpen')} Para entender</h4><p>${esc(q.explicacao)}</p><p class="mt-tip"><b>Dica:</b> ${esc(q.dica)}</p></div>
        <details class="mt-all"><summary>Ver o que cada alternativa pode causar</summary><ul>${ord.map((k, pos) => `<li class="${q.alternativas[k].melhor ? 'best' : ''}"><b>${letras[pos]}.</b> ${esc(q.alternativas[k].t)}<span>${esc(q.alternativas[k].retorno)}</span></li>`).join('')}</ul></details>
        <div class="mt-actions"><button type="button" class="btn btn-primary" data-prox>${i + 1 < d.perguntas.length ? 'Próxima cena' : 'Terminar a história'} ${ic('arrowRight') || '→'}</button></div>
      </section>` : '<p class="mt-hint">Escolha o que você faria. Depois, você vê a explicação de todas as alternativas.</p>'}
    </article>`;
    root.querySelectorAll('[data-alt]').forEach((b) => { b.onclick = () => {
      if (J.fase !== 'pergunta') return;
      J.escolhas[i] = Number(b.dataset.alt); J.fase = 'retorno';
      desenharCenas(false);
      const h = document.getElementById('mt-fb-h'); if (h) { h.focus({ preventScroll: true }); h.scrollIntoView({ block: 'nearest', behavior: reduzir() ? 'auto' : 'smooth' }); }
      announce(q.alternativas[J.escolhas[i]].melhor ? 'Uma atitude acolhedora.' : 'Existe um caminho mais acolhedor. Veja a explicação.');
    }; });
    const prox = root.querySelector('[data-prox]');
    if (prox) prox.onclick = () => { if (J.i + 1 < d.perguntas.length) { J.i++; J.fase = 'pergunta'; desenharCenas(true); } else concluirCenas(); };
    const ouvir = root.querySelector('[data-ouvir]');
    if (ouvir) ouvir.onclick = () => falar(`${q.situacao} ${q.pergunta} ${ord.map((k, pos) => `Alternativa ${letras[pos]}: ${q.alternativas[k].t}`).join('. ')}`);
    if (focarTitulo) focar(root.querySelector('.mt-top h1'));
  }
  async function concluirCenas() {
    J.fase = 'fim';
    try { const r = await api.post(`/mundo/desafios/${J.d.id}/concluir`, { respostas: J.escolhas }); P = r.progresso; J.salvo = true; }
    catch (e) { J.salvo = false; J.erro = e.message; }
    desenharFimCenas();
  }
  function desenharFimCenas() {
    const { d } = J, c = M.categoria(d.cat), prox = proximaDe(d);
    root.innerHTML = `<article class="mt-play" style="--c:${c.cor}">
      ${barraTopo('historias', 'Histórias', d.titulo, `${ic(c.icone)} ${esc(c.nome)} · Fim da história`)}
      <section class="mt-result" aria-labelledby="mt-res-h">
        <div class="mt-result-art">${grupo(d.personagens, 76)}</div>
        <h2 id="mt-res-h" tabindex="-1">Fim da história</h2>
        <div class="mt-why"><h3>${ic('bookOpen')} Para levar com você</h3><ul class="mt-levar">${d.perguntas.map((q) => `<li>${esc(q.dica)}</li>`).join('')}</ul></div>
        ${!J.salvo ? `<p class="mt-notice" role="alert">${ic('alertCircle')}<span>Não foi possível registrar a leitura agora (${esc(J.erro || 'erro')}). A história continua disponível.</span></p>` : ''}
        ${paraPensarHtml(d)}
        <div class="mt-mat" data-mat="${esc(d.id)}"></div>
        ${d.link ? `<p class="mt-practice">${ic('lightbulb')} <span>Quer praticar? <a href="${esc(d.link.href)}">${esc(d.link.rotulo)}</a></span></p>` : ''}
        <div class="mt-actions">
          ${prox ? `<a class="btn btn-primary" href="#historia/${prox.id}">Próxima: ${esc(prox.titulo)}</a>` : ''}
          <button type="button" class="btn" data-refazer>${ic('rotate')} Ler de novo</button>
          <a class="btn btn-ghost" href="#historias">Todas as histórias</a>
        </div>
      </section>
    </article>`;
    root.querySelector('[data-refazer]').onclick = () => iniciarCenas(d.id);
    materiais();
    focar(document.getElementById('mt-res-h'));
    announce('Fim da história.');
  }

  // ---------- história de vários finais ----------
  let H = null;   // { h, no, caminho: [], consequencia: null | { texto, de }, final: null }
  function iniciarHistoria(id) {
    const h = M.historia(id);
    if (!h) { location.hash = '#historias'; return; }
    H = { h, no: h.inicio, caminho: [], consequencia: null, final: null };
    desenharHistoria(true);
  }
  const fala = (h, [quem, texto]) => {
    if (quem === 'narrador') return `<p class="mt-narr">${esc(texto)}</p>`;
    const p = M.personagem(quem);
    return `<div class="mt-say" style="--pc:${p ? p.cor : 'var(--c)'}">${avatar(quem, 52)}<div><strong>${esc(p ? p.nome : quem)}</strong><p>${esc(texto)}</p></div></div>`;
  };
  function desenharHistoria(focarTitulo) {
    const { h } = H, c = M.categoria(h.cat);
    if (H.final) return desenharFimHistoria();
    const no = h.nos[H.no], passo = H.caminho.length + 1;
    root.innerHTML = `<article class="mt-play mt-story" style="--c:${c.cor}">
      ${barraTopo('historias', 'Histórias', h.titulo, `${ic('bookOpen')} ${esc(h.papel)} · Escolha ${passo}`)}
      ${H.consequencia ? `<section class="mt-conseq" aria-labelledby="mt-cq-h"><h2 id="mt-cq-h" tabindex="-1" class="mt-k">O que aconteceu</h2><p class="mt-conseq-choice">Você escolheu: <b>${esc(H.consequencia.de)}</b></p><p>${esc(H.consequencia.texto)}</p></section>` : ''}
      <section class="mt-scene mt-scene--story" aria-label="Cena">
        <div class="mt-scene-body">${no.cena.map((l) => fala(h, l)).join('')}
        ${'speechSynthesis' in window ? `<button type="button" class="mt-listen" data-ouvir>${ic('volumeUp') || ic('volume')} Ouvir a cena</button>` : ''}</div>
      </section>
      <h2 class="mt-pergunta" id="mt-sq">${esc(no.pergunta)}</h2>
      <div class="mt-alts" role="group" aria-labelledby="mt-sq">
        ${no.escolhas.map((e, k) => `<button type="button" class="mt-alt" data-esc="${k}"><span class="mt-alt-l" aria-hidden="true">${letras[k]}</span><span class="mt-alt-t">${esc(e.t)}</span></button>`).join('')}
      </div>
      <p class="mt-hint">Não existe escolha proibida: cada caminho leva a um final com algo para aprender.</p>
    </article>`;
    root.querySelectorAll('[data-esc]').forEach((b) => { b.onclick = () => {
      const k = Number(b.dataset.esc), e = no.escolhas[k];
      H.caminho.push(k);
      H.consequencia = { texto: e.consequencia, de: e.t };
      if (h.finais[e.prox]) { H.final = e.prox; concluirHistoria(); return; }
      H.no = e.prox; desenharHistoria(false);
      focar(document.getElementById('mt-cq-h'));
      announce('O que aconteceu: ' + e.consequencia);
    }; });
    const ouvir = root.querySelector('[data-ouvir]');
    if (ouvir) ouvir.onclick = () => falar([H.consequencia ? H.consequencia.texto : '', ...no.cena.map(([quem, t]) => (quem === 'narrador' ? t : `${(M.personagem(quem) || {}).nome || ''} diz: ${t}`)), no.pergunta, ...no.escolhas.map((e, k) => `Opção ${letras[k]}: ${e.t}`)].join('. '));
    if (focarTitulo) focar(root.querySelector('.mt-top h1'));
  }
  async function concluirHistoria() {
    try { const r = await api.post(`/mundo/historias/${H.h.id}/concluir`, { caminho: H.caminho }); P = r.progresso; H.salvo = true; }
    catch (e) { H.salvo = false; H.erro = e.message; }
    desenharFimHistoria();
  }
  function desenharFimHistoria() {
    const { h } = H, c = M.categoria(h.cat), f = h.finais[H.final];
    const total = Object.keys(h.finais).length, vistos = new Set([...(prog(h.id).finais || []), H.final]).size, faltam = total - vistos;
    const acolhedor = f.tipo === 'acolhedor';
    root.innerHTML = `<article class="mt-play mt-story" style="--c:${c.cor}">
      ${barraTopo('historias', 'Histórias', h.titulo, `${ic('bookOpen')} ${esc(h.papel)} · Final`)}
      <section class="mt-conseq"><p class="mt-conseq-choice">Você escolheu: <b>${esc(H.consequencia.de)}</b></p><p>${esc(H.consequencia.texto)}</p></section>
      <section class="mt-ending ${acolhedor ? 'good' : 'learn'}" aria-labelledby="mt-end-h">
        <span class="mt-ending-k">${acolhedor ? `${ic('heart')} Um final acolhedor` : `${ic('lightbulb')} Um final para refletir`}</span>
        <h2 id="mt-end-h" tabindex="-1">${esc(f.titulo)}</h2>
        <div class="mt-result-art">${grupo(h.personagens, 76)}</div>
        <p class="mt-ending-t">${esc(f.texto)}</p>
        <div class="mt-why"><h3>${ic('bookOpen')} O que esta história ensina</h3><p>${esc(f.licao)}</p></div>
        ${faltam > 0 ? `<p class="mt-outros">${ic('compass')} <span>Esta história tem ${plural(total, 'final', 'finais')}. Outras escolhas mostram ${faltam === 1 ? 'outro jeito' : 'outros jeitos'} de a situação acontecer.</span></p>` : ''}
        ${!H.salvo ? `<p class="mt-notice" role="alert">${ic('alertCircle')}<span>Não foi possível registrar a leitura agora (${esc(H.erro || 'erro')}). A história continua disponível.</span></p>` : ''}
        ${paraPensarHtml(h)}
        <div class="mt-mat" data-mat="${esc(h.id)}"></div>
        <div class="mt-actions">
          <button type="button" class="btn btn-primary" data-refazer>${ic('rotate')} Tentar outro caminho</button>
          <a class="btn" href="#historias">Outras histórias</a>
        </div>
      </section>
    </article>`;
    root.querySelector('[data-refazer]').onclick = () => iniciarHistoria(h.id);
    materiais();
    focar(document.getElementById('mt-end-h'));
    announce(`Final: ${f.titulo}. ${f.licao}`);
  }

  // "Para saber mais": materiais reais da Biblioteca ligados a esta história (M.materiais) e a Central de Conhecimento.
  async function materiais() {
    const box = root.querySelector('[data-mat]'); if (!box || typeof M.materiais !== 'function') return;
    const id = box.dataset.mat;
    let itens = [];
    try { await ConectCatalogo.carregar(); const porId = new Map(CATALOG_RESOURCES.map((r) => [r.id, r])); itens = M.materiais(id).map((x) => porId.get(x)).filter((r) => r && /^https?:\/\//.test(r.url || '')); } catch (_) { /* sem catálogo: só os atalhos */ }
    if (!root.contains(box)) return;
    box.innerHTML = `<h3>${ic('bookOpen')} Para saber mais</h3>
      ${itens.length ? `<ul>${itens.map((r) => `<li><a href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">${esc(r.title)}<span class="sr-only"> (abre em nova aba)</span></a></li>`).join('')}</ul>` : ''}
      <p><a href="conhecimento.html">Central de Conhecimento</a> · <a href="biblioteca.html">Biblioteca</a></p>`;
  }

  // ---------- utilidades de interação ----------
  const reduzir = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('reduce-motion') || ['calm', 'minimal'].includes(document.documentElement.getAttribute('data-comfort'));
  function focar(el) { if (!el) return; if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1'); el.focus({ preventScroll: true }); el.scrollIntoView({ block: 'start', behavior: 'auto' }); window.scrollBy(0, -80); }
  function falar(texto) {
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(texto); u.lang = 'pt-BR'; u.rate = 0.95;
      const v = speechSynthesis.getVoices().find((x) => /^pt(-|_)?BR/i.test(x.lang)) || speechSynthesis.getVoices().find((x) => /^pt/i.test(x.lang));
      if (v) u.voice = v;
      speechSynthesis.speak(u);
    } catch (_) { toast('Seu navegador não conseguiu ler o texto em voz alta.', 'error'); }
  }

  // ---------- rotas ----------
  // Endereços antigos continuam funcionando: #desafios → #historias; #desafio/<id> → a história equivalente; #conquistas → início.
  let primeira = true;
  function rota() {
    try { if ('speechSynthesis' in window) speechSynthesis.cancel(); } catch (_) { /* ok */ }
    const h = decodeURIComponent(location.hash.replace(/^#/, ''));
    const [tela, id] = h.split('/');
    if (tela === 'desafios') { location.replace('#historias'); return; }
    if (tela === 'conquistas') { location.replace('#inicio'); return; }
    if (tela === 'desafio' && id) { const alvo = M.desafio(id) ? id : M.destinoDe(id); location.replace(alvo ? `#historia/${alvo}` : '#historias'); return; }
    let focou = false;
    if (tela === 'historia' && id) {
      if (M.desafio(id)) iniciarCenas(id);
      else if (M.historia(id)) iniciarHistoria(id);
      else { const alvo = M.destinoDe(id); location.replace(alvo ? `#historia/${alvo}` : '#historias'); return; }
      focou = true;
    }
    else if (tela === 'historias') telaHistorias();
    else if (tela === 'personagens') focou = telaPersonagens(id);
    else telaInicio();
    document.title = `${{ historias: 'Histórias', personagens: 'Personagens', historia: (M.atividade(id) || {}).titulo }[tela] || 'Início'} · Mundo TEA — Conect TEA`;
    if (!focou && !primeira) focar(root.querySelector('h1'));
    if (!focou && primeira) window.scrollTo(0, 0);
    primeira = false;
  }
  root.addEventListener('click', (e) => {
    const a = e.target.closest('a[data-foco]');
    if (a) { e.preventDefault(); location.hash = `#personagens/${a.dataset.foco}`; }
  });
  window.addEventListener('hashchange', rota);

  await carregar();
  rota();
})();
