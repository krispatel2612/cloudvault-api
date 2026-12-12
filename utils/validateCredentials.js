const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Returns an error message if the email or password is invalid, or null if both are fine.
// bcrypt only uses the first 72 bytes of a password, so we cap the length there.
function validateCredentials(body) {
  if (!body || typeof body !== 'object') {
    return 'Request body must be a JSON object. Did you set the Content-Type: application/json header?';
  }

  const { email, password } = body;

  if (typeof email !== 'string' || !EMAIL_PATTERN.test(email.trim()) || email.length > 254) {
    return 'A valid email is required';
  }
  if (typeof password !== 'string' || password.length < 8) {
    return 'password must be at least 8 characters';
  }
  if (password.length > 72) {
    return 'password must be at most 72 characters';
  }

  return null;
}

module.exports = validateCredentials;
