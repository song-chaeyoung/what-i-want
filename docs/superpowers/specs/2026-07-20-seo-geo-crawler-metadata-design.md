# 뭐갖고싶어 SEO·GEO 크롤러 및 메타데이터 설계

작성일: 2026-07-20
코드 대조일: 2026-10-30
추가 코드 대조일: 2026-11-04 (홈·샘플의 title·description·OG·Twitter 선언만)
추가 코드 대조일: 2026-12-06 (route loading 경계만, 3.5절)
추가 코드 대조일: 2026-12-21 (생일 펀딩 가이드 추가: sitemap·학습 봇 허용·가이드 메타데이터, 6.7절)

이 문서는 SEO 기능의 의도와 현재 코드 구조를 설명합니다. 배포 환경을 이번에 다시 조회하거나 테스트를 실행한 결과는 아닙니다. 최초 배포 점검은 2.1절의 날짜 있는 이력으로 보존합니다.

## 1. 목적

배포 사이트 `https://iwantbirthdaygift.com`에서 검색엔진과 AI 답변 엔진이 서비스 소개 페이지를 안정적으로 발견하고 인용할 수 있도록 메타데이터와 크롤러 정책을 보완합니다.

현재 sitemap에 포함하는 공개 페이지는 다음 다섯 가지입니다.

- 홈: `/`
- 샘플 위시리스트: `/sample`
- 생일 펀딩 가이드: `/guide/birthday-funding`
- 이용약관: `/terms`
- 개인정보 처리방침: `/privacy`

최초 설계의 홈·샘플 두 페이지에서 법적 고지 페이지까지 확장된 현재 구현을 반영했습니다. 근거는 [sitemap](../../../app/sitemap.ts), [약관 메타데이터](../../../app/terms/page.tsx), [개인정보 메타데이터](../../../app/privacy/page.tsx), [메타데이터 라우트 테스트](../../../src/lib/design/metadata-routes.test.ts)입니다. AI 학습 봇에 허용하는 경로는 홈·샘플·가이드 세 개이며, 법적 고지가 빠져 sitemap 범위와 다릅니다. 가이드는 2026-12-21에 추가했습니다([가이드](../../../app/guide/birthday-funding/page.tsx)).

사용자별 공개 위시리스트, 로그인, 온보딩, 관리, 인증, API 경로는 sitemap에서 제외합니다. 특히 사용자별 위시리스트에 표시될 수 있는 이름, 소개, 계좌 안내가 검색 결과나 AI 학습 데이터에 의도치 않게 노출되지 않도록 별도 정책을 적용합니다.

## 2. 구현 현황과 최초 점검 이력

2026-10-30 정적 대조 기준으로 [robots](../../../app/robots.ts), [sitemap](../../../app/sitemap.ts), [사이트 URL 모듈](../../../src/lib/metadata/site-url.ts)이 구현되어 있습니다. [홈](../../../app/page.tsx)과 [샘플](../../../app/sample/page.tsx)은 각각 canonical과 `og:url`을 선언하고, 루트 layout은 공통 `resolveSiteUrl()`을 사용합니다. 실제 운영 HTTP 상태와 검색엔진 반영 여부는 별도 검증이 필요합니다.

### 2.1 최초 배포 점검 이력

2026-07-20 배포본 점검 결과는 다음과 같습니다.

- `GET /robots.txt`가 `404`를 반환합니다.
- `GET /sitemap.xml`이 `404`를 반환합니다.
- 홈 문서에 canonical 링크가 없습니다.
- 홈 Open Graph 메타데이터에 `og:url`이 없습니다.
- 서비스 및 공개 위시리스트용 OG 이미지는 이미 구현되어 있습니다.
- 루트 메타데이터는 `AUTH_URL`을 기반으로 `metadataBase`를 계산합니다.

관련 코드:

- `app/layout.tsx`
- `app/page.tsx`
- `app/sample/page.tsx`
- `app/wishlist/[slug]/page.tsx`
- `app/login/page.tsx`
- `app/onboarding/page.tsx`
- `app/admin/layout.tsx`
- `src/lib/design/og-image-contract.test.ts`

