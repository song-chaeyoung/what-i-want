// spec: specs/guide-page.md

import { expect, test, type Page } from "@playwright/test";
import { BIRTHDAY_FUNDING_GUIDE as guide } from "@/src/lib/guide/birthday-funding";

async function openGuide(page: Page) {
  const response = await page.goto(guide.path);
  // dev 서버의 첫 컴파일은 느릴 수 있다.
  await expect(
    page.getByRole("heading", { level: 1, name: guide.heading }),
  ).toBeVisible({ timeout: 30_000 });
  return response;
}

test.describe("Birthday funding guide", () => {
  test("loads with its own metadata and every section", async ({ page }) => {
    const response = await openGuide(page);

    // 1. 로그인 없이 열리고 다른 주소로 넘어가지 않는다.
    expect(response?.status()).toBe(200);
    expect(new URL(page.url()).pathname).toBe(guide.path);

    // 2. 이 페이지만의 제목·설명·검색 허용·canonical을 가진다.
    await expect(page).toHaveTitle(guide.title);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      "content",
      guide.description,
    );
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      "content",
      "index, follow",
    );
    // 호스트는 metadataBase에 따라 달라지므로 pathname만 본다.
    const canonicalHref = await page.locator('link[rel="canonical"]').getAttribute("href");
    expect(new URL(canonicalHref ?? "").pathname).toBe(guide.path);
    // 루트 OG 이미지를 이어받는다.
    await expect(page.locator('meta[property="og:image"]').first()).toHaveAttribute(
      "content",
      /opengraph-image/,
    );

    // 3. 문서의 섹션이 빠짐없이 그려진다.
    await expect(page.getByRole("heading", { level: 2 })).toHaveCount(guide.sections.length);
    for (const section of guide.sections) {
      await expect(
        page.getByRole("heading", { level: 2, name: section.heading }),
      ).toBeVisible();
    }
  });

  test("sends the create CTA to /login and the sample CTA to /sample", async ({ page }) => {
    await openGuide(page);

    await expect(page.getByRole("link", { name: "내 위시리스트 만들기" })).toHaveAttribute(
      "href",
      "/login",
    );
    await expect(page.getByRole("link", { name: "펀딩 예시 보기" })).toHaveAttribute(
      "href",
      "/sample",
    );
  });

  test("is linked from the home funding steps", async ({ page }) => {
    await page.goto("/");
    const steps = page.getByRole("region", { name: "생일 펀딩 만드는 법" });

    const guideLink = steps.getByRole("link", { name: "생일 펀딩 가이드 보기" });
    await expect(guideLink).toHaveAttribute("href", guide.path, { timeout: 30_000 });

    await guideLink.click();
    await expect(
      page.getByRole("heading", { level: 1, name: guide.heading }),
    ).toBeVisible({ timeout: 30_000 });
  });
});
