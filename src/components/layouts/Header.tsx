import { useEffect } from 'react';
import { Link, useLocation } from 'react-router';
import { 
    getShowInNavigationRoutes, 
    isNavPathActive,
    type RouteWithFullPath,
} from '../../router-utils';

import Logo from '../ui/Logo';

function NavLink({ item, pathname }: { item: RouteWithFullPath; pathname: string }) {
  const active = isNavPathActive(item.fullPath, pathname);

  return (
      <Link to={item.fullPath} className={
              active
              ? 'font-semibold text-gray-900'
              : 'text-gray-600 hover:text-gray-900'
          }>{item?.handle?.label}</Link>
  );
}

function Header() {
  const { pathname } = useLocation();
  const navTree = getShowInNavigationRoutes();

  useEffect(() => {
    console.log('navTree ===> ', navTree);
  }, [navTree]);

  return (
    <header className="site-header">
      <button className="logo-button">
        <Logo />
      </button>
      <nav className="nav" aria-label="주요 메뉴">
        {navTree.map((item) => (
          <NavLink key={item.fullPath} item={item} pathname={pathname} />
        ))}
        <Link to="/jobs/apply" className="button button-dark nav-apply">
          지원하기 <span>↗</span>
        </Link>
      </nav>
      <button
        className="menu-button"
        aria-label="메뉴 열기"
      >
        <span />
        <span />
      </button>
    </header>
  );
}

export default Header;