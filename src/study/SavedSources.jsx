import { createContext, useContext, useEffect, useState } from 'react';
import { Button } from '@newscorp-djcs/index-ds-core';
import { BookmarkSimple, CaretDown, CaretLeft, CaretRight, DotsThree } from '@phosphor-icons/react';
import Avatar from './Avatar';
import Menu from './Menu';
import ReorderList, { itemMenuItems, reorderAll, reorderHas } from './ReorderSection';
import { logEvent } from './log';
import { SOURCES, articleSlug, detailsFor, sourceSlug } from './data';
import { go, goSaved } from './nav';

// Order of the saved sources shared by the four options and every module size (reorder R1 · R2 · R3).
const OrderContext = createContext(null);

// My Saved Sources, V5.1 rules applied to three ways of holding several saved sources (study "Modules multi-pin", Saved Sources only):
//   a · Shared selector      (V5.1 Option B: one strip above the columns, a source is never in two columns)
//   c · One feed + segmented control     (merged feed, segmented control filters by source)
//   d · Side by side + pager (as many sources as fit, a pager for the rest)
// Rules kept from V5.1: no headline limit (every column fills with as many headlines as fit, the rest is clipped), one View More per source (pinned to the bottom of its block), no inner scroll,
// gaps 8 / 4 / 24, two-line title truncation, inline header (avatar 24 + name + bookmark) when a column has a single source.

const sourceOf = (sources, name) => sources.find((s) => s.name === name);


// Headline density (?density=): "lead" = headline + lead paragraph (fewer headlines fit); "compact" = headline + key details (time, word count, tags, alert match; more headlines fit);
// "snippet" = headline + a one-line snippet (short excerpt, cut with an ellipsis) and the date.
// no param = the standard headline + date row used by the layout and reorder tasks.
const DENSITY = new URLSearchParams(window.location.search).get('density');
const LEAD_ON = DENSITY === 'lead';
const COMPACT_ON = DENSITY === 'compact';
const SNIPPET_ON = DENSITY === 'snippet';
const withLinks = (source) => source.headlines.map((h) => ({ ...h, article: articleSlug(source, h.title) }));
const LEADS = [
  'Policymakers weighed the latest data against market expectations, leaving the outlook for the coming quarter open.',
  'Analysts said the move reflects a broader shift in demand, with several sectors already adjusting their forecasts.',
  'Officials declined to comment on the timing, but people familiar with the matter expect an announcement within weeks.',
  'The decision comes as companies face rising costs and uncertain demand heading into the year-end reporting season.',
  'Investors reacted cautiously, with trading volumes below average as markets waited for further guidance.',
  'The report highlights a divergence between large and mid-size firms, particularly in how they plan to invest next year.',
];
const leadFor = (title) => LEADS[[...title].reduce((n, c) => n + c.charCodeAt(0), 0) % LEADS.length];

// "Compact" density: time stamp, word count, tags and the alert the article matched, on two short lines.
function Details({ item }) {
  const d = detailsFor(item.title);
  return (
    <>
      <span className="ss-row__date">{item.source ? `${item.source} · ` : ''}{item.date} · {d.time} · {d.words} words</span>
      <span className="ss-row__tags">{d.tags.map((t) => <span key={t} className="ss-tag">{t}</span>)}<span className="ss-row__alert">Alert: {d.alert}</span></span>
    </>
  );
}

function Rows({ items, log, source, cols = 1 }) {
  return (
    <ul className="ss-rows" data-cols={cols} aria-label={source ? `Latest headlines from ${source}` : 'Latest headlines'}>
      {items.map((item, i) => (
        <li className="ss-item" key={`${item.title}-${i}`}>
          <article className="ss-row">
            <h3 className="ss-row__title">
              <button type="button" className="ss-link" onClick={() => { log('headline', `${item.source ?? source}: ${item.title}`); go(`/article/${item.article}`); }}>{item.title}</button>
            </h3>
            {LEAD_ON && <p className="ss-row__lead">{leadFor(item.title)}</p>}
            {SNIPPET_ON && <p className="ss-row__snippet">{leadFor(item.title)}</p>}
            {COMPACT_ON ? <Details item={item} /> : <span className="ss-row__date">{item.source ? `${item.source} · ${item.date}` : item.date}</span>}
          </article>
        </li>
      ))}
    </ul>
  );
}

const ViewMore = ({ name, log, label }) => (
  <div className="ss-more">
    <Button intent="neutral" appearance="outline" size="small" aria-label={name ? `View more from ${name}` : 'View more'} onClick={() => { log('view-more', name ?? 'all'); const src = SOURCES.find((x) => x.name === name); go(`/source/${src ? sourceSlug(src) : 'all'}`); }}>{label ?? 'View More'}</Button>
  </div>
);