## 3. 설계 원칙

### 3.1 검색 노출과 크롤링을 분리합니다

`robots.txt`는 크롤링 트래픽을 제어하고, 페이지별 `robots` 메타데이터는 검색 결과 포함 여부를 제어합니다.

Google 공식 문서에 따르면 `robots.txt`로 차단한 페이지는 크롤러가 `noindex` 메타데이터를 읽을 수 없으며, 외부 링크를 통해 URL 자체가 검색 결과에 나타날 수 있습니다. 따라서 공개 접근이 가능한 비노출 페이지는 검색 크롤러가 읽을 수 있게 두고 페이지 수준에서 `noindex`를 반환합니다.

### 3.2 sitemap은 명시적으로 다섯 URL을 제공합니다

홈·샘플·생일 펀딩 가이드·이용약관·개인정보 처리방침만 포함합니다. 동적 위시리스트 slug를 DB에서 읽거나 sitemap에 포함하지 않습니다. sitemap 생성은 DB와 인증 상태에 의존하지 않는 정적·결정적 함수로 유지합니다.

### 3.3 canonical과 `og:url`은 페이지별로 지정합니다

루트 layout에 canonical `/`을 넣으면 하위 페이지가 홈 canonical을 잘못 상속할 수 있습니다. 따라서 홈과 샘플 페이지가 각각 자신의 canonical과 `og:url`을 선언합니다.

### 3.4 검색·답변용 봇과 학습용 봇을 구분합니다

검색 및 사용자 요청에 따라 콘텐츠를 가져오는 봇은 홈·샘플·가이드를 읽을 수 있어야 합니다. 모델 학습 목적의 봇도 마케팅 콘텐츠인 홈·샘플·가이드만 읽을 수 있게 하며, 사용자별 위시리스트와 운영 경로는 차단합니다.

### 3.5 검색 대상 페이지는 route loading 경계 밖에 둡니다

sitemap에 넣는 페이지(`/`, `/sample`, `/guide/birthday-funding`, `/terms`, `/privacy`)에는 `loading.tsx`를 두지 않습니다(2026-12-06 결정). React는 loading 경계 안에서 완료된 큰 본문(앞서 보낸 분량과 합쳐 12,800바이트 초과)을 로딩 화면 뒤 `<div hidden>`으로 따로 보내고 인라인 스크립트로 교체합니다(`node_modules/next/dist/compiled/react-dom/cjs/react-dom-server.node.production.js`의 `isEligibleForOutlining`과 6811행 부근). JS를 실행하는 Google 같은 크롤러는 영향이 적지만, JS를 실행하지 않는 AI 크롤러는 본문을 읽지 못할 수 있습니다.

- 홈은 로그인 상태에 따라 바뀌는 CTA만 `Suspense`로 기다립니다. 기본 CTA `/login`은 로그인한 사용자를 `/onboarding`·`/admin`으로 보냅니다.
- 기다림이 있고 검색 대상이 아닌 로그인·온보딩·관리자·공개 위시리스트는 각자 loading을 둡니다. 근거: [피드백 패턴](../../design/patterns/feedback.md).
- 루트 `app/loading.tsx`를 다시 만들면 위 페이지가 모두 경계 안에 들어갑니다. [가드 테스트](../../../src/lib/design/metadata-routes.test.ts)가 이를 막습니다.

## 4. URL별 정책

