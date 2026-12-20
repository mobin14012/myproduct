import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { loadEnvFile } from 'node:process';

try { loadEnvFile('.env.local'); } catch (error) { if (error.code !== 'ENOENT') throw error; }
const root = resolve('out');
const base = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
const port = Number(process.env.PORT ?? 3000);
const types = {
  '.html': 'text/html; charset=utf-8', '.txt': 'text/plain; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.avif': 'image/avif', '.woff2': 'font/woff2',
};
const notFound = await readFile(resolve(root, '404.html'));

createServer(async (request, response) => {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }
  try {
    const url = new URL(request.url, 'http://localhost');
    const pathname = decodeURIComponent(url.pathname);
    if (!pathname.startsWith(`${base}/`)) throw new Error('Outside site');
    const route = pathname.slice(base.length);
    if (route.includes('\\')) throw new Error('Invalid path');
    const nested = route.endsWith('/') ? `${route}index.html` : route;
    const file = resolve(root, `.${nested}`);
    if (!file.startsWith(`${root}${sep}`)) throw new Error('Outside site');
    const data = await readFile(file);
    response.writeHead(200, { 'Content-Type': types[extname(file)] ?? 'application/octet-stream' });
    response.end(request.method === 'HEAD' ? undefined : data);
  } catch (error) {
    if (error.code === 'EISDIR') {
      const url = new URL(request.url, 'http://localhost');
      response.writeHead(308, { Location: `${url.pathname}/${url.search}` }).end();
      return;
    }
    response.writeHead(404, { 'Content-Type': types['.html'] }).end(request.method === 'HEAD' ? undefined : notFound);
  }
}).listen(port, '127.0.0.1', () => console.log(`Preview: http://127.0.0.1:${port}${base}/`));
