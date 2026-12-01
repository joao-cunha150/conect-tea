require('dotenv').config({ path: require('path').join(__dirname, '.env') });   // sempre backend/.env, de qualquer pasta
const path = require('path');
const express = require('express');
const { testConnection } = require('./src/config/db');
const app = require('./app');
const { SITE_CSP, COMMON_HEADERS } = require('./src/config/security');

// Uso local: serve também o frontend (uma única URL para tudo).
const frontendPath = path.join(__dirname, '..', 'frontend');
// Mesmos cabeçalhos de segurança do vercel.json, para o teste local se comportar como a produção.
app.use((req, res, next) => { if (!req.path.startsWith('/api/')) res.set({ ...COMMON_HEADERS, 'Content-Security-Policy': SITE_CSP }); next(); });
// O service worker nunca pode ficar preso em cache (senão versões novas do site demoram a chegar).
app.use('/sw.js', (req, res, next) => { res.set('Cache-Control', 'no-cache'); next(); });
app.use(express.static(frontendPath));
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api/')) return next();
  // Arquivo que não existe (ex.: .js, .css, .png) responde 404 de verdade, como no Vercel — devolver o index.html
  // no lugar escondia erros (o navegador recebia HTML onde esperava um script).
  if (path.extname(req.path) && path.extname(req.path) !== '.html') return res.status(404).type('text/plain').send('Arquivo não encontrado.');
  res.sendFile(path.join(frontendPath, 'index.html'));
});

const PORT = process.env.PORT || 3333;
app.listen(PORT, () => {
  console.log(`🧩 Conect TEA rodando em http://localhost:${PORT}`);
  testConnection();
});
