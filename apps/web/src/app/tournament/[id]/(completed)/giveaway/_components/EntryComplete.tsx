import BottomCta from '@/components/bottom-cta';
import ButtonLink from '@/components/button/ButtonLink';
import Basket from '@/components/common/basket';
import { ROUTES } from '@/consts/route';

import type { PostGiveawayEntryResponseT } from '../_types/giveaway';

type EntryCompleteProps = {
  entry: PostGiveawayEntryResponseT;
};

function EntryComplete({ entry }: EntryCompleteProps) {
  const summaryRows = [
    { label: '인스타그램', value: `@${entry.instagramId}` },
    { label: '이메일', value: entry.email.replace(/^([^@]{0,3})[^@]*/, '$1***') },
    { label: '발표', value: '12.25(금)' },
  ];

  return (
    <>
      <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-4 px-5 py-6">
        <Basket type="heart" className="size-20" />
        <h2 className="title-1 text-text-neutral-primary">응모 완료!</h2>
        <p className="text-center body-1-medium text-text-neutral-secondary">
          당첨자는 12월 25일(금)
          <br />
          피키 인스타그램과 이메일로 발표해요
        </p>
        <dl className="flex w-full flex-col gap-3 rounded-2xl bg-bg-layer-default p-5">
          {summaryRows.map(({ label, value }) => (
            <div key={label} className="flex items-start justify-between gap-3">
              <dt className="shrink-0 body-2-regular text-text-neutral-secondary">{label}</dt>
              <dd className="min-w-0 truncate body-2-medium text-text-neutral-primary">{value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <BottomCta className="pt-4 pb-8.5">
        <ButtonLink variant="primary" size="lg" href={ROUTES.HOME} replace>
          홈으로
        </ButtonLink>
      </BottomCta>
    </>
  );
}

export default EntryComplete;
