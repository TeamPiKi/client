'use client';

import { SUPPORTED_IMAGE_MIME_TYPES } from '@piki/core';

import { PhotoIconFill } from '@/assets/icons';
import BottomCta from '@/components/bottom-cta';
import Button from '@/components/button';
import { useImagePicker } from '@/hooks/useImagePicker';
import { normalizeItemImage } from '@/utils/cropImage';

import type { GiveawayCaptureT } from '../_types/giveaway';

type CaptureUploadStepProps = {
  capture: GiveawayCaptureT | null;
  onCaptureChange: (capture: GiveawayCaptureT) => void;
  onNext: () => void;
};

function CaptureUploadStep({ capture, onCaptureChange, onNext }: CaptureUploadStepProps) {
  const { openPicker, inputRef, handleInputChange, isPending } = useImagePicker({
    maxCount: 1,
    onSuccess: async files => {
      const [pickedFile] = files;
      if (!pickedFile) return;

      const file = await normalizeItemImage(pickedFile);
      onCaptureChange({ file, previewUrl: URL.createObjectURL(file) });
    },
  });

  return (
    <>
      <div className="flex flex-col gap-2 pt-4 pb-2">
        <p className="body-1-semibold text-text-accent">2/3</p>
        <h2 className="title-1 text-text-neutral-primary">
          스토리 인증 화면을
          <br />
          캡처해 주세요
        </h2>
        <p className="body-1-medium text-text-neutral-secondary">
          스토리에 @piki.kr 태그가 보이도록 캡처해 주세요.
        </p>
      </div>

      {capture ? (
        <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-3 rounded-2xl bg-bg-neutral-secondary py-5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={capture.previewUrl}
            alt="올린 스토리 캡처"
            className="aspect-188/406 min-h-0 w-47 bg-black object-contain"
          />
          <button
            type="button"
            onClick={openPicker}
            disabled={isPending}
            className="cursor-pointer caption-1-regular text-text-neutral-inverse underline disabled:cursor-not-allowed"
          >
            다른 이미지로 바꾸기
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={openPicker}
          disabled={isPending}
          className="flex min-h-0 flex-1 cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl bg-bg-layer-basement disabled:cursor-not-allowed"
        >
          <PhotoIconFill aria-hidden className="size-8 text-icon-neutral-secondary" />
          <span className="body-1-medium text-text-neutral-secondary underline">
            캡처 이미지 올리기
          </span>
        </button>
      )}

      <input
        ref={inputRef}
        type="file"
        accept={SUPPORTED_IMAGE_MIME_TYPES.join(', ')}
        className="hidden"
        onChange={handleInputChange}
      />

      <BottomCta className="bg-bg-layer-default pb-8.5">
        <Button variant="primary" size="lg" disabled={!capture || isPending} onClick={onNext}>
          다음
        </Button>
      </BottomCta>
    </>
  );
}

export default CaptureUploadStep;
