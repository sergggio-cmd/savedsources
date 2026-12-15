// Lista los elementos interactivos visibles del sitio bajo prueba (el iframe de la tarea o la pestaña del sitio),
// con texto, aria-label, rol, un selector CSS sugerido y su posición. Sirve para escribir los pasos de una tarea nueva.
// Uso: node inspect.mjs --study <id|nombre>   (con Chrome del participante abierto en una tarea; ver --stop-at-task en agent.mjs)
import { conn, wait } from './plib.mjs';
import { loadStudy } from './study.mjs';

export const INSPECT_JS = `(() => {
  const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && (e.offsetParent !== null || getComputedStyle(e).position === 'fixed'); };
  const sel = (e) => { if (e.id) return '#' + CSS.escape(e.id); const d = [...e.attributes].find((a) => /^data-/.test(a.name)); if (d) return e.tagName.toLowerCase() + '[' + d.name + '="' + d.value + '"]';
    const c = [...e.classList].filter((x) => !/^(css|sc)-|[0-9]{3,}/.test(x)).slice(0, 2); return e.tagName.toLowerCase() + (c.length ? '.' + c.map(CSS.escape).join('.') : ''); };
  const els = [...document.querySelectorAll('a[href],button,[role=button],[role=menuitem],[role=option],[role=radio],[role=tab],input,select,textarea,[draggable=true],[tabindex]:not([tabindex="-1"])')].filter(vis);
  return JSON.stringify({ url: location.href, title: document.title, scrollY, innerHeight, items: els.slice(0, 200).map((e) => { const r = e.getBoundingClientRect();
    return { tag: e.tagName.toLowerCase(), role: e.getAttribute('role') || undefined, text: (e.textContent || '').trim().replace(/\\s+/g, ' ').slice(0, 70), aria: e.getAttribute('aria-label') || undefined, selector: sel(e), draggable: e.draggable || undefined, x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) }; }) });
})()`;

export async function inspectSite(s) { return JSON.parse(await s.ev(INSPECT_JS)); }

if (import.meta.url === `file://${process.argv[1]}`) {
  const ref = process.argv[process.argv.indexOf('--study') + 1];
  const study = await loadStudy(ref);
  const s = await conn((t) => (t.type === 'iframe' || t.type === 'page') && study.siteMatch(t.url));
  const r = await inspectSite(s);
  console.log(`# ${r.title} — ${r.url}\n# scrollY ${r.scrollY} / ventana ${r.innerHeight}px; ${r.items.length} elementos interactivos`);
  for (const i of r.items) console.log(`${String(i.y).padStart(5)},${String(i.x).padEnd(5)} ${(i.tag + (i.role ? '[' + i.role + ']' : '')).padEnd(18)} ${JSON.stringify(i.text).padEnd(48)} ${i.aria ? 'aria=' + JSON.stringify(i.aria) + ' ' : ''}${i.draggable ? 'DRAGGABLE ' : ''}${i.selector}`);
  process.exit(0);
}
