import http from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const port = Number(process.argv[2] || 4311);
const contentTypes = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.png': 'image/png',
  '.woff2': 'font/woff2', '.mp4': 'video/mp4', '.wav': 'audio/wav',
};
const rootFiles = new Set(['index.html', 'style.css', 'refinements.css', 'app.js', 'video.js', 'interruptions.js']);

function rangeFor(header, size) {
  const match = /^bytes=(\d*)-(\d*)$/.exec(header);
  if (!match || (!match[1] && !match[2])) return null;
  const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
  const end = match[1] && match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
  if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start > end) return null;
  return { start, end };
}

const server = http.createServer(async (request, response) => {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }
  let filename;
  try {
    const url = new URL(request.url, 'http://127.0.0.1');
    filename = decodeURIComponent(url.pathname).slice(1) || 'index.html';
  } catch {
    response.writeHead(400).end();
    return;
  }
  const parts = filename.split('/');
  const type = contentTypes[path.extname(filename)];
  if (!type || /[\\:\0]/u.test(filename) || parts.some(part => !part || part.startsWith('.')) ||
      (!rootFiles.has(filename) && !['assets', 'config'].includes(parts[0]))) {
    response.writeHead(404).end();
    return;
  }

  const local = path.join(root, ...parts);
  try {
    const info = await stat(local);
    if (!info.isFile()) {
      response.writeHead(404).end();
      return;
    }
    const headers = { 'Content-Type': type, 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-cache' };
    const range = request.headers.range ? rangeFor(request.headers.range, info.size) : undefined;
    if (range === null) {
      response.writeHead(416, { ...headers, 'Content-Range': 'bytes */' + info.size }).end();
      return;
    }
    if (range) headers['Content-Range'] = 'bytes ' + range.start + '-' + range.end + '/' + info.size;
    headers['Content-Length'] = range ? range.end - range.start + 1 : info.size;
    response.writeHead(range ? 206 : 200, headers);
    if (request.method === 'HEAD') response.end();
    else {
      const file = createReadStream(local, range);
      file.on('error', () => response.destroy());
      response.on('close', () => file.destroy());
      file.pipe(response);
    }
  } catch {
    if (response.headersSent) response.destroy();
    else response.writeHead(404).end();
  }
});

server.listen(port, '127.0.0.1', () => {
  console.log('HAJAJ display preview at http://127.0.0.1:' + server.address().port + '/');
});
