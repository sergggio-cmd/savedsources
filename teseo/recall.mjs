// Graba en el builder de Maze los paths esperados de las tareas de sitio web, siguiendo study.pathRecording.
// Uso: node recall.mjs --study <id|nombre> [--only 11A,12B]   (Chrome con el perfil ~/.maze-qa-profile, puerto 9360, builder del estudio abierto)
import { conn, wait, pages, PORT } from './lib.mjs';
import { loadStudy } from './study.mjs';
import { finder } from './finders.mjs';
const argv = process.argv.slice(2); const flag = (k) => { const i = argv.indexOf(k); return i < 0 ? null : argv[i + 1]; };
const study = await loadStudy(flag('--study'));
const only = flag('--only') ? flag('--only').split(',') : null;
const BASEPAGE = (t) => t.type === 'page' && t.url.includes('app.maze.co');
const SITE = (t) => t.type === 'page' && study.siteMatch(t.url);
const ver = await (await fetch(`http://127.0.0.1:${PORT}/json/version`)).json();
const bws = new WebSocket(ver.webSocketDebuggerUrl); await new Promise((r) => (bws.onopen = r));
let bid = 0; const bp = {}; bws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) bp[d.id]?.(d); };
const bsend = (method, params = {}) => new Promise((res) => { const i = ++bid; bp[i] = res; bws.send(JSON.stringify({ id: i, method, params })); });

const tasks = study.pathRecording;

const rectJs = (find) => `(() => { const el=(${find}); if(!el) return 'null'; el.scrollIntoView({block:'center'}); const r=el.getBoundingClientRect(); return JSON.stringify([r.x+r.width/2,r.y+r.height/2]); })()`;
const vis = 'e=>e.offsetParent!==null||getComputedStyle(e).position==="fixed"';

async function openTask(m, t) {
  // back to block list if a panel is open
  if (await m.ev(`document.body.innerText.includes('Expected path(s)') || document.body.innerText.includes('Task title')`)) { await m.click(568, 152); await wait(1500); }
  const findRow = `[...document.querySelectorAll('*')].find(e=>e.children.length===0&&e.textContent.trim()==='${t.ref}'&&e.offsetParent!==null)`;
  let p = JSON.parse(await m.ev(rectJs(findRow)));
  if (!p) { const g = JSON.parse(await m.ev(rectJs(`[...document.querySelectorAll('*')].find(e=>e.children.length===0&&e.textContent.trim()==='${t.group}')`))); await m.click(g[0], g[1]); await wait(1500); p = JSON.parse(await m.ev(rectJs(findRow))); }
  if (!p) throw new Error('row not found ' + t.ref);
  await m.click(p[0], p[1]); await wait(1200);
  const pen = JSON.parse(await m.ev(`(() => { let n=${findRow}; for(let k=0;k<9&&n;k++,n=n.parentElement){ const b=n.querySelector('button'); if(b&&n.textContent.includes('${t.ref}')){ const r=b.getBoundingClientRect(); return JSON.stringify([r.x+r.width/2,r.y+r.height/2]); } } return 'null'; })()`));
  if (!pen) throw new Error('pencil not found ' + t.ref);
  await m.click(pen[0], pen[1]); await wait(2500);
  if (!(await m.ev(`document.body.innerText.includes('Expected path(s)')`))) throw new Error('panel not open ' + t.ref);
  const has = await m.ev(`document.body.innerText.includes('Edit path')`);
  return has;
}

async function record(t) {
  const m = await conn(BASEPAGE);
  const has = await openTask(m, t);
  if (has) { console.log(t.ref, 'already has a path, skipped'); return 'skipped'; }
  const cp = JSON.parse(await m.ev(rectJs(`[...document.querySelectorAll('*')].find(e=>e.children.length===0&&e.textContent.trim()==='Create path')`)));
  await wait(600);
  const cp2 = JSON.parse(await m.ev(rectJs(`[...document.querySelectorAll('*')].find(e=>e.children.length===0&&e.textContent.trim()==='Create path')`)));
  await m.click(cp2[0], cp2[1]);
  let site; for (let i = 0; i < 20 && !site; i++) { await wait(1000); site = (await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()).find(SITE); }
  if (!site) throw new Error('site tab did not open');
  const w = await bsend('Browser.getWindowForTarget', { targetId: site.id });
  await bsend('Browser.setWindowBounds', { windowId: w.result.windowId, bounds: { left: 0, top: 0, width: 1280, height: 800, windowState: 'normal' } });
  await wait(1000);
  let s = await conn(SITE);
  await s.send('Page.reload'); await wait(5500);
  s = await conn(SITE);
  if (await s.ev(`(() => { const f=document.querySelector('#maze-lwt-device-size-overlay'); return !!f && getComputedStyle(f).display!=='none'; })()`)) throw new Error('size overlay still shown');
  for (const st of t.steps) {
    s = await conn(SITE);
    const [kind, arg] = st;
    if (kind === 'key') {
      const o = arg || {}; if (o.focus) await s.ev(`document.querySelector(${JSON.stringify(o.focus)})?.focus()`);
      for (let k = 0; k < (o.times || 1); k++) { for (const ty of ['keyDown', 'keyUp']) await s.send('Input.dispatchKeyEvent', { type: ty, key: o.key, code: o.key, windowsVirtualKeyCode: { ArrowUp: 38, ArrowDown: 40, Enter: 13 }[o.key] || 0 }); await wait(400); }
      continue;
    }
    if (kind === 'drag') throw new Error('drag no soportado al grabar paths: usa pasos con clic/teclado para llegar al mismo destino');
    const find = finder(study, kind, arg);
    const ok = await s.ev(`(() => { const el=(${find}); if(!el) return false; el.click(); return true; })()`);
    if (!ok) { await s.shot('rec-fail-' + t.ref); throw new Error(`step ${kind} ${arg} not found for ${t.ref}`); }
    await wait(1800);
  }
  await wait(1500);
  s = await conn(SITE);
  const loc = new URL(s.url).pathname;
  if (!loc.includes(t.dest)) { await s.shot('rec-wrongdest-' + t.ref); throw new Error(`${t.ref}: ended at ${loc}, expected ${t.dest}`); }
  await s.shot('rec-ok-' + t.ref);
  await s.click(1094, 628); await wait(4000);
  const left = (await pages()).filter((p) => study.siteMatch(p[1])).length;
  const m2 = await conn(BASEPAGE);
  const saved = await m2.ev(`document.body.innerText.includes('Edit path')`);
  console.log(t.ref, 'recorded →', loc, '| site tabs left:', left, '| saved in builder:', saved);
  if (!saved || left) throw new Error('save not confirmed for ' + t.ref);
  return 'ok';
}

for (const t of tasks) {
  if (only && !only.includes(t.ref)) continue;
  try { await record(t); } catch (e) { console.log('STOP at', t.ref, '-', e.message); break; }
}
const mm = await conn(BASEPAGE);
console.log('errors now:', ((await mm.ev('document.body.innerText')).match(/\d+ errors?/g) || []).join(', '));
process.exit(0);
