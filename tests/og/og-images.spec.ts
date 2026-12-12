import type { APIResponse } from "@playwright/test";
import { test, expect } from "../fixtures/wishlist";

// PNG 서명 뒤 IHDR 청크의 너비·높이(빅엔디언 4바이트씩)를 읽는다.
function readPngSize(bytes: Buffer) {
  expect(bytes.subarray(1, 4).toString("ascii")).toBe("PNG");
  return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
}

async function readImage(response: APIResponse) {
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toContain("image/png");
  const bytes = await response.body();
  expect(readPngSize(bytes)).toEqual({ width: 1200, height: 630 });
  return bytes;
}

test.describe("Open Graph Images", () => {
  // 화면 크기와 상관없는 이미지 응답 검사라 같은 검사를 두 번 돌리지 않도록 기본(mobile) 프로젝트에서만 실행한다.
  test.beforeEach(({}, testInfo) => {
    test.skip(testInfo.project.name !== "mobile", "화면과 상관없는 응답 검사");
  });

  test("serves the site image", async ({ request }) => {
    await readImage(await request.get("/opengraph-image"));
  });

  test("does not reveal a private wishlist in its image", async ({
    request,
    seedWishlist,
  }) => {
    const publicWishlist = await seedWishlist({
      title: "E2E 공개 OG 위시리스트",
      visibility: "public",
      items: [{ title: "E2E 공개 선물", targetAmount: 50_000 }],
    });
    const privateWishlist = await seedWishlist({
      title: "E2E 비공개 OG 위시리스트",
      visibility: "private",
      items: [{ title: "E2E 비공개 선물", targetAmount: 50_000 }],
    });

    const publicImage = await readImage(
      await request.get(`/wishlist/${publicWishlist.slug}/opengraph-image`),
    );
    const privateImage = await readImage(
      await request.get(`/wishlist/${privateWishlist.slug}/opengraph-image`),
    );
    const missingImage = await readImage(
      await request.get("/wishlist/e2e-no-such-wishlist/opengraph-image"),
    );

    // 없는 주소와 비공개 위시리스트는 같은 대체 이미지("위시리스트를 찾을 수 없어요")를 받는다.
    // 비공개 제목·선물이 그려지면 바이트가 달라진다.
    expect(privateImage.equals(missingImage)).toBe(true);
    // 공개 위시리스트는 자기 제목·선물로 그려 대체 이미지와 다르다.
    expect(publicImage.equals(missingImage)).toBe(false);
  });
});
