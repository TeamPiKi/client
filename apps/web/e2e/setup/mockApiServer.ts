import http from 'node:http';

import { ENDPOINTS } from '@/consts/api';

import { SSR_DELAY_COOKIE, SSR_EMPTY_COOKIE, SSR_STATUS_COOKIE } from '../consts';
import { createApiError, createApiSuccess } from '../helpers/apiResponse';
import { createFakeJwt } from '../helpers/fakeJwt';
import {
  ISSUED_GUEST_TOKEN_SUB,
  REFRESHED_BODY_TOKEN_SUB,
  REFRESHED_COOKIE_TOKEN_SUB,
} from '../mocks/auth';
import {
  MOCK_EXPLORE_FOLDER,
  MOCK_EXPLORE_PICK,
  MOCK_EXPLORE_PICKS,
  MOCK_EXPLORE_PICK_CANDIDATES,
  MOCK_EXPLORE_WISH,
  MOCK_FOLDER_OWNER_ID,
  MOCK_FRIEND_WISHES,
  MOCK_NO_FOLDER_EXPLORE_WISH,
  MOCK_PRIVATE_EXPLORE_WISH,
  RECENT_CARD_WISH_ID,
  createRecentWishes,
} from '../mocks/explore';
import { MOCK_FOLDERS } from '../mocks/folder';
import {
  MOCK_BLOCKED_USERS,
  MOCK_FRIENDS,
  createBlocksResponse,
  createFriendsResponse,
} from '../mocks/friend';
import { MOCK_GUEST_ME, MOCK_MEMBER_ME } from '../mocks/me';
import { MOCK_PROFILE_FRIEND, MOCK_PROFILE_NOT_FRIEND, MOCK_PROFILE_SELF } from '../mocks/profile';
import {
  MOCK_GROUP_RESULT,
  MOCK_INVITE_PREVIEW,
  MOCK_TOURNAMENT_COMPLETED,
  MOCK_TOURNAMENT_GROUP_COMPLETED,
  MOCK_TOURNAMENT_IN_PROGRESS,
  MOCK_TOURNAMENT_ITEM_FRIEND,
  MOCK_TOURNAMENT_ITEM_READY,
  MOCK_TOURNAMENT_LIST,
  MOCK_TOURNAMENT_PENDING,
  MOCK_TOURNAMENT_PENDING_1ITEM,
  MOCK_TOURNAMENT_PENDING_3ITEMS,
  MOCK_TOURNAMENT_PENDING_4ITEMS,
  MOCK_TOURNAMENT_PENDING_AS_PARTICIPANT,
} from '../mocks/tournament';
import { MOCK_WISHLIST_ENTRIES, MOCK_WISH_DETAIL } from '../mocks/wish';

/**
 * SSR(serverApi·RSC 레이아웃·미들웨어) 발 API 요청을 받아주는 목 스텁 서버 — node:http 내장만 사용.
 *
 * page.route 는 브라우저 발 요청만 가로챌 수 있는데, tournament/[id]/layout.tsx 처럼
 * RSC 가 직접 await 하는 요청(접근 권한 확인)은 서버에서 나가므로 이 스텁이 응답한다.
 * 목 데이터는 e2e/mocks 상수를 page.route fixture 와 공유한다 — 단일 소스.
 *
 * 등록되지 않은 경로는 404 에러 규약으로 응답한다 — prefetchQuery 는 조용히 실패하고
 * 클라이언트 재요청이 page.route 목으로 처리되므로 결정성이 유지된다.
 */
