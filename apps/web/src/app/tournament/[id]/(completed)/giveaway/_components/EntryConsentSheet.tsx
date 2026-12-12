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

import { ENTRY_TERMS, type EntryTermsKeyT } from '../_consts/entryTerms';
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
  const [marketingAgreed, setMarketingAgreed] = useState(false);
  const [viewingTerms, setViewingTerms] = useState<EntryTermsKeyT | null>(null);
  const isAllAgreed = privacyAgreed && marketingAgreed;

  const termsItems = [
    { key: 'privacy', checked: privacyAgreed, onCheckedChange: setPrivacyAgreed },
    { key: 'marketing', checked: marketingAgreed, onCheckedChange: setMarketingAgreed },
  ] as const;

  const handleAllChange = (checked: boolean) => {
    setPrivacyAgreed(checked);
    setMarketingAgreed(checked);
  };

  const handleTermsAgree = () => {
    if (viewingTerms === 'privacy') setPrivacyAgreed(true);
    if (viewingTerms === 'marketing') setMarketingAgreed(true);
    setViewingTerms(null);
  };

  return (
    <>
      <Drawer
        open={open && !viewingTerms}
        onOpenChange={nextOpen => !isPending && !viewingTerms && onOpenChange(nextOpen)}
      >
        <DrawerContent>
          <DrawerHeader className="gap-1 pb-4">
            <DrawerTitle className="heading-2-semibold text-text-neutral-primary">
              응모를 위해 동의가 필요해요
            </DrawerTitle>
            <DrawerDescription className="caption-1-regular text-text-neutral-secondary">
              만 14세 이상만 참여할 수 있어요
            </DrawerDescription>
          </DrawerHeader>

          <div className="flex flex-col gap-3.5 py-2.5">
            <Checkbox
              checked={isAllAgreed}
              onCheckedChange={handleAllChange}
              size="sm"
              className="h-12.5 rounded-xl bg-bg-layer-basement px-4"
            >
              <span className="body-1-semibold text-text-neutral-primary">전체 동의</span>
            </Checkbox>
            <div className="flex flex-col gap-4">
              {termsItems.map(({ key, checked, onCheckedChange }) => (
                <div key={key} className="flex h-7 items-center gap-3 px-4">
                  <Checkbox
                    checked={checked}
                    onCheckedChange={onCheckedChange}
                    size="sm"
                    className="min-w-0 flex-1"
                  >
                    <span className="body-2-regular text-text-neutral-primary">
                      {ENTRY_TERMS[key].badge} {ENTRY_TERMS[key].title}
                    </span>
                  </Checkbox>
                  <button
                    type="button"
                    onClick={() => setViewingTerms(key)}
                    className="shrink-0 cursor-pointer body-2-medium text-text-neutral-tertiary underline"
                  >
                    보기
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4">
            <Button
              variant="primary"
              size="lg"
              disabled={!privacyAgreed || isPending}
              onClick={() => onSubmit({ privacyAgreed, marketingAgreed })}
            >
              응모하기
            </Button>
          </div>
        </DrawerContent>
      </Drawer>

      {open && viewingTerms && (
        <EntryTermsDetail
          termsKey={viewingTerms}
          onBack={() => setViewingTerms(null)}
          onAgree={handleTermsAgree}
        />
      )}
    </>
  );
}

export default EntryConsentSheet;
