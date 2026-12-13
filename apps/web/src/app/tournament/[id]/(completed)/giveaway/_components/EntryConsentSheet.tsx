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

import { ENTRY_TERMS } from '../_consts/entryTerms';
import type { GiveawayConsentT } from '../_types/giveaway';
import EntryTermsDetail from './EntryTermsDetail';

type EntryConsentSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isPending: boolean;
  onSubmit: (consent: GiveawayConsentT) => void;
};

function EntryConsentSheet({ open, onOpenChange, isPending, onSubmit }: EntryConsentSheetProps) {
  const [privacyAgreed, setPrivacyAgreed] = useState(false);
  const [isViewingTerms, setIsViewingTerms] = useState(false);

  const handleTermsAgree = () => {
    setPrivacyAgreed(true);
    setIsViewingTerms(false);
  };

  return (
    <>
      <Drawer
        open={open && !isViewingTerms}
        onOpenChange={nextOpen => !isPending && !isViewingTerms && onOpenChange(nextOpen)}
      >
        <DrawerContent>
          <DrawerHeader className="-mt-2 gap-1 pb-4">
            <DrawerTitle className="heading-2-semibold text-text-neutral-primary">
              응모를 위해 동의가 필요해요
            </DrawerTitle>
            <DrawerDescription className="caption-1-regular text-text-neutral-secondary">
              만 14세 이상만 참여할 수 있어요
            </DrawerDescription>
          </DrawerHeader>

          <div className="my-2.5 flex min-h-12.5 items-center gap-3 rounded-xl bg-bg-layer-basement px-4 py-2">
            <Checkbox
              checked={privacyAgreed}
              onCheckedChange={setPrivacyAgreed}
              size="sm"
              className="min-w-0 flex-1"
            >
              <span className="body-2-regular text-text-neutral-primary">
                <span className="text-text-accent">{ENTRY_TERMS.privacy.badge}</span>{' '}
                {ENTRY_TERMS.privacy.title}
              </span>
            </Checkbox>
            <button
              type="button"
              onClick={() => setIsViewingTerms(true)}
              className="shrink-0 cursor-pointer body-2-medium text-text-neutral-tertiary underline"
            >
              보기
            </button>
          </div>

          <div className="pt-4 pb-1.5">
            <Button
              variant="primary"
              size="lg"
              disabled={!privacyAgreed || isPending}
              onClick={() => onSubmit({ privacyAgreed, marketingAgreed: false })}
            >
              응모하기
            </Button>
          </div>
        </DrawerContent>
      </Drawer>

      {open && isViewingTerms && (
        <EntryTermsDetail
          termsKey="privacy"
          onBack={() => setIsViewingTerms(false)}
          onAgree={handleTermsAgree}
        />
      )}
    </>
  );
}

export default EntryConsentSheet;
