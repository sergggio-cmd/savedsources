import { useLayoutEffect, useState } from 'react';

// Workspaces grid responsiveness, from the Figma file "DJP Workspaces – Build", page "📐 Grid Responsiveness" (3-Column Breakpoints, spec block "Layout Specs").
// Ranges are inclusive, in whole CSS px (fractions round down).
//   cols      ≥1440: 3 · 1200–1439: 3 with the side nav closed, 2 with it open · 580–1199: 2 · ≤579: 1.  Below 3 columns every module is 1x1.
//   side pad  24 from 1024 up (the collapsed nav rail is 24 wide, 280 open) · 16 from 470 to 1023 · 12 at ≤469.
//   gap       20 in both directions.
//   row high  module height = max(400, column width × 4/5) (5:4 ratio, 400 min); a 1x2 is two rows plus the gap.
//   2201–2800 the grid has 20 columns and the content takes 18 (1 empty column at each side); ≥2801: 24 columns, content 20 (2 empty at each side).
export const GAP = 20;
const NAV_RAIL = 24;
const NAV_OPEN = 280;

export function workspaceGrid(vwRaw, navOpen) {
  const vw = Math.floor(vwRaw);
  const cols = vw >= 1440 ? 3 : vw >= 1200 ? (navOpen ? 2 : 3) : vw >= 580 ? 2 : 1;
  const nav = vw >= 1024 ? (navOpen ? NAV_OPEN : NAV_RAIL) : 0;
  const pad = vw >= 1024 ? 24 : vw >= 470 ? 16 : 12;
  const avail = vw - nav - 2 * pad; // room between the paddings
  let width = avail;
  let inset = 0;
  if (vw >= 2201) {
    const total = vw >= 2801 ? 24 : 20;
    const content = vw >= 2801 ? 20 : 18;
    const unit = (avail - (total - 1) * GAP) / total;
    width = content * unit + (content - 1) * GAP;
    inset = ((total - content) / 2) * (unit + GAP);
  }
  const col = (width - (cols - 1) * GAP) / cols;
  const rowH = Math.max(400, Math.round(col * 0.8));
  return { vw, cols, pad, inset: Math.round(inset * 100) / 100, rowH };
}

const read = () => {
  const main = document.getElementById('main-content');
  const open = !!main && main.getBoundingClientRect().left > 100;
  return workspaceGrid(window.innerWidth, open);
};

// Keeps the grid in sync with the window and with the side nav (opening it changes <main>'s width, not the window's).
export function useWorkspaceGrid() {
  const [g, setG] = useState(read);
  useLayoutEffect(() => {
    const update = () => setG((prev) => { const next = read(); return JSON.stringify(prev) === JSON.stringify(next) ? prev : next; });
    update();
    window.addEventListener('resize', update);
    const main = document.getElementById('main-content');
    const ro = main ? new ResizeObserver(update) : null;
    ro?.observe(main);
    return () => { window.removeEventListener('resize', update); ro?.disconnect(); };
  }, []);
  useLayoutEffect(() => {
    const s = document.documentElement.style;
    s.setProperty('--ws-pad', `${g.pad}px`);
    s.setProperty('--ws-inset', `${g.inset}px`);
    s.setProperty('--ws-row-h', `${g.rowH}px`);
    s.setProperty('--ws-cols', String(g.cols));
  }, [g]);
  return g;
}
