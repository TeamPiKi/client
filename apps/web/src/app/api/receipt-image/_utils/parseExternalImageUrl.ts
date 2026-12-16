import { isIP } from 'node:net';

import { isPublicIpAddress } from './isPublicIpAddress';

/** 요청해도 되는 외부 이미지 주소면 URL, 아니면 null. 도메인이 가리키는 IP 는 연결 시점에 따로 검사한다 */
export const parseExternalImageUrl = (value: string | null, base?: URL) => {
  if (!value || !URL.canParse(value, base)) return null;

  const url = new URL(value, base);
  if (url.protocol !== 'https:' || url.port || url.username || url.password) return null;

  const host = url.hostname.replace(/^\[|\]$/g, '');
  if (isIP(host) && !isPublicIpAddress(host)) return null;

  return url;
};
