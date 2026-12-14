import type { QueryClient } from '@tanstack/react-query';

import { QUERY_KEYS } from '@/consts/queryKeys';

import { updateExploreSavedState } from './updateExploreSavedState';

const removeDeletedWishCards = (data: unknown, wishIds: number[]): unknown => {
  if (Array.isArray(data))
    return data
      .filter(
        item =>
          !(
            typeof item === 'object' &&
            item !== null &&
            'wishId' in item &&
            typeof item.wishId === 'number' &&
            wishIds.includes(item.wishId)
          )
      )
      .map(item => removeDeletedWishCards(item, wishIds));
  if (typeof data !== 'object' || data === null) return data;

  return Object.fromEntries(
    Object.entries(data).map(([key, value]) => [key, removeDeletedWishCards(value, wishIds)])
  );
};

export const syncDeletedWishQueries = async (queryClient: QueryClient, wishIds: number[]) => {
  queryClient.invalidateQueries({ queryKey: ['wishlists'] });
  queryClient.invalidateQueries({ queryKey: ['folders'] });
  /** 보고 있는 상세는 남겨 화면을 떠나기 전에 지운 위시를 다시 조회하지 않음 */
  wishIds.forEach(wishId => {
    queryClient.removeQueries({ queryKey: ['wish', wishId], type: 'inactive' });
    queryClient.removeQueries({ queryKey: QUERY_KEYS.EXPLORE.WISH(wishId), type: 'inactive' });
  });

  await queryClient.cancelQueries({ queryKey: QUERY_KEYS.EXPLORE.ALL });
  queryClient.setQueriesData({ queryKey: QUERY_KEYS.EXPLORE.ALL }, data =>
    updateExploreSavedState(
      removeDeletedWishCards(data, wishIds),
      node => typeof node.savedWishId === 'number' && wishIds.includes(node.savedWishId),
      { isInMyWish: false, savedWishId: null }
    )
  );
};
