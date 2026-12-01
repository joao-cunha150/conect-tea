/* =====================================================================
   Conect TEA — Ferramentas (área de trabalho de cada ferramenta)
   Respiração, Como estou, Modo crise, Foco, Cronômetro, Agora e depois, Checklist, Agenda e Cartões de comunicação.
   - Checklist e Agenda continuam usando a API real (/tools/checklist, /tools/reminders).
   - Contato de apoio, cartões próprios, etapas do "Agora e depois" e registros do "Como estou" ficam só neste navegador (localStorage).
   - Nenhum som automático. A voz dos cartões só toca ao clicar em "Falar em voz alta".
   ===================================================================== */
(async function () {
  const user = await requireAuth();
  if (!user) return;
  renderTopNav(user, 'configuracoes');
  renderSettingsSidebar('ferramentas');

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = escapeHtml;
  const CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7"/></svg>';
  const NS = 'conectTea:tool:';
  const load = (k, d) => { try { const v = localStorage.getItem(NS + k); return v ? JSON.parse(v) : d; } catch { return d; } };
  const store = (k, v) => { try { localStorage.setItem(NS + k, JSON.stringify(v)); return true; } catch { return false; } };
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const live = (msg) => { const e = $('#tw-live'); if (!e) return; e.textContent = ''; setTimeout(() => { e.textContent = msg; }, 40); };
  const toast = (m, t) => { if (typeof showDemoToast === 'function') showDemoToast(m, t); };

  /* ---------- catálogo das ferramentas ---------- */
  const TOOLS = [
    { id: 'respiracao', label: 'Respiração guiada', icon: ICONS.wind, c: '#3CC8E4', h1: 'Respiração <em>guiada</em>', lead: 'Um ritmo visual simples para desacelerar. Você escolhe o ritmo e o tempo, e decide quando começar e parar.' },
    { id: 'estou', label: 'Como estou', icon: ICONS.heart, c: '#F59E6C', h1: 'Como <em>estou</em>', lead: 'Um termômetro pessoal para perceber como você está agora e escolher o que pode ajudar.' },
    { id: 'crise', label: 'Modo crise', icon: ICONS.lifebuoy, c: '#FF8A7E', crisis: true, h1: 'Modo <em>crise</em>', lead: 'Passos curtos, pouco estímulo e um contato de apoio, uma etapa de cada vez.' },
    { id: 'foco', label: 'Modo foco', icon: ICONS.timer, c: '#5B8DFF', h1: 'Modo <em>foco</em>', lead: 'Um período de concentração, sem interrupções e com o tempo sempre visível.' },
    { id: 'cronometro', label: 'Cronômetro', icon: ICONS.watch, c: '#A58BF0', h1: '<em>Cronômetro</em>', lead: 'Marque quanto tempo dura uma atividade ou uma pausa.' },
    { id: 'agora', label: 'Agora e depois', icon: ICONS.clock, c: '#4FD1C5', h1: 'Agora e <em>depois</em>', lead: 'Um passo de cada vez: veja o que acontece agora e o que vem em seguida.' },
    { id: 'checklist', label: 'Checklist', icon: ICONS.listChecks, c: '#5CCB96', h1: 'Seu <em>checklist</em>', lead: 'Divida uma tarefa em passos pequenos e veja o dia andar.' },
    { id: 'agenda', label: 'Agenda', icon: ICONS.calendarClock, c: '#F0B94A', h1: 'Agenda e <em>lembretes</em>', lead: 'Antecipe compromissos e mudanças na rotina.' },
    { id: 'comunicacao', label: 'Comunicação', icon: ICONS.messageCircle, c: '#E58BD0', h1: 'Cartões de <em>comunicação</em>', lead: 'Frases prontas para mostrar ou falar quando falar é difícil. Você também pode criar as suas.' },
  ];
  // ferramentas novas (js/pages/ferramentas-novas.js): entram na ordem das famílias da Central
  const EXTRA = window.ConectToolsExtra;
  if (EXTRA) {
    const at = (id, tool) => { const i = TOOLS.findIndex((t) => t.id === id); TOOLS.splice(i + 1, 0, tool); };
    EXTRA.defs.forEach((x) => { x.icon = ICONS[x.ik] || ICONS[x.ik === "messageSquare" ? "messageCircle" : "star"]; });
    const d = Object.fromEntries(EXTRA.defs.map((x) => [x.id, x]));
    at('estou', d.mapa); at('crise', d.kit); at('kit', d.ambiente); at('comunicacao', d.precisando); at('agora', d.mudanca);
  }
  const byId = (id) => TOOLS.find((t) => t.id === id);
  // ?modo= abre a ferramenta pedida pela Central. Sem ?modo (vindo das Configurações) abre o Modo foco, como sempre foi.
  const solo = !!byId(qs('modo'));
  let active = solo ? qs('modo') : 'foco';

  /* ---------- controle de tempo e limpeza ---------- */
  const timers = new Set();
  const cleanups = [];
  const every = (fn, ms) => { const id = setInterval(fn, ms); timers.add(id); return id; };
  const stopTimers = () => { timers.forEach(clearInterval); timers.clear(); };
  const baseTitle = document.title;
  function leaveTool() {
    stopTimers();
    while (cleanups.length) { try { cleanups.pop()(); } catch { /* limpeza não pode quebrar a navegação */ } }
    document.title = baseTitle;
  }

  const fmt = (sec) => {
    sec = Math.max(0, Math.floor(sec));
    const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    const mm = String(m).padStart(2, '0'), ss = String(s).padStart(2, '0');
    return h ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
  };

  /* ---------- cabeçalho, abas e navegação entre ferramentas ---------- */
  function setHeader() {
    const t = byId(active);
    document.title = `${t.label} — Conect TEA`;
    if (!solo) return;
    $('#tw-eyebrow').textContent = 'Central de ferramentas';
    $('#tw-h1').innerHTML = t.h1;
    $('#tw-lead').textContent = t.lead;
  }
  function renderTabs() {
    $('#tools-tabs').innerHTML = TOOLS.map((t) => `
      <button type="button" class="tools-tab ${t.crisis ? 'crisis' : ''} ${active === t.id ? 'active' : ''}" data-tab="${t.id}" ${active === t.id ? 'aria-current="true"' : ''}>${t.icon}<span>${t.label}</span></button>`).join('');
    $$('[data-tab]').forEach((b) => { b.onclick = () => go(b.getAttribute('data-tab')); });
  }
  function go(id, focus) {
    if (!byId(id)) return;
    active = id;
    if (solo) { try { history.replaceState(null, '', `configuracoes-ferramentas.html?modo=${id}`); } catch { /* ignorar */ } }
    renderTabs(); renderPanel();
    const h = solo ? $('#tw-h1') : $('#tool-panel .tw-stage h2');
    if (focus && h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: false }); }
  }

  function stage(inner, { left = false, cls = '' } = {}) {
    const t = byId(active);
    return `<section class="tw-stage ${left ? 'is-left' : ''} ${cls}" style="--c:${t.c}" aria-label="${esc(t.label)}">
      ${solo ? '' : `<h2>${esc(t.label)}</h2>`}${inner}</section>`;
  }

  function renderPanel() {
    leaveTool();
    try { if (typeof ConectDaily !== 'undefined') ConectDaily.markUsed(user.id, active); if (typeof ConectMe !== 'undefined') ConectMe.logTool(active); } catch (_) { /* só registra uso */ }
    setHeader();
    const panel = $('#tool-panel');
    const extra = EXTRA && EXTRA.render[active] ? (p) => EXTRA.render[active](p, { $, $$, esc, stage, load, store, uid, live, toast, ICONS, openCard, cleanups, every }) : null;
    ({ respiracao: renderBreathing, estou: renderCheckin, crise: renderCrisis, foco: renderFocus, cronometro: renderStopwatch,
       agora: renderNowNext, checklist: renderChecklist, agenda: renderAgenda, comunicacao: renderComm })[active]?.(panel) ?? (extra && extra(panel));
  }

  /* =====================================================================
     RESPIRAÇÃO GUIADA
     ===================================================================== */
  const PATTERNS = {
    suave: { label: 'Suave', sub: '3 · 3', steps: [['Inspire', 3, 'big'], ['Expire', 3, 'small']] },
    calmante: { label: 'Calmante', sub: '4 · 6', steps: [['Inspire', 4, 'big'], ['Expire', 6, 'small']] },
    caixa: { label: 'Em caixa', sub: '4 · 4 · 4 · 4', steps: [['Inspire', 4, 'big'], ['Segure', 4, 'big'], ['Expire', 4, 'small'], ['Segure', 4, 'small']] },
  };
  let brPattern = 'calmante', brMinutes = 2;

  function renderBreathing(panel) {
    const pat = PATTERNS[brPattern];
    panel.innerHTML = stage(`<div class="tw-split"><div class="tw-ctl">
      <p class="tw-sub">Acompanhe o círculo: inspire enquanto ele cresce e expire enquanto ele diminui.</p>
      <div class="tw-label">Ritmo</div>
      <div class="tw-seg" role="group" aria-label="Ritmo">${Object.entries(PATTERNS).map(([k, p]) => `<button type="button" class="has-sub" data-pat="${k}" aria-pressed="${k === brPattern}">${p.label}<small>${p.sub}</small></button>`).join('')}</div>
      <div class="tw-label">Duração</div>
      <div class="tw-seg" role="group" aria-label="Duração">${[1, 2, 3].map((m) => `<button type="button" data-min="${m}" aria-pressed="${m === brMinutes}">${m} min</button>`).join('')}</div>
      <div class="tw-actions"><button type="button" class="tw-act primary" id="br-go">${ICONS.play} Começar</button><button type="button" class="tw-act" id="br-stop" hidden>Parar</button></div>
      <div id="br-end"></div>
      <p class="tw-note">Com movimento reduzido (no sistema, em Reduzir movimento ou nos modos Calmo e Mínimo), o círculo varia só um pouco e de forma lenta; o anel, o texto e a contagem continuam indicando o ritmo. Se respirar fundo causar desconforto, volte ao ritmo normal. Este recurso é de apoio e não substitui orientação profissional.</p>
      </div><div class="tw-vis">
      <div class="tw-orb" id="br-orb" data-size="small"><i class="tw-orb-ring" id="br-ring" aria-hidden="true"></i><div class="tw-orb-core" id="br-core"></div></div>
      <div class="tw-phase" aria-hidden="true"><b id="br-phase">Pronto para começar?</b><span id="br-count"></span></div>
      <div class="tw-meter" aria-hidden="true"><i id="br-meter"></i></div>
      </div></div>`);
    $$('[data-pat]', panel).forEach((b) => { b.onclick = () => { brPattern = b.dataset.pat; renderPanel(); }; });
    $$('[data-min]', panel).forEach((b) => { b.onclick = () => { brMinutes = Number(b.dataset.min); renderPanel(); }; });

    const orb = $('#br-orb'), core = $('#br-core'), ring = $('#br-ring'), phaseEl = $('#br-phase'), countEl = $('#br-count'), meter = $('#br-meter'), go_ = $('#br-go'), stop = $('#br-stop');
    const total = brMinutes * 60 * 1000;                                  // duração total em ms
    const LVL = { small: 0.6, big: 1 };                                    // tamanho do círculo ao FIM de cada etapa
    // Movimento reduzido (sistema, "Reduzir movimento", Calmo ou Mínimo): o círculo continua indicando o ritmo, mas com variação pequena e lenta
    const lowMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('reduce-motion') || ['calm', 'minimal'].includes(document.documentElement.dataset.comfort);
    const ease = (x) => 0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, Math.max(0, x)));   // início e fim suaves
    const steps = pat.steps, cycle = steps.reduce((n, st) => n + st[1] * 1000, 0);
    let state = 'idle', raf = 0, last = 0, el = 0, curIdx = -1;            // idle | run | pause ; el = tempo ativo (ms), sem contar pausas
    core.style.transition = 'none';                                        // quem anima é o relógio abaixo, em sincronia com o texto
    const setScale = (k) => { const lo = lowMotion(); const v = lo ? 0.82 + (k - 0.6) * 0.45 : k; core.style.transform = 'scale(' + v.toFixed(4) + ')'; };
    const showRing = (p) => ring.style.setProperty('--p', Math.min(1, Math.max(0, p)).toFixed(4));
    setScale(LVL.small);
    function frame(now) {
      if (state !== 'run') return;
      const dt = Math.min(120, now - last); last = now; el += dt;
      if (el >= total) return finish();
      let pos = el % cycle, i = 0;
      while (pos >= steps[i][1] * 1000) { pos -= steps[i][1] * 1000; i++; }
      const [name, secs, size] = steps[i], dur = secs * 1000;
      if (i !== curIdx) { curIdx = i; phaseEl.textContent = name; orb.dataset.size = size; live(name); }
      const from = LVL[steps[(i + steps.length - 1) % steps.length][2]], to = LVL[size];
      setScale(from + (to - from) * ease(pos / dur));
      showRing(pos / dur);
      countEl.textContent = Math.max(1, Math.ceil((dur - pos) / 1000));
      meter.style.width = Math.min(100, (el / total) * 100) + '%';
      raf = requestAnimationFrame(frame);
    }
    const cancel = () => { cancelAnimationFrame(raf); raf = 0; };
    cleanups.push(() => { cancel(); state = 'idle'; });
    function resetVisual() { orb.dataset.size = 'small'; setScale(LVL.small); showRing(0); curIdx = -1; countEl.textContent = ''; meter.style.width = '0'; }
    function finish() {
      cancel(); state = 'idle'; resetVisual();
      phaseEl.textContent = 'Sessão concluída'; meter.style.width = '100%';
      go_.innerHTML = ICONS.rotate + ' Repetir'; stop.hidden = true;
      live('Sessão de respiração concluída.');
      $('#br-end').innerHTML = '<div class="tw-done-msg"><p>Bom trabalho. Como você está agora?</p><button type="button" class="tw-act" id="br-check">' + ICONS.heart + ' Registrar como estou</button></div>';
      $('#br-check').onclick = () => go('estou', true);
    }
    go_.onclick = () => {
      if (state === 'run') { cancel(); state = 'pause'; go_.innerHTML = ICONS.play + ' Continuar'; phaseEl.textContent = 'Em pausa'; live('Em pausa.'); return; }   // congela o círculo no tamanho atual
      if (state === 'idle') { el = 0; curIdx = -1; meter.style.width = '0'; $('#br-end').innerHTML = ''; }
      else curIdx = -1;                                                                                                                                       // retomando: reescreve a etapa atual
      state = 'run'; stop.hidden = false; go_.innerHTML = ICONS.pause + ' Pausar'; last = performance.now(); raf = requestAnimationFrame(frame);
    };
    stop.onclick = () => { cancel(); state = 'idle'; el = 0; resetVisual(); phaseEl.textContent = 'Pronto para começar?'; go_.innerHTML = ICONS.play + ' Começar'; stop.hidden = true; $('#br-end').innerHTML = ''; live('Parado.'); };
  }

  /* =====================================================================
     COMO ESTOU — termômetro pessoal (registros só neste navegador)
     ===================================================================== */
  const LEVELS = [
    { n: 1, c: '#5CCB96', name: 'Calmo', d: 'Corpo e mente tranquilos.', tip: 'Bom momento para algo que importa ou para algo de que você gosta.', to: ['foco', 'agora'] },
    { n: 2, c: '#A8D86A', name: 'Um pouco agitado', d: 'Percebo alguma tensão ou inquietação.', tip: 'Uma pausa curta agora pode ajudar antes que a tensão cresça.', to: ['respiracao', 'comunicacao'] },
    { n: 3, c: '#F0B94A', name: 'Agitado', d: 'Está difícil me concentrar ou ficar parado.', tip: 'Tente reduzir um estímulo (som, luz ou conversa) e respirar devagar.', to: ['respiracao', 'comunicacao'] },
    { n: 4, c: '#F0884A', name: 'Sobrecarregado', d: 'Há estímulo demais; preciso reduzir.', tip: 'Procure um lugar mais calmo e use poucas palavras. Os cartões de comunicação podem falar por você.', to: ['crise', 'comunicacao', 'respiracao'] },
    { n: 5, c: '#FF6E6E', name: 'No limite', d: 'Preciso de ajuda e de espaço agora.', tip: 'Você não precisa resolver nada agora. Priorize conforto e segurança e chame uma pessoa de confiança.', to: ['crise', 'comunicacao'] },
  ];
  const CAUSES = ['Barulho', 'Luz forte', 'Muita gente', 'Mudança de planos', 'Cansaço', 'Fome ou sede', 'Não sei'];

  function renderCheckin(panel) {
    let level = 0; const causes = new Set();
    const log = () => load('estou', []);
    panel.innerHTML = stage(`
      <p class="tw-sub">Escolha o que mais se parece com agora. Não há resposta certa ou errada, e isso não é uma avaliação: é só uma forma de você se perceber.</p>
      <fieldset class="tw-scale" style="border:0;padding:0;margin:0"><legend class="sr-only">Como você está agora?</legend>
        ${LEVELS.map((l) => `<label class="tw-lvl" style="--lc:${l.c}"><input type="radio" name="lvl" value="${l.n}"><span class="tw-lvl-n" aria-hidden="true">${l.n}</span><b>${l.name}</b><small>${l.d}</small></label>`).join('')}
      </fieldset>
      <div id="ck-after" style="display:contents"></div>
      <div id="ck-hist" style="display:contents"></div>`, { left: false });

    const after = $('#ck-after');
    function renderAfter() {
      const l = LEVELS[level - 1];
      after.innerHTML = `
        <div class="tw-tip" style="--c:${l.c}" id="ck-tip">
          <p>${esc(l.tip)}</p>
          <div class="tw-actions" style="justify-content:flex-start">${l.to.map((id, i) => `<button type="button" class="tw-act ${i === 0 ? 'primary' : ''}" data-go="${id}">${byId(id).icon}${esc(byId(id).label)}</button>`).join('')}</div>
          ${level === 5 ? '<p class="tw-note">Se houver risco imediato de ferimento, dificuldade para respirar ou outra emergência, procure o serviço de emergência da sua região.</p>' : ''}
        </div>
        <div class="tw-say" style="--c:${l.c}">
          <label id="ck-cl">O que pode estar pesando? (opcional)</label>
          <div class="tw-chips" role="group" aria-labelledby="ck-cl">${CAUSES.map((c) => `<button type="button" class="tw-chip" data-cause="${esc(c)}" aria-pressed="${causes.has(c)}">${esc(c)}</button>`).join('')}</div>
        </div>
        <div class="tw-actions"><button type="button" class="tw-act primary" id="ck-save">Salvar neste navegador</button></div>`;
      $$('[data-go]', after).forEach((b) => { b.onclick = () => go(b.dataset.go, true); });
      $$('[data-cause]', after).forEach((b) => { b.onclick = () => { const c = b.dataset.cause; if (causes.has(c)) causes.delete(c); else causes.add(c); b.setAttribute('aria-pressed', causes.has(c)); }; });
      $('#ck-save').onclick = () => {
        const all = log(); all.push({ t: new Date().toISOString(), l: level, c: [...causes] });
        if (!store('estou', all.slice(-60))) { toast('Não foi possível salvar neste navegador.', 'error'); return; }
        toast('Registro salvo neste navegador.'); live('Registro salvo.');
        level = 0; causes.clear(); after.innerHTML = ''; $$('input[name="lvl"]', panel).forEach((i) => { i.checked = false; });
        renderHist();
      };
    }
    $$('input[name="lvl"]', panel).forEach((i) => { i.onchange = () => { level = Number(i.value); renderAfter(); live(`${LEVELS[level - 1].name}. ${LEVELS[level - 1].tip}`); }; });

    function renderHist() {
      const all = log();
      const box = $('#ck-hist');
      if (!all.length) { box.innerHTML = '<p class="tw-note">Seus registros aparecem aqui e ficam somente neste navegador. Eles ajudam você a perceber o que costuma pesar.</p>'; return; }
      const last = all.slice(-14);
      const counts = {}; all.forEach((e) => (e.c || []).forEach((c) => { if (c !== 'Não sei') counts[c] = (counts[c] || 0) + 1; }));
      const top = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 3);
      const when = (iso) => new Date(iso).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
      box.innerHTML = `
        <div class="tw-hist">
          <h3 style="margin:0;font:600 18px var(--display)">Seus últimos registros</h3>
          <ul class="tw-hist-bars" role="img" aria-label="Últimos ${last.length} registros, do mais antigo ao mais recente: ${last.map((e) => LEVELS[e.l - 1].name).join(', ')}.">${last.map((e) => `<li style="--lc:${LEVELS[e.l - 1].c};--lv:${e.l}"></li>`).join('')}</ul>
          ${all.length >= 5 && top.length ? `<p class="tw-note" style="max-width:none">O que você mais apontou: ${top.map(([c, n]) => `${esc(c.toLowerCase())} (${n}×)`).join(', ')}.</p>` : ''}
          <ul class="tw-hist-list">${all.slice(-5).reverse().map((e) => `<li><time>${when(e.t)}</time><b>${e.l} · ${LEVELS[e.l - 1].name}</b>${(e.c || []).length ? `<em>${e.c.map(esc).join(', ')}</em>` : ''}</li>`).join('')}</ul>
          <div class="tw-actions" style="justify-content:flex-start"><button type="button" class="tw-act" id="ck-clear">${ICONS.trash} Apagar registros</button></div>
        </div>`;
      $('#ck-clear').onclick = async () => {
        const ok = await confirmConectTea({ title: 'Apagar registros?', message: 'Os registros deste termômetro serão removidos deste navegador.', confirmText: 'Apagar', danger: true });
        if (ok) { store('estou', []); renderHist(); toast('Registros apagados.'); }
      };
    }
    renderHist();
  }

  /* =====================================================================
     MODO CRISE (conteúdo e contato de apoio preservados)
     ===================================================================== */
  function renderCrisis(panel) {
    const steps = [
      ['Reduza os estímulos', 'Se for possível, diminua luz, som, movimento e outras demandas do ambiente.'],
      ['Dê espaço', 'Evite tocar ou exigir contato visual sem consentimento.'],
      ['Use comunicação simples', 'Prefira frases curtas e tempo suficiente para resposta.'],
      ['Ofereça escolhas pequenas', 'Duas opções simples podem ser mais fáceis do que perguntas muito abertas.'],
      ['Respeite o tempo', 'A pessoa pode precisar de tempo e silêncio para se reorganizar.'],
    ];
    const getSupport = () => { try { return JSON.parse(localStorage.getItem('conectTea:supportContact') || '{}'); } catch { return {}; } };
    const support = getSupport();
    const dim = document.documentElement.classList.contains('sensory-dim');
    panel.innerHTML = stage(`
      <h2 style="font-size:clamp(28px,4vw,40px)">Uma etapa de cada vez.</h2>
      <p class="tw-sub">Use apenas o que fizer sentido para a situação. Este recurso é informativo e não substitui atendimento profissional ou emergência.</p>
      <ol class="tw-steps">${steps.map((s) => `<li><div><strong>${s[0]}</strong><p>${s[1]}</p></div></li>`).join('')}</ol>
      <div class="tw-actions">
        <button type="button" class="tw-act primary" id="cr-breath">${ICONS.wind} Respirar comigo</button>
        <button type="button" class="tw-act" id="cr-cards">${ICONS.messageCircle} Cartões de comunicação</button>
        <button type="button" class="tw-act" id="cr-dim" aria-pressed="${dim}">${ICONS.moon} Reduzir estímulos visuais</button>
      </div>
      <div class="tw-support">
        <strong>Contato de apoio</strong>
        <p>Salve uma pessoa de confiança para ligar rapidamente daqui. O contato fica somente neste navegador.</p>
        <div class="tw-form"><input class="input" id="support-name" placeholder="Nome" aria-label="Nome do contato" value="${esc(support.name || '')}" autocomplete="off"><input class="input" id="support-phone" type="tel" placeholder="Telefone" aria-label="Telefone do contato" value="${esc(support.phone || '')}" autocomplete="off"><button type="button" class="tw-act" id="save-support">Salvar</button></div>
        <div class="tw-actions" id="support-actions" style="justify-content:flex-start"></div>
      </div>
      <div class="tw-support tw-trust" id="trust-box">
        <strong>Avisar uma pessoa de confiança por e-mail</strong>
        <p>Quando você escolher, o Conect TEA envia um e-mail curto para essa pessoa dizendo que você gostaria de apoio. Ele leva só o seu nome, sem detalhes. Você sempre confirma antes de enviar.</p>
        <div id="trust-body" aria-live="polite"><span class="tw-note">Carregando…</span></div>
      </div>
      <p class="tw-safety">O aviso por e-mail é um recurso a mais: não substitui ajuda de emergência nem profissional. Se houver risco imediato de ferimento, dificuldade para respirar, perda de consciência ou outra emergência médica, ligue 192 (SAMU) ou procure o serviço de emergência da sua região. Apoio emocional: CVV, 188, 24 horas.</p>`, { cls: 'tw-crisis' });
    // o título "Uma etapa de cada vez" aqui é um h2 de conteúdo; a seção já tem nome acessível
    $('#cr-breath').onclick = () => go('respiracao', true);
    $('#cr-cards').onclick = () => go('comunicacao', true);
    $('#cr-dim').onclick = (e) => {
      const on = document.documentElement.classList.toggle('sensory-dim');
      e.currentTarget.setAttribute('aria-pressed', on);
      toast(on ? 'Modo visual reduzido ativado.' : 'Modo visual reduzido desativado.');
    };
    function renderSupportActions() {
      const cur = getSupport(); const box = $('#support-actions');
      box.innerHTML = cur.phone
        ? `<a class="tw-act primary" href="tel:${esc(String(cur.phone).replace(/[^0-9+]/g, ''))}">${ICONS.phone} Ligar para ${esc(cur.name || 'contato')}</a><button type="button" class="tw-act" id="clear-support">Remover</button>`
        : '<span class="tw-note">Nenhum contato salvo.</span>';
      const clear = $('#clear-support');
      if (clear) clear.onclick = () => { localStorage.removeItem('conectTea:supportContact'); $('#support-name').value = ''; $('#support-phone').value = ''; renderSupportActions(); };
    }
    $('#save-support').onclick = () => {
      const name = $('#support-name').value.trim(), phone = $('#support-phone').value.trim();
      if (!phone) { toast('Digite um telefone para salvar.', 'error'); return; }
      localStorage.setItem('conectTea:supportContact', JSON.stringify({ name, phone }));
      renderSupportActions(); toast('Contato de apoio salvo neste navegador.');
    };
    renderSupportActions();

    // ---- aviso por e-mail para a pessoa de confiança (o envio é feito pelo servidor; aqui só pedimos e mostramos o resultado real) ----
    const trust = $('#trust-body');
    const firstName = () => { try { return String(JSON.parse(localStorage.getItem('conectTea:user') || '{}').name || '').split(' ')[0]; } catch { return ''; } };
    const say = (kind, msg) => { const r = $('#trust-result'); if (!r) return; r.className = 'tw-trust-msg ' + kind; r.setAttribute('role', kind === 'ok' ? 'status' : 'alert'); r.textContent = msg; };
    const apiMsg = (e) => (e && e.message) || 'Não foi possível concluir agora.';
    async function renderTrust(editing) {
      if (typeof DEMO_MODE !== 'undefined' && DEMO_MODE) { trust.innerHTML = '<span class="tw-note">O aviso por e-mail precisa do servidor do Conect TEA e não funciona no modo de demonstração. Entre pela API real para usar.</span>'; return; }
      let data;
      try { data = await api.get('/crisis/contact'); } catch (e) { trust.innerHTML = '<span class="tw-note">Não foi possível carregar este recurso agora. ' + esc(apiMsg(e)) + '</span>'; return; }
      if (data.available === false) { trust.innerHTML = '<span class="tw-note">Este recurso ainda não foi habilitado no banco de dados deste servidor.</span>'; return; }
      const c = data.contact;
      if (!c || editing) {
        trust.innerHTML = '<form class="tw-trust-form" id="trust-form" novalidate>' +
          '<label>Nome da pessoa de confiança<input class="input" id="tr-cname" maxlength="80" autocomplete="off" value="' + esc(c ? c.contactName : '') + '"></label>' +
          '<label>E-mail dessa pessoa<input class="input" id="tr-email" type="email" maxlength="190" autocomplete="off" value="' + esc(c ? c.contactEmail : '') + '"></label>' +
          '<label>Seu nome no aviso<input class="input" id="tr-sname" maxlength="60" autocomplete="off" value="' + esc(c ? c.senderName : firstName()) + '"></label>' +
          '<label class="tw-check"><input type="checkbox" id="tr-consent"> <span>Tenho autorização dessa pessoa para cadastrar o e-mail dela e enviar avisos quando eu escolher.</span></label>' +
          '<div class="tw-actions" style="justify-content:flex-start"><button type="submit" class="tw-act primary">Salvar pessoa de confiança</button>' + (c ? '<button type="button" class="tw-act" id="tr-cancel">Cancelar</button>' : '') + '</div>' +
          '<p id="trust-result" class="tw-trust-msg"></p></form>';
        $('#trust-form').onsubmit = async (ev) => {
          ev.preventDefault();
          const body = { contactName: $('#tr-cname').value.trim(), contactEmail: $('#tr-email').value.trim(), senderName: $('#tr-sname').value.trim(), consent: $('#tr-consent').checked };
          if (!body.contactName || !body.contactEmail || !body.senderName) return say('err', 'Preencha o nome da pessoa, o e-mail e o seu nome no aviso.');
          if (!body.consent) return say('err', 'Marque a confirmação de autorização para continuar.');
          try { await api.put('/crisis/contact', body); toast('Pessoa de confiança salva.'); renderTrust(false); } catch (e) { say('err', apiMsg(e)); }
        };
        const cancel = $('#tr-cancel'); if (cancel) cancel.onclick = () => renderTrust(false);
        return;
      }
      trust.innerHTML = '<p class="tw-trust-who"><b>' + esc(c.contactName) + '</b> · ' + esc(c.contactEmail) + '<br><small>No aviso, seu nome aparece como “' + esc(c.senderName) + '”.</small></p>' +
        (data.emailConfigured ? '' : '<p class="tw-trust-msg err" role="note">O envio por e-mail ainda não foi ativado neste servidor, então o aviso não será enviado. Você pode ligar para a pessoa pelo contato de apoio acima.</p>') +
        '<div class="tw-actions" style="justify-content:flex-start"><button type="button" class="tw-act primary" id="tr-send"' + (data.emailConfigured ? '' : ' disabled') + '>Avisar ' + esc(c.contactName) + ' agora</button><button type="button" class="tw-act" id="tr-edit">Alterar</button><button type="button" class="tw-act" id="tr-del">Remover</button></div>' +
        '<p id="trust-result" class="tw-trust-msg"></p>';
      $('#tr-edit').onclick = () => renderTrust(true);
      $('#tr-del').onclick = async () => {
        const ok = await confirmConectTea({ title: 'Remover pessoa de confiança?', message: 'O e-mail e o nome dessa pessoa serão apagados da sua conta.', confirmText: 'Remover', danger: true });
        if (!ok) return; try { await api.delete('/crisis/contact'); toast('Pessoa removida.'); renderTrust(false); } catch (e) { say('err', apiMsg(e)); }
      };
      $('#tr-send').onclick = async (ev) => {
        const btn = ev.currentTarget;
        const ok = await confirmConectTea({ title: 'Enviar o aviso agora?', message: 'Vamos enviar um e-mail para ' + c.contactName + ' (' + c.contactEmail + ') dizendo que você não está bem e gostaria de apoio. O e-mail leva só o nome “' + c.senderName + '”, sem mais detalhes.', confirmText: 'Enviar aviso' });
        if (!ok) return;
        btn.disabled = true; say('', 'Enviando…');
        try {
          const r = await api.post('/crisis/alert', { confirm: true });
          say('ok', r.message || 'O serviço de e-mail aceitou o aviso.'); live('Aviso aceito pelo serviço de e-mail.');
        } catch (e) { say('err', apiMsg(e)); live('O aviso não foi enviado.'); }
        finally { setTimeout(() => { if (btn.isConnected && data.emailConfigured) btn.disabled = false; }, 4000); }   // evita duplo clique; o servidor também limita
      };
    }
    renderTrust(false);
  }

  /* =====================================================================
     MODO FOCO — disco de tempo (o arco encolhe conforme o tempo passa)
     ===================================================================== */
  const R_DISC = 88, C_DISC = 2 * Math.PI * R_DISC;
  let fDur = 25 * 60, fRemain = 25 * 60, fEnd = 0, fRunning = false, fIntent = '';

  function renderFocus(panel) {
    panel.innerHTML = stage(`<div class="tw-split"><div class="tw-ctl">
      <p class="tw-sub">Escolha um período e concentre-se em uma atividade por vez. Sem sons e sem interrupções: o disco mostra quanto tempo ainda resta.</p>
      <div class="tw-label">Duração</div>
      <div class="tw-seg" role="group" aria-label="Duração">${[5, 15, 25, 45].map((m) => `<button type="button" data-min="${m}" aria-pressed="${fDur === m * 60}">${m} min</button>`).join('')}</div>
      <div class="tw-form" style="max-width:360px"><input class="input" id="fo-custom" type="number" inputmode="numeric" min="1" max="180" placeholder="Outro tempo (min)" aria-label="Outro tempo, em minutos"><button type="button" class="tw-act" id="fo-apply">Usar</button></div>
      <div id="fo-intent" class="tw-intent"></div>
      <div class="tw-actions"><button type="button" class="tw-act primary" id="fo-go"></button><button type="button" class="tw-act" id="fo-reset">${ICONS.rotate} Reiniciar</button></div>
      <div id="fo-end"></div>
      </div><div class="tw-vis">
      <div class="tw-disc" role="timer" aria-label="Tempo restante"><svg viewBox="0 0 200 200" aria-hidden="true"><circle class="trk" cx="100" cy="100" r="${R_DISC}"/><circle class="arc" id="fo-arc" cx="100" cy="100" r="${R_DISC}" stroke-dasharray="${C_DISC} ${C_DISC}"/></svg>
        <div class="tw-disc-in"><span class="tw-time" id="fo-time">25:00</span><small id="fo-state">pronto</small></div></div>
      </div></div>`);
    const time = $('#fo-time'), arc = $('#fo-arc'), st = $('#fo-state'), go_ = $('#fo-go');

    function paintIntent() {
      $('#fo-intent').innerHTML = fRunning
        ? (fIntent ? `<p class="tw-focus-now"><span class="tw-label" style="display:block;margin-bottom:6px">Foco agora</span>${esc(fIntent)}</p>` : '')
        : `<input class="input" id="fo-int" maxlength="80" placeholder="No que vou focar? (opcional)" aria-label="No que vou focar" value="${esc(fIntent)}" autocomplete="off">`;
      const i = $('#fo-int'); if (i) i.oninput = () => { fIntent = i.value; };
    }
    function paint() {
      time.textContent = fmt(fRemain);
      arc.setAttribute('stroke-dasharray', `${(C_DISC * fRemain) / fDur} ${C_DISC}`);
      st.textContent = fRunning ? 'em foco' : (fRemain === 0 ? 'concluído' : (fRemain === fDur ? 'pronto' : 'em pausa'));
      go_.innerHTML = fRunning ? `${ICONS.pause} Pausar` : `${ICONS.play} ${fRemain < fDur && fRemain > 0 ? 'Continuar' : 'Iniciar'}`;
      go_.disabled = fRemain === 0;
      document.title = fRunning ? `${fmt(fRemain)} · Foco — Conect TEA` : byId('foco').label + ' — Conect TEA';
      $$('[data-min]', panel).forEach((b) => b.setAttribute('aria-pressed', fDur === Number(b.dataset.min) * 60));
      $('#fo-reset').disabled = false;
    }
    function setDur(min) {
      min = Math.max(1, Math.min(180, Math.round(min)));
      fDur = fRemain = min * 60; fRunning = false; stopTimers(); $('#fo-end').innerHTML = ''; paintIntent(); paint();
    }
    function finish() {
      fRunning = false; fRemain = 0; stopTimers(); paintIntent(); paint(); live('Tempo concluído.');
      $('#fo-end').innerHTML = `<div class="tw-done-msg"><p>Tempo concluído. Uma pausa curta ajuda a recomeçar com mais calma.</p>
        <div class="tw-actions"><button type="button" class="tw-act primary" id="fo-pause5">Pausa de 5 min</button><button type="button" class="tw-act" id="fo-breath">${ICONS.wind} Respirar</button></div></div>`;
      $('#fo-pause5').onclick = () => { setDur(5); }; $('#fo-breath').onclick = () => go('respiracao', true);
    }
    function loop() { fRemain = Math.max(0, Math.ceil((fEnd - Date.now()) / 1000)); if (fRemain <= 0) finish(); else paint(); }
    function run() { fEnd = Date.now() + fRemain * 1000; fRunning = true; every(loop, 500); paintIntent(); paint(); }

    $$('[data-min]', panel).forEach((b) => { b.onclick = () => setDur(Number(b.dataset.min)); });
    $('#fo-apply').onclick = () => { const v = Number($('#fo-custom').value); if (v >= 1) setDur(v); else toast('Digite de 1 a 180 minutos.', 'error'); };
    $('#fo-custom').onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); $('#fo-apply').click(); } };
    go_.onclick = () => {
      if (fRunning) { fRunning = false; stopTimers(); paintIntent(); paint(); return; }
      $('#fo-end').innerHTML = ''; run();
    };
    $('#fo-reset').onclick = () => setDur(fDur / 60);
    if (fRunning) { fEnd = fEnd || Date.now() + fRemain * 1000; every(loop, 500); }
    paintIntent(); paint();
  }

  /* =====================================================================
     CRONÔMETRO
     ===================================================================== */
  let swMs = 0, swAt = 0, swRunning = false, swLaps = [];
  function renderStopwatch(panel) {
    const now = () => swMs + (swRunning ? Date.now() - swAt : 0);
    panel.innerHTML = stage(`
      <p class="tw-sub">Toque em “Marcar” para registrar uma etapa sem parar o tempo.</p>
      <div class="tw-bigtime" id="sw-time" role="timer" aria-label="Tempo decorrido">00:00</div>
      <div class="tw-actions"><button type="button" class="tw-act primary" id="sw-go"></button><button type="button" class="tw-act" id="sw-lap">Marcar</button><button type="button" class="tw-act" id="sw-reset">${ICONS.rotate} Zerar</button></div>
      <ol class="tw-laps" id="sw-laps" aria-label="Marcas"></ol>`);
    const time = $('#sw-time'), go_ = $('#sw-go');
    function paint() {
      time.textContent = fmt(now() / 1000);
      go_.innerHTML = swRunning ? `${ICONS.pause} Pausar` : `${ICONS.play} ${swMs ? 'Continuar' : 'Iniciar'}`;
      $('#sw-lap').disabled = !swRunning; $('#sw-reset').disabled = !swMs && !swRunning;
      $('#sw-laps').innerHTML = swLaps.map((l, i) => `<li><span>Marca ${i + 1}</span><b>${fmt(l.total / 1000)}</b><span>+${fmt(l.split / 1000)}</span></li>`).reverse().join('');
    }
    go_.onclick = () => {
      if (swRunning) { swMs += Date.now() - swAt; swRunning = false; stopTimers(); }
      else { swAt = Date.now(); swRunning = true; every(() => { time.textContent = fmt(now() / 1000); }, 250); }
      paint();
    };
    $('#sw-lap').onclick = () => { const t = now(), prev = swLaps.length ? swLaps[swLaps.length - 1].total : 0; swLaps.push({ total: t, split: t - prev }); paint(); live(`Marca ${swLaps.length}: ${fmt(t / 1000)}`); };
    $('#sw-reset').onclick = () => { swMs = 0; swRunning = false; swLaps = []; stopTimers(); paint(); };
    if (swRunning) every(() => { time.textContent = fmt(now() / 1000); }, 250);
    paint();
  }

  /* =====================================================================
     CHECKLIST (API real)
     ===================================================================== */
  function renderChecklist(panel) {
    panel.innerHTML = stage(`
      <p class="tw-sub">Marque cada passo ao terminar. O progresso do dia aparece logo abaixo.</p>
      <div class="tw-progress" id="cl-prog"></div>
      <ul class="tw-list" id="cl-list" aria-label="Itens do checklist"></ul>
      <div id="cl-empty"></div>
      <form class="tw-form tw-add" id="cl-form"><label class="sr-only" for="cl-in">Novo item</label><input class="input" id="cl-in" maxlength="120" placeholder="Adicionar um passo…" autocomplete="off"><button class="tw-act primary" type="submit">${ICONS.plus} Adicionar</button></form>`, { left: true });
    const SUG = ['Arrumar a mochila', 'Escovar os dentes', 'Beber água', 'Separar a roupa de amanhã'];
    async function refresh(focusId) {
      let items;
      try { items = (await api.get('/tools/checklist')).items || []; }
      catch { $('#cl-empty').innerHTML = `<div class="tw-empty"><p>Não foi possível carregar o checklist agora.</p><button type="button" class="tw-act" id="cl-retry">Tentar de novo</button></div>`; $('#cl-retry').onclick = () => refresh(); return; }
      const done = items.filter((i) => i.done).length, pct = items.length ? Math.round((done / items.length) * 100) : 0;
      $('#cl-prog').innerHTML = items.length ? `<div class="tw-progress-top"><span><b>${done}</b> de ${items.length} concluídos</span><span>${pct}%</span></div><div class="tw-bar" role="progressbar" aria-label="Progresso do checklist" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><i style="width:${pct}%"></i></div>` : '';
      $('#cl-list').innerHTML = items.map((i) => `<li class="tw-row ${i.done ? 'is-done' : ''}"><label class="tw-check"><input type="checkbox" ${i.done ? 'checked' : ''} data-toggle="${i.id}" aria-label="${esc(i.label)}"><span>${CHECK}</span></label><span class="tw-row-label">${esc(i.label)}</span><button type="button" class="tw-ic-btn danger" data-del="${i.id}" aria-label="Remover ${esc(i.label)}">${ICONS.trash}</button></li>`).join('');
      $('#cl-empty').innerHTML = items.length ? '' : `<div class="tw-empty"><p>Nenhum passo ainda. Escreva o seu abaixo ou comece por uma sugestão:</p><div class="tw-chips">${SUG.map((s) => `<button type="button" class="tw-chip" data-sug="${esc(s)}">${ICONS.plus}${esc(s)}</button>`).join('')}</div></div>`;
      $$('[data-toggle]').forEach((cb) => { cb.onchange = async () => { await api.put(`/tools/checklist/${cb.dataset.toggle}/toggle`); refresh(cb.dataset.toggle); }; });
      $$('[data-del]').forEach((b) => { b.onclick = async () => { await api.delete(`/tools/checklist/${b.dataset.del}`); live('Item removido.'); refresh(); $('#cl-in').focus(); }; });
      $$('[data-sug]').forEach((b) => { b.onclick = async () => { await api.post('/tools/checklist', { label: b.dataset.sug }); refresh(); }; });
      if (focusId) { const f = $(`[data-toggle="${focusId}"]`); if (f) f.focus(); }
    }
    $('#cl-form').addEventListener('submit', async (e) => {
      e.preventDefault(); const input = $('#cl-in'); const v = input.value.trim(); if (!v) return;
      await api.post('/tools/checklist', { label: v }); input.value = ''; await refresh(); input.focus();
    });
    refresh();
  }

  /* =====================================================================
     AGENDA E LEMBRETES (API real)
     ===================================================================== */
  function whenLabel(iso) {
    const d = new Date(iso); if (isNaN(d)) return '';
    const t0 = new Date(); t0.setHours(0, 0, 0, 0);
    const days = Math.round((new Date(d).setHours(0, 0, 0, 0) - t0) / 86400000);
    const hm = d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    if (days === 0) return `hoje às ${hm}`; if (days === 1) return `amanhã às ${hm}`;
    return d.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: '2-digit' }) + ` às ${hm}`;
  }
  function renderAgenda(panel) {
    panel.innerHTML = stage(`
      <p class="tw-sub">Registre compromissos e mudanças com antecedência. Saber o que vem ajuda a se preparar.</p>
      <p class="tw-note" id="ag-aviso">Os lembretes ficam salvos na sua conta e aparecem aqui e no Início. <strong>O Conect TEA não envia alerta na hora marcada</strong>: confira a agenda ou, se precisar de um aviso sonoro, use também o alarme do celular.</p>
      <form class="tw-form tw-add" id="ag-form"><label class="sr-only" for="ag-t">Novo lembrete</label><input class="input" id="ag-t" maxlength="120" placeholder="Novo lembrete…" autocomplete="off"><label class="sr-only" for="ag-d">Data e hora (opcional)</label><input type="datetime-local" class="input" id="ag-d" style="flex:0 1 230px"><button class="tw-act primary" type="submit">${ICONS.plus} Adicionar</button></form>
      <div id="ag-groups" class="tw-group" style="gap:22px"></div>`, { left: true });
    async function refresh(focusId) {
      let list;
      try { list = (await api.get('/tools/reminders')).reminders || []; }
      catch { $('#ag-groups').innerHTML = `<div class="tw-empty"><p>Não foi possível carregar a agenda agora.</p><button type="button" class="tw-act" id="ag-retry">Tentar de novo</button></div>`; $('#ag-retry').onclick = () => refresh(); return; }
      const t0 = new Date(); t0.setHours(0, 0, 0, 0); const t1 = new Date(t0); t1.setDate(t1.getDate() + 1);
      const open = list.filter((r) => !r.done);
      const dueOf = (r) => (r.due_at ? new Date(r.due_at) : null);
      const byDue = (a, b) => dueOf(a) - dueOf(b);
      const groups = [
        ['Hoje', open.filter((r) => { const d = dueOf(r); return d && d >= t0 && d < t1; }).sort(byDue)],
        ['Próximos', open.filter((r) => { const d = dueOf(r); return d && d >= t1; }).sort(byDue)],
        ['Sem horário', open.filter((r) => !dueOf(r))],
        ['Datas anteriores', open.filter((r) => { const d = dueOf(r); return d && d < t0; }).sort(byDue)],
        ['Concluídos', list.filter((r) => r.done)],
      ].filter((g) => g[1].length);
      $('#ag-groups').innerHTML = groups.length ? groups.map(([name, rows]) => `<div class="tw-group"><h3>${name}</h3><ul class="tw-list" aria-label="${name}">${rows.map((r) => `<li class="tw-row ${r.done ? 'is-done' : ''}"><label class="tw-check"><input type="checkbox" ${r.done ? 'checked' : ''} data-toggle="${r.id}" aria-label="${esc(r.title)}"><span>${CHECK}</span></label><span class="tw-row-label">${esc(r.title)}${r.due_at ? `<span class="tw-row-meta">${esc(whenLabel(r.due_at))}${!r.done && dueOf(r) < new Date() ? ' · horário já passou' : ''}</span>` : ''}</span><button type="button" class="tw-ic-btn danger" data-del="${r.id}" aria-label="Remover ${esc(r.title)}">${ICONS.trash}</button></li>`).join('')}</ul></div>`).join('')
        : `<div class="tw-empty"><p>Nenhum lembrete ainda. Adicione o primeiro acima.</p></div>`;
      $$('[data-toggle]').forEach((cb) => { cb.onchange = async () => { await api.put(`/tools/reminders/${cb.dataset.toggle}/toggle`); refresh(cb.dataset.toggle); }; });
      $$('[data-del]').forEach((b) => { b.onclick = async () => { await api.delete(`/tools/reminders/${b.dataset.del}`); live('Lembrete removido.'); refresh(); $('#ag-t').focus(); }; });
      if (focusId) { const f = $(`[data-toggle="${focusId}"]`); if (f) f.focus(); }
    }
    $('#ag-form').addEventListener('submit', async (e) => {
      e.preventDefault(); const t = $('#ag-t'), d = $('#ag-d'); if (!t.value.trim()) return;
      await api.post('/tools/reminders', { title: t.value.trim(), dueAt: d.value || null });
      t.value = ''; d.value = ''; await refresh(); t.focus();
    });
    refresh();
  }

  /* =====================================================================
     AGORA E DEPOIS — uma etapa por vez (etapas só neste navegador)
     ===================================================================== */
  const TEMPLATES = {
    'Manhã': ['Acordar', 'Escovar os dentes', 'Vestir a roupa', 'Tomar café', 'Arrumar a mochila'],
    'Escola': ['Chegar e guardar a mochila', 'Atividade da aula', 'Intervalo', 'Atividade da aula', 'Hora de ir embora'],
    'Noite': ['Jantar', 'Tomar banho', 'Vestir o pijama', 'Escovar os dentes', 'Hora de dormir'],
  };
  let anEdit = false;
  function renderNowNext(panel) {
    let steps = load('agora', []);
    const save = () => store('agora', steps);
    const paint = () => {
      const cur = steps.findIndex((s) => !s.done);
      if (!steps.length) anEdit = true;
      panel.innerHTML = stage(anEdit ? editView() : (cur === -1 ? doneView() : flowView(cur)), {});
      bind(cur);
    };
    function flowView(cur) {
      const next = steps.slice(cur + 1).find((s) => !s.done);
      const later = steps.slice(cur + 2).filter((s) => !s.done);
      const doneN = steps.filter((s) => s.done).length;
      return `
        <p class="tw-sub">Veja só o que importa neste momento. Quando terminar, toque em “Concluí” para passar para a próxima etapa.</p>
        <ol class="tw-dots" aria-label="Etapa ${cur + 1} de ${steps.length}">${steps.map((s, i) => `<li class="${s.done ? 'on' : ''} ${i === cur ? 'cur' : ''}"></li>`).join('')}</ol>
        <div class="tw-flow">
          <div class="tw-now"><span class="tw-label">Agora</span><p class="tw-now-text" id="an-now" tabindex="-1">${esc(steps[cur].label)}</p>
            <div class="tw-actions" style="justify-content:flex-start"><button type="button" class="tw-act primary" id="an-done">${CHECK} Concluí</button>${doneN ? `<button type="button" class="tw-act" id="an-back">${ICONS.arrowLeft} Voltar uma etapa</button>` : ''}</div></div>
          <div class="tw-next"><span class="tw-label">Depois</span><p>${next ? esc(next.label) : 'Esta é a última etapa.'}</p></div>
          ${later.length ? `<div><span class="tw-label">Mais tarde</span><ul class="tw-later" style="margin-top:8px">${later.map((s) => `<li>${esc(s.label)}</li>`).join('')}</ul></div>` : ''}
        </div>
        <div class="tw-actions"><button type="button" class="tw-act" id="an-edit">${ICONS.pencil} Editar etapas</button></div>`;
    }
    function doneView() {
      return `<div class="tw-done-msg"><p><b>Todas as etapas concluídas.</b> Você chegou ao fim da sequência.</p><div class="tw-actions"><button type="button" class="tw-act primary" id="an-again">${ICONS.rotate} Recomeçar</button><button type="button" class="tw-act" id="an-edit">${ICONS.pencil} Editar etapas</button></div></div>`;
    }
    function editView() {
      return `
        <p class="tw-sub">Monte a sequência na ordem em que as coisas vão acontecer. Dá para mudar quando quiser.</p>
        <div class="tw-edit">
          <h3>Etapas</h3>
          <form class="tw-form" id="an-form"><label class="sr-only" for="an-in">Nova etapa</label><input class="input" id="an-in" maxlength="80" placeholder="Ex.: Escovar os dentes" autocomplete="off"><button class="tw-act primary" type="submit">${ICONS.plus} Adicionar</button></form>
          ${steps.length ? `<ul class="tw-list">${steps.map((s, i) => `<li class="tw-row"><span class="tw-pos" aria-hidden="true">${i + 1}</span><span class="tw-row-label">${esc(s.label)}</span>
            <button type="button" class="tw-ic-btn" data-up="${i}" aria-label="Subir ${esc(s.label)}" ${i === 0 ? 'disabled' : ''}><span style="display:inline-grid;transform:rotate(180deg)">${ICONS.chevronDown}</span></button>
            <button type="button" class="tw-ic-btn" data-down="${i}" aria-label="Descer ${esc(s.label)}" ${i === steps.length - 1 ? 'disabled' : ''}>${ICONS.chevronDown}</button>
            <button type="button" class="tw-ic-btn danger" data-rm="${i}" aria-label="Remover ${esc(s.label)}">${ICONS.trash}</button></li>`).join('')}</ul>` : ''}
          <div><span class="tw-label">Começar por um modelo (você pode editar depois)</span><div class="tw-chips" style="margin-top:8px">${Object.keys(TEMPLATES).map((k) => `<button type="button" class="tw-chip" data-tpl="${k}">${esc(k)}</button>`).join('')}</div></div>
          ${steps.length ? `<div class="tw-actions" style="justify-content:flex-start"><button type="button" class="tw-act primary" id="an-ok">Usar esta sequência</button><button type="button" class="tw-act" id="an-clear">${ICONS.trash} Limpar tudo</button></div>` : ''}
        </div>
        <p class="tw-note">As etapas ficam salvas somente neste navegador.</p>`;
    }
    function bind(cur) {
      const on = (id, fn) => { const e = $('#' + id); if (e) e.onclick = fn; };
      on('an-done', () => { steps[cur].done = true; save(); paint(); const n = $('#an-now'); if (n) n.focus(); live(cur + 1 < steps.length ? 'Etapa concluída.' : 'Todas as etapas concluídas.'); });
      on('an-back', () => { const last = steps.map((s) => s.done).lastIndexOf(true); if (last >= 0) { steps[last].done = false; save(); paint(); const n = $('#an-now'); if (n) n.focus(); } });
      on('an-again', () => { steps.forEach((s) => { s.done = false; }); save(); paint(); });
      on('an-edit', () => { anEdit = true; paint(); $('#an-in')?.focus(); });
      on('an-ok', () => { anEdit = false; paint(); });
      on('an-clear', async () => { if (await confirmConectTea({ title: 'Limpar etapas?', message: 'Todas as etapas desta sequência serão removidas deste navegador.', confirmText: 'Limpar', danger: true })) { steps = []; save(); paint(); } });
      const form = $('#an-form');
      if (form) form.onsubmit = (e) => { e.preventDefault(); const i = $('#an-in'); const v = i.value.trim(); if (!v) return; steps.push({ id: uid(), label: v, done: false }); save(); paint(); $('#an-in').focus(); };
      $$('[data-rm]').forEach((b) => { b.onclick = () => { steps.splice(Number(b.dataset.rm), 1); save(); paint(); $('#an-in')?.focus(); }; });
      $$('[data-up]').forEach((b) => { b.onclick = () => { const i = Number(b.dataset.up); [steps[i - 1], steps[i]] = [steps[i], steps[i - 1]]; save(); paint(); $(`[data-up="${i - 1}"]`)?.focus(); }; });
      $$('[data-down]').forEach((b) => { b.onclick = () => { const i = Number(b.dataset.down); [steps[i + 1], steps[i]] = [steps[i], steps[i + 1]]; save(); paint(); $(`[data-down="${i + 1}"]`)?.focus(); }; });
      $$('[data-tpl]').forEach((b) => { b.onclick = () => { TEMPLATES[b.dataset.tpl].forEach((l) => steps.push({ id: uid(), label: l, done: false })); save(); paint(); }; });
    }
    paint();
  }

  /* =====================================================================
     CARTÕES DE COMUNICAÇÃO — mostrar ou falar (cartões próprios só neste navegador)
     ===================================================================== */
  const COMM = {
    preciso: { label: 'Preciso', c: '#FF8A7E', items: ['Preciso de uma pausa', 'Preciso de silêncio', 'Preciso de ajuda', 'Preciso de espaço', 'Preciso de mais tempo', 'Preciso ir ao banheiro', 'Preciso de água', 'Preciso sair daqui'] },
    sinto: { label: 'Estou sentindo', c: '#F0B94A', items: ['Está barulho demais', 'A luz está forte demais', 'Estou com muita ansiedade', 'Estou com muito cansaço', 'Estou com dor', 'Estou com fome', 'Estou em sobrecarga', 'Estou bem'] },
    quero: { label: 'Quero', c: '#5CCB96', items: ['Quero um lugar calmo', 'Quero conversar', 'Quero ir para casa', 'Quero fazer outra atividade', 'Quero beber água', 'Quero comer', 'Quero um tempo sem conversar'] },
    resp: { label: 'Responder', c: '#7FA7FF', items: ['Sim', 'Não', 'Não sei', 'Talvez', 'Agora não', 'Pode repetir, por favor?', 'Preciso de um tempo para pensar', 'Obrigado(a)'] },
  };
  let cmCat = 'preciso', cmEdit = false;

  function openCard(text, c, opener) {
    $$('.tw-show').forEach((e) => e.remove());
    const root = document.createElement('div');
    root.className = 'tw-show'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', 'Cartão de comunicação');
    const canSpeak = 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
    root.innerHTML = `<div class="tw-show-box" style="--c:${c}"><p class="tw-show-text">${esc(text)}</p>
      <div class="tw-actions">${canSpeak ? `<button type="button" class="tw-act primary" id="sh-say">${ICONS.volumeUp} Falar em voz alta</button>` : ''}<button type="button" class="tw-act" id="sh-close">${ICONS.x} Fechar</button></div>
      <p class="tw-show-note">${canSpeak ? 'A voz depende do navegador e do aparelho.' : 'Este navegador não tem voz sintetizada. O cartão pode ser mostrado na tela.'}</p></div>`;
    document.body.appendChild(root);
    const close = () => { try { window.speechSynthesis && speechSynthesis.cancel(); } catch { /* ignorar */ } root.remove(); document.removeEventListener('keydown', onKey, true); if (opener && document.body.contains(opener)) opener.focus(); };
    const onKey = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); close(); }
      if (e.key === 'Tab') { const f = $$('button', root); const first = f[0], last = f[f.length - 1]; if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); } }
    };
    document.addEventListener('keydown', onKey, true);
    $('#sh-close', root).onclick = close;
    root.addEventListener('click', (e) => { if (e.target === root) close(); });
    const say = $('#sh-say', root);
    if (say) say.onclick = () => {
      try {
        speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(text); u.lang = 'pt-BR'; u.rate = 0.95;
        const v = speechSynthesis.getVoices().find((x) => /^pt(-|_)?BR/i.test(x.lang)) || speechSynthesis.getVoices().find((x) => /^pt/i.test(x.lang));
        if (v) u.voice = v;
        speechSynthesis.speak(u);
      } catch { toast('Não foi possível falar neste navegador.', 'error'); }
    };
    cleanups.push(() => root.remove());
    (say || $('#sh-close', root)).focus();
  }

  function renderComm(panel) {
    let custom = load('comm', []);
    const paint = () => {
      const cat = COMM[cmCat];
      const mine = custom.filter((x) => x.cat === cmCat);
      panel.innerHTML = stage(`
        <p class="tw-sub">Toque em um cartão para mostrá-lo em tela cheia. Se quiser, o aparelho lê a frase em voz alta.</p>
        <form class="tw-say" id="cm-say"><label for="cm-text">Escrever algo agora</label>
          <div class="tw-form" style="max-width:none"><input class="input" id="cm-text" maxlength="140" placeholder="Digite o que quer dizer…" autocomplete="off"><button class="tw-act primary" type="submit">Mostrar</button></div></form>
        <div class="tw-seg" role="group" aria-label="Tipo de cartão">${Object.entries(COMM).map(([k, v]) => `<button type="button" data-cat="${k}" aria-pressed="${k === cmCat}" style="--c:${v.c}">${v.label}</button>`).join('')}</div>
        <ul class="tw-cards" aria-label="Cartões: ${esc(cat.label)}" style="--c:${cat.c}">
          ${cat.items.map((t, i) => `<li class="tw-card"><button type="button" class="tw-card-btn" data-card="p${i}">${esc(t)}</button></li>`).join('')}
          ${mine.map((m) => `<li class="tw-card"><button type="button" class="tw-card-btn" data-card="c${m.id}">${esc(m.text)}<small>Meu cartão</small></button>${cmEdit ? `<button type="button" class="tw-ic-btn danger" data-rm="${m.id}" aria-label="Remover cartão ${esc(m.text)}">${ICONS.trash}</button>` : ''}</li>`).join('')}
        </ul>
        <div class="tw-edit">
          <h3>Criar um cartão em “${esc(cat.label)}”</h3>
          <form class="tw-form" id="cm-new"><label class="sr-only" for="cm-new-t">Texto do novo cartão</label><input class="input" id="cm-new-t" maxlength="80" placeholder="Ex.: Quero ouvir música" autocomplete="off"><button class="tw-act" type="submit">${ICONS.plus} Adicionar</button></form>
          ${custom.length ? `<div class="tw-actions" style="justify-content:flex-start"><button type="button" class="tw-act" id="cm-edit" aria-pressed="${cmEdit}">${ICONS.pencil} ${cmEdit ? 'Concluir edição' : 'Remover meus cartões'}</button></div>` : ''}
        </div>
        <p class="tw-note">Seus cartões ficam salvos somente neste navegador. As frases prontas são sugestões: use as que fizerem sentido para você.</p>`, {});
      bind();
    };
    function bind() {
      const cat = COMM[cmCat];
      $$('[data-cat]').forEach((b) => { b.onclick = () => { cmCat = b.dataset.cat; cmEdit = false; paint(); $(`[data-cat="${cmCat}"]`).focus(); }; });
      $$('[data-card]').forEach((b) => { b.onclick = () => openCard(b.firstChild.textContent, cat.c, b); });
      $('#cm-say').onsubmit = (e) => { e.preventDefault(); const v = $('#cm-text').value.trim(); if (v) openCard(v, cat.c, $('#cm-text')); };
      $('#cm-new').onsubmit = (e) => { e.preventDefault(); const v = $('#cm-new-t').value.trim(); if (!v) return; custom.push({ id: uid(), cat: cmCat, text: v }); store('comm', custom); paint(); live('Cartão adicionado.'); $('#cm-new-t').focus(); };
      const ed = $('#cm-edit'); if (ed) ed.onclick = () => { cmEdit = !cmEdit; paint(); $('#cm-edit')?.focus(); };
      $$('[data-rm]').forEach((b) => { b.onclick = () => { custom = custom.filter((x) => x.id !== b.dataset.rm); store('comm', custom); if (!custom.length) cmEdit = false; paint(); live('Cartão removido.'); }; });
    }
    paint();
  }

  renderTabs();
  renderPanel();
  const back = $('#tw-back');
  if (solo) {
    $('#tw-layout').classList.add('tw-solo');
    back.hidden = false; $('#tw-back-ic').innerHTML = ICONS.arrowLeft;
    $('#tw-eyebrow').hidden = true; $('#tw-others').hidden = false;
  } else {
    const nav = $('.tw-tabs'); nav.classList.add('is-top'); $('#tool-panel').before(nav);
  }
})();
