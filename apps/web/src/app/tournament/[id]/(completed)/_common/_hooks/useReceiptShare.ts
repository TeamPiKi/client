import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';

import { useInstagramStoryShare } from '@/hooks/useInstagramStoryShare';
import { captureNonApiError } from '@/utils/captureError';

import { captureReceiptImage, shareReceiptImageFile } from '../_utils/shareReceiptImage';

type UseReceiptShareParams = {
  enabled: boolean;
  unsupportedFileShareMessage: string;
};

export const useReceiptShare = ({
  enabled,
  unsupportedFileShareMessage,
}: UseReceiptShareParams) => {
  const captureLayerRef = useRef<HTMLDivElement | null>(null);
  const isSharingFileRef = useRef(false);

  const [imageBlob, setImageBlob] = useState<Blob | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isSharingFile, setIsSharingFile] = useState(false);

  const { shareToStory: shareToInstagramStory, isSharing: isSharingStory } =
    useInstagramStoryShare();

  useEffect(() => {
    if (!enabled) return;

    let objectUrl: string | null = null;
    let isActive = true;

    const capture = async () => {
      const element = captureLayerRef.current;
      if (!element) return;

      try {
        const blob = await captureReceiptImage(element);
        if (!isActive) return;

        objectUrl = URL.createObjectURL(blob);
        setImageBlob(blob);
        setPreviewUrl(objectUrl);
      } catch (error) {
        if (!isActive) return;
        captureNonApiError(error);
        toast.error('영수증 이미지를 만들지 못했어요');
      }
    };

    void capture();

    return () => {
      isActive = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
      setImageBlob(null);
      setPreviewUrl(null);
    };
  }, [enabled]);

  const shareToStory = async () => {
    if (!imageBlob) return false;

    const status = await shareToInstagramStory(imageBlob);

    /** WebBridge 가 이미 업데이트 안내를 띄웠다 */
    if (status === 'blocked') return false;

    /** 연타로 인한 중복 호출 — 안내 없이 무시 */
    if (status === 'busy') return false;

    if (status === 'notInstalled') {
      toast.warning('인스타그램 앱을 설치하면 스토리에 공유할 수 있어요.');
      return false;
    }

    if (status === 'error') {
      toast.error('스토리 공유에 실패했어요. 잠시 후 다시 시도해주세요.');
      return false;
    }

    return true;
  };

  const shareFile = async () => {
    if (!imageBlob) return false;
    /** 연타 방지 — state 는 리렌더 후에야 반영돼 그 사이 클릭을 막지 못한다 */
    if (isSharingFileRef.current) return false;

    isSharingFileRef.current = true;
    setIsSharingFile(true);

    const shareResult = await shareReceiptImageFile(imageBlob).finally(() => {
      isSharingFileRef.current = false;
      setIsSharingFile(false);
    });

    /** 이미 열린 공유 시트에서 발생한 중복 호출 — 사용자 입장에선 정상이므로 조용히 무시한다 */
    if (shareResult === 'busy') return false;
    if (shareResult === 'unsupported') {
      toast.warning(unsupportedFileShareMessage);
      return false;
    }
    if (shareResult === 'cancelled') return false;

    return true;
  };

  return {
    captureLayerRef,
    previewUrl,
    isReady: imageBlob !== null,
    isSharingStory,
    isSharingFile,
    shareToStory,
    shareFile,
  };
};
