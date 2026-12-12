import { test, expect } from "@playwright/test";

test.describe("Root Not Found", () => {
  test("shows the 404 page with a way home", async ({ page }) => {
    const response = await page.goto("/e2e-no-such-page");

    // 루트에는 loading.tsx가 없어 스트리밍 전에 404 상태가 정해진다.
    expect(response?.status()).toBe(404);
    await expect(
      page.getByRole("heading", { level: 1, name: "페이지를 찾을 수 없어요" }),
    ).toBeVisible({ timeout: 30_000 });

    await page.getByRole("link", { name: "처음으로" }).click();

    await expect(page).toHaveURL(/\/$/, { timeout: 30_000 });
  });
});
