/* =====================================================================
   Conect TEA — Ferramentas novas
   Mapa do Meu Momento · Tradutor do que Estou Precisando · Preparador de Mudanças · Meu Ambiente Ideal · Meu Kit de Apoio
   Carregado antes de configuracoes-ferramentas.js, que registra estas ferramentas no mesmo painel.
   - Tudo fica salvo só neste navegador (localStorage, prefixo conectTea:tool:). Nenhum som automático; a voz só toca ao clicar.
   - "Meu Ambiente Ideal" usa as mesmas preferências do site inteiro (tema, conforto, texto, movimento, contraste).
   ===================================================================== */
(function () {
  const I = window.ICONS || {};
  const defs = [
    { id: 'mapa', label: 'Mapa do meu momento', ik: 'compass', c: '#6C8CFF', group: 'regulacao', h1: 'Mapa do <em>meu momento</em>', lead: 'Posicione como você está, em que ambiente e o que precisa. O mapa sugere o que pode ajudar agora.' },
    { id: 'precisando', label: 'O que estou precisando', ik: 'messageSquare', c: '#F59E6C', group: 'comunicacao', h1: 'O que estou <em>precisando</em>', lead: 'Monte uma mensagem clara para pedir silêncio, ajuda, pausa ou tempo, e mostre na tela ou leia em voz alta.' },
    { id: 'mudanca', label: 'Preparador de mudanças', ik: 'calendarClock', c: '#4FD1C5', group: 'rotina', h1: 'Preparador de <em>mudanças</em>', lead: 'Organize o que vai mudar, o que continua igual e as etapas, antes do dia.' },
    { id: 'ambiente', label: 'Meu ambiente ideal', ik: 'sun', c: '#8B6FD6', group: 'regulacao', h1: 'Meu ambiente <em>ideal</em>', lead: 'Ajuste o site ao seu conforto sensorial e monte um cartão que explica do que você precisa nos lugares.' },
    { id: 'kit', label: 'Meu kit de apoio', ik: 'shield', c: '#E58BD0', group: 'regulacao', h1: 'Meu kit de <em>apoio</em>', lead: 'Reúna o que acalma, o que sobrecarrega, suas estratégias, pessoas de apoio e materiais escolhidos por você.' },
  ];

  const render = {};
  const lc = (s) => s.charAt(0).toLowerCase() + s.slice(1);
  const todayStr = () => new Date().toISOString().slice(0, 10);
  const fmtDate = (iso) => { try { return new Date(iso + 'T12:00:00').toLocaleDateString('pt-BR', { day: '2-digit', month: 'long' }); } catch { return iso; } };
  const daysUntil = (iso) => Math.round((new Date(iso + 'T12:00:00') - new Date(todayStr() + 'T12:00:00')) / 86400000);
  const copyText = async (text, H) => { try { await navigator.clipboard.writeText(text); H.toast('Texto copiado.'); } catch { H.toast('Não foi possível copiar neste navegador.', 'error'); } };

  /* ===================================================================
     MAPA DO MEU MOMENTO
     =================================================================== */
  const ENVS = ['Barulhento', 'Cheio de gente', 'Calmo', 'Sozinho(a)', 'Muito claro', 'Em casa', 'Na escola ou no trabalho', 'Na rua'];
  const NEEDS = [['silencio', 'Silêncio'], ['pausa', 'Uma pausa'], ['companhia', 'Companhia'], ['movimento', 'Me mexer'], ['agua', 'Água ou comida'], ['tempo', 'Mais tempo'], ['ajuda', 'Ajuda'], ['previsto', 'Saber o que vem']];
  const NEED_TOOL = { silencio: ['ambiente', 'Ajustar meu ambiente'], pausa: ['respiracao', 'Respiração guiada'], companhia: ['precisando', 'Pedir companhia'], ajuda: ['precisando', 'Montar um pedido de ajuda'], tempo: ['foco', 'Modo foco'], previsto: ['mudanca', 'Preparar o que vem'], movimento: ['cronometro', 'Marcar uma pausa para me mexer'], agua: ['checklist', 'Anotar no checklist'] };
  const QUAD = {
    ok: { t: 'Com energia e bem', p: 'Um bom momento para fazer o que importa ou aprender algo novo.', tools: [['foco', 'Modo foco'], ['checklist', 'Checklist']] },
    agit: { t: 'Agitado ou acelerado', p: 'Há energia sobrando e algo está incomodando. Um ritmo mais lento pode ajudar a organizar.', tools: [['respiracao', 'Respiração guiada'], ['cronometro', 'Cronômetro de pausa']] },
    calmo: { t: 'Calmo e tranquilo', p: 'Seu corpo está em repouso e confortável. Bom para descansar ou conversar sem pressa.', tools: [['agora', 'Agora e depois'], ['estou', 'Registrar como estou']] },
    esgot: { t: 'Esgotado ou sobrecarregado', p: 'Pouca energia e muito desconforto. Reduza estímulos e peça o que precisa, sem se cobrar.', tools: [['crise', 'Modo crise'], ['precisando', 'Dizer o que preciso']] },
  };
  render.mapa = (panel, H) => {
    const { $, $$, esc, stage, load, store, ICONS } = H;
    let x = 50, y = 50, env = '', needs = new Set(), moved = false;
    const history = () => load('mapa', []);
    const quad = () => (x >= 50 ? (y >= 50 ? 'ok' : 'agit') : (y >= 50 ? 'calmo' : 'esgot'));
    const summary = () => { const q = QUAD[quad()]; return `Meu momento: ${q.t.toLowerCase()} (energia ${x}%, conforto ${y}%).${env ? ' Ambiente: ' + lc(env) + '.' : ''}${needs.size ? ' Preciso de: ' + NEEDS.filter(([k]) => needs.has(k)).map(([, l]) => lc(l)).join(', ') + '.' : ''}`; };
    function paint() {
      const hist = history().slice(-8);
      panel.innerHTML = stage(`<div class="tw-split nv-split"><div class="tw-ctl">
        <p class="tw-sub">Toque ou arraste no mapa para marcar onde você está. Para um ajuste fino, use os controles abaixo dele.</p>
        <div class="nv-map" id="mp-map" tabindex="0" role="group" aria-label="Mapa: energia na horizontal, conforto na vertical" style="--x:${x}%;--y:${100 - y}%">
          <span class="nv-q nv-q-tl">Agitado</span><span class="nv-q nv-q-tr">Com energia e bem</span><span class="nv-q nv-q-bl">Esgotado</span><span class="nv-q nv-q-br">Calmo</span>
          <span class="nv-axis nv-axis-x">pouca energia ← → muita energia</span><span class="nv-axis nv-axis-y">desconfortável ← → confortável</span>
          ${hist.map((h) => `<i class="nv-trace" style="left:${h.x}%;top:${100 - h.y}%" aria-hidden="true"></i>`).join('')}
          <b class="nv-dot" id="mp-dot" aria-hidden="true"></b>
        </div>
        <div class="nv-sliders"><label>Energia <output id="mp-ox">${x}%</output><input type="range" min="0" max="100" value="${x}" id="mp-x" aria-describedby="mp-res"></label>
          <label>Conforto <output id="mp-oy">${y}%</output><input type="range" min="0" max="100" value="${y}" id="mp-y" aria-describedby="mp-res"></label></div>
        <div class="tw-label">Onde estou</div>
        <div class="tw-seg" role="group" aria-label="Ambiente">${ENVS.map((e) => `<button type="button" data-env="${esc(e)}" aria-pressed="${env === e}">${esc(e)}</button>`).join('')}</div>
        <div class="tw-label">O que eu preciso</div>
        <div class="tw-seg" role="group" aria-label="O que eu preciso">${NEEDS.map(([k, l]) => `<button type="button" data-need="${k}" aria-pressed="${needs.has(k)}">${l}</button>`).join('')}</div>
        </div><div class="tw-vis nv-res" id="mp-res" aria-live="polite"></div></div>`, { left: true });
      bind(); result();
    }
    function result() {
      const q = QUAD[quad()], res = $('#mp-res');
      const tools = []; const seen = new Set();
      [...q.tools, ...NEEDS.filter(([k]) => needs.has(k)).map(([k]) => NEED_TOOL[k]).filter(Boolean)].forEach(([id, l]) => { if (!seen.has(id)) { seen.add(id); tools.push([id, l]); } });
      const last = history().slice(-5).reverse();
      res.innerHTML = `<div class="nv-card"><span class="tw-label">Neste momento</span><h3 role="heading" aria-level="2">${esc(q.t)}</h3><p>${esc(q.p)}</p>
        ${env ? `<p class="nv-env">Ambiente: <b>${esc(env)}</b></p>` : ''}
        <div class="tw-label">O que pode ajudar</div>
        <ul class="nv-links">${tools.slice(0, 4).map(([id, l]) => `<li><a href="configuracoes-ferramentas.html?modo=${id}">${esc(l)} ${ICONS.arrowRight || '→'}</a></li>`).join('')}</ul>
        <div class="tw-actions"><button type="button" class="tw-act primary" id="mp-save">Salvar este momento</button><button type="button" class="tw-act" id="mp-copy">Copiar resumo</button></div></div>
        ${last.length ? `<div class="nv-card nv-hist"><span class="tw-label">Últimos registros</span><ul>${last.map((h) => `<li><span>${esc(h.when)}</span><b>${esc(QUAD[h.q].t)}</b>${h.env ? `<small>${esc(h.env)}</small>` : ''}</li>`).join('')}</ul><button type="button" class="tw-act" id="mp-clear">Apagar registros</button></div>` : ''}`;
      $('#mp-save').onclick = () => { const all = history(); all.push({ x, y, env, q: quad(), needs: [...needs], when: new Date().toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) }); store('mapa', all.slice(-30)); H.live('Momento salvo.'); H.toast('Momento salvo neste navegador.'); paint(); };
      $('#mp-copy').onclick = () => copyText(summary(), H);
      const cl = $('#mp-clear'); if (cl) cl.onclick = () => { store('mapa', []); paint(); };
    }
    function setPos(nx, ny) {
      x = Math.max(0, Math.min(100, Math.round(nx))); y = Math.max(0, Math.min(100, Math.round(ny))); moved = true;
      const m = $('#mp-map'); m.style.setProperty('--x', x + '%'); m.style.setProperty('--y', (100 - y) + '%');
      $('#mp-x').value = x; $('#mp-y').value = y; $('#mp-ox').textContent = x + '%'; $('#mp-oy').textContent = y + '%';
      result();
    }
    function bind() {
      const map = $('#mp-map');
      const fromPtr = (e) => { const r = map.getBoundingClientRect(); setPos(((e.clientX - r.left) / r.width) * 100, 100 - ((e.clientY - r.top) / r.height) * 100); };
      let drag = false;
      map.addEventListener('pointerdown', (e) => { drag = true; map.setPointerCapture(e.pointerId); fromPtr(e); });
      map.addEventListener('pointermove', (e) => { if (drag) fromPtr(e); });
      map.addEventListener('pointerup', () => { drag = false; });
      map.addEventListener('keydown', (e) => { const s = e.shiftKey ? 10 : 5; const d = { ArrowLeft: [-s, 0], ArrowRight: [s, 0], ArrowUp: [0, s], ArrowDown: [0, -s] }[e.key]; if (d) { e.preventDefault(); setPos(x + d[0], y + d[1]); } });
      $('#mp-x').oninput = (e) => setPos(Number(e.target.value), y);
      $('#mp-y').oninput = (e) => setPos(x, Number(e.target.value));
      $$('[data-env]').forEach((b) => { b.onclick = () => { env = env === b.dataset.env ? '' : b.dataset.env; $$('[data-env]').forEach((o) => o.setAttribute('aria-pressed', String(o.dataset.env === env))); result(); }; });
      $$('[data-need]').forEach((b) => { b.onclick = () => { const k = b.dataset.need; needs.has(k) ? needs.delete(k) : needs.add(k); b.setAttribute('aria-pressed', String(needs.has(k))); result(); }; });
    }
    paint();
  };

  /* ===================================================================
     TRADUTOR DO QUE ESTOU PRECISANDO
     =================================================================== */
  const PN = [
    { id: 'silencio', l: 'Silêncio', ic: 'volume', c: '#6C8CFF', t: ['Podemos ficar em silêncio um pouco?', 'Preciso de silêncio, o barulho está pesando.', 'Preciso de silêncio agora, por favor.'] },
    { id: 'pausa', l: 'Uma pausa', ic: 'pause', c: '#3CC8E4', t: ['Posso fazer uma pausa rapidinho?', 'Preciso de uma pausa para me recuperar.', 'Preciso parar agora. Preciso de uma pausa.'] },
    { id: 'ajuda', l: 'Ajuda', ic: 'users', c: '#F0B94A', t: ['Você pode me ajudar com uma coisa?', 'Preciso de ajuda, não estou conseguindo sozinho(a).', 'Preciso de ajuda agora, por favor.'] },
    { id: 'tempo', l: 'Mais tempo', ic: 'clock', c: '#A58BF0', t: ['Posso ter um pouco mais de tempo?', 'Preciso de mais tempo para pensar e responder.', 'Preciso parar e ter tempo antes de continuar.'] },
    { id: 'repetir', l: 'Explicar de novo', ic: 'messageCircle', c: '#E58BD0', t: ['Pode explicar mais uma vez?', 'Não entendi bem. Pode explicar de outro jeito, mais devagar?', 'Estou perdido(a). Pode explicar passo a passo?'] },
    { id: 'sozinho', l: 'Ficar sozinho(a)', ic: 'user', c: '#54B27A', t: ['Posso ficar um pouco sozinho(a)?', 'Preciso ficar sozinho(a) um tempo.', 'Preciso ficar sozinho(a) agora, em um lugar calmo.'] },
    { id: 'luz', l: 'Menos luz', ic: 'sun', c: '#EDB84A', t: ['A luz está um pouco forte para mim.', 'A luz está incomodando. Podemos diminuir ou ir para outro lugar?', 'A luz está forte demais agora. Preciso sair daqui ou diminuir.'] },
    { id: 'toque', l: 'Sem toque', ic: 'shield', c: '#FF8A7E', t: ['Prefiro que não me toquem agora.', 'Não gosto de ser tocado(a) agora. Obrigado(a) por respeitar.', 'Por favor, não me toque agora.'] },
    { id: 'comer', l: 'Água ou comida', ic: 'heart', c: '#5CCB96', t: ['Posso comer ou beber algo?', 'Preciso comer ou beber água.', 'Preciso de água ou comida agora.'] },
    { id: 'avisar', l: 'Ser avisado(a)', ic: 'bell', c: '#4FD1C5', t: ['Pode me avisar antes de mudar o plano?', 'Preciso saber antes quando algo mudar.', 'Mudou de repente e isso está difícil. Preciso de um tempo para me organizar.'] },
    { id: 'sair', l: 'Ir embora', ic: 'logout', c: '#8B6FD6', t: ['Acho que logo vou precisar ir embora.', 'Preciso ir embora em breve.', 'Preciso ir embora agora.'] },
  ];
  const PW = [['familia', 'Família', 'Oi, '], ['professor', 'Professor(a)', 'Professor(a), '], ['amigo', 'Amigo(a)', 'Ei, '], ['publico', 'Atendimento', 'Com licença, ']];
  const LV = ['Um pouco', 'Bastante', 'Agora'];
  render.precisando = (panel, H) => {
    const { $, $$, esc, stage, load, store, ICONS, uid } = H;
    let need = 'silencio', lvl = 1, who = 'familia', polite = true;
    const text = () => { const n = PN.find((p) => p.id === need), w = PW.find((p) => p[0] === who); return w[2] + lc(n.t[lvl]) + (polite && !/(por favor|obrigado)/i.test(n.t[lvl]) ? ' Obrigado(a).' : ''); };
    const short = () => PN.find((p) => p.id === need).l + ' · ' + LV[lvl].toLowerCase();
    function paint() {
      const n = PN.find((p) => p.id === need), saved = load('precisando', []);
      panel.innerHTML = stage(`<div class="tw-split nv-split"><div class="tw-ctl">
        <p class="tw-sub">Escolha o que você precisa, a intensidade e para quem vai falar. A frase muda sozinha.</p>
        <div class="tw-label">1 · O que preciso</div>
        <ul class="nv-tiles" aria-label="O que preciso">${PN.map((p) => `<li><button type="button" class="nv-tile" data-need="${p.id}" style="--c:${p.c}" aria-pressed="${p.id === need}"><span aria-hidden="true">${ICONS[p.ic] || ''}</span>${esc(p.l)}</button></li>`).join('')}</ul>
        <div class="tw-label">2 · Quanto</div>
        <div class="tw-seg" role="group" aria-label="Intensidade">${LV.map((l, i) => `<button type="button" data-lvl="${i}" aria-pressed="${i === lvl}">${l}</button>`).join('')}</div>
        <div class="tw-label">3 · Para quem</div>
        <div class="tw-seg" role="group" aria-label="Para quem">${PW.map(([k, l]) => `<button type="button" data-who="${k}" aria-pressed="${k === who}">${l}</button>`).join('')}<button type="button" data-polite aria-pressed="${polite}">Com educação extra</button></div>
        </div><div class="tw-vis nv-res" aria-live="polite">
        <div class="nv-msg" style="--c:${n.c}"><span class="nv-msg-ic" aria-hidden="true">${ICONS[n.ic] || ''}</span><p class="nv-msg-t" id="pr-text">${esc(text())}</p><span class="nv-msg-s">${esc(short())}</span></div>
        <div class="tw-actions"><button type="button" class="tw-act primary" id="pr-show">${ICONS.eye || ''} Mostrar em tela cheia</button><button type="button" class="tw-act" id="pr-copy">Copiar</button><button type="button" class="tw-act" id="pr-save">${ICONS.starFilled || ICONS.star || ''} Guardar</button></div>
        ${saved.length ? `<div class="tw-label">Minhas mensagens guardadas</div><ul class="nv-saved">${saved.map((s) => `<li><button type="button" data-open="${s.id}">${esc(s.text)}</button><button type="button" class="tw-ic-btn danger" data-del="${s.id}" aria-label="Remover mensagem guardada">${ICONS.trash}</button></li>`).join('')}</ul>` : ''}
        <p class="tw-note">Mostrar em tela cheia ajuda quando falar é difícil. A voz só toca se você pedir, e depende do navegador.</p></div></div>`, { left: true });
      bind();
    }
    function bind() {
      const upd = () => { const n = PN.find((p) => p.id === need); $('#pr-text').textContent = text(); $('.nv-msg-s').textContent = short(); const box = $('.nv-msg'); box.style.setProperty('--c', n.c); $('.nv-msg-ic').innerHTML = ICONS[n.ic] || ''; $$('[data-need]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.need === need))); $$('[data-lvl]').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.lvl) === lvl))); $$('[data-who]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.who === who))); $('[data-polite]').setAttribute('aria-pressed', String(polite)); };
      $$('[data-need]').forEach((b) => { b.onclick = () => { need = b.dataset.need; upd(); }; });
      $$('[data-lvl]').forEach((b) => { b.onclick = () => { lvl = Number(b.dataset.lvl); upd(); }; });
      $$('[data-who]').forEach((b) => { b.onclick = () => { who = b.dataset.who; upd(); }; });
      $('[data-polite]').onclick = () => { polite = !polite; upd(); };
      $('#pr-show').onclick = (e) => H.openCard(text(), PN.find((p) => p.id === need).c, e.currentTarget);
      $('#pr-copy').onclick = () => copyText(text(), H);
      $('#pr-save').onclick = () => { const s = load('precisando', []); if (s.some((x) => x.text === text())) return H.toast('Esta mensagem já está guardada.'); s.push({ id: uid(), text: text(), c: PN.find((p) => p.id === need).c }); store('precisando', s.slice(-12)); H.live('Mensagem guardada.'); paint(); };
      $$('[data-open]').forEach((b) => { b.onclick = () => { const s = load('precisando', []).find((x) => x.id === b.dataset.open); if (s) H.openCard(s.text, s.c, b); }; });
      $$('[data-del]').forEach((b) => { b.onclick = () => { store('precisando', load('precisando', []).filter((x) => x.id !== b.dataset.del)); paint(); }; });
    }
    paint();
  };

  /* ===================================================================
     PREPARADOR DE MUDANÇAS
     =================================================================== */
  const MTPL = [
    { k: 'horario', l: 'Mudança de horário', title: 'Mudança de horário', before: 'Acordo e saio no horário de sempre.', after: 'Preciso sair mais cedo.', same: 'O caminho, as pessoas e o lugar.', steps: ['Separar a roupa e a mochila na noite anterior', 'Acordar com o alarme combinado', 'Tomar café com calma', 'Sair no novo horário'], help: 'Avisar quem vai junto e ter um objeto de conforto.' },
    { k: 'lugar', l: 'Lugar novo', title: 'Primeira vez em um lugar novo', before: 'Eu conheço o lugar onde costumo ir.', after: 'Vou a um lugar que ainda não conheço.', same: 'Quem vai comigo e o que eu levo.', steps: ['Olhar fotos ou o mapa do lugar', 'Combinar quanto tempo vou ficar', 'Chegar e olhar o ambiente antes de entrar', 'Escolher um lugar calmo para me sentar'], help: 'Levar fones de ouvido e saber onde fica a saída.' },
    { k: 'pessoa', l: 'Pessoa nova', title: 'Troca de professor ou cuidador', before: 'Tenho uma pessoa que já conheço.', after: 'Outra pessoa vai ficar no lugar dela.', same: 'A rotina e o lugar.', steps: ['Saber o nome e ver uma foto', 'Combinar um sinal de ajuda', 'Conhecer a pessoa antes, se possível', 'Conversar sobre o que ajuda'], help: 'Entregar um bilhete com o que me ajuda.' },
    { k: 'cancelado', l: 'Plano cancelado', title: 'Plano cancelado ou trocado', before: 'Tinha combinado um programa.', after: 'O plano mudou e vai ser outro.', same: 'As pessoas e o dia.', steps: ['Respirar e pedir um tempo para pensar', 'Perguntar o novo plano e o horário', 'Escolher um plano B que eu gosto', 'Avisar que estou de acordo'], help: 'Pedir que me avisem cedo e por escrito.' },
    { k: 'viagem', l: 'Viagem ou passeio', title: 'Viagem ou passeio', before: 'Fico em casa, na rotina de sempre.', after: 'Vou viajar e dormir em outro lugar.', same: 'Minha mala com meus objetos favoritos.', steps: ['Fazer a lista do que levar', 'Ver o roteiro do dia', 'Combinar pausas no caminho', 'Ter um lugar calmo para descansar'], help: 'Levar fones, lanche conhecido e algo para segurar.' },
    { k: 'consulta', l: 'Consulta ou exame', title: 'Consulta ou exame', before: 'Vou a um lugar com muitas pessoas.', after: 'Vou ser atendido(a) por um profissional.', same: 'Quem me acompanha.', steps: ['Saber o que vai acontecer em cada etapa', 'Levar algo que me acalma', 'Combinar um sinal para pedir pausa', 'Depois, uma atividade de que gosto'], help: 'Pedir para o profissional explicar antes de cada passo.' },
    { k: 'casa', l: 'Mudança de casa', title: 'Mudança de casa', before: 'Moro na casa que conheço.', after: 'Vou morar em outra casa.', same: 'Minha família, meus objetos e minha rotina.', steps: ['Visitar a casa nova', 'Escolher onde ficam as minhas coisas', 'Arrumar primeiro o meu quarto', 'Manter horários de sempre nos primeiros dias'], help: 'Levar meus objetos favoritos por último e abri-los primeiro.' },
    { k: 'branco', l: 'Em branco', title: '', before: '', after: '', same: '', steps: [], help: '' },
  ];
  render.mudanca = (panel, H) => {
    const { $, $$, esc, stage, load, store, ICONS, uid } = H;
    let cur = null;
    const all = () => load('mudancas', []);
    const persist = () => { const a = all(); const i = a.findIndex((p) => p.id === cur.id); if (i >= 0) a[i] = cur; else a.push(cur); store('mudancas', a); };
    function list() {
      const a = all();
      panel.innerHTML = stage(`<p class="tw-sub">Escolha um modelo e adapte ao seu caso. Quando você salva, o plano fica guardado neste navegador.</p>
        <ul class="nv-tiles nv-tiles-lg" aria-label="Modelos">${MTPL.map((t) => `<li><button type="button" class="nv-tile" data-tpl="${t.k}" style="--c:#4FD1C5"><span aria-hidden="true">${ICONS.plus}</span>${esc(t.l)}</button></li>`).join('')}</ul>
        ${a.length ? `<div class="tw-label">Meus planos</div><ul class="nv-plans">${a.map((p) => { const d = p.when ? daysUntil(p.when) : null; return `<li><button type="button" data-open="${p.id}"><b>${esc(p.title || 'Sem título')}</b><small>${p.when ? (d === 0 ? 'hoje' : d > 0 ? `em ${d} dia${d > 1 ? 's' : ''}` : 'já passou') + ' · ' + fmtDate(p.when) : 'sem data'} · ${p.steps.filter((s) => s.done).length}/${p.steps.length} etapas</small></button><button type="button" class="tw-ic-btn danger" data-rm="${p.id}" aria-label="Apagar plano ${esc(p.title)}">${ICONS.trash}</button></li>`; }).join('')}</ul>` : ''}`);
      $$('[data-tpl]').forEach((b) => { b.onclick = () => { const t = MTPL.find((x) => x.k === b.dataset.tpl); cur = { id: uid(), title: t.title, when: '', before: t.before, after: t.after, same: t.same, help: t.help, steps: t.steps.map((s) => ({ id: uid(), t: s, done: false })) }; edit(true); }; });
      $$('[data-open]').forEach((b) => { b.onclick = () => { cur = JSON.parse(JSON.stringify(all().find((p) => p.id === b.dataset.open))); edit(false); }; });
      $$('[data-rm]').forEach((b) => { b.onclick = () => { store('mudancas', all().filter((p) => p.id !== b.dataset.rm)); list(); H.live('Plano apagado.'); }; });
    }
    function story() {
      const d = cur.when ? daysUntil(cur.when) : null;
      return `<div class="nv-story">
        ${cur.when ? `<p class="nv-count"><b>${d === 0 ? 'É hoje' : d > 0 ? `Faltam ${d} dia${d > 1 ? 's' : ''}` : 'Já passou'}</b> · ${esc(fmtDate(cur.when))}</p>` : ''}
        <h3 role="heading" aria-level="2">${esc(cur.title || 'Minha mudança')}</h3>
        <div class="nv-flow"><div class="nv-box nv-before"><span>Hoje é assim</span><p>${esc(cur.before) || '—'}</p></div><span class="nv-arrow" aria-hidden="true">${ICONS.arrowRight}</span><div class="nv-box nv-after"><span>Vai ficar assim</span><p>${esc(cur.after) || '—'}</p></div></div>
        <div class="nv-box nv-same"><span>O que continua igual</span><p>${esc(cur.same) || '—'}</p></div>
        ${cur.steps.length ? `<ol class="nv-steps" aria-label="Etapas">${cur.steps.map((s, i) => `<li class="${s.done ? 'done' : ''}"><label><input type="checkbox" data-step="${s.id}" ${s.done ? 'checked' : ''}><span class="nv-n">${i + 1}</span><span>${esc(s.t)}</span></label></li>`).join('')}</ol>` : ''}
        ${cur.help ? `<div class="nv-box nv-help"><span>O que me ajuda</span><p>${esc(cur.help)}</p></div>` : ''}</div>`;
    }
    function edit(isNew) {
      panel.innerHTML = stage(`<div class="tw-actions nv-top"><button type="button" class="tw-act" id="md-back">${ICONS.arrowLeft} Todos os planos</button></div>
        <div class="tw-split nv-split"><form class="tw-ctl nv-form" id="md-form" novalidate>
          <label>Nome da mudança<input class="input" id="md-title" maxlength="80" value="${esc(cur.title)}"></label>
          <label>Data (opcional)<input class="input" type="date" id="md-when" value="${esc(cur.when)}"></label>
          <label>Hoje é assim<textarea class="input" id="md-before" rows="2" maxlength="200">${esc(cur.before)}</textarea></label>
          <label>Vai ficar assim<textarea class="input" id="md-after" rows="2" maxlength="200">${esc(cur.after)}</textarea></label>
          <label>O que continua igual<textarea class="input" id="md-same" rows="2" maxlength="200">${esc(cur.same)}</textarea></label>
          <div class="tw-label">Etapas</div>
          <ul class="nv-edsteps">${cur.steps.map((s, i) => `<li><span class="nv-n">${i + 1}</span><input class="input" data-st="${s.id}" maxlength="120" value="${esc(s.t)}" aria-label="Etapa ${i + 1}"><button type="button" class="tw-ic-btn danger" data-rmst="${s.id}" aria-label="Remover etapa ${i + 1}">${ICONS.trash}</button></li>`).join('')}</ul>
          <div class="tw-form" style="max-width:none"><input class="input" id="md-newst" maxlength="120" placeholder="Nova etapa…" aria-label="Nova etapa"><button type="button" class="tw-act" id="md-addst">${ICONS.plus} Adicionar</button></div>
          <label>O que me ajuda<textarea class="input" id="md-help" rows="2" maxlength="200">${esc(cur.help)}</textarea></label>
          <div class="tw-actions"><button type="submit" class="tw-act primary">Salvar plano</button><button type="button" class="tw-act" id="md-copy">Copiar texto</button></div>
        </form><div class="tw-vis nv-res" id="md-prev" aria-live="polite">${story()}</div></div>`, { left: true });
      const sync = () => { cur.title = $('#md-title').value; cur.when = $('#md-when').value; cur.before = $('#md-before').value; cur.after = $('#md-after').value; cur.same = $('#md-same').value; cur.help = $('#md-help').value; $$('[data-st]').forEach((i) => { const s = cur.steps.find((x) => x.id === i.dataset.st); if (s) s.t = i.value; }); };
      const prev = () => { sync(); $('#md-prev').innerHTML = story(); bindSteps(); };
      const bindSteps = () => $$('[data-step]').forEach((c) => { c.onchange = () => { const s = cur.steps.find((x) => x.id === c.dataset.step); s.done = c.checked; persist(); c.closest('li').classList.toggle('done', c.checked); }; });
      $('#md-form').addEventListener('input', prev);
      $('#md-form').onsubmit = (e) => { e.preventDefault(); sync(); if (!cur.title.trim()) { H.toast('Dê um nome para a mudança.', 'error'); $('#md-title').focus(); return; } persist(); H.live('Plano salvo.'); H.toast('Plano salvo neste navegador.'); };
      $('#md-back').onclick = list;
      $('#md-addst').onclick = () => { const v = $('#md-newst').value.trim(); if (!v) return; sync(); cur.steps.push({ id: uid(), t: v, done: false }); edit(false); $('#md-newst').focus(); };
      $$('[data-rmst]').forEach((b) => { b.onclick = () => { sync(); cur.steps = cur.steps.filter((s) => s.id !== b.dataset.rmst); edit(false); }; });
      $('#md-copy').onclick = () => { sync(); copyText([cur.title, cur.when ? 'Data: ' + fmtDate(cur.when) : '', 'Hoje é assim: ' + cur.before, 'Vai ficar assim: ' + cur.after, 'Continua igual: ' + cur.same, 'Etapas:', ...cur.steps.map((s, i) => `${i + 1}. ${s.t}`), 'O que me ajuda: ' + cur.help].filter(Boolean).join('\n'), H); };
      bindSteps();
      if (isNew) $('#md-title').focus();
    }
    list();
  };

  /* ===================================================================
     MEU AMBIENTE IDEAL
     =================================================================== */
  const SENS = [
    { k: 'som', l: 'Sons e barulho', opts: ['Quase não incomoda', 'Depende do lugar', 'Incomoda muito'], tips: ['Gosto de lugares animados, com música e conversa.', 'Tolero barulho por um tempo, mas preciso de pausas.', 'Prefiro lugares silenciosos e posso usar fones de ouvido.'] },
    { k: 'luz', l: 'Luz', opts: ['Quase não incomoda', 'Depende do lugar', 'Incomoda muito'], tips: ['A luz comum não me incomoda.', 'Luz muito forte ou piscando me cansa.', 'Prefiro luz baixa e posso precisar de óculos escuros ou boné.'] },
    { k: 'gente', l: 'Muita gente', opts: ['Gosto', 'Em pequenos grupos', 'Evito'], tips: ['Gosto de ambientes com muita gente.', 'Prefiro grupos pequenos e poucas pessoas por vez.', 'Evito lugares cheios e preciso de espaço pessoal.'] },
    { k: 'toque', l: 'Toque e contato', opts: ['Gosto', 'Depende do dia', 'Prefiro evitar'], tips: ['Gosto de abraços e contato.', 'Prefiro que perguntem antes de me tocar.', 'Prefiro cumprimentar sem contato físico.'] },
    { k: 'cheiro', l: 'Cheiros', opts: ['Quase não incomoda', 'Depende', 'Incomoda muito'], tips: ['Cheiros comuns não me incomodam.', 'Cheiros fortes me incomodam às vezes.', 'Cheiros fortes me deixam mal; prefiro ambientes arejados.'] },
  ];
  render.ambiente = (panel, H) => {
    const { $, $$, esc, stage, load, store, ICONS } = H;
    const prof = load('sensorial', {});
    const getTheme = () => document.documentElement.getAttribute('data-theme') || 'dark';
    const getComfort = () => (window.ConectComfort ? ConectComfort.get() : 'default');
    const getScale = () => localStorage.getItem('conectTea:fontScale') || 'normal';
    const flag = (k) => localStorage.getItem(k) === '1';
    const cardText = () => {
      const lines = SENS.filter((s) => prof[s.k] !== undefined).map((s) => `• ${s.l}: ${s.tips[prof[s.k]]}`);
      return lines.length ? 'Meu ambiente ideal\n' + lines.join('\n') : '';
    };
    function paint() {
      panel.innerHTML = stage(`<div class="tw-split nv-split"><div class="tw-ctl">
        <p class="tw-sub">O que você escolhe aqui muda o site na hora e fica salvo neste navegador.</p>
        <div class="tw-label">Tema</div><div class="tw-seg" role="group" aria-label="Tema">${[['dark', 'Escuro'], ['light', 'Claro']].map(([k, l]) => `<button type="button" data-theme-set="${k}" aria-pressed="${getTheme() === k}">${l}</button>`).join('')}</div>
        <div class="tw-label">Conforto sensorial</div><div class="tw-seg" role="group" aria-label="Conforto sensorial">${[['default', 'Padrão', 'cores e brilho'], ['calm', 'Calmo', 'menos brilho'], ['minimal', 'Mínimo', 'quase sem efeitos']].map(([k, l, s]) => `<button type="button" class="has-sub" data-comfort="${k}" aria-pressed="${getComfort() === k}">${l}<small>${s}</small></button>`).join('')}</div>
        <div class="tw-label">Tamanho do texto</div><div class="tw-seg" role="group" aria-label="Tamanho do texto">${[['normal', 'Normal'], ['large', 'Grande'], ['xlarge', 'Muito grande']].map(([k, l]) => `<button type="button" data-scale="${k}" aria-pressed="${getScale() === k}">${l}</button>`).join('')}</div>
        <div class="tw-label">Movimento e contraste</div><div class="tw-seg" role="group" aria-label="Movimento e contraste"><button type="button" data-flag="conectTea:reduceMotion" aria-pressed="${flag('conectTea:reduceMotion')}">Reduzir movimento</button><button type="button" data-flag="conectTea:highContrast" aria-pressed="${flag('conectTea:highContrast')}">Alto contraste</button></div>
        <div class="tw-label">Meu perfil sensorial</div>
        ${SENS.map((s) => `<fieldset class="nv-sens"><legend>${s.l}</legend><div class="tw-seg" role="group" aria-label="${s.l}">${s.opts.map((o, i) => `<button type="button" data-sens="${s.k}:${i}" aria-pressed="${prof[s.k] === i}">${o}</button>`).join('')}</div></fieldset>`).join('')}
        </div><div class="tw-vis nv-res"><div class="nv-card nv-env-card" aria-live="polite"><span class="tw-label">Meu cartão</span><h3 role="heading" aria-level="2">Meu ambiente ideal</h3>${cardText() ? `<ul>${SENS.filter((s) => prof[s.k] !== undefined).map((s) => `<li><b>${s.l}</b> ${esc(s.tips[prof[s.k]])}</li>`).join('')}</ul>` : '<p>Marque como cada coisa afeta você no perfil sensorial, e o cartão aparece aqui. Você pode mostrá-lo a quem convive com você.</p>'}
        <div class="tw-actions"><button type="button" class="tw-act primary" id="am-show" ${cardText() ? '' : 'disabled'}>${ICONS.eye || ''} Mostrar em tela cheia</button><button type="button" class="tw-act" id="am-copy" ${cardText() ? '' : 'disabled'}>Copiar</button></div></div>
        <p class="tw-note">Este cartão é uma ferramenta pessoal, não um diagnóstico. Você decide com quem compartilhar.</p></div></div>`, { left: true });
      bind();
    }
    function bind() {
      $$('[data-theme-set]').forEach((b) => { b.onclick = () => { document.documentElement.setAttribute('data-theme', b.dataset.themeSet); try { localStorage.setItem('conectTea:theme', b.dataset.themeSet); } catch { /* sem armazenamento */ } paint(); }; });
      $$('[data-comfort]').forEach((b) => { b.onclick = () => { if (window.ConectComfort) ConectComfort.set(b.dataset.comfort); paint(); }; });
      $$('[data-scale]').forEach((b) => { b.onclick = () => { if (typeof setFontScale === 'function') setFontScale(b.dataset.scale); else { localStorage.setItem('conectTea:fontScale', b.dataset.scale); } paint(); }; });
      $$('[data-flag]').forEach((b) => { b.onclick = () => { const k = b.dataset.flag, on = !flag(k); try { localStorage.setItem(k, on ? '1' : '0'); } catch { /* sem armazenamento */ } document.documentElement.classList.toggle(k.endsWith('reduceMotion') ? 'reduce-motion' : 'high-contrast', on); paint(); }; });
      $$('[data-sens]').forEach((b) => { b.onclick = () => { const [k, i] = b.dataset.sens.split(':'); if (prof[k] === Number(i)) delete prof[k]; else prof[k] = Number(i); store('sensorial', prof); paint(); H.live('Perfil atualizado.'); }; });
      const sh = $('#am-show'); if (sh) sh.onclick = (e) => H.openCard(cardText().replace('Meu ambiente ideal\n', ''), '#8B6FD6', e.currentTarget);
      const cp = $('#am-copy'); if (cp) cp.onclick = () => copyText(cardText(), H);
    }
    paint();
  };

  /* ===================================================================
     MEU KIT DE APOIO
     =================================================================== */
  const KSEC = [
    { k: 'calma', l: 'O que me acalma', sug: ['Fones de ouvido', 'Música calma', 'Objeto para segurar', 'Lugar escuro', 'Cobertor pesado', 'Respirar fundo', 'Desenhar', 'Caminhar'] },
    { k: 'pesa', l: 'O que me sobrecarrega', sug: ['Barulho alto', 'Lugares cheios', 'Mudança de última hora', 'Luz forte', 'Cheiros fortes', 'Ser tocado(a)', 'Muitas perguntas'] },
    { k: 'sinais', l: 'Como as pessoas percebem que não estou bem', sug: ['Fico quieto(a)', 'Tapo os ouvidos', 'Balanço o corpo', 'Fico irritado(a)', 'Evito olhar', 'Saio do lugar'] },
  ];
  const KTOOLS = [['respiracao', 'Respiração guiada'], ['crise', 'Modo crise'], ['precisando', 'O que estou precisando'], ['agora', 'Agora e depois'], ['foco', 'Modo foco'], ['ambiente', 'Meu ambiente ideal']];
  render.kit = (panel, H) => {
    const { $, $$, esc, stage, load, store, ICONS, uid } = H;
    const kit = Object.assign({ calma: [], pesa: [], sinais: [], tools: [], custom: [], people: [], res: [] }, load('kit', {}));
    const save = () => store('kit', kit);
    let resQuery = '', resList = null;
    const kitText = () => [
      kit.calma.length ? 'O que me acalma: ' + kit.calma.join(', ') : '', kit.pesa.length ? 'O que me sobrecarrega: ' + kit.pesa.join(', ') : '', kit.sinais.length ? 'Meus sinais: ' + kit.sinais.join(', ') : '',
      (kit.tools.length || kit.custom.length) ? 'Minhas estratégias: ' + [...kit.tools.map((t) => (KTOOLS.find((x) => x[0] === t) || [0, t])[1]), ...kit.custom].join(', ') : '',
      kit.people.length ? 'Pessoas de apoio: ' + kit.people.map((p) => `${p.name}${p.rel ? ' (' + p.rel + ')' : ''}${p.phone ? ' ' + p.phone : ''}`).join('; ') : '', kit.res.length ? 'Materiais: ' + kit.res.map((r) => r.title).join('; ') : '',
    ].filter(Boolean).join('\n');
    function paint() {
      panel.innerHTML = stage(`<div class="tw-split nv-split"><div class="tw-ctl">
        <p class="tw-sub">Monte seu kit com o que funciona para você. Nada aqui é obrigatório, e você pode mudar quando quiser.</p>
        ${KSEC.map((s) => `<section class="nv-sec"><h3 role="heading" aria-level="2">${s.l}</h3><div class="tw-seg" role="group" aria-label="${s.l}">${[...new Set([...s.sug, ...kit[s.k]])].map((o) => `<button type="button" data-k="${s.k}" data-v="${esc(o)}" aria-pressed="${kit[s.k].includes(o)}">${esc(o)}</button>`).join('')}</div>
          <form class="tw-form nv-add" data-addk="${s.k}"><input class="input" maxlength="60" placeholder="Acrescentar algo seu…" aria-label="Acrescentar em ${s.l}"><button class="tw-act" type="submit">${ICONS.plus} Adicionar</button></form></section>`).join('')}
        <section class="nv-sec"><h3 role="heading" aria-level="2">Minhas estratégias</h3><div class="tw-seg" role="group" aria-label="Ferramentas do Conect TEA">${KTOOLS.map(([id, l]) => `<button type="button" data-tool="${id}" aria-pressed="${kit.tools.includes(id)}">${l}</button>`).join('')}</div>
          ${kit.custom.length ? `<ul class="nv-pills">${kit.custom.map((c, i) => `<li>${esc(c)}<button type="button" class="tw-ic-btn" data-rmc="${i}" aria-label="Remover ${esc(c)}">${ICONS.trash}</button></li>`).join('')}</ul>` : ''}
          <form class="tw-form nv-add" id="kt-addc"><input class="input" maxlength="80" placeholder="Outra estratégia sua…" aria-label="Outra estratégia"><button class="tw-act" type="submit">${ICONS.plus} Adicionar</button></form></section>
        <section class="nv-sec"><h3 role="heading" aria-level="2">Pessoas de apoio</h3>
          ${kit.people.length ? `<ul class="nv-people">${kit.people.map((p) => `<li><span><b>${esc(p.name)}</b>${p.rel ? ` · ${esc(p.rel)}` : ''}${p.phone ? `<br><a href="tel:${esc(p.phone.replace(/[^+\d]/g, ''))}">${esc(p.phone)}</a>` : ''}</span><button type="button" class="tw-ic-btn danger" data-rmp="${p.id}" aria-label="Remover ${esc(p.name)}">${ICONS.trash}</button></li>`).join('')}</ul>` : ''}
          <form class="tw-form nv-add" id="kt-addp"><input class="input" id="kp-n" maxlength="50" placeholder="Nome" aria-label="Nome" required><input class="input" id="kp-r" maxlength="40" placeholder="Quem é (ex.: mãe)" aria-label="Relação"><input class="input" id="kp-t" maxlength="30" inputmode="tel" placeholder="Telefone (opcional)" aria-label="Telefone"><button class="tw-act" type="submit">${ICONS.plus} Adicionar</button></form></section>
        <section class="nv-sec"><h3 role="heading" aria-level="2">Materiais da Biblioteca</h3>
          ${kit.res.length ? `<ul class="nv-pills">${kit.res.map((r) => `<li><a href="artigo.html?id=${r.id}">${esc(r.title)}</a><button type="button" class="tw-ic-btn" data-rmr="${r.id}" aria-label="Remover ${esc(r.title)}">${ICONS.trash}</button></li>`).join('')}</ul>` : ''}
          <div class="tw-form"><input class="input" id="kr-q" maxlength="60" placeholder="Buscar na Biblioteca…" aria-label="Buscar material" value="${esc(resQuery)}"><button class="tw-act" type="button" id="kr-go">${ICONS.search || ''} Buscar</button></div><ul class="nv-found" id="kr-found"></ul></section>
        </div><div class="tw-vis nv-res"><div class="nv-card nv-kit" aria-live="polite"><span class="tw-label">Meu kit</span><h3 role="heading" aria-level="2">Meu kit de apoio</h3>${kitText() ? `<ul>${kitText().split('\n').map((l) => { const [a, ...b] = l.split(': '); return `<li><b>${esc(a)}</b> ${esc(b.join(': '))}</li>`; }).join('')}</ul>` : '<p>Seu kit aparece aqui conforme você escolhe.</p>'}
        <div class="tw-actions"><button type="button" class="tw-act primary" id="kt-show" ${kitText() ? '' : 'disabled'}>${ICONS.eye || ''} Mostrar em tela cheia</button><button type="button" class="tw-act" id="kt-copy" ${kitText() ? '' : 'disabled'}>Copiar</button></div></div>
        <a class="tw-act nv-crise" href="configuracoes-ferramentas.html?modo=crise">${ICONS.lifebuoy} Abrir o modo crise</a>
        <p class="tw-note">O kit fica salvo só neste navegador. Em emergência, ligue 192 (SAMU) ou 188 (CVV).</p></div></div>`, { left: true });
      bind(); showFound();
    }
    function showFound() { const el = $('#kr-found'); if (!el || !resList) return; el.innerHTML = resList.length ? resList.slice(0, 6).map((r) => `<li><span>${esc(r.title)}</span><button type="button" class="tw-act" data-addr="${r.id}">${ICONS.plus} Adicionar</button></li>`).join('') : '<li class="nv-none">Nenhum material encontrado.</li>'; $$('[data-addr]').forEach((b) => { b.onclick = () => { const r = resList.find((x) => String(x.id) === b.dataset.addr); if (r && !kit.res.some((k) => k.id === r.id)) { kit.res.push({ id: r.id, title: r.title }); save(); paint(); H.live('Material adicionado ao kit.'); } }; }); }
    function bind() {
      $$('[data-k]').forEach((b) => { b.onclick = () => { const a = kit[b.dataset.k], v = b.dataset.v, i = a.indexOf(v); i >= 0 ? a.splice(i, 1) : a.push(v); save(); paint(); }; });
      $$('[data-addk]').forEach((f) => { f.onsubmit = (e) => { e.preventDefault(); const v = f.querySelector('input').value.trim(); if (v && !kit[f.dataset.addk].includes(v)) { kit[f.dataset.addk].push(v); save(); paint(); } }; });
      $$('[data-tool]').forEach((b) => { b.onclick = () => { const i = kit.tools.indexOf(b.dataset.tool); i >= 0 ? kit.tools.splice(i, 1) : kit.tools.push(b.dataset.tool); save(); paint(); }; });
      $('#kt-addc').onsubmit = (e) => { e.preventDefault(); const v = e.target.querySelector('input').value.trim(); if (v) { kit.custom.push(v); save(); paint(); } };
      $$('[data-rmc]').forEach((b) => { b.onclick = () => { kit.custom.splice(Number(b.dataset.rmc), 1); save(); paint(); }; });
      $('#kt-addp').onsubmit = (e) => { e.preventDefault(); const name = $('#kp-n').value.trim(); if (!name) return; kit.people.push({ id: uid(), name, rel: $('#kp-r').value.trim(), phone: $('#kp-t').value.trim() }); save(); paint(); };
      $$('[data-rmp]').forEach((b) => { b.onclick = () => { kit.people = kit.people.filter((p) => p.id !== b.dataset.rmp); save(); paint(); }; });
      $$('[data-rmr]').forEach((b) => { b.onclick = () => { kit.res = kit.res.filter((r) => String(r.id) !== b.dataset.rmr); save(); paint(); }; });
      const search = async () => { resQuery = $('#kr-q').value.trim(); if (!resQuery) { resList = null; $('#kr-found').innerHTML = ''; return; } try { const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); const all = (await api.get('/resources?limit=500')).resources || []; const q = norm(resQuery).split(/\s+/).filter(Boolean); resList = all.filter((r) => { const h = norm(r.title + ' ' + (r.summary || '')); return q.every((w) => h.includes(w)); }); } catch { resList = []; H.toast('Não foi possível buscar agora.', 'error'); } showFound(); };
      $('#kr-go').onclick = search; $('#kr-q').onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); search(); } };
      const sh = $('#kt-show'); if (sh) sh.onclick = (e) => H.openCard(kitText().replace(/\n/g, ' · '), '#E58BD0', e.currentTarget);
      const cp = $('#kt-copy'); if (cp) cp.onclick = () => copyText('Meu kit de apoio\n' + kitText(), H);
    }
    paint();
  };

  window.ConectToolsExtra = { defs, render };
})();
