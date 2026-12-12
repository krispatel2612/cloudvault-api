# CloudVault API

A REST API built with Node.js, Express and SQLite for storing personal vault items (notes and links). Users register and log in with a JWT, and each user can only see and change **their own** items. Built during the SkillMe Node.js internship.

**Features:** user accounts with bcrypt-hashed passwords, JWT authentication, per-user data, full CRUD, validation, search, pagination, sorting, SQLite persistence, login rate limiting, central error handling.

## Setup

You need **Node.js 22.13 or newer** (`node -v`). SQLite is built into Node, so there is nothing to compile.

```bash
git clone https://github.com/krispatel2612/cloudvault-api.git
cd cloudvault-api
npm install
```

Create your `.env` file from the template:

```bash
# macOS / Linux / Git Bash
cp .env.example .env
# Windows PowerShell
Copy-Item .env.example .env
```

Open `.env` and set `JWT_SECRET` to a long random string. Generate one with:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Start the server:

```bash
npm run dev     # restarts on save (nodemon)
# or
npm start
```

The server runs on http://localhost:3000. The database file `vault.db` is created automatically on first run. To start fresh, stop the server and delete `vault.db`.

If `JWT_SECRET` is missing, the server prints an error and refuses to start.

## Environment variables

| Name | Required | Description |
|---|---|---|
| `JWT_SECRET` | yes | Secret used to sign tokens. Keep it private. |
| `PORT` | no | Port to listen on (default 3000) |
| `LOGIN_RATE_LIMIT` | no | Failed logins allowed per IP per 15 minutes (default 10) |

`.env` is in `.gitignore` and is never committed. `.env.example` is committed as a template.

## How authentication works

1. `POST /api/auth/register` creates an account. The password is hashed with bcrypt, so the plain password is never stored.
2. `POST /api/auth/login` checks the password and returns a **token** that is valid for 1 hour.
3. Send that token on every other request in a header: `Authorization: Bearer <token>`
4. Without a valid token, protected routes return `401`.

Wrong email and wrong password both return the same `Invalid email or password` message. After too many failed logins (10 per 15 minutes by default) the IP gets `429 Too Many Requests`.

## Endpoints

🔒 = needs the `Authorization: Bearer <token>` header.

| Method | Route | Description | Success |
|---|---|---|---|
| GET | `/` | Health check | 200 |
| POST | `/api/auth/register` | Create an account | 201 |
| POST | `/api/auth/login` | Log in and get a token | 200 |
| GET 🔒 | `/api/items` | List your items (search, filter, sort, paginate) | 200 |
| GET 🔒 | `/api/items/:id` | One of your items | 200 |
| POST 🔒 | `/api/items` | Create an item | 201 |
| PUT 🔒 | `/api/items/:id` | Replace one of your items | 200 |
| DELETE 🔒 | `/api/items/:id` | Delete one of your items | 200 |
| GET 🔒 | `/api/stats` | Count of your notes and links | 200 |

### Register

`POST /api/auth/register`

```json
{ "email": "alice@example.com", "password": "password123" }
```

Response `201`:

```json
{ "id": 1, "email": "alice@example.com" }
```

Errors: `400` invalid email or password shorter than 8 characters (max 72) · `409` email already registered

### Log in

`POST /api/auth/login`

```json
{ "email": "alice@example.com", "password": "password123" }
```

Response `200`:

```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "tokenType": "Bearer",
  "expiresIn": "1h",
  "user": { "id": 1, "email": "alice@example.com" }
}
```

Errors: `400` invalid body · `401` `Invalid email or password` · `429` too many failed attempts

### List items 🔒

`GET /api/items?search=react&type=note&tag=study&sort=newest&page=1&limit=10`

```
Authorization: Bearer <token>
```

All query parameters are optional and can be combined:

| Parameter | Example | Description |
|---|---|---|
| `search` | `?search=react` | Titles containing the text (case-insensitive) |
| `type` | `?type=note` | `note` or `link` |
| `tag` | `?tag=study` | Items with that tag |
| `page` | `?page=2` | Page number, default 1 |
| `limit` | `?limit=5` | Items per page, default 10, max 50 |
| `sort` | `?sort=newest` | `newest` or `oldest` (default: by id) |

