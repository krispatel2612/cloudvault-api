const jwt = require('jsonwebtoken');

// Protects a route. Expects the header:  Authorization: Bearer <token>
// On success it sets req.user = { id, email } and calls next().
// On failure it stops the request with 401 (Unauthorized).
function auth(req, res, next) {
  const [scheme, token] = (req.headers.authorization || '').split(' ');

  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ error: 'Authentication required. Send the header: Authorization: Bearer <token>' });
  }

  try {
    // algorithms: only accept tokens signed the way we sign them
    const payload = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
    req.user = { id: Number(payload.sub), email: payload.email };
    next();
  } catch (err) {
    const message = err.name === 'TokenExpiredError' ? 'Token expired. Please log in again.' : 'Invalid token';
    res.status(401).json({ error: message });
  }
}

module.exports = auth;
