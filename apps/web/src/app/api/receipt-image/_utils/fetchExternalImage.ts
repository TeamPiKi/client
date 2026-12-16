import { lookup } from 'node:dns';
import type { IncomingMessage } from 'node:http';
import { get } from 'node:https';
import type { LookupFunction } from 'node:net';

import { isPublicIpAddress } from './isPublicIpAddress';
import { parseExternalImageUrl } from './parseExternalImageUrl';

const MAX_REDIRECTS = 3;
const MAX_BYTES = 15 * 1024 * 1024;
const TIMEOUT_MS = 7_000;

/** 봇으로 보이는 UA 를 막는 쇼핑몰이 있다 */
const REQUEST_HEADERS = {
  accept: 'image/avif,image/webp,image/png,image/jpeg,image/*;q=0.8',
  'user-agent':
    'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1',
};

/**
 * NOTE: 미리 조회해 검사하면 실제 연결 때 다른 IP 로 바뀔 수 있어(DNS rebinding),
 * 연결에 쓰이는 조회 결과를 그 자리에서 검사한다
 */
const lookupPublicAddress: LookupFunction = (hostname, options, callback) => {
  lookup(hostname, { ...options, all: true }, (error, addresses) => {
    if (error) return callback(error, '');
    const [first] = addresses;
    if (!first || addresses.some(({ address }) => !isPublicIpAddress(address))) {
      return callback(new Error('NON_PUBLIC_ADDRESS'), '');
    }
    if (options.all) return callback(null, addresses);
    callback(null, first.address, first.family);
  });
};

const request = (url: URL, signal: AbortSignal) =>
  new Promise<IncomingMessage>((resolve, reject) => {
    get(url, { headers: REQUEST_HEADERS, lookup: lookupPublicAddress, signal }, resolve).on(
      'error',
      reject
    );
  });

const readBody = async (response: IncomingMessage) => {
  const chunks: Buffer[] = [];
  let size = 0;

  for await (const chunk of response) {
    size += chunk.length;
    if (size > MAX_BYTES) throw new Error('IMAGE_TOO_LARGE');
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
};

/** 외부 이미지를 받아 온다. 리다이렉트도 매번 같은 검사를 거친다 */
export const fetchExternalImage = async (initialUrl: URL) => {
  const signal = AbortSignal.timeout(TIMEOUT_MS);
  let url = initialUrl;

  for (let redirects = 0; redirects <= MAX_REDIRECTS; redirects += 1) {
    const response = await request(url, signal);
    const { statusCode = 0, headers } = response;

    if (statusCode === 200) return readBody(response);

    response.destroy();
    const nextUrl =
      statusCode >= 300 && statusCode < 400
        ? parseExternalImageUrl(headers.location ?? null, url)
        : null;
    if (!nextUrl) throw new Error(`IMAGE_RESPONSE_${statusCode}`);
    url = nextUrl;
  }

  throw new Error('TOO_MANY_REDIRECTS');
};
