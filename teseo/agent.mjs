import fs from 'node:fs';
import { conn, wait, tabs, PORT } from './plib.mjs';
import { dump } from './dump.mjs';
import { loadStudy } from './study.mjs';
import { finder } from './finders.mjs';
import { inspectSite } from './inspect.mjs';
const LOG = []; const log = (o) => { o.t = new Date().toISOString(); LOG.push(o); console.log(JSON.stringify(o).slice(0, 260)); fs.mkdirSync('/tmp/maze-qa',{recursive:true}); fs.writeFileSync('/tmp/maze-qa/run-log.json', JSON.stringify(LOG, null, 1)); };
const argv = process.argv.slice(2); const flag = (k) => { const i = argv.indexOf(k); return i < 0 ? null : (argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : true); };
const study = await loadStudy(flag('--study')); // id de Maze, URL o nombre de studies/<nombre>.mjs
const MAXSTEPS = Number(flag('--max') || 200);
const STOP_AT_TASK = !!flag('--stop-at-task'); // se detiene al abrir la primera tarea del sitio (para inspeccionarla con inspect.mjs)
const { persona: PERSONA, open: OPEN, scale: SCALE, tasks: TASKS } = study;
const isMazePage = (t) => t.type === 'page' && /maze\.co/.test(t.url) && !study.siteMatch(t.url);