| 경로 | sitemap | 검색 인덱싱 | 일반 검색·답변 크롤링 | AI 학습 크롤링 |
| --- | --- | --- | --- | --- |
| `/` | 포함 | `index, follow` | 허용 | 허용 |
| `/sample` | 포함 | `index, follow` | 허용 | 허용 |
| `/guide/birthday-funding` | 포함 | `index, follow` | 허용 | 허용 |
| `/terms` | 포함 | 별도 `noindex` 선언 없음, canonical 지정 | 허용 | 차단 |
| `/privacy` | 포함 | 별도 `noindex` 선언 없음, canonical 지정 | 허용 | 차단 |
| `/wishlist/[slug]` | 제외 | `noindex, nofollow` | `noindex` 확인을 위해 허용 | 차단 |
| `/login` | 제외 | `noindex, nofollow` | `noindex` 확인을 위해 허용 | 차단 |
| `/onboarding` | 제외 | `noindex, nofollow` | `noindex` 확인을 위해 허용 | 차단 |
| `/admin/**` | 제외 | 인증으로 보호 | 차단 | 차단 |
| `/api/**` | 제외 | 해당 없음 | 차단 | 차단 |
| `/auth/**` | 제외 | 해당 없음 | 차단 | 차단 |

## 5. 크롤러 정책

### 5.1 일반 검색·답변 크롤러

기본 `User-agent: *` 규칙은 공개 HTML 접근을 허용하고 운영 경로만 차단합니다.

- 허용 대상 예시: Googlebot, Bingbot, 네이버 검색 크롤러, `OAI-SearchBot`, `ChatGPT-User`, `Claude-SearchBot`, `Claude-User`, `PerplexityBot`
- 허용: `/`
- 차단: `/admin/`, `/api/`, `/auth/`
- sitemap: `https://iwantbirthdaygift.com/sitemap.xml`
- host: `https://iwantbirthdaygift.com`

`/wishlist/`, `/login`, `/onboarding`은 이 기본 그룹에서 차단하지 않습니다. 해당 페이지의 `noindex` 메타데이터를 크롤러가 읽어야 하기 때문입니다.

### 5.2 AI 학습·확장 크롤러

다음 토큰은 별도 규칙으로 관리합니다.

- `GPTBot`: OpenAI 모델 학습 목적
- `ClaudeBot`: Anthropic 모델 학습 목적
- `Google-Extended`: Gemini 모델 학습 및 Google 검색 기반 그라운딩 제어

각 봇은 전체 경로를 기본 차단하고 홈·샘플·가이드의 정확한 경로만 예외로 허용합니다.

- 허용: `/$`, `/sample$`, `/guide/birthday-funding$`
- 차단: `/`

robots 경로 패턴의 `$` 끝 일치 문자를 사용하므로 `/sample`의 하위 경로나 앞으로 추가될 새 라우트가 학습용 봇에 자동으로 허용되지 않습니다. 이 규칙은 사용자별·인증·관리 경로를 포함한 나머지 전체 경로를 차단합니다.

이 정책은 서비스 소개 콘텐츠의 GEO 가능성을 열어 두면서 사용자별 콘텐츠는 학습 수집 대상에서 제외합니다.

### 5.3 robots.txt의 한계

- robots 규칙 준수 여부는 크롤러 사업자에 따라 달라질 수 있습니다.
- User-Agent 문자열만으로 진짜 봇을 인증할 수 없습니다.
- 향후 WAF나 봇 차단 기능을 도입하면 공식 IP 대역 또는 검증 방식도 함께 적용해야 합니다.
- 크롤러 허용은 검색·AI 답변 노출의 필요조건일 수 있지만 노출이나 순위를 보장하지 않습니다.

## 6. 파일 설계

### 6.1 사이트 기준 URL 모듈

[사이트 기준 URL 모듈](../../../src/lib/metadata/site-url.ts)에서 사이트 기준 URL 계산을 담당합니다.

책임:

- 기존 `AUTH_URL` 값을 정리하고 `http://` 또는 `https://`가 없으면 보완합니다.
- 유효한 URL이면 origin 기준 URL을 반환합니다.
- 누락되거나 잘못된 값이면 `https://iwantbirthdaygift.com`을 반환합니다.
- `app/layout.tsx`, `app/robots.ts`, `app/sitemap.ts`가 동일한 기준 URL을 사용하게 합니다.

기존 `app/layout.tsx`의 URL 계산은 이 모듈로 통합되어 있습니다. 유효한 `AUTH_URL`은 그대로 사용하고, 누락·잘못된 값에 대해서만 운영 도메인을 최종 fallback으로 사용합니다. 운영 환경의 `AUTH_URL`이 의도한 origin을 가리키는지는 배포 시 별도로 확인합니다.

