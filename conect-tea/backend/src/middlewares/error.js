function notFound(req, res, next) {
  res.status(404).json({ error: `Rota não encontrada: ${req.method} ${req.originalUrl}` });
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  console.error('🔥 Erro:', err);
  if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'Já existe um registro com esses dados.' });
  const status = err.status || 500;
  res.status(status).json({ error: err.publicMessage || 'Erro interno do servidor. Tente novamente mais tarde.' });
}

module.exports = { notFound, errorHandler };
