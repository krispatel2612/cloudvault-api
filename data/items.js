// In-memory "database". Changes are lost when the server restarts.
const items = [
  { id: 1, title: 'Express routing basics', type: 'note', content: 'Routes map an HTTP method + path to a handler function.', tags: ['study', 'express'] },
  { id: 2, title: 'Express docs', type: 'link', content: 'https://expressjs.com/', tags: ['study', 'docs'] },
  { id: 3, title: 'Week 1 goals', type: 'note', content: 'Build GET endpoints that return JSON from an in-memory array.', tags: ['internship'] },
  { id: 4, title: 'MDN: HTTP status codes', type: 'link', content: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Status', tags: ['docs'] },
  { id: 5, title: 'Remember', type: 'note', content: 'req.params values are always strings.', tags: ['study'] },
];

module.exports = items;
