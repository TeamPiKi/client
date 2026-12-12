import { QUERY_PARAM } from './queryAction';

/** NOTE: 수정 시 src/utils/getRouteType.ts 도 함께 수정 필요 */
export const ROUTES = {
  /** 1. Public (Anonymous) */
  ROOT: '/',
  ONBOARDING: '/onboarding',
  LOGIN: '/login',
  SOCIAL_LOGIN_CALLBACK: (provider: string) => `/auth/callback/${provider}`,
  TERMS: '/terms',
  POLICY: '/privacy',
  /** iOS Universal Link 목적지 — 여기가 열렸다는 건 앱 미설치라는 뜻이라 앱스토어로 보낸다 */
  OPEN_APP: '/open-app',

  /** 2. Member & Guest */
  HOME: '/home',
  TOURNAMENT_JOIN_BY_CODE: '/tournament/join',
  TOURNAMENT_JOIN_BY_LINK: (id: number) => `/tournament/join/${id}`,
  MYPAGE: '/mypage',
  PLAY_FROM_LINK: (sourceTournamentId: number) => `/play/${sourceTournamentId}`,
  EXPLORE: '/explore',
  EXPLORE_WINNERS: '/explore/winners',
  EXPLORE_WINNER_CANDIDATES: (pickId: number) => `/explore/winners/${pickId}`,
  EXPLORE_PICK: (pickId: number) => `/explore/pick/${pickId}`,
  EXPLORE_FRIENDS: '/explore/friends',
  EXPLORE_WISH: (wishId: number) => `/explore/wish/${wishId}`,
  EXPLORE_FOLDER: (userId: string, folderId: number) => `/explore/folder/${userId}/${folderId}`,
  PROFILE: (userId: string) => `/profile/${userId}`,
  CHRISTMAS_EVENT: '/event/christmas',

  /** 3. Member Only */
  WISHLIST: '/wish',
  WISH_EDIT: (wishId: number) => `/wish/${wishId}`,
  WISHLIST_FOLDER_TAB: '/wish?tab=folder',
  WISHLIST_FOLDER: (folderId: number) => `/wish/folder/${folderId}`,
  WISHLIST_FOLDER_ADD: (folderId: number) => `/wish/folder/${folderId}/add`,
  NOTIFICATION: '/notification',
  MYPAGE_EDIT: '/mypage/edit',
  MYPAGE_WITHDRAW: '/mypage/withdraw',
  TOURNAMENT_HISTORY: '/tournament/history',
  REPORT: (userId: string) => `/report/${userId}`,
  FRIENDS: '/friends',
  FRIENDS_BLOCKED_TAB: '/friends?tab=blocked',

  /** 4. Authorized Guest or Member */
  TOURNAMENT_CREATE: (tournamentId: number, highlightItemId?: number) =>
    Number.isSafeInteger(highlightItemId) && Number(highlightItemId) > 0
      ? `/tournament/${tournamentId}/create?${QUERY_PARAM.HIGHLIGHT_TOURNAMENT_ITEM}=${highlightItemId}`
      : `/tournament/${tournamentId}/create`,
  TOURNAMENT_ADD_ITEM_BY_WISH: (tournamentId: number) =>
    `/tournament/${tournamentId}/create/by-wish`,
  TOURNAMENT_ITEM_EDIT: (tournamentId: number, itemId: number) =>
    `/tournament/${tournamentId}/item/${itemId}`,
  TOURNAMENT_LOADING: (tournamentId: number) => `/tournament/${tournamentId}/loading`,
  TOURNAMENT_MATCH: (tournamentId: number) => `/tournament/${tournamentId}/match`,
  TOURNAMENT_RESULT: (tournamentId: number) => `/tournament/${tournamentId}/result`,
  TOURNAMENT_GROUP_RESULT: (tournamentId: number) => `/tournament/${tournamentId}/result/group`,
  TOURNAMENT_GIVEAWAY: (tournamentId: number) => `/tournament/${tournamentId}/giveaway`,
} as const;
