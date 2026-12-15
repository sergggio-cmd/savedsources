import { conn, wait } from './plib.mjs';
export async function dump(p) {
  return JSON.parse(await p.ev(`(() => {
    const vis = e => { const r=e.getBoundingClientRect(); const cs=getComputedStyle(e); return r.width>0&&r.height>0&&cs.visibility!=='hidden'&&cs.display!=='none'; };
    const info = e => { const r=e.getBoundingClientRect(); return { tag:e.tagName, role:e.getAttribute('role')||'', type:e.type||'', text:(e.innerText||e.value||'').trim().slice(0,70), aria:(e.getAttribute('aria-label')||'').slice(0,40), cls:(e.className&&e.className.toString?e.className.toString():'').slice(0,40), x:Math.round(r.x+r.width/2), y:Math.round(r.y+r.height/2), dis:!!e.disabled||e.getAttribute('aria-disabled')==='true' }; };
    const els = [...document.querySelectorAll('button,input,textarea,[role=radio],[role=checkbox],[role=button],label,a')].filter(vis).map(info);
    return JSON.stringify({ text: document.body.innerText.replace(/\\n+/g,' | ').slice(0,500), els });
  })()`));
}
if (process.argv[1].endsWith('dump.mjs')) {
  const p = await conn();
  if (process.argv[2] === 'next') { const b = await p.ev(`(() => { const b=[...document.querySelectorAll('button')].find(b=>/^Continuar/.test(b.innerText.trim())); const r=b.getBoundingClientRect(); return JSON.stringify([r.x+r.width/2,r.y+r.height/2]); })()`); const [x,y]=JSON.parse(b); await p.click(x,y); await wait(3000); }
  const d = await dump(await conn());
  console.log(d.text); for (const e of d.els) console.log(JSON.stringify(e));
  await (await conn()).shot('p-dump');
  process.exit(0);
}
