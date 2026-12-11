'use client';

import { useEffect, useState } from 'react';

import { Header, HeaderIcon } from '@/components/header';
import { ROUTES } from '@/consts/route';
import { TOURNAMENT_STATUS } from '@/consts/tournament';
import { useBackWithFallback } from '@/hooks/useBackWithFallback';

import { useGetTournament } from '../../../_common/_hooks/useGetTournament';
import type { GiveawayCaptureT, GiveawayStepT } from '../_types/giveaway';
import CaptureUploadStep from './CaptureUploadStep';
import GiveawayStepper from './GiveawayStepper';
import StoryShareStep from './StoryShareStep';

type GiveawayClientProps = {
  tournamentId: number;
  isApp: boolean;
};

function GiveawayClient({ tournamentId, isApp }: GiveawayClientProps) {
  const backWithFallback = useBackWithFallback();

  const { tournamentData } = useGetTournament(tournamentId);

  const [date] = useState(() => new Date());
  const [step, setStep] = useState<GiveawayStepT>(1);
  const [capture, setCapture] = useState<GiveawayCaptureT | null>(null);

  useEffect(() => {
    if (!capture) return;
    return () => URL.revokeObjectURL(capture.previewUrl);
  }, [capture]);

  if (tournamentData.status !== TOURNAMENT_STATUS.COMPLETED) return null;

  const handleBack = () => {
    if (step > 1) {
      setStep(prev => (prev - 1) as GiveawayStepT);
      return;
    }
    backWithFallback(ROUTES.TOURNAMENT_RESULT(tournamentId));
  };

  return (
    <main className="flex h-dvh flex-col bg-bg-layer-default pt-padding-top pb-25">
      <div className="px-5">
        <Header
          left={<HeaderIcon name="BACK" onClick={handleBack} />}
          center={<h1 className="heading-1-bold text-text-neutral-primary">이벤트 참여</h1>}
        />
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-3 px-5 py-6">
        <GiveawayStepper currentStep={step} />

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
      </div>
    </main>
  );
}

export default GiveawayClient;
