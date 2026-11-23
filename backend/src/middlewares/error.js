function notFound(req, res, next) {
  res.status(404).json({ error: `Rota não encontrada: ${req.method} ${req.originalUrl}` });
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  console.error('🔥 Erro:', err);
  if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'Já existe um registro com esses dados.' });
  // Dados que passaram pela validação mas o banco recusou: erro do cliente (400), não do servidor.
  if (err.code === 'ER_DATA_TOO_LONG') return res.status(400).json({ error: 'Um dos campos excede o tamanho permitido.' });
  if (err.code === 'ER_NO_REFERENCED_ROW_2' || err.code === 'ER_NO_REFERENCED_ROW') return res.status(400).json({ error: 'Referência inválida (item relacionado não existe).' });
  // Erros do leitor de JSON do Express.
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'JSON inválido na requisição.' });
  if (err.type === 'entity.too.large') return res.status(413).json({ error: 'Requisição grande demais.' });
  const status = err.status || 500;
  res.status(status).json({ error: err.publicMessage || 'Erro interno do servidor. Tente novamente mais tarde.', ...(err.aiCode ? { aiError: err.aiCode } : {}) });
}

module.exports = { notFound, errorHandler };
