// spec: specs/wishlist-participation.md
// seed: tests/wishlist/seed.spec.ts

import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { fundingLogs, messages, wishItems } from "@/src/lib/db/schema";
import { test, expect } from "../fixtures/wishlist";

// 참여 폼은 숨은 필드 `clientRequestId`를 함께 보내고, 저장소는 이 값의 unique 제약으로 같은 요청을 한 번만 반영한다
// (`src/lib/public-participation/repository.ts`). 그 단위 테스트는 소스 문자열만 보므로 실제 DB에서 금액이
// 두 번 더해지지 않는지를 여기서 확인한다.
test.describe("Participation Duplicate Request", () => {
  // 화면 크기와 상관없는 서버 응답 검사라 같은 검사를 두 번 돌리지 않도록 기본(mobile) 프로젝트에서만 실행한다.
  test.beforeEach(({}, testInfo) => {
    test.skip(testInfo.project.name !== "mobile", "화면과 상관없는 응답 검사");
  });

  test("records a retried request once and rejects a reused id with other content", async ({
    request,
    seedWishlist,
    e2eDb,
  }) => {
    const { slug, items } = await seedWishlist({
      title: "E2E 중복 제출 위시리스트",
      visibility: "public",
      items: [
        { title: "무선 이어폰", targetAmount: 100_000, fundedAmount: 30_000 },
      ],
    });
    const clientRequestId = randomUUID();
    const payload = {
      wishItemId: items[0].id,
      amount: 10_000,
      senderName: "재전송친구",
      body: "한 번만 보태요",
      clientRequestId,
    };
    const participate = (data: Record<string, unknown>) =>
      request.post(`/api/public/wishlists/${slug}/participation`, { data });

    // 응답을 받지 못한 쪽이 같은 요청을 다시 보내는 경우: 두 번 모두 성공으로 답하되 한 번만 반영한다.
    for (let attempt = 0; attempt < 2; attempt += 1) {
      const response = await participate(payload);
      expect(response.status()).toBe(201);
      expect(await response.json()).toEqual({ ok: true, kind: "funding" });
    }

    // 같은 요청 id에 다른 내용이 오면 재전송이 아니므로 거절한다.
    const conflict = await participate({ ...payload, amount: 20_000 });
    expect(conflict.status()).toBe(409);
    expect(await conflict.json()).toEqual({ error: "client_request_conflict" });

    const stored = await e2eDb
      .select()
      .from(messages)
      .where(eq(messages.clientRequestId, clientRequestId));
    expect(stored).toHaveLength(1);
    expect(stored[0].body).toBe("한 번만 보태요");

    const logs = await e2eDb
      .select({ amount: fundingLogs.amount })
      .from(fundingLogs)
      .where(eq(fundingLogs.messageId, stored[0].id));
    expect(logs).toEqual([{ amount: 10_000 }]);

    const [item] = await e2eDb
      .select({ fundedAmount: wishItems.fundedAmount })
      .from(wishItems)
      .where(eq(wishItems.id, items[0].id));
    expect(item.fundedAmount).toBe(40_000);
  });
});
