import type { Page } from "@playwright/test";

// 관리자 메뉴 `nav`. 데스크톱은 사이드바 메뉴, 모바일은 상단 탭 메뉴를 쓰고 안 보이는 쪽은 접근성 트리에서 빠진다.
// `/admin/wishes`의 `선물 상태 필터` 같은 다른 `nav`와 겹치지 않도록 `사용 가이드` 링크가 있는 `nav`만 잡는다.
export function adminMenu(page: Page) {
  return page.getByRole("navigation").filter({
    has: page.getByRole("link", { name: "사용 가이드" }),
  });
}
