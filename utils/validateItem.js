const ALLOWED_TYPES = ['note', 'link'];

// Returns an error message (string) if the body is invalid, or null if it is fine.
// Used by both POST and PUT so the rules live in one place.
function validateItem(body) {
  if (!body || typeof body !== 'object') {
    return 'Request body must be a JSON object. Did you set the Content-Type: application/json header?';
  }

  const { title, type, content, tags } = body;

  if (typeof title !== 'string' || title.trim() === '') {
    return 'title is required';
  }
  if (title.trim().length >= 100) {
    return 'title must be under 100 characters';
  }

  if (!ALLOWED_TYPES.includes(type)) {
    return "type must be 'note' or 'link'";
  }

  if (content !== undefined && typeof content !== 'string') {
    return 'content must be a string';
  }
  if (type === 'link' && (typeof content !== 'string' || !content.startsWith('http'))) {
    return "links must have a content URL starting with 'http'";
  }

  if (tags !== undefined) {
    if (!Array.isArray(tags) || !tags.every((t) => typeof t === 'string')) {
      return 'tags must be an array of strings';
    }
  }

  return null;
}

module.exports = validateItem;
