import { test, expect } from "@playwright/test";
import { BRAND_NAME } from "@/src/lib/design/copy";
import {
  LEGAL_EFFECTIVE_DATE,
  PRIVACY_POLICY,
  TERMS_OF_SERVICE,
} from "@/src/lib/legal/documents";

const documents = [
  { path: "/privacy", document: PRIVACY_POLICY },
  { path: "/terms", document: TERMS_OF_SERVICE },
];

test.describe("Legal Pages", () => {
  for (const { path, document } of documents) {
    test(`renders ${path}`, async ({ page }) => {
      await page.goto(path);

      await expect(
        page.getByRole("heading", { level: 1, name: document.title }),
      ).toBeVisible({ timeout: 30_000 });
      await expect(page).toHaveTitle(`${document.title} | ${BRAND_NAME}`);
      await expect(
        page.getByText(`시행일: ${LEGAL_EFFECTIVE_DATE}`),
      ).toBeVisible();

      // 문서의 조항이 빠짐없이 그려지는지 본다.
      await expect(page.getByRole("heading", { level: 2 })).toHaveCount(
        document.sections.length,
      );
      await expect(
        page.getByRole("heading", {
          level: 2,
          name: document.sections[0].heading,
        }),
      ).toBeVisible();

      const canonical = await page
        .locator('link[rel="canonical"]')
        .getAttribute("href");
      expect(new URL(canonical!, page.url()).pathname).toBe(path);

      await expect(
        page.getByRole("link", { name: BRAND_NAME }).first(),
      ).toHaveAttribute("href", "/");
    });
  }
});
