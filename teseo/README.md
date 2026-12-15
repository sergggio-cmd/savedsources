# Teseo — agente QA de Maze

Participante automático que pasa el screener y hace todo el estudio de Maze para comprobar que Maze recibe los datos.

Motor común + un archivo de configuración por estudio. Sirve para cualquier estudio unmoderated de Maze con tareas de sitio web.

## Uso
```
./launch-participant.sh <id-de-estudio>                 # Chrome visible, cámara/micro falsos, puerto 9380
node agent.mjs --study <id|nombre> [--max 300] [--stop-at-task]
node inspect.mjs --study <id|nombre>                    # elementos interactivos del sitio en la tarea abierta
node recall.mjs --study <id|nombre> [--only 11A,12B]    # graba paths en el builder (perfil ~/.maze-qa-profile, puerto 9360)
node report.mjs ...                                     # informe (ver abajo)
```
Ciclo: publicar un clon desechable (la API no despublica ni borra) → lanzar → leer la sesión con `get_unmoderated_study` → informe → Sergio archiva el clon y las sesiones en Maze.

## Qué es genérico y qué es del estudio
- **Genérico** (`agent.mjs`, `plib.mjs`, `dump.mjs`, `finders.mjs`): bienvenida de Maze, asistente de permisos, screener, preguntas (opción, escala, texto), inicio/fin de tarea, ratón real (trayectoria, hover, rueda), drag HTML5, esquivar la burbuja de cámara y la tarjeta de tarea, teclado cuando algo está tapado.
- **Del estudio** (`studies/<nombre>.mjs`): persona (respuestas, que deben superar el screener), texto abierto, escala, cómo reconocer el sitio (`siteMatch`), y los pasos de cada tarea. Registro id→archivo en `studies/registry.json`.
- Pasos disponibles: `['btn'|'a'|'item'|'radio'|'text', /regex/]`, `['css', selector]`, `['drag', {from, fromClosest?, to, toY?}]`, `['key', {focus?, key, times?}]`, `['type', {css, text}]`, `['scroll', px]`, `['wait', ms]`, o buscadores propios en `study.finders`. `type` y `key` en el sitio de la tarea no se han probado en vivo (sí `drag`, `btn`, `item`, `radio` y los propios de Saved Sources).

## Estudio nuevo
1. Copia `studies/_template.mjs` a `studies/<nombre>.mjs` y añade el id a `registry.json`.
2. Rellena `persona` (con el screener real: lee el summary del estudio), `siteMatch` y deja `tasks` vacío.
3. `./launch-participant.sh <id>` y `node agent.mjs --study <nombre> --stop-at-task`: llega a la primera tarea, la inicia y **lista los elementos del sitio** (`inspect`) y para.
4. Escribe los pasos de esa tarea en `tasks`, relanza (retoma la tarea abierta). Cada tarea sin configurar se detiene igual con `NO-TASK-MAP` + inspección.
5. Las preguntas sin regla en `persona` marcan la primera opción y quedan como `unmapped-question` en el log.

## Informes
`node report.mjs --maze reports/data/maze-session-<id>.json --blocks reports/data/blocks-<estudio>.json --log reports/data/agent-log-<id>-1.jsonl [--log ...] --out reports/<fecha>-sesion-<id>.md`

Cruza lo que hizo Teseo (logs del agente) con lo que Maze registró (sesión y bloques leídos con `get_unmoderated_study`, que solo puede llamar Claude: guarda esos JSON en `reports/data/`). Las tareas con texto idéntico (Arrows/Drag, Apex x2) se comparan como grupo. El `.docx` se genera con `textutil -convert docx` (las tablas salen como texto plano).
Informe de ejemplo: `reports/2026-12-14-sesion-622999738.md`.
