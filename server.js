const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');

const host = '127.0.0.1';
const port = 4173;
const files = new Map([
  ['/', ['index.html', 'text/html']],
  ['/index.html', ['index.html', 'text/html']],
  ['/styles.css', ['styles.css', 'text/css']],
  ['/lessons.js', ['lessons.js', 'text/javascript']],
  ['/practice.js', ['practice.js', 'text/javascript']],
  ['/visuals.js', ['visuals.js', 'text/javascript']],
  ['/mixed.js', ['mixed.js', 'text/javascript']],
  ['/app.js', ['app.js', 'text/javascript']]
]);

const server = http.createServer(async (request, response) => {
  response.setHeader('X-Content-Type-Options', 'nosniff');
  response.setHeader('Content-Security-Policy', "default-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; style-src 'self' 'unsafe-inline'");
  if (!['GET','HEAD'].includes(request.method)) {
    response.writeHead(405, {Allow:'GET, HEAD'}).end();
    return;
  }
  const file = files.get(request.url.split('?')[0]);
  if (!file) {
    response.writeHead(404).end('Page not found');
    return;
  }
  try {
    const [filename, type] = file;
    const body = await fs.readFile(path.join(__dirname, 'site', filename));
    response.writeHead(200, {'Content-Type':type+'; charset=utf-8','Content-Length':body.length});
    response.end(request.method === 'HEAD' ? undefined : body);
  } catch {
    response.writeHead(500).end('Could not read site file');
  }
});

server.on('error', error => {
  console.error(error.code === 'EADDRINUSE' ? 'Port 4173 is already in use. Stop the other server and try again.' : error.message);
  process.exitCode = 1;
});
server.listen(port, host, () => console.log('Circuit Study is running at http://localhost:4173. Press Ctrl+C to stop.'));
