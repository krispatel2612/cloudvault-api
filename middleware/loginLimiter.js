const { rateLimit } = require('express-rate-limit');

// Stops password guessing: after too many FAILED logins from one IP, block it for a while.
// Successful logins are not counted, so normal users are never locked out.
// LOGIN_RATE_LIMIT lets you lower the limit when testing.
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: Number(process.env.LOGIN_RATE_LIMIT) || 10,
  skipSuccessfulRequests: true,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'Too many failed login attempts. Try again in 15 minutes.' },
});

module.exports = loginLimiter;
