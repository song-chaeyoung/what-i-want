// spec: specs/admin-management.md
// seed: tests/admin/seed.spec.ts

import { test, expect } from "../fixtures/admin";

// 공개 페이지는 메시지 본문을 보여 주지 않지만, 후원 메시지를 숨기면 그 금액이 선물의 모인 금액에서 빠진다.
// 공개 페이지는 300초 캐시(`src/lib/public-wishlist/cache.ts`)를 쓰므로 숨김·복구 뒤 캐시를 비우지 않으면
// 친구들에게 예전 금액이 보인다. 캐시가 채워진 상태에서 확인하려고 공개 페이지를 먼저 연다.
test.describe("Message Management", () => {
  test("Hiding A Funded Message Updates The Public Amount", async ({
    page,
    seedAdmin,
    signIn,
  }) => {
    const admin = await seedAdmin({
      items: [
        { title: "무선 이어폰", targetAmount: 100_000, fundedAmount: 40_000 },
      ],
      messages: [
        {
          senderName: "이친구",
          body: "이어폰에 보태요",
          wishItemIndex: 0,
          amount: 10_000,
        },
      ],
    });
    await signIn(admin);

    const publicCard = page
      .getByRole("article")
      .filter({ hasText: "무선 이어폰" });
    const openPublicPage = async () => {
      await page.goto(`/wishlist/${admin.slug}`);
      await expect(
        page.getByRole("heading", {
          level: 1,
          name: "E2E 관리자님의 위시리스트",
        }),
      ).toBeVisible({ timeout: 30_000 });
    };
    const messageRow = page
      .getByRole("article")
      .filter({ hasText: "이어폰에 보태요" });
    const toast = (text: string) =>
      page.locator("[data-sonner-toast]").filter({ hasText: text });

    await openPublicPage();
    await expect(publicCard.getByText("₩40,000", { exact: true })).toBeVisible();

    // 숨기면 10,000원이 빠진 금액이 공개 페이지에 바로 보인다.
    await page.goto("/admin/messages");
    await messageRow
      .getByRole("button", { name: "숨기기", exact: true })
      .click({ timeout: 30_000 });
    await page
      .getByRole("alertdialog", { name: "이 메시지를 숨길까요?" })
      .getByRole("button", { name: "숨기기", exact: true })
      .click();
    await expect(toast("메시지를 숨겼어요.")).toBeVisible();

    await openPublicPage();
    await expect(publicCard.getByText("₩30,000", { exact: true })).toBeVisible();

    // 복구하면 원래 금액으로 돌아온다.
    await page.goto("/admin/messages?filter=hidden");
    await messageRow
      .getByRole("button", { name: "숨김 해제", exact: true })
      .click({ timeout: 30_000 });
    await expect(toast("메시지를 복구했어요.")).toBeVisible();

    await openPublicPage();
    await expect(publicCard.getByText("₩40,000", { exact: true })).toBeVisible();
  });
});
