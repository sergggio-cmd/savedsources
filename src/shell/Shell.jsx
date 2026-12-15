import { useEffect, useLayoutEffect, useState } from 'react';
import AppContainer from '@newscorp-djcs/index-comp-djplus-container/presentation/AppContainer';
import Notifications from '@newscorp-djcs/index-comp-djplus-container/presentation/Notifications';

// Kit-owned: the DJ+ container, hash routing and nav rendering. Edit src/prototype.config.jsx instead.

const buildMenuList = (menu, pages, view) =>
  menu.map((entry, i) => {
    if (entry.title) return { id: `title-${i}`, label: entry.title, isTitle: true };
    if (!entry.page) return entry;
    const { label, icon } = pages[entry.page];
    return { id: entry.page, label, icon, route: `#${entry.page}`, ariaCurrent: view === entry.page ? 'page' : undefined };
  });

// The container hardcodes the copyright line of its footer. The study runs with outside participants, so the brand is swapped for the neutral one.
const NEUTRAL_COPYRIGHT = '\u00A9 2026 BRAND, Inc.\u00A0';
const neutralizeFooter = () => {
  const span = document.querySelector('footer[role="contentinfo"] small > span:first-child');
  if (span && span.textContent !== NEUTRAL_COPYRIGHT) span.textContent = NEUTRAL_COPYRIGHT;
};

export default function Shell({ pages, menu, header, footerLinks, businessUnit }) {
  const defaultView = Object.keys(pages)[0];
  const getView = () => {
    const hash = window.location.hash.slice(1);
    return pages[hash] ? hash : defaultView;
  };
  const [view, setView] = useState(getView);
  useEffect(() => {
    const onHashChange = () => setView(getView());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const getSearchData = async (query) => {
    const results = header.searchCatalog
      .filter((name) => name.toLowerCase().includes(query.toLowerCase()))
      .map((name) => ({ id: name, name }));
    return [{ type: 'default', title: 'Suggestions', results }];
  };

  useLayoutEffect(() => {
    neutralizeFooter();
    const observer = new MutationObserver(neutralizeFooter);
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });
    return () => observer.disconnect();
  }, []);

  const { surface, Content } = pages[view];

  return (
    <AppContainer
      headerProps={{
        logo: { href: '/', ...header.logo },
        search: {
          getData: getSearchData,
          onSelect: (item) => console.log('Selected:', item),
          delay: 300,
          placeholder: header.searchPlaceholder,
          resultsAnnouncementFormatter: (count) =>
            `${count} result${count !== 1 ? 's' : ''} displayed`,
        },
        products: { menuData: header.products },
        settings: { menuData: header.settings },
        helpSupport: { menuData: header.helpSupport },
        notifications: { ariaLabel: 'Notifications' },
      }}
      navProps={{ businessUnit, menuList: buildMenuList(menu, pages, view) }}
      footerProps={{ aFooterLinks: footerLinks }}
    >
      <div className="canvas" data-surface={surface}>
        <Content />
      </div>
      {/* Mounting Notifications is what makes the header bell appear. */}
      <Notifications title="Notifications" />
    </AppContainer>
  );
}
