import { test, expect } from "../fixtures/admin";
import { HOME_COPY } from "@/src/lib/design/copy";

// 홈 첫 화면의 두 버튼. 첫 버튼은 로그인 상태에 따라 문구와 이동 위치가 바뀐다(`app/page.tsx`의 `getHomeAccountCta`).
test.describe("Home CTA", () => {
  test("signed-out visitors start from login and can open the sample", async ({
    page,
  }) => {
    await page.goto("/");

    await expect(
      page.getByRole("link", { name: HOME_COPY.cta, exact: true }),
    ).toHaveAttribute("href", "/login", { timeout: 30_000 });

    // FAQ의 `생일 펀딩 예시 보기`와 구분하려고 exact로 찾는다.
    await page.getByRole("link", { name: "펀딩 예시 보기", exact: true }).click();
    await expect(page).toHaveURL(/\/sample$/, { timeout: 30_000 });
  });

  test("users who have not finished onboarding continue onboarding", async ({
    page,
    seedAdmin,
    signIn,
  }) => {
    const admin = await seedAdmin({ onboarded: false });
    await signIn(admin);
    await page.goto("/");

    await expect(
      page.getByRole("link", { name: "위시리스트 만들기 계속하기", exact: true }),
    ).toHaveAttribute("href", "/onboarding", { timeout: 30_000 });
    await expect(
      page.getByRole("link", { name: HOME_COPY.cta, exact: true }),
    ).toHaveCount(0);
  });

  test("onboarded users go to admin", async ({ page, seedAdmin, signIn }) => {
    const admin = await seedAdmin();
    await signIn(admin);
    await page.goto("/");

    await expect(
      page.getByRole("link", { name: "내 위시리스트 관리하기", exact: true }),
    ).toHaveAttribute("href", "/admin", { timeout: 30_000 });
    await expect(
      page.getByRole("link", { name: HOME_COPY.cta, exact: true }),
    ).toHaveCount(0);
  });
});
