// ============================================================
// experience.js — jornada, plano pessoal e progresso (demo local)
// ============================================================
const ConectExperience = (() => {
  const prefix = 'conectTea:experience:';
  const goalCatalog = [
    { id: 'comunicacao', label: 'Comunicação', icon: ICONS.messageCircle, category: 'comunicacao', desc: 'Explorar formas de comunicação e interação.' },
    { id: 'rotina', label: 'Rotina e organização', icon: ICONS.calendar, category: 'rotina', desc: 'Criar mais previsibilidade no dia a dia.' },
    { id: 'sensorial', label: 'Bem-estar sensorial', icon: ICONS.volume, category: 'sensorial', desc: 'Conhecer estratégias de baixo estímulo e regulação.' },
    { id: 'educacao', label: 'Estudos e aprendizagem', icon: ICONS.bookMarked, category: 'educacao', desc: 'Encontrar materiais para escola e aprendizagem.' },
    { id: 'direitos', label: 'Direitos e inclusão', icon: ICONS.shield, category: 'direitos', desc: 'Acessar informações sobre direitos e inclusão.' },
    { id: 'autonomia', label: 'Autonomia', icon: ICONS.checkCircle, category: 'rotina', desc: 'Organizar pequenas metas para o dia a dia.' },
  ];

  function userId() {
    try { return JSON.parse(localStorage.getItem('conectTea:user') || '{}').id || 'guest'; }
    catch { return 'guest'; }
  }
  function key(name) { return `${prefix}${userId()}:${name}`; }
  function read(name, fallback) {
    try { const raw = localStorage.getItem(key(name)); return raw ? JSON.parse(raw) : fallback; }
    catch { return fallback; }
  }
  function write(name, value) { localStorage.setItem(key(name), JSON.stringify(value)); }
  function getGoals() { return read('goals', []); }
  function setGoals(goals) { const clean = [...new Set(goals)].filter((id) => goalCatalog.some((g) => g.id === id)); write('goals', clean); pushGoals(clean); }
  // Configuração do plano: quantos dos temas disponíveis a pessoa escolheu (3 de 6 = 50%). Não depende de concluir atividades.
  function setup(selectedIds) {
    const total = goalCatalog.length;
    const ids = new Set(selectedIds || getGoals());
    const selected = goalCatalog.filter((g) => ids.has(g.id)).length;
    return { selected, total, percent: Math.round((selected / total) * 100) };
  }
  // Com a API real, as escolhas também ficam na conta (banco), para valerem em outro navegador ou aparelho.
  const realApi = () => typeof DEMO_MODE !== 'undefined' && !DEMO_MODE && typeof api !== 'undefined' && !!localStorage.getItem('conectTea:token');
  function pushGoals(goals) { if (realApi()) api.put('/users/plan', { goals }).catch(() => {}); }
  async function syncFromServer() {
    if (!realApi()) return false;
    try { const d = await api.get('/users/plan'); if (Array.isArray(d.goals)) { write('goals', d.goals.filter((id) => goalCatalog.some((g) => g.id === id))); return true; } } catch (_) { /* segue com o que está no navegador */ }
    return false;
  }
  function getTasks() { return read('tasks', {}); }
  function toggleTask(taskId) { const tasks = getTasks(); tasks[taskId] = !tasks[taskId]; write('tasks', tasks); if (typeof ConectMe !== 'undefined') ConectMe.logTask(taskId, tasks[taskId]); return tasks[taskId]; }
  function setTask(taskId, done) { const tasks = getTasks(); const was = !!tasks[taskId]; tasks[taskId] = !!done; write('tasks', tasks); if (typeof ConectMe !== 'undefined' && was !== !!done) ConectMe.logTask(taskId, !!done); }

  function taskList() {
    const goals = getGoals();
    // Sem objetivos salvos não há etapas: antes o código assumia 3 objetivos padrão, o que gerava um progresso (ex.: 17%) que o usuário nunca escolheu.
    const selected = goals.length ? goalCatalog.filter(g => goals.includes(g.id)) : [];
    const tasks = [];
    selected.forEach(goal => {
      tasks.push({ id: `${goal.id}:resource`, goal: goal.id, label: `Explorar um conteúdo sobre ${goal.label.toLowerCase()}`, href: `biblioteca.html?categoria=${goal.category}` });
      if (goal.id === 'sensorial') tasks.push({ id: `${goal.id}:tool`, goal: goal.id, label: 'Experimentar a respiração guiada', href: 'configuracoes-ferramentas.html?modo=respiracao' });
      if (goal.id === 'rotina' || goal.id === 'autonomia') tasks.push({ id: `${goal.id}:tool`, goal: goal.id, label: 'Criar um item no checklist', href: 'configuracoes-ferramentas.html?modo=checklist' });
      if (goal.id === 'comunicacao') tasks.push({ id: `${goal.id}:chat`, goal: goal.id, label: 'Fazer uma pergunta educativa ao assistente', href: 'chat.html?novo=1' });
    });
    return tasks.slice(0, 10);
  }

  function progress() {
    const list = taskList();
    const tasks = getTasks();
    const done = list.filter(t => tasks[t.id]).length;
    return { done, total: list.length, percent: list.length ? Math.round((done / list.length) * 100) : 0 };
  }

  function dominantCategory(resources = [], favorites = [], history = []) {
    const counts = {};
    [...favorites, ...history].forEach(item => {
      const slug = item.category_slug;
      if (slug) counts[slug] = (counts[slug] || 0) + 1;
    });
    const goals = getGoals();
    goalCatalog.filter(g => goals.includes(g.id)).forEach(g => counts[g.category] = (counts[g.category] || 0) + 2);
    const top = Object.entries(counts).sort((a,b) => b[1]-a[1])[0]?.[0];
    return top || resources[0]?.category_slug || 'educacao';
  }

  function markResourceJourney(resource) {
    if (!resource?.category_slug) return;
    const goal = goalCatalog.find(g => g.category === resource.category_slug);
    if (goal) setTask(`${goal.id}:resource`, true);
  }

  function hasGoals() { return getGoals().length > 0; }

  return { goalCatalog, hasGoals, getGoals, setGoals, setup, syncFromServer, getTasks, toggleTask, setTask, taskList, progress, dominantCategory, markResourceJourney };
})();
