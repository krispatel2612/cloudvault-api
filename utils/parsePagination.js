const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 50;

// Reads ?page and ?limit from the query string.
// Returns { page, limit, offset } or { error } if a value isn't a positive whole number.
function parsePagination(query) {
  const page = query.page === undefined ? 1 : Number(query.page);
  let limit = query.limit === undefined ? DEFAULT_LIMIT : Number(query.limit);

  if (!Number.isInteger(page) || page < 1) {
    return { error: 'page must be a positive whole number' };
  }
  if (!Number.isInteger(limit) || limit < 1) {
    return { error: 'limit must be a positive whole number' };
  }
  limit = Math.min(limit, MAX_LIMIT); // cap so nobody can ask for a million rows

  return { page, limit, offset: (page - 1) * limit };
}

module.exports = parsePagination;
