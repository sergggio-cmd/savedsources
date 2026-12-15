# DJP Prototype Kit

A blank starting point for DJP prototypes. It ships the real-code DJP container (header, side
navigation, footer, notifications) and two empty pages to build on:

- **Dashboard**: canvas on `surface/background`
- **Editorial**: canvas on `surface/foreground`

The side navigation shows an "Optional Section Header" with both pages beneath it.

## Setup

1. You need access to the Dow Jones Artifactory, because the `@newscorp-djcs/*` packages are hosted there.
2. Copy `.npmrc.example` to `.npmrc` and replace `YOUR_ARTIFACTORY_TOKEN` with **your own** token.
   `.npmrc` is gitignored. Never commit it or share your token.
3. Install and run:

```sh
npm install
npm run dev
```

The app opens at http://localhost:5173/.

## Building on top

**Yours to edit: `src/prototype.config.jsx`**
- `menu`: the side menu, in order. Add section headers (`{ title }`), page buttons (`{ page: 'id' }`) or
  plain buttons with your own `onClick`, to mimic your product.
- `pages`: one entry per page button. `surface` is `'background'` or `'foreground'`, and `Content` is the
  component rendered on the canvas. Build your prototype there.
- `header`, `footerLinks`, `businessUnit`: the header menus, search suggestions and footer links.

**Kit-owned: `src/shell/`** (container, routing, nav rendering, CSS fixes). Avoid editing it so kit
updates merge cleanly.

- Use the `DJP_00-Base` theme only (set in `index.html` and `src/main.jsx`). Don't mix in other themes.
- Prefer design-system tokens (`--surface-*`, `--space-*`, `--type-*`) over hardcoded values.
- `src/shell/gmsShim.js` fakes the global store the container reads from. Keep it, or the side nav won't toggle.
- `@newscorp-djcs/index-article` is installed so you can drop in real article components when needed.

## Getting kit updates

Add the kit as a remote once, then pull updates when the [CHANGELOG](CHANGELOG.md) announces them:

```sh
git remote add kit https://github.dowjones.net/verdejaa/DJP-Prototype-Kit.git
git fetch kit
git merge kit/main --allow-unrelated-histories   # --allow-unrelated-histories only needed the first time
```

Changes to `src/shell/` merge cleanly if you haven't edited it. Your `src/prototype.config.jsx` is yours.

## Scripts

- `npm run dev`: start the dev server
- `npm run build`: production build into `dist/`
- `npm run preview`: serve the production build

## Saved Sources study prototype (Factiva)

Four ways of holding several saved sources in the My Saved Sources module (V5.1 rules), one per tab, to test with users which model they understand best.

- `src/study/` — `StudyPage.jsx` (tabs + canvas at 2x1, 1x2, 1x1), `SavedSources.jsx` (the four concepts), `data.js` (sample sources, invented headlines), `log.js` (facilitator event log), `study.css`.
- Concepts: **a** Shared selector (V5.1 Option B), **c** One feed + segmented control, **d** Side by side + pager. Participants see "Option 1–3".
- Up to 15 saved sources (`?sources=1..15`, facilitator panel): A shows the first avatars and a "+N" menu; B lists the first groups and a "More sources (N)" row; C shows the first segments and a "More (N)" segment; D pages ("Page 1 of 8"). The reorder list scrolls when it has many sources. Sources 6–15 are placeholders with initials instead of logos.
- URL params: `?order=cad` rotates the tabs between participants · `?sources=1..15` saved sources (default 15) · `?only=a|c|d` locks the page to one option and hides the tabs (the Maze study uses one link per task) · `?density=lead` adds a lead paragraph under each headline, `?density=snippet` a one-line snippet (default Compact) · `?facilitator=1` shows the facilitator panel (concept idea, source count, event log: copy as JSON / reset).
- Reorder inside every module (`ReorderSection.jsx` + `SavedSources.jsx`, Figma section "Reorder sources – R1 · R2 · R3"): R1 per-source 3-dots menu in each source header / group (Move up, down, to top, to bottom); module 3-dots menu: Reorder sources (list with R2 drag handle, pointer or Arrow Up/Down, and R3 up/down buttons, Done), Sort A–Z, Reset order. The order is shared by the four options and the three sizes. `?reorder=r1|r2|r3` enables one method only (default all).
- Logged events: tab, select-source, expand/collapse-group, chip (segment), page, view-more, headline, bookmark (with time since the tab was opened).
- Not built yet: Loading / Error / Empty / First-time intro / Edit Mode states, 2K+ breakpoint, right-to-left.

## Maze study links

