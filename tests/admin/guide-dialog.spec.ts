import { expect, test } from "../fixtures/admin";
import { adminMenu } from "../support/admin-menu";

test("opens the guide from ?guide=1", async ({ page, seedAdmin, signIn }) => {
  const admin = await seedAdmin();
  await signIn(admin);
  await page.goto("/admin?guide=1");

  await expect(page.getByRole("dialog")).toBeVisible({ timeout: 30_000 });
  await expect(
    page.getByRole("heading", { name: "이제 위시리스트를 만들어볼까요?" }),
  ).toBeVisible();
});

test("opens the guide from the menu", async ({ page, seedAdmin, signIn }) => {
  const admin = await seedAdmin();
  await signIn(admin);
  await page.goto("/admin");

  // 모바일은 사이드바(제목 `위시리스트 관리` 포함)가 숨겨지므로, 두 화면 모두에 있는 메뉴 링크로 화면이 뜬 것을 확인한다.
  const guideLink = adminMenu(page).getByRole("link", { name: "사용 가이드" });
  await expect(guideLink).toBeVisible({ timeout: 30_000 });
  // 안내는 hydration 뒤 effect에서 localStorage를 읽고 열리므로, 메뉴가 보인 직후의 dialog 0개 단언은
  // 항상 참이라 넣지 않는다. 이미 본 안내가 다시 열리지 않는지는 admin-guide-first-visit.spec.ts가
  // hydration 이후 신호(저장 토스트·URL 정리) 뒤에 확인한다.

  await guideLink.click();

  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "이제 위시리스트를 만들어볼까요?" }),
  ).toBeVisible();
});
