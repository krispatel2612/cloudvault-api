require('dotenv').config({ quiet: true }); // must be first: loads .env into process.env

const express = require('express');
const db = require('./db');
const logger = require('./middleware/logger');
const auth = require('./middleware/auth');
const errorHandler = require('./middleware/errorHandler');
const authRouter = require('./routes/auth');
const itemsRouter = require('./routes/items');

// Refuse to start without a secret, instead of failing on the first login
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.startsWith('replace-me')) {
  console.error('JWT_SECRET is missing or still the placeholder. Copy .env.example to .env and set a long random value.');
  process.exit(1);
}

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware runs on every request, in the order it is registered
app.use(logger);         // prints method, URL and time of every request (first, so even bad requests are logged)
app.use(express.json()); // turns a JSON request body into req.body

// Public routes
app.get('/', (req, res) => {
  res.json({ message: 'CloudVault API is running' });
});
app.use('/api/auth', authRouter);

// Protected routes: auth runs first and returns 401 if the token is missing or invalid
app.use('/api/items', auth, itemsRouter);

// Count the logged-in user's notes and links
app.get('/api/stats', auth, (req, res) => {
  const { total, notes, links } = db
    .prepare(
      `SELECT COUNT(*) AS total,
              COALESCE(SUM(type = 'note'), 0) AS notes,
              COALESCE(SUM(type = 'link'), 0) AS links
       FROM items WHERE user_id = ?`
    )
    .get(req.user.id);
  res.json({ total, notes, links });
});

// Any route not matched above
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Central error handler: must be registered LAST, after all routes
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`CloudVault API listening on http://localhost:${PORT}`);
});
