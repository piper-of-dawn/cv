import { spawn } from 'node:child_process';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { resolve, extname, join } from 'node:path';

const dist = resolve('dist');
const mimeTypes = {
  '.css': 'text/css', '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json',
  '.otf': 'font/otf', '.png': 'image/png', '.svg': 'image/svg+xml', '.ttf': 'font/ttf'
};

const server = createServer((request, response) => {
  const pathname = decodeURIComponent(new URL(request.url, 'http://127.0.0.1').pathname);
  let file = resolve(dist, `.${pathname}`);
  if (!file.startsWith(dist)) {
    response.writeHead(403).end();
    return;
  }
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
  if (!existsSync(file)) file = join(dist, 'index.html');
  response.writeHead(200, { 'Content-Type': mimeTypes[extname(file)] ?? 'application/octet-stream' });
  createReadStream(file).pipe(response);
});

server.listen(0, '127.0.0.1');
await once(server, 'listening');
const { port } = server.address();

try {
  const chromium = process.env.CHROME_PATH ?? 'chromium';
  const browser = spawn(chromium, [
    '--headless=new',
    '--no-sandbox',
    '--disable-gpu',
    '--no-pdf-header-footer',
    '--virtual-time-budget=5000',
    '--print-to-pdf=public/Kumar-Shantanu-CV.pdf',
    `http://127.0.0.1:${port}`
  ], { stdio: 'inherit' });

  const [code] = await once(browser, 'exit');
  if (code !== 0) throw new Error(`Chromium exited with code ${code}`);
} finally {
  server.close();
}
