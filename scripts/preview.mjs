import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, resolve, sep } from 'node:path';

const root = resolve('dist');
const runtimePath = join(root, 'runtime-config.js');
let builtBasePath = '';
try {
  const runtime = await readFile(runtimePath, 'utf8');
  const match = runtime.match(/YAMRAJ_BASE_PATH=("(?:[^"\\]|\\.)*")/);
  if (match) builtBasePath = JSON.parse(match[1]);
} catch {
  throw new Error('No production build found. Run npm run build before npm run preview.');
}

const arg = name => {
  const index = process.argv.indexOf(name);
  return index >= 0 ? process.argv[index + 1] : undefined;
};
const host = arg('--host') || '127.0.0.1';
const port = Number(arg('--port') || process.env.PORT || 4173);
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Preview port must be an integer from 1 to 65535.');
const rawBase = process.env.PUBLIC_BASE_PATH === undefined ? builtBasePath : process.env.PUBLIC_BASE_PATH;
const basePath = rawBase ? `/${rawBase.split('/').filter(Boolean).join('/')}` : '';
const mime = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon'
};

const server = createServer(async (req, res) => {
  if (!['GET', 'HEAD'].includes(req.method || '')) {
    res.writeHead(405, { Allow: 'GET, HEAD' });
    res.end();
    return;
  }
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(req.url || '/', 'http://localhost').pathname);
  } catch {
    res.writeHead(400);
    res.end('Bad request');
    return;
  }
  if (basePath && (pathname === '/' || pathname === basePath)) {
    res.writeHead(302, { Location: `${basePath}/` });
    res.end();
    return;
  }
  if (basePath && !pathname.startsWith(`${basePath}/`)) {
    res.writeHead(404);
    res.end('Not found');
    return;
  }
  const relative = (basePath ? pathname.slice(basePath.length) : pathname).replace(/^\/+/, '') || 'index.html';
  const target = resolve(root, relative);
  if (target !== root && !target.startsWith(`${root}${sep}`)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }
  let file = target;
  try {
    if (!(await stat(file)).isFile()) throw new Error('Not a file');
  } catch {
    if (extname(relative)) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }
    file = join(root, 'index.html');
  }
  try {
    const body = await readFile(file);
    res.writeHead(200, {
      'Content-Type': mime[extname(file).toLowerCase()] || 'application/octet-stream',
      'Cache-Control': extname(file) === '.html' ? 'no-cache' : 'public, max-age=300',
      'X-Content-Type-Options': 'nosniff'
    });
    res.end(req.method === 'HEAD' ? undefined : body);
  } catch {
    res.writeHead(500);
    res.end('Preview file could not be read');
  }
});

server.listen(port, host, () => {
  console.log(`YAMRAJ static preview: http://${host}:${port}${basePath}/`);
  console.log('This serves the static frontend only; account, inventory, and checkout APIs still need the backend.');
});
