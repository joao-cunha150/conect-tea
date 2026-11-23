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
    // Sessão recusada pelo servidor (token inválido, expirado ou usuário removido): apaga o token,
    // senão o login o enxergaria como "já logado" e mandaria de volta para cá (loop de redirecionamento).
    if (isSessionRejected(err)) clearSession();
    location.href = err && err.status === 401 ? 'entrar.html?sessao=expirada' : 'entrar.html';
    return null;
  }
}

function clearSession() {
  localStorage.removeItem('conectTea:token');
  localStorage.removeItem('conectTea:user');
}

// O servidor respondeu que ESTA sessão não vale mais (e não que ele está fora do ar ou ocupado).
function isSessionRejected(err) {
  return !!err && (err.status === 401 || err.status === 403 || err.status === 404);
}

function requireAdmin(user) {
  if (!user || user.role !== 'admin') {
    location.href = 'painel.html';
  }
}

// Se o usuário já estiver logado e cair em entrar.html/cadastro.html/index.html,
// manda direto pro painel.
// Só redireciona se a sessão guardada for realmente válida: um token velho/inválido é descartado
// e o formulário de login continua disponível (antes: redirecionava às cegas e entrava em loop).
async function redirectIfLoggedIn() {
  if (!localStorage.getItem('conectTea:token')) return;
  try {
    await api.get('/auth/me');
    location.href = 'painel.html';
  } catch (err) {
    if (isSessionRejected(err)) clearSession();
    // Erro de rede/servidor: não redireciona e não apaga nada; o usuário pode tentar entrar normalmente.
  }
}
