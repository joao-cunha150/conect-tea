(async function () {
  const user = await requireAuth();
  if (!user) return;
  renderTopNav(user, 'configuracoes');
  renderSettingsSidebar('ferramentas');

  const tabs = [
    { id: 'foco', label: 'Modo foco', icon: ICONS.timer },
    { id: 'cronometro', label: 'Cronômetro', icon: ICONS.watch },
    { id: 'checklist', label: 'Checklist', icon: ICONS.listChecks },
    { id: 'agenda', label: 'Agenda', icon: ICONS.calendarClock },
    { id: 'respiracao', label: 'Respiração guiada', icon: ICONS.wind },
    { id: 'crise', label: 'Modo crise', icon: ICONS.lifebuoy, crisis: true },
  ];
  // ?modo= abre a aba pedida (foco, cronometro, checklist, agenda, respiracao, crise). Antes só "crise" funcionava e os
  // demais links do sistema (plano, busca, painel) caíam sempre no Modo foco.
  let active = tabs.some((t) => t.id === qs('modo')) ? qs('modo') : 'foco';

  function renderTabs() {
    document.getElementById('tools-tabs').innerHTML = tabs.map((t) => `
      <button class="tools-tab ${t.crisis ? 'crisis' : ''} ${active === t.id ? 'active' : ''}" data-tab="${t.id}">${t.icon} ${t.label}</button>`).join('');
    document.querySelectorAll('[data-tab]').forEach((btn) => {
      btn.onclick = () => { active = btn.getAttribute('data-tab'); renderTabs(); renderPanel(); };
    });
  }

  function formatTime(totalSeconds) {
    const m = Math.floor(totalSeconds / 60).toString().padStart(2, '0');
    const s = Math.floor(totalSeconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  }

  let focusTimer = null, focusDuration = 25 * 60, focusRemaining = 25 * 60, focusRunning = false;
  let stopwatchTimer = null, stopwatchSeconds = 0, stopwatchRunning = false;
  let breathingTimer = null;

  let stopSounds = null;

  function stopAllTimers() {
    clearInterval(focusTimer); focusTimer = null; focusRunning = false;
    clearInterval(stopwatchTimer); stopwatchTimer = null; stopwatchRunning = false;
    clearInterval(breathingTimer); breathingTimer = null;
    if (stopSounds) { stopSounds(); stopSounds = null; }
  }

  function renderPanel() {
    stopAllTimers();
    const panel = document.getElementById('tool-panel');

    if (active === 'foco') {
      panel.innerHTML = `
        <div class="card tool-panel">
          <h3>Modo foco</h3>
          <p>Escolha um período e concentre-se em uma atividade por vez, sem interrupções.</p>
          <div class="tools-tabs" id="focus-presets"></div>
          <div class="timer-display" id="focus-display">${formatTime(focusRemaining)}</div>
          <div class="timer-controls">
            <button class="btn btn-primary" id="focus-toggle"></button>
            <button class="btn btn-ghost" id="focus-reset">${ICONS.rotate} Reiniciar</button>
          </div>
        </div>`;
      function renderPresets() {
        document.getElementById('focus-presets').innerHTML = [15, 25, 45].map((m) => `
          <button class="tools-tab ${focusDuration === m * 60 ? 'active' : ''}" data-min="${m}">${m} min</button>`).join('');
        document.querySelectorAll('[data-min]').forEach((b) => {
          b.onclick = () => {
            focusDuration = Number(b.getAttribute('data-min')) * 60;
            focusRemaining = focusDuration;
            focusRunning = false;
            clearInterval(focusTimer);
            renderPresets();
            updateFocusUI();
          };
        });
      }
      function updateFocusUI() {
        document.getElementById('focus-display').textContent = formatTime(focusRemaining);
        document.getElementById('focus-toggle').innerHTML = (focusRunning ? ICONS.pause : ICONS.play) + (focusRunning ? ' Pausar' : ' Iniciar');
        document.getElementById('focus-toggle').disabled = focusRemaining === 0;
      }
      document.getElementById('focus-toggle').onclick = () => {
        focusRunning = !focusRunning;
        if (focusRunning) {
          focusTimer = setInterval(() => {
            focusRemaining--;
            if (focusRemaining <= 0) { focusRemaining = 0; clearInterval(focusTimer); focusRunning = false; }
            updateFocusUI();
          }, 1000);
        } else {
          clearInterval(focusTimer);
        }
        updateFocusUI();
      };
      document.getElementById('focus-reset').onclick = () => {
        clearInterval(focusTimer); focusRunning = false; focusRemaining = focusDuration; updateFocusUI();
      };
      renderPresets();
      updateFocusUI();
    }

    if (active === 'cronometro') {
      panel.innerHTML = `
        <div class="card tool-panel">
          <h3>Cronômetro</h3>
          <p>Use para medir a duração de atividades ou pausas.</p>
          <div class="timer-display" id="sw-display">${formatTime(stopwatchSeconds)}</div>
          <div class="timer-controls">
            <button class="btn btn-primary" id="sw-toggle"></button>
            <button class="btn btn-ghost" id="sw-reset">${ICONS.rotate} Zerar</button>
          </div>
        </div>`;
      function updateSwUI() {
        document.getElementById('sw-display').textContent = formatTime(stopwatchSeconds);
        document.getElementById('sw-toggle').innerHTML = (stopwatchRunning ? ICONS.pause : ICONS.play) + (stopwatchRunning ? ' Pausar' : ' Iniciar');
      }
      document.getElementById('sw-toggle').onclick = () => {
        stopwatchRunning = !stopwatchRunning;
        if (stopwatchRunning) stopwatchTimer = setInterval(() => { stopwatchSeconds++; updateSwUI(); }, 1000);
        else clearInterval(stopwatchTimer);
        updateSwUI();
      };
      document.getElementById('sw-reset').onclick = () => {
        clearInterval(stopwatchTimer); stopwatchRunning = false; stopwatchSeconds = 0; updateSwUI();
      };
      updateSwUI();
    }

    if (active === 'checklist') renderChecklist(panel);
    if (active === 'agenda') renderAgenda(panel);
    if (active === 'sons') stopSounds = renderSounds(panel);
    if (active === 'respiracao') renderBreathing(panel);
    if (active === 'crise') renderCrisis(panel);
  }

  async function renderChecklist(panel) {
    panel.innerHTML = `
      <div class="card tool-panel">
        <h3>Checklist</h3>
        <p>Organize tarefas e rotinas em passos simples.</p>
        <div id="checklist-items"></div>
        <form class="add-row" id="checklist-form">
          <input class="input" id="checklist-input" placeholder="Adicionar item…" />
          <button class="btn btn-primary" type="submit">${ICONS.plus}</button>
        </form>
      </div>`;

    async function load() {
      const data = await api.get('/tools/checklist');
      const list = document.getElementById('checklist-items');
      if (!data.items.length) { list.innerHTML = `<p style="color:var(--ink-faint)">Nenhum item ainda.</p>`; return; }
      list.innerHTML = data.items.map((item) => `
        <div class="checklist-item">
          <input type="checkbox" ${item.done ? 'checked' : ''} data-toggle="${item.id}" />
          <span class="label-text ${item.done ? 'done' : ''}" style="flex:1">${escapeHtml(item.label)}</span>
          <span data-del="${item.id}" style="cursor:pointer;color:var(--ink-faint)">${ICONS.trash}</span>
        </div>`).join('');
      list.querySelectorAll('[data-toggle]').forEach((cb) => cb.onchange = async () => { await api.put(`/tools/checklist/${cb.getAttribute('data-toggle')}/toggle`); load(); });
      list.querySelectorAll('[data-del]').forEach((del) => del.onclick = async () => { await api.delete(`/tools/checklist/${del.getAttribute('data-del')}`); load(); });
    }

    document.getElementById('checklist-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const input = document.getElementById('checklist-input');
      if (!input.value.trim()) return;
      await api.post('/tools/checklist', { label: input.value.trim() });
      input.value = '';
      load();
    });

    load();
  }

  async function renderAgenda(panel) {
    panel.innerHTML = `
      <div class="card tool-panel">
        <h3>Agenda e lembretes</h3>
        <p>Antecipe compromissos e mudanças na rotina.</p>
        <div id="reminder-items"></div>
        <form class="add-row" id="reminder-form">
          <input class="input" id="reminder-title" placeholder="Novo lembrete…" />
          <input type="datetime-local" class="input" id="reminder-due" style="max-width:200px" />
          <button class="btn btn-primary" type="submit">${ICONS.plus}</button>
        </form>
      </div>`;

    async function load() {
      const data = await api.get('/tools/reminders');
      const list = document.getElementById('reminder-items');
      if (!data.reminders.length) { list.innerHTML = `<p style="color:var(--ink-faint)">Nenhum lembrete ainda.</p>`; return; }
      list.innerHTML = data.reminders.map((r) => `
        <div class="reminder-item">
          <input type="checkbox" ${r.done ? 'checked' : ''} data-toggle="${r.id}" />
          <div style="flex:1">
            <div class="label-text ${r.done ? 'done' : ''}" style="font-weight:600">${escapeHtml(r.title)}</div>
            ${r.due_at ? `<div style="font-size:12.5px;color:var(--ink-faint)">${formatDateTime(r.due_at)}</div>` : ''}
          </div>
          <span data-del="${r.id}" style="cursor:pointer;color:var(--ink-faint)">${ICONS.trash}</span>
        </div>`).join('');
      list.querySelectorAll('[data-toggle]').forEach((cb) => cb.onchange = async () => { await api.put(`/tools/reminders/${cb.getAttribute('data-toggle')}/toggle`); load(); });
      list.querySelectorAll('[data-del]').forEach((del) => del.onclick = async () => { await api.delete(`/tools/reminders/${del.getAttribute('data-del')}`); load(); });
    }

    document.getElementById('reminder-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const title = document.getElementById('reminder-title');
      const due = document.getElementById('reminder-due');
      if (!title.value.trim()) return;
      await api.post('/tools/reminders', { title: title.value.trim(), dueAt: due.value || null });
      title.value = ''; due.value = '';
      load();
    });

    load();
  }

  function renderSounds(panel) {
    // Cada som toca o arquivo em frontend/assets/sounds/<arquivo> em loop.
    // Os arquivos ainda não existem neste projeto — é só colocar um .mp3
    // com o nome exato aqui embaixo dentro dessa pasta que o player já
    // funciona sozinho, sem precisar mexer em mais nada.
    const sounds = [
      { id: 'chuva', label: 'Chuva', icon: ICONS.volumeUp, file: 'chuva.mp3' },
      { id: 'ondas', label: 'Ondas do mar', icon: ICONS.volumeUp, file: 'ondas.mp3' },
      { id: 'floresta', label: 'Floresta', icon: ICONS.volumeUp, file: 'floresta.mp3' },
      { id: 'ruido-branco', label: 'Ruído branco', icon: ICONS.volumeUp, file: 'ruido-branco.mp3' },
      { id: 'vento', label: 'Vento suave', icon: ICONS.volumeUp, file: 'vento.mp3' },
      { id: 'silencio', label: 'Silêncio guiado', icon: ICONS.volumeUp, file: 'silencio.mp3' },
    ];
    let activeSound = null;
    let audioEl = null;

    panel.innerHTML = `
      <div class="card tool-panel">
        <h3>Sons ambientes</h3>
        <p>Selecione um som para ajudar no foco ou relaxamento sensorial.</p>
        <div class="sound-grid" id="sound-grid"></div>
        <div class="sound-volume-row" id="sound-volume-row" style="display:none">
          ${ICONS.volumeUp} <input type="range" id="sound-volume" min="0" max="1" step="0.05" value="0.6" />
        </div>
        <p id="sound-hint" class="sound-hint"></p>
        <div class="sound-setup-note">
          ${ICONS.fileText}
          <span>Para ativar o som de verdade, coloque um arquivo <code>.mp3</code> em <code>frontend/assets/sounds/</code> com o nome exato de cada card (ex: <code>chuva.mp3</code>). Sem o arquivo, o card só fica selecionado visualmente.</span>
        </div>
      </div>`;

    function stopAudio() {
      if (audioEl) { audioEl.pause(); audioEl = null; }
    }

    function render() {
      document.getElementById('sound-grid').innerHTML = sounds.map((s) => `
        <div class="sound-card ${activeSound === s.id ? 'active' : ''}" data-sound="${s.id}">
          <div class="sound-emoji">${s.icon}</div><strong style="font-size:13.5px">${s.label}</strong>
        </div>`).join('');

      document.querySelectorAll('[data-sound]').forEach((el) => {
        el.onclick = () => {
          const sound = sounds.find((s) => s.id === el.getAttribute('data-sound'));
          const hint = document.getElementById('sound-hint');
          const volumeRow = document.getElementById('sound-volume-row');

          if (activeSound === sound.id) {
            stopAudio();
            activeSound = null;
            hint.textContent = '';
            volumeRow.style.display = 'none';
            render();
            return;
          }

          stopAudio();
          activeSound = sound.id;
          volumeRow.style.display = 'flex';
          audioEl = new Audio(`assets/sounds/${sound.file}`);
          audioEl.loop = true;
          audioEl.volume = Number(document.getElementById('sound-volume')?.value ?? 0.6);
          audioEl.play()
            .then(() => { hint.textContent = `${sound.label} tocando em loop.`; hint.classList.remove('sound-hint-warning'); })
            .catch(() => {
              hint.textContent = `Arquivo "assets/sounds/${sound.file}" não encontrado ainda — adicione o .mp3 nessa pasta para ativar este som.`;
              hint.classList.add('sound-hint-warning');
            });
          render();
        };
      });

      const volumeInput = document.getElementById('sound-volume');
      if (volumeInput) {
        volumeInput.oninput = (e) => { if (audioEl) audioEl.volume = Number(e.target.value); };
      }
    }
    render();

    // Se o usuário trocar de aba dentro de Ferramentas, para o áudio.
    return stopAudio;
  }

  function renderBreathing(panel) {
    panel.innerHTML = `
      <div class="card tool-panel">
        <h3>Respiração guiada</h3>
        <p>Acompanhe o círculo: inspire enquanto ele cresce, expire enquanto ele diminui.</p>
        <div class="breathing-wrap"><div class="breathing-circle" id="breathing-circle">Inspire</div></div>
      </div>`;
    const seq = ['Inspire', 'Segure', 'Expire', 'Segure'];
    let i = 0;
    breathingTimer = setInterval(() => {
      i = (i + 1) % seq.length;
      document.getElementById('breathing-circle').textContent = seq[i];
    }, 2000);
  }

  function renderCrisis(panel) {
    const steps = [
      ['1','Reduza os estímulos','Se for possível, diminua luz, som, movimento e outras demandas do ambiente.'],
      ['2','Dê espaço','Evite tocar ou exigir contato visual sem consentimento.'],
      ['3','Use comunicação simples','Prefira frases curtas e tempo suficiente para resposta.'],
      ['4','Ofereça escolhas pequenas','Duas opções simples podem ser mais fáceis do que perguntas muito abertas.'],
      ['5','Respeite o tempo','A pessoa pode precisar de tempo e silêncio para se reorganizar.'],
    ];
    let support = {};
    try { support = JSON.parse(localStorage.getItem('conectTea:supportContact') || '{}'); } catch {}
    panel.innerHTML = `
      <div class="crisis-panel crisis-focus-mode">
        <div class="crisis-focus-head"><span class="crisis-badge">MODO DE BAIXO ESTÍMULO</span><h2>Uma etapa de cada vez.</h2><p>Use apenas o que fizer sentido para a situação. Este recurso é informativo e não substitui atendimento profissional ou emergência.</p></div>
        <div class="crisis-steps">${steps.map(s=>`<div class="crisis-step"><div class="crisis-step-num">${s[0]}</div><div><strong>${s[1]}</strong><p>${s[2]}</p></div></div>`).join('')}</div>
        <div class="crisis-actions"><button class="btn btn-primary" id="btn-open-breathing">${ICONS.wind} Respirar comigo</button><button class="btn btn-ghost" id="btn-dim-screen">${ICONS.moon} Reduzir estímulos visuais</button></div>
        <div class="crisis-support-contact">
          <strong>Contato de apoio</strong>
          <p style="margin:4px 0 0;color:var(--ink-faint);font-size:12px">Você pode salvar um contato para aparecer rapidamente nesta tela.</p>
          <div class="crisis-contact-form"><input class="input" id="support-name" placeholder="Nome" value="${escapeHtml(support.name || '')}"><input class="input" id="support-phone" placeholder="Telefone" value="${escapeHtml(support.phone || '')}"><button class="btn btn-ghost" id="save-support">Salvar</button></div>
          <div class="crisis-contact-actions" id="support-actions"></div>
        </div>
        <p class="crisis-safety-note">Se houver risco imediato de ferimento, dificuldade para respirar, perda de consciência ou outra emergência médica, procure o serviço de emergência da sua região.</p>
      </div>`;
    document.getElementById('btn-open-breathing').onclick = () => { active = 'respiracao'; renderTabs(); renderPanel(); };
    document.getElementById('btn-dim-screen').onclick = () => {
      document.documentElement.classList.toggle('sensory-dim');
      if (typeof showDemoToast === 'function') showDemoToast(document.documentElement.classList.contains('sensory-dim') ? 'Modo visual reduzido ativado.' : 'Modo visual reduzido desativado.');
    };
    function renderSupportActions() {
      let current = {};
      try { current = JSON.parse(localStorage.getItem('conectTea:supportContact') || '{}'); } catch {}
      const box = document.getElementById('support-actions');
      box.innerHTML = current.phone ? `<a class="btn btn-primary" href="tel:${escapeHtml(current.phone.replace(/[^0-9+]/g,''))}">${ICONS.phone} Ligar para ${escapeHtml(current.name || 'contato')}</a><button class="btn btn-ghost" id="clear-support">Remover</button>` : '<span style="font-size:12px;color:var(--ink-faint)">Nenhum contato salvo.</span>';
      const clear = document.getElementById('clear-support');
      if (clear) clear.onclick = () => { localStorage.removeItem('conectTea:supportContact'); document.getElementById('support-name').value=''; document.getElementById('support-phone').value=''; renderSupportActions(); };
    }
    document.getElementById('save-support').onclick = () => {
      const name = document.getElementById('support-name').value.trim();
      const phone = document.getElementById('support-phone').value.trim();
      if (!phone) { if (typeof showDemoToast === 'function') showDemoToast('Digite um telefone para salvar.'); return; }
      localStorage.setItem('conectTea:supportContact', JSON.stringify({ name, phone }));
      renderSupportActions();
      if (typeof showDemoToast === 'function') showDemoToast('Contato de apoio salvo neste navegador.');
    };
    renderSupportActions();
  }

  renderTabs();
  renderPanel();
})();
