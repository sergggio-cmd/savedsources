// Carga la configuración de un estudio por nombre de archivo (studies/<nombre>.mjs) o por id de Maze (studies/registry.json).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), 'studies');
export async function loadStudy(ref) {
  const id = String(ref || '').match(/\d{6,}/)?.[0]; // acepta id o URL de Maze
  const registry = JSON.parse(fs.readFileSync(path.join(dir, 'registry.json'), 'utf8'));
  const name = fs.existsSync(path.join(dir, `${ref}.mjs`)) ? ref : registry[id];
  if (!name) throw new Error(`Sin configuración para "${ref}". Crea studies/<nombre>.mjs desde studies/_template.mjs y añádelo a studies/registry.json (ver README).`);
  const study = (await import(pathToFileURL(path.join(dir, `${name}.mjs`)).href)).default;
  study.studyId = id && registry[id] ? id : study.studyIds?.[0];
  return study;
}
