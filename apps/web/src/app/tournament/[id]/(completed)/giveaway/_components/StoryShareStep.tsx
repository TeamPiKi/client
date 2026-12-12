'use client';

import BottomCta from '@/components/bottom-cta';
import Button from '@/components/button';
import Skeleton from '@/components/skeleton';

import type { RankedProductT } from '../../../_common/_types/tournament';
import ReceiptShareCaptureLayer from '../../_common/_components/ReceiptShareCaptureLayer';
import { useReceiptShare } from '../../_common/_hooks/useReceiptShare';

type StoryShareStepProps = {
  tournamentId: number;
  tournamentName: string;
  result: RankedProductT[];
  date: Date;
  isApp: boolean;
  onShared: () => void;
};

function StoryShareStep({
  tournamentId,
  tournamentName,
  result,
  date,
  isApp,
  onShared,
}: StoryShareStepProps) {
  const {
    captureLayerRef,
    previewUrl,
    isReady,
    isSharingStory,
    isSharingFile,
    shareToStory,
    shareFile,
  } = useReceiptShare({
    enabled: true,
    unsupportedFileShareMessage: '이 환경에서는 공유를 지원하지 않아요. 앱에서 참여해주세요.',
  });

  const handleShare = async () => {
    const isShared = isApp ? await shareToStory() : await shareFile();
    if (isShared) onShared();
  };

  return (
    <>
      <ReceiptShareCaptureLayer
        ref={captureLayerRef}
        tournamentId={tournamentId}
        tournamentName={tournamentName}
        result={result}
        date={date}
      />

      <div className="flex flex-col gap-2 pt-4 pb-2">
        <p className="body-1-semibold text-text-accent">1/3</p>
        <h2 className="title-1 text-text-neutral-primary">
          영수증을 스토리에
          <br />
          공유해 주세요
        </h2>
        <p className="body-1-medium text-text-neutral-secondary">
          @piki.kr을 태그하면 이벤트에 참여할 수 있어요.
        </p>
      </div>

      {previewUrl ? (
        <div className="flex min-h-0 flex-1 justify-center overflow-hidden rounded-2xl bg-sky-blue-200">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={previewUrl}
            alt="스토리에 올라갈 영수증 미리보기"
            className="h-full max-w-full object-contain"
          />
        </div>
      ) : (
        <Skeleton className="min-h-0 flex-1 rounded-2xl" />
      )}

      <BottomCta className="bg-bg-layer-default pb-8.5">
        <Button
          variant="primary"
          size="lg"
          disabled={!isReady || (isApp ? isSharingStory : isSharingFile)}
          onClick={handleShare}
        >
          스토리에 바로 공유하기
        </Button>
      </BottomCta>
    </>
  );
}

export default StoryShareStep;
