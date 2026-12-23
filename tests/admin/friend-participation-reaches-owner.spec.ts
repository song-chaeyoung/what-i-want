// spec: specs/admin-management.md
// seed: tests/admin/seed.spec.ts

import { eq } from "drizzle-orm";
import { wishlists } from "@/src/lib/db/schema";
import { test, expect } from "../fixtures/admin";
import { adminMenu } from "../support/admin-menu";

// 다른 테스트는 친구 쪽(공개 페이지)과 주인 쪽(관리자)을 따로 보고, 주인 쪽 메시지는 seed 로 넣는다.
// 여기서는 친구가 실제 폼으로 보낸 것이 주인 화면까지 이어지는지만 본다.
test.describe("Message Management", () => {
  test("Friend Participation Reaches The Owner", async ({
    page,
    browser,
    seedAdmin,
    signIn,
    e2eDb,
  }) => {
    // 1. [사전 조건] 선물 1개가 있는 주인으로 로그인하고 `/admin/wishes` 를 엽니다.
    const admin = await seedAdmin({
      items: [
        { title: "무선 이어폰", targetAmount: 100_000, fundedAmount: 30_000 },
      ],
    });
    await signIn(admin);

    const menu = adminMenu(page);
    const anyBadge = menu.getByLabel(/^새 메시지/);
    const wishCard = page.locator("details").filter({
      has: page.getByRole("heading", { level: 3, name: "무선 이어폰" }),
    });

    await page.goto("/admin/wishes");
    await expect(menu).toBeVisible({ timeout: 30_000 });

    // expect: 새 메시지 배지가 없고 선물 카드가 `₩30,000 / ₩100,000` 이다.
    await expect(anyBadge).toHaveCount(0);
    await expect(wishCard.locator("summary")).toContainText("₩30,000 / ₩100,000");

    // 2. 로그인하지 않은 친구가 다른 브라우저 컨텍스트에서 공개 페이지를 열고 선물에 10,000원을 보탭니다.
    const friendContext = await browser.newContext();
    const friendPage = await friendContext.newPage();
    const friendToast = (text: string) =>
      friendPage.locator("[data-sonner-toast]").filter({ hasText: text });

    await friendPage.goto(`/wishlist/${admin.slug}`);
    const giftCard = friendPage
      .getByRole("article")
      .filter({ hasText: "무선 이어폰" });
    await giftCard
      .getByText("이 선물에 마음 보태기", { exact: true })
      .click({ timeout: 30_000 });
    await giftCard.getByRole("spinbutton", { name: "보낼 마음" }).fill("10000");
    await giftCard.getByRole("textbox", { name: "이름" }).fill("후원친구");
    await giftCard
      .getByRole("textbox", { name: "메시지" })
      .fill("이어폰에 보태요");
    await giftCard.getByRole("button", { name: "마음 보내기" }).click();

    // expect: 친구에게 성공 토스트가 보인다.
    await expect(friendToast("마음이 전해졌어요.")).toBeVisible({
      timeout: 15_000,
    });

    // 3. 같은 친구가 이름 없이 축하 메시지만 하나 더 보냅니다.
    const messageForm = friendPage
      .locator("details")
      .filter({ hasText: "gift note" });
    await messageForm.locator("summary").click();
    await messageForm
      .getByRole("textbox", { name: "메시지" })
      .fill("생일 축하해!");
    await messageForm.getByRole("button", { name: "마음 보내기" }).click();

    // expect: 친구에게 성공 토스트가 보인다.
    await expect(friendToast("축하 메시지가 전해졌어요.")).toBeVisible({
      timeout: 15_000,
    });
    await friendContext.close();

    // 4. 주인이 `/admin/wishes` 를 새로고침합니다.
    await page.reload();

    // expect: 배지 `새 메시지 2개` 가 보이고 선물 카드가 `₩40,000 / ₩100,000` 이 된다.
    await expect(menu.getByLabel("새 메시지 2개")).toBeVisible({
      timeout: 30_000,
    });
    await expect(wishCard.locator("summary")).toContainText("₩40,000 / ₩100,000");

    // 5. 메뉴의 `메시지함` 을 누릅니다.
    await menu.getByRole("link", { name: /^메시지함/ }).click();
    await expect(page).toHaveURL(/\/admin\/messages$/);

    // expect: 최신순으로 2행이다. 축하 메시지는 `익명`·`선물 없음`·`금액 없음`, 후원은 `후원친구`·`무선 이어폰`·`₩10,000` 이다.
    const rows = page.getByRole("article");
    await expect(rows).toHaveCount(2);
    for (const text of ["생일 축하해!", "익명", "선물 없음", "금액 없음"]) {
      await expect(rows.nth(0)).toContainText(text);
    }
    for (const text of ["이어폰에 보태요", "후원친구", "무선 이어폰", "₩10,000"]) {
      await expect(rows.nth(1)).toContainText(text);
    }

    // 6. 읽음 기록(`after()` 로 응답 뒤 저장)을 기다린 뒤 `/admin` 으로 이동합니다.
    await expect
      .poll(async () => {
        const [wishlist] = await e2eDb
          .select({ messagesReadAt: wishlists.messagesReadAt })
          .from(wishlists)
          .where(eq(wishlists.id, admin.wishlistId!));
        return wishlist.messagesReadAt;
      })
      .not.toBeNull();
    await page.goto("/admin");

    // expect: 홈 지표가 `메시지` 2개, `모인 금액` ₩40,000 이다.
    const metricValue = (label: string) =>
      page
        .getByRole("main")
        .getByText(label, { exact: true })
        .locator("xpath=..")
        .locator("p")
        .nth(1);
    await expect(metricValue("메시지")).toHaveText("2개", { timeout: 30_000 });
    await expect(metricValue("모인 금액")).toHaveText("₩40,000");

    // expect: 메시지함을 열어 봤으므로 배지가 없다(친구 폼이 저장한 시각이 읽은 시각보다 앞선다).
    await expect(menu).toBeVisible();
    await expect(anyBadge).toHaveCount(0);
  });
});
