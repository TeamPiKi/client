'use client';

import { APP_STORE_URL } from '@piki/core';

import Button from '@/components/button';
import Basket from '@/components/common/basket';
import { Drawer, DrawerContent, DrawerDescription, DrawerTitle } from '@/components/drawer';
import { buildAndroidAppOpenUrl, buildAndroidStoreUrl, buildAppSchemeUrl } from '@/utils/deepLink';
import { getLandingEnv } from '@/utils/landingEnv';

const STORE_FALLBACK_DELAY_MS = 1500;

type AppContinueSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  target: string;
};

function AppContinueSheet({ open, onOpenChange, target }: AppContinueSheetProps) {
  const handleContinueClick = () => {
    const { platform } = getLandingEnv(navigator.userAgent);

    if (platform === 'android') {
      window.location.href = buildAndroidAppOpenUrl({
        origin: window.location.origin,
        target,
        fallbackUrl: buildAndroidStoreUrl(null),
      });
      return;
    }

    if (platform === 'desktop') {
      window.location.href = APP_STORE_URL.IOS;
      return;
    }

    window.location.href = buildAppSchemeUrl(target);
    setTimeout(() => {
      if (document.visibilityState === 'visible') window.location.href = APP_STORE_URL.IOS;
    }, STORE_FALLBACK_DELAY_MS);
  };

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        <div className="flex flex-col items-center gap-3 pt-3 pb-4">
          <div className="flex flex-col items-center gap-1 text-center">
            <DrawerTitle className="heading-2-semibold text-text-neutral-primary">
              이벤트 응모는 앱에서 가능해요
            </DrawerTitle>
            <DrawerDescription className="body-2-medium text-text-neutral-secondary">
              피키 앱에서 이어서 응모해 주세요
            </DrawerDescription>
          </div>
          <Basket type="heart" className="size-20" />
        </div>
        <Button size="lg" onClick={handleContinueClick}>
          앱에서 이어하기
        </Button>
      </DrawerContent>
    </Drawer>
  );
}

export default AppContinueSheet;
