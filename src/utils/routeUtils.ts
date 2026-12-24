export const VIEW_ROUTES: Record<string, string> = {
  home: "/",
  dashboard: "/dashboard",
  auth: "/auth",
  about: "/sobre",
  community: "/comunidade",
  courses: "/cursos",
  history: "/historico",
  certificates: "/certificados",
  payments: "/pagamentos",
  profile: "/perfil",
  admin: "/admin",
  terms: "/termos-de-uso",
  privacy: "/politica-de-privacidade",
};

export const ROUTE_VIEWS: Record<string, string> = Object.fromEntries(
  Object.entries(VIEW_ROUTES).map(([view, route]) => [route, view])
);

export function getRouteForView(view: string) {
  return VIEW_ROUTES[view] || "/";
}

export function getViewForPath(pathname: string) {
  const normalizedPath = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  return ROUTE_VIEWS[normalizedPath];
}

export function shouldRedirectToView(pathname: string, search: string) {
  if (pathname === "/auth/callback") return false;
  if (getViewForPath(pathname)) return false;
  if (search.includes("course=")) return false;
  return true;
}
