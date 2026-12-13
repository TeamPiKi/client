import type { CSSProperties } from 'react';

import './ChristmasBannerSnow.css';
import { SMALL_SNOW_FLAKES } from './christmasBannerSnow.const';

function ChristmasBannerSnow({ fallDistance }: { fallDistance: number }) {
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute inset-0 opacity-90"
      style={{ '--snow-fall-distance': `${fallDistance}px` } as CSSProperties}
    >
      {SMALL_SNOW_FLAKES.map(({ left, size, duration, delay, drift }) => {
        const speedScale = fallDistance / 90;
        return (
          <span
            key={left}
            className="christmas-banner-snow-flake"
            style={
              {
                left: `${left}%`,
                width: size,
                height: size,
                animationDuration: `${duration * speedScale}s`,
                animationDelay: `${delay * speedScale}s`,
                '--snow-drift': `${drift}px`,
              } as CSSProperties
            }
          />
        );
      })}
    </span>
  );
}

export default ChristmasBannerSnow;
