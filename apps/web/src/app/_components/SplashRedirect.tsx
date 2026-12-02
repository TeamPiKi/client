'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

import { QUERY_ACTION } from '@/consts/queryAction';
import { ROUTES } from '@/consts/route';

const SPLASH_HOLD_MS = 2000;

function SplashRedirect() {
  const router = useRouter();

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const timeoutId = window.setTimeout(
      () => router.replace(`${ROUTES.LOGIN}?${QUERY_ACTION.KEY}=${QUERY_ACTION.VALUE.SPLASH}`),
      prefersReducedMotion ? 0 : SPLASH_HOLD_MS
    );

    return () => window.clearTimeout(timeoutId);
  }, [router]);

  return null;
}

export default SplashRedirect;
