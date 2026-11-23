require('dotenv').config();
const express = require('express');
const cors = require('cors');

const { notFound, errorHandler } = require('./src/middlewares/error');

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

const app = express();

// IP real do cliente (usado pelo rate limit). Só confia no cabeçalho do proxy quando há proxy confiável:
// no Vercel (1 salto) ou se TRUST_PROXY estiver definido. Localmente ignora X-Forwarded-For (forjável).
const trustProxy = process.env.TRUST_PROXY !== undefined ? (Number(process.env.TRUST_PROXY) || process.env.TRUST_PROXY === 'true') : (process.env.VERCEL ? 1 : false);
app.set('trust proxy', trustProxy);

// Cabeçalhos de segurança básicos (a API devolve só JSON).
app.disable('x-powered-by');
app.use((req, res, next) => {
  res.set({ 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'strict-origin-when-cross-origin', 'Cache-Control': 'no-store' });
  next();
});
// A API usa token no cabeçalho (não cookies). ALLOWED_ORIGINS (opcional) limita os sites que podem chamá-la pelo navegador.
const allowedOrigins = String(process.env.ALLOWED_ORIGINS || '').split(',').map((o) => o.trim()).filter(Boolean);
app.use(cors(allowedOrigins.length ? { origin: allowedOrigins } : undefined));
app.use(express.json({ limit: '2mb' }));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'Conect TEA API', time: new Date().toISOString() });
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


app.use('/api', notFound);
app.use(errorHandler);

module.exports = app;
