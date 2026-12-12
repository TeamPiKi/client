'use client';

import { useState } from 'react';

import BottomCta from '@/components/bottom-cta';
import Button from '@/components/button';
import CreateTournamentDialogContent from '@/components/common/create-tournament-dialog';
import LoginRequired from '@/components/common/login-required';
import { LOGIN_REQUIRED_TITLE } from '@/components/common/login-required/loginRequired.const';
import { Dialog, DialogTrigger } from '@/components/dialog';
import { GUEST_BLOCK_LOCATION } from '@/consts/guestBlockLocation';
import { ROUTES } from '@/consts/route';
import { Z_INDEX } from '@/consts/zIndex';

type PlayTournamentCtaProps = {
  isGuest: boolean;
  isClosed: boolean;
};

function PlayTournamentCta({ isGuest, isClosed }: PlayTournamentCtaProps) {
  const [isLoginRequiredOpen, setIsLoginRequiredOpen] = useState(false);

  if (isLoginRequiredOpen) {
    return (
      <div className="fixed inset-0" style={{ zIndex: Z_INDEX.LOGIN_REQUIRED_OVERLAY }}>
        <LoginRequired
          title={LOGIN_REQUIRED_TITLE.TOURNAMENT_CREATE}
          redirectPath={ROUTES.CHRISTMAS_EVENT}
          location={GUEST_BLOCK_LOCATION.CHRISTMAS_EVENT_PLAY}
          onGoBack={() => setIsLoginRequiredOpen(false)}
        />
      </div>
    );
  }

  return (
    <BottomCta className="bg-bg-layer-default">
      {isClosed && (
        <Button size="lg" disabled>
          종료된 이벤트예요
        </Button>
      )}

      {!isClosed && isGuest && (
        <Button size="lg" onClick={() => setIsLoginRequiredOpen(true)}>
          토너먼트 플레이하기
        </Button>
      )}

      {!isClosed && !isGuest && (
        <Dialog>
          <DialogTrigger asChild>
            <Button size="lg">토너먼트 플레이하기</Button>
          </DialogTrigger>
          <CreateTournamentDialogContent />
        </Dialog>
      )}
    </BottomCta>
  );
}

export default PlayTournamentCta;
