import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

interface RouterContextValue {
  path: string;
  search: string;
  navigate: (to: string) => void;
}

const RouterContext = createContext<RouterContextValue>({
  path: '/',
  search: '',
  navigate: () => {},
});

function parseHash(): { path: string; search: string } {
  const raw = window.location.hash.replace(/^#/, '') || '/';
  const [pathPart, searchPart = ''] = raw.split('?');
  const normalized = pathPart.startsWith('/') ? pathPart : `/${pathPart}`;
  return { path: normalized, search: searchPart };
}

export function RouterProvider({ children }: { children: React.ReactNode }) {
  const [loc, setLoc] = useState(() => parseHash());

  useEffect(() => {
    const onHashChange = () => {
      setLoc(parseHash());
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = (to: string) => {
    const target = to.startsWith('/') ? to : `/${to}`;
    window.location.hash = `#${target}`;
    setLoc(parseHash());
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const value = useMemo(() => ({ path: loc.path, search: loc.search, navigate }), [loc]);

  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>;
}

export function useRouter() {
  return useContext(RouterContext);
}

export function Link({
  to,
  className,
  children,
  onClick,
  ariaCurrent,
  ariaLabel,
}: {
  to: string;
  className?: string;
  children: React.ReactNode;
  onClick?: (e: React.MouseEvent<HTMLAnchorElement>) => void;
  ariaCurrent?: 'page' | 'step' | 'location' | 'date' | 'time' | true | false;
  ariaLabel?: string;
}) {
  const { navigate } = useRouter();
  return (
    <a
      href={`#${to}`}
      aria-current={ariaCurrent}
      aria-label={ariaLabel}
      className={className}
      onClick={(e) => {
        if (onClick) onClick(e);
        if (!e.defaultPrevented && !e.metaKey && !e.ctrlKey && !e.shiftKey) {
          e.preventDefault();
          navigate(to);
        }
      }}
    >
      {children}
    </a>
  );
}
