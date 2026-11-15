require('dotenv').config();
const path = require('path');
const express = require('express');
const { testConnection } = require('./src/config/db');
const app = require('./app');

// Uso local: serve também o frontend (uma única URL para tudo).
const frontendPath = path.join(__dirname, '..', 'frontend');
app.use(express.static(frontendPath));
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api/')) return next();
  res.sendFile(path.join(frontendPath, 'index.html'));
});

const PORT = process.env.PORT || 3333;
app.listen(PORT, () => {
  console.log(`🧩 Conect TEA rodando em http://localhost:${PORT}`);
  testConnection();
});
