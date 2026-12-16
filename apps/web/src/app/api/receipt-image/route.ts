import type { NextRequest } from 'next/server';
import sharp from 'sharp';

import { RECEIPT_IMAGE_SIZE_PX } from '@/consts/receiptImage';

import { fetchExternalImage } from './_utils/fetchExternalImage';
import { parseExternalImageUrl } from './_utils/parseExternalImageUrl';

export const runtime = 'nodejs';
export const maxDuration = 15;

const ALLOWED_FORMATS = ['jpeg', 'png', 'webp', 'gif', 'heif'];
const MAX_INPUT_PIXELS = 50_000_000;

/** 같은 상품 사진은 CDN 이 응답해 함수 실행을 줄인다 */
const CACHE_CONTROL = 'public, max-age=86400, s-maxage=604800';

const createErrorResponse = (status: number) =>
  new Response(null, { status, headers: { 'Cache-Control': 'no-store' } });

/**
 * 공유용 영수증 캡처에 쓸 상품 사진을 같은 도메인에서 제공한다.
 * CORS 를 허용하지 않는 쇼핑몰 사진은 브라우저가 직접 읽을 수 없어 서버가 대신 받는다.
 */
export const GET = async (request: NextRequest) => {
  /** 다른 사이트가 이미지 프록시로 가져다 쓰는 것을 막는다 */
  if (request.headers.get('sec-fetch-site') !== 'same-origin') return createErrorResponse(403);

  const url = parseExternalImageUrl(request.nextUrl.searchParams.get('url'));
  if (!url) return createErrorResponse(400);

  try {
    const image = sharp(await fetchExternalImage(url), { limitInputPixels: MAX_INPUT_PIXELS });
    const { format } = await image.metadata();
    if (!ALLOWED_FORMATS.includes(format)) return createErrorResponse(415);

    const body = await image
      .rotate()
      .resize(RECEIPT_IMAGE_SIZE_PX, RECEIPT_IMAGE_SIZE_PX, { fit: 'cover' })
      .flatten({ background: '#fff' })
      .jpeg({ quality: 90 })
      .toBuffer();

    return new Response(new Uint8Array(body), {
      headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': CACHE_CONTROL },
    });
  } catch {
    /** 쇼핑몰이 거절하거나 늦는 경우 — 화면은 빈 칸으로 두므로 수집하지 않는다 */
    return createErrorResponse(502);
  }
};
