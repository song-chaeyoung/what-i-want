// spec: specs/wishlist-participation.md

import { test, expect } from "../fixtures/wishlist";

test("account reveal dialog keeps focus inside and returns it on escape", async ({
  page,
  seedWishlist,
}) => {
  const { slug, items } = await seedWishlist({
    title: "E2E 계좌 모달 위시리스트",
    items: [{ title: "무선 이어폰", targetAmount: 100_000, fundedAmount: 30_000 }],
    bankAccount: {
      bankName: "E2E은행",
      accountHolder: "김친구",
      accountNumber: "123-456-789012",
      visibility: "always_visible",
    },
  });
  const itemId = items[0].id;

  await page.goto(`/wishlist/${slug}`);
  await expect(
    page.getByRole("heading", { level: 1, name: "E2E 계좌 모달 위시리스트" }),
  ).toBeVisible({ timeout: 30_000 });

  const card = page.getByRole("article").filter({ hasText: "무선 이어폰" });
  await card.getByText("이 선물에 마음 보태기", { exact: true }).click();
  await card.getByRole("spinbutton", { name: "보낼 마음" }).fill("10000");
  await card.getByRole("textbox", { name: "이름" }).fill("후원친구");
  await card.getByRole("textbox", { name: "메시지" }).fill("이어폰 사는 데 보태세요");
  await card.getByRole("button", { name: "마음 보내기" }).click();

  const dialog = page.getByRole("dialog", { name: "마음이 전해졌어요" });
  const copyButton = dialog.getByRole("button", { name: "계좌번호 복사" });
  const createLink = dialog.getByRole("link", { name: "나도 만들기" });
  const closeButton = dialog.getByRole("button", { name: "닫기" });

  await expect(dialog).toBeVisible({ timeout: 15_000 });
  await expect(dialog).toHaveAccessibleDescription(
    "아래 계좌로 보내주시면 전달이 완료돼요.",
  );
  await expect(copyButton).toBeFocused();

  await page.keyboard.press("Tab");
  await expect(createLink).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(closeButton).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(copyButton).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(closeButton).toBeFocused();

  await page.mouse.click(8, 8);
  await expect(dialog).toBeVisible();
  await page.locator("[data-slot=dialog-overlay]").click({
    position: { x: 8, y: 8 },
    force: true,
  });
  await expect(dialog).toBeVisible();

  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.locator(`#participation-submit-${itemId}`)).toBeFocused();
});
