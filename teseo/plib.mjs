import fs from 'node:fs';
export const PORT = 9380;
export const wait = (ms) => new Promise((r) => setTimeout(r, ms));
export async function tabs() { return (await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()).filter((t) => t.type === 'page'); }
export async function conn(match = (t) => t.type === 'page' && /maze\.co/.test(t.url)) {
  const all = await (await fetch(`http://127.0.0.1:${PORT}/json`)).json();
  const t = all.find((x) => match(x) && x.webSocketDebuggerUrl && (x.type === 'page' || x.type === 'iframe')); if (!t) throw new Error('no tab');
  const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
  let id = 0; const pend = {}; ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) pend[d.id]?.(d); };
  const send = (method, params = {}) => new Promise((res) => { const i = ++id; pend[i] = res; ws.send(JSON.stringify({ id: i, method, params })); });
  await send('Page.enable'); await send('Runtime.enable');
  return { url: t.url, title: t.title, send,
    ev: async (e) => (await send('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true })).result?.result?.value,
    shot: async (n) => (fs.mkdirSync('/tmp/maze-shots',{recursive:true}), fs.writeFileSync(`/tmp/maze-shots/${n}.png`, Buffer.from((await send('Page.captureScreenshot', { format: 'png' })).result.data, 'base64'))),
    click: async (x, y) => { for (const ty of ['mouseMoved', 'mousePressed', 'mouseReleased']) await send('Input.dispatchMouseEvent', { type: ty, x, y, button: 'left', clickCount: 1 }); await wait(250); },
    // Clic humano: trayectoria curva con jitter, hover, pulsación con duración y pausa de "lectura" previa.
    hclick: async (x, y, opts = {}) => {
      const st = (globalThis.__mouse ||= { x: 640 + Math.random() * 40, y: 120 + Math.random() * 40 });
      const dist = Math.hypot(x - st.x, y - st.y), n = Math.max(8, Math.min(28, Math.round(dist / 25)));
      const cx = (st.x + x) / 2 + (Math.random() - 0.5) * Math.min(120, dist / 3), cy = (st.y + y) / 2 + (Math.random() - 0.5) * Math.min(120, dist / 3);
      const mv = (px, py) => send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: px, y: py, button: 'none', buttons: 0 });
      for (let i = 1; i <= n; i++) { const t = i / n, u = 1 - t; await mv(u * u * st.x + 2 * u * t * cx + t * t * x + (i < n ? (Math.random() - 0.5) * 2 : 0), u * u * st.y + 2 * u * t * cy + t * t * y + (i < n ? (Math.random() - 0.5) * 2 : 0)); await wait(8 + Math.random() * 14); }
      await wait(opts.hover ?? 120 + Math.random() * 180);
      await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', buttons: 1, clickCount: 1 });
      await wait(55 + Math.random() * 70);
      await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', buttons: 0, clickCount: 1 });
      st.x = x; st.y = y; await wait(250);
    },
    wheel: async (x, y, dy) => { for (let d = 0; Math.abs(d) < Math.abs(dy); d += Math.sign(dy) * 60) { await send('Input.dispatchMouseEvent', { type: 'mouseWheel', x, y, deltaX: 0, deltaY: Math.sign(dy) * 60 }); await wait(30); } },
    // Arrastre con ratón real: pulsar, mover por pasos y soltar. Chrome inicia un drag nativo HTML5;
    // se intercepta con Input.setInterceptDrags y se completa con dispatchDragEvent (patrón de Puppeteer).
    drag: async (from, to, steps = 12) => {
      let data = null; const off = (m) => { const d = JSON.parse(m.data); if (d.method === 'Input.dragIntercepted') data = d.params.data; };
      ws.addEventListener('message', off);
      await send('Input.setInterceptDrags', { enabled: true });
      const mv = (type, x, y, extra = {}) => send('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, ...extra });
      await mv('mouseMoved', from.x, from.y, { button: 'none', buttons: 0 });
      await mv('mousePressed', from.x, from.y, { clickCount: 1 });
      for (let i = 1; i <= steps; i++) { await mv('mouseMoved', from.x + ((to.x - from.x) * i) / steps, from.y + ((to.y - from.y) * i) / steps); await wait(40); }
      await wait(250);
      if (data) {
        for (const type of ['dragEnter', 'dragOver', 'drop']) await send('Input.dispatchDragEvent', { type, x: to.x, y: to.y, data });
        await mv('mouseReleased', to.x, to.y);
      } else { await mv('mouseReleased', to.x, to.y); }
      await send('Input.setInterceptDrags', { enabled: false });
      ws.removeEventListener('message', off);
      return !!data;
    },
    type: async (text) => { await send('Input.insertText', { text }); } };
}
