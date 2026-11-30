import type { QueryClient } from '@tanstack/react-query';

import { QUERY_KEYS } from '@/consts/queryKeys';

export const invalidateUserRelationQueries = (queryClient: QueryClient, userId: string) =>
  Promise.all([
    /** 신고 후 뒤로 돌아가는 프로필처럼 화면에 없는 프로필도 미리 다시 조회 */
    queryClient.invalidateQueries({
      queryKey: QUERY_KEYS.PROFILE.DETAIL(userId),
      refetchType: 'all',
    }),
    queryClient.invalidateQueries({ queryKey: QUERY_KEYS.FRIEND.LIST }),
    queryClient.invalidateQueries({ queryKey: QUERY_KEYS.FRIEND.BLOCKED }),
    queryClient.invalidateQueries({ queryKey: QUERY_KEYS.EXPLORE.ALL }),
  ]);
