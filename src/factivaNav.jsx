import { ContentTag } from '@newscorp-djcs/index-ds-core';
import {
  House, MagnifyingGlass, Bell, BookmarkSimple, Star, StarFour, Files, Newspaper,
  ChartLine, UserCircleGear, CreditCard, ChatCenteredDots, CaretDown,
} from '@phosphor-icons/react';
import styles from './factivaNav.module.css';

// Factiva left navigation (Figma "Frame - Left Navigation", node 3045:111236).
// Items are flat entries of the kit's side nav; the label is JSX so it can carry the DEFAULT counter and the caret.
// The container forces bold/16px on nav icons, so wrap them to render Regular/16px like the design.
const icon = (Icon) => (props) => <Icon {...props} weight="regular" size={16} />;

const item = (id, label, Icon, { tag, caret, active } = {}) => ({
  id,
  label: (
    <span className={styles.row}>
      <span className={styles.label}>{label}</span>
      {tag && <ContentTag text="DEFAULT" />}
      {caret && <CaretDown size={16} weight="regular" aria-hidden />}
    </span>
  ),
  icon: icon(Icon),
  ariaCurrent: active ? 'page' : undefined,
  onClick: () => console.log(`${label} clicked`),
});

export const factivaMenu = [
  item('home', 'Home', House),
  item('search-builder', 'Search Builder', MagnifyingGlass),
  item('alerts', 'Alerts', Bell),
  item('saved', 'Saved', BookmarkSimple),
  item('interests', 'Interests', Star, { tag: true, caret: true }),
  item('deeper-analysis', 'Deeper Analysis', StarFour),
  item('smart-reports', 'Smart Reports', Files, { tag: true, caret: true }),
  item('newsletters', 'Newsletters', Newspaper, { caret: true }),
  item('companies-markets', 'Companies/Markets', ChartLine, { caret: true }),
  item('administration', 'Administration', UserCircleGear, { caret: true }),
  item('client-billing', 'Client Billing', CreditCard),
  item('feedback', 'Feedback', ChatCenteredDots),
];
