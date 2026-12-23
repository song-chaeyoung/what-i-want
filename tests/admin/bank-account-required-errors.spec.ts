// spec: specs/admin-management-2.md
// seed: tests/admin/seed-settings.spec.ts

import { eq } from "drizzle-orm";
import { bankAccounts } from "@/src/lib/db/schema";
import { test, expect } from "../fixtures/admin";

test.describe("Settings", () => {
  test("Bank Account Required Errors", async ({
    page,
    seedAdmin,
    signIn,
    e2eDb,
  }) => {
    // 1. [사전 조건] seedAdmin()(계좌 없음), signIn(admin). `/admin/settings` 로 이동해 `#bankName` 을 기다립니다(timeout 30초).
    const admin = await seedAdmin();
    await signIn(admin);

    await page.goto("/admin/settings");
    const bankName = page.locator("#bankName");
    const accountHolder = page.locator("#accountHolder");
    const accountNumber = page.locator("#accountNumber");
    await expect(bankName).toBeVisible({ timeout: 30_000 });

    const toasts = page.locator("[data-sonner-toast]");
    const genericToast = toasts.filter({ hasText: "요청을 처리하지 못했어요." });

    // 저장하기를 누르고, 서버가 정한 오류 코드와 그 코드의 전용 문구를 확인한다.
    const expectSaveError = async (errorCode: string, message: string) => {
      const responsePromise = page.waitForResponse(
        (r) =>
          r.request().method() === "POST" &&
          new URL(r.url()).pathname === "/api/admin/settings",
        { timeout: 30_000 },
      );
      await page.getByRole("button", { name: "저장하기" }).click();
      const response = await responsePromise;
      expect(response.status()).toBe(307);
      expect(new URL(response.headers()["location"]).search).toBe(
        `?error=${errorCode}`,
      );

      const toast = toasts.filter({ hasText: message });
      await expect(toast).toBeVisible({ timeout: 10_000 });
      await expect(toast).toHaveAttribute("data-type", "error");
      await expect(genericToast).toHaveCount(0);
      await expect(page).toHaveURL(/\/admin\/settings$/, { timeout: 10_000 });
    };

    // 2. `은행` 만 입력하고 `저장하기` 를 누릅니다.
    // expect: `?error=account_holder_required`, 토스트 `예금주를 입력해주세요.`(`data-type` `error`)가 보이고 일반 문구 토스트는 없다.
    await bankName.fill("E2E은행");
    await expectSaveError("account_holder_required", "예금주를 입력해주세요.");

    // 3. `은행`·`예금주` 만 입력하고 `저장하기` 를 누릅니다.
    // expect: `?error=account_number_required`, 토스트 `계좌번호를 입력해주세요.` 가 보인다.
    await bankName.fill("E2E은행");
    await accountHolder.fill("홍길동");
    await expectSaveError("account_number_required", "계좌번호를 입력해주세요.");

    // 4. `계좌번호` 만 입력하고 `저장하기` 를 누릅니다.
    // expect: `?error=bank_name_required`, 토스트 `은행 이름을 입력해주세요.` 가 보인다.
    await accountNumber.fill("123-456-789012");
    await expectSaveError("bank_name_required", "은행 이름을 입력해주세요.");

    // 5. [e2eDb 조회, 코드 근거] `bankAccounts`(`userId = admin.userId`)를 조회합니다.
    // expect: 0행이다(일부만 입력한 계좌는 저장되지 않음).
    const savedAccounts = await e2eDb
      .select({ id: bankAccounts.id })
      .from(bankAccounts)
      .where(eq(bankAccounts.userId, admin.userId));
    expect(savedAccounts).toHaveLength(0);
  });
});
