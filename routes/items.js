const express = require('express');
const db = require('../db');
const validateItem = require('../utils/validateItem');
const parsePagination = require('../utils/parsePagination');

const router = express.Router();

function toItem(row) {
  return { ...row, tags: JSON.parse(row.tags) };
}

const SORT_OPTIONS = {
  newest: 'created_at DESC, id DESC',
  oldest: 'created_at ASC, id ASC',
};

const findById = db.prepare('SELECT * FROM items WHERE id = ?');
const insertItem = db.prepare(
  'INSERT INTO items (title, type, content, tags) VALUES (@title, @type, @content, @tags)'
);
const updateItem = db.prepare(
  'UPDATE items SET title = @title, type = @type, content = @content, tags = @tags WHERE id = @id'
);
const deleteItem = db.prepare('DELETE FROM items WHERE id = ?');


function toRow(body) {
  return {
    title: body.title.trim(),
    type: body.type,
    content: body.content || '',
    tags: JSON.stringify(body.tags || []),
  };
}

router.get('/', (req, res) => {
  const { type, tag, search, sort } = req.query;

  const pagination = parsePagination(req.query);
  if (pagination.error) {
    return res.status(400).json({ error: pagination.error });
  }
  const { page, limit, offset } = pagination;

  if (sort !== undefined && !SORT_OPTIONS[sort]) {
    return res.status(400).json({ error: "sort must be 'newest' or 'oldest'" });
  }
  const orderBy = SORT_OPTIONS[sort] || 'id ASC';

  
  const conditions = [];
  const params = [];

  if (type) {
    conditions.push('type = ?');
    params.push(type);
  }
  if (tag) {
   
    conditions.push('EXISTS (SELECT 1 FROM json_each(items.tags) WHERE value = ?)');
    params.push(tag);
  }
  if (search) {
   
    const escaped = search.replace(/[\\%_]/g, (ch) => '\\' + ch);
    conditions.push("title LIKE ? ESCAPE '\\'");
    params.push(`%${escaped}%`);
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  const { total } = db.prepare(`SELECT COUNT(*) AS total FROM items ${where}`).get(...params);
  const rows = db
    .prepare(`SELECT * FROM items ${where} ORDER BY ${orderBy} LIMIT ? OFFSET ?`)
    .all(...params, limit, offset);

  res.json({
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
    items: rows.map(toItem),
  });
});


router.get('/:id', (req, res) => {
  const row = findById.get(Number(req.params.id));
  if (!row) {
    return res.status(404).json({ error: 'Item not found' });
  }
  res.json(toItem(row));
});


router.post('/', (req, res) => {
  const error = validateItem(req.body);
  if (error) {
    return res.status(400).json({ error });
  }

  const result = insertItem.run(toRow(req.body));
  const created = findById.get(result.lastInsertRowid);

  res.status(201).json(toItem(created));
});


router.put('/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!findById.get(id)) {
    return res.status(404).json({ error: 'Item not found' });
  }

  const error = validateItem(req.body);
  if (error) {
    return res.status(400).json({ error });
  }

  updateItem.run({ ...toRow(req.body), id });
  res.json(toItem(findById.get(id)));
});


router.delete('/:id', (req, res) => {
  const id = Number(req.params.id);
  const row = findById.get(id);
  if (!row) {
    return res.status(404).json({ error: 'Item not found' });
  }

  deleteItem.run(id);
  res.json({ message: 'Item deleted', item: toItem(row) });
});

module.exports = router;
