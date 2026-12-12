import { clientApi } from '@/apis/client';
import { ENDPOINTS } from '@/consts/api';
import type { ApiResponseT } from '@/types/api';
import type { PresignedImageRequestT, PresignedImageResponseT } from '@/types/image';

export const postGiveawayCaptureUpload = async (body: PresignedImageRequestT) => {
  const { data } = await clientApi.post<ApiResponseT<PresignedImageResponseT>>(
    ENDPOINTS.GIVEAWAY_CAPTURE_UPLOAD,
    body
  );

  return data.data;
};
