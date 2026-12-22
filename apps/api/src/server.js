import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { readFile, stat } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { resolve, extname, sep } from 'node:path';
import { EmployeeStore } from './store.js';
import { filterEmployees, summarize, ValidationError } from './domain.js';

const web = fileURLToPath(new URL('../../web/', import.meta.url));
const defaultFile = fileURLToPath(new URL('../../../data/employees.json', import.meta.url));
const sampleFile = fileURLToPath(new URL('../../../samples/employees.json', import.meta.url));
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml' };

const send = (res, status, data) => {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(data));
};

async function jsonBody(req) {
  if (!/^application\/json(?:;|$)/i.test(req.headers['content-type'] || '')) throw new ValidationError('Envíe una solicitud JSON.', 415);
  const chunks = [];
  let bytes = 0;
  for await (const chunk of req) {
    bytes += chunk.length;
    if (bytes > 32_768) throw new ValidationError('Solicitud demasiado grande.', 413);
    chunks.push(chunk);
  }
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8')); }
  catch { throw new ValidationError('JSON inválido.'); }
}

export function createApp({ storePath = defaultFile } = {}) {
  const store = new EmployeeStore(storePath);
  return createServer(async (req, res) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'same-origin');
    res.setHeader('Content-Security-Policy', "default-src 'self'; script-src 'self'; style-src 'self'; connect-src 'self'; img-src 'self' data:; frame-ancestors 'none'; base-uri 'none'; form-action 'self'");
    try {
      const url = new URL(req.url, 'http://localhost');
      const path = decodeURIComponent(url.pathname);
      // Local-only administration demo: forbid browser-originating cross-origin mutations.
      if (['POST', 'DELETE'].includes(req.method) && req.headers.origin && req.headers.origin !== 'http://' + req.headers.host) {
        throw new ValidationError('Origen no permitido.', 403);
      }
      if (path === '/api/health' && req.method === 'GET') {
        store.read();
        return send(res, 200, { status: 'ok' });
      }
      if (path === '/api/employees' && req.method === 'GET') {
        const employees = store.list();
        const filters = { q: url.searchParams.get('q') || '', type: url.searchParams.get('type') || '', range: url.searchParams.get('range') || '' };
        return send(res, 200, { employees: filterEmployees(employees, filters), summary: summarize(employees) });
      }
      if (path === '/api/employees' && req.method === 'POST') {
        return send(res, 201, { employee: store.add(await jsonBody(req)) });
      }
      if (path === '/api/demo' && req.method === 'POST') {
        await jsonBody(req);
        return send(res, 201, { employees: store.seed(JSON.parse(readFileSync(sampleFile, 'utf8'))) });
      }
      const employeeRoute = /^\/api\/employees\/(\d+)$/.exec(path);
      if (employeeRoute) {
        const id = Number(employeeRoute[1]);
        if (req.method === 'GET') {
          const employee = store.get(id);
          if (!employee) throw new ValidationError('Empleado no encontrado.', 404);
          return send(res, 200, { employee });
        }
        if (req.method === 'DELETE') {
          if (!store.delete(id)) throw new ValidationError('Empleado no encontrado.', 404);
          return send(res, 200, { deleted: true });
        }
        throw new ValidationError('Método no permitido.', 405);
      }
      if (path.startsWith('/api/')) throw new ValidationError('Ruta no encontrada.', 404);
      if (!['GET','HEAD'].includes(req.method)) throw new ValidationError('Método no permitido.', 405);
      let file;
      if (path === '/' || path === '/index.html') file = resolve(web, 'index.html');
      else if (path.startsWith('/assets/')) {
        const assets = resolve(web, 'assets');
        file = resolve(web, '.' + path);
        if (!file.startsWith(assets + sep)) throw new ValidationError('Archivo no encontrado.', 404);
      } else throw new ValidationError('Página no encontrada.', 404);
      const info = await stat(file).catch(() => null);
      const type = types[extname(file)];
      if (!info?.isFile() || !type) throw new ValidationError('Archivo no encontrado.', 404);
      const content = req.method === 'HEAD' ? undefined : await readFile(file);
      res.writeHead(200, { 'Content-Type': type, 'Content-Length': info.size, 'Cache-Control': 'no-cache' });
      res.end(content);
    } catch (error) {
      if (res.headersSent) { res.destroy(); return; }
      const status = error instanceof ValidationError ? error.status : error instanceof URIError ? 400 : 500;
      if (status === 500) console.error('Error del servidor:', error.message);
      send(res, status, { error: status === 500 ? 'No se pudo completar la operación. Revise el servidor.' : error.message });
    }
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const port = Number(process.env.PORT || 3001);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('PORT inválido.');
  const server = createApp({ storePath: process.env.EMPLOYEE_DATA_PATH || defaultFile });
  server.listen(port, '127.0.0.1', () => console.log('Employee Management: http://127.0.0.1:' + port));
}
