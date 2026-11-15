(async function () {
  const user = await requireAuth();
  if (!user) return;
  renderTopNav(user, 'configuracoes');
  renderSettingsSidebar('preferencias');

  const data = await api.get('/users/settings');
  const settings = data.settings || {};
  if (settings.internal_notifications === undefined) settings.internal_notifications = 1;

  const prefs = [
    { key:'reduceMotion', dbKey:'reduce_motion', icon:ICONS.wind, label:'Reduzir movimento e animações', desc:'Diminui transições e efeitos visuais em todo o site.' },
    { key:'dailyTips', dbKey:'daily_tips', icon:ICONS.lightbulb, label:'Mostrar dica do dia no Painel', desc:'Exibe uma sugestão prática sempre que você entrar no Painel.' },
    { key:'internalNotifications', dbKey:'internal_notifications', icon:(ICONS.bell || ICONS.mail), label:'Notificações dentro do Conect TEA', desc:'Ativa avisos da Biblioteca, dicas e novidades na central de notificações.' },
    { key:'highContrast', dbKey:'high_contrast', icon:ICONS.eye || ICONS.sun, label:'Alto contraste', desc:'Aumenta o contraste de bordas, textos e controles para facilitar a leitura.' },
    { key:'emailNotifications', dbKey:'email_notifications', icon:ICONS.mail, label:'Notificações por e-mail (demonstração)', desc:'Salva sua preferência. O envio real exige backend e um serviço de e-mail.' },
  ];

  function applyPreference(dbKey, enabled) {
    if (dbKey === 'reduce_motion') {
      document.documentElement.classList.toggle('reduce-motion', enabled);
      localStorage.setItem('conectTea:reduceMotion', enabled ? '1' : '0');
    }
    if (dbKey === 'high_contrast') {
      document.documentElement.classList.toggle('high-contrast', enabled);
      localStorage.setItem('conectTea:highContrast', enabled ? '1' : '0');
    }
    if (dbKey === 'internal_notifications') localStorage.setItem('conectTea:internalNotifications', enabled ? '1' : '0');
  }

  function render() {
    document.getElementById('toggle-list').innerHTML = `
      <div class="accessibility-quick-card theme-preference-card">
        <div><span class="eyebrow">APARÊNCIA</span><h4>Tema da interface</h4><p>Escolha uma aparência clara ou escura para a navegação.</p></div>
        <div class="font-scale-selector">
          ${['light','dark'].map((v)=>`<button class="font-scale-btn theme-choice ${(document.documentElement.getAttribute('data-theme') || 'light')===v?'active':''}" data-theme-choice="${v}">${v==='light'?'Claro':'Escuro'}</button>`).join('')}
        </div>
      </div>
      <div class="accessibility-quick-card">
        <div><span class="eyebrow">ACESSIBILIDADE</span><h4>Tamanho da interface</h4><p>Escolha o tamanho mais confortável para leitura e navegação.</p></div>
        <div class="font-scale-selector">
          ${['normal','large','xlarge'].map((v,i)=>`<button class="font-scale-btn ${(localStorage.getItem('conectTea:fontScale')||settings.font_scale||'normal')===v?'active':''}" data-scale="${v}">${['100%','115%','130%'][i]}</button>`).join('')}
        </div>
      </div>` + prefs.map((p) => `
      <div class="pref-row">
        <div class="pref-row-icon">${p.icon}</div>
        <div class="pref-row-text"><div class="pref-row-label">${p.label}</div><div class="pref-row-desc">${p.desc}</div></div>
        <button class="switch ${settings[p.dbKey] ? 'on' : ''}" data-key="${p.key}" data-db="${p.dbKey}" aria-pressed="${!!settings[p.dbKey]}"><span class="switch-knob"></span></button>
      </div>`).join('');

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
  render();
})();