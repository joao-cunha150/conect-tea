(async function () {
  const user = await requireAuth();
  if (!user) return;
  renderTopNav(user, 'plano');

  await ConectExperience.syncFromServer();   // com a API real, traz as escolhas guardadas na conta
  let selected = new Set(ConectExperience.getGoals());
  const prof = typeof ConectMe !== 'undefined' ? await ConectMe.profile() : { interests: [] };
  const fit = new Set(typeof ConectMe !== 'undefined' ? ConectMe.goalsFor(prof) : []);   // temas que combinam com os interesses dos Primeiros passos
  const goalGrid = document.getElementById('goal-grid');

  function renderGoals() {
    goalGrid.innerHTML = ConectExperience.goalCatalog.map(g => `
      <button class="goal-card ${selected.has(g.id) ? 'selected' : ''}" data-goal="${g.id}">
        <span class="goal-check">${selected.has(g.id) ? '✓' : '+'}</span><span class="goal-icon">${g.icon}</span>
        <strong>${g.label}</strong><p>${g.desc}</p>${fit.has(g.id) ? '<em class="goal-fit">Combina com seus interesses</em>' : ''}
      </button>`).join('');
    const missing = [...fit].filter((id) => !selected.has(id));
    const box = document.getElementById('plan-suggest');
    if (box) { box.hidden = !missing.length; box.innerHTML = missing.length ? `<span>Pelos seus interesses, você pode querer: <b>${missing.map((id) => (ConectExperience.goalCatalog.find((g) => g.id === id) || {}).label).join(', ')}</b>.</span><button type="button" class="btn" id="plan-use-int">Marcar esses temas</button>` : ''; const b = document.getElementById('plan-use-int'); if (b) b.onclick = () => { missing.forEach((id) => selected.add(id)); renderGoals(); updateProgress(); }; }
    goalGrid.querySelectorAll('[data-goal]').forEach(btn => btn.onclick = () => {
      const id = btn.dataset.goal;
      selected.has(id) ? selected.delete(id) : selected.add(id);
      renderGoals(); updateProgress();   // a porcentagem acompanha cada escolha na hora
    });
  }

  function renderTasks() {
    const tasks = ConectExperience.taskList();
    const states = ConectExperience.getTasks();
    const list = document.getElementById('plan-task-list');
    list.innerHTML = tasks.map(t => `
      <div class="plan-task ${states[t.id] ? 'done' : ''}">
        <button class="plan-task-check" data-task="${t.id}" aria-label="Marcar etapa">${states[t.id] ? '✓' : ''}</button>
        <a href="${t.href}"><strong>${t.label}</strong><small>Abrir atividade →</small></a>
      </div>`).join('');
    list.querySelectorAll('[data-task]').forEach(btn => btn.onclick = () => { ConectExperience.toggleTask(btn.dataset.task); renderTasks(); updateProgress(); });
    if (!tasks.length) list.innerHTML = '<div class="empty-state"><p>Escolha pelo menos um objetivo para criar sua jornada.</p></div>';
  }

  function updateProgress() {
    const p = ConectExperience.setup(selected);   // temas escolhidos ÷ temas disponíveis (3 de 6 = 50%)
    const ring = document.getElementById('plan-progress-ring');
    ring.style.setProperty('--progress', p.percent);
    ring.setAttribute('role', 'img');
    ring.setAttribute('aria-label', `Plano configurado: ${p.percent}%, ${p.selected} de ${p.total} temas`);
    ring.innerHTML = `<strong>${p.percent}%</strong><span>plano configurado</span>`;
    const t = ConectExperience.progress();
    const saved = new Set(ConectExperience.getGoals());
    const unsaved = selected.size !== saved.size || [...selected].some((id) => !saved.has(id));
    document.getElementById('plan-counter').textContent = `${p.selected} de ${p.total} temas escolhidos${unsaved ? ' · falta salvar' : (t.total ? ` · ${t.done} de ${t.total} etapas feitas` : '')}`;
  }

  async function renderResources() {
    const grid = document.getElementById('plan-resources');
    grid.innerHTML = resourceCardSkeletonHtml(3);
    const goals = ConectExperience.getGoals();
    if (!goals.length) { grid.innerHTML = '<div class="empty-state"><p>Salve seus objetivos para receber recomendações.</p></div>'; return; }
    try {
      const [all, fav] = await Promise.all([api.get('/resources?limit=100'), api.get('/favorites')]);
      const cats = new Set(ConectExperience.goalCatalog.filter(g => goals.includes(g.id)).map(g => g.category));
      const picks = all.resources.filter(r => cats.has(r.category_slug)).slice(0, 6);
      const favIds = new Set(fav.favorites.map(r => r.id));
      grid.innerHTML = picks.map(r => resourceCardHtml(r, { favorited:favIds.has(r.id), showFavoriteBtn:true })).join('');
      wireFavoriteButtons(grid);
    } catch { grid.innerHTML = '<div class="empty-state"><p>Não foi possível carregar recomendações.</p></div>'; }
  }

  document.getElementById('save-goals').onclick = async () => {
    ConectExperience.setGoals([...selected]);
    if (typeof ConectMe !== 'undefined' && selected.size) ConectMe.logGoals();
    renderTasks(); updateProgress(); await renderResources();
    if (typeof showDemoToast === 'function') showDemoToast('Escolhas salvas. Seu plano foi atualizado.');
  };

  renderGoals(); renderTasks(); updateProgress(); renderResources();
})();
