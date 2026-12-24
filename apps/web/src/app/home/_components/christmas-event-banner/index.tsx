import Image from 'next/image';
import Link from 'next/link';

import ChristmasBannerSnow from '@/components/common/christmas-banner-snow';
import { ROUTES } from '@/consts/route';

import bannerBackground from '../../_assets/event-banner-bg.jpg';
import GiftBackBottom from '../../_assets/event-banner-gift-back-bottom.svg';
import GiftBackTop from '../../_assets/event-banner-gift-back-top.svg';
import GiftFrontBottom from '../../_assets/event-banner-gift-front-bottom.svg';
import GiftFrontTop from '../../_assets/event-banner-gift-front-top.svg';
import GiftGlow from '../../_assets/event-banner-gift-glow.svg';
import SantaHat from '../../_assets/event-banner-hat.svg';
import './ChristmasEventBanner.css';

function ChristmasEventBanner() {
  return (
    <Link
      href={ROUTES.CHRISTMAS_EVENT}
      className="relative block h-26.75 w-full cursor-pointer overflow-hidden rounded-xl bg-gray-50"
    >
      <Image
        src={bannerBackground}
        alt=""
        fill
        priority
        sizes="100vw"
        className="object-cover object-[50%_52%]"
      />

      <ChristmasBannerSnow fallDistance={115} />

      <GiftGlow aria-hidden className="absolute top-[51.87px] left-[calc(50%-55.6px)]" />
      <span aria-hidden className="absolute top-[73.84px] left-[calc(50%-35.5px)] h-11.25 w-17.75">
        <GiftBackBottom className="absolute top-[15.79px] left-[32.66px]" />
        <GiftBackTop className="absolute top-0 left-[30.7px]" />
        <GiftFrontBottom className="absolute top-[23.76px] left-[7.16px]" />
        <GiftFrontTop className="absolute top-[7.97px] left-[5.2px]" />
      </span>

      <span aria-hidden className="absolute top-6.5 left-[calc(50%-148px)] -rotate-[19.52deg]">
        <SantaHat className="christmas-banner-hat" />
      </span>

      <span className="absolute inset-x-0 top-5.5 flex flex-col items-center">
        <span className="caption-1-semibold leading-5.5 tracking-normal text-sky-blue-200 uppercase">
          event open
        </span>
        <span className="heading-2-semibold text-text-neutral-inverse">
          피키 산타가 크리스마스 선물을 보냈어요
        </span>
      </span>
    </Link>
  );
}

export default ChristmasEventBanner;
