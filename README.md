# CloudVault API

A REST API built with Node.js and Express that stores vault items (notes and links) in memory. Built during the SkillMe Node.js internship.

## Run it

```bash
npm install
npm run dev     # restarts on save (nodemon)
# or
npm start
```

The server runs on http://localhost:3000. Data is kept in memory, so it resets every time the server restarts.

## Endpoints

| Method | Route | Description | Success |
|---|---|---|---|
| GET | `/` | Health check | 200 |
| GET | `/api/items` | All items | 200 |
| GET | `/api/items?type=note` | Filter by type (`note` or `link`) | 200 |
| GET | `/api/items?tag=study` | Filter by tag | 200 |
| GET | `/api/items/:id` | One item | 200 |
| POST | `/api/items` | Create an item | 201 |
| PUT | `/api/items/:id` | Replace an item | 200 |
| DELETE | `/api/items/:id` | Delete an item | 200 |
| GET | `/api/stats` | Count of notes and links | 200 |

Unknown ids return `404 { "error": "Item not found" }`. Invalid input returns `400` with an error message.

## Item shape

```json
{
  "id": 1,
  "title": "Express routing basics",
  "type": "note",
  "content": "Routes map an HTTP method + path to a handler function.",
  "tags": ["study", "express"]
}
```

## Validation rules (POST and PUT)

- `title` is required and must be under 100 characters
- `type` must be `note` or `link`
- links must have a `content` URL starting with `http`
- `tags` (optional) must be an array of strings

## Project structure

```
server.js               app setup, middleware, error handling
routes/items.js         all /api/items routes (express.Router)
middleware/logger.js    logs method, URL and time of every request
utils/validateItem.js   shared validation for POST and PUT
data/items.js           in-memory items array
cloudvault.postman_collection.json   saved test requests
```

## Testing

Import `cloudvault.postman_collection.json` into Thunder Client or Postman to run every request, including the error cases.

## Progress

- **Week 1:** GET routes, route params, query filters, 404 handling
- **Week 2:** full CRUD, input validation, status codes (200/201/400/404), logger middleware, Express Router, tag filtering
