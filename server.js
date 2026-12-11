const express = require('express');
const logger = require('./middleware/logger');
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

// Stretch goal from Week 1: count notes and links
const items = require('./data/items');
app.get('/api/stats', (req, res) => {
  const notes = items.filter((item) => item.type === 'note').length;
  const links = items.filter((item) => item.type === 'link').length;
  res.json({ total: items.length, notes, links });
});

// Any route not matched above
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Error handler: catches broken JSON bodies and unexpected errors
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Request body is not valid JSON' });
  }
  console.error(err);
  res.status(500).json({ error: 'Something went wrong' });
});

app.listen(PORT, () => {
  console.log(`CloudVault API listening on http://localhost:${PORT}`);
});
