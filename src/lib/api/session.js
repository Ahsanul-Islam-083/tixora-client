import { auth } from '@/lib/auth';
import { buildAuthHref, getDashboardPath } from '@/lib/authRedirect';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';

export const getUser = async () => {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  return session?.user || null;
};

export const roleValidator = async (role, options = {}) => {
  const user = await getUser();

  if (!user) {
    return redirect(
      buildAuthHref('/login', {
        redirect: options.redirectTo || getDashboardPath(role),
      })
    );
  }

  if (user.isBlocked) {
    return redirect('/unauthorized?reason=blocked');
  }

  const currentRole = user.role || 'attendee';
  if (currentRole !== role) {
    return redirect('/unauthorized');
  }

  return user;
};
