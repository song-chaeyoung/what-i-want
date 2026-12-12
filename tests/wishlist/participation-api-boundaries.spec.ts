// spec: specs/wishlist-participation.md
// seed: tests/wishlist/seed.spec.ts

import { inArray } from "drizzle-orm";
import { fundingLogs, messages, wishItems } from "@/src/lib/db/schema";
import { test, expect } from "../fixtures/wishlist";

// 화면은 비공개 위시리스트·숨긴 선물·다른 위시리스트의 선물을 보여 주지 않아서, 화면을 거치는 테스트로는
// 이 거절 규칙이 시험되지 않는다. 공개 참여 API를 직접 불러 확인한다.
// 화면의 서버 액션(`app/wishlist/[slug]/actions.ts`)도 같은 `submitPublicParticipation`을 쓴다.
test.describe("Participation API Boundaries", () => {
  // 화면 크기와 상관없는 서버 응답 검사라 같은 검사를 두 번 돌리지 않도록 기본(mobile) 프로젝트에서만 실행한다.
  test.beforeEach(({}, testInfo) => {
    test.skip(testInfo.project.name !== "mobile", "화면과 상관없는 응답 검사");
  });

  test("rejects private wishlists, hidden gifts, and gifts of other wishlists", async ({
    request,
    seedWishlist,
    e2eDb,
  }) => {
    const privateWishlist = await seedWishlist({
      title: "E2E 비공개 참여 위시리스트",
      visibility: "private",
      items: [
        { title: "비공개 선물", targetAmount: 100_000, fundedAmount: 10_000 },
      ],
    });
    const publicWishlist = await seedWishlist({
      title: "E2E 공개 참여 위시리스트",
      visibility: "public",
      items: [
        {
          title: "숨긴 선물",
          targetAmount: 100_000,
          fundedAmount: 10_000,
          status: "hidden",
        },
      ],
    });
    const otherWishlist = await seedWishlist({
      title: "E2E 다른 위시리스트",
      visibility: "public",
      items: [
        { title: "다른 사람 선물", targetAmount: 100_000, fundedAmount: 10_000 },
      ],
    });

    const participate = (slug: string, data: Record<string, unknown>) =>
      request.post(`/api/public/wishlists/${slug}/participation`, {
        data: { senderName: "E2E친구", body: "몰래 보내요", ...data },
      });

    // 비공개 위시리스트에는 축하 메시지도, 마음 보태기도 남길 수 없다.
    for (const data of [
      {},
      { wishItemId: privateWishlist.items[0].id, amount: 10_000 },
    ]) {
      const response = await participate(privateWishlist.slug, data);
      expect(response.status()).toBe(404);
      expect(await response.json()).toEqual({ error: "wishlist_not_found" });
    }

    // 공개 위시리스트라도 숨긴 선물과 다른 위시리스트의 선물에는 보탤 수 없다.
    for (const wishItemId of [
      publicWishlist.items[0].id,
      otherWishlist.items[0].id,
    ]) {
      const response = await participate(publicWishlist.slug, {
        wishItemId,
        amount: 10_000,
      });
      expect(response.status()).toBe(404);
      expect(await response.json()).toEqual({ error: "wish_not_found" });
    }

    // 거절된 요청은 메시지·후원 기록·모인 금액 어디에도 남지 않는다.
    const seeded = [privateWishlist, publicWishlist, otherWishlist];
    const wishlistIds = seeded.map((wishlist) => wishlist.wishlistId);
    const itemIds = seeded.map((wishlist) => wishlist.items[0].id);

    expect(
      await e2eDb
        .select()
        .from(messages)
        .where(inArray(messages.wishlistId, wishlistIds)),
    ).toHaveLength(0);
    expect(
      await e2eDb
        .select()
        .from(fundingLogs)
        .where(inArray(fundingLogs.wishItemId, itemIds)),
    ).toHaveLength(0);
    const items = await e2eDb
      .select({ fundedAmount: wishItems.fundedAmount })
      .from(wishItems)
      .where(inArray(wishItems.id, itemIds));
    expect(items.map((item) => item.fundedAmount)).toEqual([
      10_000, 10_000, 10_000,
    ]);
  });
});
