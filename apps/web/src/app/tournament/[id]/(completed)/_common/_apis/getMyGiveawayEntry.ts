import { clientApi } from '@/apis/client';
import { ENDPOINTS } from '@/consts/api';
import type { ApiResponseT } from '@/types/api';

import type { GetMyGiveawayEntryResponseT } from '../_types/giveaway';

export const getMyGiveawayEntry = async () => {
  const { data } = await clientApi.get<ApiResponseT<GetMyGiveawayEntryResponseT>>(
    ENDPOINTS.GIVEAWAY_ENTRIES_ME
  );

  return data.data;
};