async function siteConn() {
  for (let i = 0; i < 20; i++) {
    const all = await (await fetch(`http://127.0.0.1:${PORT}/json`)).json();
    const t = all.find((x) => study.siteMatch(x.url) && x.webSocketDebuggerUrl);
    if (t) { const c = await conn((x) => x.id === t.id); return c; }
    await wait(1000);
  }
  throw new Error('site target not found');
}
async function doSteps(steps, label) {
  let s = await siteConn();
  for (const st of steps) {
    s = await siteConn();
    const [kind, arg] = st;
    const topFor = () => conn((t) => isMazePage(t));
    if (kind === 'wait') { await wait(Number(arg) || 1000); log({ ev: 'site-step', label, kind, arg: String(arg), ok: true }); continue; }
    if (kind === 'scroll') { const topP = await topFor(); await topP.wheel(640, 400, Number(arg) || 300); await wait(600); log({ ev: 'site-step', label, kind, arg: String(arg), ok: true }); continue; }
    if (kind === 'drag') {
      // arg: { from: css, fromClosest?: css, to: css, toY?: 'top'|'center' }. Ratón real: el sitio va en un iframe de otro origen, así que
      // el drag se conduce desde la página superior de Maze (coordenadas iguales, iframe a pantalla completa).
      const o = arg || {};
      const pts = await s.ev(`(() => { let f=document.querySelector(${JSON.stringify(o.from)}); if(f&&${JSON.stringify(o.fromClosest || null)}) f=f.closest(${JSON.stringify(o.fromClosest || 'x')}); const t=document.querySelector(${JSON.stringify(o.to)}); if(!f||!t) return null; f.scrollIntoView({block:'nearest'}); const a=f.getBoundingClientRect(), b=t.getBoundingClientRect(); return {from:{x:a.x+Math.min(30,a.width/2),y:a.y+a.height/2}, to:{x:b.x+Math.min(30,b.width/2), y:${o.toY === 'center' ? 'b.y+b.height/2' : 'b.y+5'}}}; })()`);
      if (!pts) throw new Error(`drag: no encuentro ${o.from} o ${o.to}`);
      const topP = await topFor();
      const intercepted = await topP.drag(pts.from, pts.to);
      await wait(800);
      log({ ev: 'site-step', label, kind: 'drag', intercepted, ok: intercepted });
      if (!intercepted) throw new Error('drag no interceptado: el elemento puede no ser draggable (HTML5)');
      continue;
    }
    if (kind === 'key') {
      // arg: { focus?: css, key: 'ArrowUp'|'Enter'|…, times?: n }. Teclas desde la página superior (llegan al iframe enfocado).
      const o = arg || {}; if (o.focus) await s.ev(`document.querySelector(${JSON.stringify(o.focus)})?.focus()`);
      const topP = await topFor(); const codes = { ArrowUp: 38, ArrowDown: 40, ArrowLeft: 37, ArrowRight: 39, Enter: 13, Escape: 27, Tab: 9, ' ': 32 };
      for (let k = 0; k < (o.times || 1); k++) { for (const ty of ['rawKeyDown', 'keyUp']) await topP.send('Input.dispatchKeyEvent', { type: ty, key: o.key, code: o.key, windowsVirtualKeyCode: codes[o.key] || 0, nativeVirtualKeyCode: codes[o.key] || 0 }); await wait(500); }
      log({ ev: 'site-step', label, kind: 'key', arg: String(o.key), ok: true }); continue;
    }
    if (kind === 'type') {
      // arg: { css: selector del campo, text }. Enfoca el campo con un clic real y escribe.
      const o = arg || {}; const pt = await s.ev(`(() => { const e=document.querySelector(${JSON.stringify(o.css)}); if(!e) return null; e.scrollIntoView({block:'center'}); const b=e.getBoundingClientRect(); return {x:b.x+b.width/2,y:b.y+b.height/2}; })()`);
      if (!pt) throw new Error(`type: no encuentro ${o.css}`);
      const topP = await topFor(); await topP.hclick(pt.x, pt.y); await topP.type(o.text); await wait(500);
      log({ ev: 'site-step', label, kind: 'type', arg: o.css, ok: true }); continue;
    }
    // 1) localizar el elemento y traerlo a la vista (scroll con rueda si hace falta), 2) clic con ratón real desde la página superior
    const topP = await conn((t) => isMazePage(t));
    const place = () => s.ev(`(() => { const el=(${finder(study, kind, arg)}); if(!el) return null; const b=el.getBoundingClientRect(); return {x:b.x+b.width*(0.35+Math.random()*0.3), y:b.y+b.height*(0.35+Math.random()*0.3), top:b.y, bottom:b.y+b.height, h:innerHeight}; })()`);
    let pt = await place();
    if (pt && (pt.top < 0 || pt.bottom > pt.h)) { await topP.wheel(640, 400, pt.top < 0 ? pt.top - 120 : pt.bottom - pt.h + 120); await wait(500); pt = await place(); } // solo si está realmente fuera de la ventana (un scroll cierra menús y popups)
    let ok = !!pt;
    if (pt) {
      // Elegir un punto que no esté tapado por un overlay de Maze (burbuja de cámara, tarjeta de tarea): debe caer sobre el iframe del sitio.
      // Si todo el elemento está tapado, hacer scroll con la rueda (como haría una persona) y reintentar.
      let best = null;
      // En un menú/popup no se hace scroll (lo cierra): si está tapado, se activa con el teclado (foco + Enter), como haría un usuario de teclado.
      const inPopup = await s.ev(`(() => { const el=(${finder(study, kind, arg)}); return !!el && (kind => kind === 'item' || !!el.closest('[role=menu],[role=listbox],[role=dialog],[role=option],[aria-modal]'))(${JSON.stringify(kind)}); })()`);
      for (let attempt = 0; attempt < 5 && !best; attempt++) {
        const el = await s.ev(`(() => { const el=(${finder(study, kind, arg)}); if(!el) return null; const b=el.getBoundingClientRect(); return {x:b.x,y:b.y,w:b.width,h:b.height}; })()`);
        if (!el) break;
        const y = el.y + el.h * (0.4 + Math.random() * 0.2);
        for (const f of [0.08, 0.15, 0.25, 0.35, 0.5, 0.65, 0.8, 0.92]) {
          const c = { x: el.x + Math.min(el.w * f, 260 * f * 4), y };
          if (c.x < 2 || c.x > 1276 || c.y < 4 || c.y > 652) continue;
          const hit = await topP.ev(`(() => { const e=document.elementFromPoint(${c.x},${c.y}); return e ? e.tagName : null; })()`);
          if (hit === 'IFRAME') { best = c; break; }
        }
        if (!best) {
          if (inPopup) { log({ ev: 'click-covered-popup', kind, arg: String(arg) }); break; }
          log({ ev: 'click-covered-scrolling', kind, arg: String(arg), attempt }); await topP.wheel(640, 350, attempt % 2 ? -200 : 200); await wait(500);
        }
      }
      if (best) await topP.hclick(best.x, best.y);
      else {
        // Sin punto libre: activar con teclado (foco + Enter) en vez de clicar a ciegas
        await s.ev(`(() => { const el=(${finder(study, kind, arg)}); if(el){ el.scrollIntoView?.({block:'nearest'}); (el.matches?.('button,a,input,[tabindex]') ? el : (el.querySelector?.('button,a,[tabindex]') || el)).focus?.(); } })()`);
        for (const ty of ['rawKeyDown', 'keyUp']) await topP.send('Input.dispatchKeyEvent', { type: ty, key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, nativeVirtualKeyCode: 13, text: ty === 'rawKeyDown' ? '\r' : undefined });
        log({ ev: 'click-covered-keyboard', kind, arg: String(arg) });
      }
    }
    log({ ev: 'site-step', label, kind, arg: String(arg), ok });
    if (!ok) throw new Error(`site step not found: ${kind} ${arg}`);
    await wait(1700);
  }
}

