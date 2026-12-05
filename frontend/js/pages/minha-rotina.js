/* =====================================================================
   Minha Rotina — rotina visual interativa (minha-rotina.html).
   Telas pelo endereço (#):  (vazio) lista + modelos · #nova · #rotina/ID (fazer a rotina) · #rotina/ID/editar
   Regras e modelos em js/rotina-dados.js (as mesmas que o servidor usa). Dados salvos na conta (/api/rotinas).
   Pouco estímulo de propósito: uma cor de destaque (a da marca), sem animações de comemoração, sem sons.
   ===================================================================== */
(async function () {
  const user = await requireAuth();
  if (!user) return;
  renderTopNav(user, 'minha-rotina');
  try { if (typeof ConectMe !== 'undefined') ConectMe.logTool('rotina'); } catch (_) { /* só registra uso */ }

  const R = MinhaRotina;
  const esc = escapeHtml;
  const $ = (s, r = document) => r.querySelector(s);
  const ic = (n) => ICONS[n] || '';
  const root = $('#mr-root');
  const live = $('#mr-live');
  const anunciar = (t) => { live.textContent = ''; setTimeout(() => { live.textContent = t; }, 60); };
  const periodoNome = (id) => (R.PERIODOS.find((p) => p.id === id) || {}).nome || 'Outro momento';
  const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;

  // Desenhos dos ícones das atividades: traço simples, uma cor (a do texto), no mesmo estilo de js/icons.js.
  const DESENHOS = {
    sol: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6 6 6M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4"/>',
    banho: '<path d="M3 12h18v2a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6v-2Z"/><path d="M6 12V6a2 2 0 0 1 3.5-1.3"/><path d="m7 20-1 2M17 20l1 2"/>',
    dentes: '<path d="M7 3C5 3 3.5 4.6 3.5 7c0 3 1.5 5 2 8s1 6 2.5 6 1.5-4 4-4 2.5 4 4 4 2-3 2.5-6 2-5 2-8c0-2.4-1.5-4-3.5-4s-3 1-5 1-3-1-5-1Z"/>',
    roupa: '<path d="M8 3 4 5.5 2.5 10 6 11v10h12V11l3.5-1L20 5.5 16 3a4 4 0 0 1-8 0Z"/>',
    comer: '<path d="M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10"/><path d="M17 21V3c-2 1.5-3 4-3 7v3h3"/>',
    copo: '<path d="M6 3h12l-1.5 17a1 1 0 0 1-1 1h-7a1 1 0 0 1-1-1L6 3Z"/><path d="M6.6 9h10.8"/>',
    mochila: '<path d="M6 9a6 6 0 0 1 12 0v10a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V9Z"/><path d="M9 3.5h6"/><path d="M9 14h6v4H9z"/>',
    escola: '<path d="M3 21h18"/><path d="M5 21V10l7-5 7 5v11"/><path d="M10 21v-5h4v5"/><circle cx="12" cy="10.5" r="1.5"/>',
    livro: '<path d="M3 5a2 2 0 0 1 2-2h5a2 2 0 0 1 2 2v16a2 2 0 0 0-2-2H3V5Z"/><path d="M21 5a2 2 0 0 0-2-2h-5a2 2 0 0 0-2 2v16a2 2 0 0 1 2-2h7V5Z"/>',
    lapis: '<path d="M16 3l5 5L8 21H3v-5L16 3Z"/><path d="M13.5 5.5l5 5"/>',
    brincar: '<circle cx="12" cy="12" r="9"/><path d="M12 3v18M3.5 9.5c5 1.5 12 1.5 17 0M3.5 14.5c5-1.5 12-1.5 17 0"/>',
    musica: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
    tela: '<rect x="2.5" y="4" width="19" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>',
    passeio: '<path d="M12 2 6.5 10H9l-4 6h14l-4-6h2.5L12 2Z"/><path d="M12 16v6"/>',
    onibus: '<rect x="4" y="3" width="16" height="15" rx="3"/><path d="M4 11h16M7 18v3M17 18v3"/><path d="M8 14.5h.01M16 14.5h.01"/>',
    remedio: '<path d="m10.5 20.5-7-7a4.95 4.95 0 0 1 7-7l7 7a4.95 4.95 0 0 1-7 7Z"/><path d="m7 10 7 7"/>',
    pausa: '<path d="M4 18v-5a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v5"/><path d="M2.5 18h19M5 18v2M19 18v2"/><path d="M7 10V7a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v3"/>',
    casa: '<path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
    lua: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5Z"/>',
    estrela: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3Z"/>',
  };
  const desenho = (id, size = 24) => (DESENHOS[id] ? svgIcon(DESENHOS[id], size) : '');
  // Figura da atividade: a imagem enviada pela pessoa, senão o ícone escolhido, senão um ícone neutro.
  const figura = (a, cls = '') => a.imagem
    ? `<span class="mr-fig mr-fig--img ${cls}" aria-hidden="true"><img src="${esc(a.imagem)}" alt="" loading="lazy" /></span>`
    : `<span class="mr-fig ${cls}" aria-hidden="true">${desenho(a.icone || 'estrela')}</span>`;
  const barra = (p, rotulo) => `<div class="mr-bar" role="progressbar" aria-valuemin="0" aria-valuemax="${p.total}" aria-valuenow="${p.feitas}" aria-valuetext="${p.feitas} de ${p.total} atividades feitas" aria-label="${esc(rotulo)}"><i style="width:${p.percentual}%"></i></div>`;

  // ---------- estado e API ----------
  let disponivel = true;
  let lista = [];
  let atual = null;      // rotina aberta (com atividades)
  let formAberto = null; // edição: null | 'nova' | id da atividade em edição
  let rascunhoImagem;    // imagem escolhida no formulário (undefined = não mexeu)

  async function chamar(fn, okMsg) {
    try { const r = await fn(); if (okMsg) anunciar(okMsg); return r; }
    catch (e) { erroGeral(e.message || 'Não foi possível concluir agora. Tente de novo.'); return undefined; }
  }
  function erroGeral(msg) {
    const box = $('#mr-erro');
    if (box) { box.hidden = false; box.textContent = msg; box.focus(); } else showDemoToast(msg, 'error');
  }
  async function carregarLista() {
    try { disponivel = (await api.get('/rotinas/status')).available !== false; } catch (_) { disponivel = true; }
    if (!disponivel) { lista = []; return; }
    const r = await api.get('/rotinas');
    lista = r.rotinas || [];
  }
  const aviso = () => (disponivel ? '' : `<p class="mr-notice" role="status">${ic('alertCircle')}<span>A Minha Rotina ainda não está habilitada neste servidor. Você pode ver os modelos, mas ainda não dá para salvar rotinas.</span></p>`);
  const erroBox = '<p class="mr-erro" id="mr-erro" role="alert" tabindex="-1" hidden></p>';
  const focarTitulo = () => { const h = $('#mr-root h1'); if (h) h.focus({ preventScroll: false }); };

  // ---------- roteamento ----------
  async function rotear() {
    const h = decodeURIComponent(location.hash.replace(/^#/, ''));
    const m = h.match(/^rotina\/(\d+)(\/editar)?$/);
    formAberto = null; rascunhoImagem = undefined;
    try {
      if (m) {
        atual = await api.get(`/rotinas/${m[1]}`);
        if (m[2]) telaEditar(); else telaFazer();
      } else if (h === 'nova') {
        await carregarLista(); telaNova();
      } else {
        await carregarLista(); telaLista();
      }
    } catch (e) {
      root.innerHTML = `<div class="mr-vazio"><h1 tabindex="-1">Não foi possível abrir</h1><p>${esc(e.status === 404 ? 'Esta rotina não existe ou não é da sua conta.' : (e.message || 'Tente de novo em instantes.'))}</p><a class="btn btn-primary" href="#">${ic('arrowLeft')} Minhas rotinas</a></div>`;
    }
    window.scrollTo(0, 0);
    focarTitulo();
  }
  window.addEventListener('hashchange', rotear);

  // ---------- tela: lista + modelos ----------
  function cartaoRotina(r) {
    const p = r.progresso;
    return `<li class="mr-card">
      <span class="mr-chip">${esc(periodoNome(r.periodo))}</span>
      <h3><a href="#rotina/${r.id}">${esc(r.titulo)}</a></h3>
      ${p.total ? `${barra(p, `Progresso de ${r.titulo}`)}<p class="mr-card-meta">${p.feitas === p.total ? `${ic('checkCircle')} Todas as ${p.total} feitas` : `${p.feitas} de ${plural(p.total, 'atividade feita', 'atividades feitas')}`}</p>`
        : '<p class="mr-card-meta">Ainda sem atividades</p>'}
      <div class="mr-card-actions">
        <a class="btn btn-primary btn-sm" href="#rotina/${r.id}" aria-label="Abrir ${esc(r.titulo)}">Abrir</a>
        <a class="btn btn-ghost btn-sm" href="#rotina/${r.id}/editar" aria-label="Editar ${esc(r.titulo)}">${ic('pencil')} Editar</a>
        <button class="btn btn-ghost btn-sm" type="button" data-duplicar="${r.id}" aria-label="Duplicar ${esc(r.titulo)}">Duplicar</button>
      </div>
    </li>`;
  }
  function cartaoModelo(m) {
    const ini = m.atividades[0].horario, fim = m.atividades[m.atividades.length - 1].horario;
    return `<li class="mr-model">
      <div class="mr-model-icons" aria-hidden="true">${m.atividades.map((a) => `<span>${desenho(a.icone, 20)}</span>`).join('')}</div>
      <h3>${esc(m.titulo)}</h3>
      <p class="mr-card-meta">${m.atividades.length} atividades · ${ini} a ${fim}</p>
      <details class="mr-model-list"><summary>Ver as atividades</summary><ol>${m.atividades.map((a) => `<li><time>${a.horario}</time> ${esc(a.titulo)}</li>`).join('')}</ol></details>
      <button class="btn btn-sm" type="button" data-modelo="${m.id}" ${disponivel ? '' : 'disabled'}>${ic('plus')} Usar este modelo</button>
    </li>`;
  }
  function telaLista() {
    root.innerHTML = `
      <header class="pg-hero pg-hero--compact mr-hero">
        <div class="pg-copy"><span class="eyebrow">Organização e rotina</span><h1 tabindex="-1">Minha <em>Rotina</em></h1>
          <p>Monte a sequência do seu dia em cartões: o que fazer, em que ordem e a que horas. Marque o que já fez e veja quanto falta.</p></div>
        <div class="pg-side"><a class="btn btn-primary" href="#nova" ${disponivel ? '' : 'aria-disabled="true" tabindex="-1"'}>${ic('plus')} Nova rotina</a></div>
      </header>
      ${aviso()}${erroBox}
      <section class="mr-sec" aria-labelledby="mr-h-minhas">
        <div class="mr-sec-head"><h2 id="mr-h-minhas">Minhas rotinas</h2>${lista.length ? `<span class="mr-count">${lista.length} de ${R.LIMITES.rotinas}</span>` : ''}</div>
        ${lista.length ? `<ul class="mr-grid" role="list">${lista.map(cartaoRotina).join('')}</ul>`
          : `<div class="mr-vazio mr-vazio--sm"><p>Você ainda não tem rotinas salvas. Comece com um modelo abaixo ou crie uma do zero.</p></div>`}
      </section>
      <section class="mr-sec" aria-labelledby="mr-h-modelos">
        <div class="mr-sec-head"><h2 id="mr-h-modelos">Modelos prontos</h2></div>
        <p class="mr-sec-note">Um ponto de partida: o modelo vira uma rotina sua, e você pode mudar nomes, horários, ícones e a ordem.</p>
        <ul class="mr-grid mr-grid--models" role="list">${R.MODELOS.map(cartaoModelo).join('')}</ul>
      </section>
      <p class="mr-privacy">${ic('lock')} <span>Suas rotinas ficam ${DEMO_MODE ? 'salvas só neste navegador (modo demonstração)' : 'salvas na sua conta'} e só você vê. Elas aparecem em "Meus dados", nas Configurações.</span></p>`;
    root.querySelectorAll('[data-modelo]').forEach((b) => { b.onclick = () => criar({ modelo: b.dataset.modelo }, b); });
    root.querySelectorAll('[data-duplicar]').forEach((b) => { b.onclick = () => criar({ copiarDe: Number(b.dataset.duplicar) }, b); });
  }
  async function criar(corpo, botao) {
    if (botao) botao.disabled = true;
    const r = await chamar(() => api.post('/rotinas', corpo));
    if (botao) botao.disabled = false;
    if (r) { showDemoToast(corpo.copiarDe ? 'Cópia criada.' : 'Rotina criada.'); location.hash = corpo.modelo || corpo.copiarDe ? `rotina/${r.id}` : `rotina/${r.id}/editar`; }
  }

  // ---------- tela: nova rotina ----------
  const opcoesPeriodo = (sel) => R.PERIODOS.map((p) => `<option value="${p.id}" ${p.id === sel ? 'selected' : ''}>${esc(p.nome)}</option>`).join('');
  function telaNova() {
    root.innerHTML = `
      <a class="mr-back" href="#">${ic('arrowLeft')} Minhas rotinas</a>
      <header class="mr-head"><h1 tabindex="-1">Nova rotina</h1><p>Dê um nome e escolha o momento do dia. Depois você acrescenta as atividades.</p></header>
      ${aviso()}${erroBox}
      <form class="mr-panel mr-form" id="mr-form-nova" novalidate>
        <div><label class="label" for="mr-titulo">Nome da rotina</label>
          <input class="input" id="mr-titulo" maxlength="${R.LIMITES.titulo}" required autocomplete="off" placeholder="Ex.: Manhã de sábado" /></div>
        <div><label class="label" for="mr-periodo">Momento do dia</label><select class="input" id="mr-periodo">${opcoesPeriodo('manha')}</select></div>
        <div class="mr-form-actions"><button class="btn btn-primary" type="submit" ${disponivel ? '' : 'disabled'}>Criar e adicionar atividades</button><a class="btn btn-ghost" href="#">Cancelar</a></div>
      </form>`;
    $('#mr-form-nova').onsubmit = (e) => {
      e.preventDefault();
      const v = R.validarRotina({ titulo: $('#mr-titulo').value, periodo: $('#mr-periodo').value });
      if (v.erro) return erroGeral(v.erro);
      criar(v.valor, e.submitter);
    };
  }

  // ---------- tela: fazer a rotina ----------
  function telaFazer() {
    const r = atual, p = r.progresso, prox = r.atividades.find((a) => !a.concluida);
    const tudo = p.total > 0 && p.feitas === p.total;
    root.innerHTML = `
      <a class="mr-back" href="#">${ic('arrowLeft')} Minhas rotinas</a>
      <header class="mr-head mr-head--row">
        <div><span class="eyebrow">${esc(periodoNome(r.periodo))}</span><h1 tabindex="-1">${esc(r.titulo)}</h1></div>
        <div class="mr-tools" role="group" aria-label="Ações da rotina">
          <a class="btn btn-ghost btn-sm" href="#rotina/${r.id}/editar">${ic('pencil')} Editar</a>
          <button class="btn btn-ghost btn-sm" type="button" id="mr-recomecar" ${p.feitas ? '' : 'disabled'}>${ic('rotate')} Recomeçar</button>
          <button class="btn btn-ghost btn-sm" type="button" id="mr-duplicar">Duplicar</button>
        </div>
      </header>
      ${erroBox}
      ${p.total ? `<div class="mr-progress">${barra(p, 'Progresso da rotina')}<p><b>${p.feitas}</b> de ${plural(p.total, 'atividade feita', 'atividades feitas')}${tudo ? '' : prox ? ` · agora: <b>${esc(prox.titulo)}</b>` : ''}</p></div>` : ''}
      ${tudo ? `<div class="mr-done" role="status">${ic('checkCircle')}<div><strong>Rotina concluída</strong><p>Você fez todas as ${p.total} atividades. Para fazer de novo outro dia, use <b>Recomeçar</b>.</p></div></div>` : ''}
      ${p.total ? `<ol class="mr-steps" aria-label="Atividades em sequência">${r.atividades.map((a, i) => passo(a, i, prox)).join('')}</ol>`
        : `<div class="mr-vazio"><p>Esta rotina ainda não tem atividades.</p><a class="btn btn-primary" href="#rotina/${r.id}/editar">${ic('plus')} Adicionar atividades</a></div>`}`;
    root.querySelectorAll('[data-feita]').forEach((b) => { b.onclick = () => marcar(Number(b.dataset.feita), b.getAttribute('aria-pressed') !== 'true'); });
    $('#mr-recomecar').onclick = recomecar;
    $('#mr-duplicar').onclick = (e) => criar({ copiarDe: r.id }, e.currentTarget);
  }
  function passo(a, i, prox) {
    const agora = prox && prox.id === a.id;
    return `<li class="mr-step ${a.concluida ? 'is-done' : ''} ${agora ? 'is-now' : ''}">
      <span class="mr-step-n" aria-hidden="true">${a.concluida ? ic('checkCircle') : i + 1}</span>
      ${figura(a)}
      <div class="mr-step-body">
        <p class="mr-step-top">${a.horario ? `<time>${esc(a.horario)}</time>` : ''}${agora ? '<span class="mr-tag">Agora</span>' : ''}${a.concluida ? '<span class="mr-tag mr-tag--ok">Feita</span>' : ''}</p>
        <h3>${esc(a.titulo)}</h3>
        ${a.descricao ? `<p class="mr-step-desc">${esc(a.descricao)}</p>` : ''}
      </div>
      <button class="mr-check" type="button" data-feita="${a.id}" aria-pressed="${a.concluida}" aria-label="${esc(a.titulo)}: ${a.concluida ? 'feita. Desmarcar' : 'marcar como feita'}">
        <span class="mr-check-box" aria-hidden="true">${a.concluida ? ic('checkCircle') : ''}</span><span class="mr-check-t">${a.concluida ? 'Feita' : 'Marcar como feita'}</span>
      </button>
    </li>`;
  }
  async function marcar(id, concluida) {
    const r = await chamar(() => api.put(`/rotinas/${atual.id}/atividades/${id}/concluida`, { concluida }));
    if (!r) return;
    atual = r; telaFazer();
    const a = r.atividades.find((x) => x.id === id), p = r.progresso;
    anunciar(`${a.titulo}: ${concluida ? 'feita' : 'desmarcada'}. ${p.feitas} de ${p.total} feitas.${p.feitas === p.total ? ' Rotina concluída.' : ''}`);
    const b = root.querySelector(`[data-feita="${id}"]`); if (b) b.focus();
  }
  async function recomecar() {
    const ok = await confirmConectTea({ title: 'Recomeçar a rotina?', message: 'Todas as atividades voltam a ficar sem marcação. Nada é apagado.', confirmText: 'Recomeçar', icon: ic('rotate') });
    if (!ok) return;
    const r = await chamar(() => api.post(`/rotinas/${atual.id}/recomecar`), 'Rotina recomeçada. Nenhuma atividade marcada.');
    if (r) { atual = r; telaFazer(); focarTitulo(); }
  }

  // ---------- tela: editar ----------
  function telaEditar() {
    const r = atual, n = r.atividades.length;
    root.innerHTML = `
      <a class="mr-back" href="#rotina/${r.id}">${ic('arrowLeft')} Voltar para a rotina</a>
      <header class="mr-head"><span class="eyebrow">Editar</span><h1 tabindex="-1">${esc(r.titulo)}</h1></header>
      ${erroBox}
      <form class="mr-panel mr-form mr-form--row" id="mr-form-rotina" novalidate aria-label="Nome e momento do dia">
        <div><label class="label" for="mr-titulo">Nome da rotina</label><input class="input" id="mr-titulo" maxlength="${R.LIMITES.titulo}" value="${esc(r.titulo)}" autocomplete="off" required /></div>
        <div><label class="label" for="mr-periodo">Momento do dia</label><select class="input" id="mr-periodo">${opcoesPeriodo(r.periodo)}</select></div>
        <div class="mr-form-actions"><button class="btn" type="submit">Salvar nome</button></div>
      </form>
      <section class="mr-sec" aria-labelledby="mr-h-ativ">
        <div class="mr-sec-head"><h2 id="mr-h-ativ">Atividades</h2><span class="mr-count">${n} de ${R.LIMITES.atividades}</span></div>
        <p class="mr-sec-note">Use <b>Subir</b> e <b>Descer</b> para mudar a ordem${n > 1 ? ', ou organize tudo de uma vez pelo horário' : ''}.</p>
        <div class="mr-tools">
          <button class="btn btn-primary btn-sm" type="button" id="mr-add" ${n >= R.LIMITES.atividades ? 'disabled' : ''}>${ic('plus')} Adicionar atividade</button>
          ${n > 1 ? `<button class="btn btn-ghost btn-sm" type="button" id="mr-ordenar">${ic('clock')} Ordenar pelo horário</button>` : ''}
        </div>
        <div id="mr-form-slot-nova"></div>
        ${n ? `<ol class="mr-edit-list">${r.atividades.map((a, i) => itemEdicao(a, i, n)).join('')}</ol>` : '<div class="mr-vazio mr-vazio--sm"><p>Nenhuma atividade ainda. Use <b>Adicionar atividade</b>.</p></div>'}
      </section>
      <section class="mr-sec mr-danger" aria-labelledby="mr-h-excluir">
        <h2 id="mr-h-excluir">Excluir rotina</h2>
        <p class="mr-sec-note">Apaga esta rotina e todas as atividades dela. Não dá para desfazer.</p>
        <button class="btn btn-danger btn-sm" type="button" id="mr-excluir">${ic('trash')} Excluir esta rotina</button>
      </section>`;
    $('#mr-form-rotina').onsubmit = salvarRotina;
    $('#mr-add').onclick = () => abrirForm('nova');
    const ord = $('#mr-ordenar'); if (ord) ord.onclick = ordenarPorHorario;
    $('#mr-excluir').onclick = excluirRotina;
    root.querySelectorAll('[data-mover]').forEach((b) => { b.onclick = () => mover(Number(b.dataset.id), Number(b.dataset.mover), b.dataset.mover === '-1' ? 'subir' : 'descer'); });
    root.querySelectorAll('[data-editar]').forEach((b) => { b.onclick = () => abrirForm(Number(b.dataset.editar)); });
    root.querySelectorAll('[data-remover]').forEach((b) => { b.onclick = () => removerAtividade(Number(b.dataset.remover)); });
  }
  function itemEdicao(a, i, n) {
    const t = esc(a.titulo);
    return `<li class="mr-edit" data-item="${a.id}">
      <span class="mr-step-n" aria-hidden="true">${i + 1}</span>${figura(a, 'mr-fig--sm')}
      <div class="mr-edit-body"><strong>${t}</strong><span>${a.horario ? esc(a.horario) : 'Sem horário'}${a.descricao ? ` · ${esc(a.descricao)}` : ''}</span></div>
      <div class="mr-edit-actions">
        <button class="btn btn-ghost btn-sm" type="button" data-mover="-1" data-id="${a.id}" data-sobe="${a.id}" ${i === 0 ? 'disabled' : ''} aria-label="Subir ${t}">Subir</button>
        <button class="btn btn-ghost btn-sm" type="button" data-mover="1" data-id="${a.id}" data-desce="${a.id}" ${i === n - 1 ? 'disabled' : ''} aria-label="Descer ${t}">Descer</button>
        <button class="btn btn-ghost btn-sm" type="button" data-editar="${a.id}" aria-label="Editar ${t}">${ic('pencil')}<span>Editar</span></button>
        <button class="btn btn-ghost btn-sm mr-del" type="button" data-remover="${a.id}" aria-label="Excluir ${t}">${ic('trash')}<span>Excluir</span></button>
      </div>
      <div class="mr-form-slot" id="mr-form-slot-${a.id}"></div>
    </li>`;
  }

  // Formulário da atividade (o mesmo para adicionar e editar).
  function abrirForm(alvo) {
    fecharForm();
    formAberto = alvo; rascunhoImagem = undefined;
    const a = alvo === 'nova' ? { titulo: '', descricao: '', horario: '', icone: 'estrela', imagem: '' } : atual.atividades.find((x) => x.id === alvo);
    const slot = $(alvo === 'nova' ? '#mr-form-slot-nova' : `#mr-form-slot-${alvo}`);
    slot.innerHTML = `
      <form class="mr-panel mr-form mr-step-form" id="mr-form-ativ" novalidate aria-labelledby="mr-h-form">
        <h3 id="mr-h-form" tabindex="-1">${alvo === 'nova' ? 'Nova atividade' : `Editar “${esc(a.titulo)}”`}</h3>
        <p class="mr-erro" id="mr-erro-form" role="alert" hidden></p>
        <div class="mr-form-grid">
          <div class="mr-span2"><label class="label" for="mr-a-titulo">Nome da atividade <span class="mr-req">(obrigatório)</span></label>
            <input class="input" id="mr-a-titulo" maxlength="${R.LIMITES.tituloAtividade}" value="${esc(a.titulo)}" autocomplete="off" required placeholder="Ex.: Escovar os dentes" /></div>
          <div><label class="label" for="mr-a-hora">Horário <span class="mr-req">(opcional)</span></label>
            <input class="input" id="mr-a-hora" type="time" value="${esc(a.horario)}" /></div>
          <div class="mr-span2"><label class="label" for="mr-a-desc">Descrição <span class="mr-req">(opcional)</span></label>
            <textarea class="input" id="mr-a-desc" rows="2" maxlength="${R.LIMITES.descricao}" placeholder="Um lembrete curto, se ajudar.">${esc(a.descricao)}</textarea></div>
        </div>
        <fieldset class="mr-icons"><legend class="label">Ícone</legend>
          <div class="mr-icons-grid">${R.ICONES.map((o) => `<label class="mr-ico" title="${esc(o.nome)}"><input type="radio" name="mr-icone" value="${o.id}" ${o.id === (a.icone || 'estrela') ? 'checked' : ''} /><span>${desenho(o.id, 22)}<small>${esc(o.nome)}</small></span></label>`).join('')}</div>
        </fieldset>
        <div class="mr-img">
          <span class="label" id="mr-img-l">Imagem <span class="mr-req">(opcional; aparece no lugar do ícone)</span></span>
          <div class="mr-img-row">
            <span class="mr-img-prev" id="mr-img-prev">${a.imagem ? `<img src="${esc(a.imagem)}" alt="Imagem atual da atividade" />` : '<small>Nenhuma</small>'}</span>
            <label class="btn btn-ghost btn-sm mr-file">${ic('camera')} Escolher imagem<input type="file" id="mr-a-img" accept="image/png,image/jpeg,image/webp" aria-describedby="mr-img-l" /></label>
            <button class="btn btn-ghost btn-sm" type="button" id="mr-img-tirar" ${a.imagem ? '' : 'hidden'}>Remover imagem</button>
          </div>
          <small class="mr-hint">Use fotos ou desenhos seus. Evite imagens com rostos ou dados de outras pessoas.</small>
        </div>
        <div class="mr-form-actions"><button class="btn btn-primary" type="submit">${alvo === 'nova' ? 'Adicionar' : 'Salvar alterações'}</button><button class="btn btn-ghost" type="button" id="mr-form-cancelar">Cancelar</button></div>
      </form>`;
    const f = $('#mr-form-ativ');
    f.onsubmit = salvarAtividade;
    $('#mr-form-cancelar').onclick = () => { const volta = alvo === 'nova' ? '#mr-add' : `[data-editar="${alvo}"]`; fecharForm(); const b = $(volta); if (b) b.focus(); };
    f.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.preventDefault(); $('#mr-form-cancelar').click(); } });
    $('#mr-a-img').onchange = escolherImagem;
    $('#mr-img-tirar').onclick = () => { rascunhoImagem = ''; $('#mr-img-prev').innerHTML = '<small>Nenhuma</small>'; $('#mr-img-tirar').hidden = true; anunciar('Imagem removida. Salve para confirmar.'); };
    $('#mr-a-titulo').focus();
  }
  function fecharForm() { root.querySelectorAll('.mr-form-slot, #mr-form-slot-nova').forEach((s) => { s.innerHTML = ''; }); formAberto = null; }
  async function escolherImagem(e) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const erro = $('#mr-erro-form');
    try {
      if (!/^image\/(png|jpeg|webp)$/.test(file.type)) throw new Error('Escolha uma imagem PNG, JPEG ou WEBP.');
      let url = await resizeImageFile(file, 320, 0.8);
      if (url.length > R.LIMITES.imagem) url = await resizeImageFile(file, 200, 0.7);
      if (url.length > R.LIMITES.imagem) throw new Error('A imagem é grande demais. Escolha uma imagem menor.');
      rascunhoImagem = url;
      $('#mr-img-prev').innerHTML = `<img src="${url}" alt="Imagem escolhida para a atividade" />`;
      $('#mr-img-tirar').hidden = false; erro.hidden = true;
      anunciar('Imagem escolhida. Salve para confirmar.');
    } catch (err) { erro.hidden = false; erro.textContent = err.message; }
    e.target.value = '';
  }
  async function salvarAtividade(e) {
    e.preventDefault();
    const dados = { titulo: $('#mr-a-titulo').value, descricao: $('#mr-a-desc').value, horario: $('#mr-a-hora').value, icone: (root.querySelector('input[name="mr-icone"]:checked') || {}).value || '' };
    if (rascunhoImagem !== undefined) dados.imagem = rascunhoImagem;
    const v = R.validarAtividade(dados, { parcial: formAberto !== 'nova' });
    const erro = $('#mr-erro-form');
    if (v.erro) { erro.hidden = false; erro.textContent = v.erro; $('#mr-a-titulo').focus(); return; }
    const btn = e.submitter; if (btn) btn.disabled = true;
    const nova = formAberto === 'nova', alvo = formAberto;
    let r;
    try { r = nova ? await api.post(`/rotinas/${atual.id}/atividades`, dados) : await api.put(`/rotinas/${atual.id}/atividades/${alvo}`, dados); }
    catch (err) { erro.hidden = false; erro.textContent = err.message || 'Não foi possível salvar.'; if (btn) btn.disabled = false; return; }
    atual = r; telaEditar();
    anunciar(nova ? `Atividade “${v.valor.titulo}” adicionada.` : 'Atividade salva.');
    const foco = nova ? $('#mr-add') : $(`[data-editar="${alvo}"]`);
    if (foco) foco.focus();
  }
  async function salvarRotina(e) {
    e.preventDefault();
    const v = R.validarRotina({ titulo: $('#mr-titulo').value, periodo: $('#mr-periodo').value });
    if (v.erro) return erroGeral(v.erro);
    const r = await chamar(() => api.put(`/rotinas/${atual.id}`, v.valor), 'Nome da rotina salvo.');
    if (r) { atual = r; $('#mr-root h1').textContent = r.titulo; showDemoToast('Rotina salva.'); }
  }
  async function mover(id, delta, acao) {
    const ids = atual.atividades.map((a) => a.id), i = ids.indexOf(id), j = i + delta;
    if (j < 0 || j >= ids.length) return;
    [ids[i], ids[j]] = [ids[j], ids[i]];
    const r = await chamar(() => api.put(`/rotinas/${atual.id}/ordem`, { ids }));
    if (!r) return;
    atual = r; telaEditar();
    const a = r.atividades.find((x) => x.id === id);
    anunciar(`${a.titulo} agora é a atividade ${j + 1} de ${ids.length}.`);
    // Mantém o foco no mesmo botão; se ele ficou desabilitado (chegou à ponta), vai para o outro.
    const b = root.querySelector(`[data-${acao === 'subir' ? 'sobe' : 'desce'}="${id}"]`);
    const outro = root.querySelector(`[data-${acao === 'subir' ? 'desce' : 'sobe'}="${id}"]`);
    (b && !b.disabled ? b : outro).focus();
  }
  async function ordenarPorHorario() {
    const semHora = 24 * 60;
    const min = (h) => (h ? Number(h.slice(0, 2)) * 60 + Number(h.slice(3)) : semHora);
    const ids = atual.atividades.map((a, i) => ({ a, i })).sort((x, y) => min(x.a.horario) - min(y.a.horario) || x.i - y.i).map((x) => x.a.id);
    const r = await chamar(() => api.put(`/rotinas/${atual.id}/ordem`, { ids }), 'Atividades organizadas pelo horário. As sem horário ficaram no fim.');
    if (r) { atual = r; telaEditar(); const b = $('#mr-ordenar'); if (b) b.focus(); }
  }
  async function removerAtividade(id) {
    const a = atual.atividades.find((x) => x.id === id);
    const ok = await confirmConectTea({ title: 'Excluir atividade?', message: `“${a.titulo}” sai desta rotina.`, confirmText: 'Excluir', danger: true });
    if (!ok) return;
    const r = await chamar(() => api.delete(`/rotinas/${atual.id}/atividades/${id}`), `Atividade “${a.titulo}” excluída.`);
    if (r) { atual = r; telaEditar(); $('#mr-add').focus(); }
  }
  async function excluirRotina() {
    const ok = await confirmConectTea({ title: 'Excluir esta rotina?', message: `“${atual.titulo}” e todas as atividades dela serão apagadas. Não dá para desfazer.`, confirmText: 'Excluir rotina', danger: true });
    if (!ok) return;
    const r = await chamar(() => api.delete(`/rotinas/${atual.id}`));
    if (r !== undefined) { showDemoToast('Rotina excluída.'); location.hash = ''; }
  }

  await rotear();
})();
