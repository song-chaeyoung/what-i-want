// spec: specs/guide-page.md

import { expect, test, type Page } from "@playwright/test";
import {
  BIRTHDAY_FUNDING_GUIDE as guide,
  GUIDE_EXAMPLE_COPY,
} from "@/src/lib/guide/birthday-funding";

const examples = guide.sections.flatMap((section) => section.examples ?? []);
const firstExample = examples[0];

async function openGuide(page: Page) {
  await page.goto(guide.path);
  await expect(
    page.getByRole("heading", { level: 1, name: guide.heading }),
  ).toBeVisible({ timeout: 30_000 });
}

test.describe("Guide example copy", () => {
  test.describe("when the clipboard works", () => {
    test.use({ permissions: ["clipboard-read", "clipboard-write"] });

    test("copies the example text and shows the copied label", async ({ page }) => {
      await openGuide(page);

      // 예시마다 복사 버튼이 하나씩 있다.
      await expect(
        page.getByRole("button", { name: GUIDE_EXAMPLE_COPY.label }),
      ).toHaveCount(examples.length);

      // 화면 읽기 프로그램에는 예시 이름이 함께 읽힌다. 복사 후 라벨이 바뀌므로 예시 카드 안에서 찾는다.
      const figure = page.getByRole("figure").filter({ hasText: firstExample.label });
      const button = figure.getByRole("button");
      await expect(button).toHaveAccessibleName(
        `${firstExample.label} ${GUIDE_EXAMPLE_COPY.label}`,
      );

      await button.click();

      await expect(button).toContainText(GUIDE_EXAMPLE_COPY.copied);
      await expect(page.getByText(GUIDE_EXAMPLE_COPY.success, { exact: true })).toBeVisible();
      await expect
        .poll(() => page.evaluate(() => navigator.clipboard.readText()))
        .toBe(firstExample.text);

      // 2초 뒤 라벨이 돌아온다.
      await expect(button).toContainText(GUIDE_EXAMPLE_COPY.label, { timeout: 5_000 });
    });
  });

  test("shows an error toast and keeps the label when copying fails", async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "clipboard", {
        value: { writeText: () => Promise.reject(new Error("denied")) },
        configurable: true,
      });
    });
    await openGuide(page);

    const button = page
      .getByRole("figure")
      .filter({ hasText: firstExample.label })
      .getByRole("button");
    await button.click();

    await expect(
      page
        .locator('[data-sonner-toast][data-type="error"]')
        .filter({ hasText: GUIDE_EXAMPLE_COPY.error }),
    ).toBeVisible();
    await expect(button).toContainText(GUIDE_EXAMPLE_COPY.label);
    await expect(button).not.toContainText(GUIDE_EXAMPLE_COPY.copied);
  });
});
