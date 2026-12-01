import {test, expect} from '@playwright/test';
test('visitor opens workspace without authentication', async ({page}) => {
  const authRequests = [];
  page.on('request', r => { if (r.url().includes('/auth/')) authRequests.push(r.url()); });
  await page.route('**/api/v1/artworks?*', r => r.fulfill({json:{success:true,data:{items:[],totalPages:0}}}));
  await page.goto('/');
  await expect(page.getByRole('heading',{name:'내 작품',exact:true})).toBeVisible();
  if (process.env.E2E_FAILURE_DRILL === '1') expect(false, 'Intentional screenshot artifact drill').toBe(true);
  await expect(page.getByLabel('이메일')).toHaveCount(0);
  await expect(page.getByLabel('비밀번호')).toHaveCount(0);
  await expect(page.getByRole('button',{name:/로그인|가입|로그아웃/})).toHaveCount(0);
  await page.getByRole('button',{name:/^(작품 등록|첫 작품 보호하기)$/}).click();
  await expect(page.getByRole('heading',{name:'새 작품 등록',exact:true})).toBeVisible();
  await expect(page.getByLabel('작품 제목')).toBeVisible();
  expect(authRequests).toEqual([]);
});
