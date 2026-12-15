import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { DotsThree } from '@phosphor-icons/react';

// Small popover menu behind a button: closes on Escape, outside click, resize, page scroll and after choosing; Arrow keys move between items.
// The list is rendered in a portal on <body> with position: fixed, so the module's overflow: hidden never clips it and it can scroll on its own.
// ListClass "--sources" opens aligned to the left edge of the button; the others align to its right edge.
export default function Menu({ label, items, size = 24, buttonClass = 'ss-icon', buttonProps = {}, listClass = '', children }) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState(null);
  const root = useRef(null);
  const list = useRef(null);
  const alignLeft = listClass.includes('--sources');

  // Place the list next to the button; flip above it when there is more room there; never taller than the free space.
  useLayoutEffect(() => {
    if (!open) return;
    const r = root.current.getBoundingClientRect();
    const gap = 4;
    const margin = 8;
    const below = window.innerHeight - r.bottom - gap - margin;
    const above = r.top - gap - margin;
    const natural = list.current ? list.current.scrollHeight : 0;
    const flip = natural > below && above > below;
    setPos({
      ...(alignLeft ? { left: Math.max(margin, Math.min(r.left, window.innerWidth - 280 - margin)) } : { right: Math.max(margin, window.innerWidth - r.right) }),
      ...(flip ? { bottom: window.innerHeight - r.top + gap } : { top: r.bottom + gap }),
      maxHeight: Math.max(120, flip ? above : below),
    });
  }, [open, alignLeft]);

  useEffect(() => {
    if (!open) return undefined;
    const inside = (t) => root.current?.contains(t) || list.current?.contains(t);
    const outside = (e) => { if (!inside(e.target)) setOpen(false); };
    const away = (e) => { if (!inside(e.target)) setOpen(false); }; // page scroll or resize moves the button: close (scrolling inside the list is fine)
    document.addEventListener('mousedown', outside);
    window.addEventListener('scroll', away, true);
    window.addEventListener('resize', away);
    return () => {
      document.removeEventListener('mousedown', outside);
      window.removeEventListener('scroll', away, true);
      window.removeEventListener('resize', away);
    };
  }, [open]);

  useEffect(() => {
    if (open && pos) list.current?.querySelector('[role="menuitem"]:not([disabled])')?.focus({ preventScroll: true });
  }, [open, pos === null]); // eslint-disable-line react-hooks/exhaustive-deps

  const onKeyDown = (e) => {
    if (e.key === 'Escape') { setOpen(false); root.current?.querySelector('button')?.focus(); return; }
    const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (!step || !list.current) return;
    e.preventDefault();
    const els = [...list.current.querySelectorAll('[role="menuitem"]:not([disabled])')];
    const at = els.indexOf(document.activeElement);
    els[(at + step + els.length) % els.length]?.focus();
  };

  const toggle = () => { setPos(null); setOpen(!open); };

  return (
    <div className="ss-menu" ref={root} onKeyDown={onKeyDown}>
      <button type="button" className={buttonClass} style={children ? undefined : { '--icon': `${size}px` }} aria-label={label} aria-haspopup="menu" aria-expanded={open} onClick={toggle} {...buttonProps}>
        {children ?? <DotsThree size={20} weight="bold" />}
      </button>
      {open && createPortal(
        <div ref={list} className={`ss-menu__list ss-menu__list--portal ${listClass}`} role="menu" aria-label={label} onKeyDown={onKeyDown}
          style={{ ...pos, visibility: pos ? 'visible' : 'hidden' }}>
          {items.map((item) => (
            <button key={item.label} type="button" role="menuitem" className="ss-menu__item" disabled={item.disabled}
              onClick={() => { setOpen(false); item.onClick(); }}>
              {item.icon}<span>{item.label}</span>
            </button>
          ))}
        </div>,
        document.body,
      )}
    </div>
  );
}
