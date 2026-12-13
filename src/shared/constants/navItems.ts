import {
  IconMessageQuestion,
  IconSearch,
  IconUpload,
  type Icon,
} from '@tabler/icons-react';
import { ROUTES } from './routes';

/** A parent may have no url; a leaf must have one. */
export interface NavItem {
  label: string;
  url?: string;
  /** Top-level items need one, since the collapsed sidebar shows only icons. */
  icon?: Icon;
  children?: NavItem[];
}

/** Sidebar links. Nested to any depth through `children`. */
export const NAV_ITEMS: NavItem[] = [
  { label: 'Ask', url: ROUTES.ask, icon: IconMessageQuestion },
  { label: 'Search', url: ROUTES.search, icon: IconSearch },
  { label: 'Documents', url: ROUTES.documents, icon: IconUpload },
];
