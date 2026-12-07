import type { Page } from '@playwright/test';

import { ENDPOINTS } from '@/consts/api';

import type { ApiMockT } from '@e2e/fixtures/mockApiFixture';
import { expect, test } from '@e2e/fixtures/mockApiFixture';
import { MOCK_MEMBER_ME } from '@e2e/mocks/me';
import { MOCK_WISHLIST_ENTRIES, MOCK_WISH_ADDED_BY_LINK } from '@e2e/mocks/wish';

const MOCK_UPLOAD_URL_PREFIX = 'https://s3.example/e2e/wish-upload/';

/** 브라우저 <img> 가 바로 디코드할 수 있는 원본 — 크롭 화면 진입 검증용 */
const createPickedSvg = (color: string) =>
  '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="480" viewBox="0 0 320 480">' +
  `<rect width="320" height="480" fill="${color}"/>` +
  '</svg>';

const PICKED_FILES = [
  { name: 'first.svg', mimeType: 'image/svg+xml', buffer: Buffer.from(createPickedSvg('#34d399')) },
  {
    name: 'second.svg',
    mimeType: 'image/svg+xml',
    buffer: Buffer.from(createPickedSvg('#60a5fa')),
  },
];

/** JPEG SOF 마커에서 출력 크기를 읽는다 — 크롭이 실제로 적용됐는지 검증용 */
const getJpegSize = (buffer: Buffer) => {
  for (let index = 2; index < buffer.length - 9; index += 1) {
    if (buffer[index] !== 0xff) continue;
    const marker = buffer[index + 1];
    if (marker === 0xc0 || marker === 0xc2)
      return { height: buffer.readUInt16BE(index + 5), width: buffer.readUInt16BE(index + 7) };
  }
  return null;
};

const openImageDialog = async (page: Page, api: ApiMockT) => {
  api.get(ENDPOINTS.USER, MOCK_MEMBER_ME);
  api.getPage(ENDPOINTS.WISHLISTS, MOCK_WISHLIST_ENTRIES);
  api.get(ENDPOINTS.WISHLISTS_COUNT, { count: MOCK_WISHLIST_ENTRIES.length });

  await page.goto('/wish');
  await page.getByRole('button', { name: /상품 추가하기/ }).click();
  await expect(page.getByRole('dialog', { name: '위시 담기' })).toBeVisible();
  await page.getByRole('button', { name: /이미지로 담기/ }).click();
  await expect(page.getByRole('dialog', { name: '이미지로 담기' })).toBeVisible();
};

