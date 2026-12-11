const express = require('express');

const app = express();
const PORT = process.env.PORT || 3000;

// In-memory "database" of vault items
const items = [
  { id: 1, title: 'Express routing basics', type: 'note', content: 'Routes map an HTTP method + path to a handler function.' },
  { id: 2, title: 'Express docs', type: 'link', content: 'https://expressjs.com/' },
  { id: 3, title: 'Week 1 goals', type: 'note', content: 'Build GET endpoints that return JSON from an in-memory array.' },
  { id: 4, title: 'MDN: HTTP status codes', type: 'link', content: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Status' },
  { id: 5, title: 'Remember', type: 'note', content: 'req.params values are always strings.' },
];

// Health check
app.get('/', (req, res) => {
  res.json({ message: 'CloudVault API is running' });
});

// List all items, optionally filtered by ?type=note or ?type=link
app.get('/api/items', (req, res) => {
  const { type } = req.query;
  if (type) {
    return res.json(items.filter((item) => item.type === type));
  }
  res.json(items);
});

// Stretch goal: count notes and links
app.get('/api/stats', (req, res) => {
  const notes = items.filter((item) => item.type === 'note').length;
  const links = items.filter((item) => item.type === 'link').length;
  res.json({ total: items.length, notes, links });
});

// Get one item by id
app.get('/api/items/:id', (req, res) => {
  const id = Number(req.params.id); // params are strings, ids are numbers
  const item = items.find((i) => i.id === id);

  if (!item) {
    return res.status(404).json({ error: 'Item not found' });
  }
  res.json(item);
});

app.listen(PORT, () => {
  console.log(`CloudVault API listening on http://localhost:${PORT}`);
});
