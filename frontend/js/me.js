// ============================================================
// me.js — dados pessoais da conta: primeiros passos (perfil de uso), preferências de leitura, atividades reais,
// Minha evolução, conquistas e opiniões.
// Com a API real tudo fica no banco (rotas /api/me/*). No modo demonstração (sem servidor) fica só neste navegador, separado por conta.
// Nada é inventado: a evolução é calculada SÓ de registros feitos pelo uso.
// ============================================================
const ConectMe = (() => {
  const ROLES = [
    ['autista', 'Sou uma pessoa autista'], ['suspeita', 'Suspeito que possa ser autista'], ['familia', 'Sou familiar ou responsável'],
    ['professor', 'Sou professor ou educador'], ['saude', 'Sou profissional da saúde'], ['aprender', 'Quero aprender mais sobre o TEA'],
  ];
  const INTERESTS = [
    ['comunicacao', 'Comunicação'], ['rotina', 'Organização e rotina'], ['sensorial', 'Bem-estar sensorial'], ['educacao', 'Estudos e aprendizagem'],
    ['autonomia', 'Autonomia'], ['relacoes', 'Relacionamentos'], ['direitos', 'Direitos e inclusão'],
  ];
  // interesse -> assunto da Biblioteca e objetivo do Meu plano (relações não tem objetivo no plano; só Biblioteca)
  const THEME_OF = { comunicacao: ['comunicacao'], rotina: ['rotina'], sensorial: ['sensorial'], educacao: ['educacao'], autonomia: ['vida-adulta', 'rotina'], relacoes: ['relacoes'], direitos: ['direitos'] };
  const GOAL_OF = { comunicacao: 'comunicacao', rotina: 'rotina', sensorial: 'sensorial', educacao: 'educacao', autonomia: 'autonomia', direitos: 'direitos' };
  const AUDIENCE_OF = { autista: ['autista', 'adulto'], suspeita: ['suspeita'], familia: ['familia', 'cuidador'], professor: ['professor', 'inclusao'], saude: ['saude'], aprender: ['aprender', 'convive'] };
  const TOOL_NAMES = {
    respiracao: 'Respiração guiada', estou: 'Como estou', crise: 'Modo crise', foco: 'Modo foco', cronometro: 'Cronômetro', agora: 'Agora e depois', checklist: 'Checklist',
    agenda: 'Agenda e lembretes', comunicacao: 'Cartões de comunicação', mapa: 'Mapa do meu momento', precisando: 'O que estou precisando', ambiente: 'Meu ambiente ideal',
    kit: 'Meu kit de apoio', mudanca: 'Preparador de mudanças', simulador: 'Simulador de situações sociais',
    rotina: 'Minha Rotina', comunicador: 'Comunicador visual', conhecimento: 'Central de Conhecimento', situacoes: 'Como agir no dia a dia', apoio: 'Famílias e Educadores',
  };
  const PAGINA_DA_FERRAMENTA = { simulador: 'simulador.html', rotina: 'minha-rotina.html', comunicador: 'ferramentas.html', conhecimento: 'conhecimento.html', situacoes: 'conhecimento.html?grupo=guias', apoio: 'familias-educadores.html' };
  const TOOL_HREF = (id) => PAGINA_DA_FERRAMENTA[id] || `configuracoes-ferramentas.html?modo=${id}`;

  const demo = () => typeof DEMO_MODE !== 'undefined' && DEMO_MODE;
  const uid = () => { try { return JSON.parse(localStorage.getItem('conectTea:user') || '{}').id || 'guest'; } catch { return 'guest'; } };
  const lk = (n) => `conectTea:me:${uid()}:${n}`;
  const rj = (n, f) => { try { const v = JSON.parse(localStorage.getItem(lk(n)) || 'null'); return v == null ? f : v; } catch { return f; } };
  const wj = (n, v) => { try { localStorage.setItem(lk(n), JSON.stringify(v)); } catch (_) { /* sem armazenamento */ } };

  // ---------- perfil (primeiros passos) ----------
  const EMPTY = { status: 'none', role: null, interests: [] };
  const cachedProfile = () => rj('profile', EMPTY);
  async function profile() {
    if (demo()) return cachedProfile();
    try { const d = await api.get('/me/profile'); const p = { status: d.status, role: d.role, interests: d.interests || [] }; wj('profile', p); return p; }
    catch (_) { return cachedProfile(); }
  }
  async function saveProfile({ role, interests, skip }) {
    const p = skip ? { status: 'skipped', role: null, interests: [] } : { status: 'done', role: role || null, interests: interests || [] };
    if (demo()) { wj('profile', p); return p; }
    const d = await api.put('/me/profile', skip ? { skip: true } : { role: role || null, interests: interests || [] });
    const saved = { status: d.status, role: d.role, interests: d.interests || [] }; wj('profile', saved); return saved;
  }
  // Se a conta acabou de ser criada (status "pending"), leva aos Primeiros passos uma vez por sessão.
  async function ensureOnboarding() {
    if (/primeiros-passos\.html/.test(location.pathname)) return;
    const p = await profile();
    const flag = 'conectTea:onboardingShown:' + uid();   // por conta: duas pessoas no mesmo navegador não se atrapalham
    if (p.status === 'pending' && !sessionStorage.getItem(flag)) { sessionStorage.setItem(flag, '1'); location.href = 'primeiros-passos.html'; }
  }

  // ---------- leitura e conforto ----------
  async function syncAccess() {
    if (demo() || typeof ConectAccess === 'undefined') return;
    try {
      const d = await api.get('/me/access');
      if (d.lineSpacing === null) {                                       // nada salvo na conta ainda: sobe o que já está neste navegador (se não for o padrão)
        const loc = ConectAccess.get();
        if (loc.lineSpacing !== 'normal' || loc.letterSpacing !== 'normal' || loc.simpleReading) await api.put('/me/access', loc).catch(() => {});
      } else ConectAccess.set({ lineSpacing: d.lineSpacing, letterSpacing: d.letterSpacing, simpleReading: d.simpleReading });
    } catch (_) { /* sem servidor ou sem migração: vale o que está no navegador */ }
  }
  async function saveAccess(patch) {
    const next = ConectAccess.set(patch);                                // aplica na hora
    if (demo()) return next;
    try { await api.put('/me/access', next); return next; } catch (e) { throw e; }
  }

  // ---------- atividades reais ----------
  const sessionSeen = new Set();
  function logLocal(kind, ref, done) { const a = rj('activity', []); a.push({ kind, ref, done, at: new Date().toISOString() }); wj('activity', a.slice(-500)); }
  function logTool(id) {
    if (!TOOL_NAMES[id] || sessionSeen.has(id)) return; sessionSeen.add(id);
    if (demo()) { const a = rj('activity', []); const last = [...a].reverse().find((x) => x.kind === 'tool' && x.ref === id); if (!last || Date.now() - new Date(last.at) > 30 * 60000) logLocal('tool', id); return; }
    api.post('/me/activity', { kind: 'tool', ref: id }).catch(() => {});
  }
  function logGoals() { if (demo()) logLocal('goals', 'saved'); else api.post('/me/activity', { kind: 'goals' }).catch(() => {}); }
  function logTask(id, done) { if (demo()) logLocal('task', id, !!done); else api.post('/me/activity', { kind: 'task', ref: id, done: !!done }).catch(() => {}); }

  // ---------- Minha evolução ----------
  const AUTO_TITLES = { 'first-tool': 'Conheci uma ferramenta nova', 'three-tools': 'Experimentei 3 ferramentas diferentes', 'first-resource': 'Explorei um material da Biblioteca', 'first-favorite': 'Guardei um material nos favoritos', goals: 'Organizei meus objetivos', 'first-task': 'Completei uma atividade do meu plano' };
  async function evolution() {
    if (!demo()) return api.get('/me/evolution');
    const act = rj('activity', []), own = rj('own', []), hidden = rj('hidden', []);
    const byTool = {};
    act.filter((a) => a.kind === 'tool').forEach((a) => { const t = byTool[a.ref] || (byTool[a.ref] = { id: a.ref, times: 0, first: a.at, last: a.at }); t.times++; t.last = a.at; });
    const taskState = {}; act.filter((a) => a.kind === 'task').forEach((a) => { if (a.done) taskState[a.ref] = a.at; else delete taskState[a.ref]; });
    const hist = (await api.get('/history').catch(() => ({ history: [] }))); const histList = hist.history || hist.resources || [];
    const fav = (await api.get('/favorites').catch(() => ({ favorites: [] }))).favorites || [];
    const goals = typeof ConectExperience !== 'undefined' ? ConectExperience.getGoals() : [];
    const tools = Object.values(byTool).sort((a, b) => (a.last < b.last ? 1 : -1));
    const auto = []; const add = (key, when) => { if (when) auto.push({ key, title: AUTO_TITLES[key], when, hidden: hidden.includes(key) }); };
    if (tools.length) add('first-tool', tools.map((t) => t.first).sort()[0]);
    if (tools.length >= 3) add('three-tools', tools.map((t) => t.first).sort()[2]);
    if (histList.length) add('first-resource', histList.map((h) => h.viewed_at).filter(Boolean).sort()[0] || new Date().toISOString());
    if (fav.length) add('first-favorite', new Date().toISOString());
    if (goals.length) add('goals', (act.find((a) => a.kind === 'goals') || {}).at || new Date().toISOString());
    if (Object.keys(taskState).length) add('first-task', Object.values(taskState).sort()[0]);
    return {
      tools, resources: { distinct: histList.length, recent: histList.slice(0, 5).map((r) => ({ id: r.id, title: r.title, type: r.type, at: r.viewed_at || null })) },
      favorites: { total: fav.length, recent: fav.slice(0, 5).map((r) => ({ id: r.id, title: r.title, type: r.type, at: null })) },
      plan: { goals, tasksDone: Object.entries(taskState).map(([id, at]) => ({ id, at })) }, own, auto, hiddenCount: auto.filter((a) => a.hidden).length,
    };
  }
  async function addMilestone(text) {
    text = String(text || '').trim().slice(0, 140); if (!text) throw new Error('Escreva a conquista antes de salvar.');
    if (!demo()) return api.post('/me/milestones', { text });
    const own = rj('own', []); if (own.length >= 100) throw new Error('Você chegou ao limite de 100 conquistas escritas.');
    const m = { id: Date.now(), text, at: new Date().toISOString() }; wj('own', [m, ...own]); return m;
  }
  async function removeMilestone(id) { if (!demo()) return api.delete(`/me/milestones/${id}`); wj('own', rj('own', []).filter((m) => m.id !== id)); }
  async function hideAuto(key) { if (!demo()) return api.post('/me/milestones/hide', { key }); const h = rj('hidden', []); if (!h.includes(key)) wj('hidden', [...h, key]); }
  async function showAuto(key) { if (!demo()) return api.delete(`/me/milestones/hide/${key}`); wj('hidden', rj('hidden', []).filter((k) => k !== key)); }

  // ---------- opiniões ----------
  async function sendFeedback(f) {
    if (!demo()) return api.post('/me/feedback', f);
    const list = rj('feedback', []);   // demonstração: salvo só neste navegador (a versão com banco grava no servidor)
    if (list.filter((x) => Date.now() - new Date(x.at) < 10 * 60000).length >= 5) { const e = new Error('Você enviou várias opiniões agora há pouco. Espere alguns minutos para enviar outra.'); e.status = 429; throw e; }
    const item = { id: Date.now(), kind: f.kind, target: f.target || null, page: f.page || null, rating: f.rating || null, comment: f.comment || null, status: 'new', at: new Date().toISOString() };
    wj('feedback', [item, ...list]); return { ok: true, id: item.id, message: 'Opinião salva neste navegador (modo demonstração).' };
  }
  async function myFeedback() { if (!demo()) return (await api.get('/me/feedback')).feedback; return rj('feedback', []); }

  // ---------- sugestões personalizadas (Biblioteca, Meu plano, notificações) ----------
  function themesFor(p) { return [...new Set((p.interests || []).flatMap((i) => THEME_OF[i] || []))]; }
  function goalsFor(p) { return (p.interests || []).map((i) => GOAL_OF[i]).filter(Boolean); }
  function audienceFor(p) { return p.role ? (AUDIENCE_OF[p.role] || []) : []; }

  return { ROLES, INTERESTS, TOOL_NAMES, TOOL_HREF, AUTO_TITLES, profile, cachedProfile, saveProfile, ensureOnboarding, syncAccess, saveAccess, logTool, logGoals, logTask, evolution, addMilestone, removeMilestone, hideAuto, showAuto, sendFeedback, myFeedback, themesFor, goalsFor, audienceFor };
})();
