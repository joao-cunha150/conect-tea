/* =====================================================================
   Comunicador visual (comunicador.html) — montar mensagens com cartões, ouvir e mostrar em tela cheia.
   · Cartões prontos por categoria (js/comunicador-dados.js) + cartões próprios (texto com símbolo ou imagem).
   · Toque em um cartão para colocá-lo na mensagem; a mensagem pode ser reordenada, ouvida (voz do aparelho)
     e mostrada em tela cheia. Frases podem ser guardadas para usar de novo.
   · Personalizar: esconder cartões prontos que a pessoa não usa, criar/editar/ordenar os próprios, velocidade da voz.
   Tudo é salvo na conta (/api/comunicador). Não há um "jeito certo" de se comunicar: a pessoa monta o seu.
   ===================================================================== */
(async function () {
  const user = await requireAuth();
  if (!user) return;
  renderTopNav(user, 'comunicador');
  try { if (typeof ConectMe !== 'undefined') ConectMe.logTool('comunicador'); } catch (_) { /* só registra uso */ }

  const CC = ConectComunicador, SB = ConectSimbolos, CT = ConectConteudo, esc = CT.esc;
  const $ = (s, r = document) => r.querySelector(s);
  const root = $('#cm-root'), live = $('#cx-live');
  const avisar = (t) => CT.anunciar(live, t);
  const CHAVE_TOQUE = 'conectTea:comunicadorFalarAoTocar';

  let disponivel = true, cartoes = [], prefs = { escondidos: [], frases: [], velocidade: 1 };
  let cat = CC.CATEGORIAS[0].id, mensagem = [], personalizar = false, editandoId = null, imagemRascunho;
  let falarAoTocar = (() => { try { return localStorage.getItem(CHAVE_TOQUE) === '1'; } catch (_) { return false; } })();

  async function carregar() {
    try {
      const r = await api.get('/comunicador');
      disponivel = r.available !== false; cartoes = r.cartoes || []; prefs = r.preferencias || prefs;
    } catch (e) { disponivel = false; }
  }
  const todos = () => [...CC.PRONTOS, ...cartoes];
  const porId = (id) => todos().find((c) => String(c.id) === String(id));
  const escondido = (c) => c.pronto && prefs.escondidos.includes(c.id);
  const daCategoria = (id) => [
    ...CC.PRONTOS.filter((c) => c.categoria === id && (personalizar || !escondido(c))),
    ...cartoes.filter((c) => c.categoria === id).sort((a, b) => a.posicao - b.posicao),
  ];
  const figura = (c, n = 34) => (c.imagem ? `<img src="${esc(c.imagem)}" alt="" loading="lazy">` : SB.svg(c.simbolo || 'estrela', n));
  const corDe = (id) => (CC.categoria(id) || {}).cor || '#888';
  const textoMensagem = () => CC.frase(mensagem);

  async function salvar(fn, ok) {
    if (!disponivel) { showDemoToast('Ainda não dá para salvar neste servidor; os cartões prontos funcionam normalmente.', 'error'); return null; }
    try { const r = await fn(); if (ok) avisar(ok); return r; }
    catch (e) { showDemoToast(e.message || 'Não foi possível salvar agora.', 'error'); return null; }
  }
  const aplicar = (r) => { if (r && r.cartoes) { cartoes = r.cartoes; prefs = r.preferencias; } };

  // ---------- tela ----------
  function render() {
    root.innerHTML = `
      <header class="pg-hero pg-hero--compact cx-hero">
        <div class="pg-copy">
          <span class="eyebrow">Comunicador visual</span>
          <h1 tabindex="-1">Monte sua <em>mensagem</em></h1>
          <p>Toque nos cartões para montar o que quer dizer. Depois, ouça em voz alta ou mostre em tela cheia. Cada pessoa se comunica de um jeito: esconda o que não usa e crie seus próprios cartões.</p>
        </div>
      </header>
      ${disponivel ? '' : `<p class="mr-notice" role="status">${ICONS.alertCircle}<span>O Comunicador ainda não pode salvar neste servidor. Os cartões prontos funcionam; cartões próprios e frases salvas ficam indisponíveis.</span></p>`}
      <section class="cm-msg" aria-labelledby="cm-msg-t">
        <div class="cm-msg-h"><h2 id="cm-msg-t" class="cm-msg-label">${ICONS.messageSquare}<span>Sua mensagem</span></h2><span class="cm-msg-n" id="cm-msg-n" aria-hidden="true"></span></div>
        <ol class="cm-faixa" id="cm-faixa" aria-label="Cartões da mensagem"></ol>
        <p class="cm-texto" id="cm-texto" aria-live="off"></p>
        <div class="cm-msg-acoes">
          <button type="button" class="btn btn-primary" id="cm-falar">${ICONS.volumeUp}<span>Ouvir</span></button>
          <button type="button" class="btn btn-ghost" id="cm-tela">${ICONS.eye}<span>Tela cheia</span></button>
          <button type="button" class="btn btn-ghost" id="cm-salvar-frase">${ICONS.starFilled}<span>Guardar frase</span></button>
          <span class="cm-msg-sep" aria-hidden="true"></span>
          <button type="button" class="btn btn-ghost cm-limpar" id="cm-limpar">${ICONS.x}<span>Limpar</span></button>
        </div>
      </section>
      <h2 class="cm-step" id="cm-cats-t"><span aria-hidden="true">1</span>Escolha uma categoria</h2>
      <div class="cx-seg cm-cats" role="group" aria-labelledby="cm-cats-t">
        ${CC.CATEGORIAS.map((c) => { const p = CC.PRONTOS.find((x) => x.categoria === c.id); return `<button type="button" data-cat="${c.id}" aria-pressed="${c.id === cat}" style="--c:${c.cor}"><span class="cm-cat-fig" aria-hidden="true">${SB.svg((p && p.simbolo) || 'estrela', 22)}</span><span>${esc(c.nome)}</span></button>`; }).join('')}
      </div>
      <div class="cm-barra">
        <label class="cm-opt"><input type="checkbox" id="cm-toque" ${falarAoTocar ? 'checked' : ''}> Ler cada cartão ao tocar</label>
        <button type="button" class="btn btn-ghost btn-sm" id="cm-personalizar" aria-pressed="${personalizar}">${ICONS.pencil}<span>${personalizar ? 'Concluir personalização' : 'Personalizar'}</span></button>
      </div>
      <h2 class="cm-step" id="cm-grade-t"><span aria-hidden="true">2</span><b id="cm-grade-nome"></b></h2>
      <ul class="cm-grade" id="cm-grade" aria-labelledby="cm-grade-t"></ul>
      <div id="cm-editor"></div>
      <section class="cx-sec" aria-labelledby="cm-frases-t"><h2 id="cm-frases-t">Frases guardadas</h2><ul class="cm-frases" id="cm-frases"></ul></section>
      <aside class="cx-aviso">${ICONS.alertCircle}<p>Os cartões são sugestões. Use os que fazem sentido para você e do jeito que preferir — tocar, apontar, mostrar a tela ou ouvir. A leitura em voz alta usa a voz do seu aparelho e depende do navegador. Seus cartões ficam salvos na sua conta.</p></aside>
      <dialog class="cm-dialog" id="cm-dialog" aria-labelledby="cm-dialog-t">
        <h2 id="cm-dialog-t" class="sr-only">Mensagem em tela cheia</h2>
        <div class="cm-dialog-figs" id="cm-dialog-figs" aria-hidden="true"></div>
        <p class="cm-dialog-txt" id="cm-dialog-txt"></p>
        <button type="button" class="btn btn-primary" id="cm-dialog-fechar">${ICONS.x}<span>Fechar</span></button>
      </dialog>`;
    ligar();
    pintarFaixa(); pintarGrade(); pintarEditor(); pintarFrases();
  }

  function pintarFaixa() {
    const ol = $('#cm-faixa');
    ol.innerHTML = mensagem.length ? mensagem.map((c, i) => `
      <li class="cm-chip" style="--c:${corDe(c.categoria)}">
        <span class="cm-chip-fig" aria-hidden="true">${figura(c, 24)}</span><span class="cm-chip-t">${esc(c.texto)}</span>
        <span class="cm-chip-acoes">
          <button type="button" data-mover="${i}" data-dir="-1" aria-label="Mover “${esc(c.texto)}” para a esquerda"${i === 0 ? ' disabled' : ''}>${ICONS.chevronLeft}</button>
          <button type="button" data-mover="${i}" data-dir="1" aria-label="Mover “${esc(c.texto)}” para a direita"${i === mensagem.length - 1 ? ' disabled' : ''}>${ICONS.chevronRight}</button>
          <button type="button" data-tirar="${i}" aria-label="Tirar “${esc(c.texto)}” da mensagem">${ICONS.x}</button>
        </span>
      </li>`).join('') : '<li class="cm-vazia">Sua mensagem aparece aqui. Toque nos cartões abaixo.</li>';
    $('#cm-texto').textContent = textoMensagem();
    for (const id of ['cm-falar', 'cm-tela', 'cm-limpar', 'cm-salvar-frase']) $('#' + id).disabled = !mensagem.length;
    const nMsg = $('#cm-msg-n'); if (nMsg) nMsg.textContent = mensagem.length ? `${mensagem.length} ${mensagem.length === 1 ? 'cartão' : 'cartões'}` : '';
    if (!disponivel) $('#cm-salvar-frase').disabled = true;
    ol.querySelectorAll('[data-mover]').forEach((b) => {
      b.onclick = () => {
        const i = Number(b.dataset.mover), j = i + Number(b.dataset.dir);
        [mensagem[i], mensagem[j]] = [mensagem[j], mensagem[i]];
        pintarFaixa(); avisar(`“${mensagem[j].texto}” agora é o cartão ${j + 1} de ${mensagem.length}.`);
        const alvo = ol.querySelector(`[data-mover="${j}"][data-dir="${b.dataset.dir}"]`) || ol.querySelector(`[data-mover="${j}"]:not([disabled])`); if (alvo) alvo.focus();
      };
    });
    ol.querySelectorAll('[data-tirar]').forEach((b) => {
      b.onclick = () => {
        const [c] = mensagem.splice(Number(b.dataset.tirar), 1); pintarFaixa(); avisar(`“${c.texto}” saiu da mensagem.`);
        const prox = ol.querySelector('[data-tirar]') || $('#cm-grade button'); if (prox) prox.focus();
      };
    });
  }

  function pintarGrade() {
    const lista = daCategoria(cat);
    const g = $('#cm-grade');
    g.style.setProperty('--c', corDe(cat));
    const gNome = $('#cm-grade-nome'); if (gNome) { gNome.textContent = `Toque nos cartões de ${(CC.categoria(cat) || {}).nome || ''}`; gNome.parentNode.style.setProperty('--c', corDe(cat)); }
    const proprios = lista.filter((c) => !c.pronto);
    g.innerHTML = lista.map((c) => {
      const esc0 = escondido(c);
      const k = proprios.indexOf(c);
      return `<li class="cm-card${esc0 ? ' is-escondido' : ''}">
        <button type="button" class="cm-card-btn" data-add="${esc(c.id)}"${esc0 ? ' aria-describedby="cm-esc-dica"' : ''}><span class="cm-card-fig" aria-hidden="true">${figura(c)}</span><span class="cm-card-t">${esc(c.texto)}</span>${c.pronto ? '' : '<small>Meu cartão</small>'}</button>
        ${personalizar ? (c.pronto
          ? `<button type="button" class="cm-mini" data-ocultar="${esc(c.id)}" aria-pressed="${esc0}">${esc0 ? ICONS.eye : ICONS.eyeOff}<span>${esc0 ? 'Mostrar' : 'Esconder'}</span></button>`
          : `<span class="cm-mini-grupo">
              <button type="button" class="cm-mini" data-ordem="${esc(c.id)}" data-dir="-1" aria-label="Mover “${esc(c.texto)}” para trás"${k === 0 ? ' disabled' : ''}>${ICONS.chevronLeft}</button>
              <button type="button" class="cm-mini" data-ordem="${esc(c.id)}" data-dir="1" aria-label="Mover “${esc(c.texto)}” para a frente"${k === proprios.length - 1 ? ' disabled' : ''}>${ICONS.chevronRight}</button>
              <button type="button" class="cm-mini" data-editar="${esc(c.id)}" aria-label="Editar “${esc(c.texto)}”">${ICONS.pencil}</button>
              <button type="button" class="cm-mini cm-mini--perigo" data-excluir="${esc(c.id)}" aria-label="Excluir “${esc(c.texto)}”">${ICONS.trash}</button>
            </span>`) : ''}
      </li>`;
    }).join('') || `<li class="cx-vazio"><p>Nenhum cartão nesta categoria. ${personalizar ? 'Crie um abaixo.' : 'Use “Personalizar” para criar ou mostrar cartões.'}</p></li>`;
    if (personalizar) g.insertAdjacentHTML('beforeend', '<li class="sr-only" id="cm-esc-dica">Cartão escondido: só aparece no modo de personalização.</li>');
    g.querySelectorAll('[data-add]').forEach((b) => {
      b.onclick = () => {
        const c = porId(b.dataset.add); if (!c) return;
        if (mensagem.length >= CC.LIMITES.cartoesPorFrase) { showDemoToast(`A mensagem pode ter até ${CC.LIMITES.cartoesPorFrase} cartões.`, 'error'); return; }
        mensagem.push(c); pintarFaixa(); avisar(`“${c.texto}” na mensagem. ${mensagem.length} ${mensagem.length === 1 ? 'cartão' : 'cartões'}.`);
        if (falarAoTocar) CT.falar(c.texto, { velocidade: prefs.velocidade });
      };
    });
    g.querySelectorAll('[data-ocultar]').forEach((b) => {
      b.onclick = async () => {
        const id = b.dataset.ocultar, set = new Set(prefs.escondidos);
        if (set.has(id)) set.delete(id); else set.add(id);
        const r = await salvar(() => api.put('/comunicador/preferencias', { escondidos: [...set] }), set.has(id) ? 'Cartão escondido.' : 'Cartão visível de novo.');
        if (r) { aplicar(r); pintarGrade(); const n = $(`[data-ocultar="${id}"]`); if (n) n.focus(); }
      };
    });
    g.querySelectorAll('[data-ordem]').forEach((b) => {
      b.onclick = async () => {
        const ids = proprios.map((c) => c.id), i = ids.indexOf(b.dataset.ordem), j = i + Number(b.dataset.dir);
        [ids[i], ids[j]] = [ids[j], ids[i]];
        const r = await salvar(() => api.put('/comunicador/cartoes/ordem', { categoria: cat, ids }), 'Ordem alterada.');
        if (r) { aplicar(r); pintarGrade(); const n = $(`[data-ordem="${b.dataset.ordem}"][data-dir="${b.dataset.dir}"]:not([disabled])`) || $(`[data-editar="${b.dataset.ordem}"]`); if (n) n.focus(); }
      };
    });
    g.querySelectorAll('[data-editar]').forEach((b) => { b.onclick = () => { editandoId = b.dataset.editar; imagemRascunho = undefined; pintarEditor(); $('#cm-novo-t').focus(); }; });
    g.querySelectorAll('[data-excluir]').forEach((b) => {
      b.onclick = async () => {
        const c = porId(b.dataset.excluir);
        const ok = await confirmConectTea({ title: 'Excluir cartão?', message: `O cartão “${c.texto}” será excluído (e tirado das frases guardadas).`, confirmText: 'Excluir', danger: true });
        if (!ok) return;
        if (await salvar(() => api.delete(`/comunicador/cartoes/${c.id}`), 'Cartão excluído.') !== null) {
          await carregar(); mensagem = mensagem.filter((m) => String(m.id) !== String(c.id)); pintarFaixa(); pintarGrade(); pintarFrases(); $('#cm-personalizar').focus();
        }
      };
    });
  }

  function pintarEditor() {
    const box = $('#cm-editor');
    if (!personalizar) { box.innerHTML = ''; return; }
    const ed = editandoId ? porId(editandoId) : null;
    const simbAtual = ed ? (ed.simbolo || '') : 'estrela';
    const img = imagemRascunho !== undefined ? imagemRascunho : (ed ? ed.imagem : '');
    box.innerHTML = `
      <section class="cx-sec cm-editor" aria-labelledby="cm-ed-t">
        <h2 id="cm-ed-t">${ed ? 'Editar cartão' : 'Criar um cartão'}</h2>
        ${disponivel ? `
        <form id="cm-form" novalidate>
          <div class="cm-form-linha">
            <div><label class="label" for="cm-novo-t">Texto do cartão</label><input class="input" id="cm-novo-t" maxlength="${CC.LIMITES.texto}" required value="${esc(ed ? ed.texto : '')}" placeholder="Ex.: Quero ouvir música" autocomplete="off"></div>
            <div><label class="label" for="cm-novo-c">Categoria</label><select class="input" id="cm-novo-c">${CC.CATEGORIAS.map((c) => `<option value="${c.id}"${(ed ? ed.categoria : cat) === c.id ? ' selected' : ''}>${esc(c.nome)}</option>`).join('')}</select></div>
          </div>
          <fieldset class="cm-simbolos"><legend>Símbolo</legend>
            ${SB.IDS.map((id) => `<label class="cm-simb"><input type="radio" name="cm-simb" value="${id}"${simbAtual === id ? ' checked' : ''}><span aria-hidden="true">${SB.svg(id, 26)}</span><span class="sr-only">${esc(SB.NOMES[id] || id)}</span></label>`).join('')}
          </fieldset>
          <div class="cm-img">
            <label class="btn btn-ghost btn-sm" for="cm-img-in">${ICONS.camera}<span>${img ? 'Trocar imagem' : 'Usar uma imagem própria'}</span></label>
            <input type="file" id="cm-img-in" accept="image/png,image/jpeg,image/webp" class="sr-only">
            ${img ? `<span class="cm-img-prev"><img src="${esc(img)}" alt="Imagem escolhida"></span><button type="button" class="btn btn-ghost btn-sm" id="cm-img-tirar">${ICONS.x}<span>Tirar imagem</span></button>` : ''}
            <p class="cx-note">A imagem (opcional) aparece no lugar do símbolo. Evite fotos com rostos ou dados de outras pessoas.</p>
          </div>
          <p class="mr-erro" id="cm-erro" role="alert" tabindex="-1" hidden></p>
          <div class="cm-form-acoes">
            <button type="submit" class="btn btn-primary">${ICONS.check}<span>${ed ? 'Salvar alterações' : 'Criar cartão'}</span></button>
            ${ed ? '<button type="button" class="btn btn-ghost" id="cm-cancelar">Cancelar</button>' : ''}
          </div>
        </form>` : '<p class="cx-note">Disponível quando o servidor estiver habilitado.</p>'}
        <div class="cm-voz">
          <label class="label" for="cm-vel">Velocidade da voz: <output id="cm-vel-out">${String(prefs.velocidade).replace('.', ',')}</output></label>
          <input type="range" id="cm-vel" min="0.5" max="1.5" step="0.1" value="${prefs.velocidade}">
          <button type="button" class="btn btn-ghost btn-sm" id="cm-vel-teste">${ICONS.volumeUp}<span>Testar</span></button>
        </div>
      </section>`;
    const vel = $('#cm-vel');
    vel.oninput = () => { $('#cm-vel-out').textContent = String(Number(vel.value)).replace('.', ','); };
    vel.onchange = async () => { const r = await salvar(() => api.put('/comunicador/preferencias', { velocidade: Number(vel.value) }), 'Velocidade salva.'); if (r) aplicar(r); else if (!disponivel) prefs.velocidade = Number(vel.value); };
    $('#cm-vel-teste').onclick = () => { if (!CT.falar('Olá. Esta é a velocidade da voz.', { velocidade: Number(vel.value) })) showDemoToast('Este navegador não tem leitura em voz alta.', 'error'); };
    const form = $('#cm-form'); if (!form) return;
    $('#cm-img-in').onchange = async (e) => {
      const f = e.target.files && e.target.files[0]; if (!f) return;
      try { imagemRascunho = await resizeImageFile(f, 240, 0.8); if (imagemRascunho.length > CC.LIMITES.imagem) imagemRascunho = await resizeImageFile(f, 160, 0.7); }
      catch (err) { showDemoToast(err.message || 'Não foi possível usar esta imagem.', 'error'); return; }
      const t = $('#cm-novo-t').value, c = $('#cm-novo-c').value; pintarEditor(); $('#cm-novo-t').value = t; $('#cm-novo-c').value = c; $('#cm-img-tirar').focus();
    };
    const tirar = $('#cm-img-tirar'); if (tirar) tirar.onclick = () => { const t = $('#cm-novo-t').value; imagemRascunho = ''; pintarEditor(); $('#cm-novo-t').value = t; $('[for="cm-img-in"]').focus(); };
    const canc = $('#cm-cancelar'); if (canc) canc.onclick = () => { const id = editandoId; editandoId = null; imagemRascunho = undefined; pintarEditor(); const b = $(`[data-editar="${id}"]`); if (b) b.focus(); };
    form.onsubmit = async (e) => {
      e.preventDefault();
      const dados = { texto: $('#cm-novo-t').value, categoria: $('#cm-novo-c').value, simbolo: (form.querySelector('[name="cm-simb"]:checked') || {}).value || null };
      if (imagemRascunho !== undefined) dados.imagem = imagemRascunho || null;
      const v = CC.validarCartao(dados);
      const erro = $('#cm-erro');
      if (v.erro) { erro.hidden = false; erro.textContent = v.erro; erro.focus(); return; }
      const r = await salvar(() => (ed ? api.put(`/comunicador/cartoes/${ed.id}`, dados) : api.post('/comunicador/cartoes', dados)), ed ? 'Cartão salvo.' : `Cartão “${v.valor.texto}” criado.`);
      if (!r) return;
      await carregar(); cat = v.valor.categoria; editandoId = null; imagemRascunho = undefined;
      render(); const b = $(`[data-add="${r.id}"]`); if (b) b.focus();
    };
  }

  function pintarFrases() {
    const ul = $('#cm-frases');
    const frases = prefs.frases.map((ids) => ids.map(porId).filter(Boolean)).filter((f) => f.length);
    ul.innerHTML = frases.length ? frases.map((f, i) => `
      <li><span class="cm-frase-figs" aria-hidden="true">${f.map((c) => `<span>${figura(c, 20)}</span>`).join('')}</span><span class="cm-frase-t">${esc(CC.frase(f))}</span>
        <span class="cm-frase-acoes">
          <button type="button" class="btn btn-ghost btn-sm" data-usar="${i}">Usar</button>
          <button type="button" class="btn btn-ghost btn-sm" data-ouvir="${i}" aria-label="Ouvir: ${esc(CC.frase(f))}">${ICONS.volumeUp}</button>
          <button type="button" class="btn btn-ghost btn-sm" data-apagar="${i}" aria-label="Apagar a frase guardada: ${esc(CC.frase(f))}">${ICONS.trash}</button>
        </span></li>`).join('') : `<li class="cm-vazia">${disponivel ? 'Monte uma mensagem e use “Guardar frase” para tê-la sempre à mão.' : 'Disponível quando o servidor estiver habilitado.'}</li>`;
    ul.querySelectorAll('[data-usar]').forEach((b) => { b.onclick = () => { mensagem = [...frases[Number(b.dataset.usar)]]; pintarFaixa(); avisar('Frase colocada na mensagem.'); $('#cm-falar').focus(); }; });
    ul.querySelectorAll('[data-ouvir]').forEach((b) => { b.onclick = () => falar(CC.frase(frases[Number(b.dataset.ouvir)])); });
    ul.querySelectorAll('[data-apagar]').forEach((b) => {
      b.onclick = async () => {
        const novas = prefs.frases.filter((_, i) => i !== Number(b.dataset.apagar));
        const r = await salvar(() => api.put('/comunicador/preferencias', { frases: novas }), 'Frase apagada.');
        if (r) { aplicar(r); pintarFrases(); $('#cm-frases-t').focus?.(); }
      };
    });
  }

  function falar(t) { if (!CT.falar(t, { velocidade: prefs.velocidade })) showDemoToast('Este navegador não tem leitura em voz alta. Use “Tela cheia” para mostrar a mensagem.', 'error'); }

  function ligar() {
    root.querySelectorAll('[data-cat]').forEach((b) => {
      b.onclick = () => { cat = b.dataset.cat; root.querySelectorAll('[data-cat]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); pintarGrade(); avisar(`${CC.categoria(cat).nome}: ${daCategoria(cat).length} cartões.`); };
    });
    $('#cm-falar').onclick = () => falar(textoMensagem());
    $('#cm-limpar').onclick = () => { mensagem = []; pintarFaixa(); avisar('Mensagem apagada.'); $('#cm-grade button').focus(); };
    $('#cm-salvar-frase').onclick = async () => {
      if (prefs.frases.length >= CC.LIMITES.frases) { showDemoToast(`Dá para guardar até ${CC.LIMITES.frases} frases. Apague uma antes.`, 'error'); return; }
      const r = await salvar(() => api.put('/comunicador/preferencias', { frases: [...prefs.frases, mensagem.map((c) => String(c.id))] }), 'Frase guardada.');
      if (r) { aplicar(r); pintarFrases(); }
    };
    const dlg = $('#cm-dialog');
    $('#cm-tela').onclick = () => {
      $('#cm-dialog-figs').innerHTML = mensagem.map((c) => `<span>${figura(c, 72)}</span>`).join('');
      $('#cm-dialog-txt').textContent = textoMensagem();
      if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
      $('#cm-dialog-fechar').focus();
    };
    $('#cm-dialog-fechar').onclick = () => { if (dlg.close) dlg.close(); else dlg.removeAttribute('open'); };
    dlg.addEventListener('close', () => $('#cm-tela').focus());
    $('#cm-toque').onchange = (e) => { falarAoTocar = e.target.checked; try { localStorage.setItem(CHAVE_TOQUE, falarAoTocar ? '1' : '0'); } catch (_) { /* sem armazenamento */ } };
    $('#cm-personalizar').onclick = () => {
      personalizar = !personalizar; editandoId = null; imagemRascunho = undefined;
      const b = $('#cm-personalizar'); b.setAttribute('aria-pressed', String(personalizar)); b.innerHTML = `${ICONS.pencil}<span>${personalizar ? 'Concluir personalização' : 'Personalizar'}</span>`;
      pintarGrade(); pintarEditor(); avisar(personalizar ? 'Modo de personalização: esconda cartões prontos, crie e organize os seus.' : 'Personalização concluída.');
    };
  }

  await carregar();
  render();
})();
