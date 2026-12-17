import { NavLink } from './nav-link.model';

/** Menu principal, partagé par l'en-tête et le pied de page. L'admin n'y figure pas. */
export const NAV_LINKS: readonly NavLink[] = [
  { label: 'Home', path: '/' },
  { label: 'Articles', path: '/articles' },
  { label: 'About me', path: '/about' },
  { label: "How it's made", path: '/how-its-made' },
  { label: 'Behind the types', path: '/behind-the-types' },
  { label: 'Sources', path: '/sources' },
];