One self-contained URL per Maze task: every link sets the version, the module size, the order of the sources, the reorder method and the density, so no task depends on a previous one (Maze loads each website test from scratch). The order of versions and methods is rotated by Maze (3 copies of the study), not by the prototype.

Base: `https://sergggio-cmd.github.io/savedsources/`

| Param | Effect |
|---|---|
| `only=a\|c\|d` | Locks one option and hides the tabs (Version A/C = a/c) |
| `size=wide\|tall\|one` | Shows a single module size: wide 2x1, tall 1x2, one 1x1 (default: the three at once) |
| `list=wsj,reuters,nyt` | Sources shown first, in this order; the rest follow in the default order. Slugs: `wsj reuters nyt guardian le-monde bloomberg ft economist ap bbc nikkei handelsblatt scmp marketwatch barrons` |
| `label=Version%20A` | Label above the module (so the version matches the comparison thumbnails) |
| `reorder=r1\|r2\|r3` | One reorder method only: r1 per-source menu, r2 drag and drop, r3 up/down arrows. Sort A–Z and Reset order only exist when no method is locked |
| `landing=1\|2\|3` | Shows the full My Saved Sources page (task T4) instead of the module; use `sources=8` for eight sources |
| `density=lead\|compact\|snippet` | `lead`: headline + lead paragraph. `snippet`: headline + one-line snippet + date. `compact`: headline + time, word count, tags and alert match. No param: headline + date |

Success pages. Each outcome is a real page with its own path (a full page load, pre-rendered at build time), because a Maze website task of type PATH_BASED needs a path of at least 2 pages. In the builder, record the path as: start URL of the task, then the page below.

| Outcome | Path after the base URL |
|---|---|
| A headline was opened | `article/<source>/<title-slug>/` (e.g. `article/nyt/senate-leaders-reach-tentative-deal-on-spending-bill-to-avert-a-shutdown/`) |
| "View More" of a source | `source/<source>/` (e.g. `source/reuters/`; `source/all/` from the merged feed) |
| New order saved | `order-saved/<first source>/` (e.g. `order-saved/bloomberg/`) |

Task links (T1 layout tasks use a target at the 6th position for the hidden-source task, so it sits behind the overflow control in every version; see-more tasks start with the target visible):

| Task | URL query |
|---|---|
| T1 A · hidden source (The New York Times) | `?only=a&size=wide&label=Version%20A&list=wsj,reuters,guardian,le-monde,bloomberg,nyt` |
| T1 A · see more (Reuters) | `?only=a&size=wide&label=Version%20A&list=reuters,wsj,guardian,le-monde,bloomberg,nyt` |
| T1 C · hidden source (The Wall Street Journal) | `?only=c&size=wide&label=Version%20C&list=reuters,guardian,le-monde,bloomberg,nyt,wsj` |
| T1 C · see more (The Associated Press) | `?only=c&size=wide&label=Version%20C&list=ap,reuters,guardian,le-monde,bloomberg,nyt` |
| T2 Arrows (Bloomberg in position 5) | `?only=a&size=wide&reorder=r3&list=wsj,reuters,nyt,guardian,bloomberg` |
| T2 Drag and drop (Bloomberg in position 5) | `?only=a&size=wide&reorder=r2&list=wsj,reuters,nyt,guardian,bloomberg` |
| T3 More content | `?only=a&size=wide&density=lead&list=reuters,wsj,nyt,guardian,le-monde` |
| T3 Compact | `?only=a&size=wide&density=compact&list=reuters,wsj,nyt,guardian,le-monde` |

T3 target article: "Apex Semiconductor posts record quarterly earnings as data-center demand surges" (Reuters, 2nd headline), destination page `article/reuters/apex-semiconductor-posts-record-quarterly-earnings-as-data-center-demand-surges/`.

T4 landing pages (the full page, eight sources; the target sits in 4th position in every page; success = the target's 2nd article):

| Page | Layout | URL query | Target (2nd article) | Success page |
|---|---|---|---|---|
| Page 1 | Source cards (3 headlines + See all) | `?landing=1&sources=8&label=Page%201&list=wsj,reuters,nyt,guardian` | The Guardian | `article/guardian/uk-ministers-weigh-energy-bill-relief-this-winter/` |
| Page 2 | Split view (sources left, full list right) | `?landing=2&sources=8&label=Page%202&list=wsj,reuters,guardian,le-monde` | Le Monde | `article/le-monde/french-industry-orders-rebound-after-three-months-of-decline/` |
| Page 3 | Source rows (sideways strip + See all) | `?landing=3&sources=8&label=Page%203&list=reuters,wsj,guardian,nyt` | The New York Times | `article/nyt/hospitals-face-a-new-wave-of-staffing-shortages-this-winter/` |
