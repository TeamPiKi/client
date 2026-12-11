import { Fragment } from 'react';

import { CheckboxSelectedIconFill } from '@/assets/icons';
import { cn } from '@/utils/cn';

import type { GiveawayStepT } from '../_types/giveaway';

const STEPS: GiveawayStepT[] = [1, 2, 3];

type GiveawayStepperProps = {
  currentStep: GiveawayStepT;
};

function GiveawayStepper({ currentStep }: GiveawayStepperProps) {
  return (
    <ol
      aria-label={`${STEPS.length}단계 중 ${currentStep}단계`}
      className="flex items-center gap-2"
    >
      {STEPS.map(step => (
        <Fragment key={step}>
          {step > 1 && (
            <li
              aria-hidden
              className={cn(
                'h-0.5 w-6',
                step <= currentStep ? 'bg-bg-accent' : 'bg-bg-neutral-tertiary'
              )}
            />
          )}
          <li className="flex">
            {step < currentStep ? (
              <CheckboxSelectedIconFill aria-hidden className="size-6 text-bg-accent" />
            ) : (
              <span
                className={cn(
                  'flex size-6 items-center justify-center rounded-2xl body-2-semibold',
                  step === currentStep
                    ? 'bg-bg-accent text-text-neutral-inverse'
                    : 'bg-bg-neutral-tertiary text-text-neutral-tertiary'
                )}
              >
                {step}
              </span>
            )}
          </li>
        </Fragment>
      ))}
    </ol>
  );
}

export default GiveawayStepper;
