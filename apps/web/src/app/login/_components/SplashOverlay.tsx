'use client';

import { useEffect, useState } from 'react';

import SplashScreen from '@/components/common/splash-screen';
import { ROUTES } from '@/consts/route';

const SPLASH_MIN_MS = 1500;

function SplashOverlay() {
  const [fadeDelayMs] = useState(() => Math.max(0, SPLASH_MIN_MS - performance.now()));
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    window.history.replaceState(null, '', ROUTES.LOGIN);
  }, []);

  if (!isVisible) return null;

  return (
    <div
      className="fixed inset-0 z-50 mx-auto max-w-120 animate-out duration-500 fade-out-0 fill-mode-forwards motion-reduce:hidden"
      style={{ animationDelay: `${fadeDelayMs}ms` }}
      onAnimationEnd={() => setIsVisible(false)}
    >
      <SplashScreen />
    </div>
  );
}

export default SplashOverlay;
