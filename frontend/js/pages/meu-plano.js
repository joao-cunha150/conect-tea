(async function () {
  const user = await requireAuth();
  if (!user) return;
  renderTopNav(user, 'plano');

  let selected = new Set(ConectExperience.getGoals());
  const goalGrid = document.getElementById('goal-grid');

  function renderGoals() {
    goalGrid.innerHTML = ConectExperience.goalCatalog.map(g => `
      <button class="goal-card ${selected.has(g.id) ? 'selected' : ''}" data-goal="${g.id}">
        <span class="goal-check">${selected.has(g.id) ? '✓' : '+'}</span><span class="goal-icon">${g.icon}</span>
        <strong>${g.label}</strong><p>${g.desc}</p>
      </button>`).join('');
    goalGrid.querySelectorAll('[data-goal]').forEach(btn => btn.onclick = () => {
      const id = btn.dataset.goal;
      selected.has(id) ? selected.delete(id) : selected.add(id);
      renderGoals();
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
    const p = ConectExperience.progress();
    document.getElementById('plan-progress-ring').style.setProperty('--progress', p.percent);
    document.getElementById('plan-progress-ring').innerHTML = `<strong>${p.percent}%</strong><span>concluído</span>`;
    document.getElementById('plan-counter').textContent = p.total ? `${p.done} de ${p.total} etapas` : 'Escolha objetivos para ver suas etapas';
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
    renderTasks(); updateProgress(); await renderResources();
    if (typeof showDemoToast === 'function') showDemoToast('Objetivos salvos. Seu plano foi atualizado.');
  };

  renderGoals(); renderTasks(); updateProgress(); renderResources();
})();
