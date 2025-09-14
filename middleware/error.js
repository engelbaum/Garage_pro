// Generic error handler
module.exports = function errorHandler(err, req, res, next) {
  console.error('[Error]', err && err.message ? err.message : err);
  if (res.headersSent) return next(err);
  const code = err.statusCode || 500;
  res.status(code).json({ error: err.message || 'Erreur serveur' });
};