### 6.2 `app/robots.ts`

Next.js `MetadataRoute.Robots`를 반환하는 정적 함수입니다.

책임:

- 기본 크롤러 규칙을 생성합니다.
- AI 학습·확장 봇별 보호 경로 규칙을 생성합니다.
- 절대 sitemap URL과 host를 제공합니다.
- DB, 세션, 요청 헤더를 읽지 않아 기본 캐시 가능한 메타데이터 라우트로 유지합니다.

### 6.3 `app/sitemap.ts`

Next.js `MetadataRoute.Sitemap`을 반환하는 정적 함수입니다.

운영 fallback URL 기준 반환 항목 (유효한 `AUTH_URL` 설정 시 그 origin을 사용):

- `https://iwantbirthdaygift.com/`
  - `changeFrequency: "monthly"`
  - `priority: 1`
- `https://iwantbirthdaygift.com/sample`
  - `changeFrequency: "monthly"`
  - `priority: 0.8`
- `https://iwantbirthdaygift.com/guide/birthday-funding`
  - `changeFrequency: "monthly"`
  - `priority: 0.7`
- `https://iwantbirthdaygift.com/terms`
  - `changeFrequency: "yearly"`
  - `priority: 0.3`
- `https://iwantbirthdaygift.com/privacy`
  - `changeFrequency: "yearly"`
  - `priority: 0.3`

실제 콘텐츠 수정 시각을 추적하지 않으므로 부정확한 `lastModified`는 넣지 않습니다.

### 6.4 홈 메타데이터

`app/page.tsx`에 페이지 수준 `Metadata`를 선언합니다.

- `alternates.canonical: "/"`
- `openGraph.url: "/"`
- `robots.index: true`
- `robots.follow: true`

현재 홈은 `생일 선물 펀딩 · 위시리스트 | 뭐갖고싶어`와 계좌 직접 송금 안내를 포함한 description을 페이지에서 선언하고, OG·Twitter에도 같은 title·description을 사용합니다. OG 이미지 설정은 루트에서 상속합니다. 근거: [홈 메타데이터](../../../app/page.tsx).

### 6.5 샘플 메타데이터

`app/sample/page.tsx`의 `generateMetadata`가 선언합니다.

- `alternates.canonical: "/sample"`
- `openGraph.url: "/sample"`
- `robots.index: true`
- `robots.follow: true`

현재 샘플 title은 `생일 선물 펀딩 예시 | 뭐갖고싶어`이며 description은 펀딩 페이지 예시 설명입니다. 페이지의 `generateMetadata`가 OG·Twitter에도 같은 문구를 사용하고 이미지는 부모 메타데이터에서 가져옵니다. 근거: [샘플 메타데이터](../../../app/sample/page.tsx).

### 6.6 비노출 페이지 메타데이터

다음 페이지 또는 route segment에 `robots: { index: false, follow: false }`를 선언합니다.

- `app/wishlist/[slug]/page.tsx`의 `generateMetadata`
- `app/login/page.tsx`
- `app/onboarding/page.tsx`
- `app/admin/layout.tsx`

공개 위시리스트의 OG title, description, image는 공유 미리보기를 위해 유지합니다. `noindex`는 소셜 공유용 Open Graph 메타데이터를 제거하지 않습니다.

### 6.7 생일 펀딩 가이드 메타데이터

[가이드 페이지](../../../app/guide/birthday-funding/page.tsx)의 `generateMetadata`가 샘플과 같은 방식으로 선언합니다. 문구 원본은 [가이드 문구](../../../src/lib/guide/birthday-funding.ts)입니다.

- `alternates.canonical: "/guide/birthday-funding"`
- `openGraph.url: "/guide/birthday-funding"`, `type: "article"`, 이미지는 부모 메타데이터에서 이어받음
- `robots.index: true`, `robots.follow: true`

