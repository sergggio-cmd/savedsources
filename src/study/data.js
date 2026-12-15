// Sample data for the study. Sources and headlines are invented placeholders (same as the Figma V5.1 frames); logos are the ones Factiva serves.
const h = (title, date = 'December 2, 2026') => ({ title, date });

export const SOURCES = [
  {
    name: 'The Wall Street Journal',
    short: 'WSJ',
    logo: `${import.meta.env.BASE_URL}sources/JLogo-A.png`,
    headlines: [
      h('Central banks signal slower pace of rate cuts as inflation proves sticky'),
      h('Chipmakers rally as AI data-center orders lift quarterly guidance'),
      h('EU and U.S. edge toward deal on steel and aluminum tariffs'),
      h('Oil steadies after OPEC+ hints at extending output curbs'),
      h('Big banks brace for new capital rules as regulators weigh final proposal', 'December 1, 2026'),
      h('Treasury yields slip as traders bet on a spring rate cut', 'December 1, 2026'),
      h('Boeing steps up output as supplier delays ease', 'December 1, 2026'),
      h('Household spending holds up despite higher borrowing costs', 'November 30, 2026'),
      h('Private-equity firms shift focus to mid-size deals', 'November 30, 2026'),
      h('Housing starts rebound in the Sun Belt', 'November 29, 2026'),
      h('Retail earnings point to a split holiday season', 'November 29, 2026'),
      h('Wall Street banks trim bonus pools for the first time in years', 'November 29, 2026'),
      h('Tech suppliers in Asia ramp up for next phone cycle', 'November 28, 2026'),
      h('Regional lenders face fresh scrutiny over commercial property', 'November 28, 2026'),
      h('Trucking demand shows early signs of a recovery', 'November 27, 2026'),
    ],
  },
  {
    name: 'Reuters',
    short: 'Reuters',
    logo: `${import.meta.env.BASE_URL}sources/LBALogo-A.png`,
    headlines: [
      h('Apple’s bid to expand India output gains momentum as suppliers add capacity'),
      h('Apex Semiconductor posts record quarterly earnings as data-center demand surges'),
      h('Gold hovers near record as dollar softens'),
      h('Offshore wind developers seek higher power prices', 'December 1, 2026'),
      h('Utilities race to secure grid equipment as power demand climbs', 'December 1, 2026'),
      h('Airlines add winter capacity on transatlantic routes', 'December 1, 2026'),
      h('Shipping rates ease as Red Sea traffic recovers', 'December 1, 2026'),
      h('Pharma groups line up bids for obesity-drug start-ups', 'December 1, 2026'),
      h('Copper climbs on tighter supply from Chile', 'November 30, 2026'),
      h('Central bank in Brazil holds rates, flags caution', 'November 30, 2026'),
      h('Chip-equipment makers see order backlog shrink', 'November 29, 2026'),
      h('Airlines raise fuel-surcharge forecasts for next quarter', 'November 29, 2026'),
      h('India’s factory output beats forecasts in November', 'November 29, 2026'),
      h('Global wheat stocks tighten after weak harvests', 'November 28, 2026'),
      h('Insurers raise premiums in storm-hit regions', 'November 28, 2026'),
      h('Chile and Argentina near lithium export deal', 'November 27, 2026'),
    ],
  },
  {
    name: 'The New York Times',
    short: 'NYT',
    logo: `${import.meta.env.BASE_URL}sources/NYTFLogo-A.png`,
    headlines: [
      h('Senate leaders reach tentative deal on spending bill to avert a shutdown'),
      h('Hospitals face a new wave of staffing shortages this winter'),
      h('How a small Ohio town became the center of the chip boom', 'December 1, 2026'),
      h('Cities weigh congestion fees as transit budgets tighten', 'December 1, 2026'),
      h('The quiet comeback of the American shopping mall', 'November 30, 2026'),
      h('States race to expand rural broadband before funding ends', 'December 1, 2026'),
      h('A new generation of farmers turns to automation', 'December 1, 2026'),
      h('City budgets strain as migration reshapes schools', 'November 30, 2026'),
      h('The fight over data-center power bills heats up', 'November 30, 2026'),
      h('Why airlines are rethinking the middle seat', 'November 29, 2026'),
      h('Coastal towns rethink the cost of rebuilding after storms', 'November 29, 2026'),
      h('What the shift to heat pumps means for the grid', 'November 29, 2026'),
      h('Libraries turn to AI tools to catalog their archives', 'November 28, 2026'),
      h('Small airports fight to keep commercial service', 'November 28, 2026'),
      h('The new politics of local zoning', 'November 27, 2026'),
    ],
  },
  {
    name: 'The Guardian',
    short: 'Guardian',
    logo: `${import.meta.env.BASE_URL}sources/GRDNLogo-A.png`,
    headlines: [
      h('Retailers brace for slower holiday spending as household budgets tighten'),
      h('UK ministers weigh energy bill relief this winter'),
      h('Utilities race to add grid storage as demand from data centers climbs', 'December 1, 2026'),
      h('Scientists warn of record ocean temperatures heading into winter', 'December 1, 2026'),
      h('Europe’s rail renaissance runs into a shortage of drivers', 'November 30, 2026'),
      h('Heat pumps overtake gas boilers in new UK homes', 'December 1, 2026'),
      h('Councils warn of a winter squeeze on social care', 'December 1, 2026'),
      h('Offshore wind auction draws record interest', 'November 30, 2026'),
      h('Rail fares freeze set to continue into next year', 'November 30, 2026'),
      h('Universities brace for a drop in overseas students', 'November 29, 2026'),
      h('Ports prepare for a surge of winter shipping delays', 'November 29, 2026'),
      h('NHS trusts trial AI to cut waiting lists', 'November 29, 2026'),
      h('Solar installers report record orders for December', 'November 28, 2026'),
      h('Rural bus routes return after a funding boost', 'November 28, 2026'),
      h('Pension funds shift billions into infrastructure', 'November 27, 2026'),
    ],
  },
  {
    name: 'Le Monde',
    short: 'Le Monde',
    logo: `${import.meta.env.BASE_URL}sources/lemondLogo-A.png`,
    headlines: [
      h('Paris and Berlin split over the pace of the next EU budget talks'),
      h('French industry orders rebound after three months of decline'),
      h('Nuclear restarts lift French power exports to a new high', 'December 1, 2026'),
      h('Luxury groups cut forecasts as demand in Asia cools', 'December 1, 2026'),
      h('Strike threatens regional rail services ahead of the holidays', 'November 30, 2026'),
      h('Auto makers in Europe cut prices as demand stalls', 'December 1, 2026'),
      h('Farmers’ unions threaten new protests over trade deal', 'December 1, 2026'),
      h('Paris tightens rules on short-term rentals', 'November 30, 2026'),
      h('Energy bills to fall for French households in January', 'November 30, 2026'),
      h('Wine exports hit by tariffs and a weaker harvest', 'November 29, 2026'),
      h('Ski resorts bet on snow-making as winters warm', 'November 29, 2026'),
      h('Banks in the euro zone hold back on new lending', 'November 29, 2026'),
      h('Renault and Stellantis weigh a battery partnership', 'November 28, 2026'),
      h('Paris museums see record winter attendance', 'November 28, 2026'),
      h('Wine regions adapt harvests to a warmer climate', 'November 27, 2026'),
    ],
  },
];

