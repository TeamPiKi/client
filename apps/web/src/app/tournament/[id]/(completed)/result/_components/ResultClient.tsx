'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

import { ChevronForwardIconFill, DownloadIconFill, UploadIconFill } from '@/assets/icons';
import BottomCta from '@/components/bottom-cta';
import Button from '@/components/button';
import LoginRequired from '@/components/common/login-required';
import { LOGIN_REQUIRED_TITLE } from '@/components/common/login-required/loginRequired.const';
import { Header } from '@/components/header';
import { ANALYTICS_EVENT } from '@/consts/analytics';
import { GUEST_BLOCK_LOCATION } from '@/consts/guestBlockLocation';
import { LOGIN_SOURCE } from '@/consts/loginSource';
import { ROUTES } from '@/consts/route';
import { TOURNAMENT_STATUS } from '@/consts/tournament';
import { Z_INDEX } from '@/consts/zIndex';
import { logAnalyticsEvent } from '@/utils/analytics';
import { getLoginPath } from '@/utils/loginRedirect';

import GuestSignupBanner from '../../../../_common/_components/GuestSignupBanner';
import { useGetTournament } from '../../../_common/_hooks/useGetTournament';
import ReceiptPaper from '../../_common/_components/ReceiptPaper';
import GiveawayBanner from './GiveawayBanner';
import ReceiptDrawMachine from './ReceiptDrawMachine';
import GroupResultEntryCard from './group-result-entry-card/GroupResultEntryCard';
import PlateShareDialog from './plate-share-dialog/PlateShareDialog';
import ReceiptShareDialog from './receipt-share-dialog/ReceiptShareDialog';

type ResultClientProps = {
  tournamentId: number;
  isGuest?: boolean;
  /** 서버가 UA 로 판정한 앱 여부 — hydration 전에도 앱 전용 UI 를 그리기 위해 받는다 */
  isApp?: boolean;
};

function ResultClient({ tournamentId, isGuest = false, isApp = false }: ResultClientProps) {
  const router = useRouter();
  const { tournamentData } = useGetTournament(tournamentId);
  const [date] = useState(() => new Date());
  const [isShareDialogOpen, setIsShareDialogOpen] = useState(false);
  const [isReceiptShareDialogOpen, setIsReceiptShareDialogOpen] = useState(false);
  const [isLoginRequiredOpen, setIsLoginRequiredOpen] = useState(false);

  // RSC에서 status 검사를 하지만, 클라에서 status가 바뀐 경우 방어
  useEffect(() => {
    if (tournamentData.status === TOURNAMENT_STATUS.COMPLETED) return;
    router.replace(ROUTES.TOURNAMENT_MATCH(tournamentId));
  }, [tournamentData.status, router, tournamentId]);

  // 결과 화면 진입 시 GA4 result_view 이벤트 — 결과 조회율 측정용.
  // 같은 인스턴스가 다른 tournamentId 로 재사용되더라도 ID 별로 정확히 1회만 로깅한다.
  const loggedCompleteForRef = useRef<number | null>(null);
  useEffect(() => {
    if (tournamentData.status !== TOURNAMENT_STATUS.COMPLETED) return;
    if (loggedCompleteForRef.current === tournamentId) return;
    loggedCompleteForRef.current = tournamentId;
    logAnalyticsEvent(ANALYTICS_EVENT.RESULT_VIEW, { tournament_id: tournamentId });
  }, [tournamentData.status, tournamentId]);

  if (tournamentData.status !== TOURNAMENT_STATUS.COMPLETED) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-bg-layer-basement pt-padding-top">
        <p className="body-1-medium text-text-neutral-tertiary">결과를 불러오는 중...</p>
      </main>
    );
  }

  const tournamentName = tournamentData.name;
  const result = tournamentData.completed.result;
  // 플레이 링크 공유는 소유자만 가능
  const canSharePlayLink = tournamentData.isOwner;

  const handleSharePlayLink = () => {
    setIsShareDialogOpen(true);
  };

  const handleReceiptSaveClick = () => {
    if (isGuest) {
      setIsLoginRequiredOpen(true);
      return;
    }
    setIsReceiptShareDialogOpen(true);
  };

  return (
    <main className="flex min-h-dvh flex-col overflow-x-hidden bg-bg-layer-basement pt-padding-top pb-46">
      <Header center="토너먼트 결과" centerClassName="heading-1-bold" />

      <div className="mx-auto mt-4 flex min-h-0 w-full max-w-120 flex-1 flex-col gap-3">
        <ReceiptDrawMachine>
          <ReceiptPaper
            tournamentId={tournamentId}
            tournamentName={tournamentName}
            result={result}
            date={date}
          />
        </ReceiptDrawMachine>

        <GiveawayBanner tournamentId={tournamentId} isGuest={isGuest} isApp={isApp} />

        {isGuest && (
          <div className="mx-5 mt-[49px] [[data-giveaway-banner]+&]:mt-0">
            <GuestSignupBanner
              loginHref={getLoginPath(ROUTES.HOME)}
              location={LOGIN_SOURCE.RESULT}
            />
          </div>
        )}

        {/* 전체 결과 보기 — 소셜 토너먼트면 주최자·참여자·게스트 모두에게 항상 노출 */}
        {/* URL은 현재 토너먼트 ID로 설정 - sourceTournament 이동은 그룹 결과 페이지 내부에서 처리 */}
        {tournamentData.completed.isGroupTournament && (
          <div className="mx-5">
            <GroupResultEntryCard tournamentId={tournamentId} />
          </div>
        )}
      </div>

      <BottomCta hasGradient height="tall" className="flex-col items-stretch gap-6.5 pb-[30px]">
        <div className="flex gap-3">
          <Button
            variant="secondary"
            size="lg"
            icon="leading"
            leadingIcon={<DownloadIconFill aria-hidden className="size-5" />}
            onClick={handleReceiptSaveClick}
            className="flex-1 border-gray-75 bg-gray-75 text-text-neutral-secondary"
          >
            영수증 저장
          </Button>
          {canSharePlayLink && (
            <Button
              variant="primary"
              size="lg"
              icon="leading"
              leadingIcon={<UploadIconFill aria-hidden className="size-5" />}
              onClick={handleSharePlayLink}
              className="flex-1"
            >
              토너먼트 공유
            </Button>
          )}
        </div>

        <Link
          href={ROUTES.HOME}
          className="flex items-center justify-center gap-0.5 body-1-medium text-text-neutral-secondary"
        >
          홈으로 가기
          <ChevronForwardIconFill aria-hidden className="size-4" />
        </Link>
      </BottomCta>

      {isLoginRequiredOpen && (
        <div className="fixed inset-0 mx-auto max-w-120" style={{ zIndex: Z_INDEX.DIALOG }}>
          <LoginRequired
            title={LOGIN_REQUIRED_TITLE.RECEIPT_SAVE}
            redirectPath={ROUTES.TOURNAMENT_RESULT(tournamentId)}
            location={GUEST_BLOCK_LOCATION.RECEIPT_SAVE}
            onGoBack={() => setIsLoginRequiredOpen(false)}
          />
        </div>
      )}

      <PlateShareDialog
        open={isShareDialogOpen}
        onOpenChange={setIsShareDialogOpen}
        tournamentId={tournamentId}
      />

      <ReceiptShareDialog
        open={isReceiptShareDialogOpen}
        onOpenChange={setIsReceiptShareDialogOpen}
        tournamentId={tournamentId}
        tournamentName={tournamentName}
        result={result}
        date={date}
        isApp={isApp}
      />
    </main>
  );
}

export default ResultClient;
