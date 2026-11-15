// ============================================================
// Sessão do usuário (login/cadastro/logout) e proteção de páginas
// ============================================================

function getStoredUser() {
  const raw = localStorage.getItem('conectTea:user');
  return raw ? JSON.parse(raw) : null;
}

function setSession(token, user) {
  localStorage.setItem('conectTea:token', token);
  localStorage.setItem('conectTea:user', JSON.stringify(user));
}

function logout() {
  localStorage.removeItem('conectTea:token');
  localStorage.removeItem('conectTea:user');
  location.href = 'entrar.html';
}

async function login(email, password) {
  const data = await api.post('/auth/login', { email, password });
  setSession(data.token, data.user);
  return data.user;
}

async function register(name, email, password) {
  const data = await api.post('/auth/register', { name, email, password });
  setSession(data.token, data.user);
  return data.user;
}

// Chame no topo de toda página protegida. Redireciona para o login se não
// houver sessão válida, e devolve o usuário atualizado.
async function requireAuth() {
  const token = localStorage.getItem('conectTea:token');
  if (!token) {
    location.href = 'entrar.html';
    return null;
  }
  try {
    const data = await api.get('/auth/me');
    localStorage.setItem('conectTea:user', JSON.stringify(data.user));
    return data.user;
  } catch (err) {
    location.href = 'entrar.html';
    return null;
  }
}

function requireAdmin(user) {
  if (!user || user.role !== 'admin') {
    location.href = 'painel.html';
  }
}

// Se o usuário já estiver logado e cair em entrar.html/cadastro.html/index.html,
// manda direto pro painel.
function redirectIfLoggedIn() {
  if (localStorage.getItem('conectTea:token')) {
    location.href = 'painel.html';
  }
}
