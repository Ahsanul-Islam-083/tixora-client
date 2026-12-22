import { headers } from 'next/headers';
import { auth } from '@/lib/auth';

export const getTokenServer = async () => {
  try {
    const result = await auth.api.getToken({
      headers: await headers(),
    });

    return result?.token || null;
  } catch {
    return null;
  }
};
