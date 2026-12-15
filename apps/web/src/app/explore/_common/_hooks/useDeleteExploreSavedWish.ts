import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { deleteWish } from '@/apis/deleteWish';
import { isGlobalNetError } from '@/utils/apiError';
import { getApiErrorMessage } from '@/utils/getApiErrorMessage';
import { syncDeletedWishQueries } from '@/utils/syncDeletedWishQueries';

/** 탐색 하트로 담은 내 위시 삭제 — 탐색 전부터 갖고 있던 상품도 같은 위시라 함께 삭제됨 */
export const useDeleteExploreSavedWish = () => {
  const queryClient = useQueryClient();

  const { mutate: deleteExploreSavedWishMutation, isPending: isDeleteExploreSavedWishPending } =
    useMutation({
      mutationFn: deleteWish,
      onSuccess: (_, savedWishId) => syncDeletedWishQueries(queryClient, [savedWishId]),
      onError: error => {
        if (isGlobalNetError(error)) return;

        toast.error(getApiErrorMessage(error));
      },
    });

  return { deleteExploreSavedWishMutation, isDeleteExploreSavedWishPending };
};
