// Plantilla para un estudio nuevo. Cópiala como studies/<nombre>.mjs y añade { "<idDeMaze>": "<nombre>" } a studies/registry.json.
// Cómo rellenarla (lo hace Claude con /teseo new <estudio>): lee el summary del estudio con get_unmoderated_study; de ahí salen el screener
// (para que la persona lo supere), el texto exacto de cada pregunta y de cada tarea de sitio web. Luego se ejecuta
// `node agent.mjs --study <nombre> --stop-at-task` en cada tarea nueva, se inspecciona el sitio (inspect.mjs) y se escriben los pasos.
export default {
  name: 'mi-estudio',
  studyIds: ['<id de Maze>'],
  shareUrl: (id) => `https://t.maze.co/${id}?guerilla=true`,
  // Cómo reconocer la URL del sitio bajo prueba (se usa para encontrar el iframe de la tarea)
  siteMatch: (url) => url.includes('mi-sitio.example.com'),

  // Persona: [regex sobre el texto de la pregunta, opciones a marcar (subcadenas del texto de la opción)].
  // Las respuestas del screener DEBEN calificar. Las preguntas sin regla marcan la primera opción y se anotan como `unmapped-question`.
  persona: [
    // [/current employment status/i, ['Employed full-time']],
  ],
  open: 'Texto que se escribe en las respuestas abiertas.',
  scale: 4, // valor de las escalas de opinión

  // Buscadores propios del sitio (opcionales). Los genéricos: btn, a, item, radio, text, css (ver finders.mjs).
  finders: {
    // link: (arg) => `[...document.querySelectorAll('a.mi-clase')].filter(${'e=>e.offsetParent!==null'}).find(b=>${arg}.test(b.textContent))`,
  },

  // Tareas de sitio web: [regex sobre el texto de la tarea, pasos | (ctx) => pasos].
  // Pasos: ['btn'|'a'|'item'|'radio'|'text', /regex/]  ·  ['css', 'selector']  ·  ['drag', { from, fromClosest?, to, toY? }]
  //        ['key', { focus?, key, times? }]  ·  ['type', { css, text }]  ·  ['scroll', px]  ·  ['wait', ms]
  tasks: [
    // [/texto de la tarea/i, [['btn', /Guardar/], ['css', '.mi-selector']]],
  ],

  // Opcional, para `node recall.mjs`: paths esperados a grabar en el builder.
  // [{ ref: '12A', group: 'nombre del grupo/variante', steps: [...], dest: 'ruta/destino/' }]
  pathRecording: [],
};
