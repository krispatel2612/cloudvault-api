# CloudVault API

A REST API built with Node.js, Express and SQLite (Node's built-in `node:sqlite`, so no native packages to compile) for storing vault items (notes and links). Built during the SkillMe Node.js internship.

## Run it

```bash
npm install      # needs Node 22.13 or newer
npm run dev     # restarts on save (nodemon)
# or
npm start
```

The server runs on http://localhost:3000.

Data is stored in a SQLite file, `vault.db`, which is created automatically on first run with 12 sample items. Data survives restarts. To start fresh, stop the server and delete `vault.db`.

## Endpoints

| Method | Route | Description | Success |
|---|---|---|---|
| GET | `/` | Health check | 200 |
| GET | `/api/items` | List items (paginated) | 200 |
| GET | `/api/items/:id` | One item | 200 |
| POST | `/api/items` | Create an item | 201 |
| PUT | `/api/items/:id` | Replace an item | 200 |
| DELETE | `/api/items/:id` | Delete an item | 200 |
| GET | `/api/stats` | Count of notes and links | 200 |

### Query parameters for `GET /api/items`

All of them can be combined, e.g. `/api/items?type=link&search=docs&sort=newest&page=1&limit=5`.

| Parameter | Example | Description |
|---|---|---|
| `search` | `?search=react` | Titles containing the text (case-insensitive) |
| `type` | `?type=note` | `note` or `link` |
| `tag` | `?tag=study` | Items with that tag |
| `page` | `?page=2` | Page number, default 1 |
| `limit` | `?limit=5` | Items per page, default 10, max 50 |
| `sort` | `?sort=newest` | `newest` or `oldest` (default: by id) |

List response:

```json
{ "page": 2, "limit": 5, "total": 12, "totalPages": 3, "items": [ ... ] }
```

## Errors

| Status | When |
|---|---|
| 400 | Invalid input, invalid JSON, bad `page`/`limit`/`sort` |
| 404 | Unknown id or route |
| 500 | Unexpected error, e.g. a database failure. Returns a generic JSON message; details are logged on the server only |

## Item shape

```json
{
  "id": 1,
  "title": "Express routing basics",
  "type": "note",
  "content": "Routes map an HTTP method + path to a handler function.",
  "tags": ["study", "express"],
  "created_at": "2026-12-11 14:54:12"
}
```

## Validation rules (POST and PUT)

- `title` is required and must be under 100 characters
- `type` must be `note` or `link`
- links must have a `content` URL starting with `http`
- `tags` (optional) must be an array of strings

## Security

Every SQL query uses `?` placeholders, so user input is never joined into SQL strings. This prevents SQL injection. `ORDER BY` can't use placeholders, so `sort` is looked up in a fixed list of allowed values.

## Project structure

```
server.js                   app setup, middleware, error handling
db.js                       opens vault.db, creates the table, seeds sample data
routes/items.js             all /api/items routes (express.Router + SQL)
middleware/logger.js        logs method, URL and time of every request
middleware/errorHandler.js  central error handler (returns JSON 500s)
utils/validateItem.js       shared validation for POST and PUT
utils/parsePagination.js    validates page and limit
data/seed.js                sample items for a new database
cloudvault.postman_collection.json   saved test requests
```

## Testing

Import `cloudvault.postman_collection.json` into Thunder Client or Postman to run every request, including the error cases. You can inspect `vault.db` with [DB Browser for SQLite](https://sqlitebrowser.org/).

## Progress

- **Week 1:** GET routes, route params, query filters, 404 handling
- **Week 2:** full CRUD, input validation, status codes (200/201/400/404), logger middleware, Express Router, tag filtering
- **Week 3:** SQLite persistence, parameterised queries, search, pagination, sorting, central error handler
