// Central error handler. Express knows this is an error handler because it has 4 arguments.
// Any error thrown in a route (for example a broken SQL query) ends up here,
// so the server sends a JSON response instead of crashing.
function errorHandler(err, req, res, next) {
  // Broken JSON in the request body is the client's fault, so it's a 400, not a 500
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Request body is not valid JSON' });
  }

  // Log the full details for us (the developer)...
  console.error(`[ERROR] ${req.method} ${req.originalUrl}:`, err.message);

  // ...but only send a generic message to the client, never internal details like SQL
  res.status(500).json({ error: 'Something went wrong. Please try again later.' });
}

module.exports = errorHandler;
