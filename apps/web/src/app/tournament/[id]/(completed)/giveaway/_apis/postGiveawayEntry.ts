import { clientApi } from '@/apis/client';
import { ENDPOINTS } from '@/consts/api';
import type { ApiResponseT } from '@/types/api';

import type { PostGiveawayEntryRequestT, PostGiveawayEntryResponseT } from '../_types/giveaway';

export const postGiveawayEntry = async (body: PostGiveawayEntryRequestT) => {
  const { data } = await clientApi.post<ApiResponseT<PostGiveawayEntryResponseT>>(
    ENDPOINTS.GIVEAWAY_ENTRIES,
    body
  );

  return data.data;
};
