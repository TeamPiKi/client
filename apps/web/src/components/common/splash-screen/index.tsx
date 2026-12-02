import Image from 'next/image';

import SplashLogo from '@/assets/images/splash-logo.gif';
import { cn } from '@/utils/cn';

type SplashScreenProps = {
  className?: string;
};

function SplashScreen({ className }: SplashScreenProps) {
  return (
    <div
      className={cn('relative h-dvh w-full overflow-hidden', className)}
      style={{ backgroundColor: '#1C1D1F' }}
    >
      <div className="absolute inset-x-8 top-[calc(50%-27px)] mx-auto aspect-square w-1/2 -translate-y-1/2">
        <Image
          src={SplashLogo}
          alt="PiKi"
          fill
          sizes="50vw"
          className="object-cover"
          preload
          unoptimized
        />
      </div>
    </div>
  );
}

export default SplashScreen;
