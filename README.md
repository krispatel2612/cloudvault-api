# CloudVault API

A beginner Express API that serves vault items (notes and links) from an in-memory array.

## Run it

```bash
npm install
npm run dev     # restarts on save (nodemon)
# or
npm start
```

The server runs on http://localhost:3000.

## Endpoints

| Method | Route | Description |
|---|---|---|
| GET | `/` | Health check: `{ "message": "CloudVault API is running" }` |
| GET | `/api/items` | All items |
| GET | `/api/items?type=note` | Only notes (or `type=link` for links) |
| GET | `/api/items/:id` | One item, or `404 { "error": "Item not found" }` |
| GET | `/api/stats` | Count of notes and links |

## Item shape

```json
{ "id": 1, "title": "Express routing basics", "type": "note", "content": "..." }
```

`type` is either `note` or `link`.

## What I learned

- Setting up a Node project with `npm init` and installing packages
- Defining Express routes and sending JSON responses
- Using route parameters (`req.params`) and query strings (`req.query`)
- Returning proper status codes like 404