const SSR_MOCK_ROUTES: Record<string, unknown> = {
  [`GET ${ENDPOINTS.TOURNAMENTS}`]: createApiSuccess(MOCK_TOURNAMENT_LIST),
  /** 상태 전이는 SSR 목으로 표현 불가(경로당 고정 응답) — 상태·개수 변형마다 토너먼트 id 를 분리한다 */
  [`GET ${ENDPOINTS.TOURNAMENT(1)}`]: createApiSuccess(MOCK_TOURNAMENT_PENDING),
  [`GET ${ENDPOINTS.TOURNAMENT(2)}`]: createApiSuccess(MOCK_TOURNAMENT_IN_PROGRESS),
  [`GET ${ENDPOINTS.TOURNAMENT(3)}`]: createApiSuccess(MOCK_TOURNAMENT_COMPLETED),
  [`GET ${ENDPOINTS.TOURNAMENT(4)}`]: createApiSuccess(MOCK_TOURNAMENT_GROUP_COMPLETED),
  [`GET ${ENDPOINTS.TOURNAMENT(11)}`]: createApiSuccess(MOCK_TOURNAMENT_PENDING_1ITEM),
  [`GET ${ENDPOINTS.TOURNAMENT(13)}`]: createApiSuccess(MOCK_TOURNAMENT_PENDING_3ITEMS),
  [`GET ${ENDPOINTS.TOURNAMENT(14)}`]: createApiSuccess(MOCK_TOURNAMENT_PENDING_4ITEMS),
  /** 참여자(isOwner=false) 시점 — 아이템 편집 권한 spec (id 5) */
  [`GET ${ENDPOINTS.TOURNAMENT(5)}`]: createApiSuccess(MOCK_TOURNAMENT_PENDING_AS_PARTICIPANT),
  [`GET ${ENDPOINTS.TOURNAMENT_ITEM(1, 11)}`]: createApiSuccess(MOCK_TOURNAMENT_ITEM_READY),
  [`GET ${ENDPOINTS.TOURNAMENT_ITEM(5, 52)}`]: createApiSuccess(MOCK_TOURNAMENT_ITEM_FRIEND),
  [`GET ${ENDPOINTS.TOURNAMENT_GROUP_RESULT(4)}`]: createApiSuccess(MOCK_GROUP_RESULT),
  /** 요청의 ?code= 는 무시된다 — 스텁은 pathname 만 매칭 */
  [`GET ${ENDPOINTS.TOURNAMENT_INVITE_PREVIEW_BY_CODE}`]: createApiSuccess(MOCK_INVITE_PREVIEW),
  [`GET ${ENDPOINTS.NOTIFICATIONS}`]: {
    ...createApiSuccess({ items: [], unreadCount: 0 }),
    pageResponse: { nextCursor: null, hasNext: false },
  },
  [`GET ${ENDPOINTS.WISHLISTS}`]: createApiSuccess(MOCK_WISHLIST_ENTRIES),
  [`GET ${ENDPOINTS.WISHLIST(1)}`]: createApiSuccess(MOCK_WISH_DETAIL),
  [`GET ${ENDPOINTS.FOLDERS}`]: createApiSuccess(MOCK_FOLDERS),
  [`GET ${ENDPOINTS.FRIENDS}`]: createApiSuccess(createFriendsResponse(MOCK_FRIENDS)),
  [`GET ${ENDPOINTS.BLOCKS}`]: createApiSuccess(createBlocksResponse(MOCK_BLOCKED_USERS)),
  [`GET ${ENDPOINTS.WISHLISTS_COUNT}`]: createApiSuccess({ count: MOCK_WISHLIST_ENTRIES.length }),
  [`GET ${ENDPOINTS.PROFILE(MOCK_PROFILE_NOT_FRIEND.userId)}`]:
    createApiSuccess(MOCK_PROFILE_NOT_FRIEND),
  [`GET ${ENDPOINTS.PROFILE(MOCK_PROFILE_FRIEND.userId)}`]: createApiSuccess(MOCK_PROFILE_FRIEND),
  [`GET ${ENDPOINTS.PROFILE(MOCK_PROFILE_SELF.userId)}`]: createApiSuccess(MOCK_PROFILE_SELF),
  [`GET ${ENDPOINTS.PROFILE_FOLDER(MOCK_FOLDER_OWNER_ID, MOCK_EXPLORE_FOLDER.folderId)}`]:
    createApiSuccess(MOCK_EXPLORE_FOLDER),
  [`GET ${ENDPOINTS.EXPLORE_RECENT}`]: createApiSuccess(createRecentWishes()),
  [`GET ${ENDPOINTS.EXPLORE_FRIENDS}`]: createApiSuccess(MOCK_FRIEND_WISHES),
  [`GET ${ENDPOINTS.EXPLORE_PICKS}`]: createApiSuccess(MOCK_EXPLORE_PICKS),
  [`GET ${ENDPOINTS.EXPLORE_PICK(MOCK_EXPLORE_PICK.pickId)}`]: createApiSuccess(MOCK_EXPLORE_PICK),
  [`GET ${ENDPOINTS.EXPLORE_PICK_CANDIDATES(MOCK_EXPLORE_PICK.pickId)}`]: createApiSuccess(
    MOCK_EXPLORE_PICK_CANDIDATES
  ),
  [`GET ${ENDPOINTS.EXPLORE_WISH(MOCK_EXPLORE_WISH.wishId)}`]: createApiSuccess(MOCK_EXPLORE_WISH),
  /** 방금 담긴 위시 첫 카드에서 상세로 들어가는 흐름용 */
  [`GET ${ENDPOINTS.EXPLORE_WISH(RECENT_CARD_WISH_ID)}`]: createApiSuccess({
    ...MOCK_EXPLORE_WISH,
    wishId: RECENT_CARD_WISH_ID,
  }),
  [`GET ${ENDPOINTS.EXPLORE_WISH(MOCK_NO_FOLDER_EXPLORE_WISH.wishId)}`]: createApiSuccess(
    MOCK_NO_FOLDER_EXPLORE_WISH
  ),
  [`GET ${ENDPOINTS.EXPLORE_WISH(MOCK_PRIVATE_EXPLORE_WISH.wishId)}`]:
    createApiSuccess(MOCK_PRIVATE_EXPLORE_WISH),
};

