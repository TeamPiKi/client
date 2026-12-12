export const ENTRY_TERMS = {
  privacy: {
    badge: '[필수]',
    title: '개인정보 수집·이용 동의',
    description: [
      '피키(PiKi)는 12월 크리스마스 이벤트 진행을 위해',
      '아래와 같이 개인정보를 수집·이용해요.',
    ],
    rows: [
      { label: '수집 항목', value: ['인스타그램 아이디, 이메일, 스토리 인증 이미지'] },
      { label: '이용 목적', value: ['이벤트 참여 확인, 당첨자 선정, 경품 안내 및 발송'] },
      // TODO: 보유 기간 날짜는 법무/운영 확인 후 확정
      {
        label: '보유 및 이용 기간',
        value: ['경품 발송 완료 후 즉시 파기', '(최대 2027년 1월 31일까지 보관)'],
      },
    ],
    notes: [
      '동의를 거부할 수 있어요. 다만 거부하면 이벤트에 참여할 수 없어요.',
      '당첨자 발표 및 경품 안내는 입력한 이메일로 진행돼요.',
      '만 14세 미만은 이벤트에 참여할 수 없어요.',
    ],
  },
} as const;

export type EntryTermsKeyT = keyof typeof ENTRY_TERMS;