Response `200`:

```json
{
  "page": 1,
  "limit": 10,
  "total": 1,
  "totalPages": 1,
  "items": [
    {
      "id": 1,
      "title": "React hooks cheat sheet",
      "type": "note",
      "content": "useState for state, useEffect for side effects.",
      "tags": ["study"],
      "created_at": "2026-12-12 08:41:35"
    }
  ]
}
```

Errors: `400` bad `page`, `limit` or `sort` · `401` missing or invalid token

### Get one item 🔒

`GET /api/items/1` returns the item (same shape as above).
Errors: `401` · `404 { "error": "Item not found" }`. Another user's item also returns `404`, so its existence isn't revealed.

### Create an item 🔒

`POST /api/items`

```json
{ "title": "Express docs", "type": "link", "content": "https://expressjs.com/", "tags": ["docs"] }
```

Response `201`:

```json
{
  "id": 2,
  "title": "Express docs",
  "type": "link",
  "content": "https://expressjs.com/",
  "tags": ["docs"],
  "created_at": "2026-12-12 08:45:10"
}
```

Errors: `400` validation error (see below) · `401`

### Update an item 🔒

`PUT /api/items/2` with the same body as create. It replaces the whole item. Response `200` with the updated item.
Errors: `400` · `401` · `404`

### Delete an item 🔒

`DELETE /api/items/2`

Response `200`:

```json
{ "message": "Item deleted", "item": { "id": 2, "title": "Express docs", "type": "link", "content": "https://expressjs.com/", "tags": ["docs"], "created_at": "2026-12-12 08:45:10" } }
```

Errors: `401` · `404`

### Stats 🔒

`GET /api/stats` → `200 { "total": 2, "notes": 1, "links": 1 }` (your items only)

## Validation rules (create and update)

- `title` is required and must be under 100 characters
- `type` must be `note` or `link`
- links must have a `content` URL starting with `http`
- `tags` (optional) must be an array of strings

## Status codes

| Status | Meaning |
|---|---|
| 200 / 201 | Success / created |
| 400 | Invalid input or invalid JSON |
| 401 | Missing, invalid or expired token, or wrong login |
| 404 | Item or route not found (also another user's item) |
| 409 | Email already registered |
| 429 | Too many failed login attempts |
| 500 | Unexpected server error (generic message; details are only logged on the server) |

## Security notes

- Passwords are stored only as bcrypt hashes (`bcryptjs`, cost 10)
- Tokens are signed with `JWT_SECRET`, expire after 1 hour, and only HS256 is accepted
- Every item query filters by the logged-in user's id, so users can't read, change or delete each other's items
- Every SQL query uses `?` placeholders, so input is never joined into SQL (no SQL injection)
- Failed logins are rate limited with `express-rate-limit`
- Secrets live in `.env`, which is never committed

## Project structure

```
server.js                   app setup, middleware order, protected routes
db.js                       opens vault.db, creates the users and items tables
routes/auth.js              register and login
routes/items.js             item CRUD, search, pagination (per user)
middleware/auth.js          checks the Bearer token, sets req.user or returns 401
middleware/loginLimiter.js  rate limit for failed logins
middleware/logger.js        logs method, URL and time of every request
middleware/errorHandler.js  central error handler (JSON 500s)
utils/validateItem.js       validation for items
utils/validateCredentials.js  validation for email and password
utils/parsePagination.js    validates page and limit
.env.example                template for your .env
cloudvault.postman_collection.json   saved test requests
```

## Testing

Import `cloudvault.postman_collection.json` into Thunder Client or Postman. Run **Log in as Alice** first and copy the `token` from the response into the collection's `token` variable (Postman fills it in automatically). Inspect `vault.db` with [DB Browser for SQLite](https://sqlitebrowser.org/).

## Progress

- **Week 1:** GET routes, route params, query filters, 404 handling
- **Week 2:** full CRUD, input validation, status codes, logger middleware, Express Router
- **Week 3:** SQLite persistence, parameterised queries, search, pagination, sorting, central error handler
- **Week 4:** user registration and login, bcrypt, JWT, auth middleware, per-user items, rate limiting, API documentation
