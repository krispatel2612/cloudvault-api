const express = require('express');
const db = require('./db');
const logger = require('./middleware/logger');
const errorHandler = require('./middleware/errorHandler');
const itemsRouter = require('./routes/items');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware runs on every request, in the order it is registered
app.use(logger);         // prints method, URL and time of every request (first, so even bad requests are logged)
app.use(express.json()); // turns a JSON request body into req.body

// Health check
app.get('/', (req, res) => {
  res.json({ message: 'CloudVault API is running' });
});

// All /api/items routes live in routes/items.js
app.use('/api/items', itemsRouter);

// Count notes and links, straight from the database
app.get('/api/stats', (req, res) => {
  const { total, notes, links } = db
    .prepare(
      `SELECT COUNT(*) AS total,
              COALESCE(SUM(type = 'note'), 0) AS notes,
              COALESCE(SUM(type = 'link'), 0) AS links
       FROM items`
    )
    .get();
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
