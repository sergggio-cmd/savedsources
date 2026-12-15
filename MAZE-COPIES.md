# Maze study: rotation copies

Maze does not rotate variants by itself, so the study exists 3 times (n=5 each). Version names stay tied to the design (Version A/B/C, Page 1/2/3, Arrows/Drag, More content/Compact): only the **order** changes, and the **target source follows the position in the sequence**, not the version.

| Copy | Module layouts | Reorder | Density | Landing |
|---|---|---|---|---|
| 1 | A → B → C | Arrows → Drag | More content → Compact | 1 → 2 → 3 |
| 2 | B → C → A | Drag → Arrows | Compact → More content | 2 → 3 → 1 |
| 3 | C → A → B | Arrows → Drag | More content → Compact | 3 → 1 → 2 |

Base: `https://sergggio-cmd.github.io/savedsources/`

## T1 targets by position

| Position shown | Hidden-source task | URL `list=` | Success page | See-more task | URL `list=` | Success page |
|---|---|---|---|---|---|---|
| 1st | The New York Times | `wsj,reuters,guardian,le-monde,bloomberg,nyt` | `article/nyt/senate-leaders-reach-tentative-deal-on-spending-bill-to-avert-a-shutdown/` | Reuters | `reuters,wsj,guardian,le-monde,bloomberg,nyt` | `source/reuters/` |
| 2nd | The Financial Times | `wsj,reuters,guardian,le-monde,bloomberg,ft` | `article/ft/consumer-sentiment-improves-for-a-third-straight-month/` | The Economist | `economist,wsj,reuters,guardian,le-monde,bloomberg` | `source/economist/` |
| 3rd | The Wall Street Journal | `reuters,guardian,le-monde,bloomberg,nyt,wsj` | `article/wsj/central-banks-signal-slower-pace-of-rate-cuts-as-inflation-proves-sticky/` | The Associated Press | `ap,reuters,guardian,le-monde,bloomberg,nyt` | `source/ap/` |

Each URL is `?only=<a|b|c>&size=wide&label=Version%20<A|B|C>&list=<list>`. `only` and `label` follow the **version**, `list` follows the **position**.

| Copy | 1st shown | 2nd shown | 3rd shown |
|---|---|---|---|
| 1 | A (`only=a`) | B (`only=b`) | C (`only=c`) |
| 2 | B (`only=b`) | C (`only=c`) | A (`only=a`) |
| 3 | C (`only=c`) | A (`only=a`) | B (`only=b`) |

Task texts follow the position too (for example in Copy 2, Version B asks for The New York Times and Reuters, Version C for The Financial Times and The Economist, Version A for The Wall Street Journal and The Associated Press).

## T2 (same URLs, order of the two variants changes)

- Arrows: `?only=a&size=wide&reorder=r3&list=wsj,reuters,nyt,guardian,bloomberg`
- Drag and drop: `?only=a&size=wide&reorder=r2&list=wsj,reuters,nyt,guardian,bloomberg`
- Destination page for both: `order-saved/bloomberg/`
- Copy 1 and 3: Arrows first. Copy 2: Drag first. First-click discoverability only counts for the first method each person sees.

## T3 (same URLs, order changes)

- More content: `?only=a&size=wide&density=lead&list=reuters,wsj,nyt,guardian,le-monde`
- Compact: `?only=a&size=wide&density=compact&list=reuters,wsj,nyt,guardian,le-monde`
- Destination page for both: `article/reuters/apex-semiconductor-posts-record-quarterly-earnings-as-data-center-demand-surges/`
- Copy 1 and 3: More content first. Copy 2: Compact first.

## T4 (same URLs, order changes; the target follows the page)

| Page | URL | Target | Success page |
|---|---|---|---|
| Page 1 | `?landing=1&sources=8&label=Page%201&list=wsj,reuters,nyt,guardian` | The Guardian | `article/guardian/uk-ministers-weigh-energy-bill-relief-this-winter/` |
| Page 2 | `?landing=2&sources=8&label=Page%202&list=wsj,reuters,guardian,le-monde` | Le Monde | `article/le-monde/french-industry-orders-rebound-after-three-months-of-decline/` |
| Page 3 | `?landing=3&sources=8&label=Page%203&list=reuters,wsj,guardian,nyt` | The New York Times | `article/nyt/hospitals-face-a-new-wave-of-staffing-shortages-this-winter/` |

Copy 2: 2 → 3 → 1. Copy 3: 3 → 1 → 2. The comparison questions keep the same options (Page 1, 2, 3).

## Order of work

1. Close Copy 1 in Maze: success URL on every website test (tables above) and the domain verified (Team → Connected websites).
2. Duplicate Copy 1 twice in Maze (this keeps the success URLs). Name them "... – Copy 2" and "... – Copy 3".
3. Apply this file to each copy (variant order, target texts and `list=` per position).
4. Pilot checklist: every task path tested in all 3 copies.
