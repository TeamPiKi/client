'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

import { ONBOARDING_KEY } from '@/consts/onboarding';
import { QUERY_ACTION } from '@/consts/queryAction';
import { ROUTES } from '@/consts/route';
import { hasSeenOnboarding } from '@/utils/onboarding';

type SplashRedirectProps = {
  isMember: boolean;
};

function SplashRedirect({ isMember }: SplashRedirectProps) {
  const router = useRouter();

  useEffect(() => {
    if (!isMember && !hasSeenOnboarding(ONBOARDING_KEY.INTRO)) {
      router.replace(ROUTES.ONBOARDING);
      return;
    }

    router.replace(`${ROUTES.LOGIN}?${QUERY_ACTION.KEY}=${QUERY_ACTION.VALUE.SPLASH}`);
  }, [isMember, router]);

  return null;
}

export default SplashRedirect;