// Inline header: avatar 24 + name (link, one line) + bookmark.
function Head({ source, log, onFocusColumn, bare }) {
  const [saved, setSaved] = useState(true);
  return (
    <div className="ss-head" onClick={onFocusColumn}>
      {!bare && <Avatar source={source} />}
      <a className="ss-head__name" href="#saved" onClick={(e) => e.preventDefault()}>{source.name}</a>
      <button type="button" className="ss-icon" aria-label={`${saved ? 'Unsave' : 'Save'} ${source.name}`} aria-pressed={saved}
        onClick={() => { setSaved(!saved); log('bookmark', source.name); }}>
        <BookmarkSimple size={16} weight={saved ? 'fill' : 'regular'} />
      </button>
    </div>
  );
}

function Block({ source, log, onFocusColumn, bare }) {
  return (
    <div className="ss-block">
      <Head source={source} log={log} onFocusColumn={onFocusColumn} bare={bare} />
      <Rows items={withLinks(source)} log={log} source={source.name} />
      <ViewMore name={source.name} log={log} />
    </div>
  );
}

// ---------- A · Shared selector (V5.1 Option B) ----------
function SharedSelector({ sources, shape, log }) {
  const cols = shape === 'wide' ? 2 : 1;
  const [slots, setSlots] = useState(() => sources.slice(0, cols).map((s) => s.name));
  const [target, setTarget] = useState(0); // the column the next pick goes to: after each pick it moves to the other column, so two picks fill 1 and 2; touching a column makes it the target
  const [marked, setMarked] = useState(true); // the selection border shows for 5 seconds after each pick or column touch, then disappears
  useEffect(() => {
    if (!marked) return undefined;
    const t = setTimeout(() => setMarked(false), 5000);
    return () => clearTimeout(t);
  }, [marked, target, slots]);
  const strip = sources.length > cols;
  // More than 4 saved sources (Figma): 4 avatars and a round caret-down button that opens the full list.
  const overflow = sources.length > 4;
  // The chosen sources take the first positions of the strip (in column order), even if they sit lower in the list; the rest keep their order.
  const ordered = [...slots.map((n) => sourceOf(sources, n)), ...sources.filter((s) => !slots.includes(s.name))];
  const inStrip = overflow ? ordered.slice(0, 4) : ordered;
  const assign = (name) => {
    const at = slots.indexOf(name);
    const next = [...slots];
    if (at === target) return;
    if (at >= 0) next[at] = next[target]; // already in the other column: swap, never twice
    next[target] = name;
    setSlots(next);
    if (cols === 2) setTarget(1 - target);
    setMarked(true);
    log('select-source', `${name} → column ${target + 1}`);
  };

  return (
    <div className="ss-a" data-cols={cols}>
      {strip && (
        <div className="ss-strip" role="group" aria-label="Saved sources">
          {inStrip.map((s) => {
            const col = slots.indexOf(s.name);
            return (
              <button key={s.name} type="button" className="ss-strip__item" aria-label={s.name} aria-pressed={col >= 0} data-col={col >= 0 ? col + 1 : undefined} onClick={() => assign(s.name)}>
                <Avatar source={s} size={40} />
                {cols === 2 && col >= 0 && <span className="ss-strip__badge" aria-hidden="true">{col + 1}</span>}
              </button>
            );
          })}
          {cols === 2 && <span className="ss-strip__hint" aria-live="polite">Choosing for column {target + 1}</span>}
          {overflow && (
            <Menu label="All saved sources" buttonClass="ss-more-sources" listClass="ss-menu__list--sources" items={sources.map((r) => ({ label: r.name, icon: <Avatar source={r} size={32} />, onClick: () => assign(r.name) }))}>
              <CaretDown size={16} aria-hidden="true" />
            </Menu>
          )}
        </div>
      )}
      <div className="ss-cols">
        {slots.map((name, i) => (
          <div className="ss-col" key={i} data-target={strip && cols === 2 && marked && i === target ? '' : undefined}>
            <Block source={sourceOf(sources, name)} log={log} onFocusColumn={() => { setTarget(i); setMarked(true); }} bare={strip} />
          </div>
        ))}
      </div>
    </div>
  );
}

