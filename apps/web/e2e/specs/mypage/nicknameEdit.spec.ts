import { ENDPOINTS } from '@/consts/api';
import { ROUTES } from '@/consts/route';

import { expect, test } from '@e2e/fixtures/mockApiFixture';
import { MOCK_MEMBER_ME } from '@e2e/mocks/me';
import { MOCK_PROFILE_SELF } from '@e2e/mocks/profile';

const NEW_NICKNAME = '피키새닉';

test('내 프로필에서 닉네임을 수정하면 내 프로필로 돌아가 바뀐 닉네임을 보여준다', async ({
  page,
  api,
}) => {
  api.get(ENDPOINTS.USER, MOCK_MEMBER_ME);

  await page.goto(ROUTES.PROFILE(MOCK_MEMBER_ME.id));
  await page.getByRole('link', { name: '프로필 수정' }).click();
  await expect(page.getByRole('heading', { name: '프로필 수정' })).toBeVisible();

  const submitButton = page.getByRole('button', { name: '수정하기' });
  await expect(submitButton).toBeDisabled();

  await page.getByRole('textbox').fill(NEW_NICKNAME);
  await expect(submitButton).toBeEnabled();

  const updatedMe = { ...MOCK_MEMBER_ME, nickname: NEW_NICKNAME };
  api.patch(ENDPOINTS.USER, updatedMe);
  api.get(ENDPOINTS.USER, updatedMe);
  api.get(ENDPOINTS.PROFILE(MOCK_MEMBER_ME.id), { ...MOCK_PROFILE_SELF, nickname: NEW_NICKNAME });

  const patchRequest = page.waitForRequest(
    request => request.method() === 'PATCH' && request.url().includes(ENDPOINTS.USER)
  );
  await submitButton.click();

  expect((await patchRequest).postDataJSON()).toEqual({ nickname: NEW_NICKNAME });
  await expect(page).toHaveURL(ROUTES.PROFILE(MOCK_MEMBER_ME.id));
  await expect(page.getByRole('heading', { level: 1, name: NEW_NICKNAME })).toBeVisible();
});

test('수정 화면 주소로 바로 들어와 저장해도 내 프로필로 이동한다', async ({ page, api }) => {
  api.get(ENDPOINTS.USER, MOCK_MEMBER_ME);

  await page.goto(ROUTES.MYPAGE_EDIT);
  await page.getByRole('textbox').fill(NEW_NICKNAME);

  api.patch(ENDPOINTS.USER, { ...MOCK_MEMBER_ME, nickname: NEW_NICKNAME });
  await page.getByRole('button', { name: '수정하기' }).click();

  await expect(page).toHaveURL(ROUTES.PROFILE(MOCK_MEMBER_ME.id));
});
