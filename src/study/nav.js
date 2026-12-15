// Every outcome of a task is a real page with its own path, so Maze can use it as a page in the success path of a website task (Maze: PATH_BASED needs at least 2 pages).
// Navigation is a full page load, so the Maze snippet registers each one.
//   article/<source>/<title>/     a headline was opened                   e.g. article/nyt/senate-leaders-reach-tentative-deal-on-spending-bill-to-avert-a-shutdown/
//   source/<source>/              "View More" / "See all" of one source    e.g. source/reuters/   (source/all/ from the merged feed)
//   order-saved/<source>/?...     the new order was saved; <source> is first, the module shows the new order   e.g. order-saved/bloomberg/
// In the build the app lives under /savedsources/ (vite base); `scripts/prerender.mjs` writes an index.html for each of these paths, so they also work when opened directly.
export const BASE = import.meta.env.BASE_URL;

export const routeOf = () => {
  const p = window.location.pathname;
  const rel = p.startsWith(BASE) ? p.slice(BASE.length) : p.replace(/^\//, '');
  const [kind, ...rest] = rel.split('/').filter(Boolean);
  return { kind, rest };
};

export const go = (path) => { window.location.assign(`${BASE}${path.replace(/^\/|\/$/g, '')}${path.replace(/^\/|\/$/g, '') ? '/' : ''}`); };

// Save in the reorder list: a new page whose URL carries the new order (`list=`), so the module shows it and the confirmation.
export const goSaved = (firstSlug, listSlugs) => {
  const q = new URLSearchParams(window.location.search);
  q.set('list', listSlugs.join(','));
  q.set('saved', '1');
  window.location.assign(`${BASE}order-saved/${firstSlug}/?${q.toString().replace(/%2C/g, ',')}`);
};
