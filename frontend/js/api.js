// ============================================================
// api.js — MODO DEMONSTRAÇÃO (sem backend e sem banco de dados)
// ============================================================
// Esta versão simula a API usando apenas localStorage do navegador.
// Assim é possível testar login, painel, biblioteca, favoritos,
// histórico, chat, ferramentas, perfil, configurações e área admin.
// Nada é enviado para a internet e nada precisa de MySQL.

// ------------------------------------------------------------
// Modo de funcionamento
//  • localhost / 127.0.0.1 (Live Server) → DEMONSTRAÇÃO: dados no navegador, sem banco.
//  • Qualquer outro endereço (ex.: Vercel) ou porta 3333 → API REAL com MySQL.
//  • Para forçar:  localStorage.setItem('conectTea:mode','api')  ou  'demo'
// ------------------------------------------------------------
const DEMO_MODE = (() => {
  const forced = localStorage.getItem('conectTea:mode');
  if (forced) return forced !== 'api';
  if (location.port === '3333') return false;
  return location.protocol === 'file:' || ['localhost', '127.0.0.1', ''].includes(location.hostname);
})();
const IS_LOCAL_HOST = ['localhost', '127.0.0.1'].includes(location.hostname);
const API_BASE = window.CONECT_API_BASE || (IS_LOCAL_HOST && location.port !== '3333' ? 'http://localhost:3333/api' : '/api');
const DEMO_VERSION = '2.0-catalogo-v10';
const STORE = `conectTea:demo:v${DEMO_VERSION}`;

function demoSeed() {
  const current = localStorage.getItem(STORE);
  if (current) return JSON.parse(current);

  const now = Date.now();
  const ago = (days) => new Date(now - days * 86400000).toISOString();

  // Temas e recursos vêm de js/catalog.js (arquivo único para editar conteúdo).
  const categories = CATALOG_THEMES.map((t) => ({ id: t.id, name: t.name, slug: t.slug, color: t.color }));

  const resources = CATALOG_RESOURCES.map((r) => {
    const c = categories.find((x) => x.slug === r.theme) || categories[0];
    return {
      id: r.id, title: r.title, summary: r.summary, content: r.content,
      category_id: c.id, type: r.type, read_minutes: r.min, views: r.views || 0,
      external_url: r.url || '', is_new: !!r.isNew, created_at: ago(r.days || 30),
      category_name: c.name, category_slug: c.slug, category_color: c.color,
    };
  });

  const users = [
    { id: 1, name: 'Administrador Demo', email: 'admin@conecttea.local', role: 'admin', avatarUrl: null, phone: '', birthDate: '', bio: 'Conta de demonstração administrativa.', created_at: ago(30), password: '123456' },
    { id: 2, name: 'João Demo', email: 'demo@conecttea.local', role: 'user', avatarUrl: null, phone: '', birthDate: '', bio: 'Conta de demonstração para testar a plataforma.', created_at: ago(15), password: '123456' },
  ];

  const data = {
    nextId: 100,
    users,
    resources,
    categories,
    favorites: { 2: [2, 4] },
    history: { 2: [3, 1] },
    conversations: { 2: [{ id: 1, title: 'Como criar uma rotina visual?', created_at: ago(1), updated_at: ago(1) }] },
    messages: { 1: [
      { id: 1, role: 'user', content: 'Como criar uma rotina visual?', created_at: ago(1) },
      { id: 2, role: 'assistant', content: 'Você pode começar com poucas etapas do dia, usando imagens ou fotos para representar cada atividade. Avise mudanças com antecedência e ajuste a rotina conforme a pessoa responde.', created_at: ago(1) },
    ] },
    settings: { 2: { reduce_motion: 0, daily_tips: 1, email_notifications: 0, internal_notifications: 1, high_contrast: 0, font_scale: 'normal' } },
    checklist: { 2: [{ id: 1, label: 'Separar materiais da escola', done: false }, { id: 2, label: 'Organizar rotina visual', done: true }] },
    reminders: { 2: [{ id: 1, title: 'Pausa sensorial', due_at: new Date(now + 3600000).toISOString(), done: false }] },
    resetTokens: {},
  };

  localStorage.setItem(STORE, JSON.stringify(data));
  return data;
}