test('여러 장을 고르면 에디터가 열리고, 손대지 않은 장도 JPEG 로 바뀌어 업로드된다', async ({
  page,
  api,
}) => {
  await openImageDialog(page, api);

  await page.locator('input[type="file"]').setInputFiles(PICKED_FILES);

  const editor = page.getByRole('dialog', { name: '이미지 편집' });
  await expect(editor).toBeVisible();

  /** 가이드 화면에서 시작하고, 모든 장을 띄워보기 전엔 완료할 수 없다 */
  await expect(editor.getByRole('button', { name: '자르기 가이드 보기' })).toHaveAttribute(
    'aria-current',
    'true'
  );
  await expect(editor.getByText('이미지, 이름, 가격이 보이도록 잘라주세요.')).toBeVisible();
  await expect(
    editor.getByRole('img', { name: '상품 이미지, 이름, 가격이 모두 들어가게 자른 예시' })
  ).toBeVisible();
  await expect(editor.getByRole('button', { name: '완료' })).toBeDisabled();

  await editor.getByRole('button', { name: '1번째 사진 편집' }).click();
  await expect(editor.getByRole('button', { name: '1번째 사진 편집, 확인함' })).toHaveAttribute(
    'aria-current',
    'true'
  );
  await expect(editor.getByRole('button', { name: '2번째 사진 편집', exact: true })).toBeVisible();

  /** Cropper 준비(opacity-0 해제) 뒤에도 완료가 닫혀 있어야 모든 장 확인 조건이 검증된다 */
  await expect(editor.locator('.image-crop-editor > div')).toHaveCSS('opacity', '1');
  await expect(editor.getByRole('button', { name: '완료' })).toBeDisabled();

  /** 첫 장만 크롭 — 손대지 않은 둘째 장은 크기 그대로 JPEG 로 가야 한다 */
  const handleBox = await editor.locator('.cropper-point.point-se').boundingBox();
  if (!handleBox) throw new Error('crop handle not found');
  await page.mouse.move(handleBox.x + handleBox.width / 2, handleBox.y + handleBox.height / 2);
  await page.mouse.down();
  await page.mouse.move(handleBox.x - 80, handleBox.y - 120, { steps: 10 });
  await page.mouse.up();
  const croppedBox = await editor.locator('.cropper-crop-box').boundingBox();

  /** 하단 썸네일로 장 이동 — 마지막 장까지 띄우면 완료가 열린다 */
  await editor.getByRole('button', { name: '2번째 사진 편집' }).click();
  await expect(editor.getByRole('button', { name: '2번째 사진 편집, 확인함' })).toHaveAttribute(
    'aria-current',
    'true'
  );
  await expect(editor.getByRole('button', { name: '완료' })).toBeEnabled();

  /** 첫 장으로 돌아와도 크롭한 영역이 그대로 남아 있어야 한다 */
  await editor.getByRole('button', { name: '1번째 사진 편집' }).click();
  await expect(editor.getByRole('button', { name: '완료' })).toBeEnabled();
  await expect
    .poll(async () => (await editor.locator('.cropper-crop-box').boundingBox())?.width)
    .toBeCloseTo(croppedBox?.width ?? 0, 0);

  api.post(ENDPOINTS.WISH_IMAGE_PRESIGNED, {
    uploads: [
      { imageKey: 'key-1', uploadUrl: `${MOCK_UPLOAD_URL_PREFIX}1`, contentType: 'image/jpeg' },
      { imageKey: 'key-2', uploadUrl: `${MOCK_UPLOAD_URL_PREFIX}2`, contentType: 'image/jpeg' },
    ],
  });
  api.post(ENDPOINTS.WISH_IMAGE_CONFIRM, [MOCK_WISH_ADDED_BY_LINK]);

  const putBodies: Record<string, { contentType?: string; body?: Buffer | null }> = {};
  await page.route(`${MOCK_UPLOAD_URL_PREFIX}*`, async route => {
    putBodies[route.request().url()] = {
      contentType: route.request().headers()['content-type'],
      body: route.request().postDataBuffer(),
    };
    await route.fulfill({ status: 200, body: '' });
  });

  const presignRequestPromise = page.waitForRequest(
    request =>
      request.method() === 'POST' &&
      new URL(request.url()).pathname === ENDPOINTS.WISH_IMAGE_PRESIGNED
  );
  const confirmRequestPromise = page.waitForRequest(
    request =>
      request.method() === 'POST' &&
      new URL(request.url()).pathname === ENDPOINTS.WISH_IMAGE_CONFIRM
  );

  await editor.getByRole('button', { name: '완료' }).click();

  const presignBody = (await presignRequestPromise).postDataJSON() as {
    images: { contentType: string }[];
  };
  expect(presignBody.images.map(image => image.contentType)).toEqual(['image/jpeg', 'image/jpeg']);

  expect((await confirmRequestPromise).postDataJSON()).toEqual({ imageKeys: ['key-1', 'key-2'] });

  /** 크롭한 첫 장은 320x480 원본보다 작은 JPEG, 둘째 장은 원본 크기의 JPEG */
  const firstPut = putBodies[`${MOCK_UPLOAD_URL_PREFIX}1`];
  expect(firstPut?.contentType).toBe('image/jpeg');
  expect(firstPut?.body?.subarray(0, 3).toString('hex')).toBe('ffd8ff');
  const firstSize = firstPut?.body && getJpegSize(firstPut.body);
  expect(firstSize?.width).toBeLessThan(320);
  expect(firstSize?.height).toBeLessThan(480);

  const secondPut = putBodies[`${MOCK_UPLOAD_URL_PREFIX}2`];
  expect(secondPut?.contentType).toBe('image/jpeg');
  expect(secondPut?.body && getJpegSize(secondPut.body)).toEqual({ width: 320, height: 480 });

  await expect(editor).toBeHidden();
  await expect(page.getByRole('dialog', { name: '이미지로 담기' })).toBeHidden();
});