// Numbers of saved sources the facilitator can switch between.
// Ten more saved sources (15 in total) to see how each option copes with many sources. Placeholder headlines, initials instead of logos.
const MORE = [
  ['Bloomberg', 'Bloomberg'], ['The Financial Times', 'FT'], ['The Economist', 'Economist'], ['The Associated Press', 'AP'], ['BBC News', 'BBC'],
  ['Nikkei Asia', 'Nikkei'], ['Handelsblatt', 'Handelsblatt'], ['South China Morning Post', 'SCMP'], ['MarketWatch', 'MarketWatch'], ['Barron’s', 'Barron’s'],
];
// The study's target articles exist once only, so a participant can never open the same headline from two sources.
const TARGETS = ['Apex', 'Senate leaders', 'Central banks', 'Consumer sentiment'];
const POOL = SOURCES.flatMap((s) => s.headlines).filter((x) => !TARGETS.some((t) => x.title.startsWith(t)));
MORE.forEach(([name, short], i) => {
  SOURCES.push({
    name, short, logo: null,
    headlines: Array.from({ length: 15 }, (_, k) => ({ ...POOL[(i * 7 + k * 4) % POOL.length] })),
  });
});

// T1 version B target: the Financial Times' top headline.
SOURCES.find((s) => s.name === 'The Financial Times').headlines[0] = h('Consumer sentiment improves for a third straight month');

export const SOURCE_COUNTS = Array.from({ length: SOURCES.length }, (_, i) => i + 1);

// Concepts. `order` in the URL (?order=cabd) rotates how they are presented; participants only see "Option 1..4".
export const CONCEPTS = {
  a: { id: 'a', name: 'Shared selector', idea: 'One avatar strip above the columns; each column shows the source assigned to it. A source is never in both columns.' },
  c: { id: 'c', name: 'One feed + segmented control', idea: 'One merged feed, newest first; a segmented control filters by source.' },
  d: { id: 'd', name: 'Side by side + pager', idea: 'As many sources as fit side by side; a pager moves through the rest.' },
};

// URL slug of a source (its short name): ?list=wsj,reuters,nyt puts those sources first, in that order.
export const slugify = (text) => text.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const sourceSlug = (source) => slugify(source.short);
export const bySlug = (slug) => SOURCES.find((s) => sourceSlug(s) === slug);
export const articleSlug = (source, title) => `${sourceSlug(source)}/${slugify(title)}`.slice(0, 120);

// Key details for the "Compact" headline density: time stamp, word count, tags and the alert the article matched. Deterministic per title so every visit shows the same values.
const TOPICS = ['Central banks', 'Semiconductors', 'Energy', 'Trade policy', 'Retail', 'Banking', 'Technology', 'Commodities', 'Markets', 'Housing', 'Healthcare', 'Transport'];
const ALERTS = ['Chip makers', 'Macro watch', 'Energy transition', 'Retail and consumer', 'Banks and regulation'];
const seed = (title) => [...title].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7);
export function detailsFor(title) {
  if (title.startsWith('Apex Semiconductor')) return { time: '9:12 AM', words: 684, tags: ['Apex Semiconductor', 'Semiconductors'], alert: 'Chip makers' };
  const n = seed(title);
  const hour = 6 + (n % 12);
  return {
    time: `${((hour + 11) % 12) + 1}:${String((n >>> 3) % 60).padStart(2, '0')} ${hour < 12 ? 'AM' : 'PM'}`,
    words: 220 + (n % 1100),
    tags: [TOPICS[n % TOPICS.length], TOPICS[(n >>> 4) % TOPICS.length]].filter((t, i, a) => a.indexOf(t) === i),
    alert: ALERTS[(n >>> 2) % ALERTS.length],
  };
}
