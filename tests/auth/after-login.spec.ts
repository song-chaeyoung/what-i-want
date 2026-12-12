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
  // location이 상대 경로여도 pathname만 비교하므로 기준 주소는 아무것이나 된다.
  return new URL(response.headers()["location"], "http://localhost").pathname;
}

test.describe("After Login Redirect", () => {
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
