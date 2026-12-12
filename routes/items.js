const express = require('express');
const db = require('../db');
const validateItem = require('../utils/validateItem');
const parsePagination = require('../utils/parsePagination');

const router = express.Router();

// Paths here are relative to where the router is mounted (/api/items),
// so '/' means /api/items and '/:id' means /api/items/:id.
// server.js puts the auth middleware in front of this whole router, so req.user always exists here.
// Another user's item gets the same 404 as a missing one, so its existence isn't revealed.

// Turn a database row back into a normal item:
// tags are stored as a JSON string, and user_id is internal so we don't send it out
function toItem(row) {
  const { user_id, ...item } = row;
  return { ...item, tags: JSON.parse(item.tags) };
}

// Column names can't use ? placeholders, so ORDER BY comes from this fixed list only.
// User input is used as a key to look up a value; it is never put into the SQL itself.
const SORT_OPTIONS = {
  newest: 'created_at DESC, id DESC',
  oldest: 'created_at ASC, id ASC',
};

// Prepare statements once and reuse them (faster, and always parameterised).
// Every statement includes "user_id = ..." so a user can only ever touch their own items.
const findById = db.prepare('SELECT * FROM items WHERE id = ? AND user_id = ?');
const insertItem = db.prepare(
  'INSERT INTO items (user_id, title, type, content, tags) VALUES (@user_id, @title, @type, @content, @tags)'
);
const updateItem = db.prepare(
  'UPDATE items SET title = @title, type = @type, content = @content, tags = @tags WHERE id = @id AND user_id = @user_id'
);
const deleteItem = db.prepare('DELETE FROM items WHERE id = ? AND user_id = ?');

// Turns a validated request body into the values the SQL needs
function toRow(body) {
  return {
    title: body.title.trim(),
    type: body.type,
    content: body.content || '',
    tags: JSON.stringify(body.tags || []),
  };
}

// READ all: GET /api/items
// Optional filters: ?type=note|link  ?tag=study  ?search=react
// Pagination:       ?page=1&limit=10 (limit is capped at 50)
// Sorting:          ?sort=newest|oldest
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

  // Build the WHERE clause from fixed SQL pieces; user values only ever go into params
  // The first condition always limits results to the logged-in user's items
  const conditions = ['user_id = ?'];
  const params = [req.user.id];

  if (type) {
    conditions.push('type = ?');
    params.push(type);
  }
  if (tag) {
    // json_each turns the tags JSON array into rows we can search
    conditions.push('EXISTS (SELECT 1 FROM json_each(items.tags) WHERE value = ?)');
    params.push(tag);
  }
  if (search) {
    // % means "anything" in LIKE. Escape any % or _ the user typed so they're treated literally.
    const escaped = search.replace(/[\\%_]/g, (ch) => '\\' + ch);
    conditions.push("title LIKE ? ESCAPE '\\'");
    params.push(`%${escaped}%`);
  }

  const where = `WHERE ${conditions.join(' AND ')}`;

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

// READ one: GET /api/items/:id
router.get('/:id', (req, res) => {
  const row = findById.get(Number(req.params.id), req.user.id);
  if (!row) {
    return res.status(404).json({ error: 'Item not found' });
  }
  res.json(toItem(row));
});

// CREATE: POST /api/items
router.post('/', (req, res) => {
  const error = validateItem(req.body);
  if (error) {
    return res.status(400).json({ error });
  }

  const result = insertItem.run({ ...toRow(req.body), user_id: req.user.id });
  const created = findById.get(result.lastInsertRowid, req.user.id);

  res.status(201).json(toItem(created));
});

// UPDATE: PUT /api/items/:id (replaces the whole item)
router.put('/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!findById.get(id, req.user.id)) {
    return res.status(404).json({ error: 'Item not found' });
  }

  const error = validateItem(req.body);
  if (error) {
    return res.status(400).json({ error });
  }

  updateItem.run({ ...toRow(req.body), id, user_id: req.user.id });
  res.json(toItem(findById.get(id, req.user.id)));
});

// DELETE: DELETE /api/items/:id
router.delete('/:id', (req, res) => {
  const id = Number(req.params.id);
  const row = findById.get(id, req.user.id);
  if (!row) {
    return res.status(404).json({ error: 'Item not found' });
  }

  deleteItem.run(id, req.user.id);
  res.json({ message: 'Item deleted', item: toItem(row) });
});

module.exports = router;
