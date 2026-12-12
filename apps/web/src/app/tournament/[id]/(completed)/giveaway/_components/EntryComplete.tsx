import BottomCta from '@/components/bottom-cta';
import ButtonLink from '@/components/button/ButtonLink';
import { ROUTES } from '@/consts/route';

import BasketIllustration from '../_assets/entry-complete-basket.svg';
import SparkleBottom from '../_assets/entry-complete-sparkle-bottom.svg';
import SparkleLeft from '../_assets/entry-complete-sparkle-left.svg';
import SparkleTop from '../_assets/entry-complete-sparkle-top.svg';
import type { PostGiveawayEntryResponseT } from '../_types/giveaway';
import './EntryComplete.css';

type EntryCompleteProps = {
  entry: PostGiveawayEntryResponseT;
};

function EntryComplete({ entry }: EntryCompleteProps) {
  const summaryRows = [
    { label: '인스타그램', value: `@${entry.instagramId}` },
    { label: '이메일', value: entry.email.replace(/^([^@]{0,3})[^@]*/, '$1***') },
    { label: '당첨자 발표', value: '12.25(금)' },
  ];

  return (
    <>
      <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-3 px-5 pb-6">
        <div aria-hidden className="relative h-[79.6px] w-[116.9px]">
          <SparkleTop className="giveaway-sparkle-top absolute top-0 right-0" />
          <SparkleBottom className="giveaway-sparkle-bottom absolute right-[10.79%] bottom-0" />
          <SparkleLeft className="giveaway-sparkle-left absolute top-[47.54%] left-0" />
          <BasketIllustration className="absolute top-[6.86px] left-[22.47px]" />
        </div>

        <div className="flex w-full flex-col items-center gap-4.5">
          <div className="flex flex-col items-center gap-4 text-center">
            <h2 className="title-1 text-text-neutral-primary">응모가 완료됐어요!</h2>
            <p className="body-1-medium text-text-neutral-secondary">
              당첨자는 12월 25일(금),
              <br />
              피키 인스타그램과 이메일로 안내해 드릴게요.
            </p>
          </div>
          <dl className="flex w-full flex-col gap-3 rounded-2xl bg-bg-layer-default p-5">
            {summaryRows.map(({ label, value }) => (
              <div key={label} className="flex items-start justify-between gap-3">
                <dt className="shrink-0 body-2-regular text-text-neutral-secondary">{label}</dt>
                <dd className="min-w-0 truncate body-2-medium text-text-neutral-primary">
                  {value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <BottomCta className="pt-3 pb-8.5">
        <ButtonLink variant="primary" size="lg" href={ROUTES.HOME} replace>
          홈으로
        </ButtonLink>
      </BottomCta>
    </>
  );
}

export default EntryComplete;
