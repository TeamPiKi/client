import { useQueryClient } from '@tanstack/react-query';

import { QUERY_KEYS } from '@/consts/queryKeys';
import { updateExploreSavedState } from '@/utils/updateExploreSavedState';

export const useExploreSavedCache = () => {
  const queryClient = useQueryClient();

  return async (
    isTarget: Parameters<typeof updateExploreSavedState>[1],
    nextState: Parameters<typeof updateExploreSavedState>[2]
  ) => {
    queryClient.invalidateQueries({ queryKey: ['wishlists'] });
    queryClient.invalidateQueries({ queryKey: ['folders'] });
    /** 담기 전에 시작된 조회가 늦게 끝나 바뀐 상태를 덮어쓰지 않도록 먼저 취소 */
    await queryClient.cancelQueries({ queryKey: QUERY_KEYS.EXPLORE.ALL });
    queryClient.setQueriesData({ queryKey: QUERY_KEYS.EXPLORE.ALL }, data =>
      updateExploreSavedState(data, isTarget, nextState)
    );
  };
};
