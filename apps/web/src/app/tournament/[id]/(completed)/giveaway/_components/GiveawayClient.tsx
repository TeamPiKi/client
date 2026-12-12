'use client';

import { ERROR_CODE, getErrorMessageByCode } from '@piki/core';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

import { Header, HeaderIcon } from '@/components/header';
import { ROUTES } from '@/consts/route';
import { TOURNAMENT_STATUS } from '@/consts/tournament';
import { useBackWithFallback } from '@/hooks/useBackWithFallback';
import { cn } from '@/utils/cn';

import { useGetTournament } from '../../../_common/_hooks/useGetTournament';
import { useGetMyGiveawayEntry } from '../../_common/_hooks/useGetMyGiveawayEntry';
import type {
  GiveawayCaptureT,
  GiveawayStepT,
  PostGiveawayEntryResponseT,
} from '../_types/giveaway';
import CaptureUploadStep from './CaptureUploadStep';
import EntryComplete from './EntryComplete';
import EntryInfoStep from './EntryInfoStep';
import LeaveConfirmDialog from './LeaveConfirmDialog';
import StoryShareStep from './StoryShareStep';

type GiveawayClientProps = {
  tournamentId: number;
  isApp: boolean;
};

function GiveawayClient({ tournamentId, isApp }: GiveawayClientProps) {
  const router = useRouter();
  const backWithFallback = useBackWithFallback();

  const { tournamentData } = useGetTournament(tournamentId);
  const { myGiveawayEntryData, isMyGiveawayEntryError } = useGetMyGiveawayEntry();

  const [date] = useState(() => new Date());
  const [step, setStep] = useState<GiveawayStepT>(1);
  const [capture, setCapture] = useState<GiveawayCaptureT | null>(null);
  const [entry, setEntry] = useState<PostGiveawayEntryResponseT | null>(null);
  const [isLeaveDialogOpen, setIsLeaveDialogOpen] = useState(false);

  const isBlocked =
    !entry && !!myGiveawayEntryData && (myGiveawayEntryData.entered || myGiveawayEntryData.closed);

  useEffect(() => {
    if (!capture) return;
    return () => URL.revokeObjectURL(capture.previewUrl);
  }, [capture]);

  useEffect(() => {
    if (!isBlocked) return;
    toast.info(
      myGiveawayEntryData.entered
        ? '이미 참여한 이벤트예요.'
        : getErrorMessageByCode(ERROR_CODE.GIVEAWAY_CLOSED)
    );
    router.replace(ROUTES.TOURNAMENT_RESULT(tournamentId));
  }, [isBlocked, myGiveawayEntryData, router, tournamentId]);

  if (tournamentData.status !== TOURNAMENT_STATUS.COMPLETED) return null;
  if ((!myGiveawayEntryData && !isMyGiveawayEntryError) || isBlocked) return null;

  const handleBack = () => {
    if (entry) {
      backWithFallback(ROUTES.TOURNAMENT_RESULT(tournamentId));
      return;
    }
    if (step > 1) {
      setStep(prev => (prev - 1) as GiveawayStepT);
      return;
    }
    setIsLeaveDialogOpen(true);
  };

  return (
    <main
      className={cn(
        'flex h-dvh flex-col pt-padding-top pb-25',
        entry ? 'bg-bg-layer-basement' : 'bg-bg-layer-default'
      )}
    >
      <div className="px-5">
        <Header
          left={<HeaderIcon name="BACK" onClick={handleBack} />}
          center={<h1 className="heading-1-bold text-text-neutral-primary">이벤트 참여</h1>}
        />
      </div>

      {entry ? (
        <EntryComplete entry={entry} />
      ) : (
        <div className="flex min-h-0 flex-1 flex-col gap-3 px-5 pt-3 pb-6">
          {step === 1 && (
            <StoryShareStep
              tournamentId={tournamentId}
              tournamentName={tournamentData.name}
              result={tournamentData.completed.result}
              date={date}
              isApp={isApp}
              onShared={() => setStep(2)}
            />
          )}

          {step === 2 && (
            <CaptureUploadStep
              capture={capture}
              onCaptureChange={setCapture}
              onNext={() => setStep(3)}
            />
          )}

          {step === 3 && capture && <EntryInfoStep capture={capture} onEntered={setEntry} />}
        </div>
      )}

      <LeaveConfirmDialog
        open={isLeaveDialogOpen}
        onOpenChange={setIsLeaveDialogOpen}
        onLeave={() => backWithFallback(ROUTES.TOURNAMENT_RESULT(tournamentId))}
      />
    </main>
  );
}

export default GiveawayClient;
