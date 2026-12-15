// After `vite build`: write an index.html for every outcome path of the study (article/, source/, order-saved/), so each one is a real page on GitHub Pages
// (status 200, no redirect) that Maze can use in a success path. Also writes 404.html so any other path still opens the app.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
// data.js only needs `import.meta.env.BASE_URL`, so it can be loaded here with that replaced.
const src = (await readFile(join(root, 'src/study/data.js'), 'utf8')).replaceAll('import.meta.env.BASE_URL', "''");
const tmp = join(root, 'scripts/.data.tmp.mjs');
await writeFile(tmp, src);
const { SOURCES, articleSlug, sourceSlug } = await import(pathToFileURL(tmp).href);
const { rm } = await import('node:fs/promises');
await rm(tmp);

const html = await readFile(join(dist, 'index.html'), 'utf8');
const paths = new Set(['source/all']);
for (const s of SOURCES) {
  paths.add(`source/${sourceSlug(s)}`);
  paths.add(`order-saved/${sourceSlug(s)}`);
  for (const h of s.headlines) paths.add(`article/${articleSlug(s, h.title)}`);
}
for (const p of paths) {
  await mkdir(join(dist, p), { recursive: true });
  await writeFile(join(dist, p, 'index.html'), html);
}
await writeFile(join(dist, '404.html'), html);
await writeFile(join(dist, '.nojekyll'), '');
console.log(`prerender: ${paths.size} outcome pages + 404.html`);
