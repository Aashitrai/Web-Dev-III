function notFound(req, res, next) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
}

function errorHandler(err, req, res, next) {
  console.error("[error]", err);
  if (err.code === 11000) {
    return res.status(409).json({ message: "Email is already registered" });
  }
  const status = err.statusCode || 500;
  res.status(status).json({
    message: status === 500 ? "Internal server error" : err.message
  });
}

module.exports = { notFound, errorHandler };
