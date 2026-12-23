// spec: specs/admin-management.md
// seed: tests/admin/seed.spec.ts

import { test, expect } from "../fixtures/admin";

test.describe("Wish Management", () => {
  test("Link Autofill Failure Keeps Typed Values", async ({
    page,
    seedAdmin,
    signIn,
  }) => {
    // 1. [사전 조건] seedAdmin(), signIn(admin). link-preview 응답을 테스트가 정하도록 막고 `/admin/wishes` 를 엽니다.
    const admin = await seedAdmin();
    await signIn(admin);

    // 첫 응답은 불러오는 중 표시를 확인할 때까지 붙잡아 둔다.
    let releaseFirstResponse = () => {};
    const firstResponseHeld = new Promise<void>((resolve) => {
      releaseFirstResponse = resolve;
    });
    let requestCount = 0;
    await page.route("**/api/admin/wishes/link-preview**", async (route) => {
      requestCount += 1;

      if (requestCount === 1) {
        await firstResponseHeld;
        await route.fulfill({ status: 502, json: { error: "fetch_failed" } });
        return;
      }

      await route.fulfill({
        json: { preview: { title: null, imageUrl: null, price: null } },
      });
    });

    await page.goto("/admin/wishes");
    await expect(page.getByText("등록된 선물이 없습니다.")).toBeVisible({
      timeout: 30_000,
    });

    const createPanel = page.locator("details#create-wish");
    const titleInput = createPanel.getByLabel("선물 이름");
    const amountInput = createPanel.getByLabel("목표 금액");
    const productUrlInput = createPanel.getByLabel("상품 링크");
    const imageUrlInput = createPanel.getByLabel("이미지 링크");
    const autofillButton = createPanel.getByRole("button", {
      name: "정보 불러오기",
    });
    const loadingButton = createPanel.getByRole("button", {
      name: "불러오는 중…",
    });
    const toast = (text: string) =>
      page.locator("[data-sonner-toast]").filter({ hasText: text });

    const expectTypedValuesKept = async () => {
      await expect(titleInput).toHaveValue("내가 정한 이름");
      await expect(productUrlInput).toHaveValue(
        "https://shop.example.com/item/1",
      );
      await expect(amountInput).toHaveValue("");
      await expect(imageUrlInput).toHaveValue("");
    };

    // 2. `선물 이름` 과 `상품 링크` 를 입력하고 `정보 불러오기` 를 누릅니다.
    await titleInput.fill("내가 정한 이름");
    await productUrlInput.fill("https://shop.example.com/item/1");
    await autofillButton.click();

    // expect: 응답을 기다리는 동안 버튼이 `불러오는 중…` 이고 비활성이다.
    await expect(loadingButton).toBeVisible();
    await expect(loadingButton).toBeDisabled();

    // 3. 서버가 502 를 돌려줍니다.
    releaseFirstResponse();

    // expect: 토스트 `상품 정보를 불러오지 못했어요. 직접 입력해 주세요.`(`data-type` `error`)가 보인다.
    const failedToast = toast(
      "상품 정보를 불러오지 못했어요. 직접 입력해 주세요.",
    );
    await expect(failedToast).toBeVisible();
    await expect(failedToast).toHaveAttribute("data-type", "error");

    // expect: 버튼이 다시 활성이고 입력한 값은 그대로, 나머지 칸은 비어 있다.
    await expect(autofillButton).toBeEnabled();
    await expectTypedValuesKept();

    // 4. 다시 누르고, 이번에는 찾은 정보가 없는 응답을 돌려줍니다.
    await autofillButton.click();

    // expect: 토스트 `가져올 상품 정보를 찾지 못했어요. 직접 입력해 주세요.`(`data-type` `info`)가 보이고 입력값은 그대로다.
    const emptyToast = toast(
      "가져올 상품 정보를 찾지 못했어요. 직접 입력해 주세요.",
    );
    await expect(emptyToast).toBeVisible();
    await expect(emptyToast).toHaveAttribute("data-type", "info");
    await expect(autofillButton).toBeEnabled();
    await expectTypedValuesKept();
    expect(requestCount).toBe(2);

    // 5. 안내대로 `목표 금액` 을 직접 입력하고 `추가하기` 를 누릅니다.
    await amountInput.fill("39000");
    await createPanel.getByRole("button", { name: "추가하기" }).click();

    // expect: 토스트 `선물을 추가했어요.` 가 보이고 카드에 `₩0 / ₩39,000` 이 보인다.
    await expect(toast("선물을 추가했어요.")).toBeVisible({ timeout: 10_000 });
    const card = page.locator("details").filter({
      has: page.getByRole("heading", { level: 3, name: "내가 정한 이름" }),
    });
    await expect(card.locator("summary")).toContainText("₩0 / ₩39,000");
  });
});