test('크롭 박스 모서리를 끌어 줄이면 그 영역만 JPEG 로 업로드된다', async ({ page, api }) => {
  await openImageDialog(page, api);
  await page.locator('input[type="file"]').setInputFiles(PICKED_FILES[0] ?? []);

  const editor = page.getByRole('dialog', { name: '이미지 편집' });
  await expect(editor).toBeVisible();

  /** 한 장이어도 가이드에서 시작한다. 띄워야 완료가 열린다 */
  await expect(editor.getByRole('button', { name: '완료' })).toBeDisabled();
  await editor.getByRole('button', { name: '1번째 사진 편집' }).click();
  await expect(editor.getByRole('button', { name: '완료' })).toBeEnabled();

  /** 오른쪽 아래 핸들을 안쪽으로 끌어 크롭 박스를 절반 가까이 줄인다 */
  const handle = editor.locator('.cropper-point.point-se');
  await expect(handle).toBeVisible();
  const handleBox = await handle.boundingBox();
  if (!handleBox) throw new Error('crop handle not found');
  const startX = handleBox.x + handleBox.width / 2;
  const startY = handleBox.y + handleBox.height / 2;
  await page.mouse.move(startX, startY);
  await page.mouse.down();
  await page.mouse.move(startX - 80, startY - 120, { steps: 10 });
  await page.mouse.up();

  api.post(ENDPOINTS.WISH_IMAGE_PRESIGNED, {
    uploads: [
      { imageKey: 'key-1', uploadUrl: `${MOCK_UPLOAD_URL_PREFIX}1`, contentType: 'image/jpeg' },
    ],
  });
  api.post(ENDPOINTS.WISH_IMAGE_CONFIRM, [MOCK_WISH_ADDED_BY_LINK]);

  let putBody: Buffer | null | undefined;
  await page.route(`${MOCK_UPLOAD_URL_PREFIX}*`, async route => {
    putBody = route.request().postDataBuffer();
    await route.fulfill({ status: 200, body: '' });
  });
  const confirmRequestPromise = page.waitForRequest(
    request =>
      request.method() === 'POST' &&
      new URL(request.url()).pathname === ENDPOINTS.WISH_IMAGE_CONFIRM
  );

  await editor.getByRole('button', { name: '완료' }).click();
  await confirmRequestPromise;

  const size = putBody && getJpegSize(putBody);
  expect(size).not.toBeNull();
  /** 원본 320x480 보다 양쪽 다 작아야 자유 비율 크롭이 실제로 반영된 것 */
  expect(size?.width).toBeLessThan(320);
  expect(size?.height).toBeLessThan(480);
  await expect(editor).toBeHidden();
});

/** 한 장을 골라 편집 없이 완료하고, S3 로 올라간 바이트를 돌려준다 */
const uploadWithoutEditing = async (
  page: Page,
  api: ApiMockT,
  file: { name: string; mimeType: string; buffer: Buffer }
) => {
  await openImageDialog(page, api);
  await page.locator('input[type="file"]').setInputFiles(file);

  const editor = page.getByRole('dialog', { name: '이미지 편집' });
  await editor.getByRole('button', { name: '1번째 사진 편집' }).click();
  await expect(editor.locator('.image-crop-editor > div')).toHaveCSS('opacity', '1');

  api.post(ENDPOINTS.WISH_IMAGE_PRESIGNED, {
    uploads: [
      { imageKey: 'key-1', uploadUrl: `${MOCK_UPLOAD_URL_PREFIX}1`, contentType: 'image/jpeg' },
    ],
  });
  api.post(ENDPOINTS.WISH_IMAGE_CONFIRM, [MOCK_WISH_ADDED_BY_LINK]);

  let putBody: Buffer | null = null;
  await page.route(`${MOCK_UPLOAD_URL_PREFIX}*`, async route => {
    putBody = route.request().postDataBuffer();
    await route.fulfill({ status: 200, body: '' });
  });

  await editor.getByRole('button', { name: '완료' }).click();
  await expect(editor).toBeHidden();

  if (!putBody) throw new Error('S3 upload not found');
  return putBody as Buffer;
};

test('길게 캡처한 화면은 글자가 읽히는 폭을 유지하고, 5MB 를 넘어도 줄여서 올린다', async ({
  page,
  api,
}) => {
  const longCapture =
    '<svg xmlns="http://www.w3.org/2000/svg" width="1170" height="8000" viewBox="0 0 1170 8000">' +
    `<rect width="1170" height="8000" fill="#34d399"/><!--${'x'.repeat(6 * 1024 * 1024)}--></svg>`;

  const uploaded = await uploadWithoutEditing(page, api, {
    name: 'capture.svg',
    mimeType: 'image/svg+xml',
    buffer: Buffer.from(longCapture),
  });

  const size = getJpegSize(uploaded);
  expect(size?.width).toBeGreaterThan(750);
  expect((size?.width ?? 0) * (size?.height ?? 0)).toBeLessThanOrEqual(2048 * 2048 * 1.01);
});

