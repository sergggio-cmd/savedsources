import { useEffect, useState } from 'react';
import SavedSources from './SavedSources';
import { CONCEPTS, SOURCES, SOURCE_COUNTS, bySlug } from './data';
import { ArticlePage, SourcePage } from './Pages';
import Landing from './Landing';
import { routeOf } from './nav';
import { useWorkspaceGrid } from './grid';
import { clearEvents, getEvents, logEvent, resetClock } from './log';

// Study page: one tab per concept ("Option 1..4"), the module shown at the three sizes of the Workspaces grid (2x1, 1x2, 1x1) on the same sample data.
// URL: ?order=cad rotates the tabs between participants · ?sources=1..15 saved sources · ?facilitator=1 shows the facilitator panel.
// Task links (one per Maze task, each one self-contained): ?only=a|c|d locks one option · ?size=wide|tall|one shows a single module size (default: the three of them) ·
// ?list=wsj,reuters,nyt puts those sources first, in that order (the rest follow in the default order) · ?label=Version%20A shows a label above the module ·
// ?landing=1|2|3 shows the full My Saved Sources page instead of the module (use ?sources=8 for eight sources).
// ?reorder=r1|r2|r3 and ?density=lead|compact are read by the module itself.
const params = new URLSearchParams(window.location.search);
const parseOrder = () => {
  const letters = [...(params.get('order') ?? 'acd').toLowerCase()].filter((c, i, all) => CONCEPTS[c] && all.indexOf(c) === i);
  return letters.length === 3 ? letters : ['a', 'c', 'd'];
};
const FACILITATOR = params.get('facilitator') === '1';
// Only the 2x1 module (the most complex one) unless ?size=tall|one says otherwise.
const SIZE = ['wide', 'tall', 'one'].includes(params.get('size')) ? params.get('size') : 'wide';
const LABEL = params.get('label');
const LANDING = ['1', '2', '3'].includes(params.get('landing')) ? params.get('landing') : null; // full page layouts (task T4)
const LIST = (params.get('list') ?? '').split(',').map((x) => bySlug(x.trim())).filter(Boolean).map((s) => s.name);
const START = [...new Set([...LIST, ...SOURCES.map((s) => s.name)])];
// ?only=a|c|d locks the page to one option and hides the tab bar (one link per task in the Maze study).
const ONLY = CONCEPTS[(params.get('only') ?? '').toLowerCase()] ? params.get('only').toLowerCase() : null;

function FacilitatorPanel({ concept, count, onCount, order }) {
  const [, tick] = useState(0);
  useEffect(() => {
    const on = () => tick((n) => n + 1);
    window.addEventListener('study-log', on);
    return () => window.removeEventListener('study-log', on);
  }, []);
  const events = getEvents();
  return (
    <aside className="study-panel" aria-label="Facilitator">
      <strong>Facilitator</strong>
      <label>Saved sources
        <select value={count} onChange={(e) => onCount(Number(e.target.value))}>
          {SOURCE_COUNTS.map((n) => <option key={n} value={n}>{n}</option>)}
        </select>
      </label>
      <p className="study-panel__note"><b>{CONCEPTS[concept].name}.</b> {CONCEPTS[concept].idea}</p>
      <p className="study-panel__note">Order: {order.map((c, i) => `${i + 1}=${c.toUpperCase()}`).join(' · ')}</p>
      <p className="study-panel__note">{events.length} events logged. Last: {events.at(-1) ? `${events.at(-1).action} (${events.at(-1).t} ms)` : '–'}</p>
      <div className="study-panel__actions">
        <button type="button" onClick={() => navigator.clipboard.writeText(JSON.stringify(events, null, 2))}>Copy log</button>
        <button type="button" onClick={clearEvents}>Reset</button>
      </div>
    </aside>
  );
}

export default function StudyPage() {
  const route = routeOf();
  const grid = useWorkspaceGrid(); // columns, side padding and row height by breakpoint (see grid.js)
  const order = ONLY ? [ONLY] : parseOrder();
  const [concept, setConcept] = useState(order[0]);
  const initial = Number(params.get('sources'));
  const [count, setCount] = useState(initial >= 1 && initial <= SOURCES.length ? initial : SOURCES.length);
  // Order of all saved sources (shared by the four options and every module size); only the first `count` are shown.
  const [names, setNames] = useState(START);
  const sources = names.slice(0, count).map((n) => SOURCES.find((s) => s.name === n));
  const setVisibleOrder = (next) => setNames([...next, ...names.slice(count)]);
  const resetOrder = () => setNames(START);
  const sortAZ = () => setVisibleOrder([...names.slice(0, count)].sort((a, b) => a.replace(/^The /, '').localeCompare(b.replace(/^The /, ''))));
  const reorder = { setNames: setVisibleOrder, sortAZ, reset: resetOrder };

  const openTab = (c) => {
    setConcept(c);
    resetClock();
    logEvent(c, '-', 'tab', `Option ${order.indexOf(c) + 1}`);
  };
  const move = (e) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = order[(order.indexOf(concept) + step + order.length) % order.length];
    openTab(next);
    e.currentTarget.querySelector(`[data-concept="${next}"]`)?.focus();
  };

  if (route.kind === 'article') return <div className="study"><ArticlePage slug={route.rest} /></div>;
  if (route.kind === 'source') return <div className="study"><SourcePage slug={route.rest[0]} /></div>;

  if (LANDING) return <div className="study">{LABEL && <p className="study__label">{LABEL}</p>}<Landing page={LANDING} sources={sources} /></div>;

  const shown = (size) => !SIZE || SIZE === size;
  return (
    <div className="study">
      {LABEL && <p className="study__label">{LABEL}</p>}
      {!ONLY && <div className="study__bar">
        <div className="study__tabs" role="tablist" aria-label="Options" onKeyDown={move}>
          {order.map((c, i) => (
            <button key={c} type="button" role="tab" id={`tab-${c}`} data-concept={c} aria-selected={c === concept} aria-controls="study-canvas" tabIndex={c === concept ? 0 : -1} className="study__tab" onClick={() => openTab(c)}>
              Option {i + 1}
            </button>
          ))}
        </div>
      </div>}
      <div className="study__canvas" id="study-canvas" data-size={SIZE ?? 'all'} data-cols={grid.cols} role="tabpanel" aria-labelledby={ONLY ? undefined : `tab-${concept}`} aria-label={ONLY ? 'My Saved Sources' : undefined} key={concept}>
        {shown('wide') && <div className="study__wide"><SavedSources concept={concept} size={grid.cols === 3 ? 'wide' : 'one'} sources={sources} order={reorder} /></div>}
        {shown('tall') && <div className="study__tall"><SavedSources concept={concept} size={grid.cols === 3 ? 'tall' : 'one'} sources={sources} order={reorder} /></div>}
        {shown('one') && <div className="study__one"><SavedSources concept={concept} size="one" sources={sources} order={reorder} /></div>}
      </div>
      {FACILITATOR && <FacilitatorPanel concept={concept} count={count} onCount={setCount} order={order} />}
    </div>
  );
}
