function notFound(req, res) {
  res.status(404).json({ message: `Route not found: ${req.originalUrl}` });
}

// Express recognises an error handler by its 4 arguments
function errorHandler(err, req, res, next) {
  // Broken JSON in the request body (thrown by express.json())
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Malformed JSON in request body' });
  }
  if (err.name === 'ValidationError') {
    return res.status(400).json({
      message: 'Validation failed',
      errors: Object.values(err.errors).map((e) => e.message),
    });
  }
  if (err.name === 'CastError') {
    return res.status(400).json({ message: `Invalid ${err.path}: ${err.value}` });
  }
  if (err.code === 11000) {
    return res.status(409).json({
      message: `Duplicate value for: ${Object.keys(err.keyValue).join(', ')}`,
    });
  }
  // Log with request context (Code0's suggestion #4)
  console.error(`[${req.method} ${req.originalUrl}]`, err);
  res.status(500).json({ message: 'Internal server error' });
}

module.exports = { notFound, errorHandler };