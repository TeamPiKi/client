import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { isGlobalNetError } from '@/utils/apiError';
import { getApiErrorMessage } from '@/utils/getApiErrorMessage';
import { invalidateUserRelationQueries } from '@/utils/invalidateUserRelationQueries';

import { postFriend } from '../_apis/postFriend';

export const usePostFriend = () => {
  const queryClient = useQueryClient();

  const { mutate: postFriendMutation, isPending: isPostFriendPending } = useMutation({
    mutationFn: postFriend,
    onSuccess: (_, userId) => {
      toast.success('친구로 추가했어요.');
      return invalidateUserRelationQueries(queryClient, userId);
    },
    onError: error => {
      if (isGlobalNetError(error)) return;

      toast.error(getApiErrorMessage(error));
    },
  });

  return { postFriendMutation, isPostFriendPending };
};
