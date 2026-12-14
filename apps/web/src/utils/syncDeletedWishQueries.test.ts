import { QueryClient } from '@tanstack/react-query';
import { describe, expect, it } from 'vitest';

import { QUERY_KEYS } from '@/consts/queryKeys';

import { syncDeletedWishQueries } from './syncDeletedWishQueries';

const createCard = (wishId: number, savedWishId: number | null) => ({
  wishId,
  item: { name: `상품 ${wishId}` },
  isInMyWish: savedWishId !== null,
  savedWishId,
});

describe('syncDeletedWishQueries', () => {
  it('지운 위시를 담은 탐색 카드와 상세만 빈 하트로 바꾼다', async () => {
    const queryClient = new QueryClient();
    queryClient.setQueryData(QUERY_KEYS.EXPLORE.RECENT, {
      pages: [{ data: { wishes: [createCard(1, 100), createCard(2, 200), createCard(3, null)] } }],
      pageParams: [null],
    });
    queryClient.setQueryData(QUERY_KEYS.EXPLORE.WISH(1), createCard(1, 100));

    await syncDeletedWishQueries(queryClient, [100]);

    expect(queryClient.getQueryData(QUERY_KEYS.EXPLORE.RECENT)).toEqual({
      pages: [{ data: { wishes: [createCard(1, null), createCard(2, 200), createCard(3, null)] } }],
      pageParams: [null],
    });
    expect(queryClient.getQueryData(QUERY_KEYS.EXPLORE.WISH(1))).toEqual(createCard(1, null));
  });

  it('여러 위시를 지우면 각 위시를 담은 카드를 모두 빈 하트로 바꾼다', async () => {
    const queryClient = new QueryClient();
    queryClient.setQueryData(QUERY_KEYS.EXPLORE.FOLDER('user', 1), {
      wishes: [createCard(1, 100), createCard(2, 200), createCard(3, 300)],
    });

    await syncDeletedWishQueries(queryClient, [100, 300]);

    expect(queryClient.getQueryData(QUERY_KEYS.EXPLORE.FOLDER('user', 1))).toEqual({
      wishes: [createCard(1, null), createCard(2, 200), createCard(3, null)],
    });
  });

  it('지운 내 위시가 카드로 올라온 목록에서는 그 카드를 뺀다', async () => {
    const queryClient = new QueryClient();
    queryClient.setQueryData(QUERY_KEYS.EXPLORE.RECENT, {
      pages: [{ data: { wishes: [createCard(100, 100), createCard(1, 100), createCard(2, 200)] } }],
      pageParams: [null],
    });

    await syncDeletedWishQueries(queryClient, [100]);

    expect(queryClient.getQueryData(QUERY_KEYS.EXPLORE.RECENT)).toEqual({
      pages: [{ data: { wishes: [createCard(1, null), createCard(2, 200)] } }],
      pageParams: [null],
    });
  });

  it('화면에 없는 지운 위시 상세 캐시를 지운다', async () => {
    const queryClient = new QueryClient();
    queryClient.setQueryData(['wish', 100], { id: 100 });
    queryClient.setQueryData(['wish', 200], { id: 200 });
    queryClient.setQueryData(QUERY_KEYS.EXPLORE.WISH(100), createCard(100, 100));

    await syncDeletedWishQueries(queryClient, [100]);

    expect(queryClient.getQueryData(['wish', 100])).toBeUndefined();
    expect(queryClient.getQueryData(['wish', 200])).toEqual({ id: 200 });
    expect(queryClient.getQueryData(QUERY_KEYS.EXPLORE.WISH(100))).toBeUndefined();
  });
});
