import React, { createContext, useContext, useState, useEffect } from 'react';

const RouterContext = createContext(null);

export function RouterProvider({ children }) {
  const [currentPath, setCurrentPath] = useState(
    () => window.location.pathname || '/'
  );

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname || '/');
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = (to, options = {}) => {
    if (to === currentPath) return;
    if (options.replace) {
      window.history.replaceState(null, '', to);
    } else {
      window.history.pushState(null, '', to);
    }
    setCurrentPath(to);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <RouterContext.Provider value={{ currentPath, navigate }}>
      {children}
    </RouterContext.Provider>
  );
}

export function useNavigate() {
  const context = useContext(RouterContext);
  if (!context) {
    throw new Error('useNavigate must be used within a RouterProvider');
  }
  return context.navigate;
}

export function useLocation() {
  const context = useContext(RouterContext);
  if (!context) {
    throw new Error('useLocation must be used within a RouterProvider');
  }
  return { pathname: context.currentPath };
}

export function Link({ to, children, className = '', activeClassName = 'active', onClick, ...props }) {
  const { currentPath, navigate } = useContext(RouterContext) || {};
  const isActive = currentPath === to;
  const combinedClasses = `${className} ${isActive ? activeClassName : ''}`.trim();

  const handleClick = (e) => {
    e.preventDefault();
    if (onClick) onClick(e);
    if (navigate) navigate(to);
  };

  return (
    <a href={to} className={combinedClasses} onClick={handleClick} {...props}>
      {children}
    </a>
  );
}

export function matchPath(pattern, pathname) {
  const patternSegments = pattern.split('/').filter(Boolean);
  const pathSegments = pathname.split('/').filter(Boolean);

  if (patternSegments.length !== pathSegments.length) {
    return null;
  }

  const params = {};
  for (let i = 0; i < patternSegments.length; i++) {
    const patternPart = patternSegments[i];
    const pathPart = pathSegments[i];

    if (patternPart.startsWith(':')) {
      const paramName = patternPart.slice(1);
      params[paramName] = decodeURIComponent(pathPart);
    } else if (patternPart !== pathPart) {
      return null;
    }
  }

  return { params };
}

export function useParams(routePattern) {
  const { pathname } = useLocation();
  if (!routePattern) return {};
  const match = matchPath(routePattern, pathname);
  return match ? match.params : {};
}

export default RouterContext;