function demoData() { return demoSeed(); }
function demoSave(data) { localStorage.setItem(STORE, JSON.stringify(data)); }
function demoCurrentUser() {
  const raw = localStorage.getItem('conectTea:user');
  return raw ? JSON.parse(raw) : null;
}
let DEMO_SEQ = 1000;
function demoId() { return Date.now() * 10 + (DEMO_SEQ++ % 10); }
function demoClone(value) { return JSON.parse(JSON.stringify(value)); }
function demoCategory(resource) {
  const data = demoData();
  const c = data.categories.find((x) => x.id === Number(resource.category_id));
  return c ? { category_name: c.name, category_slug: c.slug, category_color: c.color } : { category_name: 'Geral', category_slug: 'geral', category_color: '#467DD8' };
}
function demoPublicUser(u) {
  return { id: u.id, name: u.name, email: u.email, role: u.role, avatarUrl: u.avatarUrl || null, phone: u.phone || '', birthDate: u.birthDate || '', bio: u.bio || '' };
}
function demoToken(id) { return `demo-token-${id}`; }
function demoUserFromToken() {
  const token = localStorage.getItem('conectTea:token');
  if (!token || !token.startsWith('demo-token-')) return null;
  const id = Number(token.replace('demo-token-', ''));
  return demoData().users.find((u) => u.id === id) || null;
}
function demoRequireUser() {
  const user = demoUserFromToken();
  if (!user) { const e = new Error('Sessão de demonstração expirada.'); e.status = 401; throw e; }
  return user;
}
function demoResource(r) { return { ...demoClone(r), ...demoCategory(r) }; }
function demoResources() { return demoData().resources.map(demoResource); }
function demoFavIds(userId) { return new Set((demoData().favorites[userId] || []).map(Number)); }
function demoHistory(userId) {
  const ids = demoData().history[userId] || [];
  return ids.map((id) => demoResources().find((r) => r.id === Number(id))).filter(Boolean);
}
function demoResponseError(message, status = 400) { const e = new Error(message); e.status = status; throw e; }

// Em demonstração a IA roda em ai-server.js (porta 3344); na API real ela é uma rota da própria API.
const AI_BASE = DEMO_MODE ? 'http://localhost:3344/api/ai' : `${API_BASE}/ai`;
const AI_HEALTH_URL = `${AI_BASE}/health`;

