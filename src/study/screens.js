// Every screen of the study by URL (same list as the Figma section "Study screens – Saved Sources prototype (by URL)").
// Shown in the header GEAR menu while running locally (npm run dev) so a screen can be opened without typing the URL.
const L = '&list=wsj,reuters,guardian,le-monde,bloomberg,nyt';
export const SCREENS = [
  { group: 'Home versions', items: [
    ['Version A', `?only=a&size=wide&label=Version%20A${L}`],
    ['Version C', `?only=c&size=wide&label=Version%20C${L}`],
  ] },
  { group: 'Reorder, density', items: [
    ['Reorder – Arrows', '?only=a&size=wide&reorder=r3&list=wsj,reuters,nyt,guardian,bloomberg'],
    ['Reorder – Drag handle', '?only=a&size=wide&reorder=r2&list=wsj,reuters,nyt,guardian,bloomberg'],
    ['Order saved – Bloomberg', 'order-saved/bloomberg/?only=a&size=wide&reorder=r3&list=bloomberg,wsj,reuters,nyt,guardian&saved=1'],
    ['Density – More content', '?only=a&size=wide&density=lead&list=reuters,wsj,nyt,guardian,le-monde'],
    ['Density – Snippet', '?only=a&size=wide&density=snippet&list=reuters,wsj,nyt,guardian,le-monde'],
    ['Density – Compact', '?only=a&size=wide&density=compact&list=reuters,wsj,nyt,guardian,le-monde'],
  ] },
  { group: 'Landing pages', items: [
    ['Landing – Page 1 (1x1)', '?landing=1&sources=8&label=Page%201&list=wsj,reuters,nyt,guardian'],
    ['Landing – Page 2 (2x1)', '?landing=2&sources=8&label=Page%202&list=wsj,reuters,guardian,le-monde'],
    ['Landing – Page 3 (1x2)', '?landing=3&sources=8&label=Page%203&list=reuters,wsj,guardian,nyt'],
  ] },
  { group: 'Source pages', items: [
    ['Source – Reuters', 'source/reuters/'],
    ['Source – The Economist', 'source/economist/'],
    ['Source – The Associated Press', 'source/ap/'],
    ['Source – The Guardian', 'source/guardian/'],
    ['Source – The New York Times', 'source/nyt/'],
  ] },
  { group: 'Articles', items: [
    ['Article – NYT – Senate spending deal', 'article/nyt/senate-leaders-reach-tentative-deal-on-spending-bill-to-avert-a-shutdown/'],
    ['Article – FT – Consumer sentiment', 'article/ft/consumer-sentiment-improves-for-a-third-straight-month/'],
    ['Article – WSJ – Central banks', 'article/wsj/central-banks-signal-slower-pace-of-rate-cuts-as-inflation-proves-sticky/'],
    ['Article – Reuters – Apex Semiconductor', 'article/reuters/apex-semiconductor-posts-record-quarterly-earnings-as-data-center-demand-surges/'],
    ['Article – Guardian – Energy bill relief', 'article/guardian/uk-ministers-weigh-energy-bill-relief-this-winter/'],
    ['Article – Le Monde – French industry orders', 'article/le-monde/french-industry-orders-rebound-after-three-months-of-decline/'],
    ['Article – NYT – Hospital staffing', 'article/nyt/hospitals-face-a-new-wave-of-staffing-shortages-this-winter/'],
  ] },
];
