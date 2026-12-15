import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, DotsSixVertical } from '@phosphor-icons/react';
import Avatar from './Avatar';

// Reorder the saved sources INSIDE each module (Figma: section "Reorder sources – R1 · R2 · R3").
//   R1 · Item menu     every source header / group has a 3 dots menu: Move up / down / to top / to bottom (see itemMenuItems)
//   R2 · Drag handle   in the reorder list: drag the handle, or focus it and press Arrow Up / Down
//   R3 · Module menu   the module's 3 dots menu: Reorder sources (list with up / down buttons and Done), Sort A–Z, Reset order
// URL ?reorder=r1|r2|r3 enables only one method (default: all), so each method can be tested on its own.

const MODE = (new URLSearchParams(window.location.search).get('reorder') ?? 'all').toLowerCase();
export const reorderAll = MODE === 'all';
export const reorderHas = (k) => MODE === 'all' || MODE === k;

export const moveItem = (names, from, to) => {
  if (from === to || to < 0 || to >= names.length) return names;
  const next = [...names];
  next.splice(to, 0, next.splice(from, 1)[0]);
  return next;
};

// R1: items of the per-source menu.
export function itemMenuItems(names, name, setNames, log) {
  const i = names.indexOf(name);
  const go = (to, how) => () => { setNames(moveItem(names, i, to)); log('reorder-menu', `${name}: ${how}`); };
  const last = names.length - 1;
  return [
    { label: 'Move up', disabled: i === 0, onClick: go(i - 1, 'up') },
    { label: 'Move down', disabled: i === last, onClick: go(i + 1, 'down') },
    { label: 'Move to top', disabled: i === 0, onClick: go(0, 'top') },
    { label: 'Move to bottom', disabled: i === last, onClick: go(last, 'bottom') },
  ];
}

// R2 + R3: the list shown while the module is in reorder mode.
export default function ReorderList({ sources, setNames, log, onDone }) {
  const names = sources.map((s) => s.name);
  const handle = reorderHas('r2');
  const arrows = reorderHas('r3');
  const [drag, setDrag] = useState(null);
  const [over, setOver] = useState(null);
  const refocus = useRef(null);
  const root = useRef(null);
  useEffect(() => {
    if (refocus.current) { root.current?.querySelector(`[data-handle="${CSS.escape(refocus.current)}"]`)?.focus(); refocus.current = null; }
  });
  const drop = (to) => {
    if (drag !== null && drag !== to) { setNames(moveItem(names, drag, to)); log('reorder-drag', `${names[drag]} → position ${to + 1}`); }
    setDrag(null); setOver(null);
  };
  const key = (e, i) => {
    const to = { ArrowUp: i - 1, ArrowDown: i + 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    if (to < 0 || to >= names.length) return;
    refocus.current = names[i];
    setNames(moveItem(names, i, to));
    log('reorder-keyboard', `${names[i]} → position ${to + 1}`);
  };
  const step = (i, to) => { setNames(moveItem(names, i, to)); log('reorder-mode', `${names[i]} → position ${to + 1}`); };

  return (
    <div className="ro-mode" ref={root}>
      <ul className="ro-list" aria-label="Saved sources, reorder">
        {sources.map((s, i) => (
          <li key={s.name} className="ro-row" draggable={handle}
            data-over={over === i && drag !== null && drag !== i ? '' : undefined} data-dragging={drag === i ? '' : undefined}
            onDragStart={() => setDrag(i)} onDragOver={(e) => { if (handle) { e.preventDefault(); setOver(i); } }} onDrop={() => drop(i)} onDragEnd={() => { setDrag(null); setOver(null); }}>
            {handle && (
              <button type="button" className="ro-handle" data-handle={s.name} aria-label={`Reorder ${s.name}. Use Arrow Up and Arrow Down to move it.`} onKeyDown={(e) => key(e, i)}>
                <DotsSixVertical size={16} weight="bold" aria-hidden="true" />
              </button>
            )}
            <Avatar source={s} />
            <span className="ro-row__name">{s.name}</span>
            {arrows && (
              <span className="ro-row__moves">
                <button type="button" className="ss-icon" aria-label={`Move ${s.name} up`} disabled={i === 0} onClick={() => step(i, i - 1)}><ArrowUp size={16} /></button>
                <button type="button" className="ss-icon" aria-label={`Move ${s.name} down`} disabled={i === names.length - 1} onClick={() => step(i, i + 1)}><ArrowDown size={16} /></button>
              </span>
            )}
          </li>
        ))}
      </ul>
      <div className="ss-more"><button type="button" className="ro-done" onClick={onDone}>Save</button></div>
    </div>
  );
}
