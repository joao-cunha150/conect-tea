/* =====================================================================
   Central de ferramentas — monta a página a partir de uma lista única de ferramentas.
   - TODAS as ferramentas aparecem logo no começo, em cartões do mesmo tamanho (ícone, nome, descrição curta e detalhe),
     separadas em 5 categorias; nada fica escondido atrás de cartões de destaque.
   - Filtro por categoria e busca por texto (título, descrição e palavras-chave).
   - No fim, "Também no Conect TEA": atalhos compactos para as outras áreas (conhecimento, histórias, apoio).
   - Todos os links são os mesmos de antes (configuracoes-ferramentas.html?modo=…, simulador.html).
   ===================================================================== */
(async function () {
  const user = await requireAuth();
  if (!user) return;
  renderTopNav(user, 'ferramentas');

  const esc = escapeHtml;
  const $ = (s, r = document) => r.querySelector(s);
  const modo = (m) => `configuracoes-ferramentas.html?modo=${m}`;

  const CATS = [
    { id: 'auto', name: 'Autoconhecimento e emoções', short: 'Autoconhecimento', desc: 'Perceber o que sente, o que pesa e o que ajuda.', c: '#F2866B', icon: 'heart' },
    { id: 'com', name: 'Comunicação e interação social', short: 'Comunicação', desc: 'Dizer o que você precisa e praticar conversas.', c: '#4D8DFF', icon: 'messageCircle' },
    { id: 'org', name: 'Organização e rotina', short: 'Organização', desc: 'Saber o que vem e seguir o dia, um passo de cada vez.', c: '#2FB5A0', icon: 'listChecks' },
    { id: 'reg', name: 'Regulação sensorial e bem-estar', short: 'Regulação', desc: 'Desacelerar e ajustar o ambiente ao seu conforto.', c: '#8B6FD6', icon: 'wind' },
    { id: 'apoio', name: 'Apoio e preparação para situações', short: 'Apoio', desc: 'Estar pronto para momentos difíceis e para mudanças.', c: '#E5667A', icon: 'lifebuoy' },
  ];
  // size: 'big' (2×2) | 'wide' (2×1) | '' (1×1)
  const TOOLS = [
    { id: 'mapa', cat: 'auto', size: 'wide', c: '#F2866B', icon: 'compass', href: modo('mapa'), title: 'Mapa do meu momento', desc: 'Marque sua energia e seu conforto no mapa, diga onde está e o que precisa, e veja o que pode ajudar agora.', meta: '2 min', kw: 'energia conforto ambiente emoção registrar' },
    { id: 'estou', cat: 'auto', size: '', c: '#F29F5C', icon: 'heart', href: modo('estou'), title: 'Como estou', desc: 'Um termômetro de 1 a 5 para perceber o que sente e o que está pesando.', meta: '1 min', kw: 'emoção sentimento ansiedade termômetro humor' },
    { id: 'simulador', cat: 'com', size: 'wide', c: '#4D8DFF', icon: 'users', href: 'simulador.html', title: 'Simulador de situações sociais', desc: '', meta: '~5 min por cenário', kw: 'conversa amizade escola família praticar social cenário' },
    { id: 'precisando', cat: 'com', size: '', c: '#6C8CFF', icon: 'messageSquare', href: modo('precisando'), title: 'O que estou precisando', desc: 'Monte uma frase pedindo silêncio, ajuda, pausa ou mais tempo, e mostre ou leia em voz alta.', meta: '1 min', kw: 'pedir ajuda silêncio pausa mensagem frase' },
    { id: 'comunicacao', cat: 'com', size: '', c: '#4FB0E8', icon: 'messageCircle', href: modo('comunicacao'), title: 'Cartões de comunicação', desc: 'Frases prontas para mostrar ou falar em voz alta, mais os cartões que você criar.', meta: 'Sem digitar', kw: 'cartão fala voz comunicação alternativa' },
    { id: 'rotina', cat: 'org', size: 'big', c: '#2E9B8A', icon: 'calendarClock', href: 'minha-rotina.html', title: 'Minha Rotina', desc: 'Monte a sequência do dia em cartões com horário, ícone ou imagem, marque o que já fez e veja o progresso.', meta: 'Salvo na sua conta', kw: 'rotina visual manhã escola tarde noite sequência cartões organizar dia' },
    { id: 'checklist', cat: 'org', size: '', c: '#2FB5A0', icon: 'listChecks', href: modo('checklist'), title: 'Checklist', desc: 'Divida uma tarefa em passos pequenos e acompanhe o progresso do dia.', meta: 'Salvo na sua conta', kw: 'tarefas passos lista progresso' },
    { id: 'agora', cat: 'org', size: '', c: '#3FBF8A', icon: 'clock', href: modo('agora'), title: 'Agora e depois', desc: 'Veja uma etapa por vez, com o que vem em seguida. Há modelos de manhã, escola e noite.', meta: 'Modelos prontos', kw: 'rotina sequência etapas antecipar' },
    { id: 'foco', cat: 'org', size: '', c: '#2FA8B8', icon: 'timer', href: modo('foco'), title: 'Modo foco', desc: 'Um disco de tempo mostra quanto falta, sem sons nem interrupções.', meta: '5 a 45 min', kw: 'concentração tempo estudo pomodoro' },
    { id: 'cronometro', cat: 'org', size: '', c: '#58B368', icon: 'watch', href: modo('cronometro'), title: 'Cronômetro', desc: 'Marque quanto tempo dura uma atividade ou uma pausa, com marcas de etapa.', meta: 'Livre', kw: 'tempo medir pausa' },
    { id: 'agenda', cat: 'org', size: '', c: '#E3A33B', icon: 'calendarClock', href: modo('agenda'), title: 'Agenda e lembretes', desc: 'Compromissos e avisos para saber com antecedência o que vem.', meta: 'Salvo na sua conta', kw: 'compromisso data lembrete aviso' },
    { id: 'respiracao', cat: 'reg', size: 'wide', c: '#7C9BEA', icon: 'wind', href: modo('respiracao'), title: 'Respiração guiada', desc: 'Um círculo que cresce e diminui marca o ritmo. Você escolhe o ritmo e o tempo, e decide quando parar.', meta: '1 a 3 min', kw: 'respirar calma ansiedade relaxar' },
    { id: 'ambiente', cat: 'reg', size: '', c: '#A27BE0', icon: 'sun', href: modo('ambiente'), title: 'Meu ambiente ideal', desc: 'Ajuste tema, texto e movimento do site e monte um cartão sobre o que te incomoda e te ajuda.', meta: 'Muda o site na hora', kw: 'sensorial luz som barulho texto contraste conforto' },
    { id: 'crise', cat: 'apoio', size: 'big', c: '#E5667A', icon: 'lifebuoy', href: modo('crise'), title: 'Modo crise', desc: 'Interface de baixo estímulo, passos curtos, um contato de apoio e atalhos para respirar e se comunicar.', meta: 'Uma etapa por vez', kw: 'sobrecarga meltdown pânico emergência calma' },
    { id: 'kit', cat: 'apoio', size: '', c: '#E57FB0', icon: 'shield', href: modo('kit'), title: 'Meu kit de apoio', desc: 'Reúna o que acalma, o que sobrecarrega, suas estratégias, pessoas de apoio e materiais.', meta: 'Cartão para mostrar', kw: 'estratégias pessoas contato apoio cartão' },
    { id: 'mudanca', cat: 'apoio', size: '', c: '#E58A5C', icon: 'calendar', href: modo('mudanca'), title: 'Preparador de mudanças', desc: 'Organize o que vai mudar, o que continua igual e as etapas, com contagem de dias.', meta: '7 modelos', kw: 'mudança rotina viagem consulta escola antecipar' },
  ];
  const sim = typeof SIM_SCENARIOS !== 'undefined' ? SIM_SCENARIOS : [];
  const nScen = sim.length || 18;
  TOOLS.find((t) => t.id === 'simulador').desc = `Pratique ${nScen} conversas do dia a dia, com várias respostas possíveis e sem certo nem errado.`;
  TOOLS.find((t) => t.id === 'simulador').meta = `${nScen} cenários`;

  const ic = (n) => ICONS[n] || ICONS.star || '';

  function card(t) {
    return `<a class="ctf-card" href="${t.href}" style="--tool:${t.c}" data-cat="${t.cat}" data-q="${esc((t.title + ' ' + t.desc + ' ' + t.kw).toLowerCase())}">
      <span class="ctf-ic" aria-hidden="true">${ic(t.icon)}</span>
      <span class="ctf-body"><span class="ctf-t">${esc(t.title)}</span><span class="ctf-d">${esc(t.desc)}</span>
        <span class="ctf-foot"><span class="ctf-meta">${esc(t.meta)}</span><span class="ctf-go" aria-hidden="true">Abrir ${ic('arrowRight')}</span></span></span>
    </a>`;
  }
  // Outras áreas do site (não são ferramentas rápidas, mas costumam ser procuradas aqui).
  const MAIS = [
    { href: 'mundo-tea.html', icon: 'globe', c: '#7A5AE0', title: 'Mundo TEA', desc: 'Histórias interativas com personagens e situações do dia a dia.' },
    { href: 'conhecimento.html', icon: 'lightbulb', c: '#3D6FE0', title: 'Central de Conhecimento', desc: '15 temas sobre o autismo, em linguagem clara e com fontes.' },
    { href: 'conhecimento.html?grupo=guias', icon: 'compass', c: '#2E9B8A', title: 'Como agir no dia a dia', desc: '12 guias práticos: sobrecarga, escola, festas, consultas e mais.' },
    { href: 'familias-educadores.html', icon: 'users', c: '#2FA8B8', title: 'Famílias e Educadores', desc: 'Orientações para apoiar com respeito, em casa e na escola.' },
    { href: 'biblioteca.html', icon: 'bookOpen', c: '#4D8DFF', title: 'Biblioteca', desc: 'Vídeos, livros, artigos e materiais com a fonte original.' },
    { href: 'chat.html', icon: 'sparkles', c: '#E5667A', title: 'Conect IA', desc: 'Tire dúvidas sobre autismo em linguagem simples.' },
  ];
  const mais = (m) => `<li><a class="ctf-card ctf-card--mais" href="${m.href}" style="--tool:${m.c}"><span class="ctf-ic" aria-hidden="true">${ic(m.icon)}</span>
    <span class="ctf-body"><span class="ctf-t">${esc(m.title)}</span><span class="ctf-d">${esc(m.desc)}</span></span><span class="ctf-seta" aria-hidden="true">${ic('arrowRight')}</span></a></li>`;

  const root = $('#ct-root');
  const perCat = (id) => TOOLS.filter((t) => t.cat === id);
  root.innerHTML = `
    <header class="ct-head">
      <div>
        <span class="ct-eyebrow">Central de ferramentas</span>
        <h1>Central de <em class="pg-em">Ferramentas</em></h1>
        <p>Ferramentas simples para perceber como você está, se comunicar, organizar o dia, se regular e se preparar para mudanças. Use só o que ajuda você.</p>
      </div>
      <div class="ct-stats" aria-label="Resumo">
        <div class="ct-stat"><b>${TOOLS.length}</b><span>ferramentas</span></div>
        <div class="ct-stat"><b>${CATS.length}</b><span>categorias</span></div>
      </div>
    </header>

    <aside class="ct-sos" aria-label="Ajuda imediata">
      <span class="ct-sos-ic" aria-hidden="true">${ic('lifebuoy')}</span>
      <div class="ct-sos-t"><strong>Está difícil agora?</strong><span>Três atalhos para reduzir o estímulo, respirar ou entender o momento.</span></div>
      <div class="ct-sos-a">
        <a class="ct-btn is-main" href="${modo('crise')}">${ic('lifebuoy')} Modo crise</a>
        <a class="ct-btn" href="${modo('respiracao')}">${ic('wind')} Respirar</a>
        <a class="ct-btn" href="${modo('mapa')}">${ic('compass')} Mapa do momento</a>
      </div>
    </aside>

    <section class="ct-rapidas" id="ferramentas-rapidas" aria-labelledby="ct-rapidas-h">
    <div class="ct-rapidas-h"><h2 id="ct-rapidas-h">Todas as ferramentas</h2><p>Escolha uma categoria ou pesquise pelo que você precisa.</p></div>
    <div class="ct-bar">
      <ul class="ct-chips" id="ct-chips" role="list" aria-label="Filtrar por categoria"></ul>
      <label class="ct-search"><span class="sr-only">Buscar ferramenta</span>${ic('search')}<input id="ct-q" type="search" placeholder="Buscar…" autocomplete="off" /></label>
    </div>
    <p class="sr-only" id="ct-live" role="status" aria-live="polite"></p>

    <div id="ct-secs">
      ${CATS.map((c) => `
      <section class="ct-sec ctf-sec" id="cat-${c.id}" data-cat="${c.id}" style="--cat:${c.c}" aria-labelledby="h-${c.id}">
        <div class="ct-sec-h"><span class="ct-sec-ic" aria-hidden="true">${ic(c.icon)}</span><div><h3 id="h-${c.id}">${esc(c.name)}</h3><p>${esc(c.desc)}</p></div><span class="ct-count">${perCat(c.id).length} ${perCat(c.id).length === 1 ? 'ferramenta' : 'ferramentas'}</span></div>
        <div class="ctf-grid">${perCat(c.id).map(card).join('')}</div>
      </section>`).join('')}
    </div>
    <div class="ct-empty" id="ct-empty" hidden><strong>Nenhuma ferramenta encontrada</strong>Tente outra palavra, como “respirar”, “tempo” ou “conversa”, ou escolha “Todas”.</div>
    </section>

    <section class="ctf-mais" aria-labelledby="ctf-mais-h">
      <div class="ct-rapidas-h"><h2 id="ctf-mais-h">Também no Conect TEA</h2><p>Para aprender, se informar e apoiar outras pessoas.</p></div>
      <ul class="ctf-grid ctf-grid--mais" role="list">${MAIS.map(mais).join('')}</ul>
    </section>
    <p class="ct-note">O Checklist, a Agenda e a Minha Rotina são salvos na sua conta. As demais ferramentas guardam os dados somente neste navegador, e nenhuma toca som sozinha.</p>`;

  // ---------- filtros ----------
  let cat = 'todas', q = '';
  const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const chips = $('#ct-chips');
  const all = [{ id: 'todas', short: 'Todas', c: 'var(--brand-vivid)' }, ...CATS];
  function paintChips() {
    chips.innerHTML = all.map((c) => { const n = c.id === 'todas' ? TOOLS.length : perCat(c.id).length; return `<li><button type="button" class="ct-chip" data-cat="${c.id}" aria-pressed="${cat === c.id}" style="--c:${c.c}">${c.id === 'todas' ? '' : '<i aria-hidden="true"></i>'}${esc(c.short)} <small>${n}</small></button></li>`; }).join('');
    chips.querySelectorAll('[data-cat]').forEach((b) => { b.onclick = () => { cat = b.dataset.cat; apply(); paintChips(); chips.querySelector(`[data-cat="${cat}"]`).focus(); }; });
  }
  function apply() {
    const tokens = norm(q).split(/\s+/).filter(Boolean);
    let visible = 0;
    document.querySelectorAll('.ctf-sec').forEach((sec) => {
      const inCat = cat === 'todas' || sec.dataset.cat === cat;
      let n = 0;
      sec.querySelectorAll('.ctf-card').forEach((c) => {
        const hay = norm(c.dataset.q);
        const ok = inCat && tokens.every((t) => hay.includes(t));
        c.hidden = !ok; if (ok) n++;
      });
      sec.hidden = n === 0; visible += n;
      const cnt = sec.querySelector('.ct-count'); if (cnt) cnt.textContent = `${n} ${n === 1 ? 'ferramenta' : 'ferramentas'}`;
    });
    $('#ct-empty').hidden = visible > 0;
    $('#ct-live').textContent = visible === 0 ? 'Nenhuma ferramenta encontrada.' : `${visible} ${visible === 1 ? 'ferramenta' : 'ferramentas'} ${q ? 'encontradas' : 'exibidas'}.`;
  }
  $('#ct-q').addEventListener('input', (e) => { q = e.target.value; apply(); });
  const fromHash = (location.hash || '').replace('#', '');
  if (CATS.some((c) => c.id === fromHash)) cat = fromHash;
  paintChips(); apply();
})();
