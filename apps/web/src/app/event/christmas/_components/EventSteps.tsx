import PlayBg from '../_assets/step-play-bg.svg';
import PlayReceipt from '../_assets/step-play-receipt.svg';
import ShareIcon from '../_assets/step-share.svg';
import UploadIcon from '../_assets/step-upload.svg';
import WishBasket from '../_assets/step-wish-basket.svg';
import WishBg from '../_assets/step-wish-bg.svg';
import WishHandle from '../_assets/step-wish-handle.svg';
import WishLine from '../_assets/step-wish-line.svg';
import { EVENT_STEPS } from '../_consts/eventGuide';

const STEP_ICONS = [
  <span key="wish" className="relative block size-13.75">
    <WishBg className="absolute top-0 left-0" />
    <WishHandle className="absolute top-[13.22px] left-[19.44px]" />
    <WishBasket className="absolute top-[21.44px] left-[13.05px]" />
    <span className="absolute top-[27.03px] left-[21.2px] flex gap-[3.107px]">
      <span className="h-[9.322px] w-[2.331px] rounded-[3.107px] bg-sky-blue-50" />
      <span className="h-[9.322px] w-[2.331px] rounded-[3.107px] bg-sky-blue-50" />
      <span className="h-[9.322px] w-[2.331px] rounded-[3.107px] bg-sky-blue-50" />
    </span>
    <WishLine className="absolute top-[20.04px] left-[12.58px]" />
  </span>,
  <span key="play" className="relative block size-13.75">
    <PlayBg className="absolute top-0 left-0" />
    <PlayReceipt className="absolute top-[11.65px] left-[10.85px]" />
  </span>,
  <ShareIcon key="share" />,
  <UploadIcon key="upload" />,
];

function EventSteps() {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-center title-1 text-text-neutral-primary">참여 방법</h2>
      <ol className="flex flex-col gap-8 rounded-[20px] bg-bg-layer-default py-5 pr-3.5 pl-1.75">
        {EVENT_STEPS.map(({ title, description }, index) => (
          <li key={title} className="flex gap-5">
            <div aria-hidden className="flex shrink-0 flex-col items-center">
              {STEP_ICONS[index]}
              {index < EVENT_STEPS.length - 1 && (
                <span className="mt-1 -mb-7 w-px flex-1 bg-[repeating-linear-gradient(to_bottom,var(--color-sky-blue-200)_0_3px,transparent_3px_6px)]" />
              )}
            </div>
            <div className="flex flex-col gap-1">
              <p className="caption-1-semibold text-gray-400">STEP {index + 1}</p>
              <p className="text-[18px] leading-6.5 font-bold tracking-[-0.6px] text-text-neutral-primary">
                {title}
              </p>
              <p className="body-2-regular text-text-neutral-secondary">{description}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

export default EventSteps;
