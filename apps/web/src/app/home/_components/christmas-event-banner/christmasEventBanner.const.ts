// TODO: #907 머지 후 결과 화면 응모 배너의 눈 효과와 공통 컴포넌트로 통합
type SnowFlakeT = {
  left: number;
  size: number;
  duration: number;
  delay: number;
  drift: number;
};

export const SNOW_FALL_DISTANCE = 115;

const GIVEAWAY_BANNER_SNOW_FALL_DISTANCE = 90;
const SPEED_SCALE = SNOW_FALL_DISTANCE / GIVEAWAY_BANNER_SNOW_FALL_DISTANCE;

const createSnowFlakes = (
  count: number,
  seed: number,
  range: { left: [number, number]; size: [number, number]; duration: [number, number] }
): SnowFlakeT[] => {
  let state = seed;
  const random = () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
  const between = ([min, max]: [number, number]) => min + random() * (max - min);

  return Array.from({ length: count }, () => {
    const duration = between(range.duration) * SPEED_SCALE;
    return {
      left: between(range.left),
      size: between(range.size),
      duration,
      delay: -random() * duration,
      drift: between([-6, 6]),
    };
  });
};

export const SMALL_SNOW_FLAKES = createSnowFlakes(30, 1225, {
  left: [0, 100],
  size: [1.2, 1.6],
  duration: [6, 11],
});

export const LARGE_SNOW_FLAKES = createSnowFlakes(8, 2512, {
  left: [0, 95],
  size: [4, 5.4],
  duration: [3, 5],
});
