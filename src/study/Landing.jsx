import SavedSources from './SavedSources';

// The full "My Saved Sources" page (task T4): all saved sources, laid out with the designed module at its fixed sizes (Figma "My Saved Sources – Final"). ?landing=1|2|3
// No layout of its own: every block is the real module, so sizes, header, headlines and View More are the designed ones.
//   1 · 1x1 modules   one source per module (450 x 420), two per row
//   2 · 2x1 modules   two sources per module (924 x 420), one per row
//   3 · 1x2 modules   one source per module (450 x 864), two per row
// View More goes to #/source/<source> and a headline to #/article/<source>/<title>, like in the module (both have their own URL).

const LAYOUT = {
  1: { size: 'one', per: 1 },
  2: { size: 'wide', per: 2 },
  3: { size: 'tall', per: 1 },
};

export default function Landing({ page, sources }) {
  const { size, per } = LAYOUT[page];
  const groups = [];
  for (let i = 0; i < sources.length; i += per) groups.push(sources.slice(i, i + per));
  return (
    <section className="lp" aria-label="My Saved Sources" data-page={page}>
      <h1 className="lp-h1">My Saved Sources</h1>
      <div className="lp-grid" data-size={size}>
        {groups.map((g) => <SavedSources key={g.map((s) => s.name).join('|')} concept="a" size={size} sources={g} />)}
      </div>
    </section>
  );
}
