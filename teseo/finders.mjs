// Buscadores de elementos del sitio bajo prueba, como expresiones JS evaluadas dentro del iframe.
// Genéricos (sirven para cualquier sitio): btn, item, radio, text, css. Los específicos de un estudio van en `study.finders`.
export const vis = 'e=>e.offsetParent!==null||getComputedStyle(e).position==="fixed"';
const label = '(b.getAttribute("aria-label")||"")+" "+b.textContent';
export const GENERIC = {
  // botón por texto / aria-label (arg: RegExp)
  btn: (arg) => `[...document.querySelectorAll('button,[role=button]')].filter(${vis}).find(b=>${arg}.test(${label}))`,
  // enlace por texto (arg: RegExp)
  a: (arg) => `[...document.querySelectorAll('a[href]')].filter(${vis}).find(b=>${arg}.test(${label}))`,
  // elemento de menú / opción / lista (arg: RegExp)
  item: (arg) => `[...document.querySelectorAll('[role=menuitem],[role=option],li,button')].filter(${vis}).find(b=>${arg}.test(b.textContent)&&b.children.length<6)`,
  radio: (arg) => `[...document.querySelectorAll('[role=radio],input[type=radio]')].filter(${vis}).find(b=>${arg}.test(${label}))`,
  // cualquier elemento visible por texto (el más profundo que lo contiene) (arg: RegExp)
  text: (arg) => `[...document.querySelectorAll('body *')].filter(${vis}).filter(b=>${arg}.test(b.textContent)&&![...b.children].some(c=>${arg}.test(c.textContent))).find(()=>true)`,
  // selector CSS (arg: string); devuelve el primer elemento visible
  css: (arg) => `[...document.querySelectorAll(${JSON.stringify(arg)})].filter(${vis})[0]`,
};
// Genera el JS del buscador para un paso [kind, arg]; las funciones de study.finders tienen prioridad.
export function finder(study, kind, arg) {
  const f = study?.finders?.[kind] || GENERIC[kind];
  if (!f) throw new Error(`buscador desconocido: ${kind}`);
  return f(arg);
}
