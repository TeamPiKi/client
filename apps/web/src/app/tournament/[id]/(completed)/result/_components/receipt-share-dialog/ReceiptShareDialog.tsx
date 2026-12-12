'use client';

import Button from '@/components/button';
import { Drawer, DrawerContent, DrawerDescription, DrawerTitle } from '@/components/drawer';
import Skeleton from '@/components/skeleton';
import { ANALYTICS_EVENT } from '@/consts/analytics';
import { logAnalyticsEvent } from '@/utils/analytics';

import type { RankedProductT } from '../../../../_common/_types/tournament';
import ReceiptShareCaptureLayer from '../../../_common/_components/ReceiptShareCaptureLayer';
import { useReceiptShare } from '../../../_common/_hooks/useReceiptShare';

type ReceiptShareDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  tournamentId: number;
  tournamentName: string;
  result: RankedProductT[];
  date: Date;
  /** 서버가 UA 로 판정한 앱 여부 — 스토리 공유 버튼 노출에 쓴다 */
  isApp?: boolean;
};

function ReceiptShareDialog({
  open,
  onOpenChange,
  tournamentId,
  tournamentName,
  result,
  date,
  isApp = false,
}: ReceiptShareDialogProps) {
  const {
    captureLayerRef,
    previewUrl,
    isReady,
    isSharingStory,
    isSharingFile,
    shareToStory,
    shareFile,
  } = useReceiptShare({
    enabled: open,
    unsupportedFileShareMessage: '이 환경에서는 공유를 지원하지 않아요. 저장을 이용해주세요.',
  });

  const handleShareToStory = async () => {
    if (!(await shareToStory())) return;

    logAnalyticsEvent(ANALYTICS_EVENT.RECEIPT_SHARE, {
      tournament_id: tournamentId,
      method: 'story',
    });
    onOpenChange(false);
  };

  const handleShareLink = async () => {
    if (!(await shareFile())) return;

    logAnalyticsEvent(ANALYTICS_EVENT.RECEIPT_SHARE, {
      tournament_id: tournamentId,
      method: 'link',
    });
    onOpenChange(false);
  };

  return (
    <>
      {/* 캡처 전용 레이어 — 시트가 열려 있을 때만 렌더 */}
      {open && (
        <ReceiptShareCaptureLayer
          ref={captureLayerRef}
          tournamentId={tournamentId}
          tournamentName={tournamentName}
          result={result}
          date={date}
        />
      )}

      <Drawer open={open} onOpenChange={onOpenChange}>
        <DrawerContent>
          <div className="flex flex-col items-center gap-6">
            <DrawerTitle className="heading-1-bold text-text-neutral-primary">
              영수증 공유
            </DrawerTitle>
            <DrawerDescription className="sr-only">
              영수증 이미지를 공유할 수 있어요.
            </DrawerDescription>

            <div className="aspect-1080/1920 w-full max-w-52.5">
              {previewUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={previewUrl}
                  alt="영수증 미리보기"
                  className="size-full rounded-xl object-contain"
                />
              ) : (
                <Skeleton className="size-full rounded-xl" />
              )}
            </div>

            <div className="flex w-full flex-col items-center gap-4">
              <Button
                variant="primary"
                size="lg"
                className="w-full"
                disabled={!isReady || isSharingFile}
                onClick={handleShareLink}
              >
                공유하기
              </Button>

              {isApp && (
                <button
                  type="button"
                  disabled={!isReady || isSharingStory}
                  onClick={handleShareToStory}
                  className="cursor-pointer body-2-medium text-text-neutral-secondary disabled:cursor-not-allowed disabled:opacity-40"
                >
                  스토리로 바로 공유하기
                </button>
              )}
            </div>
          </div>
        </DrawerContent>
      </Drawer>
    </>
  );
}

export default ReceiptShareDialog;
