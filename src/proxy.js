import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { getDashboardRole } from '@/lib/authRedirect';

const redirectTo = (request, pathname, params = {}) => {
  const url = request.nextUrl.clone();
  url.pathname = pathname;
  url.search = '';

  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value);
  }

  return NextResponse.redirect(url);
};

export async function proxy(request) {
  const { pathname, search } = request.nextUrl;
  const session = await auth.api.getSession({
    headers: request.headers,
  });
  const user = session?.user;

  if (!user) {
    return redirectTo(request, '/login', {
      redirect: `${pathname}${search}`,
    });
  }

  if (user.isBlocked) {
    return redirectTo(request, '/unauthorized', { reason: 'blocked' });
  }

  const requiredRole = getDashboardRole(pathname);
  const currentRole = user.role || 'attendee';

  if (requiredRole && currentRole !== requiredRole) {
    return redirectTo(request, '/unauthorized');
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/dashboard/:path*'],
};
