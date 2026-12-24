import { spawn, spawnSync } from 'node:child_process';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { copyFile, mkdir, mkdtemp, rm } from 'node:fs/promises';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { tmpdir } from 'node:os';
import { resolve, extname, join, sep } from 'node:path';

const slug = process.argv[2];
if (process.argv.length > 3 || (slug !== undefined &&
    (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || !existsSync(join('src/roles', `${slug}.json`))))) {
  throw new Error('Usage: npm run generate:pdf -- [existing-role-slug]');
}

const build = spawnSync('npm', ['run', 'build'], { stdio: 'inherit' });
if (build.error) throw build.error;
if (build.status !== 0) throw new Error('CV build failed');

const dist = resolve('dist');
const route = slug ? `/roles/${slug}/` : '/';
const filename = 'Kumar-Shantanu-CV.pdf';
const mimeTypes = {
  '.css': 'text/css', '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json',
  '.otf': 'font/otf', '.png': 'image/png', '.svg': 'image/svg+xml', '.ttf': 'font/ttf', '.pdf': 'application/pdf'
};

const server = createServer((request, response) => {
  const pathname = decodeURIComponent(new URL(request.url, 'http://127.0.0.1').pathname);
  let file = resolve(dist, `.${pathname}`);
  if (file !== dist && !file.startsWith(dist + sep)) {
    response.writeHead(403).end();
    return;
  }
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
  if (!existsSync(file)) {
    response.writeHead(404).end();
    return;
  }
  response.writeHead(200, { 'Content-Type': mimeTypes[extname(file)] ?? 'application/octet-stream' });
  createReadStream(file).pipe(response);
});

const temporaryDirectory = await mkdtemp(join(tmpdir(), 'cv-pdf-'));
try {
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const { port } = server.address();
  const pdf = join(temporaryDirectory, filename);
  const chromium = process.env.CHROME_PATH ?? 'chromium';
  const browser = spawn(chromium, [
    '--headless=new',
    '--no-sandbox',
    '--disable-gpu',
    '--no-pdf-header-footer',
    '--virtual-time-budget=5000',
    `--user-data-dir=${join(temporaryDirectory, 'chromium')}`,
    `--print-to-pdf=${pdf}`,
    `http://127.0.0.1:${port}${route}`
  ], { stdio: 'inherit' });

  const [code] = await once(browser, 'exit');
  if (code !== 0) throw new Error(`Chromium exited with code ${code}`);
  const publicDirectory = join('public', route);
  await mkdir(publicDirectory, { recursive: true });
  await copyFile(pdf, join(publicDirectory, filename));
  await copyFile(pdf, join(dist, route, filename));
} finally {
  server.close();
  await rm(temporaryDirectory, { recursive: true, force: true });
}
