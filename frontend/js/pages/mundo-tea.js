// ============================================================
// Mundo TEA — desafios do cotidiano, histórias interativas, conquistas e personagens.
// Conteúdo e regras: js/mundo-tea-dados.js (o mesmo arquivo que o servidor usa para calcular os pontos).
// Telas por endereço (#): #inicio · #desafios · #desafio/<id> · #historias · #historia/<id> · #conquistas · #personagens
// Progresso: API real (/api/mundo/*, salvo na conta) ou modo demonstração (salvo neste navegador).
// Educativo: as atividades NÃO avaliam, NÃO diagnosticam e NÃO classificam ninguém.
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
    try { P = await api.get('/mundo/progresso'); avisoCarga = P.persisted ? '' : 'O progresso ainda não pode ser salvo nesta conta. As atividades funcionam normalmente, mas pontos e medalhas não ficam guardados.'; }
    catch (e) { P = M.progresso([], false); avisoCarga = 'Não foi possível carregar seu progresso agora. As atividades funcionam normalmente; tente recarregar a página mais tarde.'; }
  }
  const prog = (id) => (P && P.atividades[id]) || { concluida: false, vezes: 0, melhor: 0, max: 0, finais: [], totalFinais: 0 };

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
  const ABAS = [['inicio', 'Início', 'home'], ['desafios', 'Desafios', 'target'], ['historias', 'Histórias', 'bookOpen'], ['conquistas', 'Conquistas', 'star'], ['personagens', 'Personagens', 'users']];
  function abas(atual) {
    return `<nav class="mt-tabs" aria-label="Seções do Mundo TEA">${ABAS.map(([id, nome, icone]) =>
      `<a href="#${id}" class="mt-tab"${id === atual ? ' aria-current="page"' : ''}>${ic(icone)}<span>${nome}</span></a>`).join('')}</nav>`;
  }
  function barraNivel(compacta = false) {
    const n = P.nivel, prox = n.proximo;
    const pct = prox ? Math.round(((P.pontos - n.min) / (prox.min - n.min)) * 100) : 100;
    return `<div class="mt-level${compacta ? ' mt-level--sm' : ''}">
      <div class="mt-level-top"><span class="mt-level-n" aria-hidden="true">${n.n}</span><div><small>Nível ${n.n}</small><strong>${esc(n.nome)}</strong></div><b class="mt-points">${P.pontos}<small> pts</small></b></div>
      <span class="mt-bar" role="progressbar" aria-label="Progresso até o próximo nível" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><i style="width:${pct}%"></i></span>
      <p class="mt-level-next">${prox ? `Faltam <b>${prox.faltam}</b> pontos para o nível ${prox.n}: ${esc(prox.nome)}` : 'Você chegou ao último nível. Que jornada!'}</p>
    </div>`;
  }
  const aviso = () => (avisoCarga ? `<p class="mt-notice" role="note">${ic('alertCircle')}<span>${esc(avisoCarga)}</span></p>` : '');
  const nota = `<p class="mt-disclaimer">${ic('shield')}<span>O Mundo TEA é educativo. As atividades não avaliam, não diagnosticam e não classificam ninguém: pontos e medalhas mostram só o que você explorou. Os personagens são fictícios, e cada pessoa autista é única.</span></p>`;
  function cabecalho(atual, titulo, texto, { nivel = true } = {}) {
    return `<header class="pg-hero pg-hero--compact mt-hero">
        <div class="pg-copy"><span class="eyebrow">Aprender junto</span><h1 tabindex="-1">${titulo}</h1><p>${texto}</p></div>
        ${nivel ? `<div class="pg-side">${barraNivel(true)}</div>` : ''}
      </header>${abas(atual)}${aviso()}`;
  }
  const medalha = (m, size = '') => `<span class="mt-medal ${m.conquistada ? 'on' : ''} ${size}" style="--c:${m.cor}" aria-hidden="true"><span>${ic(m.icone)}</span></span>`;
  function statusCard(id) {
    const g = prog(id);
    if (!g.concluida) return '<span class="mt-status">Novo</span>';
    return `<span class="mt-status ok">${ic('checkCircle')} Concluído${g.vezes > 1 ? ` · ${g.vezes}×` : ''}</span>`;
  }

  function cardDesafio(d) {
    const c = M.categoria(d.cat), g = prog(d.id), pct = g.max ? Math.round((g.melhor / g.max) * 100) : 0;
    return `<li><a class="mt-card" href="#desafio/${d.id}" style="--c:${c.cor}">
      <span class="mt-card-top"><span class="mt-chip">${ic(c.icone)} ${esc(c.nome)}</span>${statusCard(d.id)}</span>
      <span class="mt-card-art">${grupo(d.personagens, 52)}</span>
      <strong class="mt-card-t">${esc(d.titulo)}</strong>
      <span class="mt-card-d">${esc(d.resumo)}</span>
      <span class="mt-card-meta"><span>${d.perguntas.length} situações</span><span>~${d.minutos} min</span>${g.concluida ? `<span>${g.melhor}/${g.max} pts</span>` : ''}</span>
      ${g.concluida ? `<span class="mt-bar" aria-hidden="true"><i style="width:${pct}%"></i></span>` : ''}
      <span class="mt-card-go">${g.concluida ? 'Fazer de novo' : 'Começar'} ${ic('arrowRight') || '→'}</span>
    </a></li>`;
  }
  function cardHistoria(h) {
    const c = M.categoria(h.cat), g = prog(h.id), total = Object.keys(h.finais).length, achados = (g.finais || []).length;
    return `<li><a class="mt-card mt-card--story" href="#historia/${h.id}" style="--c:${c.cor}">
      <span class="mt-card-top"><span class="mt-chip">${ic('bookOpen')} ${esc(c.nome)}</span>${statusCard(h.id)}</span>
      <span class="mt-card-art">${grupo(h.personagens, 60)}</span>
      <span class="mt-card-role">${esc(h.papel)}</span>
      <strong class="mt-card-t">${esc(h.titulo)}</strong>
      <span class="mt-card-d">${esc(h.resumo)}</span>
      <span class="mt-card-meta"><span>~${h.minutos} min</span><span>${achados} de ${total} finais descobertos</span></span>
      <span class="mt-finais" aria-hidden="true">${Object.keys(h.finais).map((f) => `<i class="${(g.finais || []).includes(f) ? 'on' : ''}"></i>`).join('')}</span>
      <span class="mt-card-go">${g.concluida ? 'Descobrir outro final' : 'Ler e escolher'} ${ic('arrowRight') || '→'}</span>
    </a></li>`;
  }

  // ================= TELAS =================
  function telaInicio() {
    const proxD = M.DESAFIOS.find((d) => !prog(d.id).concluida);
    const proxH = M.HISTORIAS.find((h) => !prog(h.id).concluida);
    const feitosD = M.DESAFIOS.filter((d) => prog(d.id).concluida).length, feitosH = M.HISTORIAS.filter((h) => prog(h.id).concluida).length;
    const conquistadas = P.medalhas.filter((m) => m.conquistada);
    const vitrine = [...conquistadas.slice().sort((a, b) => String(b.em).localeCompare(String(a.em))), ...P.medalhas.filter((m) => !m.conquistada)].slice(0, 5);
    root.innerHTML = `
      ${cabecalho('inicio', 'Mundo <em>TEA</em>', 'Um lugar para aprender sobre comunicação, inclusão, rotina e acolhimento com situações do dia a dia, histórias em que você escolhe o caminho e personagens que mostram que cada pessoa é única.')}
      <section class="mt-doors" aria-label="Atividades">
        <a class="mt-door" href="#desafios" style="--c:#3F72E0">
          <span class="mt-door-art">${grupo(['davi', 'rafa', 'lia'], 64)}</span>
          <span class="mt-door-k">${ic('target')} Desafios do cotidiano</span>
          <strong>Situações reais, alternativas e explicações</strong>
          <span>Em cada situação, escolha uma atitude e descubra o que ela pode causar. Todas as alternativas vêm com explicação.</span>
          <span class="mt-door-meta">${feitosD} de ${M.DESAFIOS.length} concluídos <span class="mt-bar" aria-hidden="true"><i style="width:${Math.round((feitosD / M.DESAFIOS.length) * 100)}%"></i></span></span>
        </a>
        <a class="mt-door" href="#historias" style="--c:#B0569A">
          <span class="mt-door-art">${grupo(['bruna', 'theo', 'marina'], 64)}</span>
          <span class="mt-door-k">${ic('bookOpen')} Histórias interativas</span>
          <strong>Você escolhe, a história responde</strong>
          <span>Viva o papel de um personagem, faça escolhas e veja as consequências. Cada final traz um aprendizado.</span>
          <span class="mt-door-meta">${feitosH} de ${M.HISTORIAS.length} concluídas <span class="mt-bar" aria-hidden="true"><i style="width:${Math.round((feitosH / M.HISTORIAS.length) * 100)}%"></i></span></span>
        </a>
      </section>
      ${proxD || proxH ? `<section class="mt-sec" aria-labelledby="mt-cont-h"><div class="mt-sec-head"><h2 id="mt-cont-h">${P.concluidas ? 'Continue de onde parou' : 'Comece por aqui'}</h2></div>
        <ul class="mt-grid mt-grid--2" role="list">${proxD ? cardDesafio(proxD) : ''}${proxH ? cardHistoria(proxH) : ''}</ul></section>` : `<section class="mt-sec"><p class="mt-done">${ic('star')} Você concluiu todas as atividades do Mundo TEA. Refaça as que quiser para descobrir outros caminhos.</p></section>`}
      <section class="mt-sec" aria-labelledby="mt-med-h">
        <div class="mt-sec-head"><h2 id="mt-med-h">Medalhas</h2><a class="pg-more" href="#conquistas">Ver conquistas →</a></div>
        <ul class="mt-shelf" role="list">${vitrine.map((m) => `<li class="${m.conquistada ? '' : 'locked'}">${medalha(m)}<strong>${esc(m.nome)}</strong><small>${m.conquistada ? `Conquistada em ${dataCurta(m.em)}` : 'Ainda não conquistada'}</small></li>`).join('')}</ul>
        <p class="mt-shelf-sum">${conquistadas.length} de ${P.medalhas.length} medalhas · ${P.concluidas} de ${P.totalAtividades} atividades concluídas</p>
      </section>
      <section class="mt-sec" aria-labelledby="mt-per-h">
        <div class="mt-sec-head"><h2 id="mt-per-h">Quem você vai conhecer</h2><a class="pg-more" href="#personagens">Ver personagens →</a></div>
        <ul class="mt-cast" role="list">${M.PERSONAGENS.map((p) => `<li><a href="#personagens" data-foco="${p.id}">${avatar(p.id, 72)}<strong>${esc(p.nome)}</strong><small>${esc(p.idade)}</small></a></li>`).join('')}</ul>
      </section>
      ${nota}`;
  }

  let filtroCat = 'todos';
  function telaDesafios() {
    const lista = M.DESAFIOS.filter((d) => filtroCat === 'todos' || d.cat === filtroCat);
    root.innerHTML = `
      ${cabecalho('desafios', 'Desafios do <em>cotidiano</em>', 'Situações de comunicação, inclusão, rotina e acolhimento. Em cada uma existe uma atitude mais acolhedora, e todas as alternativas vêm com explicação para você entender o porquê.')}
      <div class="mt-filter" role="group" aria-label="Filtrar desafios por tema">
        <button type="button" class="mt-fchip" data-cat="todos" aria-pressed="${filtroCat === 'todos'}">Todos <small>${M.DESAFIOS.length}</small></button>
        ${M.CATEGORIAS.map((c) => `<button type="button" class="mt-fchip" data-cat="${c.id}" style="--c:${c.cor}" aria-pressed="${filtroCat === c.id}">${ic(c.icone)} ${esc(c.nome)} <small>${M.DESAFIOS.filter((d) => d.cat === c.id).length}</small></button>`).join('')}
      </div>
      ${filtroCat !== 'todos' ? `<p class="mt-catdesc">${esc(M.categoria(filtroCat).desc)}</p>` : ''}
      <ul class="mt-grid" role="list">${lista.map(cardDesafio).join('')}</ul>
      ${nota}`;
    root.querySelectorAll('[data-cat]').forEach((b) => { b.onclick = () => { filtroCat = b.dataset.cat; telaDesafios(); const f = root.querySelector(`[data-cat="${filtroCat}"]`); if (f) f.focus(); const n = M.DESAFIOS.filter((d) => filtroCat === 'todos' || d.cat === filtroCat).length; announce(`${plural(n, 'desafio', 'desafios')}${filtroCat === 'todos' ? '' : ` de ${M.categoria(filtroCat).nome}`}.`); }; });
  }

  function telaHistorias() {
    root.innerHTML = `
      ${cabecalho('historias', 'Histórias <em>interativas</em>', 'Você assume o papel de um personagem e decide o que fazer. Cada escolha muda o rumo da história, e todo final traz algo para pensar.')}
      <ul class="mt-grid" role="list">${M.HISTORIAS.map(cardHistoria).join('')}</ul>
      ${nota}`;
  }

  function telaConquistas() {
    const conq = P.medalhas.filter((m) => m.conquistada).length;
    const finaisTotal = M.HISTORIAS.reduce((n, h) => n + Object.keys(h.finais).length, 0);
    const finaisAchados = M.HISTORIAS.reduce((n, h) => n + (prog(h.id).finais || []).length, 0);
    const hist = P.historico || [];
    root.innerHTML = `
      ${cabecalho('conquistas', 'Minhas <em>conquistas</em>', 'Seus pontos, medalhas e o histórico das atividades concluídas. Em cada atividade vale a sua melhor conclusão, então refazer é sempre um jeito de aprender, nunca de perder pontos.', { nivel: false })}
      <section class="mt-stats" aria-label="Resumo">
        <div class="mt-stat mt-stat--level">${barraNivel()}</div>
        <div class="mt-stat"><b>${P.concluidas}<small>/${P.totalAtividades}</small></b><span>atividades concluídas</span></div>
        <div class="mt-stat"><b>${conq}<small>/${P.medalhas.length}</small></b><span>medalhas</span></div>
        <div class="mt-stat"><b>${finaisAchados}<small>/${finaisTotal}</small></b><span>finais de histórias descobertos</span></div>
      </section>
      <section class="mt-sec" aria-labelledby="mt-medalhas-h">
        <div class="mt-sec-head"><h2 id="mt-medalhas-h">Medalhas</h2><span class="mt-sec-note">${conq} de ${P.medalhas.length} conquistadas</span></div>
        <div class="mt-medal-prog" aria-hidden="true"><i style="width:${Math.round((conq / Math.max(1, P.medalhas.length)) * 100)}%"></i></div>
        <ul class="mt-medals mt-medals--estante" role="list">${[...P.medalhas].sort((a, b) => Number(b.conquistada) - Number(a.conquistada)).map((m) => `<li class="mt-medal-card ${m.conquistada ? '' : 'locked'}" style="--c:${m.cor}">
          ${medalha(m, 'lg')}<div><strong>${esc(m.nome)}</strong><p>${esc(m.desc)}</p>
          <small>${m.conquistada ? `${ic('checkCircle')} Conquistada em ${esc(dataCurta(m.em))}` : `${ic('lock')} Ainda não conquistada`}</small></div></li>`).join('')}</ul>
      </section>
      <section class="mt-sec" aria-labelledby="mt-hist-h">
        <div class="mt-sec-head"><h2 id="mt-hist-h">Histórico de atividades</h2>${hist.length ? `<span class="mt-sec-note">${plural(hist.length, 'registro', 'registros')}${hist.length >= 50 ? ' (os 50 mais recentes)' : ''}</span>` : ''}</div>
        ${hist.length ? `<ol class="mt-hist" role="list">${hist.map((r) => `<li>
          <span class="mt-hist-ic" aria-hidden="true">${ic(r.tipo === 'desafio' ? 'target' : 'bookOpen')}</span>
          <div><strong><a href="#${r.tipo}/${esc(r.ref)}">${esc(r.titulo)}</a></strong>
          <small>${r.tipo === 'desafio' ? `Desafio · ${r.acolhedoras} de ${r.perguntas} escolhas acolhedoras` : `História · final: ${esc(r.final ? r.final.titulo : '—')}`}</small></div>
          <span class="mt-hist-pts">${r.pontos} pts</span><time datetime="${esc(r.em)}">${esc(dataCurta(r.em))}</time></li>`).join('')}</ol>`
        : `<div class="empty-state">${ic('star')}<p>Quando você concluir um desafio ou uma história, ela aparece aqui com a data e os pontos.</p><a class="btn btn-primary" href="#desafios">Fazer o primeiro desafio</a></div>`}
        ${P.persisted ? `<p class="mt-sec-note">${DEMO_MODE ? 'Modo demonstração: o progresso fica salvo só neste navegador.' : 'O progresso fica salvo na sua conta e aparece em "Meus dados", nas Configurações.'}</p>` : ''}
      </section>
      ${nota}`;
  }

  function telaPersonagens(foco) {
    const aparece = (id) => [...M.DESAFIOS, ...M.HISTORIAS].filter((a) => a.personagens.includes(id));
    root.innerHTML = `
      ${cabecalho('personagens', 'Os <em>personagens</em>', 'Pessoas fictícias, com idades, interesses e jeitos de se comunicar diferentes. Elas mostram algumas experiências possíveis, nunca um modelo de como pessoas autistas são.')}
      <ul class="mt-people" role="list">${M.PERSONAGENS.map((p) => `<li id="p-${p.id}" class="mt-person" style="--c:${p.cor}" tabindex="-1">
        <div class="mt-person-head">${avatar(p.id, 104, { rotulo: true })}<div><h2>${esc(p.nome)}</h2><small>${esc(p.idade)}${p.autista ? ' · pessoa autista' : ''}</small></div></div>
        <p>${esc(p.sobre)}</p>
        <dl><div><dt>${ic('messageCircle')} Como se comunica</dt><dd>${esc(p.comunica)}</dd></div><div><dt>${ic('heart')} O que ajuda</dt><dd>${esc(p.ajuda)}</dd></div></dl>
        ${aparece(p.id).length ? `<div class="mt-person-in"><span>Aparece em</span><ul class="mt-person-links" role="list">${aparece(p.id).map((a) => `<li><a href="#${M.tipoDe(a.id)}/${a.id}">${ic(M.tipoDe(a.id) === 'historia' ? 'bookOpen' : 'target')}<span>${esc(a.titulo)}</span></a></li>`).join('')}</ul></div>` : ''}
      </li>`).join('')}</ul>
      ${nota}`;
    if (foco) { const el = document.getElementById(`p-${foco}`); if (el) { el.scrollIntoView({ block: 'center' }); el.focus({ preventScroll: true }); return true; } }
    return false;
  }

  // ---------- jogar um desafio ----------
  let J = null;   // { d, i, escolhas: [], fase: 'pergunta' | 'retorno' | 'fim', res }
  function barraTopo(voltar, rotulo, titulo, extra = '') {
    return `<div class="mt-top"><a class="mt-back" href="#${voltar}">${ic('arrowLeft')}<span>${rotulo}</span></a>
      <div class="mt-top-t"><span class="mt-top-k">${extra}</span><h1 tabindex="-1">${esc(titulo)}</h1></div></div>`;
  }
  function iniciarDesafio(id) {
    const d = M.desafio(id);
    if (!d) { location.hash = '#desafios'; return; }
    J = { d, i: 0, escolhas: [], fase: 'pergunta', res: null };
    desenharDesafio(true);
  }
  function desenharDesafio(focarTitulo) {
    const { d, i } = J, c = M.categoria(d.cat), q = d.perguntas[i], quem = M.personagem(q.quem);
    if (J.fase === 'fim') return desenharFimDesafio();
    const escolha = J.escolhas[i], respondida = J.fase === 'retorno';
    const ord = ordem(`${d.id}:${i}`, q.alternativas.length);
    const melhorIdx = q.alternativas.findIndex((a) => a.melhor);
    const acertou = respondida && q.alternativas[escolha].melhor;
    root.innerHTML = `<article class="mt-play" style="--c:${c.cor}">
      ${barraTopo('desafios', 'Desafios', d.titulo, `${ic(c.icone)} ${esc(c.nome)} · Situação ${i + 1} de ${d.perguntas.length}`)}
      <span class="mt-bar mt-bar-lg" role="progressbar" aria-label="Situações respondidas" aria-valuemin="0" aria-valuemax="${d.perguntas.length}" aria-valuenow="${i + (respondida ? 1 : 0)}"><i style="width:${Math.round(((i + (respondida ? 1 : 0)) / d.perguntas.length) * 100)}%"></i></span>
      <div class="mt-scene">
        ${quem ? `<div class="mt-scene-who">${avatar(quem.id, 84, { rotulo: true })}<span><strong>${esc(quem.nome)}</strong><small>${esc(quem.idade)}</small></span></div>` : ''}
        <div class="mt-scene-body"><p class="mt-situacao">${esc(q.situacao)}</p><h2 class="mt-pergunta" id="mt-q">${esc(q.pergunta)}</h2>
        ${'speechSynthesis' in window ? `<button type="button" class="mt-listen" data-ouvir>${ic('volumeUp') || ic('volume')} Ouvir a situação</button>` : ''}</div>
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
        <h3 id="mt-fb-h" tabindex="-1">${acertou ? `${ic('heart')} Atitude mais acolhedora` : `${ic('lightbulb')} Existe um caminho mais acolhedor`}</h3>
        <p>${esc(q.alternativas[escolha].retorno)}</p>
        ${!acertou ? `<p class="mt-fb-best"><b>A atitude mais acolhedora aqui:</b> ${esc(q.alternativas[melhorIdx].t)} <span>${esc(q.alternativas[melhorIdx].retorno)}</span></p>` : ''}
        <div class="mt-why"><h4>${ic('bookOpen')} Para entender</h4><p>${esc(q.explicacao)}</p><p class="mt-tip"><b>Dica:</b> ${esc(q.dica)}</p></div>
        <details class="mt-all"><summary>Ver o que cada alternativa pode causar</summary><ul>${ord.map((k, pos) => `<li class="${q.alternativas[k].melhor ? 'best' : ''}"><b>${letras[pos]}.</b> ${esc(q.alternativas[k].t)}<span>${esc(q.alternativas[k].retorno)}</span></li>`).join('')}</ul></details>
        <div class="mt-actions"><button type="button" class="btn btn-primary" data-prox>${i + 1 < d.perguntas.length ? 'Próxima situação' : 'Ver resultado'} ${ic('arrowRight') || '→'}</button></div>
      </section>` : '<p class="mt-hint">Escolha a alternativa que você acha mais adequada. Depois, você vê a explicação de todas.</p>'}
    </article>`;
    root.querySelectorAll('[data-alt]').forEach((b) => { b.onclick = () => {
      if (J.fase !== 'pergunta') return;
      J.escolhas[i] = Number(b.dataset.alt); J.fase = 'retorno';
      desenharDesafio(false);
      const h = document.getElementById('mt-fb-h'); if (h) { h.focus({ preventScroll: true }); h.scrollIntoView({ block: 'nearest', behavior: reduzir() ? 'auto' : 'smooth' }); }
      announce(q.alternativas[J.escolhas[i]].melhor ? 'Atitude mais acolhedora.' : 'Existe um caminho mais acolhedor. Veja a explicação.');
    }; });
    const prox = root.querySelector('[data-prox]');
    if (prox) prox.onclick = () => { if (J.i + 1 < d.perguntas.length) { J.i++; J.fase = 'pergunta'; desenharDesafio(true); } else concluirDesafio(); };
    const ouvir = root.querySelector('[data-ouvir]');
    if (ouvir) ouvir.onclick = () => falar(`${q.situacao} ${q.pergunta} ${ord.map((k, pos) => `Alternativa ${letras[pos]}: ${q.alternativas[k].t}`).join('. ')}`);
    if (focarTitulo) focar(root.querySelector('.mt-top h1'));
  }
  async function concluirDesafio() {
    J.fase = 'fim'; J.salvando = true; desenharFimDesafio();
    try {
      const r = await api.post(`/mundo/desafios/${J.d.id}/concluir`, { respostas: J.escolhas });
      P = r.progresso; J.res = r; J.salvo = true;
    } catch (e) {
      const local = M.pontuarDesafio(J.d.id, J.escolhas);
      J.res = { resultado: { pontos: local.points, max: local.max, acolhedoras: local.score, perguntas: local.total, ganhou: 0 }, novasMedalhas: [] };
      J.salvo = false; J.erro = e.message;
    }
    J.salvando = false; desenharFimDesafio(); celebrar();
  }
  function desenharFimDesafio() {
    const { d } = J, c = M.categoria(d.cat);
    if (J.salvando) { root.innerHTML = `<article class="mt-play" style="--c:${c.cor}">${barraTopo('desafios', 'Desafios', d.titulo, 'Concluindo…')}<div class="mt-loading" role="status">Salvando seu progresso…</div></article>`; return; }
    const r = J.res.resultado, idx = M.DESAFIOS.indexOf(d), prox = M.DESAFIOS.slice(idx + 1).concat(M.DESAFIOS.slice(0, idx)).find((x) => !prog(x.id).concluida);
    root.innerHTML = `<article class="mt-play" style="--c:${c.cor}">
      ${barraTopo('desafios', 'Desafios', d.titulo, `${ic(c.icone)} ${esc(c.nome)} · Concluído`)}
      <section class="mt-result" aria-labelledby="mt-res-h">
        <div class="mt-result-art">${grupo(d.personagens, 76)}</div>
        <h2 id="mt-res-h" tabindex="-1">Desafio concluído!</h2>
        <p>Você refletiu sobre ${plural(d.perguntas.length, 'situação', 'situações')} e escolheu a atitude mais acolhedora em <b>${r.acolhedoras} de ${r.perguntas}</b>.</p>
        <div class="mt-result-pts"><b>${r.pontos}<small>/${r.max} pts</small></b><span>${J.salvo ? (r.ganhou > 0 ? `+${r.ganhou} no seu total${r.recorde ? ' (nova melhor marca)' : ''}` : 'Seu total já contava com esta marca') : 'Não salvo'}</span></div>
        ${!J.salvo ? `<p class="mt-notice" role="alert">${ic('alertCircle')}<span>Não foi possível salvar agora (${esc(J.erro || 'erro')}). Seus pontos não foram registrados.</span></p>` : ''}
        ${novasMedalhasHtml(J.res.novasMedalhas)}
        <div class="mt-mat" data-mat="${esc(d.id)}"></div>
        ${d.link ? `<p class="mt-practice">${ic('lightbulb')} <span>Quer praticar? <a href="${esc(d.link.href)}">${esc(d.link.rotulo)}</a></span></p>` : ''}
        <div class="mt-actions">
          ${prox ? `<a class="btn btn-primary" href="#desafio/${prox.id}">Próximo desafio: ${esc(prox.titulo)}</a>` : ''}
          <button type="button" class="btn" data-refazer>${ic('rotate')} Refazer este desafio</button>
          <a class="btn btn-ghost" href="#desafios">Ver todos os desafios</a>
        </div>
      </section>
    </article>`;
    root.querySelector('[data-refazer]').onclick = () => iniciarDesafio(d.id);
    materiais();
    focar(document.getElementById('mt-res-h'));
    announce(`Desafio concluído. ${r.pontos} de ${r.max} pontos.${J.res.novasMedalhas.length ? ` Nova medalha: ${J.res.novasMedalhas.map((m) => m.nome).join(', ')}.` : ''}`);
  }
  function novasMedalhasHtml(lista) {
    if (!lista || !lista.length) return '';
    return `<div class="mt-new-medals" role="status"><h3>${lista.length > 1 ? 'Novas medalhas!' : 'Nova medalha!'}</h3><ul role="list">${lista.map((m) => `<li style="--c:${m.cor}">${medalha({ ...m, conquistada: true }, 'lg pop')}<div><strong>${esc(m.nome)}</strong><p>${esc(m.desc)}</p></div></li>`).join('')}</ul></div>`;
  }

  // ---------- jogar uma história ----------
  let H = null;   // { h, no, caminho: [], consequencia: null | { texto, de }, final: null, res }
  function iniciarHistoria(id) {
    const h = M.historia(id);
    if (!h) { location.hash = '#historias'; return; }
    H = { h, no: h.inicio, caminho: [], consequencia: null, final: null, res: null };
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
    H.salvando = true; desenharFimHistoria();
    try { const r = await api.post(`/mundo/historias/${H.h.id}/concluir`, { caminho: H.caminho }); P = r.progresso; H.res = r; H.salvo = true; }
    catch (e) { const l = M.percorrerHistoria(H.h.id, H.caminho); H.res = { resultado: { pontos: l.points || 0, max: l.max || 0, ganhou: 0 }, novasMedalhas: [] }; H.salvo = false; H.erro = e.message; }
    H.salvando = false; desenharFimHistoria(); celebrar();
  }
  function desenharFimHistoria() {
    const { h } = H, c = M.categoria(h.cat), f = h.finais[H.final];
    if (H.salvando) { root.innerHTML = `<article class="mt-play mt-story" style="--c:${c.cor}">${barraTopo('historias', 'Histórias', h.titulo, 'Final')}<div class="mt-loading" role="status">Salvando seu progresso…</div></article>`; return; }
    const r = H.res.resultado, g = prog(h.id), total = Object.keys(h.finais).length, achados = H.salvo ? (g.finais || []).length : null;
    const acolhedor = f.tipo === 'acolhedor';
    root.innerHTML = `<article class="mt-play mt-story" style="--c:${c.cor}">
      ${barraTopo('historias', 'Histórias', h.titulo, `${ic('bookOpen')} ${esc(h.papel)} · Final`)}
      <section class="mt-conseq"><p class="mt-conseq-choice">Você escolheu: <b>${esc(H.consequencia.de)}</b></p><p>${esc(H.consequencia.texto)}</p></section>
      <section class="mt-ending ${acolhedor ? 'good' : 'learn'}" aria-labelledby="mt-end-h">
        <span class="mt-ending-k">${acolhedor ? `${ic('heart')} Final acolhedor` : `${ic('lightbulb')} Final de aprendizado`}</span>
        <h2 id="mt-end-h" tabindex="-1">${esc(f.titulo)}</h2>
        <div class="mt-result-art">${grupo(h.personagens, 76)}</div>
        <p class="mt-ending-t">${esc(f.texto)}</p>
        <div class="mt-why"><h3>${ic('bookOpen')} O que esta história ensina</h3><p>${esc(f.licao)}</p></div>
        <div class="mt-result-pts"><b>${r.pontos}<small>/${r.max} pts</small></b><span>${H.salvo ? (r.ganhou > 0 ? `+${r.ganhou} no seu total` : 'Seu total já contava com esta marca') : 'Não salvo'}${achados !== null ? ` · ${achados} de ${total} finais descobertos` : ''}</span></div>
        ${!H.salvo ? `<p class="mt-notice" role="alert">${ic('alertCircle')}<span>Não foi possível salvar agora (${esc(H.erro || 'erro')}). Seus pontos não foram registrados.</span></p>` : ''}
        ${novasMedalhasHtml(H.res.novasMedalhas)}
        <div class="mt-mat" data-mat="${esc(h.id)}"></div>
        <div class="mt-actions">
          <button type="button" class="btn btn-primary" data-refazer>${ic('rotate')} Tentar outro caminho</button>
          <a class="btn" href="#historias">Outras histórias</a>
          <a class="btn btn-ghost" href="#conquistas">Ver conquistas</a>
        </div>
      </section>
    </article>`;
    root.querySelector('[data-refazer]').onclick = () => iniciarHistoria(h.id);
    materiais();
    focar(document.getElementById('mt-end-h'));
    announce(`Final: ${f.titulo}. ${f.licao}`);
  }

  // "Para saber mais": materiais reais da Biblioteca ligados a esta atividade (M.materiais) + Situações do cotidiano.
  // O catálogo é carregado só aqui; sem ele, a caixa mostra só o atalho para as Situações.
  async function materiais() {
    const box = root.querySelector('[data-mat]'); if (!box || typeof M.materiais !== 'function') return;
    const id = box.dataset.mat;
    let itens = [];
    try { await ConectCatalogo.carregar(); const porId = new Map(CATALOG_RESOURCES.map((r) => [r.id, r])); itens = M.materiais(id).map((x) => porId.get(x)).filter((r) => r && /^https?:\/\//.test(r.url || '')); } catch (_) { /* sem catálogo: só o atalho */ }
    if (!root.contains(box)) return;
    box.innerHTML = `<h3>${ic('bookOpen')} Para saber mais</h3>
      ${itens.length ? `<ul>${itens.map((r) => `<li><a href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">${esc(r.title)}<span class="sr-only"> (abre em nova aba)</span></a></li>`).join('')}</ul>` : ''}
      <p><a href="situacoes.html">Situações do cotidiano: como agir com respeito</a> · <a href="biblioteca.html">Biblioteca</a></p>`;
  }

  // ---------- utilidades de interação ----------
  const reduzir = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('reduce-motion') || ['calm', 'minimal'].includes(document.documentElement.getAttribute('data-comfort'));
  function focar(el) { if (!el) return; if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1'); el.focus({ preventScroll: true }); el.scrollIntoView({ block: 'start', behavior: 'auto' }); window.scrollBy(0, -80); }
  function celebrar() { if (reduzir()) return; root.querySelectorAll('.mt-medal.pop').forEach((m, i) => { m.style.animationDelay = `${i * 120}ms`; }); }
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
  let primeira = true;
  function rota() {
    try { if ('speechSynthesis' in window) speechSynthesis.cancel(); } catch (_) { /* ok */ }
    const h = decodeURIComponent(location.hash.replace(/^#/, ''));
    const [tela, id] = h.split('/');
    let focou = false;
    if (tela === 'desafio' && id) { iniciarDesafio(id); focou = true; }
    else if (tela === 'historia' && id) { iniciarHistoria(id); focou = true; }
    else if (tela === 'desafios') telaDesafios();
    else if (tela === 'historias') telaHistorias();
    else if (tela === 'conquistas') telaConquistas();
    else if (tela === 'personagens') focou = telaPersonagens(id);
    else telaInicio();
    document.title = `${{ desafios: 'Desafios', historias: 'Histórias', conquistas: 'Conquistas', personagens: 'Personagens', desafio: (M.desafio(id) || {}).titulo, historia: (M.historia(id) || {}).titulo }[tela] || 'Início'} · Mundo TEA — Conect TEA`;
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
