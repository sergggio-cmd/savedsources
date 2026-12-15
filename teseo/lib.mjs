import fs from 'node:fs';
export const PORT = 9360;
export const wait = (ms) => new Promise((r) => setTimeout(r, ms));
export async function conn(match = (t) => t.type === 'page' && t.url.includes('app.maze.co')) {
  const tabs = await (await fetch(`http://127.0.0.1:${PORT}/json`)).json();
  const t = tabs.find(match); if (!t) throw new Error('no tab');
  const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
  let id = 0; const pend = {}; ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) pend[d.id]?.(d); };
  const send = (method, params = {}) => new Promise((res) => { const i = ++id; pend[i] = res; ws.send(JSON.stringify({ id: i, method, params })); });
  await send('Page.enable'); await send('Runtime.enable');
  return { url: t.url, send, ev: async (e) => (await send('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true })).result?.result?.value,
    shot: async (n) => fs.writeFileSync(`/tmp/maze-shots/${n}.png`, Buffer.from((await send('Page.captureScreenshot', { format: 'png' })).result.data, 'base64')),
    click: async (x, y) => { for (const ty of ['mouseMoved', 'mousePressed', 'mouseReleased']) await send('Input.dispatchMouseEvent', { type: ty, x, y, button: 'left', clickCount: 1 }); await wait(300); },
    close: () => ws.close() };
}
export async function pages() { return (await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()).filter((t) => t.type === 'page').map((t) => [t.title.slice(0, 40), t.url.slice(0, 110)]); }
