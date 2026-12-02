'use client';

import { useEffect } from 'react';

import SplashScreen from '@/components/common/splash-screen';
import { ROUTES } from '@/consts/route';

function SplashOverlay() {
  useEffect(() => {
    window.history.replaceState(null, '', ROUTES.LOGIN);
  }, []);

  return (
    <SplashScreen className="pointer-events-none fixed inset-0 z-50 mx-auto max-w-120 animate-out duration-500 fade-out-0 fill-mode-forwards motion-reduce:hidden" />
  );
}

export default SplashOverlay;
