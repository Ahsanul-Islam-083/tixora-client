export const DEFAULT_AUTH_REDIRECT = '/';

const AUTH_PATHS = new Set(['/login', '/register']);
const DASHBOARD_ROLES = ['attendee', 'organizer', 'admin'];

export const getAuthRole = (role) =>
  role === 'organizer' ? 'organizer' : 'attendee';

export const getDashboardPath = (role) => {
  if (role === 'organizer' || role === 'admin') {
    return `/dashboard/${role}`;
  }

  return '/dashboard/attendee';
};

export const getDashboardRole = (pathname) => {
  if (typeof pathname !== 'string') return null;

  return (
    DASHBOARD_ROLES.find(
      (role) =>
        pathname === `/dashboard/${role}` ||
        pathname.startsWith(`/dashboard/${role}/`)
    ) || null
  );
};

export const getSafeRedirect = (value, fallback = DEFAULT_AUTH_REDIRECT) => {
  if (typeof value !== 'string') return fallback;

  const redirectPath = value.trim();
  if (
    !redirectPath ||
    redirectPath.length > 2048 ||
    !redirectPath.startsWith('/') ||
    redirectPath.startsWith('//') ||
    redirectPath.includes('\\')
  ) {
    return fallback;
  }

  let decoded;
  try {
    decoded = decodeURIComponent(redirectPath);
  } catch {
    return fallback;
  }

  if (
    !decoded.startsWith('/') ||
    decoded.startsWith('//') ||
    decoded.includes('\\') ||
    /[\u0000-\u001f\u007f]/.test(decoded)
  ) {
    return fallback;
  }

  const pathname = decoded.split(/[?#]/, 1)[0];
  const normalizedPathname = pathname.replace(/\/+$/, '') || '/';
  if (AUTH_PATHS.has(normalizedPathname)) return fallback;

  return redirectPath;
};

export const buildAuthHref = (pathname, { redirect, role } = {}) => {
  const params = new URLSearchParams();
  const safeRedirect = getSafeRedirect(redirect, null);

  if (safeRedirect && safeRedirect !== DEFAULT_AUTH_REDIRECT) {
    params.set('redirect', safeRedirect);
  }
  if (getAuthRole(role) === 'organizer') {
    params.set('role', 'organizer');
  }

  const query = params.toString();
  return query ? `${pathname}?${query}` : pathname;
};
