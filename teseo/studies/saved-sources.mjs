// Estudio: Saved Sources (My Saved Sources patterns). Prototipo: https://sergggio-cmd.github.io/savedsources/
// Sirve para el clon QA 622886654 y las copias 1-3 (mismos textos de tarea; solo cambia el orden de variantes).
import { vis } from '../finders.mjs';

const MORE = /more saved sources|all saved sources/i;
const R3_ARROWS = [['btn', /Module menu/], ['item', /Reorder sources/], ...Array(4).fill(['btn', /Move Bloomberg up/]), ['save']];
const R2_DRAG = [['btn', /Module menu/], ['item', /Reorder sources/], ['drag', { from: '[data-handle="Bloomberg"]', fromClosest: 'li', to: '.ro-row', toY: 'top' }], ['save']];

export default {
  name: 'saved-sources',
  studyIds: ['622886654', '620781559', '622921015', '622921208'],
  shareUrl: (id) => `https://t.maze.co/${id}?guerilla=true`,
  // Cómo reconocer el sitio bajo prueba (iframe de la tarea y pestaña que abre el builder al grabar paths)
  siteMatch: (url) => url.includes('sergioentrena.github.io') || url.includes('sergggio-cmd.github.io'),
  // Respuestas de la persona: [regex sobre el texto de la pregunta, opciones a marcar (subcadenas)].
  // Persona: empleado a tiempo completo, inteligencia de mercado, usa Factiva y Bloomberg Terminal, consulta noticias varias veces al día.
  persona: [
    [/current employment status/i, ['Employed full-time']],
    [/done as part of your work/i, ['Researched a company', 'Monitored specific publications']],
    [/tools have you used/i, ['Factiva', 'Bloomberg Terminal']],
    [/main job function/i, ['Market or competitive intelligence']],
    [/check news from specific publications/i, ['Several times a day']],
    [/catch up on news/i, ['A homepage or dashboard', 'Email newsletters']],
    [/easiest to scan/i, ['Version B']],
    [/find and switch between sources/i, ['Version B']],
    [/prefer on your homepage/i, ['Version B']],
    [/felt more natural/i, ['Up and down arrows']],
    [/rather have as the default/i, ["I'd want to be able to switch"]],
    [/which page would you prefer/i, ['Page 2']],
  ],
  open: 'The layout was easy to scan, but I would like clearer unread counts per source and a quicker way to switch between sources.',
  scale: 4,
  // Buscadores específicos de este prototipo (los genéricos están en finders.mjs)
  finders: {
    save: () => `[...document.querySelectorAll('button.ro-done')].filter(${vis})[0]`,
    link: (arg) => `[...document.querySelectorAll('button.ss-link')].filter(${vis}).find(b=>${arg}.test(b.textContent))`,
    link2: (arg) => `[...document.querySelectorAll('.pg__list .ss-link, .lp-list--full .ss-link')].filter(${vis}).find(b=>${arg}.test(b.textContent))`,
  },
  // Tareas del sitio: [regex sobre el texto de la tarea en Maze, pasos | (ctx) => pasos]. ctx.siteUrl = URL actual del sitio.
  tasks: [
    [/full list of recent articles from The Guardian/i, [['btn', /View more from The Guardian/], ['link2', /UK ministers/]]],
    [/full list of recent articles from Le Monde/i, [['btn', /View more from Le Monde/], ['link2', /French industry orders/]]],
    [/full list of recent articles from The New York Times/i, [['btn', /View more from The New York Times/], ['link2', /Hospitals face/]]],
    [/You follow The New York Times/i, [['btn', MORE], ['item', /The New York Times/], ['link', /Senate leaders/]]],
    [/You follow The Financial Times/i, [['btn', MORE], ['item', /The Financial Times/], ['link', /Consumer sentiment/]]],
    [/You follow The Wall Street Journal/i, [['btn', MORE], ['item', /The Wall Street Journal/], ['link', /Central banks/]]],
    [/headlines from Reuters/i, [['btn', /View more from Reuters/]]],
    [/headlines from The Economist/i, [['btn', /View more from The Economist/]]],
    [/headlines from The Associated Press/i, [['radio', /The Associated Press/], ['btn', /View more from The Associated Press/]]],
    [/semiconductor company/i, [['link', /Apex Semiconductor/]]],
    // El método de reorden lo decide el parámetro ?reorder= de la URL del sitio (r2 = arrastrar, r3 = flechas)
    [/move Bloomberg to the top/i, (ctx) => (/reorder=r2/.test(ctx.siteUrl) ? R2_DRAG : R3_ARROWS)],
  ],
  // Grabación de paths en el builder (recall.mjs): ref del bloque en el builder, grupo, pasos y destino esperado.
  // Los refs (11A…34C) dependen del orden de variantes de cada copia.
  pathRecording: (() => {
    const V = 'Version A vs Version B vs Version C', G = 'Page 1 vs Page 2 vs Page 3';
    const T = (ref, group, steps, dest) => ({ ref, group, steps, dest });
    return [
      T('12A', V, [['btn', /View more from Reuters/]], 'source/reuters/'),
      T('11B', V, [['btn', MORE], ['item', /The Financial Times/], ['link', /Consumer sentiment/]], 'article/ft/'),
      T('12B', V, [['btn', /View more from The Economist/]], 'source/economist/'),
      T('11C', V, [['btn', MORE], ['item', /The Wall Street Journal/], ['link', /Central banks/]], 'article/wsj/'),
      T('12C', V, [['radio', /The Associated Press/], ['btn', /View more from The Associated Press/]], 'source/ap/'),
      T('22A', 'Method: Arrows vs Method: Drag and drop', R3_ARROWS, 'order-saved/bloomberg/'),
      T('22B', 'Method: Arrows vs Method: Drag and drop', [['btn', /Module menu/], ['item', /Reorder sources/], ['key', { focus: '[data-handle="Bloomberg"]', key: 'ArrowUp', times: 4 }], ['save']], 'order-saved/bloomberg/'),
      T('29A', 'More content vs Compact', [['link', /Apex Semiconductor/]], 'article/reuters/apex'),
      T('29B', 'More content vs Compact', [['link', /Apex Semiconductor/]], 'article/reuters/apex'),
      T('34A', G, [['btn', /View more from The Guardian/], ['link2', /UK ministers/]], 'article/guardian/'),
      T('34B', G, [['btn', /View more from Le Monde/], ['link2', /French industry orders/]], 'article/le-monde/'),
      T('34C', G, [['btn', /View more from The New York Times/], ['link2', /Hospitals face/]], 'article/nyt/'),
    ];
  })(),
};
