(async function () {
  const user = await requireAuth();
  if (!user) return;
  renderTopNav(user, 'configuracoes');
  renderSettingsSidebar('preferencias');

  const data = await api.get('/users/settings');
  const settings = data.settings || {};
  // Com a migração aplicada o servidor manda os valores; sem ela (colunas ausentes) usa o que está no navegador.
  if (settings.internal_notifications === undefined) settings.internal_notifications = localStorage.getItem('conectTea:internalNotifications') === '0' ? 0 : 1;
  if (settings.daily_tips === undefined) settings.daily_tips = localStorage.getItem('conectTea:dailyTips') === '0' ? 0 : 1;
  if (settings.high_contrast === undefined) settings.high_contrast = localStorage.getItem('conectTea:highContrast') === '1' ? 1 : 0;

  const prefs = [
    { key:'reduceMotion', dbKey:'reduce_motion', icon:ICONS.wind, label:'Reduzir movimento e animações', desc:'Diminui transições e efeitos visuais em todo o site.' },
    // "E-mail" continua fora desta tela (não há envio de e-mail de notificações). "Sugestões do dia" voltou: agora alimenta a central de notificações.
    { key:'internalNotifications', dbKey:'internal_notifications', icon:(ICONS.bell || ICONS.mail), label:'Notificações dentro do Conect TEA', desc:'Mostra o aviso de novidades (ponto vermelho no sino) e a central de notificações.' },
    { key:'dailyTips', dbKey:'daily_tips', icon:ICONS.lightbulb, label:'Sugestões do dia', desc:'Uma sugestão por dia na central de notificações: dicas, materiais da Biblioteca e ferramentas. Sem cobranças.' },
    { key:'highContrast', dbKey:'high_contrast', icon:ICONS.eye || ICONS.sun, label:'Alto contraste', desc:'Aumenta o contraste de bordas, textos e controles para facilitar a leitura.' },
  ];

  function applyPreference(dbKey, enabled) {
    if (dbKey === 'reduce_motion') {
      document.documentElement.classList.toggle('reduce-motion', enabled);
      localStorage.setItem('conectTea:reduceMotion', enabled ? '1' : '0');
      window.dispatchEvent(new Event('conect:motion-pref'));
    }
    if (dbKey === 'high_contrast') {
      document.documentElement.classList.toggle('high-contrast', enabled);
      localStorage.setItem('conectTea:highContrast', enabled ? '1' : '0');
    }
    if (dbKey === 'daily_tips') {
      localStorage.setItem('conectTea:dailyTips', enabled ? '1' : '0');
      window.dispatchEvent(new Event('conect:notif-pref'));
    }
    if (dbKey === 'internal_notifications') {
      localStorage.setItem('conectTea:internalNotifications', enabled ? '1' : '0');
      window.dispatchEvent(new Event('conect:notif-pref')); // o ponto vermelho do sino atualiza na hora
    }
  }

  // ---- Leitura e conforto (espaço entre linhas/letras e leitura simplificada): valem em todas as páginas, na hora ----
  const LV = [['normal', 'Padrão'], ['medium', 'Médio'], ['large', 'Grande']];
  function readingCard() {
    const a = typeof ConectAccess !== 'undefined' ? ConectAccess.get() : { lineSpacing: 'normal', letterSpacing: 'normal', simpleReading: false };
    const seg = (key, label, id) => '<span class="rd-label" id="' + id + '">' + label + '</span><div class="rd-seg" role="group" aria-labelledby="' + id + '">' + LV.map(([v, l]) => '<button type="button" data-rd="' + key + '" data-v="' + v + '" aria-pressed="' + (a[key] === v) + '">' + l + '</button>').join('') + '</div>';
    const os = document.documentElement.classList.contains('os-reduce-motion');
    return '<div class="rd-card" id="rd-card"><h4>Leitura e conforto</h4><p>Os ajustes valem em todas as páginas, na hora, e ficam salvos na sua conta.</p>' +
      seg('lineSpacing', 'Espaço entre linhas', 'rd-l1') + seg('letterSpacing', 'Espaço entre letras', 'rd-l2') +
      '<span class="rd-label" id="rd-l3">Leitura simplificada</span><div class="rd-seg" role="group" aria-labelledby="rd-l3"><button type="button" data-rd="simpleReading" data-v="0" aria-pressed="' + (!a.simpleReading) + '">Desligada</button><button type="button" data-rd="simpleReading" data-v="1" aria-pressed="' + a.simpleReading + '">Ligada</button></div>' +
      '<p style="margin:0">A leitura simplificada tira enfeites e brilhos e organiza o texto em colunas mais estreitas. Todas as informações continuam na tela.</p>' +
      (os ? '<p style="margin:10px 0 0"><b>Seu aparelho já pede menos movimento</b>, e o Conect TEA respeita isso.</p>' : '') +
      '<p class="rd-status" id="rd-status" role="status"></p></div>';
  }
  function profileCard() {
    return '<div class="rd-card" id="rd-profile-card"><h4>Meus primeiros passos</h4><p>Como você usa o Conect TEA e o que quer explorar. Serve só para sugerir conteúdos na Biblioteca, no Meu plano e nas notificações; não é diagnóstico.</p><div class="rd-profile" id="rd-profile"></div><a class="btn" href="primeiros-passos.html?editar=1">Editar meus primeiros passos</a></div>';
  }
  function fillProfile() {
    const box = document.getElementById('rd-profile'); if (!box || typeof ConectMe === 'undefined') return;
    ConectMe.profile().then((p) => {
      const role = (ConectMe.ROLES.find((r) => r[0] === p.role) || [])[1];
      const ints = ConectMe.INTERESTS.filter((i) => (p.interests || []).includes(i[0])).map((i) => i[1]);
      box.innerHTML = (role || ints.length) ? [role, ...ints].filter(Boolean).map((t) => '<span>' + t + '</span>').join('') : '<span style="background:transparent;border:1px dashed var(--border-strong);color:var(--ink-soft)">Nada escolhido por enquanto</span>';
    });
  }
  function wireReading() {
    document.querySelectorAll('[data-rd]').forEach((b) => {
      b.onclick = async () => {
        const key = b.dataset.rd, val = key === 'simpleReading' ? b.dataset.v === '1' : b.dataset.v;
        document.querySelectorAll('[data-rd="' + key + '"]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        const st = document.getElementById('rd-status');
        try { await ConectMe.saveAccess({ [key]: val }); if (st) st.textContent = 'Aplicado e salvo na sua conta.'; }
        catch (e) { if (st) st.textContent = 'Aplicado neste navegador, mas não foi possível salvar na conta agora: ' + ((e && e.message) || 'tente de novo.'); }
      };
    });
    fillProfile();
  }

  function render() {
    document.getElementById('toggle-list').innerHTML = `
      <div class="accessibility-quick-card theme-preference-card">
        <div><span class="eyebrow">APARÊNCIA</span><h4 role="heading" aria-level="3">Tema da interface</h4><p>Escolha uma aparência clara ou escura para a navegação.</p></div>
        <div class="font-scale-selector">
          ${['light','dark'].map((v)=>`<button class="font-scale-btn theme-choice ${(document.documentElement.getAttribute('data-theme') || 'light')===v?'active':''}" data-theme-choice="${v}">${v==='light'?'Claro':'Escuro'}</button>`).join('')}
        </div>
      </div>
      <div class="accessibility-quick-card">
        <div><span class="eyebrow">ACESSIBILIDADE</span><h4 role="heading" aria-level="3">Tamanho da interface</h4><p>Escolha o tamanho mais confortável para leitura e navegação.</p></div>
        <div class="font-scale-selector">
          ${['normal','large','xlarge'].map((v,i)=>`<button class="font-scale-btn ${(localStorage.getItem('conectTea:fontScale')||settings.font_scale||'normal')===v?'active':''}" data-scale="${v}">${['100%','115%','130%'][i]}</button>`).join('')}
        </div>
      </div>` + '<div class="pref-group">' + prefs.map((p) => `
      <div class="pref-row">
        <div class="pref-row-icon">${p.icon}</div>
        <div class="pref-row-text"><div class="pref-row-label">${p.label}</div><div class="pref-row-desc">${p.desc}</div></div>
        <button class="switch ${settings[p.dbKey] ? 'on' : ''}" data-key="${p.key}" data-db="${p.dbKey}" aria-label="${p.label}" aria-pressed="${!!settings[p.dbKey]}"><span class="switch-knob"></span></button>
      </div>`).join('') + '</div>' + readingCard() + profileCard();

    document.querySelectorAll('[data-theme-choice]').forEach(btn => btn.onclick = () => {
      const value = btn.dataset.themeChoice;
      document.documentElement.setAttribute('data-theme', value);
      localStorage.setItem('conectTea:theme', value);
      document.querySelectorAll('[data-theme-choice]').forEach(x => x.classList.toggle('active', x === btn));
    });

    document.querySelectorAll('[data-scale]').forEach(btn => btn.onclick = async () => {
      document.querySelectorAll('.font-scale-btn').forEach(x=>x.classList.remove('active')); btn.classList.add('active');
      await setFontScale(btn.dataset.scale);
      if (typeof showDemoToast === 'function') showDemoToast('Tamanho da interface atualizado.');
    });

    wireReading();
    document.querySelectorAll('.switch').forEach((btn) => {
      btn.onclick = async () => {
        const dbKey = btn.dataset.db, key = btn.dataset.key;
        settings[dbKey] = settings[dbKey] ? 0 : 1;
        btn.classList.toggle('on'); btn.setAttribute('aria-pressed', !!settings[dbKey]);
        applyPreference(dbKey, !!settings[dbKey]);
        await api.put('/users/settings', { [key]: !!settings[dbKey] });
        if (typeof showDemoToast === 'function') showDemoToast(`${btn.closest('.pref-row').querySelector('.pref-row-label').textContent}: ${settings[dbKey] ? 'ativado' : 'desativado'}.`);
      };
    });
  }
  // Mantém o navegador igual ao servidor (ex.: preferência salva em outro aparelho).
  applyPreference('internal_notifications', !!settings.internal_notifications);
  applyPreference('high_contrast', !!settings.high_contrast);
  applyPreference('daily_tips', !!settings.daily_tips);
  render();
})();