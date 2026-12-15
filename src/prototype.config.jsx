import { Article, SquaresFour } from '@phosphor-icons/react';
import { factivaMenu } from './factivaNav.jsx';
import StudyPage from './study/StudyPage.jsx';
import { SCREENS } from './study/screens.js';
import './study/study.css';

// The study is presented with the left menu hidden (the modules are 924 px wide and need the room).
// The container reads this sessionStorage key to hydrate, and only when unset, so if the user opens the menu later their choice sticks for the session.
if (typeof window !== 'undefined' && sessionStorage.getItem('djp-container-side-nav-open') === null) {
  sessionStorage.setItem('djp-container-side-nav-open', 'false');
}

// This file is yours: change the side menu, the pages and the header menus to mimic your product.
// The shell (src/shell/) renders whatever is described here, so kit updates won't touch this file.

// The container forces bold/16px on nav icons; wrap icons so they render Regular/20px.
const navIcon = (Icon) => (props) => <Icon {...props} weight="regular" size={20} />;

// Pages, one per nav button. `surface` picks the canvas background: 'background' | 'foreground'.
// `Content` is a component rendered on the canvas: build your prototype there.
export const pages = {
  dashboard: { label: 'Dashboard', icon: navIcon(SquaresFour), surface: 'background', Content: StudyPage },
  editorial: { label: 'Editorial', icon: navIcon(Article), surface: 'foreground', Content: () => null },
};

// Side menu, in order. Entries are one of:
//   { title: 'Section header' }            a section header
//   { page: 'dashboard' }                  a button that opens a page from `pages`
//   { id, label, icon, onClick }           a plain button/link with your own behavior (not a page)
export const menu = [...factivaMenu];

export const businessUnit = 'factiva';

export const footerLinks = [
  { nId: 0, sName: 'Terms of Use', sHref: '/terms' },
  { nId: 1, sName: 'Privacy Notice', sHref: '/privacy' },
];

const log = (label) => () => console.log(`${label} clicked`);

// Neutral "BRAND" wordmark instead of the original brand logo (the study is run with outside participants). Light and dark variants.
const brandLogo = (fill) => `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="36" viewBox="0 0 160 36"><text x="0" y="33" font-family="Helvetica, Arial, sans-serif" font-size="40" font-weight="800" fill="${fill}" textLength="160" lengthAdjust="spacing">BRAND</text></svg>`,
)}`;

export const header = {
  logo: { src: brandLogo('#000000'), srcDark: brandLogo('#ffffff'), alt: 'BRAND' },
  products: [
    {
      id: 'your-apps',
      title: 'Your Apps',
      items: [
        { id: 'news', label: 'News', onClick: log('News') },
        { id: 'research', label: 'Research', onClick: log('Research') },
      ],
    },
  ],
  settings: [
    {
      id: 'quick-settings',
      title: 'Quick Settings',
      items: [{ id: 'profile', label: 'Profile Settings', onClick: log('Profile') }],
    },
    // Local only (npm run dev): every screen of the study by URL.
    ...(import.meta.env.DEV
      ? SCREENS.map(({ group, items }) => ({
          id: `screens-${group}`,
          title: `Study screens – ${group}`,
          items: items.map(([label, path]) => ({
            id: `${group}-${label}`,
            label,
            onClick: () => window.location.assign(`${import.meta.env.BASE_URL}${path}`),
          })),
        }))
      : []),
  ],
  helpSupport: [
    {
      id: 'help-support',
      title: '',
      items: [
        { id: 'customer-support', label: 'Customer Support', onClick: log('Support') },
        { id: 'user-guide', label: 'User Guide', onClick: log('User Guide') },
      ],
    },
  ],
  searchPlaceholder: 'Search articles, companies, topics...',
  // Placeholder search backend: filters a static list into the sectioned shape Header expects.
  searchCatalog: ['Apple Inc.', 'Federal Reserve', 'Inflation outlook', 'Tesla earnings', 'Oil prices'],
};
