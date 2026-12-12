export const GUEST_LOGIN_SHEET_COPY = {
  EXPLORE_SAVE: {
    title: '로그인하고 내 위시로 담아보세요',
    description: '위시를 담고, 친구를 추가할 수 있어요',
    ctaLabel: '로그인하러 가기',
  },
  GIVEAWAY: {
    title: '로그인하고 이벤트에 응모해 보세요',
    description: '지금 보고 있는 영수증으로 바로 응모할 수 있어요.',
    ctaLabel: '로그인하고 응모하기',
  },
} as const;

export type GuestLoginSheetCopyT =
  (typeof GUEST_LOGIN_SHEET_COPY)[keyof typeof GUEST_LOGIN_SHEET_COPY];
