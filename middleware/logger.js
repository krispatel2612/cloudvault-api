// Custom middleware: logs every request.
// Example output: [2026-12-11T10:30:00.000Z] POST /api/items
function logger(req, res, next) {
  const time = new Date().toISOString();
  console.log(`[${time}] ${req.method} ${req.originalUrl}`);
  next(); // without this, the request would hang forever
}

module.exports = logger;
