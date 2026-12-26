# 상태와 피드백

코드 대조일: 2026-10-30. 차이와 미결정 정리: 2026-11-30. 로딩 경계 범위 변경: 2026-12-06.

[디자인 가이드](../README.md) · [기초 규칙](../foundations.md) · [폼](form.md) · [확인창](confirm-dialog.md) · [위시 카드](wish-card.md) · [온보딩](onboarding.md) · [메시지함](messages.md) · [공유 흐름](share-flow.md)

이 문서는 사용자가 기다림·처리 결과·빈 목록·확인 행동을 이해하도록 기존 표현을 선택하는 안내입니다. 같은 기능의 기존 문맥을 우선하며, 현재 구현의 존재와 품질 검증 완료를 구분합니다. 새 표시 시간 기준은 정하지 않습니다. 계좌 모달과 skeleton pulse는 아래 구현을 따릅니다.

## 사용 상황

| 상황 | 기존 문맥에서 먼저 확인할 표현 | 근거 |
| --- | --- | --- |
| 저장·복사 등 사용자가 실행한 동작의 결과 | 해당 영역의 토스트 이벤트 또는 동작 컴포넌트 | [관리자 토스트](../../../app/admin/admin-toast-events.tsx), [공개 토스트](../../../components/public-wishlist-toast-events.tsx), [계좌 복사](../../../components/copy-account-number-button.tsx) |
| 온보딩 입력 오류·연령 안내 | 폼 가까이 남는 인라인 설명 | [온보딩](../../../app/onboarding/page.tsx), [생일 선택](../../../app/onboarding/birthday-picker.tsx), [로그인 notice](../../../app/login/page.tsx) |
| 라우트 데이터 대기·렌더 실패 | 그 라우트의 loading/error 경계 | [관리자 loading](../../../app/admin/loading.tsx), [관리자 error](../../../app/admin/error.tsx), [공개 loading](../../../app/wishlist/[slug]/loading.tsx), [공개 error](../../../app/wishlist/[slug]/error.tsx) |
| 조회는 성공했으나 목록이 없음 | 현재 필터·전체 목록·대상 화면에 맞는 빈 상태 | [관리자 선물](../../../app/admin/wishes/page.tsx), [메시지함](../../../app/admin/messages/page.tsx), [공개 목록](../../../components/public-wishlist-view.tsx) |
| 초기 사용 안내·파괴적 행동 확인 | 이미 해당 기능에 있는 안내 또는 확인 흐름 | [관리자 안내](../../../app/admin/admin-guide-dialog.tsx), [초기화 확인](../../../app/admin/settings/reset-wishlist-form.tsx) |

위 표는 모든 새 기능의 표현을 자동 결정하는 규칙이 아닙니다. 작업 대상과 의미가 같은 기존 흐름을 찾는 순서입니다.

## 현재 구현과 근거

### 토스트와 인라인 안내

전역 [Toaster](../../../components/ui/sonner.tsx)는 [루트 layout](../../../app/layout.tsx)에 있습니다. 관리자·공개·복사 동작에서 Sonner를 사용하며 화면마다 별도 토스터를 추가하는 구조가 아닙니다.

- 관리자 POST 성공/실패는 쿼리를 [AdminToastEvents](../../../app/admin/admin-toast-events.tsx)가 소비합니다. `saved`·`created`·`updated`·`deleted`·숨김/복구·초기화 결과를 표시하고 처리한 쿼리만 제거합니다.
- 계좌 없이 선물을 만든 경우 성공과 `missingAccount` 경고를 함께 전달하며 `계좌 등록` 액션을 제공합니다. 다수 피드백이 의도적으로 함께 나오는 사례입니다. 근거: [선물 POST](../../../app/api/admin/wishes/route.ts).
- 관리자 데이터 조회가 도메인 오류를 반환할 때는 [AdminToastMessage](../../../app/admin/admin-toast-message.tsx)가 지정 id의 토스트를 표시합니다. 예외로 error 경계에 도달한 경우와 다른 경로입니다.
- 공개 참여의 `sent`/`error`는 [PublicWishlistToastEvents](../../../components/public-wishlist-toast-events.tsx)가 소비하고 URL에서 제거합니다. 메시지만 성공하면 생성 CTA, 금액 참여 성공이면 계좌 유무에 따라 계좌 모달 또는 대체 안내가 나옵니다.
- 계좌 복사는 버튼의 `복사 완료`와 성공/실패 토스트를 함께 사용합니다. [공유 훅](../../../components/use-wishlist-share.ts)은 네이티브 공유 취소 시 조용히 종료하고, 클립보드 복사 성공·실패를 구분합니다.
- 온보딩 오류와 로그인 연령 notice는 인라인입니다. 생일 선택 중 연령 경고는 `role="alert"`를 사용합니다. 이를 기존 토스트 결과와 같은 안내로 복제하지 않습니다. 근거: 위 온보딩·생일·로그인 구현.