// ---------- C · One feed + segmented control ----------
function Feed({ sources, shape, log }) {
  const [chip, setChip] = useState(null);
  // Many saved sources: the first ones are segments, the rest sit behind a "More" segment (menu).
  const maxInline = shape === 'wide' ? 5 : 3;
  const inline = sources.length > maxInline + 1 ? sources.slice(0, maxInline) : sources;
  const rest = sources.slice(inline.length);
  const inRest = rest.some((r) => r.name === chip);
  const shown = chip ? sources.filter((s) => s.name === chip) : sources;
  const lists = shown.map((s) => withLinks(s).map((h) => ({ ...h, source: s.short })));
  // Round robin across sources, then newest first (stable sort keeps that order inside a day). The list fills the module; what does not fit is clipped.
  const rounds = Math.max(0, ...lists.map((l) => l.length));
  const items = Array.from({ length: rounds }, (_, i) => lists.map((l) => l[i]).filter(Boolean)).flat().sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
  const pick = (name) => { setChip(name); log('chip', name ?? 'All'); };
  return (
    <div className="ss-c" data-shape={shape}>
      <div className="ss-seg" role="radiogroup" aria-label="Filter by source" onKeyDown={(e) => {
        const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (!step) return;
        e.preventDefault();
        const all = [null, ...sources.map((s) => s.name)];
        const next = all[(all.indexOf(chip) + step + all.length) % all.length];
        pick(next);
        e.currentTarget.querySelector(`[data-seg="${next ?? 'all'}"]`)?.focus();
      }}>
        <button type="button" role="radio" className="ss-seg__item" data-seg="all" aria-checked={chip === null} tabIndex={chip === null ? 0 : -1} onClick={() => pick(null)}>All</button>
        {inline.map((s) => (
          <button key={s.name} type="button" role="radio" className="ss-seg__item" data-seg={s.name} aria-checked={chip === s.name} tabIndex={chip === s.name ? 0 : -1} title={s.name} onClick={() => pick(s.name)}>{s.name}</button>
        ))}
        {rest.length > 0 && (
          <Menu label={`${rest.length} more saved sources`} buttonClass="ss-seg__item" listClass="ss-menu__list--sources" buttonProps={{ role: 'radio', 'aria-checked': inRest, title: inRest ? chip : undefined }} items={rest.map((r) => ({ label: r.name, icon: <Avatar source={r} size={32} />, onClick: () => pick(r.name) }))}>
            {inRest ? chip : `More (${rest.length})`}
          </Menu>
        )}
      </div>
      <Rows items={items} log={log} cols={shape === 'wide' ? 2 : 1} />
      <ViewMore name={chip} log={log} label={chip ? 'View More' : 'View More'} />
    </div>
  );
}

// ---------- D · Side by side + pager ----------
function Paged({ sources, shape, log }) {
  const per = shape === 'one' ? 1 : 2;
  const pages = Math.max(1, Math.ceil(sources.length / per));
  const [page, setPage] = useState(1);
  const at = Math.min(page, pages);
  const go = (n) => { setPage(n); log('page', `${n} of ${pages}`); };
  const shown = sources.slice((at - 1) * per, at * per);
  return (
    <div className="ss-d" data-shape={shape}>
      <div className="ss-cols ss-panes" data-stack={shape === 'tall' ? '' : undefined}>
        {shown.map((s) => (
          <div className="ss-col" key={s.name}><Block source={s} log={log} /></div>
        ))}
      </div>
      {pages > 1 && (
        <div className="ss-pager" role="group" aria-label="Saved sources pagination" onKeyDown={(e) => {
          if (e.key === 'ArrowLeft' && at > 1) go(at - 1);
          if (e.key === 'ArrowRight' && at < pages) go(at + 1);
        }}>
          <Button icon={CaretLeft} appearance="minimal" intent="neutral" size="small" aria-label="Previous sources" disabled={at <= 1} onClick={() => go(at - 1)} />
          <span className="ss-pager__label" aria-live="polite">Page {at} of {pages}</span>
          <Button icon={CaretRight} appearance="minimal" intent="neutral" size="small" aria-label="Next sources" disabled={at >= pages} onClick={() => go(at + 1)} />
        </div>
      )}
    </div>
  );
}

const VIEWS = { a: SharedSelector, c: Feed, d: Paged };

// The module: size 'one' (1x1, 450x420), 'wide' (2x1, 924x420) or 'tall' (1x2, 450x864).
// order = { names (visible sources, in order), setNames(next visible order), sortAZ(), reset() }
export default function SavedSources({ concept, size, sources, order }) {
  const log = (action, detail) => logEvent(concept, size, action, detail);
  const View = VIEWS[concept];
  const [editing, setEditing] = useState(false);
  const names = sources.map((s) => s.name);
  const ctx = order ? { names, setNames: order.setNames } : null;
  const items = [];
  if (order && (reorderHas('r2') || reorderHas('r3'))) items.push({ label: 'Reorder sources', onClick: () => { setEditing(true); log('reorder-mode', 'open'); } });
  if (order && reorderHas('r3') && reorderAll) {
    items.push({ label: 'Sort A–Z', onClick: () => { order.sortAZ(); log('reorder-sort', 'A-Z'); } });
    items.push({ label: 'Reset order', onClick: () => { order.reset(); log('reorder-reset', ''); } });
  }
  if (!items.length) items.push({ label: 'Edit module', onClick: () => {} });
  return (
    <section className="ss-module" data-shape={size} data-concept={concept} data-density={DENSITY ?? undefined} aria-label="Sources">
      <header className="ss-module__head">
        <h2 className="ss-module__title">Sources</h2>
        <Menu label="Module menu" items={items} />
      </header>
      <div className="ss-module__body">
        {editing && ctx ? (
          <ReorderList sources={sources} setNames={order.setNames} log={log} onDone={() => { log('reorder-mode', 'saved'); goSaved(sourceSlug(sources[0]), sources.map(sourceSlug)); }} />
        ) : (
          <OrderContext.Provider value={ctx}>
            {/* key: the view restarts from its default selection when the number or the order of the saved sources changes */}
            <View key={names.join('|')} sources={sources} shape={size} log={log} />
          </OrderContext.Provider>
        )}
      </div>
    </section>
  );
}