const readCookie = (req: http.IncomingMessage, name: string) =>
  req.headers.cookie
    ?.split(';')
    .map(part => part.trim())
    .find(part => part.startsWith(`${name}=`))
    ?.slice(name.length + 1);

const readTokenRole = (req: http.IncomingMessage, cookieName: string): 'GUEST' | 'MEMBER' => {
  const token = readCookie(req, cookieName);

  try {
    const payload = JSON.parse(Buffer.from(token?.split('.')[1] ?? '', 'base64url').toString());
    return payload.role === 'GUEST' ? 'GUEST' : 'MEMBER';
  } catch {
    return 'MEMBER';
  }
};

/**
 * me 는 요청 토큰(access_token 쿠키)의 role 클레임과 정합시킨다 — 서버 게이트 판정과 me 응답이
 * 항상 같은 유저를 가리키도록. 'me' 는 루트 layout 이 pending 으로 dehydrate 해 브라우저 목으로
 * 테스트별 덮어쓰기가 불가하므로, `applyGuestToken` 이 심은 게스트 토큰이 곧 게스트 me 가 된다.
 */
const resolveMe = (req: http.IncomingMessage) =>
  createApiSuccess(readTokenRole(req, 'access_token') === 'GUEST' ? MOCK_GUEST_ME : MOCK_MEMBER_ME);

/**
 * 테스트가 `setSsrEmpty` 로 심은 쿠키에 이 경로가 있으면 빈 목록을 응답한다.
 * 조회(GET)에만 적용한다 — 같은 경로의 POST 등 다른 메서드까지 빈 응답이 되면 안 된다.
 */
const isEmptyRequested = (req: http.IncomingMessage, pathname: string) => {
  if (req.method !== 'GET') return false;

  const cookie = readCookie(req, SSR_EMPTY_COOKIE);
  if (!cookie) return false;

  return decodeURIComponent(cookie).split(',').includes(pathname);
};

/** 목록이 배열이 아니라 객체로 감싸진 응답의 빈 값 — 등록 안 된 경로는 빈 배열 */
const SSR_EMPTY_DATA: Record<string, unknown> = {
  [ENDPOINTS.EXPLORE_RECENT]: { updatedAt: null, wishes: [] },
  [ENDPOINTS.EXPLORE_FRIENDS]: { friends: [], wishes: [] },
  [ENDPOINTS.EXPLORE_PICKS]: { updatedAt: null, picks: [] },
};

type StatusOverrideT = { status: number; code: string };

/** 테스트가 `setSsrStatus` 로 심은 쿠키가 이 라우트를 가리키면 그 status·code — 라우트 등록 여부와 무관 */
const readStatusOverride = (
  req: http.IncomingMessage,
  routeKey: string
): StatusOverrideT | null => {
  const cookie = readCookie(req, SSR_STATUS_COOKIE);
  if (!cookie) return null;

  const [overriddenRouteKey, statusAndCode = ''] = decodeURIComponent(cookie).split('=');
  if (overriddenRouteKey !== routeKey) return null;

  const [status, code = 'E2E_SSR_STATUS'] = statusAndCode.split(':');
  const parsedStatus = Number(status);
  return Number.isInteger(parsedStatus) ? { status: parsedStatus, code } : null;
};

/** 테스트가 `setSsrDelay` 로 심은 쿠키가 이 라우트를 가리키면 늦출 시간(ms) — 로딩 화면 검증용 */
const readDelayOverride = (req: http.IncomingMessage, routeKey: string) => {
  const cookie = readCookie(req, SSR_DELAY_COOKIE);
  if (!cookie) return 0;

  const [delayedRouteKey, delayMs] = decodeURIComponent(cookie).split('=');
  if (delayedRouteKey !== routeKey) return 0;

  const parsedDelayMs = Number(delayMs);
  return Number.isInteger(parsedDelayMs) ? parsedDelayMs : 0;
};

const TOKEN_TTL_SECONDS = 60 * 60;

