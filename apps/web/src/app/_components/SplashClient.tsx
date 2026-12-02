'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

import { ROUTES } from '@/consts/route';

import SplashLogo from '../_assets/splash-logo.gif';

const SPLASH_HOLD_MS = 2000;
const SPLASH_FADE_OUT_MS = 500;
const TEMP_DISABLE_NAVIGATION = true;

function SplashClient() {
  const router = useRouter();
  const [isFadingOut, setIsFadingOut] = useState(false);

  useEffect(() => {
    /** TEMP: 스플래시 확인용으로 로그인 이동 막음 */
    if (TEMP_DISABLE_NAVIGATION) return;

    router.prefetch(ROUTES.LOGIN);

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      router.replace(ROUTES.LOGIN);
      return;
    }

    let navigateTimeoutId = 0;
    const holdTimeoutId = window.setTimeout(() => {
      setIsFadingOut(true);
      navigateTimeoutId = window.setTimeout(() => router.replace(ROUTES.LOGIN), SPLASH_FADE_OUT_MS);
    }, SPLASH_HOLD_MS);

    return () => {
      window.clearTimeout(holdTimeoutId);
      window.clearTimeout(navigateTimeoutId);
    };
  }, [router]);

  return (
    <main
      className="relative overflow-hidden transition-opacity ease-in-out"
      /** FOUC 방지하기 위해 인라인 스타일로 적용 */
      style={{
        height: '100dvh',
        width: '100%',
        backgroundColor: '#1C1D1F',
        opacity: isFadingOut ? 0 : 1,
        transitionDuration: `${SPLASH_FADE_OUT_MS}ms`,
      }}
    >
      <div className="absolute inset-x-8 top-[calc(50%-27px)] mx-auto aspect-square w-1/2 -translate-y-1/2">
        <Image
          src={SplashLogo}
          alt="PiKi"
          fill
          sizes="50vw"
          className="object-cover"
          preload
          unoptimized
        />
      </div>
    </main>
  );
}

export default SplashClient;
