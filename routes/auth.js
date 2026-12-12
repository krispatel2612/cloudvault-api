const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db');
const validateCredentials = require('../utils/validateCredentials');
const loginLimiter = require('../middleware/loginLimiter');

const router = express.Router();

const findByEmail = db.prepare('SELECT * FROM users WHERE email = ?');
const insertUser = db.prepare('INSERT INTO users (email, password_hash) VALUES (?, ?)');

// A throwaway hash. When the email doesn't exist we still run bcrypt.compare against it,
// so "unknown email" and "wrong password" take the same time and give the same error.
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', 10);

const normalizeEmail = (email) => email.trim().toLowerCase();

// POST /api/auth/register
router.post('/register', async (req, res) => {
  const error = validateCredentials(req.body);
  if (error) {
    return res.status(400).json({ error });
  }

  const email = normalizeEmail(req.body.email);
  if (findByEmail.get(email)) {
    return res.status(409).json({ error: 'Email is already registered' });
  }

  // 10 = cost factor: how much work the hash takes (higher is slower and safer)
  const passwordHash = await bcrypt.hash(req.body.password, 10);
  const result = insertUser.run(email, passwordHash);

  res.status(201).json({ id: Number(result.lastInsertRowid), email });
});

// POST /api/auth/login
router.post('/login', loginLimiter, async (req, res) => {
  const error = validateCredentials(req.body);
  if (error) {
    return res.status(400).json({ error });
  }

  const user = findByEmail.get(normalizeEmail(req.body.email));
  const passwordOk = await bcrypt.compare(req.body.password, user ? user.password_hash : DUMMY_HASH);

  // Same vague message for both cases, so attackers can't tell which emails exist
  if (!user || !passwordOk) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  const token = jwt.sign({ sub: String(user.id), email: user.email }, process.env.JWT_SECRET, {
    algorithm: 'HS256',
    expiresIn: '1h',
  });

  res.json({ token, tokenType: 'Bearer', expiresIn: '1h', user: { id: user.id, email: user.email } });
});

module.exports = router;
