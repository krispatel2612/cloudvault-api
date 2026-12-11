const express = require('express');
const items = require('../data/items');
const validateItem = require('../utils/validateItem');

const router = express.Router();


function buildItem(id, body) {
  return {
    id,
    title: body.title.trim(),
    type: body.type,
    content: body.content || '',
    tags: body.tags || [],
  };
}

router.get('/', (req, res) => {
  const { type, tag } = req.query;
  let result = items;

  if (type) {
    result = result.filter((item) => item.type === type);
  }
  if (tag) {
    result = result.filter((item) => item.tags.includes(tag));
  }

  res.json(result);
});

router.get('/:id', (req, res) => {
  const item = items.find((i) => i.id === Number(req.params.id));
  if (!item) {
    return res.status(404).json({ error: 'Item not found' });
  }
  res.json(item);
});

router.post('/', (req, res) => {
  const error = validateItem(req.body);
  if (error) {
    return res.status(400).json({ error });
  }

  const newId = items.length ? Math.max(...items.map((i) => i.id)) + 1 : 1;
  const newItem = buildItem(newId, req.body);
  items.push(newItem);

  res.status(201).json(newItem);
});

router.put('/:id', (req, res) => {
  const id = Number(req.params.id);
  const index = items.findIndex((i) => i.id === id);
  if (index === -1) {
    return res.status(404).json({ error: 'Item not found' });
  }

  const error = validateItem(req.body);
  if (error) {
    return res.status(400).json({ error });
  }

  items[index] = buildItem(id, req.body);
  res.json(items[index]);
});

router.delete('/:id', (req, res) => {
  const index = items.findIndex((i) => i.id === Number(req.params.id));
  if (index === -1) {
    return res.status(404).json({ error: 'Item not found' });
  }

  const [deleted] = items.splice(index, 1);
  res.json({ message: 'Item deleted', item: deleted });
});

module.exports = router;
