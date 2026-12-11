'use client';

import { useState } from 'react';

import Button from '@/components/button';
import Checkbox from '@/components/common/checkbox';
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from '@/components/drawer';

import type { GiveawayConsentT } from '../_types/giveaway';

type EntryConsentSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isPending: boolean;
  onSubmit: (consent: GiveawayConsentT) => void;
};

function EntryConsentSheet({ open, onOpenChange, isPending, onSubmit }: EntryConsentSheetProps) {
  const [privacyAgreed, setPrivacyAgreed] = useState(false);
  const [marketingAgreed, setMarketingAgreed] = useState(false);
  const isAllAgreed = privacyAgreed && marketingAgreed;

  const handleAllChange = (checked: boolean) => {
    setPrivacyAgreed(checked);
    setMarketingAgreed(checked);
  };

  return (
    <Drawer open={open} onOpenChange={nextOpen => !isPending && onOpenChange(nextOpen)}>
      <DrawerContent>
        <DrawerHeader className="gap-1 pb-4">
          <DrawerTitle className="heading-2-semibold text-text-neutral-primary">
            응모를 위해 동의가 필요해요
          </DrawerTitle>
          <DrawerDescription className="caption-1-regular text-text-neutral-secondary">
            만 14세 이상만 참여할 수 있어요
          </DrawerDescription>
        </DrawerHeader>

        <div className="flex flex-col gap-4">
          <Checkbox
            checked={isAllAgreed}
            onCheckedChange={handleAllChange}
            size="lg"
            className="rounded-xl bg-bg-layer-basement p-4"
          >
            <span className="body-1-semibold text-text-neutral-primary">전체 동의</span>
          </Checkbox>
          <Checkbox
            checked={privacyAgreed}
            onCheckedChange={setPrivacyAgreed}
            size="sm"
            className="px-4"
          >
            <span className="body-2-regular text-text-neutral-primary">
              [필수] 개인정보 수집·이용 동의
            </span>
          </Checkbox>
          <Checkbox
            checked={marketingAgreed}
            onCheckedChange={setMarketingAgreed}
            size="sm"
            className="px-4"
          >
            <span className="body-2-regular text-text-neutral-primary">
              [선택] 마케팅 정보 수신 동의
            </span>
          </Checkbox>
        </div>

        <div className="pt-4">
          <Button
            variant="primary"
            size="lg"
            disabled={!privacyAgreed || isPending}
            onClick={() => onSubmit({ privacyAgreed, marketingAgreed })}
          >
            동의하고 응모하기
          </Button>
        </div>
      </DrawerContent>
    </Drawer>
  );
}

export default EntryConsentSheet;
