import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { deleteFriend } from '@/apis/deleteFriend';
import { isGlobalNetError } from '@/utils/apiError';
import { getApiErrorMessage } from '@/utils/getApiErrorMessage';
import { invalidateUserRelationQueries } from '@/utils/invalidateUserRelationQueries';

export const useDeleteFriend = ({ onSuccess }: { onSuccess?: (userId: string) => void } = {}) => {
  const queryClient = useQueryClient();

  const { mutate: deleteFriendMutation, isPending: isDeleteFriendPending } = useMutation({
    mutationFn: deleteFriend,
    onSuccess: async (_, userId) => {
      await invalidateUserRelationQueries(queryClient, userId);
      toast.success('친구를 삭제했어요.');
      onSuccess?.(userId);
    },
    onError: error => {
      if (isGlobalNetError(error)) return;

      toast.error(getApiErrorMessage(error));
    },
  });

  return { deleteFriendMutation, isDeleteFriendPending };
};
