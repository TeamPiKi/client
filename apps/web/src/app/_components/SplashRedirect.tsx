'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

import { QUERY_ACTION } from '@/consts/queryAction';
import { ROUTES } from '@/consts/route';

function SplashRedirect() {
  const router = useRouter();

  useEffect(() => {
    router.replace(`${ROUTES.LOGIN}?${QUERY_ACTION.KEY}=${QUERY_ACTION.VALUE.SPLASH}`);
  }, [router]);

  return null;
}

export default SplashRedirect;
