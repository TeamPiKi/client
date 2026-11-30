import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { deleteUserBlock } from '@/apis/deleteUserBlock';
import { isGlobalNetError } from '@/utils/apiError';
import { getApiErrorMessage } from '@/utils/getApiErrorMessage';
import { invalidateUserRelationQueries } from '@/utils/invalidateUserRelationQueries';

export const useDeleteUserBlock = ({
  onSuccess,
}: { onSuccess?: (userId: string) => void } = {}) => {
  const queryClient = useQueryClient();

  const { mutate: deleteUserBlockMutation, isPending: isDeleteUserBlockPending } = useMutation({
    mutationFn: deleteUserBlock,
    onSuccess: async (_, userId) => {
      await invalidateUserRelationQueries(queryClient, userId);
      toast.success('차단을 해제했어요.');
      onSuccess?.(userId);
    },
    onError: error => {
      if (isGlobalNetError(error)) return;

      toast.error(getApiErrorMessage(error));
    },
  });

  return { deleteUserBlockMutation, isDeleteUserBlockPending };
};
