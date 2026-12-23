// spec: specs/admin-management.md
// seed: tests/admin/seed.spec.ts

import { eq } from "drizzle-orm";
import type { APIResponse } from "@playwright/test";
import {
  bankAccounts,
  messages,
  profiles,
  users,
  wishItems,
  wishlists,
} from "@/src/lib/db/schema";
import { test, expect } from "../fixtures/admin";

test.describe("Admin Login Boundary", () => {
  test.beforeEach(({}, testInfo) => {
    test.skip(testInfo.project.name !== "mobile", "화면과 상관없는 응답 검사");
  });

  test("Unauthenticated Settings And Account API Rejected", async ({
    page,
    seedAdmin,
    e2eDb,
  }) => {
    // 1. [사전 조건] 계좌까지 등록한 데이터 주인 B 를 만듭니다. `signIn` 은 호출하지 않습니다.
    const owner = await seedAdmin({
      displayName: "E2E 주인",
      items: [{ title: "캠핑 의자", targetAmount: 80_000 }],
      messages: [{ senderName: "김친구", body: "생일 축하해!" }],
      bankAccount: {
        bankName: "E2E은행",
        accountHolder: "E2E 주인",
        accountNumber: "123-456-789012",
        visibility: "copy_only",
      },
    });

    const expectLoginRedirect = (response: APIResponse) => {
      expect(response.status()).toBe(307);
      expect(new URL(response.headers()["location"]).pathname).toBe("/login");
    };

    // 2. 설정 조회(GET)와 JSON 저장 요청을 보냅니다.
    const getSettingsResponse = await page.request.get("/api/admin/settings");
    const jsonSettingsResponse = await page.request.post("/api/admin/settings", {
      data: { displayName: "바뀐 이름" },
    });

    // expect: 둘 다 상태 `401`, 본문이 `{ error: "unauthorized" }` 이다(계좌 정보가 담긴 설정이 나오지 않음).
    for (const response of [getSettingsResponse, jsonSettingsResponse]) {
      expect(response.status()).toBe(401);
      expect(await response.json()).toEqual({ error: "unauthorized" });
    }

    // 3. form 으로 설정 저장, 계좌 삭제, 위시리스트 초기화, 회원 탈퇴를 보냅니다.
    const formSettingsResponse = await page.request.post(
      "/api/admin/settings",
      {
        form: { displayName: "바뀐 이름", wishlistVisibility: "private" },
        maxRedirects: 0,
      },
    );
    const deleteBankAccountResponse = await page.request.post(
      "/api/admin/settings/bank-account",
      { form: { _method: "delete" }, maxRedirects: 0 },
    );
    const resetResponse = await page.request.post(
      "/api/admin/wishlist/reset",
      { maxRedirects: 0 },
    );
    const withdrawResponse = await page.request.post(
      "/api/admin/account/withdraw",
      { form: { _method: "delete" }, maxRedirects: 0 },
    );

    // expect: 모두 상태 `307`, `location` pathname 이 `/login` 이다.
    expectLoginRedirect(formSettingsResponse);
    expectLoginRedirect(deleteBankAccountResponse);
    expectLoginRedirect(resetResponse);
    expectLoginRedirect(withdrawResponse);

    // 4. 링크 미리보기를 요청합니다(외부 주소를 가져오기 전에 막혀야 함).
    const linkPreviewResponse = await page.request.get(
      "/api/admin/wishes/link-preview",
    );

    // expect: 상태 `401`, 본문이 `{ error: "unauthorized" }` 이다.
    expect(linkPreviewResponse.status()).toBe(401);
    expect(await linkPreviewResponse.json()).toEqual({ error: "unauthorized" });

    // 5. [e2eDb 조회, 코드 근거] B 의 데이터가 그대로인지 확인합니다.
    // expect: 사용자 행이 남아 있다(탈퇴되지 않음).
    const savedUsers = await e2eDb
      .select({ id: users.id })
      .from(users)
      .where(eq(users.id, owner.userId));
    expect(savedUsers).toHaveLength(1);

    // expect: 표시 이름이 `E2E 주인`, 위시리스트가 public 그대로이다.
    const [savedProfile] = await e2eDb
      .select({ displayName: profiles.displayName })
      .from(profiles)
      .where(eq(profiles.userId, owner.userId));
    expect(savedProfile.displayName).toBe("E2E 주인");

    const [savedWishlist] = await e2eDb
      .select({ visibility: wishlists.visibility })
      .from(wishlists)
      .where(eq(wishlists.id, owner.wishlistId!));
    expect(savedWishlist.visibility).toBe("public");

    // expect: 선물 1개와 메시지 1개가 남아 있다(초기화되지 않음).
    const savedItems = await e2eDb
      .select({ id: wishItems.id })
      .from(wishItems)
      .where(eq(wishItems.wishlistId, owner.wishlistId!));
    expect(savedItems).toHaveLength(1);

    const savedMessages = await e2eDb
      .select({ id: messages.id })
      .from(messages)
      .where(eq(messages.wishlistId, owner.wishlistId!));
    expect(savedMessages).toHaveLength(1);

    // expect: 계좌 행이 남아 있다.
    const savedAccounts = await e2eDb
      .select({ id: bankAccounts.id })
      .from(bankAccounts)
      .where(eq(bankAccounts.userId, owner.userId));
    expect(savedAccounts).toHaveLength(1);
  });
});