async function realAIReply(text, history) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 25000);
  try {
    const response = await fetch(`${AI_BASE}/chat`, {
      method: 'POST',
      // Na API real a rota da IA exige login; no modo demo ela roda no ai-server local (sem token).
      headers: { 'Content-Type': 'application/json', ...(!DEMO_MODE && localStorage.getItem('conectTea:token') ? { Authorization: `Bearer ${localStorage.getItem('conectTea:token')}` } : {}) },
      body: JSON.stringify({ message: text, history }),
      signal: controller.signal,
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.response) {
      const msg = data?.error || `A Conect IA respondeu com erro HTTP ${response.status}.`;
      const err = new Error(msg); err.status = response.status; throw err;
    }
    return data.response;
  } catch (error) {
    console.error('Conect IA - erro na chamada real:', error);
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

function demoChatReply(text) {
  const t = String(text || '').toLowerCase();
  if (/crise|grit|barulho|sensor|ouvido|mercado/.test(t)) return 'Em uma crise sensorial, tente reduzir luzes, sons e outras demandas. Ofereça um ambiente mais calmo, presença tranquila e frases curtas. Respeite o tempo de regulação da pessoa.';
  if (/comunic|fala|gesto|não fala/.test(t)) return 'Toda tentativa de comunicação é válida. Gestos, sons, apontar e recursos visuais também comunicam. Você pode experimentar pranchas de figuras ou outros recursos de comunicação alternativa.';
  if (/rotina|escola|agenda/.test(t)) return 'Uma rotina visual pode usar fotos, desenhos ou palavras para mostrar as próximas atividades. Comece com poucas etapas e avise mudanças com antecedência.';
  if (/direito|lei/.test(t)) return 'No Brasil, a Lei 12.764/2012 instituiu a Política Nacional de Proteção dos Direitos da Pessoa com TEA. Para uma situação jurídica específica, consulte fontes oficiais ou orientação profissional.';
  return 'Posso ajudar com temas como comunicação, rotina, crises sensoriais, inclusão e direitos. Conte um pouco mais sobre a situação que você quer entender.';
}

async function demoApiFetch(path, options = {}) {
  const method = (options.method || 'GET').toUpperCase();
  const body = options.body ? JSON.parse(options.body) : {};
  const cleanPath = path.split('?')[0];
  const query = new URLSearchParams(path.includes('?') ? path.split('?')[1] : '');
  const data = demoData();

  // Auth
  if (cleanPath === '/auth/login' && method === 'POST') {
    const email = String(body.email || '').trim().toLowerCase();
    const user = data.users.find((u) => u.email.toLowerCase() === email);
    if (!user || body.password !== user.password) return demoResponseError('Email ou senha inválidos.', 401);
    return { token: demoToken(user.id), user: demoPublicUser(user) };
  }
  if (cleanPath === '/auth/register' && method === 'POST') {
    if (!body.name || !body.email || !body.password) return demoResponseError('Nome, email e senha são obrigatórios.');
    if (String(body.password).length < 6) return demoResponseError('A senha deve ter pelo menos 6 caracteres.');
    if (data.users.some((u) => u.email.toLowerCase() === String(body.email).trim().toLowerCase())) return demoResponseError('Já existe uma conta com este email.', 409);
    const id = demoId();
    const user = { id, name: String(body.name).trim(), email: String(body.email).trim().toLowerCase(), role: 'user', avatarUrl: null, phone: '', birthDate: '', bio: '', created_at: new Date().toISOString(), password: body.password };
    data.users.push(user); data.settings[id] = { reduce_motion: 0, daily_tips: 1, email_notifications: 0, font_scale: 'normal' }; data.favorites[id] = []; data.history[id] = []; data.conversations[id] = []; data.checklist[id] = []; data.reminders[id] = []; demoSave(data);
    return { token: demoToken(id), user: demoPublicUser(user) };
  }
  if (cleanPath === '/auth/me' && method === 'GET') { const u = demoRequireUser(); return { user: demoPublicUser(u) }; }
  if (cleanPath === '/auth/forgot-password' && method === 'POST') {
    const u = data.users.find((x) => x.email.toLowerCase() === String(body.email || '').trim().toLowerCase());
    const generic = { message: 'Se este email estiver cadastrado, você receberá instruções de recuperação em instantes.' };
    if (!u) return generic;
    const token = `DEMO-${u.id}-${Date.now()}`; data.resetTokens[token] = u.id; demoSave(data); return { ...generic, devToken: token };
  }
  if (cleanPath === '/auth/reset-password' && method === 'POST') {
    const uid = data.resetTokens[body.token]; if (!uid) return demoResponseError('Token inválido ou expirado.', 400);
    const u = data.users.find((x) => x.id === uid); if (!u) return demoResponseError('Usuário não encontrado.', 404);
    if (!body.password || String(body.password).length < 6) return demoResponseError('A nova senha deve ter pelo menos 6 caracteres.');
    u.password = body.password; delete data.resetTokens[body.token]; demoSave(data); return { message: 'Senha redefinida com sucesso.' };
  }

  // Health/categories
  if (cleanPath === '/health' && method === 'GET') return { status: 'ok', service: 'Conect TEA Demo', time: new Date().toISOString() };
  if (cleanPath === '/categories' && method === 'GET') return { categories: demoClone(data.categories) };

  // Resources
  if (cleanPath === '/resources' && method === 'GET') {
    let resources = demoResources();
    const search = (query.get('search') || '').toLowerCase().trim();
    const categoria = query.get('categoria') || 'todos';
    const tipo = query.get('tipo') || '';
    if (categoria !== 'todos') resources = resources.filter((r) => r.category_slug === categoria);
    if (tipo) resources = resources.filter((r) => r.type === tipo);
    if (search) resources = resources.filter((r) => `${r.title} ${r.summary} ${r.content}`.toLowerCase().includes(search));
    const limit = Number(query.get('limit') || 12); const page = Number(query.get('page') || 1);
    const offset = (page - 1) * limit;
    return { resources: resources.slice(offset, offset + limit), page, limit };
  }
  if (cleanPath.match(/^\/resources\/\d+$/) && method === 'GET') {
    const id = Number(cleanPath.split('/')[2]); const r = data.resources.find((x) => x.id === id);
    if (!r) return demoResponseError('Recurso não encontrado.', 404);
    r.views = Number(r.views || 0) + 1;
    const u = demoUserFromToken();
    if (u) { data.history[u.id] = [id, ...(data.history[u.id] || []).filter((x) => Number(x) !== id)].slice(0, 20); }
    demoSave(data); return { resource: demoResource(r) };
  }
  if (cleanPath === '/resources' && method === 'POST') {
    const u = demoRequireUser(); if (!['admin', 'professional'].includes(u.role)) return demoResponseError('Permissão insuficiente.', 403);
    if (!body.title) return demoResponseError('Título é obrigatório.');
    const id = demoId(); const r = { id, title: body.title, summary: body.summary || '', content: body.content || '', category_id: Number(body.categoryId || 1), type: body.type || 'artigo', read_minutes: Number(body.readMinutes || 5), views: 0, external_url: body.externalUrl || '', created_at: new Date().toISOString() };
    data.resources.unshift(r); demoSave(data); return { resource: demoResource(r) };
  }
  if (cleanPath.match(/^\/resources\/\d+$/) && method === 'PUT') {
    const u = demoRequireUser(); if (!['admin', 'professional'].includes(u.role)) return demoResponseError('Permissão insuficiente.', 403);
    const id = Number(cleanPath.split('/')[2]); const r = data.resources.find((x) => x.id === id); if (!r) return demoResponseError('Recurso não encontrado.', 404);
    Object.assign(r, { title: body.title ?? r.title, summary: body.summary ?? r.summary, content: body.content ?? r.content, category_id: Number(body.categoryId ?? r.category_id), type: body.type ?? r.type, read_minutes: Number(body.readMinutes ?? r.read_minutes), external_url: body.externalUrl ?? r.external_url });
    demoSave(data); return { resource: demoResource(r) };
  }
  if (cleanPath.match(/^\/resources\/\d+$/) && method === 'DELETE') {
    const u = demoRequireUser(); if (u.role !== 'admin') return demoResponseError('Permissão insuficiente.', 403);
    const id = Number(cleanPath.split('/')[2]); data.resources = data.resources.filter((x) => x.id !== id); Object.keys(data.favorites).forEach((uid) => data.favorites[uid] = (data.favorites[uid] || []).filter((x) => Number(x) !== id)); demoSave(data); return null;
  }
  if (cleanPath.match(/^\/resources\/\d+\/favorite$/) && method === 'POST') {
    const u = demoRequireUser(); const id = Number(cleanPath.split('/')[2]); if (!data.resources.some((x) => x.id === id)) return demoResponseError('Recurso não encontrado.', 404);
    const list = data.favorites[u.id] || []; const index = list.findIndex((x) => Number(x) === id);
    if (index >= 0) list.splice(index, 1); else list.push(id); data.favorites[u.id] = list; demoSave(data); return { favorited: index < 0 };
  }

  // Favorites/history
  if (cleanPath === '/favorites' && method === 'GET') { const u = demoRequireUser(); const ids = demoFavIds(u.id); return { favorites: demoResources().filter((r) => ids.has(r.id)) }; }
  if (cleanPath === '/history' && method === 'GET') { const u = demoRequireUser(); return { history: demoHistory(u.id) }; }
  if (cleanPath === '/history' && method === 'DELETE') { const u = demoRequireUser(); data.history[u.id] = []; demoSave(data); return null; }

  // Painel (mesmo formato de GET /api/dashboard, montado com os dados guardados da própria demonstração)
  if (cleanPath === '/dashboard' && method === 'GET') {
    const u = demoRequireUser(); const all = demoResources();
    const pick = (ids) => ids.map((rid) => all.find((r) => r.id === Number(rid))).filter(Boolean);
    const favIds = (data.favorites[u.id] || []).map(Number); const histIds = (data.history[u.id] || []).map(Number);
    const convs = (data.conversations[u.id] || []).map((c) => { const msgs = data.messages[c.id] || []; const last = msgs[msgs.length - 1]; return { id: c.id, title: c.title, updatedAt: c.updated_at, messages: msgs.length, lastRole: last ? last.role : null, lastPreview: last ? String(last.content).slice(0, 220) : '' }; }).filter((c) => c.messages > 0).sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
    const rem = (data.reminders[u.id] || []).filter((r) => !r.done); const chk = data.checklist[u.id] || [];
    return {
      library: { total: all.length },
      history: { total: histIds.length, items: pick(histIds).slice(0, 4).map((r) => ({ ...r, is_favorite: favIds.includes(r.id) })) },
      favorites: { total: favIds.length, items: pick([...favIds].reverse()).slice(0, 4) },
      conversations: { total: convs.length, items: convs.slice(0, 3) },
      reminders: { pending: rem.length, items: rem.slice(0, 5).map((r) => ({ id: r.id, title: r.title, notes: null, dueAt: r.due_at || null })) },
      checklist: { total: chk.length, done: chk.filter((i) => i.done).length, pending: chk.filter((i) => !i.done).length, items: chk.filter((i) => !i.done).slice(0, 5).map((i) => ({ id: i.id, label: i.label })) },
    };
  }

  // Chat
  if (cleanPath === '/chat/conversations' && method === 'GET') { const u = demoRequireUser(); return { conversations: demoClone(data.conversations[u.id] || []) }; }
  if (cleanPath === '/chat/conversations' && method === 'POST') { const u = demoRequireUser(); const id = demoId(); const c = { id, title: 'Nova conversa', created_at: new Date().toISOString(), updated_at: new Date().toISOString() }; data.conversations[u.id] = [c, ...(data.conversations[u.id] || [])]; data.messages[id] = []; demoSave(data); return { conversation: c }; }
  if (cleanPath.match(/^\/chat\/conversations\/\d+$/) && method === 'GET') { const u = demoRequireUser(); const id = Number(cleanPath.split('/')[3]); const c = (data.conversations[u.id] || []).find((x) => x.id === id); if (!c) return demoResponseError('Conversa não encontrada.', 404); return { conversation: c, messages: demoClone(data.messages[id] || []) }; }
  if (cleanPath.match(/^\/chat\/conversations\/\d+$/) && method === 'PUT') { const u = demoRequireUser(); const id = Number(cleanPath.split('/')[3]); const c = (data.conversations[u.id] || []).find((x) => x.id === id); if (!c || !body.title) return demoResponseError('Título é obrigatório.'); c.title = body.title; c.updated_at = new Date().toISOString(); demoSave(data); return { message: 'Conversa renomeada.' }; }
  if (cleanPath.match(/^\/chat\/conversations\/\d+$/) && method === 'DELETE') { const u = demoRequireUser(); const id = Number(cleanPath.split('/')[3]); data.conversations[u.id] = (data.conversations[u.id] || []).filter((x) => x.id !== id); delete data.messages[id]; demoSave(data); return null; }
  if (cleanPath.match(/^\/chat\/conversations\/\d+\/messages$/) && method === 'POST') { const u = demoRequireUser(); const id = Number(cleanPath.split('/')[3]); const c = (data.conversations[u.id] || []).find((x) => x.id === id); if (!c) return demoResponseError('Conversa não encontrada.', 404); if (!String(body.content || '').trim()) return demoResponseError('Mensagem não pode ser vazia.'); const list = data.messages[id] || []; const userMsg = { id: demoId(), role: 'user', content: String(body.content).trim(), created_at: new Date().toISOString() }; const aiText = await realAIReply(body.content, list.slice(-10)); const aiMsg = { id: demoId(), role: 'assistant', content: aiText || demoChatReply(body.content), created_at: new Date().toISOString() }; list.push(userMsg, aiMsg); data.messages[id] = list; if (list.length === 2) c.title = userMsg.content.slice(0, 40) + (userMsg.content.length > 40 ? '…' : ''); c.updated_at = new Date().toISOString(); demoSave(data); return { messages: demoClone(list) }; }

  // Settings/profile
  if (cleanPath === '/users/settings' && method === 'GET') { const u = demoRequireUser(); return { settings: demoClone(data.settings[u.id] || {}) }; }
  if (cleanPath === '/users/settings' && method === 'PUT') { const u = demoRequireUser(); data.settings[u.id] = { ...(data.settings[u.id] || {}), ...(body.fontScale !== undefined ? { font_scale: body.fontScale } : {}), ...(body.reduceMotion !== undefined ? { reduce_motion: body.reduceMotion ? 1 : 0 } : {}), ...(body.dailyTips !== undefined ? { daily_tips: body.dailyTips ? 1 : 0 } : {}), ...(body.emailNotifications !== undefined ? { email_notifications: body.emailNotifications ? 1 : 0 } : {}), ...(body.internalNotifications !== undefined ? { internal_notifications: body.internalNotifications ? 1 : 0 } : {}), ...(body.highContrast !== undefined ? { high_contrast: body.highContrast ? 1 : 0 } : {}) }; demoSave(data); return { settings: demoClone(data.settings[u.id]) }; }
  if (cleanPath === '/users/profile' && method === 'PUT') { const u = demoRequireUser(); if (!body.name) return demoResponseError('Nome é obrigatório.'); Object.assign(u, { name: body.name, phone: body.phone || '', birthDate: body.birthDate || '', bio: body.bio || '', avatarUrl: body.avatarUrl || null }); demoSave(data); return { user: demoPublicUser(u) }; }
  if (cleanPath === '/users/password' && method === 'PUT') { const u = demoRequireUser(); if (body.currentPassword !== u.password) return demoResponseError('Senha atual incorreta.', 401); if (!body.newPassword || String(body.newPassword).length < 6) return demoResponseError('A nova senha deve ter pelo menos 6 caracteres.'); u.password = body.newPassword; demoSave(data); return { message: 'Senha alterada com sucesso.' }; }

  // Tools
  if (cleanPath === '/tools/checklist' && method === 'GET') { const u = demoRequireUser(); return { items: demoClone(data.checklist[u.id] || []) }; }
  if (cleanPath === '/tools/checklist' && method === 'POST') { const u = demoRequireUser(); if (!body.label) return demoResponseError('Descrição é obrigatória.'); const id = demoId(); (data.checklist[u.id] ||= []).push({ id, label: body.label, done: false }); demoSave(data); return { id }; }
  if (cleanPath.match(/^\/tools\/checklist\/\d+\/toggle$/) && method === 'PUT') { const u = demoRequireUser(); const id = Number(cleanPath.split('/')[3]); const item = (data.checklist[u.id] || []).find((x) => x.id === id); if (item) item.done = !item.done; demoSave(data); return { message: 'ok' }; }
  if (cleanPath.match(/^\/tools\/checklist\/\d+$/) && method === 'DELETE') { const u = demoRequireUser(); const id = Number(cleanPath.split('/')[3]); data.checklist[u.id] = (data.checklist[u.id] || []).filter((x) => x.id !== id); demoSave(data); return null; }
  if (cleanPath === '/tools/reminders' && method === 'GET') { const u = demoRequireUser(); return { reminders: demoClone(data.reminders[u.id] || []) }; }
  if (cleanPath === '/tools/reminders' && method === 'POST') { const u = demoRequireUser(); if (!body.title) return demoResponseError('Título é obrigatório.'); const id = demoId(); (data.reminders[u.id] ||= []).push({ id, title: body.title, due_at: body.dueAt || null, done: false }); demoSave(data); return { id }; }
  if (cleanPath.match(/^\/tools\/reminders\/\d+\/toggle$/) && method === 'PUT') { const u = demoRequireUser(); const id = Number(cleanPath.split('/')[3]); const item = (data.reminders[u.id] || []).find((x) => x.id === id); if (item) item.done = !item.done; demoSave(data); return { message: 'ok' }; }
  if (cleanPath.match(/^\/tools\/reminders\/\d+$/) && method === 'DELETE') { const u = demoRequireUser(); const id = Number(cleanPath.split('/')[3]); data.reminders[u.id] = (data.reminders[u.id] || []).filter((x) => x.id !== id); demoSave(data); return null; }

  // Admin
  if (cleanPath === '/admin/stats' && method === 'GET') { const u = demoRequireUser(); if (u.role !== 'admin') return demoResponseError('Permissão insuficiente.', 403); const conversations = Object.values(data.conversations).reduce((a, x) => a + x.length, 0); const messages = Object.values(data.messages).reduce((a, x) => a + x.length, 0); return { users: data.users.length, resources: data.resources.length, conversations, messages }; }
  if (cleanPath === '/admin/users' && method === 'GET') { const u = demoRequireUser(); if (u.role !== 'admin') return demoResponseError('Permissão insuficiente.', 403); return { users: data.users.map((x) => ({ id: x.id, name: x.name, email: x.email, role: x.role, created_at: x.created_at })) }; }
  if (cleanPath.match(/^\/admin\/users\/\d+\/role$/) && method === 'PUT') { const u = demoRequireUser(); if (u.role !== 'admin') return demoResponseError('Permissão insuficiente.', 403); const id = Number(cleanPath.split('/')[3]); const target = data.users.find((x) => x.id === id); if (!target) return demoResponseError('Usuário não encontrado.', 404); if (!['user', 'professional', 'admin'].includes(body.role)) return demoResponseError('Papel inválido.'); target.role = body.role; demoSave(data); return { message: 'Papel atualizado.' }; }
  if (cleanPath.match(/^\/admin\/users\/\d+$/) && method === 'DELETE') { const u = demoRequireUser(); if (u.role !== 'admin') return demoResponseError('Permissão insuficiente.', 403); const id = Number(cleanPath.split('/')[3]); if (id === u.id) return demoResponseError('A conta atual não pode ser excluída no modo demo.'); data.users = data.users.filter((x) => x.id !== id); demoSave(data); return null; }

  return demoResponseError(`Rota de demonstração não implementada: ${method} ${path}`, 404);
}

// API real: envia o token JWT e converte erros em exceções com mensagem em português.
async function realApiFetch(path, options = {}) {
  const token = localStorage.getItem('conectTea:token');
  let res;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(options.headers || {}) },
    });
  } catch (_) {
    const e = new Error('Não foi possível conectar ao servidor. Verifique sua internet e tente novamente.'); e.status = 0; throw e;
  }
  if (res.status === 204) return {};
  const data = await res.json().catch(() => ({}));
  if (!res.ok) { const e = new Error(data.error || `Erro ${res.status}`); e.status = res.status; throw e; }
  return data;
}

async function apiFetch(path, options = {}) {
  if (DEMO_MODE) return demoApiFetch(path, options);
  return realApiFetch(path, options);
}

const api = {
  get: (path) => apiFetch(path),
  post: (path, body) => apiFetch(path, { method: 'POST', body: JSON.stringify(body || {}) }),
  put: (path, body) => apiFetch(path, { method: 'PUT', body: JSON.stringify(body || {}) }),
  delete: (path) => apiFetch(path, { method: 'DELETE' }),
};

// Inicializa os dados locais apenas no modo demonstração.
if (DEMO_MODE) demoSeed();

// Utilitário exclusivo da demonstração: permite resetar todos os dados locais.
window.resetConectTeaDemo = function () {
  localStorage.removeItem(STORE);
  localStorage.removeItem('conectTea:token');
  localStorage.removeItem('conectTea:user');
  location.href = 'index.html';
};
