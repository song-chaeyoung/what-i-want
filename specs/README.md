# E2E 테스트 명세

이 디렉터리는 Playwright 테스트의 시나리오와 기대 동작을 설명합니다. 제품·기능 설계 문서가 있는 `docs/superpowers/specs/`와 구분합니다. 전체 문서 역할은 [문서 안내](../docs/README.md)를 확인합니다.

## 읽는 순서

1. [샘플 위시리스트 테스트 계획](sample-wishlist.md), [공개 위시리스트 참여 흐름 테스트 계획](wishlist-participation.md), [관리자 화면 테스트 계획(1차)](admin-management.md), [관리자 화면 테스트 계획(2차: 홈·공유·설정·초기화·로그아웃·안내 모달)](admin-management-2.md)에서 대상·전제·시나리오·범위 밖 항목을 확인합니다.
2. [Playwright 설정](../playwright.config.ts)에서 실제 실행 프로젝트·baseURL·웹 서버 설정을 확인합니다.
3. [샘플 테마 테스트](../tests/sample/valid-themes.spec.ts) 등 `tests/sample/`, `tests/wishlist/`, `tests/admin/`의 코드와 기대 동작을 대조합니다. [비로그인 온보딩 테스트](../tests/auth/onboarding-unauthenticated.spec.ts)와 [로그인 화면 테스트](../tests/auth/login-page.spec.ts)는 별도 인증 경계 사례입니다(Google·Kakao 버튼은 외부 OAuth라 누르지 않음). [약관·개인정보 처리방침 테스트](../tests/legal/legal-pages.spec.ts)는 두 문서의 제목·시행일·조항 수·canonical을 확인합니다. [로그인 후 이동 테스트](../tests/auth/after-login.spec.ts)는 `/auth/after-login`이 돌려주는 첫 리다이렉트를, [홈 버튼 테스트](../tests/home/home-cta.spec.ts)는 로그인 상태별 첫 버튼의 이동 위치를, [404 테스트](../tests/routes/root-not-found.spec.ts)는 없는 주소의 404 응답과 `처음으로` 링크를, [OG 이미지 테스트](../tests/og/og-images.spec.ts)는 이미지 응답과 비공개 위시리스트가 대체 이미지와 같은지를 확인합니다. 로그인 상태에 따른 리다이렉트는 최종 URL만 보면 `/admin` 레이아웃이 온보딩 전 사용자를 다시 보내 실수가 가려지므로, 첫 리다이렉트나 `/admin` 요청 여부를 봅니다. `tests/admin/`은 OAuth 대신 [관리자 fixture](../tests/fixtures/admin.ts)가 `sessions` 행과 세션 쿠키를 넣어 로그인합니다.

`pnpm test`와 `pnpm test:e2e`는 모두 로컬 Postgres(`localhost:5432`)가 떠 있어야 합니다. `pnpm test`의 회원 탈퇴 저장소 테스트는 `mwagotgo_unit` 데이터베이스가 없으면 `postgres://localhost:5432/mwagotgo_unit`에 직접 만들며, DB가 없을 때 그 테스트를 건너뛰지 않습니다. `pnpm test:e2e`는 최초 1회 `createdb mwagotgo_e2e`로 E2E 전용 DB를 만듭니다. 스키마는 [globalSetup](../tests/global-setup.ts)이 마이그레이션으로 맞추고, Playwright가 띄우는 3200 포트 dev 서버는 `DATABASE_URL`·`ACCOUNT_ENCRYPTION_SECRET`을 [E2E 값](../tests/support/e2e-db.ts)으로, `AUTH_URL`을 3200 주소로 바꿉니다. `AUTH_URL`을 바꾸지 않으면 로그아웃 같은 Auth.js 리다이렉트가 `.env.local`의 3000 포트로 갑니다. 현재 설정은 모바일(Pixel 7, 너비 390px)과 데스크톱 Chrome 두 프로젝트이며, 화면 크기와 상관없는 응답 검사(OG 이미지, 로그인 후 첫 리다이렉트, 공개 참여 API 직접 요청)는 mobile 프로젝트에서만 돕니다. `/sample`은 실제 공개 뷰를 읽기 전용 데모로 재사용하고, `seedAdmin`·`seedWishlist` fixture를 쓰는 테스트(`tests/wishlist/`, `tests/admin/`, `tests/auth/`, `tests/home/`, `tests/og/` 등)는 이 로컬 DB에 쓰고 조회합니다. 테스트 파일이 있다는 사실은 실제 OAuth 흐름이나 시각적 회귀 비교가 검증됐다는 뜻이 아닙니다.

UI 사용 규칙은 [디자인 가이드](../docs/design/README.md)에 둡니다. 시나리오와 코드가 다르면 현재 동작과 의도를 대조한 뒤 함께 갱신하고, 실제 실행 결과는 날짜가 있는 점검 기록에 남깁니다.