test('회전 정보만 세로인 휴대폰 사진은 똑바로 선 JPEG 로 올린다', async ({ page, api }) => {
  /** 저장된 픽셀은 480x320 가로, EXIF 방향 6 이라 보이는 모습은 320x480 세로. 저장된 왼쪽 아래가 보이는 왼쪽 위가 된다 */
  const landscapeJpeg = Buffer.from(
    await page.evaluate(() => {
      const canvas = document.createElement('canvas');
      canvas.width = 480;
      canvas.height = 320;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('canvas context not found');
      ctx.fillStyle = '#0000ff';
      ctx.fillRect(0, 0, 480, 320);
      ctx.fillStyle = '#ff0000';
      ctx.fillRect(0, 160, 240, 160);
      return canvas.toDataURL('image/jpeg').split(',')[1] ?? '';
    }),
    'base64'
  );
  const exifOrientation6 = Buffer.from(
    'ffe10022457869660000' + '4d4d002a000000080001' + '01120003000000010006000000000000',
    'hex'
  );

  const uploaded = await uploadWithoutEditing(page, api, {
    name: 'portrait.jpg',
    mimeType: 'image/jpeg',
    buffer: Buffer.concat([
      landscapeJpeg.subarray(0, 2),
      exifOrientation6,
      landscapeJpeg.subarray(2),
    ]),
  });

  expect(getJpegSize(uploaded)).toEqual({ width: 320, height: 480 });
  expect(uploaded.includes('Exif')).toBe(false);

  /** 반대로 돌아가도 크기는 같으므로 빨간 칸이 왼쪽 위에 있는지 본다 */
  const isRedByCorner = await page.evaluate(async base64 => {
    const image = new Image();
    image.src = `data:image/jpeg;base64,${base64}`;
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = image.width;
    canvas.height = image.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('canvas context not found');
    ctx.drawImage(image, 0, 0);
    const isRed = (x: number, y: number) => {
      const [red = 0, , blue = 0] = ctx.getImageData(x, y, 1, 1).data;
      return red > 200 && blue < 60;
    };
    return {
      topLeft: isRed(40, 60),
      topRight: isRed(280, 60),
      bottomLeft: isRed(40, 420),
      bottomRight: isRed(280, 420),
    };
  }, uploaded.toString('base64'));
  expect(isRedByCorner).toEqual({
    topLeft: true,
    topRight: false,
    bottomLeft: false,
    bottomRight: false,
  });
});

test('에디터에서 뒤로 가면 업로드 없이 이미지 선택 다이얼로그로 돌아온다', async ({
  page,
  api,
}) => {
  await openImageDialog(page, api);
  await page.locator('input[type="file"]').setInputFiles(PICKED_FILES);

  const editor = page.getByRole('dialog', { name: '이미지 편집' });
  await expect(editor).toBeVisible();

  let presignCallCount = 0;
  await page.route(`**${ENDPOINTS.WISH_IMAGE_PRESIGNED}`, async route => {
    presignCallCount += 1;
    await route.abort();
  });

  await editor.getByRole('button', { name: '뒤로가기' }).click();

  await expect(editor).toBeHidden();
  await expect(page.getByRole('dialog', { name: '이미지로 담기' })).toBeVisible();
  expect(presignCallCount).toBe(0);
});

test('브라우저가 디코드하지 못하는 이미지는 편집 불가 안내 후 원본 그대로 업로드한다', async ({
  page,
  api,
}) => {
  await openImageDialog(page, api);
  await page.locator('input[type="file"]').setInputFiles({
    name: 'photo.heic',
    mimeType: 'image/heic',
    buffer: Buffer.from('not-an-image'),
  });

  const editor = page.getByRole('dialog', { name: '이미지 편집' });
  await expect(editor).toBeVisible();

  /** 편집 불가 장도 가이드에서 띄워야 확인으로 친다 */
  await expect(editor.getByRole('button', { name: '완료' })).toBeDisabled();
  await editor.getByRole('button', { name: '1번째 사진 편집' }).click();
  await expect(editor.getByText('이 이미지는 편집할 수 없어요.')).toBeVisible();
  await expect(editor.getByRole('button', { name: '완료' })).toBeEnabled();

  api.post(ENDPOINTS.WISH_IMAGE_PRESIGNED, {
    uploads: [
      { imageKey: 'key-1', uploadUrl: `${MOCK_UPLOAD_URL_PREFIX}1`, contentType: 'image/heic' },
    ],
  });
  api.post(ENDPOINTS.WISH_IMAGE_CONFIRM, [MOCK_WISH_ADDED_BY_LINK]);
  await page.route(`${MOCK_UPLOAD_URL_PREFIX}*`, route => route.fulfill({ status: 200, body: '' }));

  const presignRequestPromise = page.waitForRequest(
    request =>
      request.method() === 'POST' &&
      new URL(request.url()).pathname === ENDPOINTS.WISH_IMAGE_PRESIGNED
  );

  await editor.getByRole('button', { name: '완료' }).click();

  const presignBody = (await presignRequestPromise).postDataJSON() as {
    images: { contentType: string }[];
  };
  expect(presignBody.images.map(image => image.contentType)).toEqual(['image/heic']);
  await expect(editor).toBeHidden();
});
