import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const source = 'src/roles';
const index = await readFile('dist/index.html', 'utf8');
const isSlug = (value) => typeof value === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
const escapeHtml = (value) => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const hasText = (value) => typeof value === 'string' && value.trim().length > 0;
const skillRows = (rows) => Array.isArray(rows) && rows.length > 0 &&
  rows.every((row) => Array.isArray(row) && row.length > 0 && row.every(hasText));
const proofKeys = ['paper', 'open-source', 'blog'];
const experienceKeys = ['hsbc', 'ubs', 'citi'];

for (const filename of await readdir(source)) {
  if (!filename.endsWith('.json')) continue;
  const slug = filename.slice(0, -5);
  const role = JSON.parse(await readFile(join(source, filename), 'utf8'));
  if (!isSlug(slug) ||
      ![role?.title, role?.company, role?.intro].every(hasText) ||
      (role.tag !== undefined && (!isSlug(role.tag) || ['assets', 'index', 'roles'].includes(role.tag))) ||
      !skillRows(role.skills?.conceptual) || !skillRows(role.skills?.implementation) ||
      (role.experience !== undefined && (!role.experience || typeof role.experience !== 'object' ||
        !Object.entries(role.experience).every(([key, value]) => experienceKeys.includes(key) && hasText(value)))) ||
      (role.proofOrder !== undefined && (!Array.isArray(role.proofOrder) ||
        new Set(role.proofOrder).size !== proofKeys.length || role.proofOrder.length !== proofKeys.length ||
        !role.proofOrder.every((key) => proofKeys.includes(key))))) {
    throw new Error(`Invalid role variant in ${join(source, filename)}`);
  }

  const title = escapeHtml(`Kumar Shantanu — ${role.title} | ${role.company}`);
  const page = index
    .replace('<head>', '<head>\n    <base href="/" />\n    <meta name="robots" content="noindex" />')
    .replace(/<title>.*?<\/title>/, () => `<title>${title}</title>`);
  const directory = join('dist/roles', slug);
  await mkdir(directory, { recursive: true });
  await writeFile(join(directory, 'index.html'), page);

  if (role.tag) {
    const shortDirectory = join('dist', role.tag);
    await mkdir(shortDirectory);
    await writeFile(join(shortDirectory, 'index.html'), page);
  }
}
