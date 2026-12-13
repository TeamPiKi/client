'use client';

import { useId, useState } from 'react';

import BottomCta from '@/components/bottom-cta';
import Button from '@/components/button';
import Input from '@/components/input';

import { usePostGiveawayEntry } from '../_hooks/usePostGiveawayEntry';
import type {
  GiveawayCaptureT,
  GiveawayConsentT,
  PostGiveawayEntryResponseT,
} from '../_types/giveaway';
import EntryConsentSheet from './EntryConsentSheet';

const EMAIL_PATTERN = /^[^\s@.]+(?:\.[^\s@.]+)*@(?:[a-z\d](?:[a-z\d-]*[a-z\d])?\.)+[a-z]{2,}$/i;

type EntryInfoStepProps = {
  capture: GiveawayCaptureT;
  onEntered: (entry: PostGiveawayEntryResponseT) => void;
};

function EntryInfoStep({ capture, onEntered }: EntryInfoStepProps) {
  const instagramIdInputId = useId();
  const emailInputId = useId();

  const [instagramId, setInstagramId] = useState('');
  const [email, setEmail] = useState('');
  const [instagramIdError, setInstagramIdError] = useState<string | null>(null);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [isConsentOpen, setIsConsentOpen] = useState(false);
  const isEmailValid = EMAIL_PATTERN.test(email.trim());

  const { postGiveawayEntryMutation, isPostGiveawayEntryPending } = usePostGiveawayEntry({
    onSuccess: onEntered,
    onInstagramIdError: message => {
      setInstagramIdError(message);
      setIsConsentOpen(false);
    },
    onEmailError: message => {
      setEmailError(message);
      setIsConsentOpen(false);
    },
  });

  const handleSubmit = (consent: GiveawayConsentT) => {
    postGiveawayEntryMutation({
      capture: capture.file,
      instagramId: instagramId.trim(),
      email: email.trim(),
      ...consent,
    });
  };

  return (
    <>
      <div className="flex flex-col gap-2 pt-4 pb-2">
        <p className="body-1-semibold text-text-accent">3/3</p>
        <h2 className="title-1 text-text-neutral-primary">
          당첨 소식을 전해드릴
          <br />
          정보를 알려주세요.
        </h2>
        <p className="body-1-medium text-text-neutral-secondary">
          입력한 정보는 당첨자 확인 및 경품 안내에만 사용돼요.
        </p>
      </div>

      <div className="flex flex-col gap-3">
        <label htmlFor={instagramIdInputId} className="body-1-medium text-text-neutral-primary">
          인스타그램 아이디
        </label>
        <Input
          id={instagramIdInputId}
          value={instagramId}
          onChange={event => {
            setInstagramId(event.target.value);
            setInstagramIdError(null);
          }}
          placeholder="@아이디를 입력해주세요"
          autoCapitalize="none"
          autoCorrect="off"
          autoComplete="off"
          aria-invalid={!!instagramIdError}
          {...(instagramIdError && { helperText: instagramIdError })}
        />
      </div>

      <div className="flex flex-col gap-3">
        <label htmlFor={emailInputId} className="body-1-medium text-text-neutral-primary">
          이메일
        </label>
        <Input
          id={emailInputId}
          type="email"
          inputMode="email"
          value={email}
          onChange={event => {
            setEmail(event.target.value);
            setEmailError(null);
          }}
          onBlur={() => {
            if (email.trim() && !isEmailValid) setEmailError('이메일 형식을 확인해 주세요');
          }}
          placeholder="이메일을 입력해주세요"
          autoCapitalize="none"
          autoComplete="email"
          aria-invalid={!!emailError}
          {...(emailError && { helperText: emailError })}
        />
      </div>

      <BottomCta className="bg-bg-layer-default pb-8.5">
        <Button
          variant="primary"
          size="lg"
          disabled={!instagramId.trim() || !isEmailValid || !!instagramIdError || !!emailError}
          onClick={() => setIsConsentOpen(true)}
        >
          다음
        </Button>
      </BottomCta>

      <EntryConsentSheet
        open={isConsentOpen}
        onOpenChange={setIsConsentOpen}
        isPending={isPostGiveawayEntryPending}
        onSubmit={handleSubmit}
      />
    </>
  );
}

export default EntryInfoStep;
