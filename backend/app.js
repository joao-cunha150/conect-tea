require('dotenv').config({ path: require('path').join(__dirname, '.env') });   // sempre backend/.env, de qualquer pasta
const express = require('express');
const cors = require('cors');

const { notFound, errorHandler } = require('./src/middlewares/error');
const { API_CSP, COMMON_HEADERS, corsOptions } = require('./src/config/security');
const { travaDeAmbiente, ambienteImplantacao } = require('./src/config/ambiente');

const authRoutes = require('./src/routes/authRoutes');
const userRoutes = require('./src/routes/userRoutes');
const resourceRoutes = require('./src/routes/resourceRoutes');
const categoryRoutes = require('./src/routes/categoryRoutes');
const favoriteRoutes = require('./src/routes/favoriteRoutes');
const historyRoutes = require('./src/routes/historyRoutes');
const chatRoutes = require('./src/routes/chatRoutes');
const toolsRoutes = require('./src/routes/toolsRoutes');
const adminRoutes = require('./src/routes/adminRoutes');
const aiRoutes = require('./src/routes/aiRoutes');
const notificationRoutes = require('./src/routes/notificationRoutes');
const dashboardRoutes = require('./src/routes/dashboardRoutes');
const crisisRoutes = require('./src/routes/crisisRoutes');
const meRoutes = require('./src/routes/meRoutes');
const mundoRoutes = require('./src/routes/mundoRoutes');
const rotinaRoutes = require('./src/routes/rotinaRoutes');
const conteudoRoutes = require('./src/routes/conteudoRoutes');
const comunicadorRoutes = require('./src/routes/comunicadorRoutes');

const app = express();

// IP real do cliente (usado pelo rate limit). Só confia no cabeçalho do proxy quando há proxy confiável:
// no Vercel (1 salto) ou se TRUST_PROXY estiver definido. Localmente ignora X-Forwarded-For (forjável).
const trustProxy = process.env.TRUST_PROXY !== undefined ? (Number(process.env.TRUST_PROXY) || process.env.TRUST_PROXY === 'true') : (process.env.VERCEL ? 1 : false);
app.set('trust proxy', trustProxy);

// Cabeçalhos de segurança básicos (a API devolve só JSON).
app.disable('x-powered-by');
app.use((req, res, next) => {
  if (req.path.startsWith('/api/')) res.set({ ...COMMON_HEADERS, 'Content-Security-Policy': API_CSP, 'Cache-Control': 'no-store' });
  next();
});
// A API usa token no cabeçalho (não cookies). Origens permitidas: veja src/config/security.js (ALLOWED_ORIGINS,
// mesma origem em produção, localhost em desenvolvimento).
app.use('/api', cors(corsOptions()));
app.use(express.json({ limit: '2mb' }));

// Trava de ambiente (src/config/ambiente.js): um Preview do Vercel só usa banco marcado como de TESTES, e a produção
// nunca usa esse banco. Vem antes de TODAS as rotas /api (inclusive health e limites de tentativa, que gravam no banco).
app.use('/api', travaDeAmbiente());

// Saúde da API E do banco. 200 = tudo certo; 503 = a API está no ar, mas o banco não respondeu em 3 s
// (útil para monitores gratuitos como o UptimeRobot). Nunca devolve detalhes internos (host, mensagem do erro, versão):
// a causa fica só no log do servidor.
app.get('/api/health', async (req, res) => {
  const base = { service: 'Conect TEA API', time: new Date().toISOString() };
  // Em Preview, a trava já confirmou que o banco é o de testes: informa isso (ajuda a conferir o deploy de teste).
  const amb = ambienteImplantacao();
  if (amb === 'preview' || amb === 'development') Object.assign(base, { ambiente: amb, banco: 'teste' });
  let timer;
  try {
    const { pool } = require('./src/config/db');
    await Promise.race([
      pool.query('SELECT 1'),
      new Promise((_, reject) => { timer = setTimeout(() => reject(new Error('tempo esgotado (3 s)')), 3000); }),
    ]);
    res.json({ status: 'ok', database: 'ok', ...base });
  } catch (err) {
    console.error('Health: banco indisponível —', err.message);
    res.status(503).json({ status: 'degraded', database: 'indisponivel', ...base });
  } finally { clearTimeout(timer); }
});

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/resources', resourceRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/favorites', favoriteRoutes);
app.use('/api/history', historyRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/tools', toolsRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/crisis', crisisRoutes);
app.use('/api/me', meRoutes);
app.use('/api/mundo', mundoRoutes);
app.use('/api/rotinas', rotinaRoutes);
app.use('/api/conteudos', conteudoRoutes);
app.use('/api/comunicador', comunicadorRoutes);


app.use('/api', notFound);
app.use(errorHandler);

module.exports = app;
