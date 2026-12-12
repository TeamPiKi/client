'use client';

import Image from 'next/image';
import Link from 'next/link';
import { type CSSProperties, useState } from 'react';
import { toast } from 'sonner';

import GuestLoginSheet from '@/components/common/guest-login-sheet';
import { GUEST_LOGIN_SHEET_COPY } from '@/components/common/guest-login-sheet/guestLoginSheet.const';
import { GUEST_BLOCK_LOCATION } from '@/consts/guestBlockLocation';
import { ROUTES } from '@/consts/route';

import { useGetMyGiveawayEntry } from '../../_common/_hooks/useGetMyGiveawayEntry';
import bannerImage from '../_assets/giveaway-banner.png';
import { LARGE_SNOW_FLAKES, SMALL_SNOW_FLAKES } from '../_consts/giveawaySnow';
import AppContinueSheet from './AppContinueSheet';
import './GiveawayBanner.css';

type GiveawayBannerProps = {
  tournamentId: number;
  isGuest: boolean;
  isApp: boolean;
};

function GiveawayBanner({ tournamentId, isGuest, isApp }: GiveawayBannerProps) {
  const { myGiveawayEntryData } = useGetMyGiveawayEntry();
  const [isLoginSheetOpen, setIsLoginSheetOpen] = useState(false);
  const [isAppSheetOpen, setIsAppSheetOpen] = useState(false);

  if (!myGiveawayEntryData || myGiveawayEntryData.closed) return null;

  const isEntered = myGiveawayEntryData.entered;
  const bannerClassName =
    'relative flex h-20.5 w-full cursor-pointer items-center overflow-hidden rounded-xl bg-gray-50 text-left';

  const bannerContent = (
    <>
      <Image src={bannerImage} alt="" fill sizes="362px" className="object-cover object-right" />
      <span aria-hidden className="absolute inset-0 opacity-90">
        {SMALL_SNOW_FLAKES.map(({ left, size, duration, delay, drift }, index) => (
          <span
            key={index}
            className="giveaway-snow-flake"
            style={
              {
                left: `${left}%`,
                width: size,
                height: size,
                animationDuration: `${duration}s`,
                animationDelay: `${delay}s`,
                '--snow-drift': `${drift}px`,
              } as CSSProperties
            }
          />
        ))}
      </span>
      <span className="relative flex flex-col gap-0.75 pl-6.5 text-text-neutral-inverse">
        <span className="body-1-semibold">
          {isEntered ? '이벤트 응모가 완료됐어요!' : '1위 상품, 선물 받을 기회가 있어요'}
        </span>
        <span className="caption-1-regular">
          {isEntered
            ? '당첨자는 12월 25일(금)에 발표돼요.'
            : '영수증을 스토리에 올리고 응모해 보세요.'}
        </span>
      </span>
      <span aria-hidden className="relative ml-2 flex-1 self-stretch opacity-90">
        {LARGE_SNOW_FLAKES.map(({ left, size, duration, delay, drift }, index) => (
          <span
            key={index}
            className="giveaway-snow-flake"
            style={
              {
                left: `${left}%`,
                width: size,
                height: size,
                animationDuration: `${duration}s`,
                animationDelay: `${delay}s`,
                '--snow-drift': `${drift}px`,
              } as CSSProperties
            }
          />
        ))}
      </span>
    </>
  );

  return (
    <div data-giveaway-banner className="mx-5 mt-3">
      {isEntered && (
        <button
          type="button"
          onClick={() => toast.info('이미 참여한 이벤트예요.')}
          className={bannerClassName}
        >
          {bannerContent}
        </button>
      )}

      {!isEntered && !isApp && (
        <>
          <button type="button" onClick={() => setIsAppSheetOpen(true)} className={bannerClassName}>
            {bannerContent}
          </button>
          <AppContinueSheet
            open={isAppSheetOpen}
            onOpenChange={setIsAppSheetOpen}
            target={ROUTES.TOURNAMENT_GIVEAWAY(tournamentId)}
          />
        </>
      )}

      {!isEntered && isApp && isGuest && (
        <>
          <button
            type="button"
            onClick={() => setIsLoginSheetOpen(true)}
            className={bannerClassName}
          >
            {bannerContent}
          </button>
          <GuestLoginSheet
            open={isLoginSheetOpen}
            onOpenChange={setIsLoginSheetOpen}
            redirectPath={ROUTES.TOURNAMENT_GIVEAWAY(tournamentId)}
            location={GUEST_BLOCK_LOCATION.GIVEAWAY_BANNER}
            copy={GUEST_LOGIN_SHEET_COPY.GIVEAWAY}
          />
        </>
      )}

      {!isEntered && isApp && !isGuest && (
        <Link href={ROUTES.TOURNAMENT_GIVEAWAY(tournamentId)} className={bannerClassName}>
          {bannerContent}
        </Link>
      )}
    </div>
  );
}

export default GiveawayBanner;