type AuthTokensResponseT = {
  role: 'GUEST' | 'MEMBER';
  cookieTokenSub: string;
  bodyTokenSub: string;
  extraBody?: Record<string, unknown>;
};

/** 백엔드는 web 에 Set-Cookie 로, app 에 body 로 토큰을 준다 */
const respondAuthTokens = (
  res: http.ServerResponse,
  { role, cookieTokenSub, bodyTokenSub, extraBody }: AuthTokensResponseT
) => {
  const cookieToken = () => createFakeJwt(TOKEN_TTL_SECONDS, role, cookieTokenSub);
  const bodyToken = () => createFakeJwt(TOKEN_TTL_SECONDS, role, bodyTokenSub);
  const cookieOptions = `Path=/; SameSite=Lax; Max-Age=${TOKEN_TTL_SECONDS}`;

  res.writeHead(200, {
    'content-type': 'application/json',
    'set-cookie': [
      `access_token=${cookieToken()}; ${cookieOptions}`,
      `refresh_token=${cookieToken()}; ${cookieOptions}`,
    ],
  });
  res.end(
    JSON.stringify(
      createApiSuccess({ accessToken: bodyToken(), refreshToken: bodyToken(), ...extraBody })
    )
  );
};

const respondJson = (res: http.ServerResponse, status: number, body: unknown) => {
  res.writeHead(status, { 'content-type': 'application/json' });
  res.end(JSON.stringify(body));
};

/**
 * 스텁 서버를 띄운다. 이미 다른 세션(UI 모드 등)이 같은 포트에 띄워둔 경우
 * null 을 반환하고 기존 서버를 재사용한다 — UI 모드를 켜둔 채 CLI 실행 시 크래시 방지.
 */
export const startMockApiServer = (port: number) =>
  new Promise<http.Server | null>((resolve, reject) => {
    const handleRequest = (req: http.IncomingMessage, res: http.ServerResponse) => {
      const pathname = new URL(req.url ?? '/', `http://127.0.0.1:${port}`).pathname;
      const routeKey = `${req.method} ${pathname}`;

      const statusOverride = readStatusOverride(req, routeKey);
      if (statusOverride !== null)
        return respondJson(
          res,
          statusOverride.status,
          createApiError({ code: statusOverride.code })
        );

      /** 갱신 토큰의 role 은 갱신에 쓴 refresh_token 을 따른다 */
      if (routeKey === `POST ${ENDPOINTS.AUTH_TOKEN_REFRESH}`)
        return respondAuthTokens(res, {
          role: readTokenRole(req, 'refresh_token'),
          cookieTokenSub: REFRESHED_COOKIE_TOKEN_SUB,
          bodyTokenSub: REFRESHED_BODY_TOKEN_SUB,
        });
      /** 미들웨어(proxy)의 `/play` 무토큰 진입 게스트 자동 발급 */
      if (routeKey === `POST ${ENDPOINTS.AUTH_GUEST}`)
        return respondAuthTokens(res, {
          role: 'GUEST',
          cookieTokenSub: ISSUED_GUEST_TOKEN_SUB,
          bodyTokenSub: ISSUED_GUEST_TOKEN_SUB,
          extraBody: { user: MOCK_GUEST_ME },
        });
      if (routeKey === `GET ${ENDPOINTS.USER}`) return respondJson(res, 200, resolveMe(req));
      if (isEmptyRequested(req, pathname))
        return respondJson(res, 200, createApiSuccess(SSR_EMPTY_DATA[pathname] ?? []));

      if (!(routeKey in SSR_MOCK_ROUTES)) {
        return respondJson(res, 404, {
          ...createApiError({ code: 'E2E_SSR_UNMOCKED' }),
          debug: `SSR 목 스텁에 등록되지 않은 요청: ${routeKey}`,
        });
      }

      return respondJson(res, 200, SSR_MOCK_ROUTES[routeKey]);
    };

    const server = http.createServer((req, res) => {
      const pathname = new URL(req.url ?? '/', `http://127.0.0.1:${port}`).pathname;
      const delayMs = readDelayOverride(req, `${req.method} ${pathname}`);
      if (delayMs > 0) return void setTimeout(() => handleRequest(req, res), delayMs);

      return handleRequest(req, res);
    });

    /** 유휴 keep-alive 소켓을 서버가 닫는 순간 serverApi 가 재사용하면 ECONNRESET 이 나 SSR 이 에러 화면으로 떨어진다 */
    server.keepAliveTimeout = 0;

    server.on('error', (error: NodeJS.ErrnoException) => {
      if (error.code === 'EADDRINUSE') resolve(null);
      else reject(error);
    });

    server.listen(port, '127.0.0.1', () => resolve(server));
  });