로그인 상태와 DB를 읽지 않는 정적 페이지이며 `loading.tsx`를 두지 않습니다(3.5절). 구조화 데이터는 넣지 않았습니다.

## 7. 데이터 흐름

```text
AUTH_URL 또는 운영 fallback
→ resolveSiteUrl()
→ metadataBase / robots sitemap·host / sitemap URL 생성

검색·답변 크롤러
→ /robots.txt 확인
→ /, /sample, /guide/birthday-funding, /terms, /privacy 크롤링
→ 페이지별 canonical·검색 메타데이터 확인 (홈·샘플은 OG URL도 선언)
→ /sitemap.xml에서 다섯 URL 발견

공개 위시리스트 크롤러
→ 페이지 접근
→ noindex, nofollow 확인
→ 검색 결과에서 제외

AI 학습 크롤러
→ /robots.txt의 봇별 규칙 확인
→ /, /sample, /guide/birthday-funding만 수집 가능
→ 사용자별·인증·관리 경로 차단
```

## 8. 오류 처리

- `AUTH_URL`이 없거나 잘못되어도 빌드와 메타데이터 라우트 생성은 실패하지 않습니다.
- URL fallback은 항상 `https://iwantbirthdaygift.com`입니다.
- sitemap은 DB를 조회하지 않으므로 DB 장애와 무관하게 반환됩니다.
- robots와 sitemap 함수는 네트워크를 호출하지 않습니다.
- 존재하지 않는 페이지나 비공개 데이터 때문에 sitemap 생성이 실패하는 경로를 만들지 않습니다.

## 9. 테스트 전략

### 9.1 테스트 우선 순서

1. 사이트 URL 정규화와 fallback 테스트를 먼저 작성합니다.
2. robots 함수의 기본·AI 봇별 규칙 테스트를 작성합니다.
3. sitemap이 홈·샘플·이용약관·개인정보 처리방침 네 URL을 반환하는지 확인합니다.
4. 홈·샘플 canonical과 `og:url` 계약 테스트를 작성합니다.
5. 공개 위시리스트·로그인·온보딩·관리 화면의 `noindex` 계약 테스트를 작성합니다.
6. 구현 후 전체 검증을 수행합니다.

### 9.2 자동 검증

- `pnpm typecheck`
- `pnpm lint`
- `pnpm test`
- `pnpm build`

최초 설계 시점의 로컬 Node `v20.15.0`에서는 설치된 Vite `8.0.12`의 요구사항인 `^20.19.0 || >=22.12.0`보다 낮아 Vitest 설정 로딩이 실패한 이력이 있습니다. 현재 검증을 실행할 때는 실제 `node --version`과 설치된 의존성 요구사항을 확인합니다. 이 문서 최신화에서는 테스트를 다시 실행하지 않았습니다.

### 9.3 로컬 런타임 검증

빌드된 앱을 실행한 뒤 다음을 확인합니다.

- `/robots.txt`가 `200`과 `text/plain`을 반환합니다.
- `/sitemap.xml`이 `200`과 XML content type을 반환합니다.
- sitemap에는 `/`, `/sample`, `/terms`, `/privacy`만 있습니다.
- 홈 canonical과 `og:url`은 설정된 기준 origin의 `/`를 가리킵니다.
- 샘플 canonical과 `og:url`은 같은 기준 origin의 `/sample`을 가리킵니다.
- 공개 위시리스트, 로그인, 온보딩 응답에는 `noindex`가 있습니다.
- robots 출력에 `OAI-SearchBot`, `Claude-SearchBot`, `PerplexityBot`을 막는 규칙이 없습니다.
- robots 출력의 `GPTBot`, `ClaudeBot`, `Google-Extended` 규칙은 사용자별·인증·관리 경로를 차단합니다.

### 9.4 배포 후 검증

배포 이후 실제 운영 URL에서 다음을 다시 확인합니다.

- `curl -I https://iwantbirthdaygift.com/robots.txt`
- `curl -I https://iwantbirthdaygift.com/sitemap.xml`
- 운영 HTML의 canonical, `og:url`, robots 메타데이터
- Google Search Console 및 Bing Webmaster Tools에 sitemap 제출

