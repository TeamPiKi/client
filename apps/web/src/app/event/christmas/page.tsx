import Image from 'next/image';
import { redirect } from 'next/navigation';
import { connection } from 'next/server';

import { GiftIconFill } from '@/assets/icons/fill';
import { Header, HeaderIcon } from '@/components/header';
import { QUERY_ACTION } from '@/consts/queryAction';
import { ROUTES } from '@/consts/route';
import { getIsChristmasEventOpen } from '@/utils/getIsChristmasEventOpen';

import giftReceiptImage from './_assets/gift-receipt.png';
import heroImage from './_assets/hero.png';
import EventNotes from './_components/EventNotes';
import EventSchedule from './_components/EventSchedule';
import EventSteps from './_components/EventSteps';
import PlayTournamentCta from './_components/PlayTournamentCta';

async function ChristmasEventPage() {
  await connection();
  if (!getIsChristmasEventOpen()) {
    redirect(`${ROUTES.HOME}?${QUERY_ACTION.KEY}=${QUERY_ACTION.VALUE.CHRISTMAS_EVENT_CLOSED}`);
  }

  return (
    <main className="flex min-h-dvh flex-col bg-bg-layer-default pb-32">
      <div className="px-5 pt-padding-top pb-3">
        <Header
          left={<HeaderIcon name="BACK" />}
          center="이벤트 안내"
          centerClassName="heading-1-bold"
        />
      </div>

      <section className="relative">
        <Image src={heroImage} alt="" priority sizes="100vw" className="h-auto w-full" />
        <div className="absolute inset-x-0 top-22.5 flex flex-col items-center gap-3.25 text-center">
          <p className="body-2-semibold leading-5.5 tracking-normal text-sky-blue-200 uppercase">
            event open
          </p>
          <h1 className="text-[30px] leading-10.5 font-bold tracking-[-0.6px] text-text-neutral-inverse">
            PiKi 산타가
            <br />
            크리스마스 선물을 드려요
          </h1>
          <p className="body-1-semibold text-gray-500">12.13-12.25</p>
        </div>
      </section>

      <section className="relative">
        <Image src={giftReceiptImage} alt="" sizes="100vw" className="h-auto w-full" />
        <div className="absolute inset-x-5 top-21.25 flex flex-col items-center gap-4 text-center">
          <div className="flex flex-col items-center gap-1">
            <GiftIconFill aria-hidden className="size-6 text-icon-neutral-inverse" />
            <h2 className="title-1 text-text-neutral-inverse">
              토너먼트 1등 상품을
              <br />
              선물로 드려요
            </h2>
          </div>
          <p className="body-2-medium text-text-neutral-inverse">
            가지고 싶었던 위시를 공유하고
            <br />
            특별한 연말 선물의 주인공이 되어보세요!
          </p>
        </div>
      </section>

      <div className="flex flex-col gap-13 px-5">
        <EventSteps />
        <EventSchedule />
        <EventNotes />
      </div>

      <PlayTournamentCta />
    </main>
  );
}

export default ChristmasEventPage;
