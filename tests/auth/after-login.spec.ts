import type { Page } from "@playwright/test";
import { test, expect } from "../fixtures/admin";

// OAuth 로그인 뒤 돌아오는 `/auth/after-login`이 상태에 맞는 곳으로 보내는지 본다.
// 최종 URL만 보면 `/admin` 레이아웃이 온보딩 전 사용자를 다시 `/onboarding`으로 보내서 이 경로의 실수가 가려지므로,
// 이 경로가 직접 돌려주는 첫 리다이렉트(`location`)를 확인한다.
async function firstRedirectPath(page: Page) {
  const response = await page.request.get("/auth/after-login", {
    maxRedirects: 0,
  });

  expect(response.status()).toBe(307);
  // 상대 경로는 요청한 주소 기준으로 풀고, 다른 호스트(예: `.env.local`의 3000 포트)로 보내면 경로가 맞아도 실패시킨다.
  const requestUrl = new URL(response.url());
  const location = new URL(response.headers()["location"], requestUrl);
  expect(location.origin).toBe(requestUrl.origin);
  return location.pathname;
}

test.describe("After Login Redirect", () => {
  // 화면 크기와 상관없는 서버 응답 검사라 같은 검사를 두 번 돌리지 않도록 기본(mobile) 프로젝트에서만 실행한다.
  test.beforeEach(({}, testInfo) => {
    test.skip(testInfo.project.name !== "mobile", "화면과 상관없는 응답 검사");
  });

  test("sends signed-out visitors to login", async ({ page }) => {
    expect(await firstRedirectPath(page)).toBe("/login");

    await page.goto("/auth/after-login");
    await expect(
      page.getByRole("heading", { level: 1, name: "로그인" }),
    ).toBeVisible({ timeout: 30_000 });
  });

  test("sends users who have not finished onboarding to onboarding", async ({
    page,
    seedAdmin,
    signIn,
  }) => {
    const admin = await seedAdmin({ onboarded: false });
    await signIn(admin);

    expect(await firstRedirectPath(page)).toBe("/onboarding");
  });

  test("sends onboarded users to admin", async ({ page, seedAdmin, signIn }) => {
    const admin = await seedAdmin();
    await signIn(admin);

    expect(await firstRedirectPath(page)).toBe("/admin");
  });
});