Search Console과 Bing Webmaster Tools 등록·제출은 외부 계정 상태를 변경하므로 별도 사용자 승인 작업으로 남깁니다.

## 10. 완료 기준

- 운영 `/robots.txt`와 `/sitemap.xml`이 더 이상 404가 아닙니다.
- sitemap에는 홈·샘플·생일 펀딩 가이드·이용약관·개인정보 처리방침만 포함됩니다.
- 홈과 샘플은 각각 자기 자신을 canonical 및 `og:url`로 가리킵니다.
- 공개 위시리스트, 로그인, 온보딩, 관리 화면은 검색 인덱싱 대상이 아닙니다.
- 검색 및 AI 답변 크롤러는 홈과 샘플을 크롤링할 수 있습니다.
- AI 학습 크롤러는 홈·샘플·가이드만 사용할 수 있고 사용자별 콘텐츠에는 접근할 수 없습니다.
- 기존 OG 이미지와 공유 미리보기 동작은 유지됩니다.
- typecheck, lint, test, build 결과가 기록됩니다.

## 11. 제외 범위

다음은 이번 작업에 포함하지 않습니다.

- 사용자별 위시리스트를 sitemap에 추가하는 기능
- DB 기반 동적 sitemap
- JSON-LD 구조화 데이터 (2026-12-21 코드 대조: 홈에는 이미 FAQPage JSON-LD가 있어 이 제외 범위와 다릅니다. 가이드에는 넣지 않았습니다.)
- `llms.txt`
- 검색 순위 또는 AI 답변 인용 보장
- Search Console·Bing Webmaster Tools 계정 연결 및 sitemap 제출
- CDN/WAF의 봇 IP 허용 목록 자동 동기화
- 디자인 또는 문구 변경

구조화 데이터와 `llms.txt`는 실제 검색 노출 데이터를 확인한 뒤 별도 작업으로 평가합니다. 현재 범위에서는 표준화된 Next.js 메타데이터, sitemap, robots, canonical, 공식 크롤러 정책을 우선합니다.

## 12. 근거 문서

- Next.js 16 로컬 문서: `node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/01-metadata/robots.md`
- Next.js 16 로컬 문서: `node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/01-metadata/sitemap.md`
- Next.js 16 로컬 문서: `node_modules/next/dist/docs/01-app/03-api-reference/04-functions/generate-metadata.md`
- Google Search Central robots 안내: https://developers.google.com/search/docs/crawling-indexing/robots/intro
- Google robots meta 안내: https://developers.google.com/search/docs/crawling-indexing/robots-meta-tag
- Google-Extended 안내: https://developers.google.com/crawling/docs/crawlers-fetchers/google-common-crawlers
- OpenAI 게시자·개발자 안내: https://help.openai.com/en/articles/12627856-publishers-and-developers-faq
- Anthropic 크롤러 안내: https://support.anthropic.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler
- Perplexity 크롤러 안내: https://docs.perplexity.ai/docs/resources/perplexity-crawlers

## 13. 결정 기록

- 최초 검색 대상은 홈·샘플 두 페이지였습니다. 2026-10-30 코드 대조에서는 이용약관·개인정보 처리방침이 sitemap에 추가되어 총 네 페이지임을 반영했습니다.
- 사용자별 공개 위시리스트는 sitemap에서 제외하고 `noindex, nofollow`를 적용합니다.
- 검색·답변 크롤러는 공개 페이지를 읽을 수 있게 합니다.
- 모델 학습 크롤러는 홈과 샘플만 허용합니다.
- canonical은 루트 layout이 아니라 페이지 수준에서 지정합니다.
- 2026-12-21: 정보성 검색어를 받을 생일 펀딩 가이드 `/guide/birthday-funding`을 sitemap에 추가하고, 소개 콘텐츠이므로 AI 학습 봇에게도 허용했습니다(사용자 결정).
- 구현은 Next.js의 `robots.ts`, `sitemap.ts`, Metadata API를 사용합니다.
