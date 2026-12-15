// Genera el informe de una ejecución de Teseo cruzando lo que hizo el agente con lo que Maze registró.
// Uso: node report.mjs --maze data/maze-session-X.json --blocks data/blocks-Y.json --log data/agent-log-1.jsonl [--log ...] --out reports/informe.md
import fs from 'node:fs';
const args = process.argv.slice(2); const get = (k) => args.flatMap((a, i) => (a === k ? [args[i + 1]] : []));
const maze = JSON.parse(fs.readFileSync(get('--maze')[0])); const blocks = JSON.parse(fs.readFileSync(get('--blocks')[0])).blocks;
const events = get('--log').flatMap((f) => fs.readFileSync(f, 'utf8').split('\n').filter((l) => l.startsWith('{')).map((l) => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean));
const pad = (s) => String(s).replace(/\|/g, '\\|');
// Agrupar eventos del agente por tarea. El evento 'task' trae el texto (hasta 160 caracteres) seguido de ' | <texto de Maze>'.
// Clave = título completo antes de ' | '. Las tareas con texto idéntico (p. ej. Arrows/Drag, Apex x2) se tratan como un grupo.
const norm = (x) => x.split(' | ')[0].trim().replace(/\s+/g, ' ');
const agentTasks = []; let cur = null;
for (const e of events) {
  if (e.ev === 'task') { const key = norm(e.text); cur = { key, steps: 0, url: null, incidents: [], urls: [] }; const prev = agentTasks.find((t) => t.key === key && !t.url && !t.finished); if (prev && e.resumed) cur = prev; else agentTasks.push(cur); }
  else if (!cur) continue;
  else if (e.ev === 'site-step') { cur.steps++; if (e.kind === 'drag') cur.incidents.push(`drag con ratón real (interceptado: ${e.intercepted}, primera fila: ${e.firstRow})`); }
  else if (e.ev === 'site-url-after') { cur.url = e.url; cur.urls.push(e.url); }
  else if (e.ev === 'task-finished') cur.finished = true;
  else if (/^click-covered/.test(e.ev)) cur.incidents.push(`elemento tapado por overlay: scroll y reintento (${e.kind} ${e.arg})`);
  else if (e.ev === 'ERROR') cur.incidents.push(`error del agente: ${e.msg}`);
}
const sameKey = (a, b) => { const n = Math.min(a.length, b.length, 140); return a.slice(0, n) === b.slice(0, n); };
const out = [];
out.push(`# Informe de Teseo — sesión ${maze.participantId}`, '', `- Estudio: ${maze.studyName || 'Save Sources QA Test (622886654)'}`, `- Sesión en Maze: ${maze.sourceUrl}`, `- Inicio: ${maze.startedAt} · Fin: ${maze.completedAt} · Duración: ${(maze.durationMs / 60000).toFixed(1)} min`, `- Eventos del agente analizados: ${events.length}`, '');
const base = new URL(maze.tasks[0].path[0]).origin + new URL(maze.tasks[0].path[0]).pathname; // raíz del sitio, para acortar las URLs
const rows = maze.tasks.map((t, i) => {
  const title = (blocks[t.ref]?.title || t.ref).replace(/\s+/g, ' ').trim();
  const group = agentTasks.filter((x) => sameKey(x.key, title)); const peers = maze.tasks.filter((u) => sameKey((blocks[u.ref]?.title || '').replace(/\s+/g, ' ').trim(), title));
  const mazeUrl = t.path[t.path.length - 1];
  const cut = (u) => u.slice(0, 140); // el log del agente recorta las URLs a 140 caracteres
  const agentUrls = group.map((g) => cut((g.url || '').split('?')[0]));
  const match = !group.length ? null : peers.length > 1 ? peers.map((u) => cut(u.path[u.path.length - 1])).sort().join() === agentUrls.sort().join() : agentUrls.includes(cut(mazeUrl));
  return { i: i + 1, t, title, group, grouped: peers.length > 1, mazeUrl, match };
});
let ok = rows.filter((r) => r.t.pathCategory === 'DIRECT_SUCCESS').length, mism = rows.filter((r) => r.match === false).length;
out.push('## Resumen', '', `- Tareas en Maze: ${rows.length} · \`DIRECT_SUCCESS\`: ${ok}/${rows.length}`, `- Tareas donde la URL final del agente no coincide con la de Maze: ${mism}`, `- Clics totales registrados por Maze: ${rows.reduce((s, r) => s + r.t.clickCount, 0)} · misclicks: ${rows.reduce((s, r) => s + r.t.misclickCount, 0)}`, '');
out.push('## Tareas', '', '| # | Tarea | Maze | Clics / misclicks | Duración | URL final (Maze) | Coincide con el agente |', '|---|---|---|---|---|---|---|');
for (const r of rows) out.push(`| ${r.i} | ${pad(r.title.slice(0, 80))} | ${r.t.pathCategory} | ${r.t.clickCount} / ${r.t.misclickCount} | ${(r.t.durationMs / 1000).toFixed(1)} s | \`${r.mazeUrl.replace(base, '/')}\` | ${r.match === null ? 'sin dato del agente' : (r.match ? 'sí' : 'NO') + (r.grouped ? ' (grupo de tareas con el mismo texto)' : '')} |`);
const seen = new Set(); const inc = rows.filter((r) => { const k = r.group.map((g) => g.key).join(); if (seen.has(k) || !r.group.some((g) => g.incidents.length)) return false; seen.add(k); return true; });
out.push('', '## Incidentes del agente', '');
if (!inc.length) out.push('Ninguno.'); else for (const r of inc) { out.push(`- Tarea ${r.i} (${r.title.slice(0, 60)}…${r.grouped ? ', grupo' : ''}):`); for (const x of r.group.flatMap((g) => g.incidents)) out.push(`  - ${x}`); }
const an = maze.answers; if (an) {
  out.push('', '## Respuestas registradas por Maze', '', ...Object.entries(an.screener).map(([k, v]) => `- Screener · ${k}: ${v}`), `- Escalas de opinión: ${an.scaleValue}`, `- Versión preferida: ${an.versionPreference} · Reorden natural: ${an.reorderMethod} · Densidad por defecto: ${an.defaultDensity} · Página preferida: ${an.preferredPage}`);
}
out.push('', '## Limpieza pendiente en Maze', '', '- La API no puede borrar ni despublicar: archivar el clon QA o borrar esta sesión (y las anteriores de prueba) desde la interfaz.', '', '## Notas de lectura', '', '- `misclickCount` incluye los clics intermedios legítimos de tareas de varios pasos (abrir menú, Reorder, Save); no equivale a error de usabilidad.', '- Los clics los hace Teseo con ratón real; no son comportamiento humano y no sirven como dato de usabilidad.', '');
fs.writeFileSync(get('--out')[0], out.join('\n')); console.log('informe →', get('--out')[0]);
