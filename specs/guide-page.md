# 생일 펀딩 가이드 (/guide/birthday-funding) E2E 테스트 계획

작성일: 2026-12-21. 대상 코드: [가이드 페이지](../app/guide/birthday-funding/page.tsx), [가이드 문구](../src/lib/guide/birthday-funding.ts), [홈](../app/page.tsx). 테스트: [로드·메타데이터·링크](../tests/guide/page-load-and-metadata.spec.ts), [안내문 복사](../tests/guide/example-copy.spec.ts).

## 대상 및 범위

- 정보성 검색어("생일 펀딩 하는 법", 안내문 문구, 예절)를 받기 위한 소개 페이지입니다. 로그인 상태를 읽지 않고 DB를 쓰지 않습니다.
- 문구는 [가이드 문구](../src/lib/guide/birthday-funding.ts) 하나에서 나오며, 테스트도 같은 값을 읽어 비교합니다.
- 범위 밖: 검색엔진 반영 여부와 순위, 문구의 맞춤법 검토, 시각적 회귀 비교.

## 시나리오

1. **로드와 메타데이터:** 로그인 없이 HTTP 200으로 열리고 h1 `생일 펀딩 하는 법`이 보입니다. title·description이 가이드 문구 값이고, robots는 `index, follow`, canonical pathname은 `/guide/birthday-funding`이며, 루트 OG 이미지를 이어받습니다. h2 개수가 문구의 섹션 수와 같고 모든 섹션 제목이 보입니다.
2. **CTA 도착지:** `내 위시리스트 만들기`가 `/login`, `펀딩 예시 보기`가 `/sample`을 가리킵니다.
3. **홈에서 들어오기:** 홈의 `생일 펀딩 만드는 법` 영역에 있는 `생일 펀딩 가이드 보기` 링크가 가이드로 이동합니다.
4. **안내문 복사 성공:** 예시마다 `문구 복사` 버튼이 하나씩 있고, 화면 읽기 프로그램에는 `{예시 이름} 문구 복사`로 읽힙니다. 누르면 클립보드에 예시 문구가 그대로 들어가고, 라벨이 2초 동안 `복사 완료`로 바뀌며 성공 토스트가 나옵니다.
5. **안내문 복사 실패:** 클립보드 쓰기가 거부되면 오류 토스트가 나오고 라벨은 `문구 복사` 그대로입니다([공유 흐름 패턴](../docs/design/patterns/share-flow.md) 규칙 3과 같음).

sitemap·robots 포함 여부와 loading 경계 부재는 단위 테스트([메타데이터 라우트](../src/lib/design/metadata-routes.test.ts), [SEO 계약](../src/lib/design/seo-metadata-contract.test.ts))가 확인합니다.

## 실행

`pnpm test:e2e tests/guide`로 실행합니다. 이 페이지는 DB를 쓰지 않지만 Playwright globalSetup은 전체 실행에 적용되므로 로컬 Postgres와 `mwagotgo_e2e` DB가 필요합니다([테스트 명세 안내](README.md)).