### 로딩·오류·404

| 범위 | 현재 기다림 표현 | 실패 시 표현 |
| --- | --- | --- |
| 루트 | route loading 없음. 아래 문단 참고 | 오류 안내와 재시도·처음으로. [error](../../../app/error.tsx) |
| 로그인·온보딩 | 제품명과 `불러오는 중이에요…`, pulse. [공용 화면](../../../components/brand-loading.tsx), [로그인 loading](../../../app/login/loading.tsx), [온보딩 loading](../../../app/onboarding/loading.tsx) | 루트 error를 따름 |
| 관리자 | 지표·블록 skeleton, pulse | 차분한 카드와 `다시 시도`. [loading](../../../app/admin/loading.tsx), [error](../../../app/admin/error.tsx) |
| 공개 | 전체 너비 헤더와 카드 skeleton, pulse | 공개 카드의 재시도 또는 404의 `처음으로`. [loading](../../../app/wishlist/[slug]/loading.tsx), [error](../../../app/wishlist/[slug]/error.tsx), [404](../../../app/wishlist/[slug]/not-found.tsx) |

공개 경계에는 조회한 `data-theme`가 없으므로 `.theme-page`의 기본 `pixel_y2k`로 표시합니다. 선택 테마의 로딩 보장을 뜻하지 않습니다. 근거: 위 경계 파일과 [공개 기본 CSS](../../../app/public-themes.css).

