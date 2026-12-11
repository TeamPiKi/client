'use client';

import {
  type ShareIntentPayloadT,
  WEBBRIDGE_MESSAGE_TYPE,
  WEB_REQ_READY_PAYLOAD_TYPE,
} from '@piki/core';
import { useIsFetching } from '@tanstack/react-query';
import { useCallback, useEffect, useRef } from 'react';
import { toast } from 'sonner';

import { usePostWishLink } from '@/hooks/usePostWishLink';
import { useWebBridgeMessage } from '@/hooks/useWebBridgeMessage';
import { URL_PATTERN, extractUrlFromText } from '@/utils/extractUrl';
import { WebBridge, isWebview } from '@/utils/webBridge';

const getUrlFromShareIntent = (payload: ShareIntentPayloadT): string | null => {
  if (payload.webUrl) {
    const trimmedWebUrl = payload.webUrl.trim();
    // 단일 URL 이면 그대로, 설명 텍스트가 섞여 있으면 URL 만 추출
    if (URL_PATTERN.test(trimmedWebUrl)) return trimmedWebUrl;
    const extractedFromWebUrl = extractUrlFromText(trimmedWebUrl);
    if (extractedFromWebUrl) return extractedFromWebUrl;
  }

  if (payload.text) return extractUrlFromText(payload.text);

  return null;
};

/** 앱 공유(ShareIntent)로 전달된 상품 URL을 위시리스트에 등록 */
export const useShareIntentWish = () => {
  const { postWishLinkMutation } = usePostWishLink({ isExternalShare: true });
  const isFetchingWishes = useIsFetching({ queryKey: ['wishlists'] }) > 0;

  const hasSentReadyRef = useRef(false);

  const handleShareIntent = useCallback(
    (payload: ShareIntentPayloadT) => {
      const url = getUrlFromShareIntent(payload);
      if (!url) {
        toast.error('공유된 링크를 찾을 수 없어요');
        return;
      }

      postWishLinkMutation(url);
    },
    [postWishLinkMutation]
  );

  /** RN에 share intent 수신 준비 완료 알림 */
  useEffect(() => {
    if (!isWebview() || isFetchingWishes || hasSentReadyRef.current) return;

    hasSentReadyRef.current = true;
    WebBridge.postMessage({
      type: WEBBRIDGE_MESSAGE_TYPE.WEB_REQ_READY,
      payload: {
        type: WEB_REQ_READY_PAYLOAD_TYPE.SHARE_INTENT,
      },
    });
  }, [isFetchingWishes]);

  useWebBridgeMessage(
    useCallback(
      message => {
        if (message.type === WEBBRIDGE_MESSAGE_TYPE.APP_RES_SHARE_INTENT)
          handleShareIntent(message.payload);
      },
      [handleShareIntent]
    )
  );
};
