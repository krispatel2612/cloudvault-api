// Sample items inserted into the database the first time it is created.
// Delete vault.db to start over with just these items.
module.exports = [
  { title: 'Express routing basics', type: 'note', content: 'Routes map an HTTP method + path to a handler function.', tags: ['study', 'express'] },
  { title: 'Express docs', type: 'link', content: 'https://expressjs.com/', tags: ['study', 'docs'] },
  { title: 'Week 1 goals', type: 'note', content: 'Build GET endpoints that return JSON from an in-memory array.', tags: ['internship'] },
  { title: 'MDN: HTTP status codes', type: 'link', content: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Status', tags: ['docs'] },
  { title: 'Remember', type: 'note', content: 'req.params values are always strings.', tags: ['study'] },
  { title: 'React docs', type: 'link', content: 'https://react.dev/', tags: ['docs', 'frontend'] },
  { title: 'React hooks cheat sheet', type: 'note', content: 'useState for state, useEffect for side effects.', tags: ['study', 'frontend'] },
  { title: 'SQLite docs', type: 'link', content: 'https://sqlite.org/docs.html', tags: ['docs', 'database'] },
  { title: 'SQL injection', type: 'note', content: 'Never build SQL by joining strings. Use ? placeholders.', tags: ['study', 'database'] },
  { title: 'Week 3 goals', type: 'note', content: 'Move from an in-memory array to SQLite.', tags: ['internship'] },
  { title: 'better-sqlite3 API', type: 'link', content: 'https://github.com/WiseLibs/better-sqlite3/blob/master/docs/api.md', tags: ['docs', 'database'] },
  { title: 'Pagination formula', type: 'note', content: 'OFFSET = (page - 1) * limit', tags: ['study', 'database'] },
];
