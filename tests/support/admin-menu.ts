import type { Page } from "@playwright/test";

// Tailwind `md` 경계. 이보다 좁으면 사이드바(`aside`)가 숨고 `main` 위쪽의 탭 메뉴를 쓴다(`app/admin/layout.tsx`).
const MD_BREAKPOINT = 768;

// 관리자 메뉴 `nav`. 데스크톱은 사이드바(`complementary`) 안, 모바일은 `main` 안의 상단 탭 메뉴다.
// 화면을 옮긴 직후 CSS가 늦게 적용되면 숨겨질 쪽 메뉴도 잠깐 보여 두 개가 잡히므로(strict mode 위반),
// 보이는지 여부가 아니라 화면 너비로 영역을 정해서 고른다.
// `/admin/wishes`의 `선물 상태 필터` 같은 다른 `nav`와 겹치지 않도록 `사용 가이드` 링크가 있는 `nav`만 잡는다.
export function adminMenu(page: Page) {
  const width = page.viewportSize()?.width ?? MD_BREAKPOINT;
  const region =
    width < MD_BREAKPOINT
      ? page.getByRole("main")
      : page.getByRole("complementary");

  return region.getByRole("navigation").filter({
    has: page.getByRole("link", { name: "사용 가이드" }),
  });
}
