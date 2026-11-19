// ============================================================
// Início (Painel) — resumo REAL da atividade da pessoa que está logada.
// Nada aqui é inventado: os dados vêm de GET /api/dashboard (banco de dados) e, só para o plano,
// dos objetivos que a própria pessoa salvou em "Meu plano" (ficam no navegador). Sem dados, cada
// bloco mostra um estado vazio que explica o que fazer.
// Visual "Palco": a cena 3D, as etiquetas, a faixa de indicadores, a régua do dia, as etapas do plano
// e as colunas da Biblioteca são só uma forma nova de mostrar os mesmos dados.
// ============================================================
(async function () {
  const user = await requireAuth();
  if (!user) return;
  renderTopNav(user, 'painel');

  const $ = (id) => document.getElementById(id);
  const root = $('dash-root');
  const esc = escapeHtml;
  const ic = (n) => (typeof ICONS !== 'undefined' && ICONS[n]) || '';
  const C = { biblio: '#4D8DFF', ia: '#3DD6F5', rotina: '#54B27A', plano: '#F2B84B', sos: '#EE6F5A' };

  // ---------- cena 3D do palco (decorativa); as etiquetas (links reais) entram depois, com os dados ----------
  const TAGS = [
    { key: 'biblio', piece: 'A', off: [-120, -120] }, { key: 'ia', piece: 'B', off: [40, -125] },
    { key: 'rotina', piece: 'C', off: [120, 140] }, { key: 'plano', piece: 'D', off: [215, 105] },
    { key: 'sos', piece: 'E', off: [40, -78], dash: true },
  ];
  let tagPos = {};
  if (window.Scene3D && $('d3-scene')) {
    const st = Scene3D.stage({ tags: TAGS });
    $('d3-scene').innerHTML = st.html;
    st.tags.forEach((t) => { tagPos[t.key] = t; });
    Scene3D.watch($('d3-scene'));
  }
  { const hoje = new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }); $('dash-date').textContent = hoje.charAt(0).toUpperCase() + hoje.slice(1); }
  if ($('dash-av')) $('dash-av').innerHTML = avatarInnerHtml(user);
  if ($('p5-btn-ic')) $('p5-btn-ic').innerHTML = ic('arrowRight');

  // ---------- utilitários ----------
  const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;
  const listaPt = (arr) => (arr.length <= 1 ? arr.join('') : `${arr.slice(0, -1).join(', ')} e ${arr[arr.length - 1]}`);
  const parseDate = (s) => { if (!s) return null; const d = new Date(String(s).replace(' ', 'T')); return Number.isNaN(d.getTime()) ? null : d; };
  const hhmm = (d) => d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  const ddmm = (d) => d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
  function quando(s) {                       // "hoje", "ontem", "há 3 dias" ou a data
    const d = parseDate(s); if (!d) return '';
    const dia = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
    const n = Math.round((dia(new Date()) - dia(d)) / 86400000);
    return n <= 0 ? 'hoje' : n === 1 ? 'ontem' : n < 7 ? `há ${n} dias` : formatDate(d.toISOString());
  }
  function vencimento(dueAt) {               // compara com o relógio do navegador (a data foi digitada no horário local)
    const d = parseDate(dueAt);
    if (!d) return { texto: 'Sem data', cls: '' };
    const agora = new Date();
    if (d < agora) return { texto: `Atrasado · ${ddmm(d)} ${hhmm(d)}`, cls: 'overdue' };
    if (d.toDateString() === agora.toDateString()) return { texto: `Hoje · ${hhmm(d)}`, cls: 'today' };
    return { texto: `${ddmm(d)} ${hhmm(d)}`, cls: '' };
  }
  const limpaTexto = (s) => { const t = String(s || '').replace(/[*#_`>~]/g, '').replace(/\s+/g, ' ').trim(); return t.length > 110 ? t.slice(0, 110).trim() + '…' : t; };
  const saudacao = () => { const h = new Date().getHours(); return h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite'; };

  // ---------- plano (objetivos salvos pelo usuário) ----------
  function planoReal() {
    // ConectExperience é uma "const" global (não é propriedade de window): lê-se pelo nome, como nas outras páginas.
    const exp = typeof ConectExperience !== 'undefined' ? ConectExperience : null;
    if (!exp || !exp.hasGoals()) return null;
    const goals = exp.getGoals();
    const estados = exp.getTasks();
    const etapas = exp.taskList();
    const p = exp.progress();
    return { ...p, objetivos: exp.goalCatalog.filter((g) => goals.includes(g.id)).map((g) => g.label), etapas: etapas.map((t) => ({ ...t, feita: !!estados[t.id] })), pendentes: etapas.filter((t) => !estados[t.id]) };
  }

  // ---------- peças gráficas decorativas (aria-hidden) ----------
  // mini peça 3D na cor da área (liga indicador ↔ peça da cena)
  const peca = (c, vb, escala = 1) => (window.Scene3D ? `<svg viewBox="${vb}" aria-hidden="true" focusable="false"><g transform="translate(40 20) scale(${escala})">${Scene3D.block({ x: 0, y: 0, s: 84, rx: 16, knobs: [[96, 42, 15]], top: [Scene3D.mix(c, '#ffffff', 0.55), c], side: [Scene3D.mix(c, '#000000', 0.4), Scene3D.mix(c, '#000000', 0.78)], depth: 12, lift: 16, rim: 0.5 })}</g></svg>` : '');
  const gema = (c) => (window.Scene3D ? `<svg viewBox="-30 -4 118 76" aria-hidden="true" focusable="false"><g transform="translate(14 14)">${Scene3D.block({ x: 0, y: 0, s: 38, rx: 9, knobs: [[44, 19, 7.5]], top: [Scene3D.mix(c, '#ffffff', 0.55), c], side: [Scene3D.mix(c, '#000000', 0.42), Scene3D.mix(c, '#000000', 0.8)], depth: 8, lift: 0, rim: 0.5 })}</g></svg>` : '');
  const marcaPeca = (c) => `<div class="p5-wm" aria-hidden="true">${peca(c, '-80 -30 260 190', 0.9)}</div>`;

  const vazio = (icone, titulo, texto, href, rotulo) => `
    <div class="dash-empty">
      <span class="dash-empty-ic" aria-hidden="true">${ic(icone)}</span>
      <strong>${titulo}</strong><p>${texto}</p>
      ${href ? `<a class="vx-btn" href="${href}">${rotulo}</a>` : ''}
    </div>`;
  const vazioLinha = (texto, href, rotulo) => `<p class="dash-none">${texto} <a href="${href}">${rotulo}</a></p>`;
  const tituloSecao = (n, a, b, link) => `<div class="p5-sec-title"><h2><em class="no" aria-hidden="true">${n}</em>${a}${b ? ` <span>${b}</span>` : ''}</h2>${link || ''}</div>`;

  // ---------- palco: etiquetas e faixa de indicadores (dados reais) ----------
  function palco(d, plano) {
    const c = d.checklist, r = d.reminders;
    const pctCheck = c.total ? Math.round((c.done / c.total) * 100) : null;
    const tagHtml = (key, href, icone, nome, texto, pct) => {
      const p = tagPos[key]; if (!p) return '';
      const pos = `--c:${C[key]};left:${p.left}%;top:${p.top}%`;
      if (key === 'sos') return `<a class="p5-tag mini" href="${href}" style="${pos}" aria-label="${nome}" title="${nome}"><span class="ico">${ic(icone)}</span></a>`;
      return `<a class="p5-tag" href="${href}" style="${pos}"><span class="ico" aria-hidden="true">${ic(icone)}</span><span class="p5-tx"><b>${nome}</b><small>${texto}</small>${pct != null ? `<u class="mb" aria-hidden="true"><i style="width:${pct}%"></i></u>` : ''}</span></a>`;
    };
    $('p5-tags').innerHTML =
      tagHtml('biblio', 'biblioteca.html', 'bookOpen', 'Biblioteca', `${d.library.total} materiais · ${d.history.total} abertos`)
      + tagHtml('ia', 'chat.html', 'messageCircle', 'Conect IA', d.conversations.total ? plural(d.conversations.total, 'conversa', 'conversas') : 'nenhuma conversa ainda')
      + tagHtml('rotina', 'configuracoes-ferramentas.html?modo=agenda', 'calendar', 'Rotina', `${plural(r.pending, 'lembrete', 'lembretes')} · ${c.total ? `${c.done}/${c.total} itens` : 'sem itens'}`, pctCheck)
      + tagHtml('plano', 'meu-plano.html', 'target', 'Meu plano', plano ? `${plano.percent}% · ${plano.done} de ${plano.total} etapas` : 'montar meu plano', plano ? plano.percent : null)
      + tagHtml('sos', 'configuracoes-ferramentas.html?modo=crise', 'lifebuoy', 'Modo crise', '');

    const proximo = (() => { const d0 = r.items.map((l) => parseDate(l.dueAt)).filter(Boolean).sort((a, b) => a - b)[0]; return d0 ? `próximo ${d0.toDateString() === new Date().toDateString() ? hhmm(d0) : `${ddmm(d0)} ${hhmm(d0)}`}` : (r.pending ? 'na agenda' : 'nenhum pendente'); })();
    const cel = (href, k, rotulo, valor, sub, barra) => `<a class="p5-v" href="${href}" style="--c:${C[k]}"><span class="mono"><i class="k" aria-hidden="true"></i>${rotulo}</span><b>${valor}</b>${barra != null ? `<span class="bar" aria-hidden="true"><i style="width:${barra}%"></i></span>` : `<span class="sub">${sub}</span>`}<em class="gem" aria-hidden="true">${gema(C[k])}</em></a>`;
    $('p5-vital').innerHTML =
      cel('favoritos.html', 'biblio', 'Favoritos', d.favorites.total, d.favorites.total ? 'ver todos' : 'nenhum ainda')
      + cel('historico.html', 'biblio', 'Materiais abertos', d.history.total, d.history.total ? `de ${d.library.total}` : 'nenhum ainda')
      + cel('chat.html', 'ia', 'Conversas com a IA', d.conversations.total, d.conversations.total ? 'abrir o chat' : 'nenhuma ainda')
      + cel('configuracoes-ferramentas.html?modo=agenda', 'rotina', 'Lembretes pendentes', r.pending, proximo)
      + cel('configuracoes-ferramentas.html?modo=checklist', 'rotina', 'Checklist', c.total ? `${c.done}<small>/ ${c.total}</small>` : '0', c.total ? '' : 'nenhum item ainda', pctCheck);
  }

  // ---------- 01 · Seu dia, em foco ----------
  const HORAS = [6, 9, 12, 15, 18, 21];
  function reguaDoDia(itens) {
    const hoje = new Date().toDateString();
    const dosDia = itens.map((l) => ({ l, d: parseDate(l.dueAt) })).filter((x) => x.d && x.d.toDateString() === hoje);
    if (!dosDia.length) return '';
    const frac = (d) => Math.min(1, Math.max(0, (d.getHours() + d.getMinutes() / 60 - 6) / 15));
    const agora = new Date();
    const marcas = dosDia.map(({ l, d }) => `<i class="mk${d < agora ? ' late' : ''}" style="left:${(frac(d) * 100).toFixed(1)}%"><u>${hhmm(d)}</u></i>`).join('');
    const perto = dosDia.some(({ d }) => Math.abs(frac(d) - frac(agora)) < 0.13);
    return `<div class="p5-ruler" aria-hidden="true"><div class="rl"><b style="width:${(frac(agora) * 100).toFixed(1)}%"></b>${marcas}<i class="now${perto ? ' hi' : ''}${frac(agora) < 0.1 ? ' ini' : ''}" style="left:${(frac(agora) * 100).toFixed(1)}%"><u>agora</u></i></div>
      <div class="rt">${HORAS.map((h) => `<span>${String(h).padStart(2, '0')}h</span>`).join('')}</div></div>`;
  }
  function blocoLembretes(r) {
    const itens = r.items.map((l) => {
      const v = vencimento(l.dueAt);
      return `<li class="tr"><label class="dash-check"><input type="checkbox" data-toggle="reminders" data-id="${l.id}" aria-label="Concluir lembrete: ${esc(l.title)}">
        <span class="dash-check-text"><strong>${esc(l.title)}</strong><small class="dash-due ${v.cls}">${esc(v.texto)}</small></span></label></li>`;
    }).join('');
    const mais = r.pending > r.items.length ? `<p class="dash-more">e mais ${r.pending - r.items.length} na agenda</p>` : '';
    return r.items.length ? `<ul class="dash-list p5-tl">${itens}</ul>${mais}` : vazioLinha('Nenhum lembrete pendente.', 'configuracoes-ferramentas.html?modo=agenda', 'Criar um lembrete');
  }
  function blocoChecklist(c) {
    const itens = c.items.map((i) => `<li><label class="dash-check"><input type="checkbox" data-toggle="checklist" data-id="${i.id}" aria-label="Concluir: ${esc(i.label)}">
        <span class="dash-check-text"><strong>${esc(i.label)}</strong></span></label></li>`).join('');
    const mais = c.pending > c.items.length ? `<p class="dash-more">e mais ${c.pending - c.items.length} no checklist</p>` : '';
    let corpo;
    if (!c.total) corpo = vazioLinha('Seu checklist está vazio.', 'configuracoes-ferramentas.html?modo=checklist', 'Adicionar itens');
    else if (!c.pending) corpo = `<p class="dash-none">Tudo concluído: ${c.done} de ${c.total} itens. <a href="configuracoes-ferramentas.html?modo=checklist">Abrir o checklist</a></p>`;
    else corpo = `<ul class="dash-list">${itens}</ul>${mais}`;
    const seg = c.total && c.total <= 8 ? `<span class="segp" aria-hidden="true">${Array.from({ length: c.total }, (_, i) => `<i class="${i < c.done ? 'on' : ''}"></i>`).join('')}</span>` : '';
    return `<div class="p5-ckbox"><div class="p5-sep"><span class="mono">Checklist</span>${seg}<span class="mono n">${c.total ? `${c.done} de ${c.total} concluídos` : 'vazio'}</span></div>${corpo}</div>`;
  }
  function cardHoje(d) {
    const r = d.reminders;
    return `<section class="p5-tile glass p5-hoje" data-card="hoje" aria-labelledby="dash-hoje-h" style="--c:${C.rotina}">${marcaPeca('#54B27A')}
      <h3 class="mono k" id="dash-hoje-h" tabindex="-1"><i class="k" aria-hidden="true"></i>Rotina · para hoje</h3>
      <p class="p5-big"><b>${r.pending}</b><span>${r.pending === 1 ? 'lembrete<br>pendente' : 'lembretes<br>pendentes'}</span></p>
      ${reguaDoDia(r.items)}${blocoLembretes(r)}${blocoChecklist(d.checklist)}
    </section>`;
  }

  // anel segmentado: um segmento por etapa real (acima de 12 etapas vira um anel contínuo)
  function aneloDoPlano(plano) {
    const n = plano.total, f = plano.done, R = 72;
    const defs = '<defs><linearGradient id="d3g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFD98A"/><stop offset="1" stop-color="#F2A93B"/></linearGradient></defs>';
    let tr = '';
    if (n >= 1 && n <= 12) {
      const gap = n === 1 ? 0 : 9, a = 360 / n;
      for (let i = 0; i < n; i++) {
        const a0 = ((i * a + gap / 2) * Math.PI) / 180, a1 = (((i + 1) * a - gap / 2 - (n === 1 ? 0.01 : 0)) * Math.PI) / 180;
        const pt = (g) => [(85 + R * Math.cos(g)).toFixed(1), (85 + R * Math.sin(g)).toFixed(1)];
        const [x0, y0] = pt(a0), [x1, y1] = pt(a1);
        const big = a - gap > 180 ? 1 : 0;
        const on = i < f;
        tr += `<path d="M${x0} ${y0}A${R} ${R} 0 ${big} 1 ${x1} ${y1}" fill="none" stroke="${on ? 'url(#d3g)' : 'currentColor'}" stroke-opacity="${on ? 1 : 0.16}" stroke-width="14" stroke-linecap="round"/>`;
      }
    } else {
      tr = `<circle cx="85" cy="85" r="${R}" fill="none" stroke="currentColor" stroke-opacity=".16" stroke-width="14"/><circle cx="85" cy="85" r="${R}" fill="none" stroke="url(#d3g)" stroke-width="14" stroke-linecap="round" stroke-dasharray="${(2 * Math.PI * R).toFixed(1)}" stroke-dashoffset="${((2 * Math.PI * R) * (1 - plano.percent / 100)).toFixed(1)}"/>`;
    }
    return `<div class="p5-ring" role="progressbar" aria-label="Progresso do plano" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${plano.percent}"><svg viewBox="0 0 170 170" aria-hidden="true" focusable="false">${defs}${tr}</svg><b>${plano.percent}<small>%</small></b></div>`;
  }
  function cardPlano(plano) {
    let corpo;
    if (!plano) {
      corpo = vazio('target', 'Você ainda não escolheu objetivos', 'Escolha os temas que importam para você e o Conect TEA monta etapas na Biblioteca, no chat e nas ferramentas.', 'meu-plano.html', 'Montar meu plano')
        + '<p class="dash-note">O plano fica salvo neste navegador.</p>';
    } else {
      const atual = plano.pendentes[0];
      const pills = plano.etapas.length && plano.etapas.length <= 8
        ? `<ol class="p5-steps" aria-label="Etapas do plano">${plano.etapas.map((t) => `<li class="${t.feita ? 'ok' : t === atual || (atual && t.id === atual.id) ? 'cur' : ''}" title="${esc(t.label)}">${t.feita ? '<span aria-hidden="true">✓</span><span class="vh">Concluída: </span>' : `<span aria-hidden="true">${plano.etapas.indexOf(t) + 1}</span><span class="vh">Pendente: </span>`}<span class="vh">${esc(t.label)}</span></li>`).join('')}</ol>` : '';
      const outras = plano.pendentes.slice(1, 3).map((t) => `<li><a class="dash-step" href="${t.href}"><span>${esc(t.label)}</span><span aria-hidden="true">→</span></a></li>`).join('');
      corpo = `
        <div class="p5-ringbox">${aneloDoPlano(plano)}<p><strong>${plano.done} de ${plano.total}</strong>etapas<br>concluídas</p></div>
        ${pills}
        ${plano.objetivos.length ? `<p class="dash-goals">${plano.objetivos.map((o) => `<span class="dash-chip">${esc(o)}</span>`).join('')}</p>` : ''}
        ${atual ? `<a class="p5-next" href="${atual.href}"><span><span class="mono">Próxima etapa</span>${esc(atual.label)}</span><i aria-hidden="true">${ic('arrowRight')}</i></a>
          ${outras ? `<ul class="dash-list p5-more-steps" aria-label="Outras etapas pendentes">${outras}</ul>` : ''}` : '<p class="dash-none">Todas as etapas foram concluídas.</p>'}
        <a class="dash-link" href="meu-plano.html">Abrir meu plano →</a>
        <p class="dash-note">O plano fica salvo neste navegador.</p>`;
    }
    return `<section class="p5-tile glass p5-plano" data-card="plano" aria-labelledby="dash-plano-h" style="--c:${C.plano}">${marcaPeca('#F2B84B')}<h3 class="mono k" id="dash-plano-h" tabindex="-1"><i class="k" aria-hidden="true"></i>Seu plano</h3>${corpo}</section>`;
  }

  function cardIA(cv) {
    const prefixo = (c) => (c.lastRole === 'assistant' ? 'IA: ' : 'Você: ');
    const [ultima, ...outras] = cv.items;
    const bolha = ultima
      ? `<a class="p5-bub" href="chat.html?conversa=${ultima.id}"><small>Última conversa · ${esc(quando(ultima.updatedAt))}</small><strong>${esc(ultima.title)}</strong>${esc(prefixo(ultima) + limpaTexto(ultima.lastPreview))}</a>`
      : '<p class="p5-bub"><small>Comece quando quiser</small>Tire dúvidas sobre comunicação, rotina e direitos. A IA também indica materiais da Biblioteca.</p>';
    const lista = outras.length ? `<ul class="p5-convs" aria-label="Outras conversas recentes">${outras.map((c) => `<li><a href="chat.html?conversa=${c.id}"><strong>${esc(c.title)}</strong><small>${esc(quando(c.updatedAt))} · ${plural(c.messages, 'mensagem', 'mensagens')}</small></a></li>`).join('')}</ul>` : '';
    return `<section class="p5-tile p5-ia" data-card="ia" aria-labelledby="dash-ia-h">
      <h3 class="mono k" id="dash-ia-h" tabindex="-1"><i class="k" aria-hidden="true"></i>Conect IA</h3>
      <p class="p5-ia-t">Uma dúvida, o material certo.</p>
      ${bolha}${lista}
      ${cv.total ? `<a class="p5-ia-all" href="chat.html">Ver todas as conversas${cv.total > cv.items.length ? ` (${cv.total})` : ''} →</a>` : ''}
      ${window.Scene3D ? `<div class="p5-orb" aria-hidden="true">${Scene3D.orb(270)}</div>` : ''}
      <a class="p5-ask" href="chat.html?novo=1"><span>Pergunte à IA…</span><i aria-hidden="true">${ic('arrowRight')}</i></a>
      <a class="p5-ia-sos" href="configuracoes-ferramentas.html?modo=crise">Abrir modo crise</a>
    </section>`;
  }

  // ---------- 02 · Continue de onde parou / 03 · favoritos ----------
  function minutos(r) { const meta = TYPE_META[r.type] || TYPE_META.artigo; return `${r.read_minutes} ${meta.unit}`; }
  function capa(r) {
    const meta = TYPE_META[r.type] || TYPE_META.artigo, c = r.category_color || '#5A93E0', cta = resourceHref(r), src = sourceName(r.external_url);
    const heart = r.is_favorite ? ICONS.heartFilled.replace('currentColor', 'var(--pillar-coral)') : ICONS.heart;
    return `<article class="p5-cover" data-resource-id="${r.id}" style="--c:${c}">
      <span class="tg">${esc(r.category_name || 'Geral')} · ${meta.label}</span>
      <button type="button" class="p5-heart" data-fav-toggle="${r.id}" aria-label="Favoritar: ${esc(r.title)}" title="Favoritar">${heart}</button>
      <div class="g" aria-hidden="true">${peca(c, '-80 -30 260 190', 0.8)}</div>
      <small>Para continuar</small>
      <h3><a class="main" href="artigo.html?id=${r.id}">${esc(r.title)}</a></h3>
      <div class="cf"><span>${minutos(r)}${src ? ` · ${esc(src)}` : ''}</span><a class="go" href="${esc(cta.href)}" ${cta.external ? 'target="_blank" rel="noopener noreferrer"' : ''} aria-label="${meta.cta}: ${esc(r.title)}${cta.external ? ' (abre em nova aba)' : ''}">${cta.external ? ic('externalLink') : ic('arrowRight')}</a></div>
    </article>`;
  }
  function secaoHistorico(h) {
    return `<section class="p5-sec" data-card="historico" aria-labelledby="dash-hist-h">
      <div class="p5-sec-title"><h2 id="dash-hist-h" tabindex="-1"><em class="no" aria-hidden="true">02</em>Continue <span>de onde parou</span></h2>${h.total ? '<a class="dash-link" href="historico.html">Ver histórico →</a>' : ''}</div>
      ${h.items.length ? `<div class="p5-covers" data-grid="historico">${h.items.map(capa).join('')}</div><div class="p5-dots" aria-hidden="true">${h.items.map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('')}</div>`
        : vazio('history', 'Você ainda não abriu nenhum material', 'Os materiais que você abrir aparecem aqui para continuar depois.', 'biblioteca.html', 'Explorar a Biblioteca')}
    </section>`;
  }
  function secaoFavoritos(f) {
    const card = (r) => {
      const meta = TYPE_META[r.type] || TYPE_META.artigo, c = r.category_color || '#5A93E0';
      return `<article class="p5-fav" data-resource-id="${r.id}" style="--c:${c}">
        <button type="button" class="p5-heart" data-fav-toggle="${r.id}" aria-label="Favoritar: ${esc(r.title)}" title="Favoritar">${ICONS.heartFilled.replace('currentColor', 'var(--pillar-coral)')}</button>
        <h3><a class="main" href="artigo.html?id=${r.id}">${esc(r.title)}</a></h3>
        <small>${esc(r.category_name || 'Geral')} · ${meta.label} · ${minutos(r)}</small></article>`;
    };
    return `<section class="p5-sec" data-card="favoritos" aria-labelledby="dash-fav-h">
      <div class="p5-sec-title"><h2 id="dash-fav-h" tabindex="-1"><em class="no" aria-hidden="true">03</em>Seus <span>favoritos</span></h2>${f.total ? `<a class="dash-link" href="favoritos.html">Ver todos (${f.total}) →</a>` : ''}</div>
      ${f.items.length ? `<div class="p5-favs" data-grid="favoritos">${f.items.map(card).join('')}</div>`
        : vazio('heart', 'Você ainda não favoritou nenhum material', 'Toque no coração de um material para guardá-lo aqui.', 'biblioteca.html', 'Ver a Biblioteca')}
    </section>`;
  }

  // ---------- 04 · A Biblioteca em cores (contagens reais do catálogo; cada coluna abre o tema) ----------
  function secaoBiblioteca(lib) {
    const temas = typeof CATALOG_THEMES !== 'undefined' && typeof CATALOG_RESOURCES !== 'undefined'
      ? CATALOG_THEMES.map((t) => ({ t, n: CATALOG_RESOURCES.filter((r) => r.theme === t.slug).length })) : [];
    const max = Math.max(1, ...temas.map((x) => x.n));
    const colunas = temas.length ? `<div class="p5-lib-r"><span class="mono">Materiais por tema</span><nav class="p5-bars" aria-label="Abrir a Biblioteca por tema">${temas.map(({ t, n }) => `<a href="biblioteca.html?categoria=${encodeURIComponent(t.slug)}" style="--c:${t.color};--h:${(n / max).toFixed(3)}" aria-label="${esc(t.name)}: ${plural(n, 'material', 'materiais')}"><b>${n}</b><i aria-hidden="true"></i><span>${esc(t.short || t.name)}</span></a>`).join('')}</nav></div>` : '';
    return `<section class="p5-sec" data-card="biblioteca" aria-labelledby="dash-lib-h">
      ${tituloSecao('04', 'A Biblioteca', 'em cores')}
      <div class="p5-tile glass p5-lib" style="--c:${C.biblio}">
        <div class="p5-lib-l"><h3 class="mono k" id="dash-lib-h" tabindex="-1"><i class="k" aria-hidden="true"></i>Biblioteca</h3>
          <p class="p5-lib-n"><b class="gt">${lib.total}</b><span>materiais${temas.length ? ` em ${temas.length} temas` : ' selecionados'}</span></p>
          <p class="dash-soft">Artigos, vídeos, livros, podcasts e cartilhas, sempre com a fonte original.</p>
          <div class="dash-actions"><a class="p5-btn sm" href="biblioteca.html"><span>Abrir a Biblioteca</span><i aria-hidden="true">${ic('arrowRight')}</i></a><a class="p5-link" href="explorar.html">Explorar por tema →</a></div></div>
        ${colunas}
      </div></section>`;
  }

  // ---------- texto do palco (frases só com o que existe) ----------
  function resumoDoBanner(d, plano) {
    const partes = [];
    if (d.reminders.pending) partes.push(plural(d.reminders.pending, 'lembrete pendente', 'lembretes pendentes'));
    if (d.checklist.pending) partes.push(plural(d.checklist.pending, 'item do checklist por fazer', 'itens do checklist por fazer'));
    if (plano && plano.pendentes.length) partes.push(plural(plano.pendentes.length, 'etapa do plano a concluir', 'etapas do plano a concluir'));
    if (partes.length) return `Você tem ${listaPt(partes)}.`;
    if (d.history.total || d.favorites.total || d.conversations.total) return 'Nada pendente por aqui. Continue de onde parou ou explore a Biblioteca.';
    return 'Comece explorando a Biblioteca ou tirando uma dúvida com a IA. Seu resumo aparece aqui conforme você usa o Conect TEA.';
  }

  // ---------- carregamento ----------
  const status = document.createElement('p'); status.className = 'visually-hidden'; status.setAttribute('role', 'status'); document.querySelector('.d3').appendChild(status);
  const primeiroNome = (user.name || '').trim().split(/\s+/)[0] || '';
  $('dash-title').innerHTML = primeiroNome ? `${saudacao()},<em class="gt-stage">${esc(primeiroNome)}.</em>` : `${saudacao()}.`;

  // contadores reais ao lado dos itens do menu lateral (só existem nesta página, onde os dados já foram carregados)
  function contadoresDoMenu(d) {
    const set = (k, n) => { const el = document.querySelector(`[data-count="${k}"]`); if (el) { el.textContent = n; el.hidden = !n; } };
    set('favoritos', d.favorites.total); set('chat', d.conversations.total);
  }

  async function carregar(foco) {
    root.setAttribute('aria-busy', 'true');
    let d;
    try { d = await api.get('/dashboard'); }
    catch (err) {
      root.innerHTML = `<div class="dash-error" role="alert"><strong>Não foi possível carregar o seu painel.</strong><p>${esc(err.message || 'Tente novamente em instantes.')}</p><button type="button" class="vx-btn" id="dash-retry">Tentar de novo</button></div>`;
      root.setAttribute('aria-busy', 'false'); $('dash-summary').textContent = 'Não foi possível carregar o resumo agora.';
      $('dash-retry').onclick = () => carregar();
      return;
    }
    const plano = planoReal();
    $('dash-summary').textContent = resumoDoBanner(d, plano);
    palco(d, plano);
    contadoresDoMenu(d);
    root.innerHTML = `<section class="p5-sec" aria-labelledby="dash-dia-h">${tituloSecao('01', 'Seu dia,', 'em foco').replace('<h2>', '<h2 id="dash-dia-h">')}
        <div class="p5-bento">${cardHoje(d)}${cardPlano(plano)}${cardIA(d.conversations)}</div></section>`
      + secaoHistorico(d.history) + secaoFavoritos(d.favorites) + secaoBiblioteca(d.library);
    root.setAttribute('aria-busy', 'false');
    root.querySelectorAll('[data-grid]').forEach((g) => wireFavoriteButtons(g, () => carregar(`[data-card="${g.getAttribute('data-grid')}"] h2`)));
    // pontos do carrossel de capas (celular): acompanham a rolagem
    const car = root.querySelector('.p5-covers');
    if (car) car.addEventListener('scroll', () => {
      const cards = [...car.children]; const x = car.scrollLeft + car.clientWidth / 2;
      let ativo = 0; cards.forEach((c, i) => { if (c.offsetLeft <= x) ativo = i; });
      root.querySelectorAll('.p5-dots i').forEach((p, i) => p.classList.toggle('on', i === ativo));
    }, { passive: true });
    if (foco) { const alvo = root.querySelector(foco); if (alvo) alvo.focus(); }
  }

  // marcar lembrete/checklist como concluído: grava no banco e atualiza o painel inteiro
  root.addEventListener('change', async (e) => {
    const cb = e.target.closest('input[data-toggle]');
    if (!cb) return;
    const tipo = cb.dataset.toggle, id = cb.dataset.id;
    cb.disabled = true;
    try {
      await api.put(`/tools/${tipo}/${id}/toggle`);
      status.textContent = tipo === 'reminders' ? 'Lembrete concluído.' : 'Item do checklist concluído.';
      await carregar('[data-card="hoje"] h3');
    } catch (err) {
      cb.checked = false; cb.disabled = false;
      status.textContent = 'Não foi possível salvar. Tente de novo.';
      if (typeof showDemoToast === 'function') showDemoToast(err.message || 'Não foi possível salvar.', 'error');
    }
  });

  await carregar();
})();
