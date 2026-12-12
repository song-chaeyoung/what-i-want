import { test, expect } from "../fixtures/admin";

// Google·Kakao 버튼은 외부 OAuth로 넘어가므로 누르지 않는다.
test.describe("Login Page", () => {
  test("renders social sign-in for signed-out visitors", async ({ page }) => {
    await page.goto("/login");

    await expect(
      page.getByRole("heading", { level: 1, name: "로그인" }),
    ).toBeVisible({ timeout: 30_000 });
    await expect(page.getByText("만 14세 이상만 가입할 수 있어요.")).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Google로 계속하기" }),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Kakao로 계속하기" }),
    ).toBeVisible();
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      "content",
      "noindex, nofollow",
    );
  });

  test("shows only known notices", async ({ page }) => {
    const underageNotice =
      "만 14세 미만은 가입할 수 없어 로그인 정보를 삭제했어요. 생일 연도를 잘못 고르셨다면 다시 로그인해주세요.";

    const noticeAlert = page.locator('[data-slot="alert"]');

    await page.goto("/login?notice=under_minimum_age");
    await expect(page.getByText(underageNotice)).toBeVisible({
      timeout: 30_000,
    });
    await expect(noticeAlert).toHaveCount(1);

    // 상속 속성 이름을 넣어도 안내 상자가 생기지 않아야 한다(Object.hasOwn 가드).
    await page.goto("/login?notice=constructor");
    await expect(
      page.getByRole("heading", { level: 1, name: "로그인" }),
    ).toBeVisible({ timeout: 30_000 });
    await expect(noticeAlert).toHaveCount(0);
  });

  test("sends signed-in users to admin or onboarding", async ({
    page,
    seedAdmin,
    signIn,
    context,
  }) => {
    const onboarded = await seedAdmin();
    await signIn(onboarded);
    await page.goto("/login");
    await expect(page).toHaveURL(/\/admin$/, { timeout: 30_000 });

    // 최종 URL만 보면 `/admin` 레이아웃이 온보딩 전 사용자를 다시 `/onboarding`으로 보내서
    // 로그인 화면이 `/admin`으로 잘못 보내도 가려진다. 페이지의 redirect는 307이 아니라 응답 안의
    // 리다이렉트 지시로 오므로, 브라우저가 `/admin`을 한 번도 요청하지 않았는지를 본다.
    await context.clearCookies();
    const pending = await seedAdmin({ onboarded: false });
    await signIn(pending);
    const requestedPaths: string[] = [];
    page.on("request", (request) => {
      // 지금 Next는 응답 안의 redirect를 문서 이동으로 처리하지만, 클라이언트 라우터의 RSC 요청
      // (`/admin?_rsc=...`)으로 바뀌어도 잡히도록 함께 센다. 링크 미리 불러오기(prefetch)는 이동이 아니라 뺀다.
      const headers = request.headers();
      const isRouterRequest =
        headers["rsc"] === "1" && !headers["next-router-prefetch"];
      if (request.isNavigationRequest() || isRouterRequest) {
        requestedPaths.push(new URL(request.url()).pathname);
      }
    });
    await page.goto("/login");
    await expect(page).toHaveURL(/\/onboarding$/, { timeout: 30_000 });
    expect(requestedPaths).not.toContain("/admin");
  });
});
