import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { deleteWish } from '@/apis/deleteWish';
import { ROUTES } from '@/consts/route';
import { useBackWithFallback } from '@/hooks/useBackWithFallback';
import { getApiErrorStatus, isGlobalNetError } from '@/utils/apiError';
import { getApiErrorMessage } from '@/utils/getApiErrorMessage';
import { syncDeletedWishQueries } from '@/utils/syncDeletedWishQueries';

/** 위시 단건 삭제 */
export const useDeleteWish = (wishId: number) => {
  const backWithFallback = useBackWithFallback();
  const queryClient = useQueryClient();

  const { mutate: deleteWishMutation, isPending: isDeleteWishPending } = useMutation({
    mutationFn: () => deleteWish(wishId),
    onSuccess: async () => {
      await syncDeletedWishQueries(queryClient, [wishId]);
      toast.success('위시 상품이 삭제되었습니다.');
      backWithFallback(ROUTES.WISHLIST);
    },
    onError: error => {
      if (isGlobalNetError(error)) return;

      /**
       * 403: 위시 삭제 권한 없음
       * 404: 위시 존재하지 않음
       */
      toast.error(getApiErrorMessage(error));

      if (getApiErrorStatus(error) === 404) backWithFallback(ROUTES.WISHLIST);
    },
  });

  return { deleteWishMutation, isDeleteWishPending };
};
