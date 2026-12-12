'use client';

import { useState } from 'react';

import BottomCta from '@/components/bottom-cta';
import Button from '@/components/button';
import GuestLoginSheet from '@/components/common/guest-login-sheet';
import { GUEST_LOGIN_SHEET_COPY } from '@/components/common/guest-login-sheet/guestLoginSheet.const';
import { GUEST_BLOCK_LOCATION } from '@/consts/guestBlockLocation';
import { useGetMe } from '@/hooks/useGetMe';

type SaveToMyWishCtaProps = {
  isInMyWish: boolean;
  isPending: boolean;
  onSave: () => void;
  /** 게스트가 로그인 후 돌아올 경로 */
  redirectPath: string;
};

/** 상세 하단 [내 위시로 담기] — 게스트는 로그인 시트, 회원은 onSave */
function SaveToMyWishCta({ isInMyWish, isPending, onSave, redirectPath }: SaveToMyWishCtaProps) {
  const { userData } = useGetMe();
  const [isLoginSheetOpen, setIsLoginSheetOpen] = useState(false);

  const handleClick = () => {
    if (userData.identityType === 'GUEST') {
      setIsLoginSheetOpen(true);
      return;
    }

    onSave();
  };

  return (
    <>
      <BottomCta hasGradient>
        <Button size="lg" disabled={isInMyWish} isLoading={isPending} onClick={handleClick}>
          {isInMyWish ? '이미 담은 위시예요' : '내 위시로 담기'}
        </Button>
      </BottomCta>

      <GuestLoginSheet
        open={isLoginSheetOpen}
        onOpenChange={setIsLoginSheetOpen}
        redirectPath={redirectPath}
        copy={GUEST_LOGIN_SHEET_COPY.EXPLORE_SAVE}
        location={GUEST_BLOCK_LOCATION.EXPLORE_WISH_SAVE}
      />
    </>
  );
}

export default SaveToMyWishCta;