홈·샘플·이용약관·개인정보 처리방침에는 route loading을 두지 않습니다(2026-12-06 결정). loading 경계 안의 큰 본문은 첫 HTML에서 로딩 화면 뒤 `<div hidden>`으로 따로 내려오므로, JS를 실행하지 않는 검색·AI 크롤러가 본문을 읽지 못할 수 있습니다. 홈은 로그인 상태에 따라 바뀌는 CTA만 `Suspense`로 기다리고, 그동안 `내 위시리스트 만들기`(/login)를 보여 줍니다. 근거: [홈](../../../app/page.tsx), [경계 가드 테스트](../../../src/lib/design/metadata-routes.test.ts), [SEO 설계 3.5절](../../superpowers/specs/2026-07-20-seo-geo-crawler-metadata-design.md#35-검색-대상-페이지는-route-loading-경계-밖에-둡니다).

제출 대기는 라우트 skeleton과 다릅니다. 공개 참여는 버튼의 `보내는 중...`, 링크 정보 불러오기는 `불러오는 중…`과 비활성화를 사용합니다. 근거: [공개 submit](../../../components/public-participation-submit-button.tsx), [링크 불러오기](../../../app/admin/wishes/link-autofill-button.tsx).

### 빈 상태와 다음 행동

| 대상 | 현재 구분 | 다음 행동 |
| --- | --- | --- |
| 관리자 선물 전체 0건 | `등록된 선물이 없습니다.` | `선물 추가하기` → `#create-wish`. 전체 목록이 비었고 필터가 없으면 추가 패널을 기본으로 펼칩니다. |
| 관리자 선물 필터 0건 | 선택 상태의 선물이 없다는 문구 | `전체 선물 보기` → `/admin/wishes`. 전체 데이터가 사라진 것으로 설명하지 않습니다. |
| 받은 메시지 0건 | 아직 메시지가 없다는 안내 | 공개 페이지 보기·선물 관리하기 CTA. |
| 숨긴 메시지 0건 | `숨긴 메시지가 없습니다.` | 받은 메시지에서 숨긴 기록이 표시된다는 설명. 신규 사용자 첫 행동 CTA를 반복하지 않습니다. |
| 공개 선물 0건 | `아직 공개된 선물이 없어요` | 소유자가 추가하면 나타난다는 설명. 메시지 폼·계좌 안내·생성 CTA 등 기존 페이지 구조는 유지합니다. |

근거: [관리자 선물 분기](../../../app/admin/wishes/page.tsx), [메시지함 분기](../../../app/admin/messages/page.tsx), [공개 빈 상태](../../../components/public-wishlist-view.tsx), [공통 카피](../../../src/lib/design/copy.ts). 숨긴 선물만 있어도 공개 목록은 0건일 수 있으므로 등록 데이터가 전혀 없다고 단정하지 않습니다. [공개 필터](../../../src/lib/public-wishlist/service.ts).

### 모달과 행동 확인

- **첫 진입 안내:** [관리자 안내](../../../app/admin/admin-guide-dialog.tsx)는 Radix Dialog의 Title·Description·Portal을 사용하고 주요 버튼 초기 포커스, Escape 처리, 상태 알림을 구현합니다. 기능별 사용 규칙은 [안내 설계](../../superpowers/specs/2026-07-22-admin-first-entry-guide-design.md)를 따릅니다. 이것이 모든 모달의 접근성 감사를 완료했다는 뜻은 아닙니다.
- **금액 참여 후 계좌 안내:** [AccountRevealModal](../../../components/public-wishlist-toast-events.tsx)은 [Dialog](../../../components/ui/dialog.tsx)(Radix Dialog)입니다. Portal 대상은 `.theme-page`라 테마 토큰이 유지됩니다. 오버레이는 `bg-scrim/50`, 본문은 Card `theme`의 `max-w-sm p-6`입니다. 제목은 Dialog.Title, 설명은 Dialog.Description이고 `aria-label`은 없습니다. 열리면 포커스는 `계좌번호 복사`로 가고, `Esc`와 `닫기`는 `closeAccountReveal`로 같은 경로를 탑니다. 바깥 클릭은 닫지 않습니다. 포커스 트랩은 Radix가 맡고, 닫히면 참여를 보낸 버튼(없으면 선물 제목)으로 돌아갑니다(2026-11-30 결정).
- **후원 안내:** 푸터의 `후원하기`는 [SupportDialog](../../../components/support-dialog.tsx)를 열고, 모달의 `후원하러 가기`를 눌러야 새 탭으로 이동합니다(2026-12-26 결정). [Dialog](../../../components/ui/dialog.tsx)에 [확인창](confirm-dialog.md)과 같은 상자 모양을 쓰고, 공개 테마가 아닌 고정 브랜드 색입니다. 되돌리기 어려운 행동이 아니므로 확인창과 달리 바깥을 눌러도 닫힙니다. `SUPPORT_URL`이 없거나 푸터가 `minimal`이면 보이지 않습니다. 근거: [푸터](../../../components/site-footer.tsx), [테스트](../../../src/lib/design/support-dialog.test.tsx).
- **참여 숨김:** [HideMessageForm](../../../app/admin/messages/hide-message-form.tsx)은 [확인창](confirm-dialog.md)으로 금액 차감과 복구 가능 여부를 안내한 뒤 같은 POST(`intent=hide`)를 제출합니다. 여는 버튼은 Button `subtle`이고 확인 버튼은 `admin`입니다(2026-11-24).
- **선물 삭제:** [DeleteWishForm](../../../app/admin/wishes/delete-wish-form.tsx)은 [확인창](confirm-dialog.md)으로 되돌릴 수 없음을 알리고, 모인 금액이 있으면 금액 기록도 함께 지워지고 메시지는 남는다고 안내한 뒤 같은 POST(`_method=delete`)를 제출합니다(2026-11-21 추가, 2026-11-24 확인창). 실제 삭제 범위 근거: [스키마의 `funding_logs` cascade·`messages.wish_item_id` set null](../../../src/lib/db/schema/service.ts).
- **계좌 삭제:** 계좌가 저장돼 있을 때만 [설정](../../../app/admin/settings/page.tsx)의 계좌 공개 칸 아래에 `계좌 삭제` 버튼이 보입니다(2026-11-22). 버튼은 [확인창](confirm-dialog.md)을 열고, 확인하면 큰 설정 폼 밖에 있는 [DeleteBankAccountForm](../../../app/admin/settings/delete-bank-account-form.tsx)을 제출합니다. 여는 버튼은 Button `danger`이고 확인 버튼은 `danger-solid`입니다. 확인 문구와 성공·실패 토스트는 [ADMIN_COPY](../../../src/lib/design/copy.ts)에 있습니다. 세 칸을 비우고 저장하는 경로는 계좌 행을 지우지 않습니다.
- **회원 탈퇴:** `계정` 섹션 다음의 별도 섹션에서 Button `danger` `회원 탈퇴`가 [확인창](confirm-dialog.md)을 엽니다. 확인하면 바깥 폼 `withdraw-account-form`을 제출하고, 본인 `users` 행을 지우면 관련 행은 cascade로 함께 삭제되고, 로그아웃 뒤 첫 화면에서 성공 토스트를 한 번 보여 줍니다. 카카오 계정이 있으면 삭제 전에 [카카오 연결 해제](../../../src/lib/kakao/unlink.ts)를 먼저 부릅니다. 연결 해제에 실패하면 계정은 지우지 않고 `?error=withdraw_failed`로 돌아와 `탈퇴하지 못했어요. 잠시 후 다시 시도해 주세요.`를 보여 줍니다. 앱에 연결되지 않은 사용자(`-101`)는 성공으로 보고 삭제를 진행합니다. Google 계정만 있으면 카카오를 호출하지 않습니다. 문구는 [WITHDRAWAL_COPY](../../../src/lib/design/copy.ts)에 있습니다.
- **위시리스트 초기화:** [ResetWishlistForm](../../../app/admin/settings/reset-wishlist-form.tsx)은 [확인창](confirm-dialog.md)으로 삭제 대상과 유지 대상을 안내한 뒤 POST합니다. 프로필·공개 주소·테마·계좌 안내는 유지합니다. 실제 삭제 범위 근거: [reset repository](../../../src/lib/wishlist-reset/repository.ts).
- **온보딩 연령 확인:** [BirthdayPicker](../../../app/onboarding/birthday-picker.tsx)는 만 14세 미만으로 판단되는 날짜 선택 시 경고를 표시하고, 해당 폼 제출 시 [확인창](confirm-dialog.md)을 엽니다(2026-11-24). 취소는 제출하지 않고 연도 선택으로 돌아가며, 확인은 같은 폼을 제출합니다. 실제 거절·삭제 판단은 [서버 서비스](../../../src/lib/onboarding/service.ts)에 있습니다. 확인창을 서버 검증 대신 사용하지 않습니다.

위 파괴적 행동과 메시지 숨기기는 같은 확인창을 씁니다. `숨김 해제`는 확인 없이 바로 복구합니다.

## 작업 시 유지할 규칙

1. 같은 redirect 결과를 토스트와 인라인 성공/오류 박스에 중복 표시하지 않습니다. 관리자·공개의 기존 결과 처리 계약을 먼저 보존합니다. 근거: [관리자 토스트 계약](../../../src/lib/design/admin-toast-contract.test.ts), [공개 참여 계약](../../../src/lib/public-participation/ui-contract.test.ts).
2. 성공·오류·빈 목록을 구분합니다. 필터 0건을 첫 데이터 0건으로 바꾸거나 정상 빈 목록을 오류 경계로 처리하지 않습니다. 근거: 위 빈 상태 분기.
3. 결과에 필요한 다음 행동과 실제 영향을 유지합니다. 계좌 미등록 안내·참여 숨김의 금액 변화·초기화 유지 대상을 단순한 성공 문구로 지우지 않습니다. 근거: 위 POST·확인 흐름.
4. 재시도·처음으로·닫기·필터 해제 등 해당 경로의 복귀 수단을 유지합니다. 라우트 실패와 저장 실패를 하나의 복사된 화면으로 바꾸지 않습니다. 근거: 위 경계·토스트·모달 구현.
5. 모달에 `role`이 있다는 이유만으로 키보드·스크린 리더 동작까지 보장된다고 설명하지 않습니다. 기능별 구현과 수동 확인 결과를 구분합니다. 근거: 위 모달 구현.

## 차이와 미결정

- 로딩을 몇 ms 뒤에 표시하거나 최소 몇 ms 유지하는 시간 규칙은 없습니다. 현 skeleton의 개수·모양을 완성 화면과 항상 동일한 계약으로 일반화하지 않습니다. (2026-11-30 현행 유지 결정)
- route skeleton의 `animate-pulse`에는 `motion-reduce:animate-none`을 붙입니다(2026-11-30 결정). 대상은 [로그인·온보딩 loading](../../../components/brand-loading.tsx), [공개 loading](../../../app/wishlist/[slug]/loading.tsx), [관리자 loading](../../../app/admin/loading.tsx), [관리자 layout](../../../app/admin/layout.tsx)입니다. 관리자 안내의 reduced-motion과 그 밖 모션을 하나의 공통 정책으로 묶지는 않았습니다. (2026-11-30 현행 유지 결정)

## 확인 방법

- 소스 연결: [전역 토스트 계약](../../../src/lib/design/global-toast-contract.test.ts), [관리자 토스트 계약](../../../src/lib/design/admin-toast-contract.test.ts), [공개 결과 계약](../../../src/lib/public-participation/ui-contract.test.ts), [안내 UI 계약](../../../src/lib/design/admin-guide-ui-contract.test.ts).
- 브라우저 결과: [클립보드 실패 토스트](../../../tests/sample/clipboard-failure-toasts.spec.ts), [공유 경로](../../../tests/sample/native-share-paths.spec.ts), [계좌 복사](../../../tests/sample/copy-account-number.spec.ts), [계좌 모달 포커스](../../../tests/wishlist/account-reveal-dialog.spec.ts). 샘플은 실제 참여 저장 성공·실패 검증을 대신하지 않습니다.
- 변경한 화면은 대기·예외·정상 빈 목록·필터 0건·행동 결과를 구분해 확인합니다. 모달 변경은 키보드 진입·이동·닫기·복원과 상태 읽기를 별도로 확인합니다.

이 문서 작성은 정적 코드 대조입니다. 위 테스트·접근성 수동 감사·실환경 동작은 새로 실행하지 않았습니다. 검사 명령은 [package.json](../../../package.json)의 `pnpm test`, `pnpm test:e2e`를 사용합니다.
