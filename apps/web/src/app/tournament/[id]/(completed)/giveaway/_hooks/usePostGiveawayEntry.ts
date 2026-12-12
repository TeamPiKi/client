import { ERROR_CODE } from '@piki/core';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { putImageToS3 } from '@/apis/putImageToS3';
import { QUERY_KEYS } from '@/consts/queryKeys';
import { getApiErrorCode, isGlobalNetError } from '@/utils/apiError';
import { getApiErrorMessage } from '@/utils/getApiErrorMessage';

import { postGiveawayCaptureUpload } from '../_apis/postGiveawayCaptureUpload';
import { postGiveawayEntry } from '../_apis/postGiveawayEntry';
import type { PostGiveawayEntryRequestT, PostGiveawayEntryResponseT } from '../_types/giveaway';

type UsePostGiveawayEntryOptionsT = {
  onSuccess?: (entry: PostGiveawayEntryResponseT) => void;
  onInstagramIdError?: (message: string) => void;
  onEmailError?: (message: string) => void;
};

export const usePostGiveawayEntry = ({
  onSuccess,
  onInstagramIdError,
  onEmailError,
}: UsePostGiveawayEntryOptionsT = {}) => {
  const queryClient = useQueryClient();

  const { mutate: postGiveawayEntryMutation, isPending: isPostGiveawayEntryPending } = useMutation({
    mutationFn: async ({
      capture,
      ...body
    }: { capture: File } & Omit<PostGiveawayEntryRequestT, 'captureImageKey'>) => {
      const upload = await postGiveawayCaptureUpload({
        contentType: capture.type,
        contentLength: capture.size,
      });
      await putImageToS3(upload, capture);

      return postGiveawayEntry({ ...body, captureImageKey: upload.imageKey });
    },
    onSuccess: entry => {
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.GIVEAWAY.MY_ENTRY });
      onSuccess?.(entry);
    },
    onError: error => {
      if (isGlobalNetError(error)) return;

      const code = getApiErrorCode(error);
      if (onInstagramIdError && code === ERROR_CODE.GIVEAWAY_INVALID_INSTAGRAM_ID) {
        onInstagramIdError(getApiErrorMessage(error));
        return;
      }
      if (onEmailError && code === ERROR_CODE.GIVEAWAY_INVALID_EMAIL) {
        onEmailError(getApiErrorMessage(error));
        return;
      }

      toast.error(getApiErrorMessage(error));
    },
  });

  return { postGiveawayEntryMutation, isPostGiveawayEntryPending };
};
