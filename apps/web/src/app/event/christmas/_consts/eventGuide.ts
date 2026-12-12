export const EVENT_STEPS = [
  { title: '위시 담기', description: '갖고 싶은 상품을 위시리스트에 담아요.' },
  { title: '토너먼트 플레이 완료하기', description: '갖고 싶은 상품으로 토너먼트를 진행해요.' },
  {
    title: '영수증을 인스타 스토리에 공유하기',
    description: '결과 영수증을 스토리에 올리고 계정을 태그해요.',
  },
  {
    title: '캡처 올리고 정보 입력하기',
    description: '인스타그램 아이디, 이메일을 입력하면 응모 완료!',
  },
] as const;

export const EVENT_SCHEDULE = [
  { label: '응모 기간', description: '12.13(일) – 12.24(목)', date: '12.13-12.24' },
  { label: '응모 마감', description: '12.24(목) 23:59까지', date: '12.24' },
  { label: '당첨자 발표', description: '인스타그램 게시물과 이메일로 개별 안내', date: '12.25' },
] as const;

export const EVENT_NOTES = [
  '응모는 계정당 1회만 가능해요.',
  '스토리는 전체 공개 계정으로 올려 주세요.',
  '비공개 계정이거나 @piki.kr 태그가 없으면 당첨에서 제외돼요.',
  '만 14세 미만은 참여할 수 없어요.',
  '1위 상품이 품절되면 비슷한 상품 또는 같은 금액의 상품권으로 대신 보내드려요.',
  '당첨 안내 후 7일 안에 답이 없으면 당첨이 취소될 수 있어요.',
  '부정한 방법으로 참여하면 당첨이 취소돼요.',
  '이벤트 일정과 내용은 사정에 따라 바뀔 수 있어요.',
] as const;
