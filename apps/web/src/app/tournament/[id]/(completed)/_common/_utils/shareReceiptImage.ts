import { toBlob } from 'html-to-image';

import { RECEIPT_IMAGE_SIZE_PX, getReceiptImageProxyPath } from '@/consts/receiptImage';
import { cropImage, loadImage } from '@/utils/cropImage';
import { blobToBase64 } from '@/utils/handleImage';

const FILE_NAME = 'piki-receipt.png';
const MIME = 'image/png';
const TRANSPARENT_IMAGE =
  'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

/** 공유 이미지 가로 폭 (디자인 스펙) — 캡처 대상 실제 폭에 맞춰 pixelRatio 를 역산한다 */
export const SHARE_IMAGE_WIDTH = 1080;

const DIRECT_IMAGE_TIMEOUT_MS = 5_000;
const PROXY_IMAGE_TIMEOUT_MS = 10_000;

const withTimeout = <T>(promise: Promise<T>, ms: number): Promise<T> =>
  new Promise<T>((resolve, reject) => {
    const timeoutId = window.setTimeout(() => reject(new Error('TIMEOUT')), ms);
    promise.then(
      value => {
        window.clearTimeout(timeoutId);
        resolve(value);
      },
      error => {
        window.clearTimeout(timeoutId);
        reject(error);
      }
    );
  });

/** 폰트(Kode Mono)·이미지가 모두 로드된 뒤 캡처해야 변형 없이 동일하게 나온다 */
const waitForAssets = async (element: HTMLElement) => {
  if (typeof document !== 'undefined' && 'fonts' in document) {
    await withTimeout(document.fonts.ready, 3_000).catch(() => null);
  }

  await Promise.all(
    [...element.querySelectorAll('img')].map(img => {
      if (img.complete && img.naturalWidth > 0) return Promise.resolve();
      return withTimeout(
        new Promise(resolve => {
          img.addEventListener('load', () => resolve(null), { once: true });
          img.addEventListener('error', () => resolve(null), { once: true });
        }),
        3_000
      ).catch(() => null);
    })
  );
};

const fetchImageBlob = async (src: string, init: RequestInit) => {
  const response = await fetch(src, init);
  if (!response.ok) throw new Error('RECEIPT_IMAGE_FETCH_FAILED');
  return response.blob();
};

/** 직접 읽을 수 있는 사진은 그대로 받고, CORS 를 허용하지 않는 쇼핑몰 사진만 서버를 거친다 */
const getProductImageBlob = (src: string) =>
  fetchImageBlob(src, {
    /** 화면용 <img> 가 CORS 헤더 없이 캐시한 응답을 재사용하면 읽기가 막힘 */
    cache: 'reload',
    signal: AbortSignal.timeout(DIRECT_IMAGE_TIMEOUT_MS),
  }).catch(() =>
    fetchImageBlob(getReceiptImageProxyPath(src), {
      signal: AbortSignal.timeout(PROXY_IMAGE_TIMEOUT_MS),
    })
  );

const getShrunkImageDataUrl = async (src: string) => {
  const objectUrl = URL.createObjectURL(await getProductImageBlob(src));
  try {
    const { naturalWidth, naturalHeight } = await loadImage(objectUrl);
    const side = Math.min(naturalWidth, naturalHeight);
    const centerSquare = {
      x: (naturalWidth - side) / 2,
      y: (naturalHeight - side) / 2,
      width: side,
      height: side,
    };
    const blob = await cropImage(objectUrl, centerSquare, {
      outputMaxPixels: RECEIPT_IMAGE_SIZE_PX ** 2,
    });
    return `data:${blob.type};base64,${await blobToBase64(blob)}`;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
};

/**
 * 상품 사진을 작은 data URL 로 바꿔 둔다.
 * NOTE: Safari 는 용량 큰 사진이 든 SVG 를 디코드가 끝나기 전에 그려 사진이 모두 빠짐
 */
const inlineProductImages = (element: HTMLElement) =>
  Promise.all(
    [...element.querySelectorAll('img')].map(async img => {
      /** 끝내 받지 못한 사진은 빈 칸으로 두고 캡처는 계속함 */
      img.src = await getShrunkImageDataUrl(img.src).catch(() => TRANSPARENT_IMAGE);
      await img.decode().catch(() => null);
    })
  );

/**
 * 영수증 DOM 을 PNG blob 으로 캡처한다.
 *
 * `html-to-image` 사용 — `html2canvas` 가 Tailwind v4 의 `lab()`/`oklch()` 컬러를 파싱하지 못해
 * 모던 CSS 컬러 스페이스를 지원하는 라이브러리로 교체.
 *
 * 결과 폭은 항상 SHARE_IMAGE_WIDTH 로 고정 — 기기 dpr 과 무관하게 동일한 이미지가 나온다.
 */
export const captureReceiptImage = async (element: HTMLElement): Promise<Blob> => {
  await waitForAssets(element);
  await inlineProductImages(element);

  const elementWidth = element.offsetWidth || SHARE_IMAGE_WIDTH;
  const pixelRatio = SHARE_IMAGE_WIDTH / elementWidth;

  const blob = await toBlob(element, {
    pixelRatio,
    imagePlaceholder: TRANSPARENT_IMAGE,
    onImageErrorHandler: () => null,
  });
  if (!blob) throw new Error('영수증 이미지 변환 실패');

  return blob;
};

/**
 * 공유 시트가 이미 떠 있는데 navigator.share() 를 다시 부르면 나는 에러.
 * 브라우저마다 이름이 갈린다 — Chrome 계열은 InvalidStateError, Safari 는 NotAllowedError.
 */
const CONCURRENT_SHARE_ERROR_NAMES = ['InvalidStateError', 'NotAllowedError'];

/**
 * 캡처된 blob 을 시스템 공유 시트로 전달 (카톡 등 앱 선택은 사용자 몫).
 *
 * @returns 'shared' 공유 완료 · 'cancelled' 사용자가 시트를 닫음 ·
 *          'busy' 이미 공유 진행 중 · 'unsupported' 파일 공유 미지원
 */
export const shareReceiptImageFile = async (
  blob: Blob
): Promise<'shared' | 'cancelled' | 'busy' | 'unsupported'> => {
  const file = new File([blob], FILE_NAME, { type: MIME });

  if (typeof navigator?.canShare !== 'function' || !navigator.canShare({ files: [file] })) {
    return 'unsupported';
  }

  try {
    await navigator.share({ files: [file] });
    return 'shared';
  } catch (error) {
    if (!(error instanceof DOMException)) return 'unsupported';
    if (error.name === 'AbortError') return 'cancelled';
    // 연타로 인한 중복 호출까지 미지원으로 뭉뚱그리면 엉뚱한 안내가 나간다.
    if (CONCURRENT_SHARE_ERROR_NAMES.includes(error.name)) return 'busy';
    return 'unsupported';
  }
};