async function main() {
  let last = '', same = 0;
  for (let n = 1; n <= MAXSTEPS; n++) {
    let p = await conn((t) => isMazePage(t));
    const d = await dump(p);
    const text = d.text.replace(/^\d+:\d+ \| /, '').replace(/ \| Mute.*$/, '');
    const key = text.slice(0, 120);
    if (key === last) same++; else same = 0; last = key;
    if (same >= 3) { log({ ev: 'STUCK', text: key }); await p.shot('stuck'); break; }
    await p.shot('run-' + String(n).padStart(3, '0'));
    if (/Thank you!/i.test(text) && !d.els.some((e) => /Continuar/.test(e.text))) { log({ ev: 'END', text: key }); break; }
    const click = async (e) => {
      if (e.y > 600 && e.text) { // fuera de la ventana: traerlo a la vista y recalcular coordenadas
        const r = await p.ev(`(()=>{const l=[...document.querySelectorAll('label,button')].find(x=>x.textContent.includes(${JSON.stringify(e.text.slice(0, 40))}));if(!l)return null;l.scrollIntoView({block:'center'});const b=l.getBoundingClientRect();return {x:b.x+10,y:b.y+b.height/2}})()`);
        if (r) { await wait(400); e = { ...e, x: r.x, y: r.y }; }
      }
      await p.click(e.x, e.y); await wait(500);
    };
    // task start / in-task
    const startBtn = d.els.find((e) => /^(Empezar tarea|Start task)/i.test(e.text));
    const finishBtn = d.els.find((e) => /^(Finalizar tarea|Finish task)/i.test(e.text));
    if (startBtn || finishBtn) {
      const taskText = text;
      log({ ev: 'task', text: taskText.slice(0, 160), resumed: !startBtn });
      if (startBtn) { await p.click(startBtn.x, startBtn.y); await wait(4000); }
      const m = TASKS.find(([re]) => re.test(taskText));
      if (STOP_AT_TASK || !m) {
        // Tarea sin configurar (o inspección pedida): listar los elementos del sitio para escribir los pasos y parar.
        log({ ev: m ? 'stop-at-task' : 'NO-TASK-MAP', text: taskText.slice(0, 200) });
        try { const ins = await inspectSite(await siteConn()); console.log(JSON.stringify({ ev: 'inspect', url: ins.url, items: ins.items.map((x) => ({ tag: x.tag, text: x.text, aria: x.aria, selector: x.selector, draggable: x.draggable, y: x.y })) })); } catch (e) { log({ ev: 'inspect-failed', msg: e.message }); }
        break;
      }
      let steps = m[1];
      if (typeof steps === 'function') steps = steps({ siteUrl: (await siteConn()).url, taskText });
      await doSteps(steps, taskText.slice(0, 50));
      const sc2 = await siteConn(); log({ ev: 'site-url-after', url: sc2.url.slice(0, 140) });
      await wait(2500);
      p = await conn((t) => isMazePage(t));
      const after = await dump(p);
      const fin = after.els.find((e) => /^(Finalizar tarea|Finish task)/i.test(e.text));
      await p.shot('after-task-' + n);
      if (fin) { await p.click(fin.x, fin.y); await wait(3000); log({ ev: 'task-finished' }); }
      else log({ ev: 'no-finish-button', text: after.text.slice(0, 200) });
      continue;
    }
    // último paso del asistente: Comenzar estudio
    const startStudy = await p.ev(`(()=>{const b=[...document.querySelectorAll('button')].find(x=>/^Comenzar estudio/.test(x.textContent.trim())&&x.getBoundingClientRect().height>0);if(!b)return null;const q=b.getBoundingClientRect();return {x:q.x+q.width/2,y:q.y+q.height/2}})()`);
    if (startStudy) { await p.click(startStudy.x, startStudy.y); await wait(5000); log({ ev: 'study-start' }); same = 0; continue; }
    // bienvenida: marcar la casilla de privacidad solo si no está marcada, y pulsar Comenzar
    if ((await p.ev(`/siguientes permisos/.test(document.body.innerText)`)) && !(await p.ev(`document.body.innerText.includes('Estos permisos son obligatorios')`))) {
      const chk = await p.ev(`(()=>{const i=document.querySelector('input[type=checkbox]');if(!i)return null;const l=document.querySelector('label');l.scrollIntoView({block:'center'});const b=l.getBoundingClientRect();return {checked:i.checked,x:b.x+10,y:b.y+b.height/2}})()`);
      if (chk && !chk.checked) { await wait(300); await p.click(chk.x, chk.y); await wait(500); log({ ev: 'welcome-privacy-checked' }); }
      const go = await p.ev(`(()=>{const b=[...document.querySelectorAll('button')].filter(x=>/^Comenzar$/.test(x.textContent.trim())&&x.getBoundingClientRect().height>0)[0];if(!b)return null;const q=b.getBoundingClientRect();return {x:q.x+q.width/2,y:q.y+q.height/2}})()`);
      if (go) { await p.click(go.x, go.y); await wait(2000); log({ ev: 'welcome-start' }); same = 0; continue; }
    }
    // asistente de permisos (modal): avanzar con Continuar antes que nada
    const modalNext = await p.ev(`(()=>{if(!/Permitir grabación|Compartir pantalla.*Continuar|Elige tu pantalla/s.test(document.body.innerText)&&!document.body.innerText.includes('Estos permisos son obligatorios'))return null;const b=[...document.querySelectorAll('button')].filter(x=>/^Continuar/.test(x.textContent)&&x.getBoundingClientRect().height>0).pop();if(!b)return null;const q=b.getBoundingClientRect();return {x:q.x+q.width/2,y:q.y+q.height/2}})()`);
    if (modalNext) { await p.click(modalNext.x, modalNext.y); await wait(2500); log({ ev: 'modal-continue' }); same = 0; continue; }
    // question types
    const ta = d.els.find((e) => e.tag === 'TEXTAREA' || (e.tag === 'INPUT' && /text/.test(e.type)));
    const radios = d.els.filter((e) => e.tag === 'INPUT' && (e.type === 'radio' || e.type === 'checkbox'));
    const labels = d.els.filter((e) => e.tag === 'LABEL');
    const nextBtn = d.els.find((e) => /^(Continuar|Siguiente|Comenzar|Enviar)/i.test(e.text));
    if (ta) { await click(ta); await p.type(OPEN); await wait(600); log({ ev: 'open', q: key.slice(0, 70) }); }
    else if (radios.length) {
      const rule = PERSONA.find(([re]) => re.test(text));
      const wanted = rule ? rule[1] : null;
      const isScale = radios.every((r) => /^\d$/.test((r.aria || r.text || '').trim()));
      let picks = [];
      if (isScale) picks = labels.filter((l) => l.text.trim() === String(SCALE));
      else if (wanted) picks = wanted.map((w) => labels.find((l) => l.text.includes(w))).filter(Boolean);
      if (!picks.length) { picks = [labels[0] || radios[0]]; log({ ev: 'unmapped-question', q: key.slice(0, 100), fallback: 'primera opción' }); }
      for (const l of picks) await click(l);
      log({ ev: 'choice', q: key.slice(0, 80), picked: picks.map((l) => l.text || l.aria).join(' + ') });
    } else {
      // possibly opinion scale rendered as buttons
      const sc = d.els.filter((e) => e.tag === 'BUTTON' && /^[1-9]$/.test(e.text.trim()));
      if (sc.length >= 3) { const pk = sc.find((e) => e.text.trim() === String(SCALE)); await click(pk); log({ ev: 'scale', q: key.slice(0, 80), picked: SCALE }); }
      else log({ ev: 'info', text: key.slice(0, 80) });
    }
    await wait(500);
    const d2 = await dump(p);
    const nb = d2.els.find((e) => /^(Continuar|Siguiente|Comenzar|Enviar)/i.test(e.text) && !e.dis);
    if (nb) { await p.click(nb.x, nb.y); await wait(2000); }
    else { log({ ev: 'no-next-button', q: key.slice(0, 80) }); await wait(1500); }
  }
}
main().then(() => process.exit(0)).catch((e) => { log({ ev: 'ERROR', msg: e.message }); process.exit(1); });
